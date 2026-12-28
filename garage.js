import * as T from 'three'
import {add,flat,tex} from './kit.js'
import {scene,renderer,soft,cityReflection,shadeCar} from './stage.js'
import {contactShadows} from './wet-traffic.js'
import {tesla} from './tesla.js'
import {playerVehicle,dimensions,wheels} from './fleet.js'
import {rollPlayer} from './wheels.js'
import {vela,brakeLight,lightBloom} from './vela.js'
const {PI}=Math

const model3=tesla(),suv=playerVehicle(6,0x8fa6b8)
// The garage, in the order used by the title screen and settings.
const garage=[[vela(),2,4.6,.345],[model3,1.85,4.72,.345],[suv,...dimensions[6],wheels[6].radius]]
export const footprint=contactShadows(tex)
for(const [car,w,l] of garage){footprint(car,w,l);scene.add(car)}
const teslaBrakes=[],suvBrake=suv.children.find(o=>o.name==='brake').material
model3.traverse(o=>{if(o.name==='brake')teslaBrakes.push(o)})
for(const [car] of garage)shadeCar(car)

// Title screen turntable. It borrows a corner of the main drawing buffer
// before the frame is drawn, so no second WebGL context is needed.
let showroom
function buildShowroom(){
 const stage=new T.Scene(),view=new T.PerspectiveCamera(24,2,.1,50)
 stage.background=new T.Color(0x0b1626)
 stage.environment=cityReflection;stage.environmentIntensity=1.25
 const key=new T.DirectionalLight(0xfff2df,3.2),back=new T.DirectionalLight(0x9fc4ff,2)
 key.position.set(4,6,7);back.position.set(-6,3,-4)
 stage.add(new T.HemisphereLight(0xddecff,0x34405a,2),key,back)
 const ring=add(new T.RingGeometry(2.62,2.68,72).rotateX(-PI/2),flat(0xd4ff36),stage)
 ring.position.y=-.01
 add(new T.CircleGeometry(2.62,72).rotateX(-PI/2),flat(0x17263c),stage).position.y=-.015
 const cars=garage.map(([source])=>{
  const copy=source.clone()
  copy.position.set(0,0,0);copy.rotation.set(0,0,0)
  const hidden=[]
  copy.traverse(m=>{
   if(m.isSprite||m.name==='blur')hidden.push(m)
   // Own materials keep the two scenes from recompiling shared shaders.
   else if(m.isMesh){m.material=m.material.clone();if(m.material.envMap)m.material.envMap=null}
  })
  for(const m of hidden)m.removeFromParent()
  stage.add(copy)
  return copy
 })
 return {stage,view,cars}
}
export function turntable(canvas,mine,seconds){
 if(!canvas.clientWidth)return
 showroom??=buildShowroom()
 const {stage,view,cars}=showroom,buffer=renderer.domElement
 const density=Math.min(devicePixelRatio,2)
 const w=Math.min(buffer.width,Math.round(canvas.clientWidth*density))
 const h=Math.min(buffer.height,Math.round(canvas.clientHeight*density))
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 cars.forEach((car,i)=>{car.visible=i===mine;car.rotation.y=.6+seconds*.55})
 view.aspect=w/h
 // Keep the full length of the car in frame at any button proportion.
 const distance=Math.max(7,2.95/(Math.tan(PI/15)*view.aspect))
 view.position.set(0,.55+distance*.26,distance)
 view.lookAt(0,.42,0);view.updateProjectionMatrix()
 const ratio=renderer.getPixelRatio()
 renderer.setViewport(0,0,w/ratio,h/ratio)
 renderer.setScissor(0,0,w/ratio,h/ratio)
 renderer.setScissorTest(true)
 renderer.render(stage,view)
 renderer.setScissorTest(false)
 renderer.setViewport(0,0,innerWidth,innerHeight)
 canvas.getContext('2d').drawImage(buffer,0,buffer.height-h,w,h,0,0,w,h)
}


// Pose the chosen car and its lamps. Returns the car with its width and length.
export function drive(mine,{place,x,v,steer,brake,day,hood,dt}){
 const [player,width,length,radius]=garage[mine]
 for(const [car] of garage)car.visible=false
 for(const light of teslaBrakes)light.material.emissiveIntensity=brake?4:1.4
 suvBrake.color.setScalar(brake?1.5:.5)
 place(player)
 player.rotateY(-steer*.094);player.rotateZ(-steer*.028);player.visible=!hood
 brakeLight.color.set(brake?0xff5245:0x731221)
 for(const l of lightBloom)l.material.opacity=brake?1:.21+.35*(1-day)
 rollPlayer(player.userData.hubs,v,dt,radius)
 return {player,width,length}
}

const reflections=new T.WebGLCubeRenderTarget(64,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const probe=new T.CubeCamera(.3,360,reflections)
let lastProbe=-1000
// The reflection probe excludes both player cars to prevent feedback.
export function reflect(player,hood){
 if(soft||hood||performance.now()-lastProbe<=(innerWidth<800?420:250))return
 player.visible=false
 probe.position.copy(player.position);probe.position.y+=1.3
 renderer.shadowMap.autoUpdate=false
 probe.update(renderer,scene)
 renderer.shadowMap.autoUpdate=true
 player.visible=true;lastProbe=performance.now()
 player.traverse(m=>{
  if(!m.isMesh||m.material.envMap===reflections.texture)return
  if(m.material.name==="paint"||m.material.name==="glass"||m.name==='paint'||m.name==='glass'){
   m.material.envMap=reflections.texture
   m.material.needsUpdate=true
  }
 })
}
