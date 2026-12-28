import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRoadMap,bayAlignment,bayExits,drivePath,direction,ringEntry} from './road-map.js'
import {cityMap,cell} from './city-map.js'
import {eastJunctions,upcoming,manualForks,activate} from './east-junctions.js'
import {tunnels,underground} from './structures.js'
import {tunnelProfile} from './tunnel-depth.js'
import {forkView} from './fork-width.js'
import {renderRoad,matchesContinuation,handoffStation,junctionHandoffDeadline} from './road-window.js'
import {approaches,follow} from './takebashi.js'
import {kandabashi} from './junction-build.js'
import {hakozakiLinks} from './hakozaki-links.js'
const read=name=>JSON.parse(readFileSync('data/'+name+'.json'))
const roads=buildRoadMap(read('network')),east=eastJunctions(roads)
const {ring,bay,first,last,delta,index}=bayAlignment(roads)
const take=approaches(roads),kanda=kandabashi(roads)
const junctionWindow=(fork,path=direction(roads[fork.rid],fork.rev))=>{
 const from=Math.max(0,fork.at/25-48)
 const points=renderRoad(path,fork,null,from,from+193)
 return m=>{
  const [x,z]=points[(fork.at+m)/25-from]
  return {x,z}
 }
}
for(const [fork,entry] of [
 [east.ryoUp],[east.uenoUp],[east.shibaUp],
 [east.tokaiMerge,east.showa.left],[east.showaMerge,east.tokai.left]
]){
 const link=fork.left
 const sample=junctionWindow(fork,drivePath(roads[fork.rid],fork.rev,entry))
 assert(matchesContinuation(link,sample),fork.name)
 assert(!matchesContinuation(link,m=>({...sample(m),x:sample(m).x+1})),fork.name)
 const next=manualForks(roads,east,kanda,take,link.rid,link.rev,link.start,link)[0]
 const length=(link.path.length-1)*25
 assert.equal(handoffStation(link,next?activate(next):Infinity,length),link.start+180,fork.name)
}
const {left:toUeno}=east.ginza
assert(matchesContinuation(toUeno,junctionWindow(east.ginza)))
assert.equal(handoffStation(toUeno,activate(east.ueno),(toUeno.path.length-1)*25),64)
assert.equal(junctionHandoffDeadline(toUeno.start,activate(east.ueno),east.ueno.at),110)
assert.equal(junctionHandoffDeadline(1650,1660,east.ryo.at),1830)
assert.equal(junctionHandoffDeadline(100,110,140),110)
assert.equal(handoffStation(toUeno,0,(toUeno.path.length-1)*25),null)
const bayEntry=east.bayEast.left
assert.equal(handoffStation(bayEntry,Infinity,10000),bayEntry.start+180)
assert.equal(handoffStation(bayEntry,bayEntry.start+160,10000),null)
const takeUp=take.find(fork=>fork.section==='up')
assert(matchesContinuation(takeUp.left,junctionWindow(takeUp,takeUp.path)))
for(const link of [takeUp.left,takeUp.right]){
 const list=manualForks(roads,east,kanda,take,link.rid,link.rev,link.start,link)
 assert(!list.some(fork=>take.includes(fork)))
 const next=list[0]
 assert.equal(handoffStation(link,next?activate(next):Infinity,(link.path.length-1)*25),link.start+180)
}
for(const rotary of hakozakiLinks(roads)){
 for(const route of rotary.access.options){
  const {merge,dest,returnFork}=route.access
  const points=renderRoad(route.path,returnFork,null)
  assert.deepEqual(points.slice(merge/25,merge/25+4),route.path.slice(merge/25))
  assert(matchesContinuation(dest,m=>{
   const [x,z]=points[(merge+m)/25]
   return {x,z}
  }),route.code)
 }
}

for(const road of roads)for(const rev of [false,true]){
 const path=drivePath(road,rev)
 assert(Object.isFrozen(path))
 assert.equal(path,direction(road,rev))
 assert.equal(path[0],road.path.at(rev?-1:0))
}
for(const rev of [true,false]){
 const p=direction(ring,rev),q=direction(bay,rev)
 for(let k=first;k<=last;k++){
  const i=rev?q.length-1-k+delta:k-delta
  assert.equal(p[index(rev,i)],q[i])
 }
 const getDepth=r=>{
  const total=(r.path.length-1)*25
  return tunnelProfile(r.code,total,tunnels(r.code,total,false))
 }
 const c=getDepth(ring),b=getDepth(bay)
 for(let i=first+30;i<=last;i++)assert.equal(c(i*25,2),b((i-delta)*25,2))
 const exits=bayExits(roads,east,rev)
 const manual=upcoming(roads,east,null,roads.indexOf(ring),rev,0)
 for(const f of exits){
  const other=manual.find(m=>m.name===f.name)
  assert.equal(other.left,f.left)
  const lane=-(f.shift||7.5)-1.5
  assert.equal(follow(other,f.at-1,f.at,lane),f.left)
  assert.equal(follow(other,f.at-1,f.at,2),undefined)
  assert.deepEqual(p.slice(f.at/25,f.at/25+2),f.left.path.slice(f.left.start/25,f.left.start/25+2).map(q=>q.slice(0,3)))
  if(f.section!=='bayNine')continue
  const fork=forkView(f),walls=[]
  underground({ranges:[[f.at-50,f.at+150]],offset:f.at-60,length:240,
   layout:()=>({x:0}),extra:()=>0,fork,panel(){},
   bar(d,x,y,width,height,len){
    if(height>5&&x<0)walls.push([d-len/2,d+len/2])
    return {translateX(){},rotateY(){},rotateZ(){}}
   }})
  assert(walls.length>0)
  assert(!walls.some(([a,b])=>a<f.at+100&&b>f.at-5))
 }
 const wrap=drivePath(ring,rev,null,null,true)
 const full=renderRoad(wrap,null,wrap)
 for(const from of [0,wrap.length-200,wrap.length-10,wrap.length+4])
  assert.deepEqual(renderRoad(wrap,null,wrap,from,from+193),full.slice(from,from+193))
}
for(const f of [east.ariake,east.tatsumi])for(const side of ['left','right']){
 const entry=ringEntry(roads,f,side)[side],source=f[side]
 for(let i=-3;i<=30;i++)assert.equal(entry.path[entry.start/25+i],source.path[source.start/25+i])
}
const towers=read('towers'),blocks=cityMap(roads,towers)
for(const t of towers)assert(blocks.get(cell(t[0],t[1])).includes(t))
assert.deepEqual(cityMap(roads,towers),blocks)
console.log('Shared road, ramp, tunnel and building checks passed')
