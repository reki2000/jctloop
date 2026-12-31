import assert from 'node:assert/strict'
import {cellsFor,buildSceneIndex} from './scene-index.js'
import {regionalBranches} from './regional-tour.js'
import {buildRoadMap} from './road-map.js'
import {cityMap} from './city-map.js'
import {geographic} from './geography.js'
import rows from './data/network.json' with {type:'json'}
import towers from './data/towers.json' with {type:'json'}
const network=buildRoadMap(rows)
const line=[[139.7,35.69],[139.8,35.69]]
assert(cellsFor(line).length>8)
assert.deepEqual(cellsFor(line),cellsFor(line.reverse()))
const rid=network.findIndex(r=>r.code==='RB'),rb=network[rid].path
const index=buildSceneIndex(network,cityMap(network,towers),[{rid,at:1825}],regionalBranches(network))
const section=index.get('road:'+rid+':1825')
assert.equal(section.value.start,1825)
const items=index.section(section.id)
assert.equal(items.length,new Set(items.map(i=>i.id)).size)
assert(items.some(i=>i.value.code==='11'))
assert.deepEqual(index.along(rb).map(i=>i.id),index.along(rb.slice().reverse()).map(i=>i.id))
const near=index.at(geographic(...network.find(r=>r.code==='SHOWA').path[40].slice(0,2)))
assert(near.some(i=>i.type==='front')&&near.some(i=>i.type==='tower'))
console.log('H3 scene',items.length,'items near Rainbow Bridge')
assert(items.some(i=>i.type==='coast'))
assert(items.some(i=>i.type==='terrain'))
const {pierClear,support}=await import('./piers.js')
const cross=[{value:{code:'other',start:0,points:[[-30,0],[30,0]]}}]
assert(!pierClear(cross,{x:0,z:0},'RB',0))
assert(pierClear(cross,{x:0,z:22},'RB',0))
const blocks=[]
support({origin:0,at:(d,x,y)=>({x,y:y+42,z:0}),block:(...a)=>blocks.push(a)},0,11,0)
assert.equal(blocks.length,1)
const [,,y,,height]=blocks[0]
assert.equal(y+42-height/2,-14)
assert.equal(y+42+height/2,41)
for(const code of ['KASU','SOTO','HAKU']){
 const path=network.find(r=>r.code===code).path
 for(const line of [path,path.slice().reverse()])
  assert.equal(index.along(line).filter(i=>i.type==='korakuen').length,1)
}
