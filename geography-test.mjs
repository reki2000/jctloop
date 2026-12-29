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

// The Ikeda approach and the selectable Umeda course must pass through
// the same opening, after the fitted ramp has rejoined the survey line.
const {sites}=await import('./landmark-data.js')
const gate=sites.find(s=>s.kind==='gateTower')
const umeda=roads.find(r=>r.code==='HU')
const branch=forks['umedaH11-'].left
assert.equal(roads[branch.rid],umeda)
assert.equal(umeda.oneWay,true)
assert.equal(branch.rev,false)
const bearing=gate.yaw*Math.PI/180
for(const path of [umeda.path,branch.path]){
 const passage=path.filter(([x,z])=>Math.hypot(x-gate.x,z-gate.z)<20)
 assert(passage.length>=2)
 for(const [x,z,h] of passage){
  const lateral=(x-gate.x)*Math.sin(bearing)+(z-gate.z)*Math.cos(bearing)
  assert(Math.abs(lateral)+5<11,'Umeda deck must clear both side walls')
  assert(h*.28>gate.base+18&&h*.28+5<gate.base+28,'Umeda vertical clearance')
 }
}
const hanshin=roads.find(r=>r.code==='H1')
assert.equal(hanshin.oneWay,true)
assert.deepEqual(hanshin.path[0],hanshin.path.at(-1))
const central=roads.find(r=>r.code==='F2')
assert.deepEqual(central.ev.map(e=>e[1]),['大浜北町','新開橋'])
assert(Math.abs(central.path.length*25-52000)<1000)
for(const [id,target] of [['atsugiE1+','E85'],['machidaE1-','R16'],['hayakawaE84S+','R135'],['west7E1M+','E26']])
 assert.equal(roads[forks[id].left.rid].code,target)
