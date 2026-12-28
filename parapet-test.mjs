import assert from 'node:assert/strict'
import {parapetBatch} from './parapet.js'

// Count directed edges as well as triangles. An open cap or a reversed
// face leaves a boundary even when the material renders both sides.
for(const rails of [false,true]){
 const {run,vertices,colors,uv}=parapetBatch()
 const point=(m,x,h)=>({x:x+.002*m*m,y:h+.02*m,z:m})
 for(const [start,end] of [[0,13],[23,29.5]])run(start,end,point,.86,-.43,rails)
 assert.equal(vertices.length,colors.length)
 assert.equal(uv.length*3,vertices.length*2)
 const edges=new Map()
 for(let i=0;i<vertices.length;i+=9){
  const face=[0,3,6].map(j=>vertices.slice(i+j,i+j+3))
  assert(face.every(([,,m])=>m>=23)||face.every(([, ,m])=>m<=13))
  for(let k=0;k<3;k++){
   const key=face[k]+'|'+face[(k+1)%3]
   assert(!edges.has(key))
   edges.set(key,true)
  }
 }
 assert(edges.size>0)
 for(const key of edges.keys())assert(edges.has(key.split('|').reverse().join('|')),key)
}
console.log('Closed parapet and rail ends at ramp openings passed')
