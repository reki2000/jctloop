import {smoothRoad} from './centerline.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {CatmullRomCurve3,Vector3} from 'three'
const data=name=>JSON.parse(readFileSync('public/'+name+'.json'))
// Measure changes in heading every 5 m on the actual render spline.
function chatter(p,spacing){
 const curve=new CatmullRomCurve3(p.map(([x,y])=>new Vector3(x,0,y)))
 const n=(p.length-1)*spacing/5
 let last,turn=0,hf=0
 for(let i=0;i<=n;i++){
  const v=curve.getTangent(i/n)
  if(last){
   const delta=Math.atan2(v.z*last.x-v.x*last.z,v.dot(last))
   if(i>1)hf+=(delta-turn)**2
   turn=delta
  }
  last=v
 }
 return Math.sqrt(hf/(n-1))
}
const network=data('network')
for(const {code,path} of network){
 const clean=smoothRoad(path)
 assert.equal(clean.length,path.length)
 assert.deepEqual(clean[0],path[0])
 assert.deepEqual(clean.at(-1),path.at(-1))
 clean.forEach(([x,y,h],i)=>{
  assert.equal(h,path[i][2])
  assert(Math.hypot(x-path[i][0],y-path[i][1])<=.900001)
 })
 if(['C1','C2','B','E1','4','5','3','6M'].includes(code)){
  const ratio=chatter(clean,25)/chatter(path,25)
  assert(ratio<.65,code)
  console.log(code,Math.round((1-ratio)*100)+'% reduction')
 }
}
const west=data('west')[0].slice(0,1500)
assert(chatter(smoothRoad(west),75)<.7*chatter(west,75))
// The same stretch must line up in either direction. Keep long straights
// straight even when the original stations are unevenly spaced.
const straight=[[0,0],[4,3],[40,30],[44,33],[100,75]]
assert.deepEqual(smoothRoad(straight),straight)
const test=network[0].path
assert.deepEqual(smoothRoad(test.slice().reverse()).reverse(),smoothRoad(test))
const arc=Array.from({length:41},(_,i)=>[200*Math.cos(i*.08),200*Math.sin(i*.08)])
const result=smoothRoad(arc)
for(let i=10;i<31;i++)assert(Math.abs(Math.hypot(...result[i])-200)<.01)
