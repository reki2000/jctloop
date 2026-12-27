import * as T from 'three'
import {convert} from './map-roads.js'

// Metric network coordinates. Yaw rotates the model's local X towards north.
export const sites=[
 ['東京タワー','Tokyo Tower',-402,2374,333,-28],
 ['東京スカイツリー','Tokyo Skytree',5505,-3345,634,5],
 ['フジテレビ','Fuji TV',2212,5890,123.45,32],
 ['コクーンタワー','Cocoon Tower',-4803,-1317,203.65,5],
 ['御殿山トラストタワー','Gotenyama Trust Tower',-1170,6499,97,-37]
]
const white=0xe6edf2,glass=0x31577a,red=0xff5024,V=T.Vector3,tau=Math.PI*2
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,32,20),drum=new T.CylinderGeometry(1,1,1,32)
function model(id){
 const group=new T.Group(),parts=new Map(),obj=new T.Object3D()
 function add(shape,c){
  obj.updateMatrix()
  if(!parts.has(shape))parts.set(shape,[])
  parts.get(shape).push([obj.matrix.clone(),new T.Color(c)])
 }
 function box(x,y,z,w,h,d,c,shape=cube){
  obj.position.set(x,y,z);obj.rotation.set(0,0,0);obj.scale.set(w,h,d);add(shape,c)
 }
 function beam(a,b,w,c){
  obj.position.lerpVectors(a,b,.5);obj.lookAt(b);obj.scale.set(w,w,a.distanceTo(b));add(cube,c)
 }
 function ring(y,r,h,c){box(0,y,0,r,h,r,c,drum)}
 if(id===0||id===1){
  const sky=id===1,n=sky?24:4,levels=sky?48:32
  function p(i,j){
   const t=j/levels,a=i*tau/n+Math.PI/4
   if(!sky){
    const r=Math.SQRT2*(2+42*(1-t)**3)
    return new V(r*Math.cos(a),250*t,r*Math.sin(a))
   }
   const base=k=>new V(39*Math.cos(k*tau/3),0,39*Math.sin(k*tau/3))
   const b=base(Math.floor(i/8)).lerp(base(Math.floor(i/8)+1),i%8/8)
   const r=12+6*(1-t)
   return b.lerp(new V(r*Math.cos(a-Math.PI/4),0,r*Math.sin(a-Math.PI/4)),Math.min(1,t*1.55)).setY(480*t)
  }
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
   const c=sky||j>=19&&j<24?white:red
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
 }else if(id===2){
  box(0,13,0,186,26,62,white)
  for(const [x,w] of [[-69,42],[49,80]]){
   box(x,67,0,w,82,36,glass)
   for(let i=0;i<=20;i++)box(x,27+i*4,0,w+1,1.2,37,white)
  }
  for(let i=-5;i<=5;i++)for(const s of [-19,19])box(i*17,69,s,3,86,3,white)
  for(const y of [40,65,87])box(0,y,0,180,5,42,white)
  box(-26,107.45,0,16,16,16,0xc0ced9,sphere)
  for(let j=-3;j<=3;j++)box(-26,107.45+j*4,0,Math.sqrt(260-16*j*j),.45,Math.sqrt(260-16*j*j),glass,drum)
 }else if(id===3){
  const point=(i,j)=>{
   const t=j/28,r=15+12*Math.sin(Math.PI*t),a=i*tau/18
   return new V(r*Math.cos(a),203.65*t,.79*r*Math.sin(a))
  }
  for(let j=0;j<28;j++){
   const r=point(0,j+.5).x
   box(0,(j+.5)*203.65/28,0,r,203.65/28,.79*r,glass,drum)
   for(let i=0;i<18;i++){
    beam(point(i,j),point(i+1,j+1),.85,white)
    beam(point(i+1,j),point(i,j+1),.85,white)
    if(i%6===0)beam(point(i,j),point(i,j+1),3,white)
   }
  }
  box(0,10,44,21,19,21,white,sphere)
 }else{
  box(0,48.5,0,61,97,39,0xc7b9af)
  for(let i=0;i<21;i++)box(0,6+i*4.35,0,62,2.6,40,glass)
  for(let i=-3;i<=3;i++)box(9*i,48,0,1.4,96,41,0xd4c6ba)
 }
 const mat=new T.MeshPhongMaterial({shininess:42})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',T.ShaderChunk.fog_fragment.replace('fogDensity * fogDensity','0.065 * fogDensity * fogDensity'))
 }
 for(const [shape,items] of parts){
  const mesh=new T.InstancedMesh(shape,mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  group.add(mesh)
 }
 group.rotation.y=sites[id][5]*Math.PI/180
 return group
}
export function skyline(scene){
 const groups=sites.map((_,i)=>model(i))
 scene.add(...groups)
 return (grid,cam,day)=>{
  groups.forEach((g,i)=>{
   const [,,x,z]=sites[i],[a,b]=convert(x,z,grid)
   g.position.set(a,-14,b)
   g.visible=Math.hypot(cam.x-a,cam.z-b)<5500
   if(g.visible)g.children[0].material.emissive.setHex([0xff4a07,0x387edf,0x30455c,0x445577,0x554030][i]).multiplyScalar(.42*(1-day))
  })
 }
}
