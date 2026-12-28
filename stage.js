import * as T from 'three'
import {tex} from './kit.js'

// Renderer, scene, camera and lights shared by every road window.
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,6000),renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
// Software rendering gets smaller buffers and no moving reflections.
export const soft=dbg&&/SwiftShader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt((soft?450000:2200000)/(innerWidth*innerHeight))))}
window.addEventListener('resize',resize);resize()
scene.fog=new T.FogExp2(0xffbea2,.002)
export const light=new T.HemisphereLight(0xddecff,0x8b867c,1.6),sun=new T.DirectionalLight(0xffc195,2)
sun.position.set(-100,70,45);
export const sunDirection=new T.Vector3(-.48,.4,.89).normalize()
// Keep colours as painted up to .76 and roll off only the highlights, so that
// signs stay legible while sunlit concrete and headlamps do not clip.
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`
vec3 CustomToneMapping(vec3 color){
 const float knee=.76,room=1.-knee;
 float peak=max(color.r,max(color.g,color.b));
 if(peak<knee)return color;
 float top=1.-room*room/(peak+room-knee);
 return mix(color*top/peak,vec3(top),1.-1./(.15*(peak-top)+1.));
}`)
renderer.toneMapping=T.CustomToneMapping
scene.add(light,sun)
export const cityReflection=tex(1024,512,(c,w,h)=>{
 const gr=c.createLinearGradient(0,0,0,h)
 for(let [v,t] of [[0,'#172338'],[.43,'#475675'],[.49,'#ffdfac'],[.58,'#adc7e8'],[1,'#273a5a']])gr.addColorStop(v,t)
 c.fillStyle=gr;c.fillRect(0,0,w,h)
 for(let i=0;i<1024;i+=27){
 const y=250+110*Math.cos(i*3.9)**6
 c.fillStyle=i%2?'#132033':'#35465e';c.fillRect(i,203,26,y-203)
 for(let j=218;j<y;j+=6){c.fillStyle=j%4?'#a6bed4':'#283443';c.fillRect(i,j,25,1)}
 }
})
cityReflection.mapping=T.EquirectangularReflectionMapping
scene.environment=cityReflection
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(soft?512:1024,soft?512:1024)
Object.assign(sun.shadow.camera,{left:-19,right:19,bottom:-19,top:19,near:1,far:135})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.0003;sun.shadow.normalBias=.023
scene.add(sun.target)
export function shadeCar(group){
 group.traverse(m=>{
  if(!m.isMesh||m.material.transparent)return
  m.castShadow=true
  m.receiveShadow=!m.material.isMeshBasicMaterial
 })
}
