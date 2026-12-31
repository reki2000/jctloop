import assert from 'node:assert/strict'
import * as T from 'three'
import {korakuen,hill} from './korakuen.js'
import {streetLevel} from './street-profile.js'
import {buildRoadMap} from './road-map.js'
import network from './data/network.json' with {type:'json'}

assert.equal(hill(452,-2775),0)
assert.equal(hill(635,-2775),14.2)
const o=new T.Object3D(),track=new T.Group(),parts=[]
korakuen({o,track,piece(){
 o.updateMatrix()
 assert.ok(o.matrix.elements.every(Number.isFinite))
 if(o.position.y+o.scale.y/2<streetLevel||o.position.y-o.scale.y/2>streetLevel+5)return
 parts.push([o.position.clone(),o.scale.clone(),o.quaternion.clone().invert()])
}})
assert.equal(track.children.length,3)
for(const m of track.children)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
for(const road of buildRoadMap(network)){
 if(!['HAKU','KASU','SOTO'].includes(road.code))continue
 const hits=new Set()
 for(let i=1;i<road.path.length;i++)for(let j=0;j<12;j++){
  const [x,z]=road.path[i].map((v,k)=>T.MathUtils.lerp(road.path[i-1][k],v,j/12))
  if(x<0||x>740||z> -2350||z< -3500)continue
  for(const [pos,size,q] of parts){
   const a=new T.Vector3(x,streetLevel+2.5,z).sub(pos).applyQuaternion(q)
   if(Math.abs(a.y)>size.y/2+2.5)continue
   if(Math.hypot(Math.max(0,Math.abs(a.x)-size.x/2),Math.max(0,Math.abs(a.z)-size.z/2))<19)
    hits.add([Math.round(pos.x),Math.round(pos.z)].join(','))
  }
 }
 assert.deepEqual([...hits],[],road.code+' district clearance')
}
