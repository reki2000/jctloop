// Curves between two roads on the shared 25 m grid. The first two samples of
// every connector repeat the approach, and up to three before them, so the
// car and the chase camera keep their heading across a route change.

// Hand-placed samples, then ease their offset out along the destination.
export function turnInto(src,i,dest,{turn,ease:[dx,dz,n]=[0,0,0],behind=3,climbFrom}){
 const path=dest.path.slice(),j=dest.index,back=Math.min(behind,i,j)
 let points=turn
 if(climbFrom!==undefined){
  const goal=path[j+turn.length+2][2]
  points=turn.map(([x,z],k)=>[x,z,climbFrom+(goal-climbFrom)*(k+1)/(turn.length+1)])
 }
 const prefix=[...src.slice(i-back,i+2),...points]
 path.splice(j-back,prefix.length,...prefix)
 for(let k=0;k<n;k++){
  const m=j+2+turn.length+k,[x,z,h]=path[m],t=1-k/n
  path[m]=[x+t*dx,z+t*dz,h]
 }
 return path
}
// Start a ramp beside the carriageway, positive to the right.
export function moveBeside(path,j,src,i,width,count){
 for(let k=0;k<count;k++){
  const [x,z,h]=path[j+k],dx=src[i+k+1][0]-src[i+k][0],dz=src[i+k+1][1]-src[i+k][1]
  const t=width*Math.min(1,(count-k)/4)/Math.hypot(dx,dz)
  path[j+k]=[x-dz*t,z+dx*t,h]
 }
}


// One cubic curve. Blend into the existing road
// on its original chainage so downstream events and interchanges stay aligned.
export function join(src,i,dest,j,n,{flyover,arms}={}){
 const path=dest.slice(),back=Math.min(3,j)
 path.splice(j-back,back+2,...src.slice(i-back,i+2))
 const a=src[i+1],b=dest[j+n],[out,into]=arms||Array(2).fill(Math.hypot(b[0]-a[0],b[1]-a[1])/65)
 const arc=[a],length=[0]
 for(let k=1;k<=80;k++){
  const t=k/80,u=1-t
  const p=a.map((v,h)=>u*u*u*v+3*u*u*t*(v+out*(v-src[i][h]))+
   3*u*t*t*(b[h]-into*(dest[j+n+1][h]-b[h]))+t*t*t*b[h])
  if(flyover){
   // Westbound ramps leave on the left before crossing above the B mainline.
   const lift=62*Math.sin(Math.PI*Math.min(1,t*2.5))**2/25
   p[0]+=(a[1]-src[i][1])*lift
   p[1]-=(a[0]-src[i][0])*lift
  }
  arc.push(p)
  length.push(length[k-1]+Math.hypot(p[0]-arc[k-1][0],p[1]-arc[k-1][1]))
 }
 let k=1
 for(let m=2;m<n;m++){
  const s=length[80]*(m-1)/(n-1)
  while(length[k]<s)k++
  const t=(s-length[k-1])/(length[k]-length[k-1])
  path[j+m]=arc[k].map((v,h)=>v*t+arc[k-1][h]*(1-t))
 }
 return path
}
// Oi has two hairpins. Fit each ramp through control points in the same
// projected coordinates as network.json and sample at ~25 m by arc length.
export function ramp(src,i,dest,via,spread=dest.index<40){
 if(spread)return rampFromOrigin(src,i,dest,via)
 const knots=[src[i],src[i+1],...via.map(([x,z,h=4])=>[x,z,h]),dest.path[dest.index],dest.path[dest.index+1]]
 const points=[src[i+1]],length=[0]
 for(let k=1;k<knots.length-2;k++){
  const [a,b,c,d]=knots.slice(k-1,k+3)
  for(let m=1;m<=24;m++){
   const t=m/24
   const p=b.map((v,h)=>v+.5*t*(c[h]-a[h]+t*(2*a[h]-5*v+4*c[h]-d[h]+t*(3*(v-c[h])+d[h]-a[h]))))
   const prev=points.at(-1)
   length.push(length.at(-1)+Math.hypot(p[0]-prev[0],p[1]-prev[1]))
   points.push(p)
  }
 }
 const count=Math.round(length.at(-1)/25),j=dest.index-count-1,path=dest.path.slice()
 path.splice(j-3,5,...src.slice(i-3,i+2))
 let k=1
 for(let m=1;m<count;m++){
  const s=length.at(-1)*m/count
  while(length[k]<s)k++
  const t=(s-length[k-1])/(length[k]-length[k-1])
  path[j+1+m]=points[k].map((v,h)=>points[k-1][h]*(1-t)+v*t)
 }
 return {path,start:j*25}
}
// Near a road's first sample there is no room for a long turn. Fit it on an
// extended grid, then spread it over the samples that exist. Later exits
// keep their stations.
function rampFromOrigin(src,i,{path,index},via){
 const pad=20,end=index+pad
 const fit=ramp(src,i,{path:Array(pad).concat(path),index:end},via,false)
 const points=path.slice(),start=fit.start/25
 for(let k=0;k<index;k++){
  const t=k<2?start+k:start+1+(k-1)*(end-start-1)/(index-1)
  const j=Math.floor(t)
  points[k]=fit.path[j].map((v,n)=>v+(fit.path[j+1][n]-v)*(t-j))
 }
 return {path:points,start:0}
}
