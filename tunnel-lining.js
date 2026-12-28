import * as T from 'three'
import {underLamps} from './tunnel-light.js'

// Shared interior finishes. The maps are attached by dressTunnels() so the
// geometry tests can import this module without a canvas.
export const wallLining=new T.MeshLambertMaterial({color:0xd4dade})
export const ceiling=new T.MeshLambertMaterial({color:0x8d949c})
wallLining.onBeforeCompile=ceiling.onBeforeCompile=shader=>underLamps(shader)
export const headwall=new T.MeshLambertMaterial({color:0xb9bfc2,side:T.DoubleSide})
export const vault=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})

export function dressTunnels(tex){
 let seed=5179
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function speckle(c,w,h,amount){
  const image=c.getImageData(0,0,w,h),a=image.data
  for(let k=0;k<a.length;k+=4){
   const v=(random()-.5)*amount
   a[k]+=v;a[k+1]+=v;a[k+2]+=v
  }
  c.putImageData(image,0,0)
 }
 function stains(c,w,h,count,strength){
  for(let i=0;i<count;i++){
   const x=random()*w,y=random()*h*.6,len=h*(.1+random()*.4)
   const g=c.createLinearGradient(0,y,0,y+len)
   g.addColorStop(0,'rgba(38,34,28,'+strength*random()+')');g.addColorStop(1,'rgba(38,34,28,0)')
   c.fillStyle=g;c.fillRect(x,y,2+random()*9,len)
  }
 }
 // One 8 m bay: enamel panels to 3.5 m, then board-marked concrete.
 const side=tex(512,512,(c,w,h)=>{
  const split=h*.53
  c.fillStyle='#8b8f90';c.fillRect(0,0,w,split)
  for(let y=0;y<split;y+=22){c.fillStyle=random()<.5?'#ffffff0c':'#0000000e';c.fillRect(0,y,w,21);c.fillStyle='#0002';c.fillRect(0,y+21,w,1)}
  // Lamps above wash the upper wall.
  const glow=c.createLinearGradient(0,0,0,split)
  glow.addColorStop(0,'#ffe0a078');glow.addColorStop(1,'#ffe0a000')
  c.fillStyle=glow;c.fillRect(0,0,w,split)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const y=split+j*(h-split)/3,v=205+random()*22
   c.fillStyle='rgb('+v+','+(v+3)+','+v+')';c.fillRect(i*w/4,y,w/4,h/3)
   c.fillStyle='#4a5054';c.fillRect(i*w/4,y,2,h/3);c.fillRect(i*w/4,y,w/4,2)
   c.fillStyle='#ffffff90';c.fillRect(i*w/4+2,y+2,w/4-2,1)
  }
  // Cable conduits and brackets along the top of the panels.
  for(const [y,t,tone] of [[split-34,9,'#54595d'],[split-19,6,'#6c7174'],[split-7,7,'#3b3f43']]){
   c.fillStyle='#0005';c.fillRect(0,y+t,w,4)
   c.fillStyle=tone;c.fillRect(0,y,w,t);c.fillStyle='#ffffff38';c.fillRect(0,y+1,w,1)
  }
  for(let x=32;x<w;x+=128){c.fillStyle='#2f3337';c.fillRect(x,split-38,7,36)}
  stains(c,w,h,34,.3)
  const soot=c.createLinearGradient(0,h*.82,0,h)
  soot.addColorStop(0,'#26221c00');soot.addColorStop(1,'#26221c8c')
  c.fillStyle=soot;c.fillRect(0,h*.82,w,h*.18)
  speckle(c,w,h,14)
 })
 const slab=tex(512,512,(c,w,h)=>{
  c.fillStyle='#9a9c9b';c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const v=140+random()*28
   c.fillStyle='rgb('+v+','+v+','+(v+2)+')';c.fillRect(i*64,j*128,63,127)
   c.fillStyle='#55585a';c.fillRect(i*64+63,j*128,1,128);c.fillRect(i*64,j*128+127,64,1)
   for(const x of [10,52])for(const y of [12,114]){c.fillStyle='#4e5152';c.fillRect(i*64+x,j*128+y,3,3)}
  }
  c.fillStyle='#303336';c.fillRect(0,0,w,3);c.fillRect(0,h/2,w,3)
  stains(c,w,h,46,.32)
  speckle(c,w,h,22)
 })
 const cast=tex(512,512,(c,w,h)=>{
  c.fillStyle='#b2b3ae';c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const v=165+random()*20,x=i*128,y=j*128
   c.fillStyle='rgb('+v+','+v+','+(v-4)+')';c.fillRect(x,y,127,127)
   c.fillStyle='#6f716e';c.fillRect(x+127,y,1,128);c.fillRect(x,y+127,128,1)
   for(const a of [32,95])for(const b of [32,95]){
    c.fillStyle='#777975';c.beginPath();c.arc(x+a,y+b,3,0,7);c.fill()
   }
  }
  stains(c,w,h,60,.34)
  speckle(c,w,h,20)
 })
 for(const [material,map] of [[wallLining,side],[ceiling,slab],[headwall,cast],[vault,slab]]){
  material.map=map;material.needsUpdate=true
 }
 // Tunnels keep their own lamps on by day and by night.
 wallLining.emissive.set(0x8a7a5c);wallLining.emissiveMap=side;wallLining.emissiveIntensity=.42
 ceiling.emissive.set(0x5a5044);ceiling.emissiveMap=slab;ceiling.emissiveIntensity=.35
}
