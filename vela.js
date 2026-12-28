import * as T from 'three'
import {finish} from './auto-finish.js'
import {coach} from './coach.js'
import {fuse} from './scenery-batch.js'
import {spokeGeometry,blurDisc} from './wheels.js'
import {add,box,flat,tex,glow,metal,black,red,white} from './kit.js'
const {PI}=Math

// The first player car, with lamps the game can dim.
export const brakeLight=flat(0x77101e),lightBloom=[]
export function vela(){
 const spinners=[]
 const group=new T.Group()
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
 group.userData.hubs=spinners
 return fuse(group)
}
