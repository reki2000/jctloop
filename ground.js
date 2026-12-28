import * as T from 'three'
import {add,flat} from './kit.js'
import {surface} from './tunnel-depth.js'
import {scene} from './stage.js'
import {natural,wild} from './grain.js'

// Cut the ground plane along the active road only. A continuous plane
// would otherwise pass right through the camera on the descent.
const ground=add(new T.PlaneGeometry(10000,10000),natural(new T.MeshLambertMaterial({alphaTest:.5}),'land'),scene)
ground.rotation.x=-Math.PI/2;ground.position.y=surface
const soil=add(ground.geometry,flat(0x182331),scene)
soil.rotation.x=-Math.PI/2;soil.position.y=surface-42
const mask=document.createElement('canvas')
mask.width=mask.height=1024
ground.material.alphaMap=new T.CanvasTexture(mask)

export function cutGround({at,L,base,fork,roadCode=''}){
 wild.value=/^(E|C[34]|CA)/.test(roadCode)?.75:.15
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
