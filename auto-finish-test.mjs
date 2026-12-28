import assert from 'node:assert/strict'
import {vehicle,dimensions} from './fleet.js'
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
 assert.equal(a.children.length,4)
 a.children.forEach((m,j)=>{
  assert.equal(m.geometry,b.children[j].geometry)
  assert.equal(m.material,b.children[j].material)
  assert.equal(m.geometry.attributes.color.count,m.geometry.attributes.position.count)
 })
}
console.log('Vehicle finish, normals and shared traffic batches passed')
