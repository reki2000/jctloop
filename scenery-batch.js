import * as T from 'three'

// Foliage is split into tiles, so tiles behind the camera are culled and
// distant ones use a simpler crown. Tiles share instances between levels.
const tile=160,switches=[45,230]
export function* foliageTiles(items,near,far,material){
 const tiles=new Map(),color=new T.Color()
 for(const o of items){
  const key=Math.floor(o.position.x/tile)+','+Math.floor(o.position.z/tile)
  if(!tiles.has(key))tiles.set(key,[])
  tiles.get(key).push(o)
 }
 for(const list of tiles.values()){
  yield
  const levels=[near,...far].map(g=>new T.InstancedMesh(g,material,list.length)),[full,...simple]=levels
  list.forEach((o,i)=>{o.updateMatrix();full.setMatrixAt(i,o.matrix);full.setColorAt(i,color.set(o.userData.tint))})
  full.castShadow=true
  full.computeBoundingSphere()
  for(const s of simple){s.instanceMatrix=full.instanceMatrix;s.instanceColor=full.instanceColor;s.boundingSphere=full.boundingSphere}
  const lod=new T.Group();lod.add(...levels)
  lod.userData.lod=eye=>{
   const d=full.boundingSphere.distanceToPoint(eye),level=switches.filter(s=>d>s).length
   levels.forEach((m,i)=>m.visible=i===level)
  }
  yield lod
 }
}

// Bake the static meshes directly under a group into one mesh per material.
export function fuse(group){
 const batches=new Map()
 for(const mesh of group.children.slice()){
  if(!mesh.isMesh||mesh.name)continue
  if(!batches.has(mesh.material))batches.set(mesh.material,[])
  batches.get(mesh.material).push(mesh)
 }
 for(const [material,meshes] of batches){
  if(meshes.length<2)continue
  const parts=meshes.map(m=>{
   m.updateMatrix()
   return (m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix)
  })
  const g=new T.BufferGeometry()
  for(const [name,size] of [['position',3],['normal',3],['uv',2]]){
   if(name==='uv'&&!material.map)continue
   const data=new Float32Array(parts.reduce((n,p)=>n+p.attributes.position.count*size,0))
   let at=0
   for(const p of parts){data.set(p.attributes[name].array,at);at+=p.attributes[name].array.length}
   g.setAttribute(name,new T.BufferAttribute(data,size))
  }
  group.remove(...meshes)
  group.add(new T.Mesh(g,material))
 }
 return group
}
