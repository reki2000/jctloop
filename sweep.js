// Connecting ramps for junctions without hand-placed control points. A ramp
// leaves beside the carriageway, turns once or twice at a constant radius,
// and joins beside the destination. Lateral offsets and radii are estimates.
const taper=4
// Length in samples over which both roads are drawn after a fork.
export const visible=13
const angle=v=>Math.atan2(v[1],v[0])
// Rounding must not turn a straight line into a full circle.
const turnBy=a=>{const t=((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI);return t>2*Math.PI-.004?0:t}

// Shortest path of bounded curvature between two poses (Dubins). Returns
// points about 5 m apart, or null when no curve needs less than one loop.
export function dubins(a,b,r){
 const c=Math.cos(a.t),s=Math.sin(a.t)
 const x=((b.x-a.x)*c+(b.y-a.y)*s)/r,y=(-(b.x-a.x)*s+(b.y-a.y)*c)/r,t=turnBy(b.t-a.t)
 const {sin,cos,atan2,sqrt,PI}=Math,paths=[]
 for(const m of [1,-1]){
  // Solve for a first turn of sign m by mirroring the other case.
  const Y=m*y,T=turnBy(m*t),sb=sin(T),cb=cos(T)
  // Same turn twice.
  let u=x-sb,v=Y-1+cb,p=Math.hypot(u,v),g=turnBy(atan2(v,u))
  paths.push([[m,g],[0,p],[m,turnBy(T-g)]])
  // Opposite turns.
  u=x+sb;v=Y-1-cb
  const q=u*u+v*v
  if(q>=4){
   p=sqrt(q-4)
   g=turnBy(atan2(v,u)+atan2(2,p))
   paths.push([[m,g],[0,p],[-m,turnBy(g-T)]])
  }
 }
 const bend=w=>w[0][1]+w[2][1]
 const best=paths.filter(w=>bend(w)<1.75*PI).sort((v,w)=>v.reduce((n,k)=>n+k[1],0)-w.reduce((n,k)=>n+k[1],0))[0]
 if(!best)return null
 const out=[[a.x,a.y]];let {x:X,y:Yy,t:A}=a
 for(const [m,len] of best){
  const n=Math.ceil(len*r/5)
  for(let i=0;i<n;i++){
   const step=len*r/n
   A+=m*step/r/2;X+=cos(A)*step;Yy+=sin(A)*step;A+=m*step/r/2
   out.push([X,Yy])
  }
 }
 out.bend=bend(best)
 return out
}
function bezier(a,b,n=20){
 const k=Math.hypot(b.x-a.x,b.y-a.y)/3
 return Array.from({length:n},(_,i)=>{
  const t=i/n,u=1-t
  const f=(p,c,q,e)=>u*u*u*p+3*u*u*t*(p+k*c)+3*u*t*t*(q-k*e)+t*t*t*q
  return [f(a.x,Math.cos(a.t),b.x,Math.cos(b.t)),f(a.y,Math.sin(a.t),b.y,Math.sin(b.t))]
 })
}
// Pose on a path. Positive offsets lie to the right of the traffic.
function pose(path,i,offset=0){
 const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=angle([b[0]-a[0],b[1]-a[1]])
 return {x:path[i][0]-Math.sin(t)*offset,y:path[i][1]+Math.cos(t)*offset,t}
}
function measure(points){
 const length=[0]
 for(let k=1;k<points.length;k++)length.push(length[k-1]+Math.hypot(points[k][0]-points[k-1][0],points[k][1]-points[k-1][1]))
 return length
}
function resample(points,count){
 const length=measure(points),out=[];let k=1
 for(let m=0;m<=count;m++){
  const s=length.at(-1)*m/count
  while(k<points.length-1&&length[k]<s)k++
  const t=(s-length[k-1])/(length[k]-length[k-1]||1)
  out.push(points[k-1].map((v,h)=>v+(points[k][h]-v)*t))
 }
 return out
}
// Let the steering build up gradually instead of jumping between arcs.
function ease(points){
 let p=points
 const reach=6
 for(let round=0;round<2;round++)p=p.map((v,i)=>{
  const n=Math.min(reach,i,p.length-1-i)
  if(!n)return v
  let x=0,y=0
  for(let k=-n;k<=n;k++){x+=p[i+k][0];y+=p[i+k][1]}
  return [x/(2*n+1),y/(2*n+1)]
 })
 return p
}

// Build the ramp for one choice of station i, destination sample j and
// radius r. Returns null when it needs a loop too many or, while searching
// below a cost limit, when its samples would be spaced unevenly.
export function sweep(src,i,dest,j,r,{split,merge,rise=0,limit,run=taper,aside=13}){
 if(!split)run=0
 if(i<0||i+run+2>=src.length||j<taper+4||j>=dest.length-1)return null
 const start=pose(src,i+1),out=pose(src,i+1+run,split*aside),beside=split?pose(src,i+1+taper,split*aside):null
 out.t+=split*.06
 const into=pose(dest,j-taper,merge*aside),end=pose(dest,j)
 into.t-=merge*.06
 const along=Array.from({length:Math.max(0,run-taper)},(_,k)=>pose(src,i+1+taper+k,split*aside)).map(p=>[p.x,p.y])
 if(run===taper&&beside)beside.t=out.t
 const arc=dubins(out,into,r)
 if(!arc)return null
 // The finished ramp is never much shorter than the arc itself.
 const least=arc.length*4.5
 if(least*(1+.1*arc.bend)+60000/r>(limit??Infinity))return null
 let line=resample(ease(resample([...run?bezier(start,beside):[],...along,...arc.slice(0,-1),...bezier(into,end),[end.x,end.y]],150)),150)
 const ramp=measure(line).at(-1)
 let length=ramp,count=Math.round(ramp/25)
 if(count>j-1){
  // A road that begins here has too few stations for the ramp. Share the
  // surplus among the following samples too, at up to 30 m each.
  const last=Math.ceil((ramp-25*j+30)/5)
  if(last>120||last>dest.length*.7)return null
  line=line.concat(dest.slice(j+1,last+1).map(p=>[p[0],p[1]]))
  j=last;length=measure(line).at(-1);count=j-1
 }
 const step=length/count
 if(limit&&(step<19||step>31))return null
 const first=j-count-1,path=dest.slice()
 for(let k=-Math.min(3,i,first);k<2;k++)path[first+k]=src[i+k]
 const low=src[i+1][2],high=dest[j][2]
 resample(line,count).forEach(([x,z],k)=>{
  if(!k||k===count)return
  const t=Math.min(1,k*step/ramp)
  path[first+1+k]=[x,z,low+(high-low)*t*t*(3-2*t)+rise*Math.sin(Math.PI*t)**2]
 })
 return {path,start:first*25,until:j*25,from:i,cost:ramp*(1+.1*arc.bend)+60000/r+Math.abs(step-25)*25}
}
// Search the best end and radius for a fixed start. Used by the fit script.
// A flyover (run and rise) is tried only where the ramp would otherwise cut
// across the road it left. `other` is that road from the fork on.
export function search(src,i,dest,node,options){
 const plain=scan(src,i,dest,node,options)
 if(!plain||!options.split||clears(plain,src.slice(i),options.split))return plain
 const around=scan(src,i,dest,node,options,true)
 const over=scan(src,i,dest,node,{...options,...flyover},true)
 return over&&!(around?.cost<over.cost)?{...over,flyover:1}:around
}
export const flyover={run:visible,rise:28}
// Signed distances in metres from the other road, positive to the right,
// at the first samples of a leg.
export function apart(leg,other){
 const j=leg.start/25
 return leg.path.slice(j,j+visible).map(p=>{
  let best=Infinity
  for(let n=1;n<Math.min(other.length,visible+1);n++){
   const [a,b]=[other[n-1],other[n]],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)
   const t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/l/l)),u=p[0]-a[0]-x*t,v=p[1]-a[1]-z*t
   const w=Math.hypot(u,v)*(x*v-z*u<0?-1:1)
   if(Math.abs(w)<Math.abs(best))best=w
  }
  return best
 })
}
// Whether the leg leaves to the given side and stays clear of the other
// road for as long as both are drawn.
export const clears=(leg,other,side)=>apart(leg,other).every((w,m)=>m<4||w*side>=(m<5?8.5:11))
function scan(src,i,dest,node,options,clear=false){
 let best=null
 for(let j=node+8;j<=node+80;j+=3)for(const r of options.radii??[260,200,150,110,80,60]){
  const fit=sweep(src,i,dest,j,r,{...options,limit:best?.cost??1e9})
  // Reject excessive grades before choosing a radius in mountainous areas.
  if(fit&&fit.path.slice(fit.start/25+1,fit.until/25+1).some(([x,z,h],k)=>{
   const [u,v,y]=fit.path[fit.start/25+k]
   return Math.abs(y-h)*.28>=.09*Math.hypot(u-x,v-z)
  }))continue
  if(fit&&(!best||fit.cost<best.cost)&&!(clear&&!clears(fit,src.slice(i),options.split)))best={...fit,end:j,r}
 }
 return best
}
