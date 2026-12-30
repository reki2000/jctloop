import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import roads from './data/network.json' with {type:'json'}
import {score,renderScore} from './road-music.js'

const songs=new Set()
for(const code of [...roads.map(r=>r.code),'ALPS','HR']){
 const night=score(code,false),day=score(code,true)
 assert.deepEqual(night.notes,day.notes)
 assert.equal(night.name,day.name)
 assert.notEqual(night.bpm,day.bpm)
 for(const {name,...music} of [night,day]){
  assert.equal(music.notes.length,8)
  assert(music.notes.every(Number.isInteger))
  const key=JSON.stringify(music)
  assert(!songs.has(key),'Duplicate score for '+code)
  songs.add(key)
 }
}
const pcm=readFileSync('public/beat.bin')
const kit=Float32Array.from(new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2),x=>x/32768)
assert(kit.some(x=>Math.abs(x)>.01))
for(const [code,day] of [['SHOWA',false],['ROPP',true],['K1',false],['B',true]]){
 const music=score(code,day)
 const {left,right,rate}=renderScore(music,kit)
 assert.equal(left.length,128*Math.round(rate*60/music.bpm))
 assert.equal(left.length,right.length)
 assert(left.some((v,i)=>v!==right[i]))
 for(const samples of [left,right]){
  let peak=0,sum=0
  for(const v of samples){
   peak=Math.max(Math.abs(v),peak)
   sum+=v*v
  }
  assert(peak<1&&sum/samples.length>.001)
  assert(Math.abs(samples[0]-samples.at(-1))<.1)
 }
}
console.log(songs.size,'distinct road arrangements, stereo and loop checks passed')
