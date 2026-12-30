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

export function streetViaduct({roadCode,total,reverse,origin,L,block,open,fork,split,at,nearby}){
 const center=carriageway.spacing/2
 for(const [a,b] of viaducts(roadCode,total,reverse)){
  // Keep the bays stationary as the streamed road window moves.
  const bays=Math.ceil((b-a)/36),bay=(b-a)/bays
  for(let i=Math.max(0,Math.floor((origin-a)/bay));i<bays;i++){
   const d=a+i*bay-origin
   if(d>L)break
   for(let k=0;k<4;k++){
    const m=d+bay*(k+.5)/4
    block(m,center,10,20,.8,bay/4+.24,0x898e92)
    for(const s of [-1,1]){
     block(m,center+s*9.8,11,.36,1.6,bay/4+.24,0xb0b5bb)
     block(m,center+s*5,9,1.1,1.45,bay/4+.24,0x507687)
    }
   }
   if(open(d)||fork&&Math.abs(d-split)<150)continue
   if(nearby&&!pierClear(nearby.road,at(d,center),roadCode,reverse?total-origin-d:origin+d))continue
   block(d,center,3.9,1.1,7.8,2.5,0xaaa69f,0,true)
   block(d,center,7.7,15,1,2.5,0x979998)
   for(const s of [-1,1])block(d,center+s*5,7.15,1.4,.12,.45,0xffe3a0)
  }
 }
}
