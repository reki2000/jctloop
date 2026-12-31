import {riverZ} from "./korakuen.js"
import * as T from 'three'
import {add,flat,tex,geometry,cube} from './kit.js'
import {carriageway} from './cross-section.js'
import {extent} from './fork-width.js'
import {roadMat,wall,lanePaint,parapetMat,fittings} from './surfaces.js'
import {parapetBatch} from './parapet.js'
const V=T.Vector3,edgeLine=carriageway.line

// Tools shared by the builders of one window: small blocks collected into
// one instanced mesh, signs, ribbons along the road and concrete walls.
export function trackParts(plan){
 const {track,origin,L,at,align,fork,split,gap,edge,added}=plan
 const parts=[],lamps=[],signFaces=[]
 const o=new T.Object3D()
 function block(d,x,y,w,h,z,color,angle=0,upright=false,physical=false){
  align(o,d,x,y,physical||Math.abs(x)<4&&w>9)
  if(upright)o.lookAt(at(d-2,x,y).setY(o.position.y))
  o.scale.set(w,h,z);o.rotateZ(angle);o.updateMatrix();parts.push([o.matrix.clone(),color])}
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
 function sign(texture,w,h){
  texture.userData.sign=true
  return add(new T.PlaneGeometry(w,h),flat(0xffffff,texture),track)
 }
 // A block posed by the caller through 'o'.
 function piece(color){o.updateMatrix();parts.push([o.matrix.clone(),color])}
 function* strip(x,y,X,Y,mat,period=1,dashed=false,opp=false,visible=null){
 let p=[],u=[]
 for(let d=-48;d<L+64;d+=4){
 if((d+48)%1200===0)yield
 if(plan.street?.turn(d+2)<0)continue
 if(plan.street?.turn(d+2)<22&&mat===lanePaint)continue
 if(visible&&!visible(d+2))continue
 if(plan.roadCode==="HAKU"&&Math.abs(X)===36){
  const q=at(d+2,x,y,opp)
  if(Math.abs(q.z-riverZ(q.x))<17)continue
 }
 if(plan.street?.atCrossing(d+2)&&mat!==roadMat)continue
 if(!opp&&fork&&d>=split-4&&d<split+228){
  if(dashed&&extent(d-split,fork.own,fork)<4.5)continue
  if(x*X>0&&gap(d,Math.sign(x)))continue
 }
 if(!plan.street&&!opp&&x<=-edgeLine&&X<0&&plan.open(d+2)){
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
 let g=geometry(p,u);g.computeVertexNormals();const ribbon=add(g,mat,track);ribbon.receiveShadow=!!plan.street||mat===roadMat||mat===lanePaint;ribbon.castShadow=mat===roadMat||mat===wall}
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
 // Convert independent triangles in slices, keeping one final draw call.
 function* finishWalls(){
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
 }
 function finishBlocks(){
  if(!plan.street)return batch(parts)
  const tiles=new Map()
  for(const item of parts){
   const e=item[0].elements
   const key=Math.floor(e[12]/240)+','+Math.floor(e[14]/240)
   if(!tiles.has(key))tiles.set(key,[])
   tiles.get(key).push(item)
  }
  for(const items of tiles.values())batch(items)
 }
 function batch(parts){
  const mesh=new T.InstancedMesh(cube,fittings,parts.length)
  parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  if(plan.street){
   mesh.computeBoundingSphere()
   mesh.userData.lod=eye=>{mesh.visible=mesh.boundingSphere.distanceToPoint(eye)<800}
   plan.foliage.push(mesh)
  }
  mesh.castShadow=true
  track.add(mesh)
 }
 return {o,parts,lamps,signFaces,block,piece,plate,sign,rememberSign,strip,walls,finishWalls,finishBlocks}
}
