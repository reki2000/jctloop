import {carriageway} from './cross-section.js'
// Lane choice and following speed for the auto demo.
// Vehicles carry their drawn lateral position x and distance d.
export const playerCar={width:2,length:4.7}
const {lane:centre}=carriageway,lanes=[centre,-centre],steering=5.4

const overlaps=(car,x)=>Math.abs(car.x-x)<(car.width+playerCar.width)/2+.3
const bumper=(car,d)=>Math.abs(car.d-d)-(car.length+playerCar.length)/2

// Fastest speed from which the player can still settle in behind the traffic.
function follow(cars,d,at,brake){
 let cap=Infinity
 for(const car of cars){
  if(car.d<=d||!at(car))continue
  const gap=bumper(car,d)-5
  cap=Math.min(cap,gap>0?car.v+Math.sqrt(1.5*brake*gap):Math.max(0,car.v-2+gap))
 }
 return cap
}

// Seconds to look for a way round before driving straight through a car.
const patienceAt=v=>Math.min(1.2,36/Math.max(1,v))
export function createAvoidance(){
 let lane=null,stuck=0
 const through=new Set()
 // want: lane required by the route. room: metres left until it must be taken.
 // hold: no overtaking here, such as within a junction or on a ramp.
 // Cars need a stable id, so that the one driven through can be told apart.
 return ({d,x,v,limit,brake,want=centre,room=Infinity,hold=false,dt=0,cars})=>{
  const solid=cars.filter(c=>{
   if(!through.has(c.id))return true
   if(bumper(c,d)<1||c.d>d&&c.d<d+900)return false
   through.delete(c.id)
   return true
  })
  const free=target=>Math.min(limit,follow(solid,d,c=>overlaps(c,target),brake))
  // Everything beside or closing from behind must leave room to move across.
  const clear=target=>solid.every(c=>{
   if(!overlaps(c,target))return true
   const gap=bumper(c,d)
   if(c.d<=d)return gap>4+Math.max(0,c.v-v)*2.5
   return gap>5
  })&&free(target)>=Math.min(limit,v)-1
  // Distance covered while going round the car in front and back again.
  const detour=other=>{
   const ahead=solid.filter(c=>c.d>d&&overlaps(c,lane)).sort((a,b)=>a.d-b.d)[0]
   if(!ahead)return 0
   const speed=free(other),gain=speed-ahead.v
   return gain<1?Infinity:speed*((bumper(ahead,d)+ahead.length+playerCar.length+8)/gain+1.5)
  }
  const near=room<Math.max(320,v*6)
  if(lane===null||room<=0||!lanes.includes(lane)&&lane!==want)lane=want
  const settled=Math.abs(x-lane)<.35
  if(lane!==want&&(hold||near)&&clear(want))lane=want
  else if(!hold&&room>0){
   for(const other of lanes)if(other!==lane&&settled&&clear(other)){
    // Pass whatever holds the car up, even slightly, if there is room for it
    // before the fork. Return to the preferred lane once it is as quick.
    const gain=free(other)-free(lane)
    if(gain>1.2&&(other===want||detour(other)<room)||other===want&&gain>=-.5){lane=other;break}
   }
  }
  // Ignore the car being passed only when the player clears it in time.
  const across=Math.abs(x-lane)
  const blocks=c=>{
   if(overlaps(c,lane))return true
   if(!overlaps(c,x))return false
   const need=(c.width+playerCar.width)/2+.3-Math.abs(c.x-x)
   const time=.3+need/steering
   return across<.05||bumper(c,d)-2<Math.max(0,v-c.v)*time
  }
  let cap=follow(solid,d,blocks,brake)
  // Boxed in with no way round: rather than crawl along, drive through.
  stuck=Math.max(0,stuck+(cap<limit-1&&cap<v+12?dt:-dt))
  const patience=patienceAt(v)
  if(stuck>patience||solid.some(c=>c.d>d&&bumper(c,d)<0&&blocks(c))){
   const open=solid.filter(c=>!(c.d>d&&blocks(c)&&follow([c],d,()=>true,brake)<Math.min(limit,v+30)))
   for(const c of solid)if(!open.includes(c))through.add(c.id)
   stuck=0
   cap=follow(open,d,blocks,brake)
  }
  return {lane,cap}
 }
}
