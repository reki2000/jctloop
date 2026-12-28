import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {approaches,follow} from './takebashi.js'
import {junctions} from './junctions.js'
const network=JSON.parse(readFileSync('public/network.json'))
const original=JSON.stringify(network)
const {at,right:{rid:target,path:branch,alt:straight}}=approaches(network)[0]
assert.equal(network[target].code,'5')
assert.deepEqual(branch.slice(0,2),straight.slice(0,2))
assert.deepEqual(branch.slice(13),network[target].path.slice(13))
assert.equal(JSON.stringify(network),original)
for(let i=1;i<=13;i++){
 const delta=branch[i].map((x,k)=>x-branch[i-1][k])
 assert(Math.abs(Math.hypot(...delta)-25)<6)
}
const forks=approaches(network)
const cases=[
 // approach, lane position, target road, reverse
 [0,-2,'C1',false],[0,2,'5',false],
 [1,-6,'5',false],[1,-2,'C1',true],[1,2,'C1',true],
 [2,-2,'C1',true],[2,2,'C1',false]
]
for(const [i,x,code,rev] of cases){
 const f=forks[i],split=f.at
 for(const step of [.01,1,11.18]){
  const link=follow(f,split-step,split,x)
  assert.equal(network[link?.rid??f.rid].code,code)
  assert.equal(link?.rev??f.rev,rev)
  assert(!follow(f,split,split+step,x))
  assert(!follow(f,split-2*step,split-step,x))
  if(!link)continue
  const approach=f.path||network[f.rid].path.slice()
  if(!f.path&&f.rev)approach.reverse()
  const samples=link.path.slice(link.start/25,link.start/25+14)
  if(i===1){
   for(let k=0;k<2;k++){
    const point=approach[split/25+k]
    assert(Math.abs(Math.hypot(...samples[k].map((v,j)=>v-point[j]))-4.5)<1e-6)
   }
  }else assert.deepEqual(samples.slice(0,2),approach.slice(split/25,split/25+2))
  assert.equal(link.alt.length,13)
  for(let j=1;j<samples.length;j++){
   const ds=Math.hypot(...samples[j].map((v,k)=>v-samples[j-1][k]))
   assert(ds>18&&ds<31,ds)
  }
 }
}
assert.equal(JSON.stringify(network),original)
const {boards,ramps}=junctions([[at,'竹橋JCT','Takebashi','C1',,,,,,'choice']],4000,false)
assert.equal(ramps.length,0)
assert.deepEqual(boards.map(b=>at-b.pos),[500,150,40])

import {forkView,extent,constrain,grade,approachWidth,onOtherLeg} from './fork-width.js'
assert.equal(forkView(null,null),null)
for(const [i,f] of forks.entries()){
 const view=forkView(f,null)
 const [left,right]=[[1,2],[1,2],[2,1]][i]
 assert.equal(view.own,view.side===1?left:right)
 assert.equal(view.other,view.side===1?right:left)
 for(const sign of [-1,1]){
  const link=follow(f,f.at-1,f.at,i===1&&sign<0?-6:sign*2)
  const active=link?forkView(null,link):view
  assert.equal(active.side,-sign)
  assert.equal(active.own,sign===1?right:left)
  assert.equal(active.nose,view.nose)
  assert.equal(extent(100,active.own),active.own===1?0:5)
  for(let m=0;m<=228;m++){
   const reach=extent(m,active.own,active)
   assert(reach>=0&&reach<=5)
   assert(Math.abs(extent(m+1,active.own,active)-reach)<.19)
   assert.equal(constrain(active,active.at+m,sign*2),sign*2)
   if(m>=active.nose)assert(active.side*constrain(active,active.at+m,-sign*3.6)<=reach-1.37)
  }
 }
}
const outer=forks[1],main=forkView(outer),ramp=forkView(null,outer.left)
assert.equal(approachWidth(main,-240),0)
assert.equal(approachWidth(main,-40),4.5)
assert.equal(approachWidth(ramp,-40),0)
assert.equal(follow(outer,outer.at-2,outer.at,-4),undefined)
for(const side of [-1,1]){
 assert.equal(onOtherLeg(main,side*2),false)
 assert.equal(onOtherLeg(ramp,side*2),true)
 assert.equal(grade(main,0,side),0)
 assert.equal(grade(main,380,side),0)
 for(let m=0;m<=380;m++){
  assert.equal(grade(main,m,side),grade(ramp,m,side))
  assert(Math.abs(grade(main,m+1,side)-grade(main,m,side))<.06)
 }
}
assert(grade(main,150,1)>grade(main,150,-1))
assert(onOtherLeg(main,-2,0))
assert(!onOtherLeg(ramp,-2,0))
assert(!onOtherLeg(main,-2,2))
assert(onOtherLeg(ramp,-2,2))
