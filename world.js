import {contactShadows,wetTraffic} from './wet-traffic.js'
import {finish} from './auto-finish.js'
import {roadSurfaces} from './road-surfaces.js'
import {curvePanels,curveWall} from './curve-panels.js'
import {parapetBatch} from './parapet.js'
import {hasParkingLane} from './rest.js'
import {advanceSign,directionSign,exitSign,takebashi,parkingSign,hakoPanel,hakoInbound,edoPanel,edoInbound,edoRingPanel,leftCurveWarning} from './guide-signs.js'
import {skyline,sites} from './landmarks.js'
import {lowerDeck,rotaryEntry} from './hakozaki.js'
import {rampHeight} from './nishi-shinjuku.js'
import {spiralHeight} from './ohashi.js'
import {noseClearance,forkDeck,extent,grade,approachWidth,branchLaneShift,onOtherLeg} from './fork-width.js'
import {cell} from './city-map.js'
import {crossSection} from './ramp-traffic.js'
import {carriageway,extraLine,outerLane} from './cross-section.js'
const {laneWidth,lane:laneX,line:edgeLine,lineWidth,half}=carriageway
import {waterways} from './rivers.js'
import {park,cutDepth} from './kitanomaru.js'
import {tunnelStages,tunnels,exposedRain} from './structures.js'
import {equipment} from './roadside.js'
import {matchesContinuation} from './road-window.js'
import {bridgeElevation,roadside,rainShelters} from './waterfront.js'
import {junctions} from './junctions.js'
import {westDistance} from './routes.js'
import {surface,tunnelProfile} from './tunnel-depth.js'
import {tomeiScenery,mountainBores} from './tomei.js'
import {tesla} from './tesla.js'
import {setWater} from './water.js'
import {dressTunnels,headwall,wallLining,vault} from './tunnel-lining.js'
import {pins} from './pins.js'
import {decks} from './carriageways.js'
import {lineup} from './driving.js'
import {vehicle,playerVehicle,dimensions,wheels} from './fleet.js'
import {coach} from './coach.js'
import {lampBatch} from './lamps.js'
import {foliageTiles,fuse} from './scenery-batch.js'
import {spokeGeometry,blurDisc,rollPlayer,trafficWheels} from './wheels.js'
import * as T from 'three'
const {sin,cos,PI}=Math,V=T.Vector3
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,6000),renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),soft=dbg&&/SwiftShader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt((soft?450000:2200000)/(innerWidth*innerHeight))))}
window.addEventListener('resize',resize);resize()
scene.fog=new T.FogExp2(0xffbea2,.002)
const light=new T.HemisphereLight(0xddecff,0x767596,1.6),sun=new T.DirectionalLight(0xffc195,2)
sun.position.set(-100,70,45);scene.add(light,sun)
function add(g,m,parent=scene){let obj=new T.Mesh(g,m);parent.add(obj);return obj}
function flat(color,map){return new T.MeshBasicMaterial({color,map:map||null,side:T.DoubleSide})}
function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let sky=add(new T.SphereGeometry(1400,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{day:{value:0},wet:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float day,wet;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec2 p=d.xz/(abs(d.y)+.05)*vec2(1.,3.);float n=noise(p)*.52+noise(p*2.)*.27+noise(p*5.)*.14+noise(p*12.)*.07;
float dusk=1.-abs(day*2.-1.);
vec3 a=mix(vec3(.13,.19,.34),vec3(.71,.88,1.),day);
a=mix(a,vec3(1.,.64,.43),dusk);
vec3 b=mix(vec3(.012,.026,.106),vec3(.13,.52,.94),day);
vec3 col=mix(a,b,1.-exp(-h*5.));
col=mix(col,mix(vec3(.36,.32,.51),vec3(1.,.87,.79),day),smoothstep(.46,.8,n)*(.45+day*.3)*smoothstep(0.,.06,h));
col+=vec3(1.,.52,.21)*pow(max(dot(d,normalize(vec3(-.48,.13,.89))),0.),20.)*dusk;
gl_FragColor=vec4(mix(col,vec3(.21,.27,.36)*(day+.47+n),wet*.84),1.);}`}))
dressTunnels(tex)
import {facadeMaterial,cityGeometry,setFacadeLight} from './facade.js'
const buildings=facadeMaterial()
let cityGroups=[]
export function city(data){
 cityGroups=cityGeometry(data).map(g=>add(g,buildings))
 for(const g of cityGroups)g.visible=!active?.long
}
function geometry(p,u){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
const {roadMat,wall,paint:lanePaint,parapetMat,weather:surfaceWeather}=roadSurfaces(tex)
const cushionMaterials=[0x262c31,0xd63523,0xf9f8ed,0xe84b2d].map(c=>flat(c))
// Cut the ground plane along the active road only. A continuous plane
// would otherwise pass right through the camera on the descent.
const ground=add(new T.PlaneGeometry(10000,10000),new T.MeshBasicMaterial({color:0x223447,alphaTest:.5}))
ground.rotation.x=-PI/2;ground.position.y=surface
const soil=add(ground.geometry,flat(0x182331))
soil.rotation.x=-PI/2;soil.position.y=surface-42
const mask=document.createElement('canvas')
mask.width=mask.height=1024
ground.material.alphaMap=new T.CanvasTexture(mask)
const cutStone=new T.MeshLambertMaterial({color:0x757f83,side:T.DoubleSide})
const cutGrass=new T.MeshLambertMaterial({color:0x435d40,side:T.DoubleSide})
const cube=new T.BoxGeometry()
function box(group,x,y,z,w,h,d,mat){let o=add(cube,mat,group);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
const glowTex=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.15,'#ffffffe0');g.addColorStop(.38,'#ffffff48');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(group,x,y,z,w,h,color){let o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(x,y,z);o.scale.set(w,h,1);group.add(o);return o}
const lampLights=lampBatch(glowTex)
const metal=(color)=>new T.MeshPhongMaterial({color,shininess:85,specular:0xaabbcc,side:T.DoubleSide})
const cityEntry=metal(0xa23939),ringEntry=metal(0x225996)
const black=metal(0x0c1020),red=flat(0xff1425),white=flat(0xfff7dc)
const brakeLight=flat(0x77101e),spinners=[],lightBloom=[]
const cityReflection=tex(1024,512,(c,w,h)=>{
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
function car(){
 let group=new T.Group();scene.add(group)
 const body=finish(false,0xc5d4ed),glass=finish(true,0x101c31)
 const alloy=metal(0xbcc8d8),rubber=flat(0x080a10)
 const grille=tex(128,64,c=>{
  c.fillStyle='#07090f';c.fillRect(0,0,128,64);c.strokeStyle='#303640'
  for(let j=0;j<10;j++)for(let i=0;i<16;i++){c.beginPath();c.arc(i*8+j%2*4,j*7,3,0,PI*2);c.stroke()}
 })
 grille.repeat.set(6,1)
 const meshMat=flat(0xffffff,grille),ledMat=flat(0xffb896),pipeMat=metal(0x909aab)
 const trim=tex(512,256,c=>{c.fillStyle='#f0f2ea';c.fillRect(0,0,512,256);c.fillStyle='#17402e';c.textAlign='center';c.font='bold 62px sans-serif';c.fillText('品川  ３３０',256,78);c.font='bold 137px Arial';c.fillText('20-26',278,218);c.font='bold 56px sans-serif';c.fillText('わ',49,189)})
 const number=add(new T.PlaneGeometry(.365,.174),flat(0xffffff,trim),group);number.position.set(0,.465,2.298)
 box(group,0,.465,2.26,.4,.194,.064,black)
 // One mesh per finish for the whole curved body.
 const pieces={}
 const shape=coach({
  rail:[[.78,.55,-2.27],[.92,.62,-2.12],[.97,.73,-1.55],[.965,.8,-.95],[.965,.84,-.1],[1.005,.9,.8],[1.03,.945,1.45],[1,.95,2.02],[.93,.92,2.24]],
  roof:[[.85,.79,-1.13],[.755,1.05,-.6],[.69,1.265,-.12],[.68,1.325,.26],[.7,1.285,.68],[.76,1.12,1.18],[.85,.95,1.68]],
  screen:[2/6,.6],cowl:-1.13,deck:1.68,wheels:[-1.46,1.46],axle:.35,arch:.4,sill:.17,flare:.05,bow:[.17,.03],nose:.05,crown:.03,
  pillars:[[0,.06,'paint'],[.5,.54,'trim'],[.7,1,'paint']]
 },(kind,g)=>(pieces[kind]??=[]).push(g))
 for(const side of [-1,1]){
  for(const z of [-.78,.42])shape.seam(z,side)
  shape.onSide('trim',side,.2,.36,.79,.83,.004)
  // Intake ahead of the rear wheels and a slim daytime light over each lamp.
  for(let i=0;i<3;i++)shape.onSide('trim',side,.56+i*.09,.61+i*.09,.38+i*.02,.74+i*.02,.006)
  shape.onEnd('trim',0,side*.46,side,.62,.94,.006)
  shape.onSide('trim',side,-2.27,-1.98,.62,.94,.006)
  shape.onEnd('white',0,side*.52,side,.84,.89,.012)
  shape.onSide('white',side,-2.27,-2.02,.84,.89,.012)
  shape.onEnd('trim',0,side*.42,side*.94,.08,.34,.01)
  shape.mirror(-.72,side)
 }
 shape.onEnd('trim',0,-.34,.34,.06,.22,.01)
 // Louvres over the engine, then the lip and high brake lamp on the roof.
 for(let i=0;i<9;i++)shape.patch('trim',10,1,(t,u)=>{const [x,y,z]=shape.canopy((1-2*t)*.74,.665+i*.031+.012*u);return [x,y+.012+.012*u,z]})
 shape.patch('trim',10,1,(t,u)=>{const [x,y,z]=shape.canopy((1-2*t)*.9,.6+.03*u);return [x,y+.01+.012*u,z]})
 const high=shape.canopy(0,.63);box(group,0,high[1]+.03,high[2]+.02,.6,.018,.02,brakeLight)
 for(const [kind,list] of Object.entries(pieces)){
  const position=list.flatMap(g=>[...g.attributes.position.array]),normal=list.flatMap(g=>[...g.attributes.normal.array])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  add(g,{paint:body,glass,trim:black,white}[kind],group)
 }
 box(group,0,.7,2.25,1.76,.254,.06,meshMat)
 box(group,0,.268,2.22,1.86,.24,.14,black)
 box(group,0,.143,2.25,2,.045,.24,black)
 box(group,0,.812,2.29,1.7,.022,.02,red)
 box(group,0,1.083,2.105,2.065,.048,.224,black).rotation.x=-.08
 let badge=tex(512,128,c=>{c.fillStyle='#111623';c.fillRect(0,0,512,128);c.fillStyle='white';c.font='italic 900 76px Arial';c.textAlign='center';c.fillText('V E L A',256,92)})
 let plate=add(new T.PlaneGeometry(.41,.102),flat(0xffffff,badge),group);plate.position.set(0,.696,2.291)
 for(let side of [-1,1]){
 box(group,side*.64,.997,2.08,.044,.19,.126,black).rotation.x=.23
 box(group,side*1.02,1.084,2.12,.023,.114,.285,black)
 box(group,side*.71,.476,2.265,.417,.055,.023,brakeLight)
 box(group,side*.69,.394,2.248,.55,.069,.047,meshMat)
 for(let j=0;j<2;j++){
 let x=side*(.55+j*.228)
 let ring=add(new T.TorusGeometry(.085,.021,10,36),red,group);ring.position.set(x,.69,2.3)
 let led=add(new T.TorusGeometry(.084,.007,8,36),ledMat,group);led.position.set(x,.69,2.32)
 let bore=add(new T.CircleGeometry(.071,28),rubber,group);bore.position.set(x,.266,2.318)
 let pipe=add(new T.TorusGeometry(.071,.015,8,24),pipeMat,group);pipe.position.set(x,.266,2.32)
 }
 lightBloom.push(glow(group,side*.68,.7,2.34,.94,.49,0xff1510))
 for(let z of [-1.46,1.46]){
  const hub=new T.Group();hub.position.set(side*.9,.35,z);group.add(hub);spinners.push(hub)
  const tire=add(new T.CylinderGeometry(.35,.35,.274,40),rubber,hub);tire.rotation.z=PI/2
  const rim=add(new T.TorusGeometry(.251,.018,6,36),alloy,hub);rim.rotation.y=PI/2;rim.position.x=side*.144
  add(spokeGeometry(.25,.016,.032),alloy,hub).position.x=side*.145
  hub.add(blurDisc(.25,side,side*.1545))
 }
 for(let j=0;j<3;j++)box(group,side*(.13+.13*j),.235,2.345,.025,.17,.105,black)
 }
 box(group,0,.052,0,1.88,.02,4.4,flat(0x080b15))
 for(const hub of spinners)fuse(hub)
 return fuse(group)
}
const vela=car(),model3=tesla(),suv=playerVehicle(6,0x8fa6b8)
vela.userData.hubs=spinners
// The garage, in the order used by the title screen and settings.
const garage=[[vela,2,4.6,.345],[model3,1.85,4.72,.345],[suv,...dimensions[6],wheels[6].radius]]
const footprint=contactShadows(tex)
for(const [car,w,l] of garage){footprint(car,w,l);scene.add(car)}
const teslaBrakes=[],suvBrake=suv.children.find(o=>o.name==='brake').material
model3.traverse(o=>{if(o.name==='brake')teslaBrakes.push(o)})
scene.environment=cityReflection
const reflections=new T.WebGLCubeRenderTarget(64,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
const probe=new T.CubeCamera(.3,360,reflections)
let lastProbe=-1000
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(soft?512:1024,soft?512:1024)
Object.assign(sun.shadow.camera,{left:-19,right:19,bottom:-19,top:19,near:1,far:135})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.0003;sun.shadow.normalBias=.023
scene.add(sun.target)
function shadeCar(group){
 group.traverse(m=>{
  if(!m.isMesh||m.material.transparent)return
  m.castShadow=true
  m.receiveShadow=!m.material.isMeshBasicMaterial
 })
}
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

const up=new V(0,1,0)
sky.renderOrder=-100
const ivory=flat(0xffe3ad),updateSkyline=skyline(scene)
const rain=new T.BufferGeometry(),drops=new Float32Array(1000*6)
for(let i=0;i<drops.length;i+=6){let x=Math.random()*40-20,y=Math.random()*25,z=Math.random()*40-20;drops.set([x,y,z,x+.04,y-.55,z],i)}
rain.setAttribute('position',new T.BufferAttribute(drops,3))
const lines=new T.LineSegments(rain,new T.LineBasicMaterial({transparent:true,color:0xc3daff}));scene.add(lines)
const rivals=Array.from({length:12},(_,i)=>{
 const group=vehicle(lineup[i],i>>1),[w,l]=dimensions[lineup[i]];scene.add(group)
 footprint(group,w,l)
 group.userData.indicators=[-1,1].map(side=>glow(group,side*w*.42,l>6?.78:.7,l/2+.09,.65,.48,0xff9d07))
 group.userData.lights=[-1,1].map(side=>glow(group,side*w*.36,l>6?.78:.7,l/2+.06,.82,.45,0xff2211))
 return group})
const incoming=Array.from({length:10},(_,i)=>{
 const r=vehicle(lineup[i+2],(i+2>>1)+3);scene.add(r)
 const [w,l]=dimensions[lineup[i+2]]
 footprint(r,w,l)
 for(let s of [-1,1])glow(r,w*.35*s,.69,-l/2-.06,1.65,.84,0xfff5db)
 return r
})
const rolling=trafficWheels(scene,8*(rivals.length+incoming.length))
let lastElapsed=0
const spray=wetTraffic(scene,tex,1+rivals.length+incoming.length)
for(const car of [...rivals,...incoming])shadeCar(car)
export const localRain=(d,wet)=>exposedRain(active.shelters,active.base+d,wet)
export function draw(d,x,v,steer,day,wet,traffic,hood,brake,elapsed,showPins,networkPins,en,mine=0,shot=-1,f=0,parking=null){
 const {at,align,base,foliage,widen,rotaryPlate,L,alternatePoint,landmarkGrid,long,signFaces}=active
 const [player,playerWidth,playerLength,radius]=garage[mine]
 for(const [car] of garage)car.visible=false
 for(const light of teslaBrakes)light.material.emissiveIntensity=brake?4:1.4
 suvBrake.color.setScalar(brake?1.5:.5)
 function paPoint(m,h){
  const p=parking.point(m+base)
  return at(m,p.x,p.y+h,false,true)
 }
 if(parking){
  player.position.copy(paPoint(d,.04))
  player.lookAt(paPoint(d-2,.04))
 }else align(player,d,x,.04,true)
 player.rotateY(-steer*.094);player.rotateZ(-steer*.028);player.visible=!hood
 brakeLight.color.set(brake?0xff5245:0x731221)
 for(const l of lightBloom)l.material.opacity=brake?1:.21+.35*(1-day)
 const dt=Math.min(.1,Math.max(0,elapsed-lastElapsed));lastElapsed=elapsed
 rollPlayer(player.userData.hubs,v,dt,radius)
 const back=hood?.3:cam.aspect<.85?10:7.55
 cam.position.copy(at(d-back,x*.87,hood?1.34:2.45,false,true))
 cam.lookAt(at(d+13,x*.88,hood?1.15:-.11,false,true))
 if(parking){
  cam.position.copy(paPoint(d-back,hood?1.34:2.45))
  cam.lookAt(paPoint(d+9,hood?1.16:.12))
 }
 cam.fov=(cam.aspect<.9?68:54)+Math.min(v,95)*.14
 if(shot>=0){
  const portrait=cam.aspect<.95
  const [distance,side,y,focus,level]=[
    [6.6-f*.85,-2.15+f,1.22+f*.34,-.35,.95],
    [8-f*1.4,3.75,3.4-f*1.2,.5,1.2],
    [12+f*3,-2,7+f*2,6,.7],
    [6.5+f,-2.85,1.08,0,.87],
    [9-f*2,3,1.7+f,.3,1.2]
  ][shot]
  cam.position.copy(at(d-distance*(portrait?1.45:1),side,y))
  cam.lookAt(at(d+focus,x,level))
  cam.fov=portrait?57:45
 }
 cam.updateProjectionMatrix()
 sky.position.copy(cam.position);sky.material.uniforms.day.value=day;sky.material.uniforms.wet.value=wet
 const precipitation=localRain(d,wet)
 scene.fog.density=.00165+precipitation*.0023;scene.fog.color.set(0x293454).lerp(new T.Color(0xc9e7fc),day).lerp(new T.Color(0xffb487),Math.sin(day*PI)*.7).lerp(new T.Color(0x657288),wet*.72)
 sun.shadow.intensity=(.42+.58*day)*(1-.65*wet)
 sun.target.position.copy(at(d+9))
 sun.position.copy(sun.target.position).add(new V(-48,22+day*38,25))
 sun.color.set(0xffb37e).lerp(new T.Color(0xfff5e6),day).lerp(new T.Color(0xc7dcff),wet*.7)
 scene.environmentIntensity=.48+day*.84
 light.intensity=1.05+day*1.7;sun.intensity=.45+day*2.1-wet*.42
 setFacadeLight(day,wet);setWater(performance.now()/1000,day,wet)
 surfaceWeather(precipitation,day)
 lampLights.update(day,elapsed)
 for(const set of foliage)set.userData.lod(cam.position)
 lines.visible=precipitation>.01;lines.material.opacity=.39*precipitation;lines.position.copy(cam.position);lines.position.y-=7
 for(let i=1;i<drops.length;i+=6){drops[i]=(drops[i]+24.5)%25;drops[i+3]=drops[i]-.55}rain.attributes.position.needsUpdate=true
 spray.begin();rolling.begin()
 spray.vehicle(player,playerWidth,playerLength,v,brake,d,1,wet,day,elapsed,cam,localRain,0)
 incoming.forEach((r,i)=>{
  const dist=((i*75+160-(elapsed*25+d+base))%750+750)%750-55
  const z=d+dist,side=i%2?laneX+Math.min(widen(z),laneWidth*(i%3)):-laneX
  r.visible=!rotaryPlate&&dist<420&&dist>-20&&z<L
  if(r.visible){
   r.position.copy(at(z,side,.045,true,true))
   r.lookAt(at(z+2,side,.045,true,true))
   const kind=lineup[i+2],[w,l]=dimensions[kind]
   rolling.vehicle(r,wheels[kind],25,dt,cam)
   spray.vehicle(r,w,l,25,false,z,-1,wet,day,elapsed,cam,localRain,i+1)
  }
 })
 rivals.forEach((r,i)=>{
  const t=traffic[i]
  if(!t){r.visible=false;return}
  r.visible=t.d>d-9&&t.d<d+450&&t.d<L+45
  if(!r.visible)return
  const place=alternatePoint||((m,x,h)=>at(m,x,h,false,true))
  r.position.copy(place(t.d,t.x,.035+(t.y||0),i))
  r.lookAt(place(t.d-2,t.rear?.x??t.x,.035+(t.rear?.y||0),i))
  const kind=lineup[i],[w,l]=dimensions[kind]
  rolling.vehicle(r,wheels[kind],t.v,dt,cam)
  spray.vehicle(r,w,l,t.v,t.stop,t.d,1,wet,day,elapsed,cam,localRain,incoming.length+i+1)
  for(const lamp of r.userData.lights)lamp.material.opacity=t.stop?1:.15+.28*(1-day)
  r.userData.indicators.forEach((lamp,k)=>lamp.visible=t.signal===(k?1:-1)&&elapsed%.72<.36)
 })
 spray.end();rolling.end()
 updateSkyline(landmarkGrid,cam.position,day)
 if(!long)for(let g of cityGroups){if(!g.geometry.boundingSphere)g.geometry.computeBoundingSphere();g.visible=g.geometry.boundingSphere.center.distanceToSquared(cam.position)<630000}
 // The reflection probe excludes both player cars to prevent feedback.
 if(!soft&&!hood&&performance.now()-lastProbe>(innerWidth<800?420:250)){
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
 renderer.render(scene,cam);pins(cam,showPins,networkPins,en,signFaces)
}
const ridge=new T.SphereGeometry(1,26,14)
const pos=ridge.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
 pos.setY(i,y*(.9+.08*cos(8*x+2*z)+.047*sin(22*x+15*z)+.025*cos(52*z))-.5)
}
ridge.computeVertexNormals()
const hills=new T.ConeGeometry(1,1,9),green=new T.MeshLambertMaterial({color:0x38624c,flatShading:true}),rock=new T.MeshLambertMaterial({color:0x496771,flatShading:true}),snow=flat(0xfff7ef),cement=flat(0x303948),amber=flat(0xffb43d)
const railWhite=flat(0xdde4ef),urban=buildings
const maroon=flat(0xcb322f),navy=flat(0x1c2e42),slate=flat(0x647587),lining=flat(0x999695)
const pine=new T.MeshLambertMaterial({color:0x27523e,flatShading:true})
const volcano=new T.MeshLambertMaterial({fog:false,vertexColors:true,flatShading:true,side:T.DoubleSide})

export function createTrack(road,scenery){
 const track=new T.Group()
 return {track,steps:buildTrack(track,road,scenery)}
}
let active
export function retainBranch(link,split){
 return active.select(link,split)
}
export function retainWrap(path,split){
 return split>=0&&split+225<=active.L&&
  matchesContinuation({path,start:0},m=>active.at(split+m))
}
export const at=(...args)=>active.at(...args)
// True when a point moving along the visible track passed a painted joint.
export const crossedJoint=(from,to)=>active.joints.some(m=>m>from&&m<=to)
export function discardTrack(track){
 track.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.isSprite)o.material.dispose()
  if(o.geometry&&o.geometry!==cube&&!o.isSprite&&!o.isInstancedMesh)o.geometry.dispose()
  if(o.material?.map?.userData.sign){o.material.map.dispose();o.material.dispose()}
 })
}
export function showTrack(next){
 if(active){scene.remove(active.track);discardTrack(active.track)}
 active=next
 scene.add(next.track)
 next.cut()
 for(const g of cityGroups)g.visible=!next.long
 return next.L
}

// No live scene changes until showTrack. Each suspended build owns its
// spline, height profile, sign bounds, lights and alternate branch.
function* buildTrack(track,road,scenery){
 let landmarkGrid='local'
 const signFaces=[],joints=[]
 let rotaryPlate=null
 let alternatePoint,branchPoint
 const lamps=[],foliage=[]
 let widen=()=>0,ranges=[],shelters=[],rampList,curve,L,long=false,layout,base=0
 let samples=new Map()
 yield* route(...road)
 yield
 yield* landscape(...scenery(L))
 samples=null
 for(const child of track.children){
  if(child.isInstancedMesh)child.computeBoundingSphere()
  else if(child.isMesh&&!child.geometry.boundingSphere)child.geometry.computeBoundingSphere()
  if(!soft&&child.material?.map?.userData.sign)renderer.initTexture(child.material.map)
  if(child.isMesh)yield
 }
 return {track,L,at,align,base,foliage,widen,rotaryPlate,alternatePoint,landmarkGrid,long,signFaces,shelters,joints,select,cut:()=>cutGround(road[10])}
// The same asphalt, gore, signs and barriers remain visible on both
// sides of the decision. Use the selected ribbon for camera and player.
function select(link,split){
 const fork=road[10]
 const choice=road[14]
 const merge=choice?.only&&choice.seam&&choice.left===link&&choice.at-base===split
 const branch=fork&&branchPoint&&fork.at-base===split&&fork.section===link.section&&link.side
 if(!merge&&!branch)return false
 const other=branch&&link.side!==fork.side
 if(split<0||split+225>L||
    !matchesContinuation(link,m=>other?branchPoint(m,0,0,true,true):at(split+m)))return false
 if(other){
  const current=at
  const laneShift=branchLaneShift(choice,link)
  active.at=(d,x=0,y=0,opposite=false,physical=false)=>{
   if(!opposite&&d>=split&&d<=split+300)return branchPoint(d-split,x,y,true)
   // The chase camera and rear axle can still sample the old lanes.
   return current(d,!opposite&&d<split?x-laneShift:x,y,opposite,physical)
  }
  active.align=(obj,d,x,y,physical=false)=>{
   obj.position.copy(active.at(d,x,y,false,physical))
   obj.lookAt(active.at(d-2,x,y,false,physical))
  }
 }
 return true
}
function cutGround(fork){
 const g=mask.getContext('2d'),mid=at(L/2)
 ground.position.set(mid.x,surface,mid.z)
 soil.position.set(mid.x,surface-42,mid.z)
 g.fillStyle='white';g.fillRect(0,0,1024,1024)
 g.fillStyle='black'
 const cut=p=>{
  if(p.y>surface+4)return
  const u=512+(p.x-mid.x)*.1024,v=512+(p.z-mid.z)*.1024
  g.fillRect(u-3.5,v-3.5,7,7)
 }
 for(let m=0;m<L+12;m+=12){
  cut(at(m));cut(at(m,0,0,true))
 }
 if(fork&&at(fork.at-base).y<surface+4)for(const [x,z] of fork.path)cut({x,z,y:surface})
 ground.material.alphaMap.needsUpdate=true
}
function at(d,x=0,y=0,opposite=false,physical=false){
 let sample=samples?.get(d)
 if(!sample){
  const t=T.MathUtils.clamp(d/L,0,1)
  const center=long?curve.getPoint(t):curve.getPointAt(t)
  const dir=long?curve.getTangent(t):curve.getTangentAt(t)
  center.addScaledVector(dir,d<0?d:d>L?d-L:0)
  sample={center,right:dir.cross(up).normalize(),deck:layout(base+d)}
  samples?.set(d,sample)
 }
 const {center,right,deck}=sample
 // The median stays fixed. Move shoulder fixtures with the outer edge,
 // while car coordinates and extra markings are already in physical metres.
 if(!physical){
  if(opposite&&x>=3.3)x+=widen(d)
  if(!opposite&&x<=-3.3)x-=widen(d)
  if(!opposite&&x>=14.5)x+=widen(d)
 }
 if(opposite){x+=deck.x;y+=deck.other}else y+=deck.own
 const p=center.clone().addScaledVector(right,x);p.y+=y
 return p
}
function align(obj,d,x=0,y=0,physical=false){
 obj.position.copy(at(d,x,y,false,physical));obj.lookAt(at(d-2,x,y,false,physical))
}
function* route(path,events,origin=0,west=false,spacing=75,roadCode="",total=0,reverse=false,allEvents=[],lanes,fork=null,spiral=null,slope=null,joinHeight=null){
 signFaces.length=0
 alternatePoint=null
 widen=d=>lanes.extra(origin+d)
 // Ohashi already has a continuous grade. A generic JCT hump here
 // would raise the lower roof into the preceding turn.
 base=origin
 layout=decks(roadCode,total,reverse,spiral?allEvents.filter(e=>e[1]!=='大橋JCT'):allEvents)
 const split=(fork?.at??-10000)-origin
 const bayExit=fork?.shared||fork?.shift||fork?.section==='bayNine'
 const offsetNine=m=>-(fork?.shared?7:fork?.shift||7.5)*(1-Math.min(1,Math.max(0,m/180)))**2
 const added=d=>approachWidth(fork,d-split)
 const gap=(d,s)=>fork&&s===fork.side&&d>=split-4&&d<split+fork.nose
 if(fork){
  const normal=layout
  layout=m=>forkDeck(normal(m),fork,m)
 }
 long=west
 ranges=tunnels(roadCode,total,reverse)
 const mountain=roadCode==='E1',longDrive=mountain&&spacing===75
 let profileRanges=ranges
 if(mountain){
  ranges=mountainBores(longDrive?0:total,reverse)
  profileRanges=[]
  if(longDrive)for(const [m,len] of [[477000,1100],[531000,900],[794000,1900],[904000,1200]]){
   const a=westDistance(m);ranges.push([a,a+len]);profileRanges.push([a,a+len])
  }
 }
 const depth=tunnelProfile(longDrive?'west':roadCode,total,reverse?profileRanges.map(([a,b])=>[total-b,total-a]):profileRanges)
 if(spiral){
  const {start,end,up}=spiral
  if(up)ranges.push([start-50,end-35])
  else ranges=ranges.map(([a,b])=>a<=end&&b>=end?[start+spiral.portal,b]:[a,b])
 }
 if(slope){
  const {start,end,up}=slope
  if(up)ranges.push([start-50,end-165])
  else ranges=ranges.map(([a,b])=>a<=end&&b>=end?[start+165,b]:[a,b])
 }
 if(spiral||slope)ranges.sort((a,b)=>a[0]-b[0])
 shelters=rainShelters(roadCode,total,reverse,ranges)
 const level=(m,h)=>rampHeight(slope,m,spiralHeight(spiral,m,depth(reverse?total-m:m,bridgeElevation(roadCode,reverse?total-m:m,h))))
 curve=new T.CatmullRomCurve3(path.map(([x,z,h],i)=>{
  const m=i*spacing+origin
  let elevation=h==null?2.7*sin((i+origin/75)*.56):h*.28
  if(roadCode==='C1')elevation-=5.4*cutDepth(reverse?total-m:m)*(fork?Math.min(1,Math.abs(m-fork.at)/150):1)
  elevation=level(m,elevation)
  if(fork)elevation+=grade(fork,m-fork.at,-fork.side)
  if(bayExit&&fork.side>0){
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
   const delta=offsetNine(m-fork.at)/Math.hypot(b[0]-a[0],b[1]-a[1])
   x-=(b[1]-a[1])*delta
   z+=(b[0]-a[0])*delta
  }
  return new V(x,elevation,z)
 }))
 // Reconcile the two roads' independently estimated elevations. Apply
 // the correction to both sides of the entry tangent and fade it out.
 let correction=()=>0
 if(joinHeight&&origin<=joinHeight.start){
  const k=(joinHeight.start-origin)/spacing
  const dy=joinHeight.y-curve.points[k].y-layout(joinHeight.start).own
  correction=m=>{
   const t=Math.max(0,Math.min(1,(m-joinHeight.start)/450))
   return dy*(1-t*t*(3-2*t))
  }
  curve.points.forEach((p,i)=>p.y+=correction(origin+i*spacing))
 }
 // Match the selected JCT deck on both sides of the handoff, then
 // ease back to the destination's own surveyed height profile.
 if(joinHeight?.deck&&origin<=joinHeight.start){
  const start=joinHeight.start
  let tail=0
  curve.points.forEach((p,i)=>{
   const m=origin+i*spacing,k=(m-start)/spacing
   if(k<0)return
   if(k<joinHeight.deck.length){
    tail=joinHeight.deck[k]-layout(m).own-p.y
    p.y+=tail
   }else{
    const t=Math.min(1,(k-joinHeight.deck.length+1)/12)
    p.y+=tail*(1-t*t*(3-2*t))
   }
  })
 }
 curve.arcLengthDivisions=3000;L=west?(path.length-1)*spacing:curve.getLength()
 yield
 let parts=[]
 const {ramps,boards,open:opening}=junctions(events,L,west&&(!roadCode||/^[EC][0-9]{1,2}/.test(roadCode)&&!["C1","C2"].includes(roadCode)))
 const o=new T.Object3D()
 function block(d,x,y,w,h,z,color,angle=0){align(o,d,x,y,Math.abs(x)<4&&w>9);o.scale.set(w,h,z);o.rotateZ(angle);o.updateMatrix();parts.push([o.matrix.clone(),color])}
 function rememberSign(mesh){
  const {width,height}=mesh.geometry.parameters
  mesh.updateMatrix()
  const corners=[]
  for(const x of [-width/2,width/2])for(const y of [-height/2,height/2])
   corners.push(new V(x,y,0).applyMatrix4(mesh.matrix))
  signFaces.push({center:mesh.position,corners})
 }
 function plate(d,x,y,w,h,draw,physical=false){
  const t=tex(512,192,draw);t.userData.sign=true
  const mesh=add(new T.PlaneGeometry(w,h),flat(0xffffff,t),track)
  align(mesh,d-.08,x,y,physical)
  rememberSign(mesh)
  return mesh
 }
 rotaryPlate=roadCode.startsWith('HR')?plate:null
 if(rotaryPlate){rampList=[];return L}
 yield
 const bays=equipment({widen,tubes:ranges,origin,length:L,at,block,events,boards,ramps,layout,plate,code:roadCode})
 const open=d=>opening(d)||bays.some(m=>Math.abs(m-d)<46)
 // Sweep the retaining walls and shoulders around the excavated road.
 // Keep the selected fork, side ramps and the second carriageway clear.
 const faces=[],banks=[],cover=[]
 function quad(target,a,b,c,d){
  for(const p of [a,b,c,a,c,d])target.push(p.x,p.y,p.z)
 }
 function bankAt(m,s){
  const deck=layout(origin+m)
  const x=s<0?-6.4-widen(m):deck.x+6.4+widen(m)
  const floor=at(m,x,-2,false,true)
  const top=floor.clone()
  top.y=Math.max(floor.y+.1,surface+.45)
  const outer=at(m,x+s*39,0,false,true)
  outer.y=surface-.2
  return {floor,top,outer}
 }
 for(let m=0;m<L;m+=6){
  if(m%300===0)yield
  if(spiral&&origin+m>=spiral.start-60&&origin+m<=spiral.end+60)continue
  if(at(m).y>surface+1.8)continue
  if(fork&&m>split-20&&m<split+340)continue
  const roof=ranges.some(([a,b])=>origin+m>=a&&origin+m+6<=b)
  const ends=[]
  for(const s of [-1,1]){
   const a=bankAt(m,s),b=bankAt(m+6,s)
   ends.push(a,b)
   if(s<0&&ramps.some(r=>(m-r.from)*r.dir>=-10&&(m-r.from)*r.dir<=r.length+10))continue
   quad(faces,a.floor,a.top,b.top,b.floor)
   quad(banks,a.top,a.outer,b.outer,b.top)
  }
  if(roof){
   const points=ends.map(e=>e.top.clone())
   const y=Math.max(surface+.4,...ends.map(e=>e.floor.y+Math.max(13,13+layout(origin+m).other-layout(origin+m).own)))
   for(const v of points)v.y=y
   quad(cover,points[0],points[1],points[3],points[2])
  }
 }
 // Close the face above each mouth, from the lintel up to the ground, and
 // extend the cover from the exact portal to the first six-metre cell.
 const mouth=[],mouthUv=[]
 for(const [a,b] of ranges)for(const [end,dir] of [[a,1],[b,-1]]){
  const m=end-origin
  if(m<-12||m>L+12||at(m).y>surface+1.8)continue
  const deck=layout(end),raised=Math.max(0,deck.other-deck.own)
  const inner=dir>0?Math.ceil(m/6)*6:Math.floor(m/6)*6
  const rows=[m-dir*.6,inner+dir*.2].map(q=>[-1,1].map(s=>bankAt(q,s)))
  const height=Math.max(surface+.4,...rows.flat().map(e=>e.floor.y+13+raised))
  const points=rows.map(row=>row.map(e=>e.top.clone().setY(height)))
  quad(cover,points[0][0],points[1][0],points[1][1],points[0][1])
  const [left,right]=points[0],lintel=at(m).y+raised+9.7
  const top=height+1.1,span=left.distanceTo(right)
  const cell=6,bottom=Math.min(lintel,top-.5)
  for(const [p,y,u] of [[left,bottom,0],[right,bottom,1],[right,top,1],[left,bottom,0],[right,top,1],[left,top,0]]){
   mouth.push(p.x,y,p.z);mouthUv.push(u*span/cell,y/cell)
  }
  // Shoulders between the portal frame and the retaining walls.
  for(const [p,x] of [[left,-5.6],[right,deck.x+5.6]]){
   const q=at(m-dir*.6,x,0,false,true),foot=p.y-height+rows[0][0].floor.y-1
   const w=Math.hypot(q.x-p.x,q.z-p.z)
   if(p===left&&ramps.some(r=>r.portal&&(m-r.from)*r.dir>=-10&&(m-r.from)*r.dir<=r.length+10))continue
   for(const [e,y,u] of [[p,foot,0],[q,foot,w],[q,bottom+.2,w],[p,foot,0],[q,bottom+.2,w],[p,bottom+.2,0]]){
    mouth.push(e.x,y,e.z);mouthUv.push(u/cell,y/cell)
   }
  }
 }
 if(mouth.length){
  const g=geometry(mouth,mouthUv);g.computeVertexNormals()
  add(g,headwall,track)
 }
 for(const [vertices,material] of [[faces,cutStone],[banks,cutGrass],[cover,cutGrass]]){
  if(!vertices.length)continue
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.computeVertexNormals()
  add(mesh,material,track)
 }
 rampList=ramps
 function edge(m,x,side,count){
  if(m<0||m>=228||side*x<3.3)return x
  return x-side*(half-extent(m,count,fork))
 }
 function* strip(x,y,X,Y,mat,period=1,dashed=false,opp=false){
 let p=[],u=[]
 for(let d=-48;d<L+64;d+=4){
 if((d+48)%1200===0)yield
 if(!opp&&fork&&d>=split-4&&d<split+228){
  if(dashed&&extent(d-split,fork.own,fork)<4.5)continue
  if(x*X>0&&gap(d,Math.sign(x)))continue
 }
 if(!opp&&x<=-edgeLine&&X<0&&open(d+2)){
  if(x<-4.5||d%8)continue
 }
 if(dashed&&d%12)continue
 const pos=(m,u,h)=>{
  if(!opp&&fork){
   if(d>=split)u=edge(m-split,u,fork.side,fork.own)
   else if(u<=-edgeLine)u-=added(Math.min(m,split-.01))
  }
  return at(m,u,h,opp)
 }
 let a=pos(d,x,y),b=pos(d,X,Y),c=pos(d+4,X,Y),e=pos(d+4,x,y)
 for(let v of [a,b,c,a,c,e])p.push(v.x,v.y,v.z)
 const station=origin+d;let k=station/period,l=(station+4)/period;u.push(0,k,1,k,1,l,0,k,1,l,0,l)}
 let g=geometry(p,u);g.computeVertexNormals();const ribbon=add(g,mat,track);ribbon.receiveShadow=mat===roadMat||mat===lanePaint;ribbon.castShadow=mat===roadMat||mat===wall}
 yield* strip(-half,0,half,0,roadMat,18)
 if(spiral){
  for(const pos of [spiral.start+155,spiral.end-775,spiral.end-350]){
   if(pos<origin||pos>origin+L)continue
   plate(pos-origin,-3.8,4.3,1.5,1.5,c=>{
    c.fillStyle='#fff';c.strokeStyle='#cf2929';c.lineWidth=20
    c.beginPath();c.ellipse(256,96,225,85,0,0,PI*2);c.fill();c.stroke()
    c.fillStyle='#193554';c.textAlign='center';c.font='bold 110px Arial'
    c.save();c.scale(2.35,1);c.fillText('40',109,135);c.restore()
   })
  }
  for(const side of [-1,1]){
   const color=side<0?0x176ba1:0xb74337
   for(let m=Math.max(origin,spiral.start+195);m<Math.min(origin+L,spiral.end);m+=5){
    block(m-origin,side*laneX,.018,2.95,.022,5.15,color)
   }
  }
 }
 yield* strip(-.085,.022,.085,.022,lanePaint,1,true)
 // Fixed-size pages avoid resizing million-element JS arrays mid-frame.
 const pages=[],pageSize=6000
 let count=0,page
 const walls=parapetBatch((p,u,v,shade)=>{
  const i=count++%pageSize
  if(!i){
   page={xyz:new Float32Array(pageSize*3),uv:new Float32Array(pageSize*2),rgb:new Float32Array(pageSize*3)}
   pages.push(page)
  }
  p.toArray(page.xyz,i*3)
  page.uv[2*i]=u;page.uv[2*i+1]=v
  page.rgb[3*i]=page.rgb[3*i+1]=page.rgb[3*i+2]=shade
 })
 const concrete=new T.MeshBasicMaterial({map:wall,side:T.DoubleSide})
 for(let s of [-1,1]){
 yield* strip(s*edgeLine,.02,s*(edgeLine+lineWidth),.02,lanePaint)
 // End each solid at an opening instead of bridging across the ramp.
 const face=(m,x,h)=>{
  let u=s*(carriageway.wall+x)
  if(fork&&m>=split)u=edge(m-split,u,fork.side,fork.own)
  else if(s<0)u-=added(m)
  return at(m,u,h)
 }
 let begin=-48
 for(let m=-48;m<L+64;m+=4){
  if(!gap(m,s)&&!(s<0&&open(m+2)))continue
  yield* walls.stages(begin,m,face,.86,-.43,true)
  begin=m+4
 }
 yield
 yield* walls.stages(begin,L+64,face,.86,-.43,true)
 yield* strip(s*carriageway.trim,.23,s*(carriageway.trim+.03),.33,flat(0x3c485c))
 }
 yield* strip(-half,0,half,0,roadMat,18,false,true)
 yield* strip(-.08,.026,.08,.026,lanePaint,1,true,true)
 // Additional lane separators and tapered hatch marks on both carriageways.
 for(const opposite of [false,true]){
  const points=[],uv=[],side=opposite?1:-1
  function paint(d,x,e,z,width){
   const p=(m,u)=>at(m,side*u,.042,opposite,true)
   const a=p(d,x),b=p(d,x+width),c=p(e,z+width),f=p(e,z)
   for(const v of [a,b,c,a,c,f])points.push(v.x,v.y,v.z)
   uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
  }
  for(let d=-48;d<L+64;d+=4){
 if((d+48)%1200===0)yield
   const extra=widen(d)+(opposite?0:added(d))
   for(let n=0;n<(added(d)?1:2);n++){
    const extent=extra-n*laneWidth,x=extraLine(n)
    if(extent<.28)continue
    if((origin+d)%12===0)paint(d,x-.08,d+4,x-.08,.16)
    if(extent<2.65&&(origin+d)%8===0)paint(d,x+.08,d+2,x+extent-.18,.21)
   }
  }
  if(points.length){const g=geometry(points,uv);g.computeVertexNormals();add(g,lanePaint,track)}
 }
 for(const end of lanes.warnings){
  const d=end-origin-400
  if(d< -400||d>L)continue
  if(d>=0){
  block(d,-6.5,1.8,.16,3.6,.16,0xa7b6c3)
  plate(d,-6.5,3.5,4.6,1.85,c=>{
   c.fillStyle='#ffbe17';c.fillRect(0,0,512,192)
   c.fillStyle='#131a22';c.font='bold 75px sans-serif';c.textAlign='center'
   c.fillText('車線減少',256,86);c.font='bold 44px sans-serif';c.fillText('LANES END   400 m',256,158)
  })
  }
  const lost=Math.round((widen(d)-widen(end-origin))/laneWidth)
  for(let lane=0;lane<lost;lane++)for(const back of [340,270,204]){
   const m=end-origin-back-(lost-1-lane)*115,edge=outerLane(widen(d),lane)
   if(m<0||m>L)continue
   for(let k=0;k<20;k++){
    const x=-edge+k*.065
    align(o,m+k*.45,x,.054,true);o.scale.set(.23+(k>13?(20-k)*.18:0),.018,.51);o.updateMatrix()
    parts.push([o.matrix.clone(),0xfff0bf])
   }
  }
 }
 // Transverse expansion joints at stable world intervals.
 for(let d=Math.ceil(origin/72)*72-origin;d<L;d+=72){
  if(open(d)||ranges.some(([a,b])=>origin+d>a&&origin+d<b))continue
  joints.push(d)
  const w=widen(d)
  block(d,-w/2,.012,9.38+w,.017,.14,0x212934)
  block(d+.09,-w/2,.012,9.38+w,.017,.035,0x899398)
 }
 const joist=flat(0x384257)
 for(const side of [-1,1]){
  yield* strip(side*edgeLine,.025,side*(edgeLine+carriageway.far.lineWidth),.025,lanePaint,1,false,true)
  yield* walls.stages(-48,L+64,(m,x,h)=>at(m,side*(carriageway.far.wall+x),h,true),1.05,-.45)
  yield* strip(side*carriageway.far.girder,-.4,side*carriageway.far.girder,-1.15,joist,1,false,true)
 }
 yield* strip(-half,-.42,half,-.42,joist,1,false,true)
 yield* strip(-4.6,-1.14,4.6,-1.14,concrete,8,false,true)
 for(let d=-40;d<L+60;d+=4)for(let s of [-1,1]){
 if(s<0&&(d+40)%400===0)yield
 if(s<0&&added(d)>0)continue
 if(gap(d,s)||s<0&&open(d)||fork&&s===fork.side&&d>=split&&d<split+228)continue
 block(d,s*half,1.05,.11,.55,.14,0x48505d)
 if(d%12===0)block(d,s*carriageway.delineator,.7,.12,.115,.27,0xffb229)
 if((d+(s===1?20:0))%40===0&&!ranges.some(([a,b])=>d+origin>=a&&d+origin<=b)){
 const overhead=layout(base+d);if(overhead.x<10.7&&overhead.other>overhead.own)continue
 block(d,s*half,4,.19,8,.19,0x404b60)
 block(d,s*4.35,8.32,1.54,.16,.19,0x566178,-s*.45)
 block(d,s*3.34,8.64,1,.09,.33,0xfff2bf)
 lamps.push({position:at(d,s*3.34,8.58),w:3.3,h:2.5,color:0xffc175})
 }}
 for(let d=0;d<L;d+=8){
  if(d%400===0)yield
  let profile=layout(base+d),x=profile.x,y=profile.other-profile.own
  for(let s of [-1,1])block(d,x+s*5,y+1.08,.17,.14,.16,0xffc56a)
  if((d+base)%40===0){
   if(x>=10.8)block(d,x,y-11,1.7,20,2.5,0x596579)
   else if(y>6)for(let s of [-1,1])if(!gap(d,s)&&!(fork?.section==="hakoUp"&&s<0&&Math.abs(d-split)<120))block(d,s*5.6,y/2-1,.62,y,.84,0x596579)
   if(x>10.8||y>0){block(d,x+4.95,y+4,.22,8,.22,0x495365)
   block(d,x+4,y+8,2.15,.19,.3,0x495365)
   block(d,x+3.68,y+7.87,1.4,.1,.24,0xffe8bc)}
  }
 }
 // Draw the unselected leg from the same samples used for driving.
 if(fork&&split>=-300&&split<L+50){
  const samples=fork.path.slice(0,13)
  const alt=new T.CatmullRomCurve3(samples.map(([x,z,h],i)=>{
   const m=i*25,station=fork.at+m
   let y=level(station,h*.28)+correction(station)+grade(fork,m,fork.side)
   // The sampled height of an unused connector is provisional. Keep both
   // edges of the painted gore level until the decks actually separate.
   if(fork.section.startsWith('ohashi')){
    const shared=at(split+m).y
    const t=T.MathUtils.clamp((m-fork.nose-25)/150,0,1)
    y=shared+(y-shared)*t*t*(3-2*t)
   }
   return new V(x,y,z)
  }))
  function point(d,x,y,physical=false,centerline=false){
   if(!physical)x=edge(d,x,-fork.side,fork.other)
   if(bayExit&&!centerline)x+=fork.side<0?offsetNine(d):fork.shared?0:fork.shift===4?-1.75:-3.5
   const t=d/300
   const p=alt.getPoint(t).addScaledVector(alt.getTangent(t).cross(up).normalize(),x)
   p.y+=y-.03
   return p
  }
  branchPoint=point
  alternatePoint=(d,x,h,i)=>d>=split&&d<=split+300&&onOtherLeg(fork,x,i)?point(d-split,x,h):at(d,x,h,false,true)
  if(fork.closed){
   const barrier=(m,x,y,w,h,z,color)=>{
    o.position.copy(point(m,x,y));o.lookAt(point(m-1,x,y))
    o.scale.set(w,h,z);o.updateMatrix();parts.push([o.matrix.clone(),color])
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
   for(let m=start;m<300;m+=4){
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
    o.scale.set(.14,.1,.14);o.rotation.set(0,0,0);o.updateMatrix()
    parts.push([o.matrix.clone(),0xffc738])
   }
   o.position.copy(middle);o.position.y+=.53
   o.scale.set(.095,.45,.095);o.updateMatrix()
   parts.push([o.matrix.clone(),0x444952])
  }
  for(let i=0;i<count;i++){
   o.position.copy(a).lerp(b,(i+.5)/count)
   if(!clear(o.position))continue
   o.lookAt(b)
   o.scale.set(.46,.84,a.distanceTo(b)/count+.02)
   o.updateMatrix()
   parts.push([o.matrix.clone(),i%2?0xf5f5ef:0xf18912])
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
  const screen=curvePanels[fork.section]
  if(screen){
   const sample=(m,depth,y)=>{
    const x=-screen.turn*(4.86+depth)
    return fork.side===screen.turn?point(m,x,y):at(split+m,edge(m,x,fork.side,fork.own),y)
   }
   curveWall(screen,sample,(p,aim,w,h,l,color,tilt)=>{
    o.position.copy(p);o.lookAt(aim);o.rotateX(tilt)
    o.scale.set(w,h,l);o.updateMatrix()
    parts.push([o.matrix.clone(),color])
   })
  }
  ribbon(-half,0,half,0,roadMat,0)
  ribbon(-.08,.04,.08,.04,lanePaint,60,true)
  for(const s of [-1,1]){
   const start=s===fork.side?0:fork.nose
   ribbon(s*edgeLine,.04,s*(edgeLine+lineWidth),.04,lanePaint,start)
   yield* walls.stages(start,300,(m,x,h)=>point(m,s*(carriageway.far.wall+x),h),1,-.6)
  }
 }
 // A taper grows from the shoulder, then drops away from the deck.
 const parkingBays=events.filter(e=>e[3]==='rest'&&(/^辰巳(第一|第二)PA$/.test(e[1])||hasParkingLane(roadCode,e[1])))
 for(const {from,dir,linked,length,approach} of ramps){
  yield
  const parkingBay=linked&&parkingBays.some(pa=>Math.abs(from+dir*length-pa[0]-145)<1)
  const point=(u,lift,outer)=>{
   const {edge,width,height}=crossSection(u,linked)
   return at(from+dir*u,edge-outer*width,lift+height)
  }
  function band(a,b,y,h,mat,start=0){
   const points=[],uv=[]
   for(let u=start;u<length;u+=4){
    if(parkingBay&&u>=120&&a>=.89)continue
    const next=Math.min(u+4,length)
    const A=point(u,y,a),B=point(u,h,b),C=point(next,h,b),D=point(next,y,a)
    for(const v of [A,B,C,A,C,D])points.push(v.x,v.y,v.z)
    const k=u/18,l=(u+4)/18
    uv.push(0,k,1,k,1,l,0,k,1,l,0,l)
   }
   const g=geometry(points,uv);g.computeVertexNormals()
   const m=add(g,mat,track);m.receiveShadow=true
  }
  band(0,1,-.012,-.012,roadMat)
  if(dir<0&&!linked&&from>=0&&from<L&&!ranges.some(([a,b])=>origin+from>=a&&origin+from-length<=b)){
   // Left-side merge warning outside tunnels.
   const m=from-94
   block(m,-5.22,2.15,.12,4.3,.12,0x7b8791)
   plate(m-.12,-5.22,3.63,1.68,1.68,c=>{
    c.scale(512,192)
    c.translate(.5,.5);c.rotate(Math.PI/4)
    c.fillStyle='#ffca18';c.fillRect(-.34,-.34,.68,.68)
    c.lineWidth=.025;c.strokeStyle='#181b20';c.strokeRect(-.31,-.31,.62,.62)
    c.rotate(-Math.PI/4);c.lineWidth=.07
    c.beginPath();c.moveTo(.035,.27);c.lineTo(.035,-.25)
    c.moveTo(-.15,.17);c.lineTo(-.15,.08);c.lineTo(.035,-.08);c.stroke()
   }).material.alphaTest=.4
  }
  if(dir<0&&!linked&&from>=0&&from<L){
   for(let u=6;u<=54;u+=6)block(from-u,-4.28,.044,.32,.022,2.7,0xf8fbff)
  }
  if(approach)band(.13,.87,.003,.003,approach==='703'?cityEntry:ringEntry,68)
  band(.89,.925,.012,.012,lanePaint)
  band(.08,.115,.012,.012,lanePaint,48)
  for(const outside of [true,false]){
   const end=outside&&parkingBay?120:length
   yield* walls.stages(outside?0:68,end,(u,x,h)=>{
    const section=crossSection(u,linked)
    const lateral=section.edge+(outside?-section.width-x:x)
    return at(from+dir*u,lateral,section.height+h)
   },.88,-.48)
  }
  for(let u=12;u<length;u+=12){
   if(parkingBay&&u>=120)continue
   const p=point(u,.78,1)
   o.position.copy(p);o.scale.set(.18,.16,.21);o.updateMatrix()
   parts.push([o.matrix.clone(),0xffbc36])
  }
 }
 yield
 // Convert independent triangles in slices, keeping one final draw call.
 const barriers=new T.BufferGeometry()
 const xyz=new Float32Array(count*3),normals=new Float32Array(count*3)
 const rgb=new Float32Array(count*3),uvs=new Float32Array(count*2)
 for(let i=0;i<count;i+=pageSize){
  const end=Math.min(i+pageSize,count),size=end-i
  const data=pages[i/pageSize]
  xyz.set(data.xyz.subarray(0,size*3),i*3)
  rgb.set(data.rgb.subarray(0,size*3),i*3)
  uvs.set(data.uv.subarray(0,size*2),i*2)
  pages[i/pageSize]=null
  const part=new T.BufferGeometry()
  part.setAttribute('position',new T.BufferAttribute(xyz.subarray(i*3,end*3),3))
  part.setAttribute('normal',new T.BufferAttribute(normals.subarray(i*3,end*3),3))
  part.computeVertexNormals()
  yield
 }
 barriers.setAttribute('position',new T.BufferAttribute(xyz,3))
 barriers.setAttribute('normal',new T.BufferAttribute(normals,3))
 barriers.setAttribute('uv',new T.BufferAttribute(uvs,2))
 barriers.setAttribute('color',new T.BufferAttribute(rgb,3))
 add(barriers,parapetMat,track).castShadow=true
 for(const pa of parkingBays){
  const mid=pa[0]+145
  // Parking apron follows the curved deck between the two tapers.
  for(let i=-72;i<=72;i+=3){
   const m=mid+i
   block(m,-21,-1.85,8.1,.37,3.18,0x525760)
   block(m,-25,-1.19,.28,1,3.15,0xa5acb1)
   block(m,-20.8,-1.64,5.6,.04,.12,0xf0eee8)
   if(i%24===0){
    block(m,-24.6,1.2,.14,5.8,.14,0x79848e)
    block(m,-24.1,4.1,1.2,.16,.45,0xffefc2)
   }
   if(Math.abs(i)===72)block(m,-21,-1.19,8,1,.26,0xa5acb1)
  }
  plate(mid+36,-23,1.2,4.3,1.65,c=>{
   c.fillStyle='#105aa1';c.fillRect(0,0,512,192)
   c.fillStyle='white';c.textAlign='center';c.font='bold 62px sans-serif'
   c.fillText('P  '+pa[1],256,85,475)
   c.font='36px sans-serif';c.fillText(pa[2],256,150)
  })
 }
 // Direction colours on the approach to Hakozaki from Edobashi.
 if(fork?.section==='hako'&&split>0){
  for(let m=split-300;m<split-8;m+=8){
   for(const side of [-1,1]){
    const color=side<0?0xe54945:0x2496ff
    block(m,side*laneX,.037,.26,.025,5,color)
    if((split-m)%32===12){
     for(let k=0;k<8;k++)for(const sign of [-1,1])
      block(m+2-k*.18,side*2+sign*k*.095,.053,.23,.018,.25,color)
    }
   }
  }
 }
 for(const {pos,j,e,hint,arrow,badge,town,signs,turn,shared,direction,exitNumber} of boards){
  yield
  if(signs||(j.startsWith('江戸橋JCT')||j==='箱崎JCT'||j==='両国JCT'||j==='辰巳JCT'||j==='三宅坂JCT'||j==='谷町JCT'||j==='一ノ橋JCT')&&(hint.startsWith('左 ')||hint.startsWith('左端 9'))){
   const inbound=roadCode==='6M'&&reverse
   const misato=roadCode==='6S'&&reverse&&j==='小菅JCT'
   const fromBay=shared||(!!signs||j==='辰巳JCT')&&(roadCode==='B'||roadCode==='C2'&&['有明JCT','東雲JCT','辰巳JCT'].includes(j))
   const hako=j==='箱崎JCT'
   const edo=inbound&&j.startsWith("江戸橋JCT")
   const ringEdo=roadCode==='C1'&&j==='江戸橋JCT'
   for(const side of [-1,1])block(pos,side*5.2,3.85,.18,7.7,.22,0xa2b0b9)
   for(const h of [5.6,7.65])block(pos,misato?-1.75:fromBay?-3.5:0,h,misato?14.2:fromBay?17.7:10.7,.14,.35,0x95a7b2)
   const rows=edo?edoInbound:hako&&inbound?hakoInbound:[-1,1].map(side=>{
    const left=side<0
    const kasumi=['C1','霞が関　羽田','Kasumigaseki   Haneda']
    const take=['C1','竹橋　池袋','Takebashi   Ikebukuro']
    const west=['4','新宿　中央道','Shinjuku   Chuo']
    const northC1=['C1','霞が関　北池袋','Kasumigaseki   Kita-ikebukuro']
    const southC1=['C1','芝公園　湾岸線','Shibakoen   Bayshore']
    const tomei=['3','渋谷　東名','Shibuya   Tomei']
    const towardMeguro=['2','目黒　戸越','Meguro   Togoshi']
    return signs?signs[left?0:1]:j==='一ノ橋JCT'?
     (roadCode==='2'?(left?['C1','北池袋　新宿','Kita-ikebukuro   Shinjuku']:['C1','湾岸線　銀座','Bayshore   Ginza']):
      reverse?(left?towardMeguro:['C1','渋谷　新宿','Shibuya   Shinjuku']):(left?southC1:towardMeguro)):
     j==='谷町JCT'?
     (roadCode==='3'?(left?northC1:southC1):reverse?(left?tomei:northC1):(left?southC1:tomei)):
     j==='三宅坂JCT'?
     (roadCode==='4'?(left?take:kasumi):reverse?(left?west:take):(left?kasumi:west)):
     fromBay?
     (left?['9',reverse?'箱崎　辰巳第二PA':'箱崎　辰巳第一PA',reverse?'Hakozaki   P2':'Hakozaki   P1']:
      reverse?['B','空港中央　横浜','Haneda Airport   Yokohama']:['B','千葉　東関東道','Chiba   Higashi-Kanto']):
     j==='辰巳JCT'?
     (left?['B','千葉　東関東道','Chiba   Higashi-Kanto']:['B','空港中央　横浜','Haneda Airport   Yokohama']):
     j==='両国JCT'?
     (left?['6','向島　三郷','Mukojima   Misato']:['7','錦糸町　京葉道','Kinshicho   Keiyo']):
     j==='江戸橋JCT 上野分岐'?
     (left?['C1','神田橋','Kandabashi']:['1','上野　本町','Ueno   Honcho']):
     roadCode==='C1'&&!reverse?
     (left?['C1','神田橋・1 上野','Kandabashi / 1 Ueno']:['6','箱崎　向島','Hakozaki   Mukojima']):
     roadCode==='9'?
     (left?['6','江戸橋　都心環状','Edobashi   C1']:['6','両国　向島','Ryogoku   Mukojima']):
     inbound?
     (left?['C1','銀座　横浜','Ginza   Yokohama']:['C1','神田橋　北池袋','Kandabashi   Kita-ikebukuro']):
     left?(hako?['6','両国　向島','Ryogoku   Mukojima']:['6','箱崎　向島','Hakozaki   Mukojima']):
     hako?['9','深川　湾岸線','Fukagawa   Bayshore']:['C1','銀座　横浜','Ginza   Yokohama']
   })
   const splitArrows=ringEdo||j==='辰巳JCT'&&!fromBay||j==='谷町JCT'&&roadCode==='3'||
    j==='一ノ橋JCT'&&(roadCode==='2'||reverse)
   const leftExit=fromBay||inbound||roadCode==='9'||
    (j==='三宅坂JCT'||j==='谷町JCT')&&roadCode==='C1'&&reverse
   const branch=signs?turn:splitArrows?0:leftExit?-1:1
   if(badge==='500 m'){
    plate(pos-.5,misato?-1.75:fromBay?-3.5:0,6.55,8.15,2.7,c=>advanceSign(c,rows,branch,badge),true)
    continue
   }
   if((ringEdo||edo||hako&&inbound)&&badge==='150 m'){
    plate(pos-.5,0,6.55,8.15,2.7,c=>advanceSign(c,rows,branch,badge),true)
    continue
   }
   if((ringEdo||edo||hako&&inbound)&&badge==='40 m'){
    if(hako)for(const m of [pos-8,pos+21]){
     if(m<0||m>=L)continue
     block(m+.35,-5,1.81,.12,3.62,.13,0x899398)
     plate(m,-4.8,4.25,1.37,1.37,leftCurveWarning)
     for(const side of [-1,1]){
      lamps.push({position:at(m-.17,-4.8+side*.52,4.25+side*.52),w:.56,h:.56,color:0xffb20a,warning:true})
     }
    }
    for(const side of [-1,0,1]){
     plate(pos-.5,side*3.12,6.6,side?4.28:1.83,side?2.15:1.8,c=>ringEdo?edoRingPanel(c,side,reverse):(edo?edoPanel:hakoPanel)(c,side))
    }
    continue
   }
   for(const side of [-1,1]){
    const left=side<0
    const signX=misato&&left?-4.1:shared?(left?-7.25:0):fromBay?(left?-3.38:0):side*2.48
    plate(pos-.5,signX,6.63,shared||misato&&left?6.4:4.87,2.23,c=>{
     const color=hako&&roadCode==='6M'&&!inbound?(left?'#ff7370':'#64c7ff'):'#fff'
     directionSign(c,rows[left?0:1],side,!branch||branch===side,color,badge==='150 m'?badge:'')
    },shared||misato)
   }
   continue
  }
  if(j==='竹橋JCT'&&direction){
   const fromFive=roadCode==='5'
   const kasumi=['C1','霞が関　新宿','Kasumigaseki   Shinjuku']
   const rows=fromFive?[['C1','神田橋　銀座','Kandabashi   Ginza'],kasumi]:
    reverse?takebashi:[['C1','霞が関','Kasumigaseki'],takebashi[0]]
   const branch=fromFive?0:reverse?-1:1
   const extra=added(pos),center=-extra/2
   for(const x of [-5.2-extra,5.2])block(pos,x,3.95,.18,7.9,.24,0xabb4bf)
   for(const y of [5.8,7.95])block(pos,center,y,10.6+extra,.14,.28,0xc2cbd0)
   if(badge==='500 m'){
    plate(pos-.5,center,6.55,8.15,2.7,c=>advanceSign(c,rows,branch,badge),true)
   }else{
    const width=(10.6+extra-2.3)/2
    for(const side of [-1,1]){
     plate(pos-.5,center+side*(1.15+width/2),6.85,width,2.32,
      c=>directionSign(c,rows[side<0?0:1],side,!branch||side===branch),true)
    }
    plate(pos-.5,center,6.85,2.12,2.32,c=>{
     c.fillStyle='white';c.fillRect(0,0,512,192)
     c.strokeStyle=c.fillStyle='#00793b';c.lineWidth=7;c.strokeRect(8,5,496,182)
     c.textAlign='center';c.font='bold 61px sans-serif'
     c.fillText('竹 橋',256,69);c.font='bold 45px Arial';c.fillText('Takebashi',256,118)
     c.fillText(badge==='150 m'?'JCT 150 m':'JCT',256,168)
    },true)
   }
   continue
  }
  const overhead=layout(base+pos)
  const atEntry=ramps.some(r=>r.portal&&r.from>=pos&&r.from-pos<102)
  const side=!atEntry&&(town||open(pos)||(overhead.x<10.7&&overhead.other>overhead.own))
  const inset=fork&&pos>=split?5-extent(pos-split,fork.own,fork):0
  const center=inset?-fork.side*inset/2:-widen(pos)/2
  const x=side?(open(pos)?-11.8:-6.9):center,y=side?3.6:6.9
  if(side)block(pos,x,1.85,.16,3.7,.16,0x94a1b5)
  else{
   for(const s of [-1,1])if(!atEntry||s>0)block(pos,s*(5.2-(s===fork?.side?inset:0)),4,.18,8,.24,0x94a1b5)
   for(const h of [6.1,7.6])block(pos,center,h,10.7+widen(pos)-inset,.15,.32,0x8497ae)
  }
  const t=tex(1024,256,c=>{
   if(j.endsWith("PA 入口")&&hasParkingLane(roadCode,j.slice(0,-3)))return parkingSign(c,j,e,badge==="300 m")
   if(exitNumber&&!j.includes('・'))return exitSign(c,j,e,exitNumber,badge.endsWith(' m')?badge:'')
   c.fillStyle=town?'#164a95':'#006846';c.fillRect(0,0,1024,256)
   c.strokeStyle=c.fillStyle='white';c.lineWidth=6;c.strokeRect(7,7,1010,242)
   if(town){
    c.textAlign='center';c.font='bold 110px sans-serif';c.fillText(j,512,132,965)
    c.font='bold 62px sans-serif';c.fillText(e,512,215,950);return
   }
   c.save();c.translate(82,88);c.rotate(arrow==='↖'?-.74:arrow==='↗'?.74:0)
   c.beginPath();c.moveTo(0,-58);c.lineTo(46,-10);c.lineTo(14,-10);c.lineTo(14,54)
   c.lineTo(-14,54);c.lineTo(-14,-10);c.lineTo(-46,-10);c.closePath();c.fill();c.restore()
   c.font='bold 75px sans-serif';c.fillText(j,160,93,610)
   c.font='bold 40px sans-serif';c.fillText(e,164,146,600)
   c.fillStyle='#e9ffad';c.font='bold 48px sans-serif';c.fillText(hint,30,222,960)
   c.fillStyle='#f7fff9';c.fillRect(788,30,205,110)
   c.fillStyle='#005c41';c.textAlign='center';c.font='bold 64px sans-serif';c.fillText(badge,891,107,183)
  })
  t.userData.sign=true
  const sign=add(new T.PlaneGeometry(side?5.4:9.4-inset,side?1.55:2.45-inset*.18),flat(0xffffff,t),track)
  align(sign,pos-.3,x,y,!side)
  rememberSign(sign)
 }
 yield
 let mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),parts.length);parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});mesh.castShadow=true;track.add(mesh)
 if(lamps.length)track.add(lampLights.build(lamps))
 return L
}
function* landscape(offset,west,bridge,events,net,towers,reverse=false,fork=null,hakoAccess=null){
 long=west
 landmarkGrid=net?'network':west?'west':'local'

 const local=d=>d-offset, nearby=(d,r=1300)=>d>offset-r&&d<offset+L+r
 const groups=new Map()
 // Batch repeated scenery by material to keep long stretches cheap.
 function model(geometry,material){
   const m=new T.Object3D()
   if(!groups.has(material))groups.set(material,{geometry,items:[]})
   groups.get(material).items.push(m)
   return m
 }
 function mountain(d,x,height,r,mat){
   let m=model(mat===pine?hills:ridge,mat);m.position.copy(at(local(d),x,height/2-20));m.scale.set(r,height,r);return m
 }
 function beam(a,b,width,mat){
   let m=model(cube,mat);m.scale.set(width,width,a.distanceTo(b));m.position.lerpVectors(a,b,.5);m.lookAt(b)
 }
 function bar(d,x,y,w,h,z,mat){let m=model(cube,mat);m.scale.set(w,h,z);align(m,local(d),x,y);return m}
 function panel(d,x,y,w,h,draw){
   const t=tex(1024,256,draw);t.userData.sign=true
   const m=add(new T.PlaneGeometry(w,h),flat(0xffffff,t),track)
   m.material.alphaTest=.3
   align(m,local(d),x,y)
 }
 const random=n=>.5+.5*sin(n*47.682+sin(n*1.31)*509)
 function apartment(x,base,z,w,h,l){
   if(net&&sites.some(([,,a,b])=>Math.abs(x-a)<w/2+32&&Math.abs(z-b)<l/2+26))return
   const b=model(cube,urban);b.position.set(x,base+h/2,z);b.scale.set(w,h,l)
   if(h>36){
     const trim=model(cube,urban)
     trim.position.set(x,base+h,z);trim.scale.set(w+.48,.58,l+.48)
     const plant=model(cube,urban)
     plant.position.set(x,base+h+1.1,z);plant.scale.set(w*.42,1.7,l*.46)
   }
 }
 if(hakoAccess&&nearby(hakoAccess.src.start,300)){
  const gate=hakoAccess.src.start
  for(const ahead of [200,35]){
   const m=gate-ahead
   bar(m,-5.35,3.6,.22,7.2,.22,lining)
   bar(m,-3.6,7.12,4,.2,.21,lining)
   panel(m-.2,-3.6,6.3,6.4,1.55,c=>{
    c.fillStyle='#00613d';c.fillRect(0,0,1024,256)
    c.fillStyle='white';c.font='bold 88px sans-serif';c.textAlign='center'
    c.fillText('↖ 箱崎ロータリー  '+ahead+'m',512,105,970)
    c.font='bold 60px sans-serif';c.fillText('Hakozaki → '+hakoAccess.target[1],512,207,960)
   })
  }
  for(let m=gate-105;m<gate;m+=6)bar(m,-2.66,.035,.18,.025,3.8,ivory)
 }
 if(rotaryPlate||net?.code==='6M'&&nearby(reverse?(net.path.length-1)*25-1050:1050,350)||net?.code==='9'&&nearby(0,350)){
  yield* lowerDeck({model,cube,practice:!!rotaryPlate,plate:rotaryPlate,access:net?.access,
   paint:{pavement:roadMat,white:lanePaint,grey:lining,blue:navy,amber:ivory,dark:slate}})
 }
 const entry601=rotaryEntry(net)
 if(entry601){
  // Follow the exact cross-section used for the merging vehicle.
  for(let u=1;u<160;u+=2){
   if(u>1&&u%32===1)yield
   const {edge,width,height}=crossSection(u,false)
   const d=entry601-u
   bar(d,edge-width/2,height-.42,width+.12,.8,2.65,roadMat)
   bar(d,edge-width,height+.44,.25,.92,2.65,lining)
   if(u>68)bar(d,edge,height+.44,.25,.92,2.65,lining)
   if(u>50||u%8<4)bar(d,edge-.28,height+.022,.13,.03,2.4,lanePaint)
   if(u>20)bar(d,edge-width+.28,height+.022,.13,.03,2.4,lanePaint)
  }
 }
 if(net?.access){
  const {enter,leave,signs}=net.access
  for(let m=0;m<L;m+=2){
   if(m>=enter&&m<leave-2)continue
   if(m&&m%64===0)yield
   const d=Math.min(m+1,L)
   bar(d,0,-.41,carriageway.access.width,.8,2.45,roadMat)
   for(const side of [-1,1]){
    bar(d,side*carriageway.access.line,.026,.14,.03,2.4,lanePaint)
    bar(d,side*5.16,.45,.35,.96,2.4,lining)
   }
   if(m%8<4)bar(d,0,.025,.13,.03,2.25,white)
  }
  for(const [m,j,e] of signs){
   yield
   const d=m-12
   rotaryPlate(d,0,5.6,7.8,1.65,c=>{
    c.fillStyle=j==='箱崎PA'?'#174cb1':'#00613d';c.fillRect(0,0,512,192)
    c.textAlign='center';c.fillStyle='white';c.font='bold 50px sans-serif';c.fillText(j,256,84,480)
    c.font='bold 32px sans-serif';c.fillText(e,256,148,480)
   },true)
   bar(d,0,6.53,10.6,.3,.32,lining)
   bar(d,5,3.25,.26,6.5,.26,lining)
  }
 }
 yield
 const overWater=net&&net.code!=='E1'?waterways({track,events,offset,length:L,at,bar,beam,reverse}):()=>false
 if(net?.code==='C1')yield* park({ramps:rampList,offset,length:L,total:(net.path.length-1)*25,reverse,model,bar,beam,at,random,splitActive:!!alternatePoint})
 const isMountain=west&&(!net||net.code==='E1')
 yield
 if(!isMountain)yield* tunnelStages({ranges,offset,length:L,bar,panel,layout,fork,ramps:rampList,extra:m=>widen(m-offset)})
 yield
 roadside({offset,length:L,at,bar,beam,panel,net,reverse,events,random,ramps:rampList,localRainbow:west?0:bridge})
 const isE1=net?.code==='E1'
 yield
 const tokai=west&&(isE1||!net)?tomeiScenery({net,reverse,offset,length:L,events,at,bar,beam,panel,random}):null
 yield
 if(net&&!isE1){
   const grid=new Map()
   const key=cell
   for(let d=0;d<=L;d+=10){
    if(d%500===0)yield
    const p=at(d),other=at(d,0,0,true)
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const k=key(p.x+i*100,p.z+j*100)
     if(!grid.has(k))grid.set(k,[])
     grid.get(k).push(p,other)
    }
   }
   let count=0
   for(const [tile,samples] of grid)for(const [x,z,w,l,h] of towers.get(tile)||[]){
    if(Math.abs(x-3410)<240&&Math.abs(z+215)<165)continue
    if(samples.some(p=>Math.abs(p.x-x)<w/2+14&&Math.abs(p.z-z)<l/2+14))continue
    apartment(x,-14,z,w,h,l);count++
   }
   if(net.group&&count<60)for(let d=0;d<L;d+=65)for(let side of [-1,1]){
    if(overWater(offset+d))continue
    const p=at(d,side*(42+random(d)*39))
    if(grid.get(key(p.x,p.z))?.some(v=>v.distanceTo(p)<31))continue
    if(net.code==='CA'||net.code==='B')continue
    if(net.group&&p.y>12){mountain(offset+d,side*100,55+random(d)*35,65,green);continue}
    apartment(p.x,p.y-15,p.z,23,22+random(d+side)*45,24)
   }
 }
 if(tokai){
   const ref=d=>isE1&&reverse?(net.path.length-1)*25-d:d
   const orientation=isE1&&reverse?-1:1
   // Keep terrain clear of the carriageway even on winding mountain roads.
   let center=[]
   for(let d=0;d<L+30;d+=30)center.push(at(d),at(d,0,0,true))
   function clear(p,r){return center.every(c=>(p.x-c.x)**2+(p.z-c.z)**2>(r+12)**2)}
   for(let d=Math.ceil(offset/95)*95;d<offset+L;d+=95){
     let j=ref(d),city=j<30000||Math.abs(j-345000)<33000||Math.abs(j-512000)<33000||j>1144000
     let sea=tokai.river(d)||Math.abs(j-1055250)<920||Math.abs(j-251000)<650
     if(sea)continue
     for(let s of [-1,1]){
       if(city){
         for(let k=0;k<3;k++){
           let h=22+random(d+k*s)*72,x=s*(45+random(d*s+k)*95)
           if(clear(at(local(d+k*28),x),20))bar(d+k*28,x,h/2-15,25,h,25,urban).rotation.y=0
         }
       }else if(!(j>81200&&j<88000&&s*orientation>0||j>130000&&j<146000&&s*orientation<0)){
         for(let [x,h,r,mat] of [[360,135+95*sin(d*.032),245,rock],[129,55+30*sin(d*.022),90,green]]){
           if(clear(at(local(d),s*x),r))mountain(d,s*x,h,r,mat)
         }
         for(let j=0;j<10;j++){
             let z=d+9*j,x=s*((s>0?35:24)+random(d+j)*16),h=21+random(d-j)*10
             mountain(z,x,h,6,pine);mountain(z,x,h-4,10,pine)
           }
       }
     }
   }
   const fujiD=tokai.station(84000)
   if(nearby(fujiD)){
     fuji(at(local(fujiD),orientation*440,-14))
     for(let d=fujiD-1100;d<fujiD+1000;d+=85)if(nearby(d,300)&&clear(at(local(d),150*orientation),99))mountain(d,150*orientation,34+sin(d)*6,99,green)
   }
   // A ship passing the Yui coast, plus fishing boats at Lake Hamana.
   for(let [mark,side] of [[135970,-142],[136410,-235],[250930,120],[251140,-105],[1055450,170]]){
     const d=tokai.station(mark),x=side*orientation
     if(!nearby(d))continue
     bar(d,x,-11,26,7,91,maroon);bar(d,x,-6,25,4,86,navy)
     bar(d+26,x,1,18,12,15,railWhite);bar(d+26,x,4,19,2,16,navy)
     for(let j=0;j<4;j++)bar(d-30+j*12,x,-1,20,7,11,j%2?maroon:slate)
     bar(d+26,x,12,1,13,1,railWhite)
   }
   // Kyoto skyline, tapering white observation tower with red antenna.
   if(nearby(westDistance(485000))){
     const p=at(local(westDistance(485000)),-115)
     function tier(y,r,R,h,mat){
       let o=add(new T.CylinderGeometry(r,R,h,20),mat,track)
       o.position.copy(p);o.position.y+=y
     }
     bar(westDistance(485000),-115,8,51,40,44,urban)
     tier(58,3,12,60,railWhite);tier(90,10,4,6,railWhite)
     tier(96,10,10,6,navy);tier(101,7,10,4,railWhite)
     for(let j=0;j<5;j++)tier(106+j*5,1,1,5,j%2?railWhite:red)
   }
   for(const [start,end] of ranges){
     if(start>offset+L||end<offset)continue
     // Swept vault with continuous seams, amber lights and a dark portal.
     const from=Math.max(start,offset),to=Math.min(end,offset+L),vertices=[],colors=[],uvs=[]
     const ring=(d,rx,ry)=>Array.from({length:21},(_,i)=>{
       let a=PI*i/20
       return at(local(d),rx*cos(a),3.4+ry*sin(a))
     })
     function band(a,b,shade,v=0,V=1){
       for(let j=0;j<a.length-1;j++){
         const c=new T.Color(shade).multiplyScalar(1-.4*Math.sin(j*.16))
         for(let v of [a[j],a[j+1],b[j],b[j],a[j+1],b[j+1]]){vertices.push(...v.toArray());colors.push(c.r,c.g,c.b)}
         const u=j/10,U=(j+1)/10
         uvs.push(u,v,U,v,u,V,u,V,U,v,U,V)
       }
     }
     for(let d=from;d<to;d+=8){
       let endD=Math.min(to,d+8),span=endD-d,mid=(endD+d)/2
       band(ring(d,5.45,5.8),ring(endD,5.45,5.8),0x6d6e72,d/8,endD/8)
       for(let s of [-1,1]){
         bar(mid,s*5.58,1.65,.32,3.6,span+.1,wallLining)
         bar(mid,s*5.36,2.15,.08,.24,span+.1,maroon)
         bar(mid,s*4.25,6.83,.2,.13,span*.55,amber)
         bar(mid,s*5.35,1.25,.19,.16,.33,white)
       }
     }
     for(let d of [start,end])if(d>=from&&d<=to){
       band(ring(d,5.45,5.8),ring(d,5.72,6.44),0xa2a8b0)
       const step=d===start?1:-1
       const arch=ring(d,5.72,6.44)
       const deck=layout(d),delta=deck.other-deck.own
       const high=12+Math.max(0,delta)
       band(arch,arch.map((_,i)=>at(local(d),5.72*cos(PI*i/20),high)),0x939c98)
       // Close the hillside around both mouths, leaving the actual
       // opposing bore clear even where the carriageways split vertically.
       const wall=(a,b,lo,hi)=>{
        if(b>a)bar(d+step*3.8,(a+b)/2,(lo+hi)/2,b-a,hi-lo,8,slate)
       }
       const foot=Math.min(-15,surface-at(local(d)).y-3)
       wall(-15,-5.72,foot,high)
       wall(5.72,deck.x-5.48,foot,high)
       wall(deck.x+5.48,deck.x+14,foot,high)
       wall(deck.x-5.48,deck.x+5.48,delta+8.3,high)
       wall(deck.x-5.48,deck.x+5.48,foot,delta-.4)
       wall(-5.72,5.72,foot,-.6)
       if(foot< -15||at(local(d)).y>surface+1.8){
        for(const [x,sign] of [[-14,-1],[deck.x+13,1]]){
         const edge=(w,y)=>at(local(d+step*1.5),x+sign*w,y,false,true)
         band([edge(0,foot),edge(16,foot),edge(41,foot)],
              [edge(0,high),edge(16,high*.68),edge(41,foot)],0x425636)
         mountain(d+step*22,x+sign*29,93,27,green)
        }
       }
       for(let s of [-1,1]){
         bar(d,s*5.51,1.3,.44,4.5,2,railWhite)
         const outer=s<0?-21:33
         if(clear(at(local(d),outer+s*8),14))bar(d+4*step,outer+s*8,1,27,20,8,slate)
         const side=s<0?-60:73
         if(clear(at(local(d+16*step),side),37))mountain(d+16*step,side,68,37,green)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
     add(g,vault,track)
   }
   if(westDistance(1155800)-offset<L&&westDistance(1155800)>offset){
     let end=offset+L
     bar(end+25,0,17,138,46,24,urban)
     for(let j=-15;j<=15;j++)bar(end+12.5,j*4.4,17,.45,45,.65,railWhite)
     for(let j=0;j<9;j++)bar(end+12,0,j*4.6,138,.3,.5,slate)
     bar(end+10,0,7,74,1,8,railWhite);bar(end+11,0,11,26,6,1,navy)
     panel(end+10.2,0,11,24,6,c=>{
       c.fillStyle='white';c.font='bold 118px sans-serif';c.textAlign='center';c.fillText('博多駅 HAKATA',512,166,940)
     })
     for(let j=0;j<16;j++)for(let k=0;k<2;k++)bar(end-2+k*.6,j*.6-4.5,.042,.6,.02,.6,(k+j)%2?white:navy)
   }
 }
 if(west&&bridge&&nearby(bridge,600)){
   for(let z of [-230,230]){
     for(let s of [-1,1])bar(bridge+z,s*7,30,3,99,4,railWhite)
     for(let y of [16,66,76])bar(bridge+z,0,y,15,3,4,railWhite)
     for(let s of [-1,1])beam(at(local(bridge+z),-6*s,18),at(local(bridge+z),6*s,64),.7,railWhite)
   }
   for(let s of [-1,1])for(let j=-460;j<460;j+=20){
     const point=z=>at(local(bridge+z),s*6.4,12+65*Math.pow(Math.min(Math.abs(z),460-Math.abs(z))/230,2))
     beam(point(j),point(j+20),.63,railWhite);beam(point(j),at(local(bridge+j),s*6.4),.13,railWhite)
   }
 }
 for(let [d,jp] of events)if(d>offset&&d<offset+L&&/JCT/.test(jp)){

   bar(d+9,-7.8,1,5,1.25,.25,white)
   for(let j=-2;j<=2;j++)bar(d+8.8,-7.8+j,1,.49,1.22,.15,red).rotateZ(-.4)
   if(west){
     bar(d+9,-7.8,2.4,4,1.12,.2,maroon)
     panel(d+8.84,-7.8,2.4,3.96,.99,c=>{
       c.fillStyle='white';c.textAlign='center';c.font='bold 132px sans-serif';c.fillText('通行止',512,138);c.font='bold 80px Arial';c.fillText('ROAD CLOSED',512,230)
     })
   }
 }
 for(const [mat,{geometry,items}] of groups){
  yield
  if(geometry.userData.far){
   for(const set of foliageTiles(items,geometry,geometry.userData.far,mat)){
    if(set){track.add(set);foliage.push(set)}
    yield
   }
   continue
  }
   const m=new T.InstancedMesh(geometry,mat,items.length)
   for(let i=0;i<items.length;i++){
    if(i&&i%512===0)yield
    items[i].updateMatrix();m.setMatrixAt(i,items[i].matrix)
   }
   track.add(m)
 }
}
function fuji(center){
 const vertices=[],colors=[],rings=[]
 for(let k=0;k<=24;k++){
   let t=k/24,r=15+282*(1-t)**1.55
   const ring=[]
   for(let j=0;j<=96;j++){
     let a=2*PI*j/96,ridge=sin(16*a+.7*t)+.48*cos(33*a)+.35*sin(47*a),radius=r*(1+.045*ridge)
     let h=202*t+3*ridge
     let color=new T.Color(0x354062).lerp(new T.Color(0x787890),t)
     if(t>.72+.052*ridge+.042*sin(7*a))color.set(0xe4ecff)
     color.multiplyScalar(.82+.115*ridge)
     ring.push([[radius*cos(a),h,radius*sin(a)],color.toArray()])
   }
   rings.push(ring)
 }
 for(let k=1;k<rings.length;k++)for(let j=0;j<96;j++){
   let a=rings[k-1],b=rings[k]
   for(let [v,c] of [a[j],b[j],a[j+1],a[j+1],b[j],b[j+1]]){vertices.push(...v);colors.push(...c)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 add(g,volcano,track).position.copy(center)
}

}
