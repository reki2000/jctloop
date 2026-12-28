import * as T from 'three'
import {natural} from './grain.js'
import {geometry,add} from './kit.js'
import {surface} from './tunnel-depth.js'
import {crossSection} from './ramp-traffic.js'
import {cutGrass} from './surfaces.js'
import {crown,leaves,bark,palette} from './kitanomaru.js'
import {urban} from './scenery-materials.js'

// Outside the city the road runs on a bank with fields, houses and woods at
// its foot, not on piers. Distances are metres out from the edge of the deck.
const shelf=natural(new T.MeshLambertMaterial({side:T.DoubleSide}),'land')
const foot=9,drop=5.4,yard=62,skirt=130
const step=8,lead=32
export const isCountry=code=>/^(E|C[34]|CA)/.test(code||'')&&code!=='E1'

// A gabled roof on a unit footprint.
const gable=geometry([
 -.5,0,-.5, 0,1,.5, 0,1,-.5, -.5,0,-.5, -.5,0,.5, 0,1,.5,
 .5,0,-.5, 0,1,-.5, 0,1,.5, .5,0,-.5, 0,1,.5, .5,0,.5,
 -.5,0,.5, .5,0,.5, 0,1,.5, .5,0,-.5, -.5,0,-.5, 0,1,-.5],new Array(36).fill(0))
gable.computeVertexNormals()
const roofs=[0x3c4045,0x4c4a48,0x6b4434,0x39495a,0x565b52].map(color=>natural(new T.MeshLambertMaterial({color,side:T.DoubleSide}),'concrete'))

