import {advance,populate,powertrain} from './driving.js'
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
