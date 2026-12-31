import * as T from 'three'
import {underLamps} from './tunnel-light.js'
import {noise as grainSheet} from './grain.js'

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
 asphalt.anisotropy=8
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
 // Wear that never repeats with the 18 m sheet: slow changes of tone, square
 // repairs with a sealed rim, wandering cracks and now and then skid marks.
 const climate={value:new T.Vector3()}
 const bridges={value:Array.from({length:4},()=>new T.Vector2())}
 roadMat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{climate,bridges})
  shader.uniforms.grains=grainSheet()
  underLamps(shader,'.5+.5*cos(vMapUv.y*18.*.5236)')
  shader.fragmentShader=`uniform sampler2D grains;
  uniform vec3 climate;
  uniform vec2 bridges[4];
  float pick(float n){return fract(sin(n*12.9898)*43758.5453);}
  `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {
   vec2 q=vec2((vMapUv.x-.5)*9.4,vMapUv.y*18.);
   float px=max(fwidth(q.x),.004),py=max(fwidth(q.y),.004),worn=1.;
   worn*=.86+.3*texture2D(grains,vec2(q.x/31.,q.y/173.)).r;
   float k=floor(q.y/52.),a=pick(k);
   if(k>0.&&a<.34){
    vec2 size=vec2(1.15+.7*pick(k+.3),2.+7.*pick(k+.6));
    vec2 e=abs(q-vec2(a<.17?-1.9:1.9,(k+.5)*52.+20.*(pick(k+.9)-.5)))-size;
    float inside=(1.-smoothstep(-px,px,e.x))*(1.-smoothstep(-py,py,e.y));
    float rim=max(smoothstep(-.09-px,-.05,e.x),smoothstep(-.09-py,-.05,e.y));
    worn*=mix(1.,mix(.74+.16*pick(k+.2),.45,rim),inside);
   }
   float wander=(texture2D(grains,vec2(.13,q.y/37.)).r-.5)*1.4+(texture2D(grains,vec2(.71,q.y/5.)).r-.5)*.3;
   float crack=1.-smoothstep(.012,.03+px,abs(q.x-.35-wander));
   worn*=1.-.5*crack*min(1.,.03/px)*smoothstep(.58,.68,texture2D(grains,vec2(.4,q.y/211.)).r);
   float j=floor(q.y/170.),b=pick(j+.77);
   if(j>0.&&b<.3){
    float t=(fract(q.y/170.)-.3)*170.,run=18.+30.*pick(j+.4);
    float x=q.x-(b<.15?-1.9:1.9)-.0009*t*t*(pick(j+.1)-.5);
    float band=1.-smoothstep(.07,.13+px,abs(abs(x)-.74));
    worn*=1.-.42*band*smoothstep(0.,6.,t)*smoothstep(run,run-9.,t)*(.6+.6*texture2D(grains,q/3.).b);
   }
   if(climate.z>.5){
    float edge=abs(vMapUv.x-.5)*2.;
    float kerb=smoothstep(.90,.99,edge);
    float joint=1.-smoothstep(.015,.045+py,abs(fract(q.y/1.5)-.5)*1.5);
    worn*=1.-.35*kerb-.24*joint*kerb;
    float trench=abs(q.x+2.78+.10*sin(q.y*.05));
    float seam=1.-smoothstep(.015,.04+px,abs(trench-.28));
    worn*=1.-(.26*seam+.08*(1.-smoothstep(.27,.31,trench)))*smoothstep(.6,.8,texture2D(grains,q/76.).r);
    float cover=0.;
    for(int i=0;i<4;i++){
     vec2 ends=bridges[i];
     cover=max(cover,smoothstep(-6.,12.,q.y-ends.x)*smoothstep(-6.,12.,ends.y-q.y));
    }
    worn*=1.-.23*cover;
   }
   diffuseColor.rgb*=worn;
  }` ).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  if(climate.x>.01){
   vec2 ground=vPlace.xz;
   float damp=texture2D(grains,ground/21.).r;
   float drain=smoothstep(.31,.49,abs(vMapUv.x-.5));
   float water=smoothstep(.39,.79,damp+.23*drain)*climate.x;
   roughnessFactor=mix(roughnessFactor,.105,water);
   diffuseColor.rgb*=1.-.18*water;
  }`)
 }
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
 paint.onBeforeCompile=parapetMat.onBeforeCompile=shader=>underLamps(shader)
 function weather(rain,day,street=false,canopy=[]){
  climate.value.set(rain,day,street?1:0)
  bridges.value.forEach((v,i)=>canopy[i]?v.fromArray(canopy[i]):v.set(1e7,-1e7))
  roadMat.color.setRGB(.9,.95,1).multiplyScalar(1.22-.6*rain)
  roadMat.roughness=1-.72*rain
  roadMat.bumpScale=.014-.009*rain
  paint.roughness=.72-.39*rain
  paint.emissiveIntensity=1.2-day
  parapetMat.color.setScalar(1-.22*rain)
 }
 weather(0,1)
 return {roadMat,wall,paint,parapetMat,weather}
}
