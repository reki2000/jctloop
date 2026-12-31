import rails from './street-rail.json' with {type:'json'}
import floors from './station-floors.json' with {type:'json'}
import {streetNodes} from './street-profile.js'
import {latLngToCell,cellToBoundary,gridDisk,polygonToCellsExperimental,POLYGON_TO_CELLS_FLAGS} from 'h3-js'
import {geographic} from './geography.js'
import {hasFrontage,streetBuildings} from './street-buildings.js'
import {sites} from './landmark-data.js'
import relief from './data/relief-tiles.json' with {type:'json'}
import coast from './coast.json' with {type:'json'}
import lakes from './data/lakes.json' with {type:'json'}
import rivers from './rivers.json' with {type:'json'}

const res=8
const key=([lon,lat])=>latLngToCell(lat,lon,res)
const geo=([x,z])=>geographic(x,z)
const overlap=ring=>polygonToCellsExperimental(ring,res,POLYGON_TO_CELLS_FLAGS.containmentOverlapping,true)

// GeoJSON order. Include intermediate cells even for sparse centre lines.
export function cellsFor(points,polygon=false){
 const ids=points.map(key),cells=new Set(ids)
 if(cells.size<=1)return [...cells]
 // Only large polygons can enclose an entire cell. For buildings and
 // polylines, subdivide boundary crossings to sub-metre precision.
 function cross(a,b,u,v){
  if(u===v||Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))<1e-6)return
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=key(m)
  cells.add(c)
  cross(a,m,u,c);cross(m,b,c,v)
 }
 if(polygon&&points.some(p=>Math.abs(p[0]-points[0][0])>.003||Math.abs(p[1]-points[0][1])>.003)){
  for(const c of overlap(points))cells.add(c)
 }else{
  for(let i=1;i<points.length;i++)cross(points[i-1],points[i],ids[i-1],ids[i])
  if(polygon)cross(points.at(-1),points[0],ids.at(-1),ids[0])
 }
 return [...cells].sort()
}

// DEM and shoreline masks cover thousands of hexagons. Resolve these
// broad rasters by intersecting a queried cell with the XYZ tile grid.
function terrainLookup(objects){
 const levels=new Set()
 for(const tile of relief){
  const id='terrain:'+tile.join('/')
  levels.add(tile[0])
  objects.set(id,{id,type:'terrain',value:tile})
 }
 return (cell,found)=>{
  const vertices=cellToBoundary(cell,true)
  for(const z of levels){
   const n=2**z,xs=[],ys=[]
   for(const [lon,lat] of vertices){
    xs.push(Math.floor((lon+180)*n/360))
    ys.push(Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*n/2))
   }
   for(let x=Math.min(...xs);x<=Math.max(...xs);x++)for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const item=objects.get('terrain:'+z+'/'+x+'/'+y)
    if(item)found.add(item)
   }
  }
 }
}

export function sceneIndex(){
 const bins=new Map(),objects=new Map()
 const terrain=terrainLookup(objects)
 function add(id,type,value,cells){
  if(objects.has(id))throw Error('Repeated scene id '+id)
  const item={id,type,value,cells}
  objects.set(id,item)
  for(const c of cells){
   if(!bins.has(c))bins.set(c,[])
   bins.get(c).push(item)
  }
  return item
 }
 function around(cells,radius=1){
  const keys=new Set(),found=new Set()
  for(const c of cells)for(const n of gridDisk(c,radius))keys.add(n)
  for(const c of keys){
   terrain(c,found)
   for(const item of bins.get(c)||[])found.add(item)
  }
  return [...found].sort((a,b)=>a.id<b.id?-1:1)
 }
 function layer(path,type,radius){
  const found=new Set()
  for(const c of cellsFor(path.map(geo)))for(const n of gridDisk(c,radius)){
   for(const item of bins.get(n)||[])if(item.type===type)found.add(item)
  }
  return [...found].sort((a,b)=>a.id.localeCompare(b.id)).map(i=>i.value)
 }
 return {add,around,layer,get:id=>objects.get(id),at:(point,r)=>around([key(point)],r),
  section:(id,r)=>around(objects.get(id).cells,r),along:(path,r)=>around(cellsFor(path.map(geo)),r)}
}

