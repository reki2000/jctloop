import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {convert,drawHighways,onHighways,setHighways} from './map-roads.js'
const roads=JSON.parse(readFileSync('data/network.json'))
const [west]=JSON.parse(readFileSync('data/west.json'))
const local=JSON.parse(readFileSync('data/path.json'))
assert(Math.hypot(...convert((139.626402-139.75)*90500,(35.68-35.627268)*111000,'west'))<.001)
const [x,y]=convert(-1029,1489,'local')
assert(Math.hypot(x-342,y-390)<100)
let redrawn=0
onHighways(()=>redrawn++)
setHighways(JSON.parse(readFileSync('data/highways.json')))
assert.equal(redrawn,1)
onHighways(()=>assert.fail('already loaded'))
function check(path,grid){
 const xs=path.map(p=>p[0]),ys=path.map(p=>p[1])
 const x=Math.min(...xs),y=Math.min(...ys)
 const w=Math.max(...xs)-x,h=Math.max(...ys)-y
 for(const range of [0,10000,50000]){
  const scale=range?430/range:Math.min(480/w,342/h)
  const [cx,cy]=range?path[0]:[x+w/2,y+h/2]
  let count=0
  const g={canvas:{width:600,height:430},save(){},fill(){},beginPath(){},restore(){},stroke(){},moveTo(){},lineTo(a,b){
   assert(Number.isFinite(a+b))
   if(a>=0&&a<=600&&b>=0&&b<=430)count++
  }}
  drawHighways(g,a=>(a-cx)*scale+300,b=>(b-cy)*scale+215,scale,grid)
  assert(count>0,grid+' '+range)
 }
}
for(const r of roads)check(r.path,'network')
check(local,'local')
check(west,'west')
console.log('Background projection and 10 km / 50 km / full extent checks passed')
import {changeView,exits,nextJunction} from './map-view.js'
import {approaches} from './takebashi.js'
import {eastJunctions} from './east-junctions.js'
import {buildRoadMap} from './road-map.js'
import {kandabashi} from './junction-build.js'
const view={x:0,y:0,span:4200}
changeView(view,2,{x:.2,y:.1},{x:.2,y:.1})
assert.deepEqual(view,{span:2100,x:-420,y:-210})
changeView(view,1,{x:0,y:0},{x:.2,y:.1})
assert.deepEqual(view,{span:2100,x:0,y:0})
const east=eastJunctions(buildRoadMap(roads))
assert.equal(nextJunction(east.hako,[east.ryo],east.hako.at+1),east.ryo)
assert.deepEqual(exits(kandabashi(roads)),[])
for(const f of [...approaches(roads),...Object.values(east),kandabashi(roads,true)]){
 const legs=exits(f)
 assert(legs.length>0&&legs.every(leg=>leg.length===25))
}
