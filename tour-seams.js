import {urban,streetNodes} from './street-profile.js'
// Fit the two sampled approaches once. Both adjacent chapters read from
// this same circular path, including the points used to compute tangents.
export function joinChapters(path,legs){
 const n=path.length
 const wrap=k=>(k+n)%n
 const mid=(a,b)=>a.map((x,i)=>(x+b[i])/2)
 for(const [j,next] of legs.entries()){
  const prev=legs.at(j-1),k=next.base/25
  const centred=leg=>urban(leg.code)&&leg.code!=='RB'
  if(centred(prev)!==centred(next)){
   prev.axisOut=true
   next.axisIn=true
  }
  const a=prev.points[prev.end/25],b=next.points[next.start/25]
  if(Math.hypot(a[0]-b[0],a[1]-b[1])>100)throw Error('Missing road '+prev.code+' → '+next.code)
  if(next.code!==prev.code&&urban(next.code)&&urban(prev.code)){
   // Preserve unused arms from the original roads before fitting the turn.
   const arms=[]
   for(const [leg,m] of [[prev,prev.end],[next,next.start]]){
    const i=m/25,p=leg.points[i]
    for(const q of [leg.points[i-2],leg.points[i+2]])if(q)arms.push(Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI)
    const ref=leg.rev?(leg.points.length-1)*25-m:m
    const node=streetNodes(leg.code).find(([s])=>Math.abs(s-ref)<45)
    if(node)arms.push(...node.slice(1))
   }
   for(const [leg,m] of [[prev,prev.end],[next,next.start]])(leg.junctions??=[]).push([m,arms])
  }
  if(next.code===prev.code&&next.rev!==prev.rev&&urban(next.code)&&
     next.start===0&&prev.end===(prev.points.length-1)*25){
   prev.turnOut=true
   next.turnIn=true
  }
  const center=mid(a,b)
  if(prev.code!==next.code&&urban(prev.code)&&urban(next.code)&&roundCorner(path,k,wrap,center))continue
  const u=path[wrap(k-2)],v=path[wrap(k+2)]
  const x=center[0]-u[0],z=center[1]-u[1],len=Math.hypot(x,z)||1
  // Give the demo a turning arc at a dead end instead of reversing the
  // camera in place. These are game turns, not surveyed turning permissions.
  const back=(x*(v[0]-center[0])+z*(v[1]-center[1]))/len< -32
  let tx=v[0]-u[0],tz=v[1]-u[1]
  if(back||Math.hypot(tx,tz)<12){tx=z;tz=-x}
  const step=(back?13:Math.max(12,Math.min(30,Math.hypot(tx,tz)/4)))/Math.hypot(tx,tz)
  const corner=mid(center,mid(u,v))
  if(back){
   corner[0]=center[0]-x*.25
   corner[1]=center[1]-z*.25
  }
  path[k]=corner
  for(const sign of [-1,1]){
   const p=[corner[0]+sign*tx*step,corner[1]+sign*tz*step,corner[2]]
   path[wrap(k+sign)]=p
   const end=path[wrap(k+sign*5)]
   for(let j=1;j<4;j++){
    path[wrap(k+sign*(j+1))]=p.map((a,i)=>a+(end[i]-a)*j/4)
   }
  }
 }
 for(const leg of legs){
  const start=leg.start/25,end=leg.end/25,base=leg.base/25
  const survey=leg.points
  leg.points=leg.points.slice()
  for(let i=Math.max(0,start-148);i<=end;i++){
   leg.points[i]=path[wrap(base+i-start)]
  }
  if(leg.turnIn||leg.turnOut){
   leg.deck=leg.points.slice()
   // Discard only the demo spline's five fitted samples at a reversal.
   for(let j=0;j<5;j++){
    if(leg.turnIn)leg.deck[start+j]=survey[start+j]
    if(leg.turnOut)leg.deck[end-j]=survey[end-j]
   }
  }
  leg.wrap=Array.from({length:25},(_,i)=>path[wrap(base+end-start+i)])
 }
}
// Round acute street connections inside the wedge between the two arms.
// The old dead-end fallback chose a perpendicular with a fixed sign, which
// could send the approaching and departing ribbons across one another.
function roundCorner(path,k,wrap,center){
 const arms=[-1,1].map(sign=>{
  const p=path[wrap(k+sign*5)]
  const x=p[0]-center[0],z=p[1]-center[1],length=Math.hypot(x,z)
  return {x:x/length,z:z/length,length,p,sign}
 })
 const [a,b]=arms
 const dot=a.x*b.x+a.z*b.z
 if(dot<.25||dot>.97)return false
 const cos=Math.sqrt((1+dot)/2),sin=Math.sqrt((1-dot)/2)
 const ux=(a.x+b.x)/(2*cos),uz=(a.z+b.z)/(2*cos)
 const vx=(b.x-a.x)/(2*sin),vz=(b.z-a.z)/(2*sin)
 const tangent=Math.min(32*cos/sin,a.length,b.length)
 const radius=tangent*sin/cos,angle=Math.acos(sin)
 const steps=Math.max(1,Math.round(5*radius*angle/(radius*angle+(a.length+b.length)/2-tangent)))
 for(const {sign,length,p,x,z} of arms){
  for(let i=1;i<5;i++){
   let dx,dz
   if(i<=steps){
    const t=angle*i/steps
    const along=tangent/cos-radius*Math.cos(t),across=sign*radius*Math.sin(t)
    dx=along*ux+across*vx
    dz=along*uz+across*vz
   }else{
    const d=tangent+(length-tangent)*(i-steps)/(5-steps)
    dx=x*d;dz=z*d
   }
   path[wrap(k+sign*i)]=[center[0]+dx,center[1]+dz,center[2]+(p[2]-center[2])*i/5]
  }
 }
 // Keep the tangent identical on either side of the chapter boundary.
 path[k]=path[wrap(k-1)].map((v,i)=>(v+path[wrap(k+1)][i])/2)
 return true
}
