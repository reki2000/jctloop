import {footbridges} from './footbridges.js'
import {nameCrossings} from './named-crossings.js'
import {turnaround} from './street-turn.js'
import {Vector3 as V} from 'three'
import {surface} from './tunnel-depth.js'
import {isStreet} from './tokyo-streets.js'
import nodes from './street-nodes.json' with {type:'json'}
import reviews from './signal-review.json' with {type:'json'}

// Keep course transfers explicit, but do not build a surface crossing on the through road.
const separated=new Set(reviews.filter(r=>r.exclude).map(r=>r.code+':'+r.m))

// The sea surface is two metres above the base terrain plane.
export const streetLevel=surface+2.35
export const urban=code=>isStreet(code)||code==='RB'
// Longitudinal matches to elevated, non-toll GSI road segments (ftCode
// 2703/2713, lvOrder > 0). Heights and approach grades are visual estimates.
const spans={
 RB:[[250,3650]],KOS:[[7425,7575]],YAMA:[[3200,3350]],
 KAN7:[[6725,6875],[9500,9650],[16125,16250]],
 KAN8:[[2875,3025],[6750,7050]],NAKA:[[7200,7900]]
}
export const elevated=(code,m)=>!!spans[code]?.some(([a,b])=>m>a&&m<b)
export function streetHeight(code,m){
 for(const [a,b] of spans[code]||[]){
  if(m<=a||m>=b)continue
  const t=Math.min(1,Math.min(m-a,b-m)/Math.min(140,(b-a)/2))
  return streetLevel+Math.min(7,(b-a)*.024)*t*t*(3-2*t)
 }
 return streetLevel
}
export const streetNodes=code=>nodes[code]||[]
export function streetPlan(plan,leg){
 const {roadCode:code,origin,reverse,total,L}=plan
 const station=d=>reverse?total-origin-d:origin+d
 const rails=(plan.nearby?.streetRail||[]).filter(({value})=>value.code===code)
 const underRail=d=>rails.some(({value})=>Math.abs(station(d)-value.m)<22)
 const ground=d=>!elevated(code,station(d))
 const distance=turnaround(leg)
 const turn=d=>distance?distance(origin+d):Infinity
 const crossings=[]
 function add(m,arms){
  const d=m-origin
  if(turn(d)<42||d< -40||d>L+40||!ground(d)||crossings.some(c=>Math.abs(c.d-d)<55))return
  crossings.push({d,arms})
 }
 for(const [m,arms] of leg?.junctions||[])add(m,arms)
 for(const [m,...arms] of streetNodes(code)){
  if(separated.has(code+":"+m))continue
  const directed=reverse?total-m:m
  if(!leg||directed>=leg.start&&directed<=leg.end)add(directed,arms)
 }
 nameCrossings(code,m=>(reverse?total-m:m)-origin,leg,origin,crossings,add)
 const atCrossing=(d,pad=16)=>crossings.some(c=>Math.abs(c.d-d)<pad)
 const bridges=footbridges(plan)
 const nearBridge=(d,r=32)=>bridges.some(b=>Math.abs(b.d-d)<r)
 return {bridges,nearBridge,ground,underRail,turn,junctions:(leg?.junctions||[]).map(([m])=>m),crossings,atCrossing,spans:!!spans[code],ends:[]}
}

// Sample the two carriageways and the selectable fork before blocking an arm.
export function closedArms(center,d,arms,fork,split){
 const p=center(d),directions=[]
 const axis=v=>v.clone().sub(p).setY(0).normalize()
 const active=[axis(center(d-36)),axis(center(d+36))]
 if(fork&&Math.abs(split-d)<100&&fork.path.length){
  const [x,z]=fork.path.at(-1)
  active.push(axis(new V(x,0,z)))
 }
 for(const angle of arms){
  const rad=angle*Math.PI/180,dir=new V(Math.cos(rad),0,Math.sin(rad))
  if(active.some(v=>v.dot(dir)>.68)||directions.some(v=>v.dot(dir)>.7))continue
  // No barrier may enter either of the two driven carriageways.
  const end=p.clone().addScaledVector(dir,24)
  let clear=true
  for(let m=d-48;m<=d+48;m+=4)if(center(m).distanceTo(end)<17)clear=false
  if(!clear||fork?.path.some(([x,z])=>Math.hypot(end.x-x,end.z-z)<19))continue
  directions.push(dir)
 }
 return directions
}

// Change only the navigator's copy. Ramp decisions, signs and traffic still
// use the authored network stations. A tour turn owns its transfer position.
export function alignStreetGuidance(rows,roadCode,total,reverse,leg){
 if(!urban(roadCode))return rows
 const {crossings}=streetPlan({roadCode,total,reverse,L:total,origin:0},leg)
 const signals=new Map(crossings.filter(c=>c.name).map(c=>[c.name.id,c]))
 const aligned=[]
 for(const row of rows){
  const signal=signals.get(row[11]?.signal)
  if(leg?.turns?.some(t=>t.name===row[1])){
   aligned.push(row)
   continue
  }
  if(row[9]==='choice'){
   aligned.push([row[0],row[1]+'分岐',row[2]+' fork',...row.slice(3)])
   if(signal&&signal.d!==row[0]){
    const {ja,en}=signal.name
    aligned.push([signal.d,ja+'交差点',(en||ja)+' intersection','signal'])
   }
  }else if(row[9]==='link'&&signal){
   const {ja,en}=signal.name
   aligned.push([signal.d,ja+'交差点',(en||ja)+' intersection',...row.slice(3)])
  }else if(row[9]==='link'&&row[11]?.connection){
   aligned.push([row[0],row[1]+'接続部',row[2]+' connection',...row.slice(3)])
  }else aligned.push(row)
 }
 return aligned.sort((a,b)=>a[0]-b[0])
}
