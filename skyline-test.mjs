import {bridges,bridgeElevation} from './waterfront.js'
import {riverEvents} from './rivers.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sites,skyline} from './landmarks.js'
import {rotary,rotaryEvents} from './hakozaki.js'
import {facilities} from './facilities.js'
import {entranceInfo} from './etc.js'
import roads from './public/network.json' with {type:'json'}
const scene=new T.Scene(),update=skyline(scene)
update('network',new T.Vector3(),1)
for(const [i,g] of scene.children.entries()){
 const [name,,x,z,h]=sites[i]
 assert.deepEqual(g.position.toArray(),[x,-14,z])
 const bounds=new T.Box3().setFromObject(g)
 assert.ok(Math.abs(bounds.max.y+14-h)<1,name)
}
update('west',new T.Vector3(),0)
assert(scene.children.every(g=>!g.visible))
assert.deepEqual(rotary.path[0],rotary.path.at(-1))
let area=0
for(let i=1;i<rotary.path.length;i++){
 const [x,z]=rotary.path[i-1],[u,v]=rotary.path[i]
 area+=x*v-z*u
 assert(Math.abs(Math.hypot(x-u,z-v)-25)<.5)
}
assert(area>0)
assert.deepEqual(rotaryEvents().filter(e=>/^60/.test(e[1])).map(e=>e[1].slice(0,3)),['601','604','603','604','602'])
assert.equal(entranceInfo('6M','箱崎',0,false,'exit').number,'602')
for(const [code,m,x,z] of [['B',16500,-6886,25044],['B',19650,-4563,23064],['11',1500,1232,4841]]){
 const {path}=roads.find(r=>r.code===code)
 const [u,v]=path[m/25],length=(path.length-1)*25
 assert(Math.hypot(u-x,v-z)<25)
 for(const rev of [true,false])assert.equal([...facilities(code,length,rev),...riverEvents(code,length,rev)].filter(e=>e[0]===(rev?length-m:m)).length,1)
}
console.log('Rotary, skyline and bridge stations passed')
for(const [code,spans] of Object.entries(bridges)){
 for(const [mid,span,,deck] of spans){
  for(const s of [-1,1])assert.equal(bridgeElevation(code,mid+s*span/2,0),deck-12)
 }
 for(let m=0;m<22000;m+=25)assert(Math.abs(bridgeElevation(code,m,0)-bridgeElevation(code,m+25,0))<1.7)
}
