import {surface} from './tunnel-depth.js'
// Reject crossings, including a second turn of the same spiral.
// Survey samples mark a carriageway centre, not the full road width.
export function pierClear(roads,point,code,station){
 if(!roads)return true
 for(const {value:r} of roads){
  const width=r.code==='RB'?27:18
  for(let i=1;i<r.points.length;i++){
   if(r.code===code&&Math.abs(station-r.start-(i-.5)*25)<65)continue
   const [a,b]=r.points[i-1],[c,d]=r.points[i]
   if(point.x<Math.min(a,c)-width||point.x>Math.max(a,c)+width||
      point.z<Math.min(b,d)-width||point.z>Math.max(b,d)+width)continue
   const x=point.x-a,z=point.z-b,u=c-a,v=d-b
   const t=Math.max(0,Math.min(1,(x*u+z*v)/(u*u+v*v||1)))
   if((x-t*u)**2+(z-t*v)**2<width**2)return false
  }
 }
 return true
}

export function support(plan,d,x,y){
 const m=plan.origin+d,station=plan.reverse?plan.total-m:m
 const top=plan.at(d,x,y-1)
 if(!pierClear(plan.nearby?.road,top,plan.roadCode,station))return
 const bottom=plan.ground?.(top)??surface,h=top.y-bottom
 if(h>1)plan.block(d,x,y-1-h/2,1.7,h,2.5,0x8b8d89,0,true)
}
