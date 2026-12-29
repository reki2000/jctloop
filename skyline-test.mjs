import {mappedWater} from './water-map.js'
import {shoreline} from './coast.js'
import {convert} from './map-roads.js'
import {overlapsLandmark} from './landmark-data.js'
import {bridges,bridgeElevation} from './waterfront.js'
import {riverEvents} from './rivers.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sites,skyline} from './landmarks.js'
import {rotary,rotaryEvents} from './hakozaki.js'
import {facilities} from './facilities.js'
import {entranceInfo} from './etc.js'
import roads from './data/network.json' with {type:'json'}
const scene=new T.Scene(),update=skyline(scene)
for(const [i,g] of scene.children.entries()){
 const {ja:name,x,z,height:h}=sites[i]
 assert(overlapsLandmark(x,z,10,10))
 const {halfSpan,yaw}=sites[i],a=yaw*Math.PI/180
 if(halfSpan)assert(overlapsLandmark(x+halfSpan*Math.cos(a),z-halfSpan*Math.sin(a),10,10))
 let previous=Infinity
 for(const [lod,d] of [0,1200,3000].entries()){
  update("network",new T.Vector3(x+d,0,z),.5)
  assert(g.visible)
  const visible=g.children.filter(c=>c.visible)
  assert.deepEqual(visible.map(c=>c.userData.lod),[lod])
  const count=visible[0].children.reduce((sum,m)=>sum+m.count,0)
  assert(count<previous,name+" LOD "+lod)
  previous=count
  assert.deepEqual(g.position.toArray(),[x,sites[i].base??-14,z])
  g.updateMatrixWorld()
  const bounds=new T.Box3().setFromObject(visible[0])
  assert.ok(Math.abs(bounds.max.y-(sites[i].base??-14)-h)<1,name+" "+bounds.max.y)
 }
}
update('west',new T.Vector3(),0)
assert(scene.children.every(g=>!g.visible))
assert.deepEqual(rotary.path[0],rotary.path.at(-1))
let area=0
for(let i=1;i<rotary.path.length;i++){
 const [x,z]=rotary.path[i-1],[u,v]=rotary.path[i]
 area+=x*v-z*u
 assert(Math.abs(Math.hypot(x-u,z-v)-25)<.5)
}
assert(area>0)
assert.deepEqual(rotaryEvents().filter(e=>/^60/.test(e[1])).map(e=>e[1].slice(0,3)),['601','604','603','604','602'])
assert.equal(entranceInfo('6M','箱崎',0,false,'exit').number,'602')
for(const [code,m,x,z] of [['B',16500,-6886,25044],['B',19650,-4563,23064],['11',1500,1232,4841]]){
 const {path}=roads.find(r=>r.code===code)
 const [u,v]=path[m/25],length=(path.length-1)*25
 assert(Math.hypot(u-x,v-z)<25)
 for(const rev of [true,false])assert.equal([...facilities(code,length,rev),...riverEvents(code,length,rev)].filter(e=>e[0]===(rev?length-m:m)).length,1)
}
console.log('Rotary, skyline and bridge stations passed')
for(const [code,spans] of Object.entries(bridges)){
 for(const [mid,span,,deck] of spans){
  for(const s of [-1,1])assert.equal(bridgeElevation(code,mid+s*span/2,0),deck-12)
 }
 for(let m=0;m<22000;m+=25)assert(Math.abs(bridgeElevation(code,m,0)-bridgeElevation(code,m+25,0))<1.7)
}

