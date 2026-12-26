import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {facilities} from './facilities.js'
import {profile} from './limits.js'
import {demoLimit,accelerate} from './navigation.js'
import {advance} from './driving.js'
const roads=JSON.parse(readFileSync('public/network.json'))
let runs=0
for(const {code,path} of roads)for(const reverse of [true,false]){
 const events=facilities(code,(path.length-1)*25,reverse)
 for(const [g,,,kind] of events)if(kind==='toll'){
  const p=profile(reverse?path.slice().reverse():path,true,true,events,25)
  for(const dt of [.016,.13]){
   let d=0,v=0
   while(d<g){
    v=accelerate(p,v,demoLimit(p,d,v,dt,0),true,dt)
    d+=v*dt
   }
   assert(v*3.6<=20,code+' '+v*3.6)
   const car={d:g-190,x:-2,v:31,cruise:31,length:5}
   while(car.d<g)advance([car],car.d,dt,[g])
   assert(car.v*3.6<=20)
   runs++
  }
 }
}
assert(runs>=24)
console.log(runs,'ETC speed checks passed')
const {tunnels}=await import('./structures.js')
for(const {path,code} of roads){
 const L=(path.length-1)*25
 const a=tunnels(code,L,false),b=tunnels(code,L,true)
 assert.deepEqual(a,b.reverse().map(([s,e])=>[L-e,L-s]))
 assert(a.every(([s,e],i)=>s>=0&&s<e&&e<=L&&(!i||a[i-1][1]<=s)))
}
assert(tunnels('C1',13925,true).some(([s,e])=>s<11040&&e>11040))
console.log('Tunnel direction checks passed')
