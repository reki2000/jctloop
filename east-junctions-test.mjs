import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {eastJunctions,upcoming,activate} from './east-junctions.js'
import {kandabashi} from './kandabashi.js'
import {follow} from './takebashi.js'
import {decks} from './carriageways.js'
import {forkDeck,forkView} from './fork-width.js'
const n=JSON.parse(readFileSync('public/network.json')),original=JSON.stringify(n)
const east=eastJunctions(n),{edo,hako,edoUp,hakoUp}=east,k=kandabashi(n)
assert.deepEqual(upcoming(n,east,k,edo.rid,true,k.at-800),[k,edo])
assert.deepEqual(upcoming(n,east,k,edo.rid,false,0),[])
assert.deepEqual(upcoming(n,east,k,hako.rid,false,0),[hako])
assert.deepEqual(upcoming(n,east,k,hako.rid,true,0),[hakoUp,edoUp])
assert.deepEqual(upcoming(n,east,k,hako.rid,true,hakoUp.at+1),[edoUp])
assert(activate(edoUp)>hakoUp.at+300)
assert.equal(edoUp.left.rev,true)
assert.equal(edoUp.right.rev,false)
assert.equal(hakoUp.left.rev,false)
assert(activate(edo)>k.at+300)
assert(activate(hako)>300)
for(const [f,x,code] of [[edo,-2,'6M'],[edo,0,'C1'],[edo,2,'C1'],[hako,-2,'6M'],[hako,2,'9'],
 [hakoUp,-2,'9'],[hakoUp,2,'6M'],[edoUp,-2,'C1'],[edoUp,2,'C1']]){
 const src=n[f.rid].path.slice()
 if(f.rev)src.reverse()
 const start=f.at/25
 for(const step of [.01,1,11.18]){
  const link=follow(f,f.at-step,f.at,x)
  assert.equal(n[link?.rid??f.rid].code,code)
  assert.equal(follow(f,f.at,f.at+step,x),undefined)
  if(!link)continue
  assert.deepEqual(link.path.slice(0,2),src.slice(start,start+2))
  assert.equal(forkView(null,link).path.length,13)
  const destination=n[link.rid].path.slice()
  if(link.rev)destination.reverse()
  assert.deepEqual(link.path.slice(22),destination.slice(22))
  for(let i=1;i<=22;i++){
   const ds=Math.hypot(...link.path[i].map((v,j)=>v-link.path[i-1][j]))
   assert(ds>18&&ds<31,ds)
  }
 }
}
assert.equal(original,JSON.stringify(n))
const route=n[hakoUp.rid],layout=decks('6M',(route.path.length-1)*25,true,route.ev)
for(let d=hakoUp.at-400;d<hakoUp.at+400;d++){
 const raw=layout(d),deck=forkDeck({...raw},hakoUp,d)
 if(raw.x<10.7)assert(deck.other-deck.own>=raw.other-raw.own-1e-6)
 if(d>=hakoUp.at-160&&d<=hakoUp.at+50)assert(deck.other-deck.own>=10.4)
}
import {junctions} from './junctions.js'
const {boards}=junctions([[1000,'箱崎JCT','Hakozaki','6M',,,,hakoUp.ja,hakoUp.en,'choice'],[1020,'浜町入口','Hamacho','6M',,,,,,'entry']],1600,false)
assert.deepEqual(boards.filter(b=>b.direction&&b.j==='箱崎JCT').map(b=>b.pos),[500,850,960])
