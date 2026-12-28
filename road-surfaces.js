import * as T from 'three'

// One set per renderer, independent of route, direction and streaming windows.
export function roadSurfaces(tex){
 let state=78943
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 function pixels(c,w,h,sample){
  const image=c.createImageData(w,h),a=image.data
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++){
   const v=sample(x,y)
   a[k++]=v;a[k++]=v;a[k++]=v;a[k++]=255
  }
  c.putImageData(image,0,0)
 }
 // Use a smooth periodic field for patches of weathering at several scales.
 function noise(cols,rows){
  const grid=Float32Array.from({length:cols*rows},()=>random()-.5)
  const at=(x,y)=>grid[(y%rows)*cols+x%cols]
  return (u,v)=>{
   const x=Math.floor(u*=cols),y=Math.floor(v*=rows)
   u-=x;v-=y
   return (at(x,y)*(1-u)+at(x+1,y)*u)*(1-v)+(at(x,y+1)*(1-u)+at(x+1,y+1)*u)*v
  }
 }
 const coarse=noise(17,29),fine=noise(83,145),streak=noise(256,6)
 const asphalt=tex(1024,1024,(c,w,h)=>{
  const wear=Float32Array.from({length:w},(_,i)=>{
   const x=Math.abs(i/w-.5)*10
   return 12*Math.exp(-(((Math.abs(x-2)-.79)/.32)**2))+32*(x/5)**9
  })
  pixels(c,w,h,(x,y)=>{
   const u=x/w,v=y/h
   return 84-wear[x]+16*coarse(u,v)+20*fine(u,v)+11*streak(u,v)+57*(random()-.5)
  })
 })
 // Linear data, red for aggregate height and green for micro-roughness.
 const aggregate=tex(512,512,(c,w,h)=>{
  const image=c.createImageData(w,h),a=image.data
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++){
   a[k++]=random()*255
   a[k++]=216+55*coarse(x/w,y/h)+32*(random()-.5)
   a[k++]=0;a[k++]=255
  }
  c.putImageData(image,0,0)
 })
 aggregate.colorSpace=T.NoColorSpace
 const roadMat=new T.MeshStandardMaterial({map:asphalt,bumpMap:aggregate,roughnessMap:aggregate,
  side:T.DoubleSide,metalness:0})
 const chalk=tex(64,512,(c,w,h)=>{
  pixels(c,w,h,(x,y)=>{
   const edge=Math.min(x,w-1-x)
   return random()<(edge<4?.36:.035)?85:235+random()*20+18*coarse(x/w,y/h)
  })
 })
 const paint=new T.MeshStandardMaterial({map:chalk,color:0xfff9ed,emissive:0x777268,
  emissiveMap:chalk,side:T.DoubleSide,roughness:.72})
 const wall=tex(192,1024,(c,w,h)=>{
  pixels(c,w,h,(x,y)=>{
   const u=x/w,v=y/h
   return 159+28*u-100*(1-u)**5+30*coarse(u,v)+18*fine(u,v)+36*(random()-.5)
  })
  for(let i=0;i<110;i++){
   const y=random()*h,len=random()*w*.8
   const g=c.createLinearGradient(w-len,0,w,0)
   g.addColorStop(0,'#322e2500');g.addColorStop(1,'#322e2522')
   c.fillStyle=g;c.fillRect(w-len,y,len,1+random()*9)
  }
  c.fillStyle='#37383a';c.fillRect(0,0,w,4)
  c.fillStyle='#faf7ee88';c.fillRect(0,4,w,2)
  for(const x of [55,143])for(let y=70;y<h;y+=220){
   c.fillStyle='#ddd9';c.beginPath();c.arc(x-1,y,4,0,Math.PI*2);c.fill()
   c.fillStyle='#656364';c.beginPath();c.arc(x+1,y,4,0,Math.PI*2);c.fill()
  }
 })
 const parapetMat=new T.MeshStandardMaterial({map:wall,side:T.DoubleSide,vertexColors:true,roughness:.94})
 function weather(rain,day){
  roadMat.color.setRGB(.9,.95,1).multiplyScalar(1-.45*rain)
  roadMat.roughness=1-.72*rain
  roadMat.bumpScale=.014-.009*rain
  paint.roughness=.72-.39*rain
  paint.emissiveIntensity=1.2-day
  parapetMat.color.setScalar(1-.22*rain)
 }
 weather(0,1)
 return {roadMat,wall,paint,parapetMat,weather}
}
