import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {westernEvents} from './west.js'
import {restStops} from './rest.js'

const [path,cuts]=JSON.parse(readFileSync(new URL('./public/west.json',import.meta.url)))
const cues=westernEvents()
const suita=cues.find(e=>e[1]==='吹田JCT')
assert.equal(suita[0],cuts[2])
assert.equal(suita[3],'E2A')
assert.ok(!restStops(5).some(([,name])=>name==='吹田SA'))
assert.ok(cues.every((e,i)=>e[0]>(cues[i-1]?.[0]??0)&&e[0]<(path.length-1)*75))
assert.ok(cues.filter(e=>e[1].includes('JCT')).every(e=>e[5]&&e[6]))
for(let i=1;i<path.length-1;i++){
 const [x,y]=path[i], [a,b]=path[i-1], [p,q]=path[i+1]
 // A reversed segment or U-turn indicates that we followed an interchange
 // spur back onto the through carriageway.
 assert.ok(Math.hypot(x-a,y-b)>50,'short segment at '+i*75)
 assert.ok((x-a)*(p-x)+(y-b)*(q-y)>0,'reversed segment at '+i*75)
}
console.log('Western course continuity and interchange checks passed')
