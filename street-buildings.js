import {streetLevel} from './street-profile.js'
import data from './street-footprints.json' with {type:'json'}
import {area,inside} from './rooftops.js'
import {projectMetres} from './geography.js'

const cache=new WeakMap()
export const hasFrontage=code=>Object.hasOwn(data,code)

// Use the entire reference line so both directions and streaming windows
// agree on a building's elevation and on which face looks onto the street.
export function streetBuildings(road){
 if(cache.has(road))return cache.get(road)
 const path=road.path
 const segments=path.slice(1).map(([c,d],i)=>{
  const [a,b]=path[i],u=c-a,v=d-b
  return {a,b,u,v,i,len2:u*u+v*v||1}
 })
 function nearest(x,z){
  let distance=Infinity,point
  for(const {a,b,u,v,i,len2} of segments){
   const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/len2))
   const X=a+t*u,Z=b+t*v,r=(X-x)**2+(Z-z)**2
   if(r<distance){distance=r;point={x:X,z:Z,station:(i+t)*25,y:streetLevel+.16,distance:Math.sqrt(r)}}
  }
  return point
 }
 const sites=data[road.code].map(([height,...coords])=>{
  const ring=[]
  for(let i=0;i<coords.length;i+=2)ring.push(projectMetres([coords[i],coords[i+1]]))
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
  const front=nearest(x,z)
  // Missing tower matches have no surveyed height. Estimate by footprint.
  const tall=height||3.3*Math.min(8,Math.max(2,Math.round(Math.sqrt(area(ring))/3)))
  return {x,z,ring,front,height:Math.max(6,tall)}
 })
 const result={sites,nearest}
 cache.set(road,result)
 return result
}

// The ramp centre is sampled at up to 10 m intervals. Include long sides
// whose corners both lie outside the swept lane.
export function nearRamp(ring,{x,z}){
 if(inside(ring,x,z))return true
 return ring.some(([a,b],i)=>{
  const [c,d]=ring[(i+1)%ring.length],u=c-a,v=d-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  return (a+t*u-x)**2+(b+t*v-z)**2<64
 })
}
