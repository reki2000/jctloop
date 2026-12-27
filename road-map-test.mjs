import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRoadMap,bayAlignment,bayExits,drivePath,direction,ringEntry} from './road-map.js'
import {cityMap,cell} from './city-map.js'
import {eastJunctions,upcoming} from './east-junctions.js'
import {tunnels,underground} from './structures.js'
import {tunnelProfile} from './tunnel-depth.js'
import {forkView} from './fork-width.js'
import {renderRoad} from './road-window.js'
import {follow} from './takebashi.js'
const read=name=>JSON.parse(readFileSync('public/'+name+'.json'))
const roads=buildRoadMap(read('network')),east=eastJunctions(roads)
const {ring,bay,first,last,delta,index}=bayAlignment(roads)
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
  assert.deepEqual(p.slice(f.at/25,f.at/25+2),f.left.path.slice(f.left.start/25,f.left.start/25+2))
  if(f.section!=='bayNine')continue
  const fork=forkView(f),walls=[]
  underground({ranges:[[f.at-50,f.at+150]],offset:f.at-60,length:240,
   layout:()=>({x:0}),extra:()=>0,fork,panel(){},
   bar(d,x,y,width,height,len){
    if(height>5&&x<0)walls.push([d-len/2,d+len/2])
    return {translateX(){},rotateZ(){}}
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
