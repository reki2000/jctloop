import {mappedWater} from './water-map.js'
import rivers from './rivers.json' with {type:'json'}
import {bayAlignment} from './road-map.js'

// The renderer already collects 100 m cells around both carriageways.
// Index real footprints once, then fill sparse urban cells from fixed
// map stations instead of the beginning of the current camera window.
export const cell=(x,z)=>Math.floor(x/100)+','+Math.floor(z/100)
function insert(grid,row){
 const key=cell(row[0],row[1])
 if(!grid.has(key))grid.set(key,[])
 grid.get(key).push(row)
}
function near(grid,x,z,match){
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  if(grid.get(cell(x+i*100,z+j*100))?.some(match))return true
 }
 return false
}
export function cityMap(roads,towers){
 const blocks=new Map(),stations=new Map()
 for(const t of towers)insert(blocks,t)
 const {ring,first}=bayAlignment(roads)
 for(const road of roads)for(const p of road.path)insert(stations,p)
 const noise=n=>.5+.5*Math.sin(n*47.682+Math.sin(n*1.31)*509)
 for(const road of roads){
  if(road.group||['B','B-L','CA','11','K5','K6'].includes(road.code))continue
  const path=road.path
  for(let i=1;i<path.length-1;i+=3){
   if(road===ring&&i>=first)break
   if(rivers[road.code]?.some(([d,,span])=>Math.abs(i*25-d)<span/2+50))continue
   const [x,z]=path[i],[a,b]=path[i-1],[c,d]=path[i+1]
   const length=Math.hypot(c-a,d-b)
   if(length<1)continue
   for(const side of [-1,1]){
    const seed=Math.round(x*3+z*7)+side
    const scale=side*(48+noise(seed)*34)/length
    const X=x+(d-b)*scale,Z=z-(c-a)*scale
    if(near(stations,X,Z,([u,v])=>Math.hypot(X-u,Z-v)<43))continue
    if(near(blocks,X,Z,([u,v,w,l])=>Math.abs(X-u)<w/2+16&&Math.abs(Z-v)<l/2+16))continue
    if(mappedWater(X,Z)||[-12,12].some(dx=>[-12,12].some(dz=>mappedWater(X+dx,Z+dz))))continue
    insert(blocks,[X,Z,23,24,22+noise(seed+5)*45])
   }
  }
 }
 return blocks
}
