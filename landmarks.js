import {osakaModel} from './osaka-landmarks.js'
import {cityModel} from './city-landmarks.js'
import * as T from 'three'
import {convert} from './map-roads.js'

import {sites} from './landmark-data.js'
export {sites}

const white=0xe6edf2,glass=0x31577a,red=0xff5024,V=T.Vector3,tau=Math.PI*2
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,32,20),drum=new T.CylinderGeometry(1,1,1,32)
function model(site,lod){
 const {kind,height:h,yaw,halfSpan}=site
 const near=lod===0,far=lod===2,step=1<<lod,n=24/step
 const group=new T.Group(),parts=new Map(),obj=new T.Object3D()
 function add(shape,c){
  obj.updateMatrix()
  if(!parts.has(shape))parts.set(shape,[])
  parts.get(shape).push([obj.matrix.clone(),new T.Color(c)])
 }
 function box(x,y,z,w,h,d,c,shape=cube,yaw=0){
  obj.position.set(x,y,z);obj.rotation.set(0,-yaw,0);obj.scale.set(w,h,d);add(shape,c)
 }
 function beam(a,b,w,c){
  obj.position.lerpVectors(a,b,.5);obj.lookAt(b);obj.scale.set(w,w,a.distanceTo(b));add(cube,c)
 }
 function ring(y,r,h,c){box(0,y,0,r,h,r,c,drum)}
 if(kind==='tokyo'||kind==='skytree'){
  const sky=kind==='skytree',n=sky?24/step:4,levels=(sky?48:32)/step
  function p(i,j){
   const t=j/levels,a=i*tau/n+Math.PI/4
   if(!sky){
    const r=Math.SQRT2*(2+42*(1-t)**3)
    return new V(r*Math.cos(a),250*t,r*Math.sin(a))
   }
   i*=step
   const base=k=>new V(39*Math.cos(k*tau/3),0,39*Math.sin(k*tau/3))
   const b=base(Math.floor(i/8)).lerp(base(Math.floor(i/8)+1),i%8/8)
   const r=12+6*(1-t)
   return b.lerp(new V(r*Math.cos(a-Math.PI/4),0,r*Math.sin(a-Math.PI/4)),Math.min(1,t*1.55)).setY(480*t)
  }
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
   const c=sky||j*step>=19&&j*step<24?white:red
   beam(p(i,j),p(i,j+1),sky?.85:1.6,c)
   beam(p(i,j),p(i+1,j),.65,c)
   beam(p(i,j),p(i+1,j+1),.55,c)
   if(!sky)beam(p(i+1,j),p(i,j+1),.55,c)
  }
  if(sky){
   ring(240,9,480,0x96aebe)
   for(const [y,r] of [[350,34],[450,21]]){
    for(let k=0;k<9;k++)ring(y-22+k*3,r*(.55+k*.056),3,k%3?glass:white)
    ring(y+5,r,3,white)
   }
   ring(527,6,94,white);ring(604,3,60,white)
  }else{
   for(const [y,w] of [[145,31],[246,14]]){
    box(0,y,0,w,11,w,white);box(0,y,0,w+1,6,w+1,glass)
   }
   for(let i=0;i<10;i++)ring(254.15+i*8.3,2-i*.14,8.3,i%2?red:white)
  }
 }else if(kind==='fuji'){
  box(0,13,0,186,26,62,white)
  for(const [x,w] of [[-69,42],[49,80]]){
   box(x,67,0,w,82,36,glass)
   for(let i=0;i<=20;i+=step)box(x,27+i*4,0,w+1,1.2,37,white)
  }
  for(let i=-5;i<=5;i++)for(const s of [-19,19])box(i*17,69,s,3,86,3,white)
  for(const y of [40,65,87])box(0,y,0,180,5,42,white)
  box(-26,107.45,0,16,16,16,0xc0ced9,sphere)
  for(let j=-3;j<=3;j++)box(-26,107.45+j*4,0,Math.sqrt(260-16*j*j),.45,Math.sqrt(260-16*j*j),glass,drum)
 }else if(kind==='cocoon'){
  const point=(i,j)=>{
   const t=j/28,r=15+12*Math.sin(Math.PI*t),a=i*tau/18
   return new V(r*Math.cos(a),203.65*t,.79*r*Math.sin(a))
  }
  for(let j=0;j<28;j+=step){
   const r=point(0,j+step/2).x
   box(0,(j+step/2)*203.65/28,0,r,step*203.65/28,.79*r,glass,drum)
   for(let i=0;i<18;i+=near?1:far?6:3){
    beam(point(i,j),point(i+1,j+step),.85,white)
    beam(point(i+1,j),point(i,j+step),.85,white)
    if(i%6===0)beam(point(i,j),point(i,j+step),3,white)
   }
  }
  box(0,10,44,21,19,21,white,sphere)
 }else if(kind==='gotenyama'){
  box(0,48.5,0,61,97,39,0xc7b9af)
  for(let i=0;i<21;i+=step)box(0,6+i*4.35,0,62,2.6,40,glass)
  for(let i=-3;i<=3;i++)box(9*i,48,0,1.4,96,41,0xd4c6ba)
 }else if(kind==='landmark'){
  for(let i=0;i<n;i++){
   const w=78-25*Math.sin(Math.PI*(i+.5)/n*.83),y=(i+.5)*h/n
   box(0,y,0,w,h/n,w,glass)
   for(const x of [-1,1])for(const z of [-1,1])box(x*w*.44,y,z*w*.44,13,h/n,13,0xc8c6bc)
   if(near)for(let j=0;j<3;j++)box(0,y+(j-1)*h/n/3,0,w+1,1,w+1,white)
  }
  box(0,h-8,0,67,16,67,0xd8d7cf)
 }else if(kind==='sail'||kind==='terrace'){
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,sail=kind==='sail',w=sail?132:174
   const top=sail?h*Math.sqrt(1-(i/n)**2):h*(1-.39*(Math.abs(2*t-1)-1/n))
   const z=sail?0:30*Math.cos(Math.PI*(t-.5)*2)
   box(w*(t-.5),top/2,z,w/n,top,38,white)
   if(!far)for(let y=8;y<top-3;y+=near?4:12)box(w*(t-.5),y,z,w/n,2,39,glass)
  }
 }else if(kind==='hotel'||kind==='port'){
  const port=kind==='port',w=port?20:95,d=port?20:47
  box(0,h/2,0,w,h,d,port?0x286386:0xd5bca2)
  for(let y=9;y<h-6;y+=step*5)box(0,y,0,w+1,2,d+1,port?0x679ac1:glass)
  box(0,h-6,0,w+3,9,d+3,glass)
 }else if(kind==='marine'){
  for(let i=0;i<12;i+=step){
   const a=i*tau/12
   beam(new V(20*Math.cos(a),0,20*Math.sin(a)),new V(3*Math.cos(a),90,3*Math.sin(a)),2,white)
  }
  ring(91,10,11,glass);ring(101,2,10,white)
 }else if(kind==='works'){
  for(const x of [-110,0,110]){
   const top=h-Math.abs(x)*.45
   for(let i=0;i<8;i+=step)box(x,(i+step/2)*top/8,0,6,step*top/8,6,i/step%2?white:red,drum)
   for(const z of [-80,80]){
    box(x,18,z,39,36,39,0xbac2bf,drum)
    if(!far)box(x,34,z,40,3,40,white,drum)
   }
   box(x+34,33,0,14,66,16,0x667786)
   if(near)for(let y=10;y<65;y+=7)box(x+34,y,0,19,1,21,0xffaa33)
  }
  for(const z of [-25,25])for(let i=0;i<12;i+=step)box(0,12+3*i,z,310,2,3,i%3?white:0xee8822)
 }else if(kind==='pier'){
  for(const x of [-140,0,140]){
   for(const z of [-22,22])beam(new V(x,0,z),new V(x,95,0),6,red)
   box(x,58,0,8,7,164,red)
   for(const z of [-79,79])beam(new V(x,95,0),new V(x,58,z),2,white)
   for(let i=-4;i<=4;i+=step)for(let j=0;j<4;j++)box(x+i*14,5+j*8,90,13,8,32,[red,glass,white][(i+j+6)%3])
  }
 }else if(kind==='gate'){
  box(0,54,0,2*halfSpan,6,25,0xabbcc9)
  for(const s of [-1,1]){
   for(let x=220;x<halfSpan;x+=145)box(s*x,26,0,12,52,24,white)
   const points=[[0,64],[95,64],[220,h-2],[375,58]]
   for(const z of [-11,11])for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i]
    const point=(t,low)=>new V(s*(a+t*(c-a)),low?56:b+t*(d-b),z)
    beam(point(0),point(1),4,white)
    const count=16/step
    for(let j=0;j<count;j++)beam(point(j/count,j%2),point((j+1)/count,(j+1)%2),2,white)
   }
  }
 }else if(kind==='wheel'){
  const count=64/step
  const point=(i,z)=>new V(55*Math.cos(i*tau/count),60+55*Math.sin(i*tau/count),z)
  for(let i=0;i<count;i++){
   for(const z of far?[0]:[-2,2]){
    beam(point(i,z),point(i+1,z),1.3,white)
    if(i%2===0)beam(point(i,z),new V(0,60,z),.65,white)
   }
   const {x,y}=point(i,0)
   box(x,y,0,3.5,4,5,[red,0xffbb44,0x209ccc,0x48b89a][i%4])
   if(near)box(x,y+.4,0,3.7,1.8,5.2,glass)
  }
  box(0,60,0,8,8,15,red)
  for(const x of [-32,32])for(const z of [-1,1])
   beam(new V(x,0,z*17),new V(0,60,z*6),3.5,white)
 }else if(['jr','yurikamome','monorail'].includes(kind)){
  const jr=kind==='jr',mono=kind==='monorail',y=jr?18:h-6
  const truss=site.rail?.truss??red
  box(0,y-2,0,2*halfSpan,4,mono?2:10,jr?truss:white)
  for(let x=-halfSpan;x<=halfSpan;x+=54)box(x,y/2-2,0,4,y-4,7,0xb3bfc5)
  if(jr)for(const z of [-6,6])for(let x=-halfSpan;x<halfSpan;x+=81){
   box(x+40.5,h-1,z,81,2,2,truss)
   for(let i=0;i<8;i+=step)beam(new V(x+i*81/8,i/step%2?h-1:y,z),new V(x+(i+step)*81/8,i/step%2?y:h-1,z),1.6,truss)
  }
  for(let i=0;i<8;i+=step){
   const x=(i+step/2-4)*18
   box(x,y+3,0,18*step-.5,6,4,white)
   box(x,y+1,0,18*step,1,4.2,site.rail?.stripe??(jr?red:0x1396ca))
   if(!far)for(let j=-8;j<8;j+=4)box(x+j,y+4,0,3,2,4.2,glass)
  }
 }else if(site.lon)osakaModel(kind,step,{box,beam,ring,sphere})
 else cityModel(site,step,box)
 const mat=new T.MeshPhongMaterial({shininess:42})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replace('fogDensity * fogDensity','0.065 * fogDensity * fogDensity'))
 }
 for(const [shape,items] of parts){
  const mesh=new T.InstancedMesh(shape,mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  group.add(mesh)
 }
 group.rotation.y=yaw*Math.PI/180
 return group
}
export function skyline(scene){
 const groups=sites.map(()=>new T.Group())
 scene.add(...groups)
 return (grid,cam,day)=>{
  groups.forEach((g,i)=>{
   const site=sites[i]
   const [a,b]=!site.lon?convert(site.x,site.z,grid):grid==='west'?[(site.lon-139.626402)*91300,(35.627268-site.lat)*111000]:[site.x,site.z]
   const distance=Math.hypot(cam.x-a,cam.z-b)
   g.visible=distance<5500
   if(!g.visible)return
   g.position.set(a,site.base??-14,b)
   const lod=distance<900?0:distance<2400?1:2
   let active=g.children.find(child=>child.userData.lod===lod)
   if(!active){
    active=model(site,lod)
    active.userData.lod=lod
    g.add(active)
   }
   for(const child of g.children)child.visible=child===active
   active.children[0].material.emissive.setHex(site.light).multiplyScalar(.42*(1-day))
  })
 }
}
