import * as T from 'three'
import {add,flat,tex,geometry} from './kit.js'
import {carriageway} from './cross-section.js'
import {noseClearance,extent,grade,onOtherLeg} from './fork-width.js'
import {spiralHeight,rampHeight} from './ohashi.js'
import {curveWall} from './curve-panels.js'
import {roadMat,lanePaint,cushionMaterials} from './surfaces.js'
const V=T.Vector3,up=new V(0,1,0),{line:edgeLine,lineWidth,half}=carriageway

// Draw the unselected leg from the same samples used for driving, and the
// painted gore and crash cushion between both legs.
export function* gore(plan){
 const {track,origin,L,at,level,correction,fork,split,edge,outerExit,exitOffset,junctionTraits,o,piece,lamps,walls}=plan
 if(!fork||fork.passed||split< -300||split>=L+50)return
 const samples=fork.path
 // Legs that cross again soon after the nose need their height sooner.
 const gap=(i,j)=>{const p=at(split+i*25);return Math.hypot(samples[j][0]-p.x,samples[j][1]-p.z)}
 const crossing=samples.length>9&&[5,6,7,8,9].some(i=>[i-1,i,i+1].some(j=>gap(i,j)<9&&gap(3,3)>8))
 const [rise,run]=crossing?[36,70]:[junctionTraits.level?fork.nose+25:fork.nose-12,150]
 const alt=new T.CatmullRomCurve3(samples.map(([x,z,h,lift=0],i)=>{
  const m=i*25,station=fork.at+m
  const own=at(split+m).y
  const plain=level(station,h*.28)+correction(station),{grade:ramp}=fork
  let y=(ramp?rampHeight(ramp.slope,ramp.start+m,spiralHeight(ramp.spiral,ramp.start+m,plain)):plain)+grade(fork,m,fork.side)+lift
  // The sampled height of an unused connector is provisional. Keep both
  // edges of the painted gore level until the decks actually separate.
  y=own+(y-own)*T.MathUtils.smoothstep(m,rise,rise+run)
  return new V(x,y,z)
 }))
 function point(d,x,y,physical=false,centerline=false){
  if(!physical)x=edge(d,x,-fork.side,fork.other)
  if(outerExit&&!centerline)x+=fork.side<0?exitOffset(d):fork.shared?0:fork.shift===4?-1.75:-3.5
  const t=d/300
  const p=alt.getPoint(t).addScaledVector(alt.getTangent(t).cross(up).normalize(),x)
  p.y+=y-.03
  return p
 }
 // Where the legs meet again at nearly the same height, the drawn one stops.
 // While it may still be chosen it is needed whole.
 let end=300,apart=false
 if(fork.taken)for(let m=fork.nose;m<300;m+=4){
  const p=point(m,0,0,true),need=extent(m,fork.own,fork)+extent(m,fork.other,fork)+1.2
  let near=Infinity,rise=0
  for(let k=-60;k<=60;k+=4){
   if(split+m+k<0||split+m+k>L)continue
   const q=at(split+m+k),r=Math.hypot(p.x-q.x,p.z-q.z)
   if(r<near){near=r;rise=Math.abs(p.y-q.y)}
  }
  if(near>need+1.5)apart=true
  else if(apart&&near<need&&rise<4.8){end=m-8;break}
 }
 plan.branchPoint=point
 plan.alternatePoint=(d,x,h,i)=>d>=split&&d<=split+300&&onOtherLeg(fork,x,i)?point(d-split,x,h):at(d,x,h,false,true)
 if(fork.closed){
  const barrier=(m,x,y,w,h,z,color)=>{
   o.position.copy(point(m,x,y));o.lookAt(point(m-1,x,y))
   o.scale.set(w,h,z);piece(color)
  }
  for(let i=0;i<10;i++)barrier(27,.25+i*.5,.55,.51,1.1,.62,i%2?0xf7eee2:0xdc351c)
  for(const x of [1,4])barrier(27,x,1.65,.12,1.4,.12,0x8b9296)
  const t=tex(512,192,c=>{
   c.fillStyle='#a62522';c.fillRect(0,0,512,192)
   c.strokeStyle=c.fillStyle='#fff';c.lineWidth=6;c.strokeRect(5,5,502,182)
   c.textAlign='center';c.font='bold 66px sans-serif';c.fillText('八重洲線 通行止',256,90,480)
   c.font='bold 40px Arial';c.fillText('YAESU CLOSED',256,151)
  })
  t.userData.sign=true
  const sign=add(new T.PlaneGeometry(4.5,1.65),flat(0xffffff,t),track)
  sign.position.copy(point(27,2.5,2.65));sign.lookAt(point(25,2.5,2.65))
 }
 function ribbon(x,y,X,Y,mat,start,dashed=false){
  const points=[],uv=[]
  for(let m=start;m<end;m+=4){
   if(dashed&&(m%12||extent(m,fork.other,fork)<4.5))continue
   const a=point(m,x,y),b=point(m,X,Y),c=point(m+4,X,Y),e=point(m+4,x,y)
   for(const p of [a,b,c,a,c,e])points.push(p.x,p.y,p.z)
   const k=m/18,l=(m+4)/18
   uv.push(0,k,1,k,1,l,0,k,1,l,0,l)
  }
  const g=geometry(points,uv);g.computeVertexNormals()
  add(g,mat,track).receiveShadow=true
 }
 // Cross-sections interpolate between the two inner shoulders. Paint
 // diagonal bars clipped to the wedge, including on banked approaches.
 const border=(m,t,h)=>{
  const reach=5-.7*Math.min(1,Math.max(0,(m-18)/12))
  const x=fork.side*reach
  const a=at(split+m,edge(m,x,fork.side,fork.own),h)
  return a.lerp(point(m,-x,h+.03),t)
 }
 function wedge(mat,paint){
  const points=[],uv=[]
  function quad(a,b,c,d,m){
   for(const p of [a,b,c,a,c,d])points.push(p.x,p.y,p.z)
   if(paint)uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
   else{
    const k=(origin+split+m)/18,l=k+1/18
    const u=a.distanceTo(b)/10,v=d.distanceTo(c)/10
    uv.push(0,k,u,k,v,l,0,k,v,l,0,l)
   }
  }
  for(let m=20;m<fork.nose;m+=paint?3:1){
   if(!paint){
    quad(border(m,0,.006),border(m,1,.006),border(m+1,1,.006),border(m+1,0,.006),m)
    continue
   }
   const end=Math.min(fork.nose-.5,m+2.4)
   if(end<=m)break
   quad(border(m,0,.064),border(end,1,.064),border(end+.4,1,.064),border(m+.4,0,.064))
  }
  const g=geometry(points,uv);g.computeVertexNormals();add(g,mat,track)
 }
 wedge(roadMat,false)
 if(plan.street&&!fork.closed){
  ribbon(-half,0,half,0,roadMat,0)
  ribbon(-.08,.04,.08,.04,lanePaint,60,true)
  return
 }
 wedge(lanePaint,true)
 // Close the end of the painted area between both parapets.
 const nose=fork.nose,dir=fork.side
 const a=at(split+nose,dir*extent(nose,fork.own,fork),.43)
 const b=point(nose,-dir*5,.46)
 const clear=noseClearance(fork,(m,x)=>at(split+m,x,.43,false,true),(m,x)=>point(m,x,.46))
 const count=Math.ceil(a.distanceTo(b)/.5)
 // Keep a compact striped crash cushion on the protected side of
 // the gore. Test the full approach against the two drivable lanes.
 const middle=a.clone().lerp(b,.5)
 const ahead=at(split+nose+2).sub(at(split+nose)).setY(0).normalize()
 const cushion=middle.clone().addScaledVector(ahead,-.68)
 if(count>=2&&clear(cushion)&&clear(middle)){
  const shell=(r,y,h,index)=>{
   const drum=add(new T.CylinderGeometry(r,r,h,16),cushionMaterials[index],track)
   drum.position.copy(cushion);drum.position.y+=y
  }
  shell(.45,-.37,.14,0)
  shell(.41,.04,.73,1)
  for(const y of [-.12,.16])shell(.417,y,.135,2)
  shell(.425,.43,.08,3)
  for(const y of [.22,.35]){
   const position=middle.clone();position.y+=y+.36
   lamps.push({position,w:.67,h:.67,color:0xffae12,warning:true})
   o.position.copy(middle);o.position.y+=y+.36
   o.scale.set(.14,.1,.14);o.rotation.set(0,0,0);piece(0xffc738)
  }
  o.position.copy(middle);o.position.y+=.53
  o.scale.set(.095,.45,.095);piece(0x444952)
 }
 for(let i=0;i<count;i++){
  o.position.copy(a).lerp(b,(i+.5)/count)
  if(!clear(o.position))continue
  o.lookAt(b)
  o.scale.set(.46,.84,a.distanceTo(b)/count+.02)
  piece(i%2?0xf5f5ef:0xf18912)
 }
 for(const t of [0,1]){
  const points=[],uv=[]
  for(let m=20;m<fork.nose;m++){
   const line=k=>{
    const a=border(k,t,.067),b=border(k,1-t,.067)
    return [a,a.clone().lerp(b,Math.min(.45,.16/Math.max(.01,a.distanceTo(b))))]
   }
   const [a,b]=line(m),[d,c]=line(m+1)
   for(const p of [a,b,c,a,c,d])points.push(p.x,p.y,p.z)
   uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
  }
  const g=geometry(points,uv);g.computeVertexNormals();add(g,lanePaint,track)
 }
 const {screen}=junctionTraits
 if(screen){
  const sample=(m,depth,y)=>{
   const x=-screen.turn*(4.86+depth)
   return fork.side===screen.turn?point(m,x,y):at(split+m,edge(m,x,fork.side,fork.own),y)
  }
  curveWall(screen,sample,(p,aim,w,h,l,color,tilt)=>{
   o.position.copy(p);o.lookAt(aim);o.rotateX(tilt)
   o.scale.set(w,h,l);piece(color)
  })
 }
 ribbon(-half,0,half,0,roadMat,0)
 ribbon(-.08,.04,.08,.04,lanePaint,60,true)
 for(const s of [-1,1]){
  const start=s===fork.side?0:fork.nose
  ribbon(s*edgeLine,.04,s*(edgeLine+lineWidth),.04,lanePaint,start)
  yield* walls.stages(start,end,(m,x,h)=>point(m,s*(carriageway.far.wall+x),h),1,-.6)
 }
}
