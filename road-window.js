import {urban} from './street-profile.js'
// A connector occupies the destination's distance grid. Earlier samples
// belong to a different approach. Never interpolate across that boundary.
export function roadOrigin(distance,entry,leg){
 // Keep the approach for the rear camera without replaying an earlier
 // return trip as a second road through the same intersection.
 const approach=leg&&urban(leg.code)?leg.start-200:0
 return Math.max(0,approach,Math.floor(distance/3000)*3000-600,(entry?.start??0)-50)
}

// Round only the wrap of a continuous ring. Branches at Edobashi keep
// their separate survey tangents. Keep station indices and lap length.
export function roundSeam(end,start,code){
 const last=end.length-1,n=5
 const a=end[last-n],c=start[n]
 // The endpoints share a map position, but the height samples differ.
 const b=end[last].map((v,k)=>(v+start[0][k])/2)
 // Kasai turns nearly 90 degrees. Use the cubic quarter-circle control
 // distance there. 2/3 preserves the original quadratic at Edobashi.
 const arm=code==='C2'?4*(Math.SQRT2-1)/3:2/3
 for(let i=-n+1;i<n;i++){
  const t=(i+n)/(2*n),u=1-t
  const p=a.map((v,k)=>{
   const left=v+arm*(b[k]-v),right=c[k]+arm*(b[k]-c[k])
   return u**3*v+3*u*u*t*left+3*u*t*t*right+t**3*c[k]
  })
  if(i<=0)end[last+i]=p
  if(i>=0)start[i]=p
 }
}

// Read only the requested sample interval, including any part of a
// connector or ring continuation that overlaps the visible window.
export function renderRoad(p,choice,wrap,from=0,to=Infinity){
 const leg=choice?.shared?choice.right:choice?.seam?choice.left:null
 const split=leg?choice.at/25:p.length
 const view=p.slice(from,Math.min(split,to))
 const tail=choice?.tail??leg?.path??wrap
 if(tail&&to>split){
  const offset=choice?.tail?0:leg?leg.start/25:1
  const count=leg?25:24
  view.push(...tail.slice(offset+Math.max(0,from-split),offset+Math.min(count,to-split)))
 }
 return view
}

// The displayed spline can outlive the route change if its continuation
// contains the same samples as the selected destination.
export function matchesContinuation(link,sampleAt){
 for(const m of [25,100,150,175,200,225]){
  const point=link.path?.[(link.start+m)/25]
  if(!point)return false
  const {x,z}=sampleAt(m)
  if(Math.hypot(x-point[0],z-point[1])>.25)return false
 }
 return true
}

export function handoffStation(link,nextFork,length){
 if(length<=link.start+300)return null
 const handoff=Math.min(link.start+180,nextFork)
 // A lane-offset branch needs its full transition back to the base path.
 if(handoff<link.start+180&&(link.shared||link.shift))return null
 return handoff>link.start?handoff:null
}

// The retained spline was matched through +225 m. Allow the next scene
// to keep building through +180 m, leaving room for the camera and the
// final 40 m approach to the next decision.
export function junctionHandoffDeadline(start,trigger,decision){
 return Math.max(trigger,Math.min(start+180,decision-40))
}
