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
