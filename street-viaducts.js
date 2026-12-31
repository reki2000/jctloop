import {pierClear} from './piers.js'
import {carriageway} from './cross-section.js'

// Forward stations in metres. GSI experimental_bvmap, z14, road layer.
// Nearby elevated toll roads are candidates, not a measurement of clearance.
// Only longitudinal overlaps are included. See STREET-ROADS.md.
const spans={
 NAKA:[[2650,3550]],
 YAMA:[[275,1100],[1250,1525],[1700,2050]],
 SHOWA:[[2575,6625]],
 KOS:[[1525,3775],[4225,4450],[4725,4950],[5400,5875]],
 ROPP:[[1225,4325]],
 TAMA:[[0,500],[1175,2225],[2325,3475]],
 KEI2:[[3600,3850]]
}
export function viaducts(code,total,reverse){
 const rows=spans[code]||[]
 return reverse?rows.map(([a,b])=>[total-b,total-a]).reverse():rows
}

export function streetViaduct(plan){
 const {roadCode,total,reverse,origin,L,open,fork,split,at,nearby}=plan
 // Girder offsets are physical dimensions, independent of lane tapers.
 // The Sobu tracks pass below the Ueno Line. Rise gradually on both
 // approaches and leave the entire rail corridor free of median piers.
 const station=d=>reverse?total-origin-d:origin+d
 const distance=d=>Math.abs(station(d)-4161)
 const lift=d=>roadCode==='SHOWA'?6*Math.max(0,Math.min(1,(180-distance(d))/150)):0
 const block=(d,x,y,w,h,z,c,r,u)=>{
  const rise=lift(d)
  if(rise&&y>6&&z>8){
   const {o,piece}=plan
   const end=k=>at(k,x,y+lift(k),false,true)
   const a=end(d-z/2),b=end(d+z/2)
   o.position.lerpVectors(a,b,.5);o.lookAt(b);o.scale.set(w,h,a.distanceTo(b));piece(c)
  }else if(y>6)plan.block(d,x,y+rise,w,h,z,c,r,u,true)
  else if(h>7)plan.block(d,x,y+rise/2,w,h+rise,z,c,r,u,true)
  else plan.block(d,x,y,w,h,z,c,r,u,true)
 }
 const center=carriageway.spacing/2
 plan.canopy=viaducts(roadCode,total,reverse)
 for(const [a,b] of plan.canopy){
  // Keep the bays stationary as the streamed road window moves.
  const bays=Math.ceil((b-a)/36),bay=(b-a)/bays
  for(let i=Math.max(0,Math.floor((origin-a)/bay));i<bays;i++){
   const d=a+i*bay-origin
   if(d>L)break
   for(let k=0;k<4;k++){
    const m=d+bay*(k+.5)/4
    block(m,center,8.84,18.8,.38,.34,0x475765)
    block(m,center,8.61,18.8,.09,.47,0x667784)
    block(m,center,10,20,.8,bay/4+.24,0x898e92)
    for(const s of [-1,1]){
     block(m,center+s*9.8,11,.36,1.6,bay/4+.24,0xb0b5bb)
     block(m,center+s*5,9,.43,1.45,bay/4+.24,0x507687)
     block(m,center+s*5,8.28,1.02,.14,bay/4+.28,0x435860)
     block(m,center+s*8.45,9.08,.34,.34,bay/4+.24,0x69685f)
     block(m,center+s*9.1,8.85,.64,.1,bay/4+.24,0x646c71)
    }
   }
   if(roadCode==='SHOWA'&&distance(d)<23||open(d)||fork&&Math.abs(d-split)<150)continue
   // Co-linear expressway data describes the deck being supported.
   const above={SHOWA:'1U',ROPP:'3',TAMA:'3',KOS:'4',KEI2:'2'}[roadCode]
   if(nearby&&!pierClear(nearby.road?.filter(({value})=>value.code!==above),at(d,center),roadCode,reverse?total-origin-d:origin+d))continue
   for(const s of [-1,1]){
    block(d,center+s*5,8.22,1.25,.15,1.5,0x303837)
    block(d+s*1.3,center,3.67,.21,7.32,.2,0x686e70)
    block(d+s*1.43,center,1.1,1.05,1.82,.08,0xf2b635)
    for(const h of [.56,1.12,1.68])block(d+s*1.49,center,h,1.01,.22,.05,0x24282b)
   }
   block(d,center,3.9,1.1,7.8,2.5,0xaaa69f,0,true)
   block(d,center,7.7,15,1,2.5,0x979998)
   for(const s of [-1,1])block(d,center+s*5,7.15,1.4,.12,.45,0xffe3a0)
  }
 }
}
