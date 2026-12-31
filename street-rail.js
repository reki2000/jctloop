import * as T from 'three'
import {streetLevel} from './street-profile.js'
import {pierClear} from './piers.js'

const slab=new T.MeshLambertMaterial({color:0xd1d3c9,side:T.DoubleSide})
const iron=0x3d6866,steel=0x526166,concrete=0xa5a69f,cream=0xe6e1d4
const up=new T.Vector3(0,1,0)
const point=([x,z],h=0)=>new T.Vector3(x,streetLevel+h,z)

// The station roof follows the uncut PLATEAU bottom polygon, including
// the part over the street. The height of the open space is estimated.
export function streetRail(plan,rail,label){
 const {track,o,piece}=plan
 const {path,floor,line,color,name}=rail
 const roads=plan.nearby.road
 // Keep four additional metres beyond the ordinary pier setback for
 // entrances and the outer edge of the wider sidewalks.
 const clearAt=p=>pierClear(roads,p,'',0)&&!plan.street.ends.some(end=>end.distanceTo(p)<12)
 const margin=p=>[-4,4].every(x=>[-4,4].every(z=>clearAt(p.clone().add(new T.Vector3(x,0,z)))))
 const stripe=new T.Color(color)
 const width=rail.code==='KASU'||line.startsWith('中央')?17:10
 function beam(a,b,w,h,c){
  o.position.lerpVectors(a,b,.5)
  o.lookAt(b)
  o.scale.set(w,h,a.distanceTo(b)+.03)
  piece(c)
 }
 function pole(a,b,w,c){
  o.position.lerpVectors(a,b,.5)
  o.rotation.set(0,0,0)
  o.scale.set(w,b.y-a.y,w)
  piece(c)
 }
 if(floor){
  const ring=floor.ring,top=floor.height
  const g=new T.ShapeGeometry(new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z))))
  g.rotateX(-Math.PI/2);g.translate(0,streetLevel+top,0)
  const roof=new T.Mesh(g,slab)
  roof.castShadow=true;track.add(roof)
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   const run=(h,w,t,c)=>beam(point(a,h),point(b,h),w,t,c)
   run(top-.27,.45,.56,cream)
   run(top-.66,.4,.22,stripe)
   run(8.32,.35,.82,concrete)
   // Glazed concourse facing the pavement. Do not close the street
   // beneath the station, even when the source is a single solid.
   const count=Math.ceil(point(a).distanceTo(point(b))/3)
   const wallAt=(j,h)=>point(a,h).lerp(point(b,h),j/count)
   for(let j=0;j<count;j++){
    const start=wallAt(j,0),end=wallAt(j+1,0)
    if(!margin(start)||!margin(end))continue
    const strip=(h,w,t,c)=>beam(wallAt(j,h),wallAt(j+1,h),w,t,c)
    strip(1.8,.22,4.4,0x344e58)
    strip(5.55,.32,3.35,0xcacac2)
    strip(3.85,.84,.38,cream)
    strip(4.36,.43,.47,stripe)
    strip(.39,.37,.42,steel)
    pole(start,wallAt(j,7),.39,concrete)
    pole(wallAt(j+.5,.58),wallAt(j+.5,3.85),.26,steel)
   }
   const n=Math.ceil(point(a).distanceTo(point(b))/7)
   for(let j=0;j<n;j++){
    const v=point(a,8).lerp(point(b,8),j/n)
    pole(v,v.clone().setY(streetLevel+top-.55),.24,steel)
   }
  }
 }
 // Keep a continuous deck through bends. Sample by length so supports
 // and carriage positions don't move when the driving direction changes.
 const curve=new T.CurvePath()
 for(let i=1;i<path.length;i++)curve.add(new T.LineCurve3(point(path[i-1]),point(path[i])))
 const length=curve.getLength()
 function at(m,h=0,x=0){
  const a=curve.getPoint(Math.min(1,m/length))
  const tangent=curve.getPoint(Math.min(1,(m+.5)/length)).sub(curve.getPoint(Math.max(0,(m-.5)/length)))
  return a.addScaledVector(up,h).addScaledVector(tangent.cross(up).normalize(),x)
 }
 const bays=Math.ceil(length/28),bay=length/bays
 for(let i=0;i<=bays;i++){
  const d=i*bay
  if(i){
   const run=(h,x,w,t,c)=>beam(at(d-bay,h,x),at(d,h,x),w,t,c)
   run(7.53,0,width,1.1,concrete)
   for(const s of [-1,1]){
    const edge=s*width/2
    run(7.47,edge,.31,1.84,iron)
    run(6.58,edge,.57,.15,steel)
    run(8.55,edge,.24,.55,cream)
    run(6.95,edge*.46,.9,.65,iron)
    for(let j=0;j<8;j++){
     const u=d-j*bay/8
     pole(at(u,6.62,edge),at(u,8.35,edge),.43,iron)
    }
    for(const r of [-.65,.65])run(8.16,s*2.3+r,.13,.16,steel)
   }
   for(let j=0;j<4;j++){
    const u=d-j*bay/4
    beam(at(u,6.9,-width/2),at(u,6.9,width/2),.48,.44,steel)
   }
  }
  // Check the full support envelope, including the pedestrian space.
  const clear=[-width*.32,0,width*.32].every(x=>{
   const p=at(d,0,x)
   return margin(p)
  })
  if(clear){
   for(const s of [-1,1])pole(at(d,-2,s*width*.29),at(d,6.12,s*width*.29),1.24,concrete)
   beam(at(d,6.25,-width*.48),at(d,6.25,width*.48),1.9,.82,concrete)
  }
 }
 // The camera sees the station entrance across the street. Intersect
 // the surveyed ring with successive transverse slices of the track.
 if(floor)for(const s of [-1,1]){
  for(let dist=22;dist<110;dist+=2){
   const d=rail.along+dist*s
   if(d<2||d>length-2)break
   const center=at(d),axis=at(d+1).sub(at(d-1)).normalize()
   const hits=[]
   for(let i=0;i<floor.ring.length;i++){
    const a=point(floor.ring[i]),b=point(floor.ring[(i+1)%floor.ring.length])
    const u=a.clone().sub(center).dot(axis),v=b.clone().sub(center).dot(axis)
    if((u<0)!==(v<0))hits.push(a.lerp(b,u/(u-v)))
   }
   if(hits.length!==2)continue
   const [a,b]=hits
   if(a.distanceTo(b)<6||![a,b,center].every(margin))continue
   const front=(t,h)=>a.clone().lerp(b,t).addScaledVector(up,h)
   beam(front(0,5.7),front(1,5.7),.5,2.7,concrete)
   beam(front(0,4.15),front(1,4.15),1.8,.42,stripe)
   for(const u of [.04,.2,.8,.96])pole(front(u,-1),front(u,5),.62,cream)
   for(let j=0;j<5;j++){
    const v=front(.28+.11*j,.7)
    beam(v.clone().addScaledVector(axis,-.8),v.clone().addScaledVector(axis,.8),.35,1.05,steel)
   }
   label(name+'駅',front(.5,5.5).addScaledVector(axis,-s*.32),Math.min(7,a.distanceTo(b)*.8),1.45,Math.atan2(-s*axis.x,-s*axis.z))
   break
  }
 }
 const cars=Math.min(6,Math.floor(length/19))
 for(let i=0;i<cars;i++){
  const m=length/2+(i-(cars-1)/2)*19
  const car=(h,w,t,c)=>beam(at(m-9.18,h,2.3),at(m+9.18,h,2.3),w,t,c)
  car(9.95,2.85,3.22,0xbcc2c3)
  car(10.31,2.92,1.1,0x253940)
  car(9.45,2.95,.46,stripe)
  for(const s of [-1,1])for(let j=-8;j<=8;j+=2)
   pole(at(m+j,9.75,2.3+s*1.43),at(m+j,10.9,2.3+s*1.43),.16,cream)
 }
 const d=rail.along,axis=at(d+1).sub(at(d-1)).normalize()
 for(const s of [-1,1]){
  const normal=axis.clone().cross(up).multiplyScalar(s)
  const text=name?name+'駅  '+line:line
  label(text,at(d,7.53,s*(width/2+.27)),11,1.53,Math.atan2(normal.x,normal.z))
 }
}
