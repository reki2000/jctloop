import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {takebashi,chooseFive} from './takebashi.js'
import {junctions} from './junctions.js'
const network=JSON.parse(readFileSync('public/network.json'))
const original=JSON.stringify(network)
const {target,branch,straight,at}=takebashi(network)
assert.equal(network[target].code,'5')
assert.deepEqual(branch.slice(0,2),straight.slice(0,2))
assert.deepEqual(branch.slice(13),network[target].path.slice(13))
assert.equal(JSON.stringify(network),original)
for(let i=1;i<=13;i++){
 const delta=branch[i].map((x,k)=>x-branch[i-1][k])
 assert(Math.abs(Math.hypot(...delta)-25)<6)
}
for(const step of [.01,1,11.18]){
 assert(chooseFive(at-step,at,2,at))
 assert(!chooseFive(at-step,at,-2,at))
 assert(!chooseFive(at-step,at,0,at))
 assert(!chooseFive(at,at+step,2,at))
}
const {boards,ramps}=junctions([[at,'竹橋JCT','Takebashi','C1',,,,,,'choice']],4000,false)
assert.equal(ramps.length,0)
assert.deepEqual(boards.map(b=>at-b.pos),[500,150,40])
