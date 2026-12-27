// Visual datum shared by the terrain and highway. Reserve 10.5 m for
// lining, lights and overhead signs plus a minimum 3 m layer of cover.
import {bayOffset,tatsumiBore} from './bay-stations.js'
export const surface=-14
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function tunnelProfile(code,total,ranges){
 // Tomei tunnels pass through mountains at the approach elevation.
 if(code==='E1')return (m,normal)=>normal
 const spans=ranges.map(([a,b])=>[a,b])
 // Match the connecting route at the underground splits. These extensions
 // affect the approach grade only, not portal locations or tunnel lengths.
 if(code==='4')spans.push([0,275])
 if(code==='9')spans.push([total-260,total])
 if(code==='B'||code==='C2')spans.push(tatsumiBore.map(m=>code==='B'?m:m+bayOffset))
 if(code==='C1')spans.push([4125,4425])
 spans.sort((a,b)=>a[0]-b[0])
 const lead=code==='west'?75:25
 return (m,normal)=>{
  let before=Infinity,after=Infinity
  for(const [a,b] of spans){
   if(m<a){after=a-m;break}
   if(m<=b)return surface-14
   before=Math.min(before,m-b)
  }
  // Two nearby portals share a shallow rise. Adding their slopes would
  // produce an artificial hump or an excessively steep descent.
  const half=(before+after)/2-lead
  if(half<=0)return surface-14
  const distance=Math.min(before,after)-lead
  const exposed=smooth(distance/Math.min(650,half))*Math.min(1,half/650)**2
  return normal*exposed+(surface-14)*(1-exposed)
 }
}
