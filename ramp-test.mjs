import assert from 'node:assert/strict'
import {junctions} from './junctions.js'
import {itineraries,pose,dispatch,crossSection,boothAt} from './ramp-traffic.js'
import {advance,populate} from './driving.js'
import {dimensions} from './fleet.js'
const markers=[[430,'分岐JCT','JCT','E1'],[1200,'東京IC 出入口','Tokyo IC','E1'],[2400,'休憩PA','PA','rest'],[3200,'A 出口','Exit','1'],[3700,'B 入口','Entry','1']]
const {ramps}=junctions(markers,4600,true)
const routes=itineraries(ramps)
assert.equal(routes.length,5)
assert.equal(routes[0].b,null)
assert.equal(routes[1].a,null)
assert.equal(routes[1].start-routes[0].end,50)
assert.equal(itineraries(ramps,[[900,2800]]).length,2)
assert.deepEqual(routes.map(r=>r.gates.length),[1,1,0,1,1])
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
 if(auto&&speed<=70)assert.deepEqual([...seen].sort(),speed===18?[1,2,3,4]:[0,1,2,3,4])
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

import {mergeApproaches,paceMerge} from './merge-practice.js'
import {rotary,rotaryEntry,addRotaryEntry} from './hakozaki.js'
import {rampType} from './interchanges.js'
import {tunnels,underground} from './structures.js'
import roads from './data/network.json' with {type:'json'}
const approaches=mergeApproaches(roads)
assert.equal(approaches.length,29)
for(const s of approaches){
 const r=roads[s.rid],length=(r.path.length-1)*25
 const row=r.ev.find(e=>e[1]===s.name)
 assert.equal(rampType(r,s.name,row[0],s.reverse,row[10]),'entry')
 const ev=[[s.station,s.name,s.english,s.code,null,null,null,null,null,'entry']]
 const entries=junctions(ev,length,false).ramps,ranges=tunnels(s.code,length,s.reverse)
 const paths=itineraries(entries,ranges)
 if(entries[0].portal){
  assert.equal(itineraries([{...entries[0],portal:false}],ranges).length,0,s.name)
  const offset=s.start,trip=paths[0]
  let walls=0
  underground({ranges,offset,length:650,extra:()=>0,layout:()=>({x:0}),panel:()=>{},
   ramps:entries.map(r=>({...r,from:r.from-offset})),
   bar(d,x,y,w,h){
    if(h>5&&x<0&&d>=trip.start&&d<=trip.end){
     const car=pose({trip,x:-2,d},0,()=>0)
     assert(Math.abs(x-car.x)>w/2+.9,s.name+' wall at '+d)
     walls++
    }
    return {rotateY(){},rotateZ(){},translateX(){}}
   }})
  assert(walls>0,s.name)
 }
 assert.equal(paths.length,1,s.name)
 for(const demo of [false,true]){
  const [trip]=itineraries(junctions(ev,length,false).ramps)
  const cars=populate(s.start,demo,dimensions)
  const player={x:demo?2:0,v:0,d:s.start,length:4.7}
  let signal=false,merged=false
  while(player.d<s.station+150){
   player.v=Math.min(demo?60/3.6:26,player.v+(demo?16:6)*.1)
   player.d+=player.v*.1
   dispatch([trip],cars,player.d,player.v)
   advance(cars,player.d,.1,[],player)
   for(const [i,c] of cars.entries())if(c.trip===trip){
    if(pose(c,i,()=>0).signal===1)signal=true
    if(c.reserved&&c.d>trip.b)merged=true
   }
  }
  assert(signal&&merged,s.name)
 }
}
const plan={step:5,speed:Array(200).fill(80)}
plan.speed[50]=10
paceMerge(plan,100)
assert.equal(plan.speed[50],10)
assert.equal(plan.speed[150],60/3.6)
assert.equal(plan.speed[151],80)
for(const dt of [.016,.1,.13]){
 const cars=[]
 addRotaryEntry(rotary,cars,0,true,dimensions)
 addRotaryEntry(rotary,cars,0,true,dimensions)
 assert.equal(cars.length,1)
 const c=cars[0],b=rotaryEntry(rotary)
 c.d=b-56;c.v=0
 const player={x:-2,v:24,d:c.d-46,length:4.7}
 advance(cars,player.d,dt,[],player)
 assert.equal(c.v,0,'Yield to approaching player')
 player.d=c.d+33
 advance(cars,player.d,dt,[],player)
 assert(c.reserved&&c.v>0)
}
console.log(approaches.length+' entrance practices and Hakozaki 601 gap checks passed')
