import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {eastJunctions,upcoming,activate} from './east-junctions.js'
import {kandabashi} from './kandabashi.js'
import {follow} from './takebashi.js'
import {forkView} from './fork-width.js'
const n=JSON.parse(readFileSync('public/network.json')),original=JSON.stringify(n)
const east=eastJunctions(n),{edo,hako}=east,k=kandabashi(n)
assert.deepEqual(upcoming(n,east,k,edo.rid,true,k.at-800),[k,edo])
assert.deepEqual(upcoming(n,east,k,edo.rid,false,0),[])
assert.deepEqual(upcoming(n,east,k,hako.rid,false,0),[hako])
assert.deepEqual(upcoming(n,east,k,hako.rid,true,0),[])
assert(activate(edo)>k.at+300)
assert(activate(hako)>300)
for(const [f,x,code] of [[edo,-2,'6M'],[edo,0,'C1'],[edo,2,'C1'],[hako,-2,'6M'],[hako,2,'9']]){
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
