import * as T from 'three'
import {carriageway as road} from './cross-section.js'

export const randomStreet=n=>{
 const x=Math.sin(n*12.9898+78.233)*43758.5453
 return x-Math.floor(x)
}

// Stable stations on the reference line. Leave a clear strip for tactile
// paving, breaks for entrances, and sight lines at every crossing.
export function* verge(plan){
 const {origin,L,total,reverse,street,open,fork,split}=plan
 const start=reverse?total-origin-L:origin,end=start+L
 for(let m=Math.ceil(start/16)*16;m<end;m+=16){
  for(const side of [-1,1]){
   const seed=m+93*(reverse?-side:side)
   const d=(reverse?total-m:m)-origin
   if(street.nearBridge?.(d)||!street.ground(d)||street.turn(d)<35||street.atCrossing(d,29)||
    fork&&Math.abs(d-split)<300||[-7,0,7].some(k=>open(d+k)))continue
   const x=side<0?-6:road.spacing+6
   yield {d,side,x,seed,tree:!street.underRail?.(d)&&m%32!==0&&randomStreet(seed)>.16,rail:randomStreet(seed+13)}
  }
 }
}

export function throughLanes(plan,d,dir){
 const {street,origin,L,widen,fork,split}=plan
 if(d<4||d>L-4||street.turn(d)<55||street.atCrossing(d,21)||!street.ground(d)||
    fork&&Math.abs(d-split)<300||plan.open(d))return []
 const crossing=origin+d+dir*34
 if(crossing<0||crossing>plan.total||street.junctions?.some(m=>Math.abs(m-crossing)<55))return []
 const lanes=[-road.lane,road.lane]
 const width=Math.min(...[0,12,24,34].map(m=>widen(d+dir*m)))
 for(let w=road.laneWidth;w<=width;w+=road.laneWidth)lanes.push(-road.lane-w)
 return lanes
}

// One indexed pavement mesh per road window. All dimensions are metres.
const paint=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.76})
export function streetDetail(plan){
 const {at,street,track,block,widen}=plan
 const positions=[],colors=[],indices=[]
 function shape(d,x,points,color,h=.036,dir=1){
  const start=positions.length/3,c=new T.Color(color)
  for(const [u,v] of points){
   const pos=at(d+v*dir,(x+u)*dir,h,dir<0,true)
   positions.push(pos.x,pos.y,pos.z);colors.push(c.r,c.g,c.b)
  }
  for(let i=2;i<points.length;i++)indices.push(start,start+i-1,start+i)
 }
 function rect(d,x,w,l,color,y,dir){
  shape(d,x,[[-w,-l],[w,-l],[w,l],[-w,l]],color,y,dir)
 }
 for(const {d:m} of street.crossings)for(const dir of [-1,1]){
  const d=m-dir*34
  const lanes=throughLanes(plan,d,dir)
  for(const x of lanes){
   rect(d,x,.105,1.68,0xeae9df,.04,dir)
   shape(d,x,[[0,2.8],[.68,.9],[0,1.32],[-.68,.9]],0xeae9df,.042,dir)
   if(x<0)rect(d+dir*5,x+road.lane,.075,12,0xe4e2d7,.038,dir)
  }
  // Warning tiles across each approach at the kerb ramp.
  for(const side of [-1,1]){
   const q=m+side*17.2
   if(!street.ground(q)||street.turn(q)<22)continue
   for(let i=0;i<7;i++)rect(q,-5.3-widen(q)-i*.42,.20,.32,0xe1af39,.19,dir)
  }
 }
 for(const {d,x,side,seed,rail} of verge(plan)){
  const along=plan.reverse?-1:1,dir=-side,edge=-road.half-widen(d)
  rect(d,edge+.21,.17,.39,0x34393c,.026,dir)
  for(let i=-3;i<=3;i++)rect(d+i*.1,edge+.21,.15,.019,0x777d79,.031,dir)
  if(randomStreet(seed+2)<.32){
   const lid=-3.14-widen(d)
   for(const [r,h,color] of [[.38,.025,0x303338],[.325,.03,0x606261]]){
    shape(d,lid,Array.from({length:16},(_,i)=>[r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8)]),color,h,dir)
   }
   for(let j=-2;j<=2;j++)rect(d+j*.093,lid,.21,.014,0x42474a,.035,dir)
  }
  if(rail<.32){
   const u=x-side*.53
   for(const k of [3,5,7,9])block(d+along*k,u,.63,.085,.94,.085,0x757e80)
   for(const y of [.59,1.05])block(d+along*6,u,y,.075,.07,6.2,0xa3aaab)
  }else if(rail<.75){
   const green=[0x365331,0x4c672d,0x486437,0x556938]
   for(let i=0;i<5;i++){
    const h=.46+.23*randomStreet(seed+i)
    block(d+along*(3+i*1.3),x,.16+h/2,.98,h,1.37,green[Math.floor(randomStreet(seed+i+5)*4)])
   }
  }else if(rail>.91){
   for(const k of [3,5,7]){
    block(d+along*k,x,.54,.16,.76,.16,0x51575b)
    block(d+along*k,x,.85,.17,.085,.17,0xf1cf66)
   }
  }
 }
 if(!indices.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,paint)
 mesh.receiveShadow=true
 track.add(mesh)
}