export function buildSceneIndex(network,towers,forks,branches){
 const index=sceneIndex(),cuts=network.map(r=>new Set([0,r.path.length-1]))
 for(const rail of rails){
  const floor=floors[rail.gml]
  const ids=new Set(cellsFor(rail.path.map(geo)))
  if(floor)for(const id of cellsFor(floor.ring.map(geo),true))ids.add(id)
  index.add('rail:'+rail.code+':'+rail.m,'streetRail',{...rail,floor},[...ids].sort())
 }
 index.add('district:korakuen','korakuen',true,cellsFor([
  [139.7505,35.7013],[139.7579,35.7013],[139.7579,35.7106],[139.7505,35.7106]
 ],true))
 function cut({rid,rev},m){
  const last=network[rid]?.path.length-1,i=Math.round(m/25)
  if(i>=0&&i<=last)cuts[rid].add(rev?last-i:i)
 }
 for(const [n,f] of forks.entries()){
  cut(f,f.at)
  for(const side of ['left','right']){
   const leg=f[side]
   if(!leg)continue
   cut(leg,leg.start)
   const approach=leg.path?.slice(leg.start/25,leg.start/25+25)
   if(approach?.length)index.add('branch:'+n+':'+side,'branch',{fork:f,side,points:approach},cellsFor(approach.map(geo)))
  }
 }
 for(const r of branches.values())for(const {at,start,b} of r.branches){
  cut(r,at*25);cut(b,start*25)
 }
 const fronts=[]
 for(const [rid,road] of network.entries()){
  const {path,code}=road
  for(const [m] of streetNodes(code))cut({rid},m)
  for(const [m] of road.ev||[])cut({rid},m)
  // Bound the query cost even on long uninterrupted motorways.
  for(let i=40;i<path.length;i+=40)cuts[rid].add(i)
  let first=0
  for(const last of [...cuts[rid]].sort((a,b)=>a-b)){
   if(!last)continue
   const points=path.slice(first,last+1),start=first*25,end=last*25
   index.add('road:'+rid+':'+start,'road',{road,code,start,end,points},cellsFor(points.map(geo)))
   first=last
  }
  if(hasFrontage(code)){
   const street=streetBuildings(road)
   const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
   const a=Math.min(...xs)-90,b=Math.max(...xs)+90,c=Math.min(...zs)-90,d=Math.max(...zs)+90
   fronts.push((x,z)=>x>=a&&x<=b&&z>=c&&z<=d&&street.nearest(x,z).distance<=90)
   for(const [i,site] of street.sites.entries())index.add('front:'+code+':'+i,'front',site,cellsFor(site.ring.map(geo),true))
  }
 }
 const rect=(x,z,w,h)=>[[x-w,z-h],[x+w,z-h],[x+w,z+h],[x-w,z+h]].map(geo)
 for(const [tile,rows] of towers)for(const [i,row] of rows.entries()){
  const [x,z,w,l]=row
  if(fronts.some(f=>f(x,z)))continue
  index.add('tower:'+tile+':'+i,'tower',row,cellsFor(rect(x,z,w/2,l/2),true))
 }
 for(const [i,s] of sites.entries())index.add('site:'+i,'landmark',s,cellsFor(rect(s.x,s.z,s.radius,s.radius),true))
 for(const [i,tile] of coast.entries()){
  const [x,z,a,b]=tile
  const corners=[[x,z],[a,z],[a,b],[x,b]].map(([x,z])=>[139.75+x/90500,35.68-z/111000])
  index.add('coast:'+i,'coast',tile,cellsFor(corners,true))
 }
 for(const lake of lakes)index.add('lake:'+lake.name,'lake',lake,[...new Set(lake.rings.flatMap(r=>cellsFor(r,true)))].sort())
 for(const [code,rows] of Object.entries(rivers))for(const [i,row] of rows.entries()){
  const cells=row[4].flatMap(r=>cellsFor(r.map(geo),true))
  index.add('river:'+code+':'+i,'river',row,[...new Set(cells)].sort())
 }
 return index
}


// PLATEAU's original city model uses local coordinates on a z16 tile grid.
export function indexCity(index,rows){
 for(const [i,row] of rows.entries()){
  const ring=[]
  for(let j=1;j<row.length;j+=2){
   const lon=(58206+row[j]/508)*360/65536-180
   const lat=Math.atan(Math.sinh(Math.PI*(1-(25809+row[j+1]/508)/32768)))*180/Math.PI
   ring.push([lon,lat])
  }
  index.add('city:'+i,'city',row,cellsFor(ring,true))
 }
}
