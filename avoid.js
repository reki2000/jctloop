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

export function createAvoidance(){
 let lane=null
 // want: lane required by the route. hold: stay in it, near a junction.
 // must: the fork is imminent, so take the wanted lane regardless.
 return ({d,x,v,limit,brake,want=centre,hold=false,must=false,cars})=>{
  const free=target=>Math.min(limit,follow(cars,d,c=>overlaps(c,target),brake))
  // Everything beside or closing from behind must leave room to move across.
  const clear=target=>cars.every(c=>{
   if(!overlaps(c,target))return true
   const gap=bumper(c,d)
   if(c.d<=d)return gap>4+Math.max(0,c.v-v)*2.5
   return gap>5
  })&&free(target)>=Math.min(limit,v)-1
  if(lane===null||must||!lanes.includes(lane)&&lane!==want)lane=want
  const settled=Math.abs(x-lane)<.35
  if(hold)lane=lane===want||clear(want)?want:lane
  else{
   for(const other of lanes)if(other!==lane&&settled&&clear(other)){
    // Pass whatever holds the car up, even slightly. Return to the
    // preferred lane once it is as quick as this one.
    const gain=free(other)-free(lane)
    if(gain>1.2||other===want&&gain>=-.5)lane=other
   }
  }
  // Ignore the car being passed only when the player clears it in time.
  const across=Math.abs(x-lane)
  const cap=follow(cars,d,c=>{
   if(overlaps(c,lane))return true
   if(!overlaps(c,x))return false
   const need=(c.width+playerCar.width)/2+.3-Math.abs(c.x-x)
   const time=.3+need/steering
   return across<.05||bumper(c,d)-2<Math.max(0,v-c.v)*time
  },brake)
  return {lane,cap}
 }
}
