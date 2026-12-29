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
const routes=JSON.parse(readFileSync('data/network.json'))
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
for(const [code,name,rev,number] of [['7','小松川',true,'703'],['C2','中環小松川',false,'C45']]){
 const r=routes.find(r=>r.code===code)
 const row=r.ev.find(e=>e[1]===name)
 for(const reverse of [rev,!rev]){
  const kind=rampType(r,name,row[0],reverse,row[10])
  if(!kind){assert.equal(number,'C45');assert.notEqual(reverse,rev);continue}
  const site=entranceInfo(code,name,row[0],reverse,kind)
  const model=junctions([[1500,name,row[2],code,0,'','',null,null,kind,site]],3000,false)
  assert.equal(model.boards.at(-1).badge,number)
  assert.equal(model.ramps[0].approach,reverse===rev?number:undefined)
 }
}

// Exit numbers stay on advance signs even when the distance replaces the badge.
for(const [code,name,reverse,id] of [['C1','神田橋',true,'29'],['5','西神田',false,'501'],['5','早稲田',false,'503']]){
 const info=entranceInfo(code,name,0,reverse,'exit')
 const {boards}=junctions([[500,name+' 出口',name,code,,,,,,'exit',info]],900,false)
 assert.deepEqual(boards.map(b=>b.exitNumber),[id,id])
 assert.equal(boards[0].badge,'300 m')
}

import {advanceSign,directionSign,exitSign,takebashi} from './guide-signs.js'
const labels=[],angles=[]
const ctx=new Proxy({
 fillText(label){labels.push(label)},
 rotate(angle){angles.push(angle)}
},{get:(target,key)=>target[key]??(()=>{})})
advanceSign(ctx,takebashi,-1,'500 m')
assert.deepEqual(angles.map(Math.sign),[-1,0])
for(const label of ['北池袋','神田橋','C1','5','500 m'])assert(labels.includes(label))
labels.length=0
directionSign(ctx,takebashi[0],-1,true)
assert(labels.includes('E17')&&labels.includes('関越道')&&!labels.includes('箱崎'))
labels.length=0
directionSign(ctx,takebashi[1],1,false)
assert(labels.includes('6')&&labels.includes('箱崎')&&!labels.includes('関越道'))
labels.length=0
exitSign(ctx,'西神田 出口','Nishikanda Exit','501','300 m')
assert.deepEqual(labels,['西神田','Nishikanda','出口  501','300 m'])

import {hakoPanel,hakoInbound} from './guide-signs.js'
import {curveWall} from './curve-panels.js'
import {sections} from './junction-data.js'
for(const side of [-1,0,1]){
 labels.length=0
 hakoPanel(ctx,side)
 const expected=side<0?['9','B','湾岸線']:side>0?['6','C1','銀座']:['箱 崎','Hakozaki','JCT']
 for(const label of expected)assert(labels.includes(label))
}
labels.length=0
advanceSign(ctx,hakoInbound,-1,'500 m')
assert(labels.every(s=>!String(s).includes('undefined')))
const screens=Object.entries(sections).filter(([,s])=>s.screen)
assert.equal(screens.length,2)
for(const [section,{screen:spec}] of screens){
 let bars=0
 curveWall(spec,(m,x,y)=>({m,x,y}),(p,q,w,h,l,color,angle)=>{
  assert(q.m>p.m&&p.y-h/2>=.75)
  assert(p.x-w/2>=0,section)
  if(angle)bars++
 })
 assert.equal(bars,2*Math.ceil((spec.end-spec.start)/spec.spacing))
}

import {edoPanel,edoInbound} from './guide-signs.js'
for(const side of [-1,0,1]){
 labels.length=angles.length=0
 edoPanel(ctx,side)
 const expected=side<0?['C1','銀座','1','横浜','Rainbow Bridge']:side>0?['C1','神田橋','5','北池袋','中央道']:['江戸橋','Edobashi','JCT']
 for(const label of expected)assert(labels.includes(label))
 assert.deepEqual(angles.map(Math.sign),side?[side<0?-1:0]:[])
}
labels.length=angles.length=0
advanceSign(ctx,edoInbound,-1,'150 m')
assert.deepEqual(angles.map(Math.sign),[-1,0])
for(const label of ['銀座','神田橋','150 m'])assert(labels.includes(label))

import {edoRingPanel} from './guide-signs.js'
for(const outer of [true,false])for(const side of [-1,0,1]){
 labels.length=angles.length=0
 edoRingPanel(ctx,side,outer)
 const expected=!side?['江戸橋','Edobashi','JCT']:outer?
  side<0?['6','9','7','B','箱崎']:['C1','1','11','2','銀座']:
  side<0?['C1','神田橋','1','上野']:['9','湾岸線','6','箱崎']
 for(const label of expected)assert(labels.includes(label))
 assert.deepEqual(angles,side?[outer?side*.46:Math.PI]:[])
}

// The rotary owns 601/602. A second generic ramp intersects its exit.
const hako=junctions([[900,'601/602 箱崎 出入口','Hakozaki','6M',0,'','',null,null,'both']],2400,false)
assert.equal(hako.ramps.length,0)
assert(hako.boards.some(b=>b.j.includes('箱崎')))
