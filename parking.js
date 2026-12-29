import {carriageway} from './cross-section.js'
import {pose} from './ramp-traffic.js'

const {lane}=carriageway
// Urayasu uses the linked exit/entry deck. The local street is omitted.
export const isUrayasu=event=>event?.[3]==='B'&&event[9]==='both'&&event[1].split(' ')[0]==='浦安'
export function urayasuStart(road,reverse){
 const [m]=road.ev.find(e=>e[1]==='浦安')
 return (reverse?(road.path.length-1)*25-m:m)-750
}

// Use the same wheel path as ramp traffic, including the lowered deck.
export function parkingAccess(stop,trips){
 if(!stop)return null
 const trip=trips.find(p=>p.a===stop[0]-48&&p.b!=null)
 if(!trip)return null
 // Reserve the short single lane for the player.
 trip.used=true
 const car={x:-lane,trip}
 const point=d=>pose(car,0,()=>0,d)
 let selected=false,entry=-lane
 return {
  stop,point(d){
   const p=point(d)
   p.x+=(entry+lane)*Math.max(0,Math.min(1,1-(d-trip.a)/45))
   return p
  },
  enter(before,after,x){
   if(selected||before>=trip.a||after<trip.a||x> -2.8)return false
   entry=x
   selected=true
   return true
  },
  active(d){return selected&&d>=trip.a&&d<trip.b},
  speed(d,v,dt){
   const limit=d<trip.b-90?8.33:18
   const decel=Math.max(12,(v*v-limit*limit)/Math.max(2,2*(trip.a+115-d)))
   return Math.min(v,Math.max(limit,v-decel*dt))
  }
 }
}
