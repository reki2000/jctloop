import {natural} from './grain.js'
import {carriageway} from './cross-section.js'
import {entryEnvelope} from './portal-entries.js'
// Tunnel stations from GSI experimental_bvmap, zoom 14.
import {bayOffset,bayLimits} from './bay-stations.js'
import tubes from './structures.json' with {type:'json'}
import * as T from 'three'
import {wallLining,ceiling} from './tunnel-lining.js'
// Distances are absolute stations in driving order, including reverse trips.
// Fade outside portals, keeping both the car and trailing camera sheltered.
export function exposedRain(ranges,m,wet){
 if(!wet)return 0
 let exposure=1
 for(const [a,b] of ranges){
  if(m>=a&&m<=b+10)return 0
  exposure=Math.min(exposure,(m<a?a-m:m-b-10)/18)
 }
 return wet*exposure
}
export function tunnels(code,total,reverse){
 // Bridge short classification gaps in the continuous Yamate Tunnel.
 const runs=[]
 const rows=code==='C2'?[
  ...tubes.C2.filter(([a])=>a<bayLimits[0]+bayOffset),
  ...tubes.B.filter(([a])=>a>=bayLimits[0]&&a<bayLimits[1]).map(([a,b])=>[a+bayOffset,b+bayOffset])
 ]:tubes[code]||[]
 for(const [a,b] of rows){
  if(code==='C2'&&a>=27175&&a<=45425&&runs.at(-1)?.[0]===27175)runs.at(-1)[1]=b
  else runs.push([a,Math.min(total,b)])
 }
 return reverse?runs.reverse().map(([a,b])=>[total-b,total-a]):runs
}
const grey=natural(new T.MeshLambertMaterial({color:0xa9aba8}),'concrete'),slate=natural(new T.MeshLambertMaterial({color:0x565d63}),'concrete')
const grass=new T.MeshLambertMaterial({color:0x426649})
const {spacing,lining,liningPanel}=carriageway
const lamps=new T.MeshBasicMaterial({color:0xffdd9c}),green=new T.MeshBasicMaterial({color:0x29ca92})
export function underground(options){for(const _ of tunnelStages(options)){} }
export function* tunnelStages({ranges,offset,length,bar,panel,layout,extra,fork,ramps=[]}){
 // The lining steps out around every side ramp that meets the tunnel.
 const entryAt=m=>entryEnvelope(ramps,m-offset)
 const mouth=d=>(fork?.section==='bayNine'||fork?.section.startsWith('miyake')||fork?.section.startsWith('ohashi')||fork?.section.startsWith('nishi'))&&d>=fork.at-15&&d<fork.at+165
 // A ramp leaves beside the portal, where the retaining walls would stand.
 const gore=(d,s)=>fork&&!fork.only&&s===fork.side&&d>=fork.at&&d<fork.at+330
 for(const [start,end] of ranges){
  if(start>offset+length||end<offset)continue
  for(let d=Math.max(start,offset);d<Math.min(end,offset+length);d+=8){
   if((d-Math.max(start,offset))%128===0)yield
   const n=Math.min(8,end-d),m=d+n/2
   const twin=layout(m).x>10&&Math.abs(layout(m).other-layout(m).own)<1
   if(twin)bar(m,spacing,9.85,12.5+extra(m),.6,n+.52,ceiling).translateX(extra(m)/2)
   bar(m,0,9.85,12.5+extra(m),.6,n+.52,ceiling).translateX(-extra(m)/2)
   for(const s of [-1,1]){
    if(mouth(m)&&s===fork.side)continue
    // Keep the opposite tube untouched. Subdivide near the entry
    // where the outer wall curves sharply away from the main deck.
    if(s<0&&(entryAt(d)||entryAt(d+n))){
     for(let i=0;i<n;i+=2){
      const len=Math.min(2,n-i),q=d+i+len/2
      const {outer,inner,height,u}=entryAt(q)||{outer:-lining,inner:0,height:0,u:0}
      // Turn each panel along the sweep so that the wall runs without steps.
      const skew=(entryAt(q+1)&&entryAt(q-1))?Math.atan((entryAt(q-1).outer-entryAt(q+1).outer)/2):0
      bar(q,outer,4.9+height/2,.48,10.2-height,len+.5,wallLining).rotateY(skew)
      bar(q,outer+.27,1.79+height,.08,.35,len+.33,slate).rotateY(skew)
      const w=-outer-4.8
      bar(q,outer+w/2,9.85,w+.6,.6,len+.6,ceiling)
      bar(q,outer+.75,8.55,.24,.14,len+.1,lamps)
      if(u>98){
       bar(q,inner+.35,4.9+height/2,.42,10-height,len+.5,wallLining)
       bar(q,-lining,4.9,.52,10,len+.5,wallLining)
       // The nose where the two linings part, and the far end of the ramp.
       if(u<=100)bar(q,(inner+.35-lining)/2,4.9+height/2,-inner-.35-lining,10-height,.5,wallLining)
      }
     }
    }else{
     bar(m,s*lining,3.7,.52,7.5,n+.54,wallLining)
     bar(m,s*liningPanel,1.79,.08,.35,n+.37,slate)
     bar(m,s*4.33,8.28,.46,3.9,n+.55,ceiling).rotateZ(s*.68)
     bar(m,s*4.57,7.25,.23,.13,Math.min(n,4.7),lamps)
    }
    if(twin){
     bar(m,spacing+s*lining,3.7,.45,7.5,n+.54,wallLining)
     bar(m,spacing+s*4.33,8.28,.46,3.9,n+.55,ceiling).rotateZ(s*.68)
     bar(m,spacing+s*4.57,7.25,.23,.13,Math.min(n,4.7),lamps)
    }
    if((s>0||!entryAt(m))&&Math.floor(d/8)%9===0)bar(m,s*5.19,2.2,.12,.32,1.6,green)
   }
  }
  for(const d of [start,end])if(d>=offset&&d<=offset+length){
   const dir=d===start?1:-1
   for(const s of [-1,1]){
    if(mouth(d)&&s===fork.side||gore(d,s))continue
    const left=Math.min(...[0,4,8,13].map(j=>entryAt(d+dir*j)?.outer??-lining))
    const x=s===1?24:Math.min(-13,left-7)
    bar(d+dir*6,x,3,13,16,13,grey)
    bar(d+dir*6,x,11.5,13,.96,13,grass)
    for(let j=0;j<6;j++)bar(d+dir*3,x+j*2-5,12.6,2.2,1+(j%3),3,grass)
   }
   bar(d+dir*5,5.6,10.9,25+2*extra(d),1.2,11,grey)
   bar(d+dir*5,5.6,11.7,26+2*extra(d),.5,11,grass)
  }
  for(const d of [start,end])if(d>=offset&&d<=offset+length){
   bar(d,0,10.43,14+extra(d),1.65,2,grey).translateX(-extra(d)/2)
   for(const s of [-1,1])if(!mouth(d)||s!==fork.side){
    const wall=s<0?entryAt(d):null
    bar(d,wall?wall.outer-.85:s*6.4,5,1.36,10,2,grey)
    if(wall)bar(d,wall.outer/2-2,10.43,-wall.outer-3,1.65,2,grey)
   }
   if(d===start)panel(d-1.03,0,10.44,6.6,1.45,c=>{
    c.fillStyle='#144938';c.fillRect(0,0,1024,256)
    c.textAlign='center';c.fillStyle='white';c.font='bold 110px sans-serif'
    c.fillText('トンネル　'+Math.round((end-start)/10)*10+' m',512,162,974)
   })
  }
 }
}
