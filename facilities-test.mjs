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
  const p=profile(reverse?path.slice().reverse():path,true,false,events,25)
  for(const dt of [.016,.13]){
   let d=0,v=0
   while(d<g){
    v=accelerate(p,v,demoLimit(p,d,v,dt,0),false,dt)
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
const {riverEvents}=await import('./rivers.js')
const {junctions}=await import('./junctions.js')
const {decks}=await import('./carriageways.js')
let sites=0
for(const {path,code} of roads){
 const total=(path.length-1)*25
 const f=riverEvents(code,total,false),b=riverEvents(code,total,true)
 for(const [i,row] of f.entries()){
  assert.equal(total-row[0],b[i][0])
  assert(row[10].polys.length&&row[0]>0&&row[0]<total)
  assert.equal(junctions([row],total,true).ramps.length,0)
  sites++
 }
 if(code==='C2')for(const rev of [true,false]){
  const deck=decks(code,total,rev,[])(rev?total-19375:19375)
  assert(deck.x<1&&Math.abs(deck.own-deck.other)>8)
 }
}
console.log(sites,'river crossing checks passed')

const {surface,tunnelProfile}=await import('./tunnel-depth.js')
const {mountainBores}=await import('./tomei.js')
let portals=0
for(const {code,path} of roads){
 const total=(path.length-1)*25
 const ranges=tunnels(code,total,false)
 const level=tunnelProfile(code,total,ranges)
 for(const [a,b] of ranges){
  for(const m of [a,(a+b)/2,b]){
   for(const normal of [0,15,35])assert(level(m,normal)+10.5<surface)
  }
  portals+=2
 }
}
assert(portals>50)
const urban=tunnelProfile('test',5000,[[800,900],[980,1160]])
assert.equal(urban(0,6),6)
assert.equal(urban(900,6),urban(980,6))
assert(urban(940,6)<surface-10.5)
for(let i=1;i<2000;i++)assert(Math.abs(urban(i,6)-urban(i-1,6))<.08)
const e1=(roads.find(r=>r.code==='E1').path.length-1)*25
for(const rev of [false,true]){
 const bores=mountainBores(e1,rev),height=tunnelProfile('E1',e1,bores)
 assert.equal(bores.length,8)
 for(const [a,b] of bores)for(const d of [a,(a+b)/2,b])assert.equal(height(d,38),38)
}
console.log(portals,'underground portal checks and Tomei mountain exceptions passed')
