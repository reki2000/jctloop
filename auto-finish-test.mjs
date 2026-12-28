import assert from 'node:assert/strict'
import {vehicle,playerVehicle,dimensions} from './fleet.js'
import {tesla} from './tesla.js'

function checkFinish(group){
 for(const name of ['paint','glass']){
  const part=group.children.find(m=>m.material?.name===name)
  assert(part?.material.isMeshPhysicalMaterial,name)
  assert(part.material.clearcoat>0)
  const {position,normal}=part.geometry.attributes
  assert(position.count>0 && normal.count===position.count)
  assert(position.array.every(Number.isFinite))
 }
}
checkFinish(tesla())
for(let i=0;i<dimensions.length;i++){
 const a=vehicle(i),b=vehicle(i)
 checkFinish(a)
 assert.notEqual(a,b)
 const truck=i===2||i===4
 assert.equal(a.children.length,truck?5:4)
 a.children.forEach((m,j)=>{
  assert.equal(m.geometry,b.children[j].geometry)
  assert.equal(m.material,b.children[j].material)
  const {position,normal,color}=m.geometry.attributes
  assert.equal(normal.count,position.count)
  assert(normal.array.every(Number.isFinite))
  // The printed cargo body takes its colours from the livery sheet.
  if(m.name==='cargo')assert.equal(m.geometry.attributes.uv.count,position.count)
  else assert.equal(color.count,position.count)
 })
}
// Curved bodies stay inside the envelope used for traffic and contact checks.
for(const [i,[w,l]] of dimensions.entries()){
 const low=[1/0,1/0],high=[-1/0,-1/0]
 for(const m of vehicle(i).children){
  if(m.material.name!=='paint')continue
  const p=m.geometry.attributes.position
  for(let j=0;j<p.count;j++)[p.getX(j),p.getZ(j)].forEach((v,k)=>{low[k]=Math.min(low[k],v);high[k]=Math.max(high[k],v)})
 }
 assert(high[1]-low[1]<l+.16&&high[1]-low[1]>l*.2,'length '+i)
 assert(high[0]-low[0]<w+.5,'width '+i)
}
// Trucks of one size can carry different hauliers.
assert.notEqual(vehicle(4,0).children[4].geometry,vehicle(4,1).children[4].geometry)
const suv=playerVehicle(6,0x9fb4c8)
checkFinish(suv)
assert.equal(suv.userData.hubs.length,4)
assert(suv.children.some(m=>m.name==='brake'))
console.log('Vehicle finish, normals and shared traffic batches passed')
