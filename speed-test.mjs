import {profile} from './limits.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {packFile} from './pack-plugin.js'
globalThis.fetch=async p=>new Response(packFile(p.match(/(\w+)\.bin/)[1]))
const {paths,events}=await import('./routes.js')
for(let i=0;i<paths.length;i++){
 const west=i===5,ev=events(i)
 const {speed,step,brake}=profile(paths[i],west,true,ev)
 let length=(speed.length-1)*step
 assert(ev.every(([d],i)=>d<length&&d>(ev[i-1]?.[0]||0)))
 let v=0,peak=0,d=0,t=0,err=0,dt=.05
 while(d<length){
   let limit=Infinity
   const from=Math.floor(d/step),to=Math.ceil((d+v*(dt+.18))/step)
   for(let i=from;i<=to;i++)limit=Math.min(limit,speed[Math.min(speed.length-1,i)])
   v+=Math.min(16*dt,Math.max(-(brake+3)*dt,limit-v))
   err=Math.max(err,v-speed[from])
   assert(v>0&&v<=1000/3.6+.01)
   d+=v*dt;t+=dt;peak=Math.max(peak,v)
 }
 console.log(i,'meters',length.toFixed(),'peak km/h',(peak*3.6).toFixed(),'trip sec',t.toFixed(),'speed overshoot m/s',err.toFixed(2))
 assert(err<1)
}
const straight=Array.from({length:401},(_,i)=>[25*i,0])
const signs=[[3000,'JCT'],[3500,'出口'],[5000,'ETC','','toll']]
for(const west of [true,false]){
 const plan=profile(straight,west,true,signs,25)
 assert(plan.speed.every(v=>Math.abs(v*3.6-1000)<.01))
}
