import {advance,populate,powertrain,rotaryTraffic,mergeRotaryTraffic} from './driving.js'
import {dimensions} from './fleet.js'
import assert from 'node:assert/strict'
for(const auto of [false,true]){
 const cars=populate(0,auto,dimensions)
 let min=Infinity,d=0
 for(let i=0;i<120000;i++){
  const dt=[.016,.06,.13][i%3]
  d+=dt*(auto?140:44)*(1+Math.sin(i*.001))
  advance(cars,d,dt)
  const sorted=[...cars].sort((a,b)=>a.d-b.d)
  for(let a of sorted){
   const b=sorted.find(b=>b.x===a.x&&b.d>a.d)
   if(b)min=Math.min(min,b.d-a.d-(a.length+b.length)/2)
  }
 }
 console.log('minimum bumper gap',min);assert(min>=4.99)
}
let shift=powertrain(),max=0
for(let i=0;i<1500;i++){
 let {gear,rpm}=shift(.02,i*.06,true,false)
 assert(rpm>=879&&rpm<=7951)
 max=Math.max(max,gear)
}
assert.equal(max,7)
import {decks} from './carriageways.js'
for(const code of ['C1','6M','C2','E1']){
 const f=decks(code,165000,false,[]),r=decks(code,165000,true,[])
 for(let i=0;i<=165000;i+=4){
  const a=f(i),b=r(165000-i)
  assert.equal(a.other,b.own)
  assert.equal(a.own,b.other)
  if(a.x<10.5)assert(Math.abs(a.other-a.own)>6)
  assert(Math.abs(a.other-f(i+4).other)<.2)
 }
}
for(const auto of [true,false]){
 const cars=rotaryTraffic(0,auto,dimensions)
 let d=0
 for(let i=0;i<1800;i++){
  d+=i>=810&&i<840?0:.1*(auto?35:40)/3.6
  advance(cars,d,.1)
  assert(cars[0].d>d+8)
  assert(cars[1].d>cars[0].d+10)
 }
 const before=cars.map(c=>c.d-d)
 const flow=mergeRotaryTraffic(cars,500-d,500,auto,dimensions)
 for(const [i,c] of cars.entries()){
  assert.equal(flow[i],c)
  assert(Math.abs(c.d-500-before[i])<.001)
 }
 for(let i=1;i<flow.length;i++)assert(flow[i].d-flow[i-1].d>10)
}
