import {surface} from './tunnel-depth.js'
import {tomeiBridge} from './tomei.js'
import {aquaBore} from './waterfront.js'

// Tyres striking an expansion joint: front axle, then rear axle.
export const wheelbase=2.9
// Below this spacing the ear fuses both strikes into one thump.
const fusion=.055

// Strike times in seconds after the front axle reaches the joint.
export function jointHits(v){
 if(v<1)return []
 const gap=wheelbase/v,force=Math.min(1,.45+v/60)
 if(gap<fusion)return [{at:0,level:Math.min(1.2,force*1.2),hz:104,decay:.05}]
 return [{at:0,level:force,hz:98,decay:.042},{at:gap,level:force*.8,hz:128,decay:.03}]
}

export function createJoints(ctx){
 const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.2),ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function envelope(out,when,peak,decay){
  const gain=ctx.createGain()
  gain.gain.setValueAtTime(0,when)
  gain.gain.linearRampToValueAtTime(peak,when+.003)
  gain.gain.setTargetAtTime(0,when+.003,decay)
  gain.connect(out)
  return gain
 }
 return (v,wet=0)=>{
  for(const {at,level,hz,decay} of jointHits(v)){
   const when=ctx.currentTime+.005+at,end=when+decay*8
   // Tyre body: a short tone that drops in pitch as the carcass rebounds.
   const body=ctx.createOscillator()
   body.frequency.setValueAtTime(hz*1.7,when)
   body.frequency.exponentialRampToValueAtTime(hz*.62,when+.07)
   body.connect(envelope(ctx.destination,when,.3*level,decay))
   body.start(when);body.stop(end)
   // Muffled slap, audible on phone speakers without the low end.
   const slap=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   slap.buffer=noise
   filter.type='lowpass';filter.frequency.value=430+250*Math.min(1,v/70)+500*wet;filter.Q.value=2
   slap.connect(filter).connect(envelope(ctx.destination,when,.42*level,decay*.42))
   slap.start(when);slap.stop(end)
  }
 }
}

// The urban model stands on piers. On banked and mountain roads only
// the bridge spans carry joints. Sound and paint share this selection.
export function elevatedJoint({origin,roadCode,total,reverse,longDrive,at,shelters,events},d){
 const m=origin+d,station=reverse?total-m:m
 if(at(d).y<surface+7||shelters.some(([a,b])=>m>=a&&m<=b))return false
 if(roadCode==='C1'&&station>=2325&&station<=4480)return false
 if(roadCode==='E1')return tomeiBridge(m,total,reverse,longDrive)||longDrive&&Math.abs(station-1055250)<460
 if(roadCode==='CA')return station>aquaBore[1]&&station<15900
 if(/^(E|C[34])/.test(roadCode))return events.some(e=>e[3]==='river'&&!e[1].includes('トンネル')&&Math.abs(d-e[0])<e[10].span/2)
 return true
}
