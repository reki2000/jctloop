import assert from 'node:assert/strict'
import * as T from 'three'
import {inflateSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {buildingLayer,buildingCache,specification} from './building-lod.js'
import {footprint,indexPlateau} from './plateau.js'
import {area} from './rooftops.js'
import {cellsFor} from './scene-index.js'
import {geographic} from './geography.js'
import {blocks} from './blocks.js'

const ring=[[10,10],[45,10],[45,45],[10,45]]
const params=specification(ring,41)
assert.deepEqual(specification(ring,41),params)
assert(params.change>=2&&params.change<params.storeys)
const pool=buildingCache(2),parent=new T.Group(),materials=[new T.MeshBasicMaterial(),new T.MeshBasicMaterial()]
const layer=buildingLayer(parent,materials,pool)
layer.add('sample',ring,-11.49,41,{x:25,z:0,distance:27.5})
assert.equal(pool.size,0)
function move(x){
 layer.update({x,z:50})
 assert.equal(parent.children.length,1)
 return parent.children[0]
}
const near=move(50),mid=move(300)
let disposed=0
mid.children[0].geometry.addEventListener('dispose',()=>disposed++)
assert.equal(move(50),near)
const far=move(600)
assert.equal(disposed,1)
assert.equal(pool.size,2)
const count=g=>g.children.reduce((n,m)=>n+m.geometry.index.count,0)
assert(count(near)>count(mid)&&count(mid)>count(far))
assert.equal(move(50),near)
layer.detach()
assert(!parent.children.length)
assert.equal(move(50),near)
layer.update({x:1200,z:0})
assert(!parent.children.length)
const data=JSON.parse(inflateSync(readFileSync('public/plateau.bin')))
const roads=new Set()
let total=0
indexPlateau({add(id,type,row,cells){
 const {ring,height,front}=footprint(row)
 assert(height>=3&&area(ring)>0&&Number.isFinite(front.distance)&&cells.length>0,id)
 roads.add(row[0])
 if(total++%317===0){
  assert.deepEqual(cells,cellsFor(ring.map(([x,z])=>geographic(x,z)),true))
  for(const lod of [0,1,2]){
   const batch=blocks(lod)
   batch.add(ring,front.y,height,front,specification(ring,height))
   for(const [g] of batch.build())assert(Number.isFinite(g.boundingSphere.radius))
  }
 }
}},data)
assert.equal(roads.size,24)
console.log(total,'PLATEAU buildings across',roads.size,'roads; three LODs and LRU eviction passed')
