import assert from 'node:assert/strict'
import {junctions} from './junctions.js'
import {itineraries,pose,dispatch,crossSection,boothAt} from './ramp-traffic.js'
import {advance,populate} from './driving.js'
import {dimensions} from './fleet.js'
const markers=[[430,'分岐JCT','JCT','E1'],[1200,'東京IC 出入口','Tokyo IC','E1'],[2400,'休憩PA','PA','rest'],[3200,'A 出口','Exit','1'],[3700,'B 入口','Entry','1']]
const {ramps}=junctions(markers,4600,true)
const routes=itineraries(ramps)
assert.equal(routes.length,4)
assert.equal(itineraries(ramps,[[900,2800]]).length,2)
assert.deepEqual(routes.map(r=>r.gates.length),[2,0,1,1])
for(const extra of [0,3.5,7]){
 const car={x:-2}
 for(const trip of routes){
  car.trip=trip
  let last
  for(let d=trip.start;d<=trip.end;d++){
   const q=pose(car,0,()=>extra,d)
   if(last){assert(Math.abs(q.x-last.x)<.23);assert(Math.abs(q.y-last.y)<.12)}
   const u=Math.min(trip.a===null?Infinity:d-trip.a,trip.b===null?Infinity:trip.b-d)
   const s=crossSection(u,trip.a!==null&&trip.b!==null)
   if(u>=55)assert(Math.abs(q.x+extra-s.edge+s.width/2)<.01)
   if(u===boothAt)assert.equal(q.y,s.height)
   if(u===0)assert.equal(q.x,-2-extra)
   last=q
  }
 }
}
for(const auto of [true,false])for(const speed of [18,35,70,150]){
 const paths=itineraries(ramps),cars=populate(0,auto,dimensions),seen=new Set()
 let toll=0
 for(let d=0;d<4450;d+=speed*.05){
  dispatch(paths,cars,d,speed)
  advance(cars,d,.05)
  const xy=cars.map((a,i)=>pose(a,i,()=>0))
  cars.forEach((a,i)=>{
   if(a.trip){
    if(xy[i].x<-5&&a.d-d<450)seen.add(paths.indexOf(a.trip))
    if(a.trip.gates.some(g=>Math.abs(g-a.d)<4)){assert(a.v*3.6<=20);toll++}
   }
   for(let j=0;j<i;j++){
    const b=cars[j]
    if(Math.abs(xy[i].x-xy[j].x)<(a.width+b.width)/2)assert(Math.abs(a.d-b.d)>(a.length+b.length)/2)
   }
  })
 }
 if(auto&&speed<=70)assert.equal(seen.size,4)
 if(speed<=35)assert(toll>0)
 console.log({auto,speed,seen:[...seen],toll})
}
const entry=routes.at(-1)
const waiting={d:entry.b-56,trip:entry,x:-2,length:4.4,v:0,cruise:20}
const through={...waiting,trip:null,v:20}
advance([waiting,through],entry.b-100,.05)
assert.equal(waiting.v,0)
assert.equal(through.v,20)
through.d+=45
advance([waiting,through],entry.b-100,.05)
assert(waiting.reserved&&waiting.v>0)
