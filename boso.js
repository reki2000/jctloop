import * as T from 'three'
import {convert} from './map-roads.js'

// The hills of the Boso peninsula in Chiba, seen across Tokyo Bay.
// Rows of [longitude, latitude, height, half width]: summits to the metre
// from common maps, half widths by eye. Heights are drawn larger than life
// from far away, or the range would be six pixels tall from the Bayshore.
const summits=[
 [139.842,35.161,329,2600],[139.877,35.096,349,2400],[139.967,35.253,379,4200],
 [139.98,35.108,408,3800],[139.915,35.19,250,4200],[140.02,35.18,340,4600],
 [140.1,35.22,282,5000],[140.15,35.16,377,5200],[139.86,35.03,210,4200],
 [140.04,35.3,210,5400],[140.13,35.34,170,5600],[140.2,35.27,200,6000],[140.22,35.42,110,6500],
 [139.92,35.3,150,3600]
].map(([lon,lat,h,w])=>[(lon-139.75)*90500,(35.68-lat)*111000,h,w])
const columns=240,radius=1330,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
// Seen height of one summit in radians, allowing for the curve of the earth.
const rise=(h,far)=>Math.max(0,h-far*far/14700000)/far*(1+2.8*smooth((far-6000)/22000))*(1-smooth((far-62000)/26000))
export function boso(scene){
 const g=new T.BufferGeometry(),count=2*columns*3,index=[]
 const position=new T.BufferAttribute(new Float32Array(count*3),3),look=new T.BufferAttribute(new Float32Array(count*2),2)
 g.setAttribute('position',position);g.setAttribute('look',look)
 for(let layer=0;layer<2;layer++)for(let i=0;i<columns-1;i++)for(let r=0;r<2;r++){
  const a=(layer*columns+i)*3+r
  index.push(a,a+3,a+4,a,a+4,a+1)
 }
 g.setIndex(index)
 const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{day:{value:1},wet:{value:0}},
  vertexShader:'attribute vec2 look;varying vec2 l;void main(){l=look;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // The same haze as the bottom of the sky, with some of the slope showing.
  fragmentShader:`varying vec2 l;uniform float day,wet;void main(){
   float dusk=1.-abs(day*2.-1.);
   vec3 slope=mix(mix(vec3(.05,.07,.13),vec3(.36,.47,.60),day),vec3(.46,.36,.42),dusk);
   gl_FragColor=vec4(slope,l.x*mix(.5,.86,l.y)*(1.-.85*wet));}`})
 const mesh=new T.Mesh(g,material)
 mesh.renderOrder=-99;mesh.frustumCulled=false;scene.add(mesh)
 let from=null,shown=false
 function shape(grid,x,z){
  const peaks=summits.map(([a,b,h,w])=>{
   const [px,pz]=convert(a,b,grid),dx=px-x,dz=pz-z,far=Math.hypot(dx,dz)
   return {az:Math.atan2(dz,dx),up:rise(h,Math.max(far,2500)),half:w/Math.max(far,2500),far}
  })
  shown=peaks.some(p=>p.up>.002)
  if(!shown)return
  const near=peaks.reduce((a,b)=>a.far<b.far?a:b),middle=peaks.find(p=>p.far===near.far).az
  const offs=peaks.map(p=>wrap(p.az-middle)),pad=.12
  const a=Math.max(-Math.PI,Math.min(...offs)-pad),b=Math.min(Math.PI,Math.max(...offs)+pad)
  // The nearer half of the summits stands darker in front of the rest.
  const order=peaks.map(p=>p.far).sort((p,q)=>p-q),split=order[order.length>>1]
  for(let layer=0;layer<2;layer++)for(let i=0;i<columns;i++){
   const t=i/(columns-1),az=middle+a+(b-a)*t
   let up=0,sum=0
   for(const p of peaks){
    if((p.far<split)!==(layer===1))continue
    const u=wrap(az-p.az)/p.half,h=p.up/(1+u*u*.55)**1.6
    sum+=h;up=Math.max(up,h)
   }
   // Spurs and saddles, tied to the bearing so that they stay put.
   const rough=.5*Math.sin(az*61+layer*2)+.3*Math.sin(az*137+1.3)+.2*Math.sin(az*291+.4)
   up=(up*.8+Math.min(sum,up*1.35)*.2)*(1+.13*rough)*smooth(t*9)*smooth((1-t)*9)
   const k=(layer*columns+i)*3,c=Math.cos(az),s=Math.sin(az)
   for(const [r,e,alpha] of [[0,-.006,0],[1,up*.3,.75],[2,up,1]]){
    position.setXYZ(k+r,c*radius,Math.tan(e)*radius,s*radius)
    look.setXY(k+r,alpha*(layer?1:.62)*smooth(t*7)*smooth((1-t)*7),r/2)
   }
  }
  position.needsUpdate=look.needsUpdate=true
 }
 return (grid,cam,day,wet)=>{
  if(!from||from.grid!==grid||Math.hypot(from.x-cam.x,from.z-cam.z)>300){
   from={grid,x:cam.x,z:cam.z};shape(grid,cam.x,cam.z)
  }
  mesh.visible=shown;mesh.position.copy(cam)
  material.uniforms.day.value=day;material.uniforms.wet.value=wet
 }
}
