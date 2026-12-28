import assert from 'node:assert/strict'
import fs from 'node:fs'
import {arrivals,accelerate,demoLimit,rainTarget,itinerary} from './navigation.js'
import {profile} from './limits.js'
const path=JSON.parse(fs.readFileSync('public/path.json'))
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

import {limitSpiral} from './ohashi.js'
import {playbackRate} from './navigation.js'
const spiralPlan={speed:new Float32Array(601).fill(40),step:4,brake:17}
limitSpiral(spiralPlan,2000)
for(const fast of [false,true]){
 const rate=fast?2:1
 assert.equal(playbackRate(spiralPlan,700,fast),1)
 assert.equal(playbackRate(spiralPlan,1400,fast),rate)
 assert.equal(playbackRate(spiralPlan,2100,fast),1)
 const [eta]=arrivals([[1900]],spiralPlan,1000,50/3.6,0,0,1,fast)
 assert(Math.abs(eta-64.8/rate)<.02)
}