export function* countryside({track,origin,L,at,layout,widen,ranges,ramps,fork},{net,reverse,cube,model,beam,random,overWater}){
 const nothing=()=>false
 if(!isCountry(net?.code))return nothing
 const total=(net.path.length-1)*25,own=[]
 for(let m=0;m<=L;m+=25)own.push(at(m))
 // Keep clear of every other carriageway in sight, and of the road's own
 // return leg around a loop.
 const near=(a,x,z,r)=>Math.abs(a.x-x)<r&&Math.abs(a.z-z)<r&&Math.hypot(a.x-x,a.z-z)<r
 const others=(fork?.path||[]).filter(([x,z])=>own.some(p=>near(p,x,z,400))&&!own.some(p=>near(p,x,z,16)))
 const blocked=m=>{
  const p=at(m)
  if(p.y<surface+7||ranges.some(([a,b])=>origin+m>a-40&&origin+m<b+40)||overWater(origin+m)||overWater(origin+m-24)||overWater(origin+m+24))return true
  if(net.code==='CA'&&(reverse?total-origin-m:origin+m)<15900)return true
  if(fork&&m>fork.at-origin-80&&m<fork.at-origin+260)return true
  return others.some(([x,z])=>near(p,x,z,155))||own.some((q,i)=>Math.abs(i*25-m)>420&&near(p,q.x,q.z,250))
 }
 const count=Math.floor(L/step)+1,open=Array.from({length:count},(_,i)=>!blocked(i*step))
 yield
 // The bank tapers into the ground before a bridge, a tunnel or a junction.
 const rise=open.map((ok,i)=>{
  if(!ok)return 0
  let gap=lead
  for(let k=1;k*step<lead;k++)if(open[i-k]===false||open[i+k]===false){gap=(k-1)*step;break}
  return gap/lead
 })
 const beside=(m,r)=>{const u=(m-r.from)*r.dir;return u>=0&&u<=r.length?crossSection(u,r.linked):null}
 const ramp=m=>ramps.map(r=>beside(m,r)).filter(Boolean).reduce((a,b)=>!a||b.width-b.edge>a.width-a.edge?b:a,null)
 // Lateral position and height of the terrain at a distance from the deck.
 function profile(m,s){
  const deck=layout(origin+m),side=s<0&&ramp(m)
  const base=s<0?-5.9-widen(m):deck.x+5.9+widen(m),level=s<0?0:deck.other-deck.own
  const out=side?Math.max(0,side.width-side.edge-5):0,low=side?side.height:0
  const a=at(Math.max(0,m-12)),b=at(m),c=at(Math.min(L,m+12))
  const bend=(c.x-b.x)*(b.z-a.z)-(c.z-b.z)*(b.x-a.x),run=Math.hypot(b.x-a.x,b.z-a.z)*Math.hypot(c.x-b.x,c.z-b.z)||1
  // Lines square to the road meet at the centre of a bend.
  const reach=Math.min(1,Math.max(.12,.55*12/(Math.abs(bend/run)+1e-4)/(foot+yard+skirt)))
  return {base,level,out,low,reach}
 }
 const swell=(m,s)=>1.1*Math.sin((origin+m)*.013+s)+.7*Math.sin((origin+m)*.031+2*s)
 function ring(i,s){
  const m=i*step,k=rise[i],{base,level,out,low,reach}=profile(m,s)
  const ground=(x,y)=>{
   const p=at(m,base+s*x,0,false,true)
   p.y=Math.max(surface+.15,p.y+level+y)
   p.y=surface-.6+(p.y-surface+.6)*k
   return p
  }
  const far=ground(out+(foot+yard+skirt)*reach,0);far.y=surface-.6
  return [ground(0,-.62),ground(out?1.2:.3,low-.66),ground(out+.4,low-.66),ground(out+foot,Math.min(low,0)-drop),ground(out+foot+yard*reach,-drop-1+swell(m,s)),far]
 }
 const slope=[],land=[]
 for(const s of [-1,1]){
  let last=null
  for(let i=0;i<count;i++){
   if(i%80===0)yield
   const next=rise[i]||open[i]?ring(i,s):null
   if(last&&next)for(let k=0;k<5;k++){
    const [a,b,c,d]=[last[k],last[k+1],next[k+1],next[k]]
    const list=k<3?slope:land
    for(const p of s>0?[a,c,b,a,d,c]:[a,b,c,a,c,d])list.push(p.x,p.y,p.z)
   }
   last=next
  }
 }
 for(const [points,material] of [[slope,cutGrass],[land,shelf]])if(points.length){
  yield
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals()
  add(g,material,track).receiveShadow=true
 }
 // A spot on the shelf in window metres, or null off the bank.
 function spot(m,s,x){
  const i=Math.round(m/step)
  if(!(rise[i]>=1))return null
  const {base,level,out,low,reach}=profile(m,s)
  if(x>foot&&x-foot>yard*reach)return null
  const p=at(m,base+s*(out+x),0,false,true)
  p.y+=level+(x<foot?Math.min(low,0)-drop*x/foot:-drop-(1-swell(m,s))*(x-foot)/(yard*reach))
  return p
 }
 function tree(p,height,seed){
  const spread=height*(.27+.12*random(seed)),top=p.clone();top.y+=height*.6
  p.y-=.6
  beam(p,top,.12+height*.02,bark)
  for(let i=0;i<3;i++){
   const a=i*2.1+seed,r=i===2?0:spread*.55,w=spread*(.8+.35*random(seed*1.7+i))
   const leaf=model(crown,leaves)
   leaf.userData.tint=palette[Math.floor(random(seed+i*.2)*5.99)]
   leaf.position.set(top.x+Math.sin(a)*r,top.y+(i===2?spread*.6:spread*(random(seed-i)-.4)),top.z+Math.cos(a)*r)
   leaf.rotation.y=a;leaf.scale.set(w,w*.95,w)
  }
 }
 function house(p,m,s,seed){
  const w=7+3.5*random(seed),l=8+4*random(seed+.4),h=5.6+random(seed+.8)
  const q=at(m+2),r=at(m),turn=Math.atan2(q.x-r.x,q.z-r.z)+(random(seed+1.3)-.5)*.5
  const body=model(cube,urban);body.position.set(p.x,p.y+h/2-.4,p.z);body.scale.set(w,h+.8,l);body.rotation.y=turn
  const roof=model(gable,roofs[Math.floor(random(seed+2.1)*4.99)])
  roof.position.set(p.x,p.y+h,p.z);roof.scale.set(w+1.1,2+random(seed+3),l+.9);roof.rotation.y=turn
 }
 for(const s of [-1,1])for(let m=4;m<L;m+=9){
  if(Math.floor(m/9)%40===0)yield
  const seed=origin+m+s*.37,wood=Math.sin((origin+m)*.0061+s*1.9)+.8*Math.sin((origin+m)*.0173+s)
  if(wood>-.35&&random(seed)<.55+.3*wood){
   const p=spot(m,s,6+7*random(seed+.6))
   if(p)tree(p,4.6+4.8*random(seed+.2),seed)
  }
  if(wood>.55){
   const p=spot(m,s,17+38*random(seed+4))
   if(p)tree(p,8+7*random(seed+5),seed+6)
  }else if(Math.floor(m/9)%2&&random(seed+7)<(at(m).y>11?.3:.75)-.4*wood){
   // Mountains start 35 m out where the road is high.
   const p=spot(m,s,at(m).y>11?21+4*random(seed+8):24+36*random(seed+8))
   if(p)house(p,m,s,seed+9)
  }
 }
 return m=>open[Math.max(0,Math.min(count-1,Math.round(m/step)))]
}
