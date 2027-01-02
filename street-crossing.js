import * as T from 'three'
import {closedArms} from './street-profile.js'
import {add,flat,tex} from './kit.js'
import {carriageway} from './cross-section.js'

const mid=carriageway.spacing/2
let closure
function signMaterial(){
 if(!closure)closure=flat(0xffffff,tex(512,160,c=>{
  c.fillStyle='#f9faf5';c.fillRect(0,0,512,160)
  c.strokeStyle='#c93528';c.lineWidth=12;c.strokeRect(6,6,500,148)
  c.fillStyle='#bd271c';c.textAlign='center';c.font='bold 94px sans-serif'
  c.fillText('通行止',256,114)
 }))
 return closure
}

// Keep the driven spline as the turning trajectory. Pavement and side
// streets follow the surveyed headings rather than bending with the car.
export function crossings(plan){
 const {street,at,block,o,piece,track,fork,split}=plan
 const center=m=>at(m,mid,0,false,true)
 for(const {d,arms,name} of street.crossings){
  const p=center(d),extra=plan.widen(d)
  function box(dir,m,x,y,w,h,l,color){
   o.position.copy(p).addScaledVector(dir,m)
   o.position.x-=dir.z*x;o.position.z+=dir.x*x;o.position.y+=y
   o.lookAt(o.position.clone().add(dir))
   o.scale.set(w,h,l);piece(color)
  }
  const forward=center(d+8).sub(p).setY(0).normalize()
  box(forward,0,0,-.17,28+2*extra,.32,32,0x494e52)
  for(const dir of closedArms(center,d,arms,fork,split)){
   const end=p.clone().addScaledVector(dir,24)
   street.ends.push(end)
   box(dir,19,0,-.13,11,.24,24,0x494e52)
   for(const side of [-1,1]){
    box(dir,21,side*6.5,.06,2,.16,19,0xa4a19b)
    box(dir,21,side*4.8,.012,.13,.025,18,0xeeeeea)
    box(dir,24,side*1.65,1.05,.13,2.1,.15,0x697681)
   }
   for(let i=0;i<14;i++)box(dir,24,(i-6.5)*.75,.74,.75,.7,.28,i%2?0xfff6ee:0xe53c26)
   const sign=add(new T.PlaneGeometry(4,1.25),signMaterial(),track)
   sign.position.copy(end);sign.position.y+=1.93
   sign.lookAt(p.clone().setY(sign.position.y))
  }
  const label=name&&crossingMaterial(name)
  // Zebra stripes, stop lines and signals on the left of each approach.
  for(const s of [-1,1]){
   const half=10+Math.round(plan.widen(d+s*13))
   for(let i=-half;i<=half;i++)block(d+s*13,mid+i,.035,.49,.035,3.5,0xf0efe6,0,false,true)
   block(d+s*16,s<0?-extra/2:2*mid+extra/2,.035,9+extra,.035,.4,0xf0efe6,0,false,true)
   const pos=d-s*(street.nearBridge(d-s*16,3)?22:16)
   const x=(s<0?-6:2*mid+6)+s*plan.widen(pos)
   block(pos,x,2.85,.16,5.7,.16,0x515c63,0,false,true)
   block(pos,x-s*2.3,5.55,4.75,.12,.13,0x515c63,0,false,true)
   block(pos,x-s*4,5.15,1.55,.63,.36,0x253335,0,false,true)
   if(label){
    const board=add(new T.PlaneGeometry(3.8,.96),label,track)
    board.position.copy(at(pos,x-s*2.5,6.11,false,true))
    board.lookAt(at(pos+s*8,x-s*2.5,6.11,false,true))
   }
   for(let i=-1;i<=1;i++)block(pos+s*.2,x-s*4+i*.47,5.15,.32,.32,.09,i===-1?0x23ff9f:0x363d3a,0,false,true)
  }
 }
}

// Both signal arms share a texture. discardTrack releases it with the road.
function crossingMaterial({ja,en}){
 const map=tex(512,128,c=>{
  c.fillStyle='#f9faf6';c.fillRect(0,0,512,128)
  c.strokeStyle=c.fillStyle='#123c72'
  c.lineWidth=6;c.strokeRect(4,4,504,120)
  c.textAlign='center';c.font='bold 68px sans-serif'
  c.fillText(ja,256,en?73:89,476)
  if(en){c.font='bold 32px sans-serif';c.fillText(en,256,111,476)}
 })
 map.userData.sign=true
 const material=flat(0xffffff,map)
 material.side=T.FrontSide
 return material
}
