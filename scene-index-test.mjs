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

// One shared rail model from either approach. Check actual girder and
// support transforms against the street, not the district label.
const {streetRail}=await import('./street-rail.js')
const {streetLevel}=await import('./street-profile.js')
const {default:rails}=await import('./street-rail.json',{with:{type:'json'}})
const THREE=await import('three')
assert.equal(rails.length,8)
assert.equal(new Set(rails.filter(r=>r.gml).map(r=>r.gml)).size,5)
for(const rail of rails){
 const {code,m}=rail
 const path=network.find(r=>r.code===code).path
 const d=Math.floor(m/25),part=path.slice(d-5,d+6)
 const id='rail:'+code+':'+m
 const near=index.along(part)
 const get=list=>list.filter(item=>item.id===id)
 assert.equal(get(near).length,1)
 assert.equal(get(index.along(part.reverse())).length,1)
 const {value}=get(near)[0]
 const o=new THREE.Object3D(),track=new THREE.Group()
 const positions=[]
 const plan={o,track,nearby:{road:near.filter(i=>i.type==='road')},street:{ends:[]},piece(){
  o.updateMatrix()
  assert(o.matrix.elements.every(Number.isFinite),id)
  if(o.position.y-o.scale.y/2<streetLevel+5)positions.push(o.position.clone())
 }}
 const signs=[]
 streetRail(plan,value,(_,p)=>signs.push(p))
 assert(signs.length>=2)
 const centre=signs.at(-2).lerp(signs.at(-1),.5)
 const v=path[d].map((x,i)=>x+(path[d+1][i]-x)*(m/25-d))
 assert(Math.hypot(centre.x-v[0],centre.z-v[1])<2,id)
 assert(positions.length>=4,id)
 assert(positions.every(p=>pierClear(plan.nearby.road,p,'',0)),id)
 if(rail.gml){
  assert.equal(track.children.length,1)
  const roof=track.children[0].geometry.getAttribute('position')
  for(const [x,z] of value.floor.ring)
   assert(Array.from({length:roof.count},(_,i)=>i).some(i=>Math.hypot(x-roof.getX(i),z-roof.getZ(i))<.01),id)
 }
}
