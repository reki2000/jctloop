import * as T from 'three'
import {add,geometry} from './kit.js'
import {surface} from './tunnel-depth.js'
import {headwall} from './tunnel-lining.js'
import {cutStone,cutGrass} from './surfaces.js'
import {crossSection} from './ramp-traffic.js'
import {entryEnvelope} from './portal-entries.js'
import {bayWidth} from './roadside.js'

// Retaining walls, slopes and covers where the road runs below ground.
export function* earthworks({track,origin,L,at,layout,widen,ranges,ramps,bays:layBys,fork,split,spiral}){
 // Sweep the retaining walls and shoulders around the excavated road.
 // Keep the selected fork, side ramps and the second carriageway clear.
 const faces=[],banks=[],cover=[]
 function quad(target,a,b,c,d){
  for(const p of [a,b,c,a,c,d])target.push(p.x,p.y,p.z)
 }
 // The left wall steps out around a side ramp. Only an entry that shares the
 // tunnel's portal keeps an opening of its own.
 const beside=(m,r)=>(m-r.from)*r.dir>=-10&&(m-r.from)*r.dir<=r.length+10
 const holes=ramps.filter(r=>r.portal),bays=ramps.filter(r=>!r.portal)
 const reach=m=>Math.max(0,...bays.map(r=>{
  const u=(m-r.from)*r.dir
  if(u<0||u>r.length)return 0
  const {edge,width}=crossSection(u,r.linked)
  return width-edge-4.66
 }))
 // An emergency bay needs its full width, and its taper, inside the cut.
 const lay=m=>Math.max(0,...layBys.map(d=>bayWidth(Math.max(0,Math.abs(m-d)-6))))
 function bankAt(m,s){
  const deck=layout(origin+m),out=s<0?reach(m):0
  const x=s<0?-6.4-widen(m)-Math.max(out,lay(m)):deck.x+6.4+widen(m)
  const floor=at(m,x,out?-7:-2,false,true)
  const top=floor.clone()
  top.y=Math.max(floor.y+.1,surface+.45)
  const outer=at(m,x+s*39,0,false,true)
  outer.y=surface-.2
  return {floor,top,outer}
 }
 for(let m=0;m<L;m+=6){
  if(m%300===0)yield
  if(spiral&&origin+m>=spiral.start-60&&origin+m<=spiral.end+60)continue
  if(at(m).y>surface+1.8)continue
  if(fork&&m>split-20&&m<split+340)continue
  const roof=ranges.some(([a,b])=>origin+m>=a&&origin+m+6<=b)
  const ends=[]
  for(const s of [-1,1]){
   const a=bankAt(m,s),b=bankAt(m+6,s)
   ends.push(a,b)
   if(s<0&&holes.some(r=>beside(m,r)))continue
   quad(faces,a.floor,a.top,b.top,b.floor)
   quad(banks,a.top,a.outer,b.outer,b.top)
  }
  if(roof){
   const points=ends.map(e=>e.top.clone())
   const y=Math.max(surface+.4,...ends.map(e=>e.floor.y+Math.max(13,13+layout(origin+m).other-layout(origin+m).own)))
   for(const v of points)v.y=y
   quad(cover,points[0],points[1],points[3],points[2])
  }
 }
 // Close the face above each mouth, from the lintel up to the ground, and
 // extend the cover from the exact portal to the first six-metre cell.
 const mouth=[],mouthUv=[]
 for(const [a,b] of ranges)for(const [end,dir] of [[a,1],[b,-1]]){
  const m=end-origin
  if(m<-12||m>L+12||at(m).y>surface+1.8)continue
  const deck=layout(end),raised=Math.max(0,deck.other-deck.own)
  const inner=dir>0?Math.ceil(m/6)*6:Math.floor(m/6)*6
  const rows=[m-dir*.6,inner+dir*.2].map(q=>[-1,1].map(s=>bankAt(q,s)))
  const height=Math.max(surface+.4,...rows.flat().map(e=>e.floor.y+13+raised))
  const points=rows.map(row=>row.map(e=>e.top.clone().setY(height)))
  quad(cover,points[0][0],points[1][0],points[1][1],points[0][1])
  const [left,right]=points[0],lintel=at(m).y+raised+9.7
  const top=height+1.1,span=left.distanceTo(right)
  const cell=6,bottom=Math.min(lintel,top-.5)
  for(const [p,y,u] of [[left,bottom,0],[right,bottom,1],[right,top,1],[left,bottom,0],[right,top,1],[left,top,0]]){
   mouth.push(p.x,y,p.z);mouthUv.push(u*span/cell,y/cell)
  }
  // Shoulders between the portal frame and the retaining walls.
  for(const [p,x] of [[left,entryEnvelope(ramps,m)?.outer??-5.6],[right,deck.x+5.6]]){
   const q=at(m-dir*.6,x,0,false,true),foot=p.y-height+rows[0][0].floor.y-1
   const w=Math.hypot(q.x-p.x,q.z-p.z)
   if(p===left&&ramps.some(r=>r.portal&&(m-r.from)*r.dir>=-10&&(m-r.from)*r.dir<=r.length+10))continue
   for(const [e,y,u] of [[p,foot,0],[q,foot,w],[q,bottom+.2,w],[p,foot,0],[q,bottom+.2,w],[p,bottom+.2,0]]){
    mouth.push(e.x,y,e.z);mouthUv.push(u/cell,y/cell)
   }
  }
 }
 if(mouth.length){
  const g=geometry(mouth,mouthUv);g.computeVertexNormals()
  add(g,headwall,track)
 }
 for(const [vertices,material] of [[faces,cutStone],[banks,cutGrass],[cover,cutGrass]]){
  if(!vertices.length)continue
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.computeVertexNormals()
  add(mesh,material,track)
 }
}
