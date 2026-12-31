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
assert.deepEqual(central.ev.map(e=>e[1]),['新開橋'])
assert(Math.abs(central.path.length*25-52000)<1000)
for(const [id,target] of [['atsugiE1+','E85'],['machidaE1-','R16'],['hayakawaE84S+','R135'],['west7E1M+','E26']])
 assert.equal(roads[forks[id].left.rid].code,target)

// The itinerary crosses the same fitted forks as a manual drive.
const {shinshu}=await import('./shinshu.js')
const alps=shinshu(roads)
assert.deepEqual(alps.ev.filter(e=>['三宅坂JCT','松本IC','碓氷軽井沢IC','藤岡JCT','練馬IC'].includes(e[1])).map(e=>e[1]),
 ['三宅坂JCT','松本IC','碓氷軽井沢IC','藤岡JCT','練馬IC'])
for(let i=1;i<alps.path.length;i++){
 const [x,z]=alps.path[i-1],[u,v]=alps.path[i]
 assert(Math.hypot(u-x,v-z)<33,'Gap on Shinshu itinerary at '+i*25)
}
const {lakeGrid}=await import('./lakes.js')
for(const [lon,lat,h] of [[136.1,35.25,84],[137.59,34.74,0],[140.4,36.03,0],[138.085,36.05,759],[139.75,35.68,-1]]){
 const [x,z]=project([lon,lat])
 assert.equal(lakeGrid(x,z,40,1,1)[0],h)
 assert.equal(lakeGrid((lon-139.626402)*91300,(35.627268-lat)*111000,40,1,1,true)[0],h)
}
for(const [id,dest] of [['hatsudaiKOS+','4'],['hatagaya4+','KOS'],['takagicho3+','ROPP'],['sangenjayaTAMA-','3'],['nerimaE17->','MEJI']])
 assert.equal(roads[forks[id].left.rid].code,dest)
for(const [code,h] of [['R354',0],['R477',84]]){
 const road=roads.find(r=>r.code===code)
 const [x,z]=road.path[road.ev.find(e=>e[1].endsWith('大橋'))[0]/25]
 assert.equal(lakeGrid(x,z,40,1,1)[0],h,code)
}
for(const id of ['tomigayaC2+','hatsudaiminamiC2-'])assert.equal(roads[forks[id].left.rid].code,'YAMA')
assert.equal(roads[forks['shibuyaStreetAOYA+>'].left.rid].code,'TAMA')

const {viaducts,streetViaduct}=await import('./street-viaducts.js')
for(const code of ['SHOWA','KOS','ROPP','TAMA','KEI2','NAKA','YAMA']){
 const total=(roads.find(r=>r.code===code).path.length-1)*25
 const spans=viaducts(code,total,false)
 assert(spans.length&&spans.every(([a,b])=>0<=a&&a<b&&b<=total))
 assert.deepEqual(viaducts(code,total,true),spans.map(([a,b])=>[total-b,total-a]).reverse())
}
for(const [id,code] of [['honchoSHOWA+','1U'],['ueno1U+','SHOWA'],['togoshi2+>','KEI2'],['meguroMEGU-','2'],['tamagawaICKAN8+','E83']])
 assert.equal(roads[forks[id].left.rid].code,code)
const piers=[]
streetViaduct({roadCode:'SHOWA',total:6875,origin:3000,L:500,open:()=>false,
 block(d,x,y,w,h){if(y-h/2===0)piers.push([x-w/2,x+w/2])}})
assert(piers.length>10&&piers.every(([a,b])=>a>=5&&b<=6.25))

const {exitStreet}=await import('./tokyo-streets.js')
for(const rev of [false,true]){
 assert.equal(exitStreet('5',rev,'板橋本町'),'NAKA')
 assert.equal(exitStreet('5',rev,'北池袋'),rev?undefined:'KAWA')
 assert.equal(exitStreet('C2',rev,'西池袋'),'YAMA')
 assert.equal(exitStreet('C2',rev,'中野長者橋'),rev?undefined:'YAMA')
 assert.equal(exitStreet('C2',rev,'高松'),undefined)
}
for(const [id,code] of [['nishisugamoHAKU+>','NAKA'],['nishisugamoNAKA->','HAKU'],['takamatsuYAMA-','C2']])
 assert.equal(roads[forks[id].left.rid].code,code)