import {hakozakiLinks,canSwitch} from './hakozaki-links.js'
import {buildRoadMap} from './road-map.js'
import {rotaryParking} from './hakozaki.js'
const network=buildRoadMap(roads)
const links=hakozakiLinks(network)
assert.equal(links.length,3)
for(const {path,access,over} of links.flatMap(r=>r.access.options)){
 // Check the ends as well as the centre of each visible overhead slab.
 const drive=new T.CatmullRomCurve3(path.map(([x,z,h])=>new T.Vector3(x,h*.28,z)))
 const road=drive.getPoints((path.length-1)*10)
 for(const {a,b} of over)for(const t of [0,.25,.5,.75,1]){
  const [x,y,z]=a.map((v,k)=>v+t*(b[k]-v))
  assert(!road.some(p=>Math.abs(p.y-y)<4&&Math.hypot(p.x-x,p.z-z)<10.5))
 }
 const {src,dest,enter,leave,merge,shift,signs}=access
 for(const [station,road] of [[275,src],[merge,dest]]){
  for(const delta of [-1,0,1])assert.deepEqual(path[station/25+delta],road.point(delta))
 }
 for(let m=enter;m<=leave;m+=25)assert.deepEqual(path[m/25],rotary.path[((m-shift)%800)/25])
 for(let i=1;i<path.length;i++){
  const [x,z,h]=path[i], [a,b,k]=path[i-1]
  const step=Math.hypot(x-a,z-b)
  assert(step>=22&&step<=28)
  assert(Math.abs(h-k)*.28/step<.07)
 }
 // Compare all pairs of stations at 2 m intervals, including the
 // sections immediately before and after the mainline tangents.
 const curve=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)))
 const points=curve.getPoints((path.length-1)*25)
 for(let i=0;i<=enter;i+=2)for(let j=leave;j<points.length;j+=2){
  assert(points[i].distanceToSquared(points[j])>12**2)
 }
 for(let i=0;i<=3;i++)assert.deepEqual(dest.path[dest.start/25+i].slice(0,2),path[merge/25+i].slice(0,2))
 const stop=signs.find(e=>e[1]==='箱崎PA')
 if(stop){
  const parking=rotaryParking(stop,true)
  assert(parking.enter(stop[0]-38,stop[0]-37,-2))
  assert.equal(parking.point(stop[0]).x,-13)
  assert.equal(parking.point(stop[0]+35).x,-2)
 }
}
console.log('Hakozaki mainline tangents, ramp grades and lower deck continuity passed')
for(const approach of links){
 const {options}=approach.access
 assert.equal(new Set(options.map(r=>r.access.dest)).size,3)
 for(const a of options)for(const b of options){
  const split=Math.min(a.access.leave,b.access.leave)
  assert.equal(canSwitch(a,b,split-41),a!==b)
  assert(!canSwitch(a,b,split-40))
  assert(!canSwitch(a,b,split+1))
  assert.deepEqual(a.path.slice(0,1+split/25),b.path.slice(0,1+split/25))
 }
}
assert(!canSwitch(links[0],links[1],0))

// The Fuji TV site on Daiba is land. The Rainbow Bridge crosses open water.
for(const grid of ['network','local']){
 const group=new T.Group()
 const [x,z]=convert(2300,4800,grid)
 shoreline(group,()=>({x,z}),0,grid)
 group.updateMatrixWorld()
 function wet(x,z){
  const [u,v]=convert(x,z,grid)
  return new T.Raycaster(new T.Vector3(u,10,v),new T.Vector3(0,-1,0)).intersectObjects(group.children).length>0
 }
 assert(!wet(2200,5900),grid+' Fuji TV')
 assert(!wet(3100,5200),grid+' Daiba')
 assert(wet(2100,3800),grid+' Rainbow Bridge')
}

// Cross-sections at and between bridges. Both banks must remain dry.
for(const [river,x,z,bank] of [
 ['Sumida',5425,-5400,125],['Sumida',4225,-3000,125],
 ['Sumida',3675,-1000,150],['Sumida',3600,0,150],
 ['Arakawa',925,-9450,150],['Arakawa',6375,-7100,175],
 ['Arakawa',8650,-4000,210],['Arakawa',9700,-2000,225],
 ['Arakawa',8750,1000,275]
]){
 const group=new T.Group()
 shoreline(group,()=>({x,z}),0,'network')
 group.updateMatrixWorld()
 for(const dx of [-bank,0,bank]){
  const ray=new T.Raycaster(new T.Vector3(x+dx,10,z),new T.Vector3(0,-1,0))
  assert.equal(ray.intersectObjects(group.children).length,dx===0?1:0,river+' at '+[x+dx,z])
  assert.equal(mappedWater(x+dx,z),dx===0)
 }
}
// A one-metre rounding gap at this tile boundary used to split the Arakawa.
for(const z of [-13320.5,-13319.5,-13318.5])assert(mappedWater(-9300,z))
console.log('Sumida and Arakawa river surfaces and banks passed')

const {trains,lowerOffset,deckGap}=await import('./rainbow.js')
const upper=roads.find(r=>r.code==='11'),lower=roads.find(r=>r.code==='RB')
for(let m=1250;m<=2500;m+=25){
 assert.deepEqual(upper.path[m/25].slice(0,2),lower.path[(m+lowerOffset)/25].slice(0,2))
 assert.equal(bridgeElevation('11',m,0)-bridgeElevation('RB',m+lowerOffset,0),deckGap)
}
const rail=new T.Group()
trains(rail,(m,x,y)=>new T.Vector3(x,y,m),new T.BoxGeometry())
assert.equal(rail.children.length,12)
const positions=rail.children.map(c=>c.position.z)
rail.userData.trainTime(1)
rail.children.forEach((c,i)=>{
 assert.equal(c.position.z-positions[i],i<6?-14:14)
 assert(Math.abs(c.position.x)<4)
})
