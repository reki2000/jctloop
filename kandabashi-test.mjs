import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {kandabashi} from './junction-build.js'
import {approaches,follow} from './takebashi.js'
import {forkView,constrain,onOtherLeg} from './fork-width.js'
import {junctions} from './junctions.js'

const n=JSON.parse(readFileSync('public/network.json'))
const orig=JSON.stringify(n)
const outer=approaches(n)[1]
for(const historic of [false,true]){
 const f=kandabashi(n,historic),view=forkView(f)
 assert.equal(f.rid,outer.rid)
 assert.equal(f.rev,outer.rev)
 assert(f.at-outer.at>800)
 assert.equal(follow(outer,outer.at-1,outer.at,2),undefined)
 assert.equal(view.closed,!historic)
 const before=[f.at,f.name,'Kandabashi JCT','C1',,,,f.ja,f.en,'choice',{closed:f.closed}]
 const {boards,ramps}=junctions([before],f.at+500,false)
 assert.equal(ramps.length,0)
 assert.equal(boards.length,3)
 assert(boards.every(b=>b.arrow===(historic?'↗':'↑')))
 for(const x of [-3,-2,0,2,3]){
  const link=follow(f,f.at-1,f.at+9,x)
  assert.equal(!!link,historic&&x>0)
  assert.equal(onOtherLeg(view,x),!!link)
  if(!historic)for(let m=0;m<230;m++)assert.equal(constrain(view,f.at+m,x),x)
  if(link){
   assert.equal(n[link.rid].code,'Y')
   assert.equal(link.start,0)
   assert.deepEqual(link.path.slice(0,2),link.alt.slice(0,2))
   assert.equal(forkView(null,link).own,1)
   for(let i=1;i<13;i++){
    const distance=Math.hypot(...link.path[i].map((v,k)=>v-link.path[i-1][k]))
    assert(distance>18&&distance<31,distance)
   }
  }
 }
}
assert.equal(orig,JSON.stringify(n))
