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

import {entranceInfo} from './etc.js'
import {rampType} from './interchanges.js'
const kosuge=routes[1].ev.find(e=>e[1]==='小菅')
for(const rev of [true,false]){
 const type=rampType(routes[1],kosuge[1],kosuge[0],rev,kosuge[10])
 assert.equal(type,rev?'entry':'exit')
 const site=entranceInfo('C2','小菅',kosuge[0],rev,type)
 const {boards,ramps}=junctions([[1000,'小菅','Kosuge','C2',0,'','',null,null,type,site]],2000,false)
 assert.equal(boards.at(-1).badge,'C40')
 assert.equal(boards.at(-1).hint.includes('ETC'),rev)
 assert.equal(ramps[0].etc,rev)
 assert.equal(ramps[0].toll,rev)
}
assert(entranceInfo('C2','新木場',55000,true,'entry').etc)
assert(!entranceInfo('C1','銀座',11400,true,'entry'))
assert(!entranceInfo('C1','芝公園',0,false,'exit'))
const entry=entranceInfo('6M','向島',0,false,'both')
const pair=junctions([[1200,'向島 出入口','Mukojima','6M',0,'','',null,null,'both',entry]],2500,false)
assert.deepEqual(pair.ramps.map(r=>r.etc),[false,true])
