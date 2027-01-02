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

// The catalogue keys are the PLATEAU feature IDs, independent of tile order.
// Verify the full clipped footprint survives even at the far level.
const {frontageSite,frontageMesh}=await import('./frontage-model.js')
const {default:catalogue}=await import('./frontage-sites.json',{with:{type:'json'}})
const named=new Set()
indexPlateau({add(id,type,row){
 const site=frontageSite(id)
 if(!site)return
 assert.equal(frontageSite(id+':hongo'),site)
 assert(!named.has(id))
 named.add(id)
 const {ring,front,height}=footprint(row)
 let previous=Infinity
 for(const lod of [0,1,2]){
  const {geometry:g}=frontageMesh(site,lod,ring,front.y,height,front)
  assert(g.index.count<previous,site.label)
  previous=g.index.count
  const p=g.attributes.position
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
  g.computeBoundingBox()
  assert(Math.abs(g.boundingBox.max.y-front.y-height)<.01,site.label)
  for(const [x,z] of ring){
   let found=false
   for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.01){found=true;break}
   assert(found,site.label)
  }
  g.dispose()
 }
}},data)
assert.deepEqual(named,new Set(Object.keys(catalogue).map(k=>'pt:'+k)))
console.log(named.size,'named PLATEAU buildings checked at every LOD')

// Measured LOD1 bottoms previously crossed by the Showa and Aoyama routes.
// Locate by a real wall corner, then check the complete ring's area and
// centroid distance to the street. The game need not carry every GML ID.
for(const [code,corner,height,metres2,minGap] of [
 ['SHOWA',[1158,1441.6],119.2,2125.12,18], // bldg_0ad6bb45-22c0-452c-832f-a5bb57a28e55
 ['AOYA',[-3334.4,1366.1],98.2,1251.965,78] // bldg_ecbbf228-7ff8-4089-887d-975573a1cda9
]){
 const matches=data.rows.filter(([,r])=>r[1]===height*10).map(([,r])=>footprint(r))
  .filter(({ring})=>ring.some(([x,z])=>x===corner[0]&&z===corner[1]))
 assert.equal(matches.length,1,code+' original building')
 assert(Math.abs(area(matches[0].ring)-metres2)<.1,code+' complete floor')
 assert(matches[0].front.distance>minGap,code+' street clearance')
}
