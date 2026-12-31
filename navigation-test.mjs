import assert from 'node:assert/strict'
import fs from 'node:fs'
import {arrivals,accelerate,demoLimit,rainTarget,itinerary,nextPoint} from './navigation.js'
import {profile} from './limits.js'
const path=JSON.parse(fs.readFileSync('data/path.json'))
const route=itinerary([[535],[1040],[1830]],[[900,'PA','PA',1],[800,'SA','SA',-1]],5848,false,false)
assert.deepEqual(route.map(x=>x[0]),[535,900,1040,1830,5848])
assert.deepEqual(itinerary([],[[800,'SA','SA',-1]],1000,true,false)[0],[200,'SA','SA','rest'])
for(const fast of [false,true])for(let weather=0;weather<3;weather++){
 const plan=profile(path,false,fast,route)
 const expected=arrivals(route,plan,0,0,0,0,weather,fast)
 let t=0,v=0,d=0,wet=0,dt=1/60,i=0
 while(i<route.length&&t<500){
  t+=dt;v=accelerate(plan,v,demoLimit(plan,d,v,dt,wet),fast,dt)
  d+=v*dt;wet+=(rainTarget(weather,t)-wet)*dt*1.25
  if(d>=route[i][0]){assert(Math.abs(t-expected[i])<2);i++}
 }
 assert.equal(i,route.length)
}
console.log('Demo ETA, wet/dry, normal/fast and direction checks passed')

import {tunnels,exposedRain} from './structures.js'
for(const reverse of [true,false]){
 const ranges=tunnels('C2',55000,reverse)
 const [a,b]=ranges.find(([a,b])=>b-a>10000)
 for(let m=a;m<=b;m+=10)assert.equal(exposedRain(ranges,m,1),0)
 assert.equal(exposedRain(ranges,b,1),0)
}
assert.equal(exposedRain([[150,450]],120,1),1)
assert.equal(exposedRain([[150,450]],141,1),.5)
assert.equal(exposedRain([[150,450]],460,1),0)
assert.equal(exposedRain([[150,450]],478,1),1)
let rainy=0
for(let t=0;t<600;t++){
 if(rainTarget(0,t)>0)rainy++
 assert.equal(rainTarget(1,t),0)
 assert.equal(rainTarget(2,t),1)
}
assert(rainy>60&&rainy<90)
import {rainShelters} from './waterfront.js'
for(const reverse of [true,false]){
 const cover=rainShelters('CA',15000,reverse,[])
 const sample=m=>exposedRain(cover,reverse?15000-m:m,1)
 assert.equal(sample(4800),0)
 assert.equal(sample(9500),1)
}

const constant={speed:new Float32Array(601).fill(25),step:4,brake:17}
for(const fast of [false,true]){
 const [eta]=arrivals([[1900]],constant,1000,25,0,0,1,fast)
 assert(Math.abs(eta-36)<.02)
}

// Seek the same first upcoming row as the panel, skipping co-located events.
const stops=[[50,'a'],[50,'b'],[100,'finish']]
assert.equal(nextPoint(stops,0,100).station,50)
assert.equal(nextPoint(stops,50,100).station,100)
assert.equal(nextPoint(stops,100,100),null)
assert.deepEqual(nextPoint(stops,50,100,null,true),{row:stops[2],station:0,wrap:true})
const demo={
 legs:[{base:0,start:20},{base:100,start:600},{base:180,start:75}],
 index:0,length:250,ahead:[[100,'turn'],[210,'next'],[350,'next lap']],
 distance(d){const leg=this.legs[this.index];return leg.base+d-leg.start}
}
assert.deepEqual(nextPoint([],45,0,demo),{row:demo.ahead[0],station:600,index:1,wrap:false})
demo.index=1
assert.deepEqual(nextPoint([],600,0,demo),{row:demo.ahead[1],station:105,index:2,wrap:false})
demo.index=2
assert.deepEqual(nextPoint([],105,0,demo),{row:demo.ahead[2],station:600,index:1,wrap:true})
demo.ahead.unshift([250,'lap'])
assert.deepEqual(nextPoint([],105,0,demo),{row:demo.ahead[0],station:20,index:0,wrap:true})

const {alignStreetGuidance,streetPlan}=await import('./street-profile.js')
const network=JSON.parse(fs.readFileSync('data/network.json'))
let matched=0
for(const {code,path,ev} of network){
 const total=(path.length-1)*25
 for(const reverse of [false,true]){
  const rows=ev.map(([d,ja,en])=>[reverse?total-d:d,ja,en,,,,,,,'link'])
  const original=structuredClone(rows)
  const result=alignStreetGuidance(rows,code,total,reverse)
  if(result===rows)continue
  assert.deepEqual(rows,original)
  const {crossings}=streetPlan({roadCode:code,origin:0,total,L:total,reverse})
  for(const {name,d} of crossings){
   if(!name)continue
   const row=result.find(r=>r[1]===name.ja)
   if(!row)continue
   assert.equal(row[0],d,code+' '+name.ja)
   assert.equal(nextPoint(result,d-.1,total,null,false).station,d)
   assert.notEqual(nextPoint(result,d,total,null,false)?.station,d)
   matched++
  }
 }
}
assert(matched>=46)
const soto=[[7075,'水道橋','Suidobashi',,,,,,,'link'],[7800,'goal']]
const leg={start:6200,end:7400,turns:[],junctions:[[6610,[]]]}
assert.equal(alignStreetGuidance(soto,'SOTO',7850,false,leg)[0][0],6610)
leg.turns.push({name:'水道橋'})
assert.equal(alignStreetGuidance(soto,'SOTO',7850,false,leg)[0][0],7075)
console.log(matched,'directional waypoint matches checked')
