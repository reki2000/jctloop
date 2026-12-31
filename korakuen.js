import * as T from 'three'
import {streetLevel} from './street-profile.js'
import {water} from './water.js'

// GSI standard map and aerial photos, z17. Tokyo metric grid (+z south).
const V=T.Vector3, tau=2*Math.PI
const stone=0xdad6c8,glass=0x446478,steel=0x647478,white=0xf2f2ea
const roof=new T.MeshStandardMaterial({color:white,side:T.DoubleSide})
const lawn=new T.MeshLambertMaterial({color:0x66784a,side:T.DoubleSide})
const railZ=x=>-3037-.015*(x-300)
const jrZ=x=>-2431+.085*(x-470)+.14*Math.max(0,x-480)
export const riverZ=x=>-2470+.11*(x-470)+.19*Math.max(0,x-420)
const east=x=>Math.max(0,Math.min(1,(x-452)/183))
export const hill=(x,z)=>x>711?0:Math.max(0,Math.min(1,(x-450-(z+2700)*.28)/30))*Math.max(0,Math.min(1,(z+3000)/100,(-z-2490)/140))*
 (4.2*Math.min(1,east(x)*2)+10*Math.max(0,east(x)*2-1))

// Exclude only lots replaced by the district or crossed by its tracks.
export function reserved(x,z,w=0,l=0){
 const inBox=(a,b,c,d)=>x+w/2>a&&x-w/2<b&&z+l/2>c&&z-l/2<d
 return inBox(51,275,-2955,-2720)||inBox(190,356,-3028,-2872)||
  inBox(265,373,-2715,-2633)||inBox(90,337,-3145,-3038)||
  inBox(85,166,-3095,-3005)||inBox(156,271,-3420,-3160)||
  x>445&&x<713&&(Math.abs(z+2860)<7+l/2||Math.abs(z+2740)<7+l/2)||
  x>40&&x<680&&(x<485&&Math.abs(z-railZ(x))<10+l/2||Math.abs(z-jrZ(x))<14+l/2||Math.abs(z-riverZ(x))<17+l/2)
}
export function korakuen(plan,sign=()=>{}){
 const {track,o,piece}=plan
 const p=(x,y,z)=>new V(x,streetLevel+y,z)
 function box(x,y,z,w,h,d,c,angle=0){
  o.position.copy(p(x,y,z));o.rotation.set(0,angle,0)
  o.scale.set(w,h,d);piece(c)
 }
 function beam(a,b,w,h,c){
  o.position.lerpVectors(a,b,.5);o.lookAt(b)
  o.scale.set(w,h,a.distanceTo(b)+.035);piece(c)
 }
 function mesh(g,material){
  const m=new T.Mesh(g,material)
  m.receiveShadow=true;m.castShadow=material===roof;track.add(m)
  return m
 }
 function tower(x,z,w,d,h,n,c,trim=stone){
  box(x,h/2-1,z,w,h+2,d,c)
  for(let i=1;i<=n;i++)box(x,h*i/n,z,w+.6,i===n?2:1.08,d+.6,trim)
  for(const side of [-1,1]){
   for(let i=0;i<=8;i++)box(x+w*(i/8-.5),h/2,z+side*d/2,.7,h,.85,trim)
   for(let i=0;i<=5;i++)box(x+side*w/2,h/2,z+d*(i/5-.5),.85,h,.7,trim)
  }
  box(x,h+2,z,w*.54,4,d*.42,steel)
 }
 // The pedestrian plaza covers the shared ground texture without
 // raising the carriageway. Planting follows its perimeter.
 box(205,-1.4,-2816,327,2.65,424,0xbab3a7)
 box(254,-1.4,-2632,242,2.6,63,0xbcb7ad)
 for(let i=0;i<13;i++)box(304,-.05,-2964+i*24,123,.032,1.6,0xe4dcca)
 for(let i=0;i<6;i++)box(280+i*14,-.03,-2820,.9,.03,261,0xe4dcca)
 for(const x of [284,353])for(let i=0;i<11;i++){
  const z=-2850+i*14
  box(x,.22,z,5,.65,9,0x908b82)
  box(x,.83,z,4.6,.75,8.5,0x687945)
  box(x,2.3,z,.45,4.6,.45,0x735438)
  for(let k=0;k<3;k++)box(x+Math.sin(k*2+i)*1.2,4.8+k*.8,z+Math.cos(k*2+i)*1.3,3.6,3.7,3.8,[0x455e38,0x527446,0x71864b][k],k*.7)
 }
 // Tokyo Dome, flattened membrane with raised diagonal seams.
 const dome=p(166,30,-2841)
 const cap=mesh(new T.SphereGeometry(1,64,24,0,tau,0,Math.PI/2),roof)
 cap.position.copy(dome);cap.scale.set(109,31,106)
 for(let i=0;i<64;i++){
  const a=tau*i/64
  function panel(r,y,w,h,d,c){
   box(166+(103+r)*Math.cos(a),y,-2841+(100+r)*Math.sin(a),w,h,d,c,-a)
  }
  panel(0,14,10,33,11,i%4?stone:glass)
  panel(5,22,1,5,10.4,glass)
  panel(5,10,1,3,10.4,glass)
  panel(5,18.7,2,.9,10.7,white)
  panel(5,29,3,1.7,10.8,white)
  if(i%4===0)panel(7,6,9,.8,18,white)
 }
 for(const s of [-1,1])for(let i=-5;i<=5;i++){
  let last
  for(let j=0;j<=24;j++){
   const a=j*Math.PI/24,t=i*.16,r=Math.sqrt(1-t*t)
   const v=p(166+77*(t+r*Math.cos(a)),30.14+31*r*Math.sin(a),-2841+s*75*(t-r*Math.cos(a)))
   if(last)beam(last,v,.32,.33,0xb6bec1)
   last=v
  }
 }
 sign('TOKYO DOME',p(278,15,-2841),51,6,Math.PI/2)
 // Hotel, Metro M, civic hall and its cantilevered observation floor.
 tower(317,-2687,78,24,155,43,0x5c7885,0xe7d9c1)
 tower(313,-2661,98,27,21,5,glass)
 sign('TOKYO DOME HOTEL',p(317,148,-2674.5),60,5,0)
 tower(128,-3069,46,39,46,9,0x668899)
 sign('Metro M',p(128,38,-3049),32,6,0)
 tower(255,-3104,67,69,42,8,glass)
 tower(204,-3092,42,71,137,27,0x426176,0xb3bec6)
 box(204,126,-3092,65,8,81,glass)
 box(204,131,-3092,67,2,84,white)
 // Bunkyo Garden, paired residential and office towers.
 tower(200,-3198,56,61,112,23,0x53717b,0xaab4b7)
 tower(208,-3387,35,51,141,40,0x5e5958,0xe4dbcd)
 tower(228,-3341,30,21,31,7,glass)
 // LaQua mall and the spa terrace.
 tower(260,-3001,136,35,42,8,0x538288,0xd9c7a9)
 box(281,7,-2972,116,18,23,0xc89768)
 for(const y of [3,9,14]){
  box(281,y,-2960.3,116,3,.6,glass)
  box(339.2,y,-2972,.6,3,23,glass)
  box(281,y+1.65,-2960,116,.36,1.6,white)
  box(339.6,y+1.65,-2972,1.6,.36,23,white)
 }
 for(let i=0;i<29;i++)box(225+i*4,8,-2959.8,.36,16,.5,stone)
 for(let i=0;i<6;i++)box(339.7,8,-2982+i*4,.45,16,.35,stone)
 sign('LaQua',p(340,12,-2972),19,6,Math.PI/2)
 sign('LaQua',p(288,32,-2983),42,9,0)
 sign('文京シビックセンター',p(237,126,-3092),49,5,Math.PI/2)
 sign('BUNKYO GARDEN',p(228.5,23,-3198),36,4,Math.PI/2)
 box(282,16.2,-2971,108,.4,20,0x478884)
 // Centreless Big O. Keep the gondolas vertical around the open ring.
 const wheel=(a,r,offset=0)=>p(314+.81*r*Math.cos(a)-.586*offset,43+r*Math.sin(a),-2911+.586*r*Math.cos(a)+.81*offset)
 for(let i=0;i<80;i++){
  const a=tau*i/80,b=tau*(i+1)/80
  for(const s of [-1,1]){
   beam(wheel(a,30,s*1.4),wheel(b,30,s*1.4),1,1,white)
   beam(wheel(a,27,s*1.4),wheel(b,27,s*1.4),.62,.62,white)
   beam(wheel(a,27,s*1.4),wheel(b,30,s*1.4),.4,.4,white)
  }
  if(i%2)continue
  beam(wheel(a,29),wheel(a,32),.42,.42,steel)
  const {x,y,z}=wheel(a,32)
  box(x,y-streetLevel,z,3.2,3.25,3.1,0x254e67,-.625)
  for(const h of [-1.4,1.4])box(x,y-streetLevel+h,z,3.45,.68,3.4,[0xd64039,0xfbc64b,0x20b8ac,0x4285ca][i/2%4],-.625)
 }
 for(const s of [-1,1])for(const k of [-1,1])
  beam(wheel(-Math.PI/2+s*.65,28,k*1.4),p(314+s*22-k*8,0,-2911+s*16+k*10),2,2,white)
 // The track passes through the wheel along its normal. The lift and
 // return occupy the road-facing side of the complex.
 const path=new T.CatmullRomCurve3([[244,21,-2950],[285,44,-2954],[314,42,-2911],
  [346,28,-2869],[360,11,-2854],[355,21,-2918],[344,80,-2994],[332,67,-3003],
  [313,19,-2954],[275,24,-2947],[213,20,-2954],[208,20,-2971]].map(v=>p(...v)),true)
 const points=path.getSpacedPoints(240)
 for(let i=0;i<240;i++){
  const a=points[i],b=points[i+1],side=b.clone().sub(a).cross(new V(0,1,0)).normalize()
  for(const sign of [-1,1])beam(a.clone().addScaledVector(side,sign),b.clone().addScaledVector(side,sign),.38,.5,0xed8222)
  beam(a.clone().sub(side),a.clone().add(side),.24,.28,0xffb531)
  if(i%6===0&&Math.abs(a.x-314)+Math.abs(a.z+2911)>34)
   beam(p(a.x,0,a.z),a,1.05,1.05,0x587f81)
 }
 // One clear span across both carriageways, including the sidewalks.
 for(const metro of [true,false]){
  const z=metro?railZ:jrZ,c=metro?0x7a908d:0x477568
  const xs=metro?[44,82,120,158,196,234,272,303,325,406,445,480]:
   [84,124,164,204,244,284,324,364,404,444,475,552,592,632,672]
  const span=metro?370:513
  for(let i=0;i<xs.length;i++){
   const x=xs[i]
   box(x,3.7,z(x),2.4,9,4.2,0x989991)
   box(x,7.35,z(x),3,1.4,13,0xa3a59d)
   if(!i)continue
   const run=(y,off,w,h,col)=>beam(p(xs[i-1],y,z(xs[i-1])+off),p(x,y,z(x)+off),w,h,col)
   run(8.9,0,14,1.8,c)
   for(const s of [-1,1]){
    run(9.86,s*6.8,.45,1.3,stone)
    run(7.97,s*5,1.2,.27,steel)
    for(const r of [2.1,3.6])run(10,s*r,.15,.24,steel)
    box(x,12.4,z(x)+s*6.6,.18,5.7,.18,steel)
   }
   box(x,15.2,z(x),.18,.24,14,steel)
   if(Math.abs(x-span)<50)for(let j=1;j<16;j++){
    const u=T.MathUtils.lerp(xs[i-1],x,j/16)
    for(const s of [-1,1])box(u,8.9,z(u)+s*7,.21,1.9,.16,c)
   }
  }
  const station=metro?201:365
  box(station,14.2,z(station),124,1,16,steel)
  for(let j=-56;j<=56;j+=14)for(const k of [-1,1])
   box(station+j,11.8,z(station)+k*6,.34,4.4,.34,steel)
  sign(metro?'後楽園  Korakuen':'水道橋  Suidobashi',p(station+62.2,14,z(station)),16,1.9,Math.PI/2)
  for(let i=-3;i<=3;i++){
   const x=station+i*17
   box(x,11.5,z(x)-3,16.6,3.1,3,metro?0xc73636:0xc5c8c6)
   box(x,11.9,z(x)-3,16.5,1.1,3.12,0x213136)
   box(x,10.99,z(x)-3,16.6,.52,3.16,metro?white:0xf28721)
   for(let j=-7;j<=7;j+=2)box(x+j,11.9,z(x)-3,.22,1.15,3.15,stone)
  }
 }
 function ribbon(xs,edges,point,material){
  const a=[],idx=[]
  for(const x of xs)for(const k of edges){
   const i=a.length/3,n=edges.length
   a.push(...point(x,k).toArray())
   if(i>=n&&i%n)idx.push(i-n-1,i-n,i,i-n-1,i,i-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a,3))
  g.setIndex(idx);g.computeVertexNormals();mesh(g,material)
 }
 const banks=[55,190,320,420,510,610,720]
 ribbon(banks,[-14,14],(x,k)=>p(x,-1.8,riverZ(x)+k),water)
 for(let i=1;i<banks.length;i++)for(const s of [-14,14]){
  const v=x=>p(x,-1,riverZ(x)+s)
  beam(v(banks[i-1]),v(banks[i]),1,1.95,0x736e65)
 }
 // Hongo escarpment. Keep the foot of the slope east of the carriageway.
 const grades=[452,483,513,543,573,603,635,711]
 ribbon(grades,[-3000,-2900,-2760,-2700,-2630,-2490],(x,z)=>p(x,hill(x,z)-.18,z),lawn)
 for(const z of [-2860,-2740]){
  for(let j=1;j<grades.length;j++){
   const a=grades[j-1],b=grades[j]
   for(const k of [-5,0,5]){
    const at=x=>p(x,hill(x,z)+.07,z+k)
    beam(at(a),at(b),k?1:9,.2,k?stone:steel)
   }
  }
 }
}
