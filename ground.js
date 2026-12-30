import {urban} from './street-profile.js'
import * as T from 'three'
import {add,flat} from './kit.js'
import {surface} from './tunnel-depth.js'
import {scene} from './stage.js'
import {natural,wild} from './grain.js'
import {cutStone} from './surfaces.js'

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
 let x0=1023,x1=0,y0=1023,y1=0
 const cut=p=>{
  if(p.y>surface+4||urban(roadCode)&&p.y>=surface)return
  const u=512+(p.x-mid.x)*.1024,v=512+(p.z-mid.z)*.1024
  g.fillRect(u-3.5,v-3.5,7,7)
  x0=Math.min(x0,u-6);x1=Math.max(x1,u+6);y0=Math.min(y0,v-6);y1=Math.max(y1,v+6)
 }
 for(let m=0;m<L+12;m+=12){
  cut(at(m));cut(at(m,0,0,true))
 }
 if(fork&&!urban(roadCode)&&at(fork.at-base).y<surface+4)for(const [x,z] of fork.path)cut({x,z,y:surface})
 ground.material.alphaMap.needsUpdate=true
 x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0))
 lineHole(x1>x0?g.getImageData(x0,y0,Math.min(1024-x0,Math.ceil(x1-x0)),Math.min(1024-y0,Math.ceil(y1-y0))):null,x0,y0,mid)
}

// Retaining wall around the hole. Without it one looks out below the ground
// wherever a junction keeps the sides of the cut open. The outline follows
// the same half-way level as the alpha test.
const curtain=add(new T.BufferGeometry(),cutStone,scene);curtain.frustumCulled=false
function lineHole(image,x0,y0,mid){
 const points=[]
 if(image){
  const {data,width:w,height:h}=image,level=(i,j)=>data[(j*w+i)*4+1]-127.5
  for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
   const corner=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],v=corner.map(c=>level(...c)),ends=[]
   for(let k=0;k<4;k++){
    const a=v[k],b=v[(k+1)%4]
    if(a>0===b>0)continue
    const t=a/(a-b),[p,q]=corner[k],[r,s]=corner[(k+1)%4]
    ends.push([mid.x+(x0+p+(r-p)*t+.5-512)/.1024,mid.z+(y0+q+(s-q)*t+.5-512)/.1024])
   }
   for(let k=0;k+1<ends.length;k+=2){
    const [[a,b],[c,d]]=[ends[k],ends[k+1]],top=surface+.1,low=surface-42
    points.push(a,low,b,c,low,d,c,top,d,a,low,b,c,top,d,a,top,b)
   }
  }
 }
 curtain.geometry.dispose()
 curtain.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3))
 curtain.geometry.computeVertexNormals();curtain.visible=points.length>0
}
