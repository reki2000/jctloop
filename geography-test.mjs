import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {hubeny,project,geographic} from './geography.js'
import {reliefData} from './elevation.js'
import {buildRoadMap} from './road-map.js'
import {eastJunctions,manualForks} from './east-junctions.js'
import {legs,westernSites} from './western-junctions.js'

const elevation=reliefData(inflateSync(readFileSync('public/relief.bin')))
const height=(lon,lat)=>elevation(...project([lon,lat]).slice(0,2))
assert(height(138.7274,35.3606)>3600,'Fuji')
assert.equal(height(138.56,35),-1,'Suruga Bay')
assert.equal(height(130.96,33.96),-1,'Kanmon Strait')
assert(height(130.42,33.59)>=0&&height(130.42,33.59)<20,'Hakata')
const [east,south]=hubeny([139,35],[139.01,35.01])
assert(Math.abs(east-912.8)<1&&Math.abs(south+1109.4)<1)
const roads=buildRoadMap(JSON.parse(readFileSync('data/network.json')))
const forks=eastJunctions(roads)
const kenO=roads.find(r=>r.code==='C4'),chiba=roads.find(r=>r.code==='C4E')
assert.deepEqual(kenO.ev.slice(-3).map(e=>e[1]),['大栄JCT','圏央成田IC','多古IC'])
assert.equal((kenO.path.length-1)*25-kenO.ev.at(-3)[0],9100)
assert.equal(chiba.ev[0][1],'松尾横芝IC')
assert(height(139.2436,35.6251)>450,'Takao')
for(const key of ['C4+','C4-','E51+','E51-'])assert.equal(forks['taiei'+key].name,'大栄JCT')
for(const r of roads)for(const [x,z] of r.path.filter((_,i)=>i%20===0)){
 const [u,v]=project(geographic(x,z))
 assert(Math.hypot(x-u,z-v)<1.5)
}
for(const [code,start,end] of legs){
 const r=roads.find(r=>r.code===code)
 assert.equal((r.path.length-1)*25,end-start)
 for(const [x,z] of r.path)assert(Number.isFinite(elevation(x,z)))
}
for(const site of westernSites)for(const key of Object.keys({...site.exits,...site.ends}))
 assert.equal(forks[site.id+key].name,site.name)
for(const codes of [['E1','E1M','E2A','E3'],['E1A','E1AW']])for(const rev of [false,true]){
 const order=rev?codes.slice().reverse():codes
 let entry=null
 for(const [i,code] of order.entries()){
  const rid=roads.findIndex(r=>r.code===code)
  const list=manualForks(roads,forks,null,[],rid,rev,entry?.start||0,entry)
  if(i===order.length-1)break
  entry=list.find(f=>f.only)?.left
  assert.equal(roads[entry.rid].code,order[i+1])
  assert.equal(entry.rev,rev)
 }
}
console.log('Geographic projection, terrain and bidirectional western connections passed')
