import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {smoothRoad} from './centerline.js'
import {approaches,follow} from './takebashi.js'
import {eastJunctions} from './east-junctions.js'
import {ringTour,tourProfile,tourLane,tourStops} from './ring-tour.js'
import {profile} from './limits.js'
import {demoLimit,accelerate} from './navigation.js'

const roads=JSON.parse(readFileSync('public/network.json')).map(r=>({...r,path:smoothRoad(r.path)}))
const east=eastJunctions(roads),take=approaches(roads)
for(const full of [false,true]){
 const tour=ringTour(roads,east,take,full)
 const {legs,path,length}=tour
 assert.equal(length,full?280700:17000)
 assert.deepEqual(path[0],path.at(-1))
 tour.ahead=tourStops(tour,l=>roads[l.rid].ev.map(([m,j,en])=>[l.rev?(l.points.length-1)*25-m:m,j,en]))
 assert.equal(tour.ahead.at(-4)[0],length+tour.ahead[0][0])
 for(let i=1;i<tour.ahead.length;i++)assert(tour.ahead[i][0]>=tour.ahead[i-1][0])
 let total=0
 for(const leg of legs){
  assert.equal(tour.current,leg)
  assert.equal(tour.distance(leg.start),total)
  assert(tour.ahead.filter(e=>e[0]>leg.base+leg.end-leg.start).length>=4)
  for(const turn of leg.turns){
   assert(tour.ahead.some(([m,j])=>j===turn.name&&m===leg.base+turn.at-leg.start),turn.name)
   assert.equal(turn.rid,leg.rid)
   assert.equal(turn.rev,leg.rev)
   assert(turn.at>leg.start&&turn.at<=leg.end)
   assert.equal(follow(turn,turn.at-4,turn.at+1,tourLane(turn)),turn[turn.dir])
  }
  total+=leg.end-leg.start
  const next=tour.advance()
  if(leg.turns.at(-1)?.at===leg.end){
   const last=leg.turns.at(-1)
   assert.equal(next.entry,last[last.dir])
   const a=leg.points[leg.end/25],b=next.points[next.start/25]
   const delta=Math.hypot(a[0]-b[0],a[1]-b[1])
   assert(Math.abs(delta-(last.section==="outer"?4.5:0))<.01)
  }else{
   assert.equal(leg.code,next.code)
   assert.equal(leg.rev,next.rev)
   assert.equal(next.start,0)
  }
 }
 assert.equal(total,length)
 assert.equal(tour.index,0)
 assert.equal(tour.paint.percent(0),0)
 if(full){
  assert.equal(tour.paint.percent(length),100)
  for(const t of tour.paint.tracks)assert(t.when.every(Number.isFinite))
  let last=null,transfers=0
  for(const leg of legs){
   if(!leg.code.startsWith('C')||leg.entry?.spiral?.end===leg.end)continue
   if(last!==leg.code)transfers++
   last=leg.code
  }
  assert.equal(transfers,14)
  assert(!legs.some(l=>l.start===0&&l.end===(l.points.length-1)*25))
 }else assert(tour.paint.percent(length)<100)
 for(let i=1;i<path.length;i++){
  const ds=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  assert(ds<36&&ds>5,i+' '+ds)
 }
 for(const fast of [true,false]){
  const plan=tourProfile(tour,profile,fast)
  let v=0,d=0,t=0
  while(d<length&&t<18000){
   const limit=demoLimit(plan,d,v,.1,0)
   v=accelerate(plan,v,limit,fast,.1)
   d+=v*.1;t+=.1
  }
  assert(d>=length)
  console.log('Ring tour',length,'m',fast?'fast':'normal',Math.round(t),'s')
 }
}
