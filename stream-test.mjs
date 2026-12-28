import assert from 'node:assert/strict'
import {stream,rollover} from './stream.js'
let tick=0
const released=[],steps=[]
function* build(track){
 for(let i=0;i<10;i++){steps.push([track,i]);yield}
 return {track}
}
const queue=stream(track=>({track,steps:build(track)}),t=>released.push(t),()=>tick++)
queue.request(null,2400,()=>['main'])
assert.equal(queue.ready(),false)
assert.equal(queue.takeReady(),null)
queue.advance(3)
assert.equal(steps.length,3)
queue.request(null,2400,()=>assert.fail('duplicate'))
queue.advance(3)
assert.equal(steps.length,6)
assert.equal(queue.take().track,'main')
assert.equal(steps.length,10)
queue.request(null,5400,()=>['old'])
queue.advance(2)
const fork={}
queue.request(fork,5400,()=>['junction'])
assert.deepEqual(released,['old'])
queue.advance(20)
queue.advance(20)
assert.equal(queue.ready(),true)
assert.equal(queue.takeReady().track,'junction')
assert.equal(queue.ready(),false)
assert.equal(queue.takeReady(),null)
assert.equal(steps.length,22)
assert.equal(rollover(2400,[]),6000)
assert.equal(rollover(2400,[[6000,'両国JCT']]),6450)
assert.equal(rollover(2400,[[6000,'両国JCT'],[6650,'箱崎JCT']]),5550)
console.log('Streaming budget, reuse, cancellation and JCT margins passed')

// Verify that staged output keeps the same closed solid and UV phase.
import {parapetBatch} from './parapet.js'
const point=(m,x,h)=>({x,y:h,z:m})
const reference=parapetBatch()
reference.run(0,635,point,.86,-.43,true)
const vertices=[],uv=[],colors=[]
const paged=parapetBatch((p,u,v,shade)=>{
 vertices.push(p.x,p.y,p.z);uv.push(u,v);colors.push(shade,shade,shade)
})
assert([...paged.stages(0,635,point,.86,-.43,true)].length>=9)
assert.deepEqual(vertices,reference.vertices)
assert.deepEqual(uv,reference.uv)
assert.deepEqual(colors,reference.colors)
