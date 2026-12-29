import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRoadMap} from './road-map.js'
import {approaches,follow} from './takebashi.js'
import {eastJunctions} from './east-junctions.js'
import {hakozakiLinks} from './hakozaki-links.js'
import {tourLane,tourProfile,tourStops} from './ring-tour.js'
import {grandTour,tourPlaces,tourStopsBy} from './grand-tour.js'
import {profile} from './limits.js'
import {roadOrigin,renderRoad} from './road-window.js'

const roads=buildRoadMap(JSON.parse(readFileSync('data/network.json')))
const east=eastJunctions(roads),take=approaches(roads)
const links=hakozakiLinks(roads).flatMap(r=>r.access.options)
roads.push(...links)
for(const r of roads)Object.freeze(r.path)

const continuous=(points,name)=>{
 for(let i=1;i<points.length;i++){
  const ds=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
  assert(ds>5&&ds<40,name+' broken span '+ds+' at '+i)
 }
}
const both=['C1','C2','3','5','6M','9','11','1H']
let count=0,longest=0
for(const from of tourPlaces.filter(p=>!p.through))for(const via of [null,...tourStopsBy.map(p=>p.key)]){
 const name=from.key+' via '+via,tour=grandTour(roads,east,take,links,from.key,via)
 const {legs,length,paint}=tour
 // Everything is painted, both ways, and nothing before the start.
 assert.equal(paint.percent(length),100,name)
 assert.equal(paint.percent(0),0)
 assert(paint.tracks.every(t=>t.when.every(v=>Number.isNaN(v)||Number.isFinite(v))),name)
 if(!count)for(const code of both)for(const rev of [false,true]){
  const track=paint.tracks.find(t=>t.code===code&&t.rev===rev)
  assert(track,'no track '+code+' '+rev)
 }
 assert(length<305000,name+' '+length)
 longest=Math.max(longest,length)
 // Closed: the last turn is the one that opens the course.
 const last=legs.at(-1).turns.at(-1)
 assert.equal(last[last.dir],legs[0].entry,name)
 assert.equal(last.name,from.key)
 assert.deepEqual(tour.path[0],tour.path.at(-1))
 continuous(tour.path,name)
 // Every fork is taken from the lane the demo keeps to.
 let total=0
 for(const leg of legs){
  assert.equal(tour.current,leg)
  assert.equal(tour.distance(leg.start),total)
  total+=leg.end-leg.start
  const next=tour.advance()
  for(const turn of leg.turns){
   assert(turn.at>leg.start&&turn.at<=leg.end)
   const on=turn.rotary?turn[turn.dir]:follow(turn,turn.at-1,turn.at+1,tourLane(turn))
   assert.equal(on,turn.at===leg.end?next.entry:undefined,name+' '+turn.name)
  }
  assert(leg.turns.at(-1).at===leg.end)
 }
 assert.equal(total,length)
 assert.equal(tour.index,0)
 // Hakozaki is part of every course; a chosen stop comes first.
 assert(legs.some(l=>l.entry.rotaryEntry),name+' misses the rotary')
 if(via&&via!==from.key)assert(tour.called>0&&tour.called<65000,name+' reached after '+tour.called)
 count++
}
console.log('Complete courses',count,'longest',longest,'m')

const tour=grandTour(roads,east,take,links,'江戸橋JCT','箱崎PA')
for(const leg of tour.legs){
 if(leg.entry.rotaryEntry)continue
 const fork=leg.turns.at(-1),view=renderRoad(leg.points,fork.rotary?null:fork,leg.wrap)
 continuous(view.slice(roadOrigin(leg.start,leg.entry)/25,leg.end/25+(fork.rotary?0:25)),leg.code)
}
tour.ahead=tourStops(tour,l=>roads[l.rid].ev.map(([m,j,en])=>[l.rev?(roads[l.rid].path.length-1)*25-m:m,j,en]))
for(let i=1;i<tour.ahead.length;i++)assert(tour.ahead[i][0]>=tour.ahead[i-1][0])
const plan=tourProfile(tour,profile,false)
for(const leg of tour.legs)if(leg.limit)for(let m=leg.base+10;m<leg.base+leg.end-leg.start;m+=25)
 assert(plan.speed[Math.floor(m/plan.step)]<=leg.limit+.01)

const osaka=grandTour(roads,east,take,[],'西船場JCT',null,true)
continuous(osaka.path,'Osaka')
assert.deepEqual(osaka.path[0],osaka.path.at(-1))
assert.equal(osaka.paint.percent(0),0)
assert.equal(osaka.paint.percent(osaka.length),100)
assert.deepEqual(new Set(osaka.paint.tracks.map(t=>t.code)),new Set(['H1','H4','H6','H12','H13','H14','H16','E26']))
for(const leg of osaka.legs){
 const next=osaka.advance()
 if(leg.wrap)assert.equal(leg.wrap,next.points)
 for(const t of leg.turns){
  assert(t.at>leg.start&&t.at<=leg.end)
  assert.equal(follow(t,t.at-1,t.at+1,tourLane(t)),t.at===leg.end?next.entry:undefined,t.name)
 }
}
assert.equal(osaka.index,0)
