import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {convert,drawHighways} from './map-roads.js'
const roads=JSON.parse(readFileSync('public/network.json'))
const [west]=JSON.parse(readFileSync('public/west.json'))
const local=JSON.parse(readFileSync('public/path.json'))
assert(Math.hypot(...convert((139.626402-139.75)*90500,(35.68-35.627268)*111000,'west'))<.001)
const [x,y]=convert(-1029,1489,'local')
assert(Math.hypot(x-342,y-390)<100)
function check(path,grid){
 const xs=path.map(p=>p[0]),ys=path.map(p=>p[1])
 const x=Math.min(...xs),y=Math.min(...ys)
 const w=Math.max(...xs)-x,h=Math.max(...ys)-y
 for(const range of [0,10000,50000]){
  const scale=range?430/range:Math.min(480/w,342/h)
  const [cx,cy]=range?path[0]:[x+w/2,y+h/2]
  let count=0
  const g={canvas:{width:600,height:430},save(){},beginPath(){},restore(){},stroke(){},moveTo(){},lineTo(a,b){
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
