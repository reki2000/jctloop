import assert from 'node:assert/strict'
import {junctions} from './junctions.js'
import {municipalities} from './municipalities.js'
import {readFileSync} from 'node:fs'
const r=junctions([[1200,'港北PA','Kohoku PA','rest'],[800,'横浜市','Yokohama','town']],4800,true)
assert.deepEqual(r.ramps.map(x=>x.dir),[1,-1])
assert(r.open(1200)&&r.open(1490)&&!r.open(1320))
assert(r.boards.some(b=>b.pos===200&&b.badge==='1 km'))
assert(r.boards.some(b=>b.town))
assert(r.boards.some(b=>b.j.includes('出口合流')))
const routes=JSON.parse(readFileSync('public/network.json'))
for(const route of routes){
 for(const reverse of [true,false]){
 const rows=municipalities(6,route.code,reverse)
 assert(rows.every(([d],i)=>d>=0&&d<=(route.path.length-1)*25&&(!i||rows[i-1][0]<=d)))
 }
}
