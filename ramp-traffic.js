import {carriageway} from './cross-section.js'
import {trafficX} from './lanes.js'
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const boothAt=118
// One cross section for pavement, parapets, booth placement and wheel paths.
// The inner edge overlaps the main deck until the gore starts at 60 metres.
export function crossSection(u,linked){
 const t=ease((u-60)/53)
 const tail=linked?0:Math.max(0,u-128)
 return {edge:-4.66-7.8*t-.0018*tail*tail,width:4.6*ease(u/46),height:-1.65*t-.0009*tail*tail}
}
export function itineraries(ramps,tunnels=[]){
 const paths=[]
 for(const r of ramps){
  if(r.blocked||r.linked&&r.dir<0)continue
  const a=r.dir>0?r.from:null,b=r.linked?r.from+2*r.length:r.dir<0?r.from:null
  const start=a??b-r.length,end=b??a+r.length
  if(!r.portal&&tunnels.some(([lo,hi])=>hi>=start&&lo<=end))continue
  if(paths.some(p=>p.end>start-45&&p.start<end+45))continue
  const gates=[]
  if(r.toll)gates.push(r.dir>0?start+boothAt:end-boothAt)
  if(r.linked&&r.returnToll)gates.push(end-boothAt)
  paths.push({a,b,start,end,gates})
 }
 return paths
}
export function pose(car,index,extra,d=car.d){
 const lane=trafficX(car,extra(d),index)
 const path=car.trip
 if(!path)return {x:lane,y:0,signal:0}
 const out=path.a===null?Infinity:d-path.a
 const back=path.b===null?Infinity:path.b-d
 const u=Math.min(out,back)
 const {edge,width,height}=crossSection(u,path.a!==null&&path.b!==null)
 const outside=-carriageway.lane-extra(d)
 const approach=ease((u+120)/110)
 const base=lane+(outside-lane)*approach
 const blend=ease((u-1)/52)
 return {x:base+(edge-width/2-extra(d)-base)*blend,y:height,signal:u> -75&&u<82?(out<back?-1:1):0}
}
// Use a vehicle
// outside the view for an entry, never teleport a visible mainline vehicle.
export function dispatch(paths,cars,d,v){
 for(const p of paths){
  if(p.used||p.end<d-30||p.start>d+700)continue
  const spare=cars.find(c=>!c.trip&&c.x<0&&c.length<6&&(c.d>d+460||c.d<d-18))
  if(p.a===null){
   if(p.end<d+55||p.end>d+590)continue
   // In manual mode the last visible left-lane vehicle may be a truck.
   // An unseen compact from the other lane can enter independently.
   const car=spare||cars.find(c=>!c.trip&&c.length<6&&c.d>d+460)
   if(!car)continue
   const target=p.end-Math.min(165,46+5200/Math.max(12,v))
   for(let k=0;k<=120;k+=5){
    const m=target+(k%10===0?k:-k)
    if(m<p.start+12||m>p.end-65||m<d+25)continue
    car.x=-carriageway.lane;car.reserved=false;car.d=m;car.v=p.gates.length?5:13;car.trip=p;p.used=true;break
   }
  }else{
   const arrival=p.start+55-(p.start+20-d)*16/Math.max(16,v)
   const car=cars.find(c=>!c.trip&&c.x<0&&c.length<6&&c.d>=p.start-135&&c.d<p.start-80)
   if(car&&arrival<p.start-60){car.trip=p;p.used=true;continue}
   if(spare&&p.start-d>465&&p.start-d<595){
    const target=Math.max(p.start-185,Math.min(p.start+30,arrival))
    for(let k=0;k<160;k+=8){
     const m=target+(k%16===0?k:-k)
     if(m<d+455||m>p.start+35||cars.some(c=>c!==spare&&c.x<0&&Math.abs(c.d-m)<23))continue
     spare.d=m;spare.v=16;spare.trip=p;p.used=true;break
    }
   }
   if(!p.used&&car&&p.start-d<455){car.trip=p;p.used=true}
  }
 }
}
export function speedCap(trip,d){
 let cap=Infinity
 if(trip.a!==null&&d<trip.start)cap=Math.sqrt(16**2+6*(trip.start-d))
 else if(trip.b===null||d<trip.end-45)cap=16
 for(const gate of trip.gates)if(d<=gate+7)cap=Math.min(cap,Math.sqrt(25+6*Math.max(0,gate-d-7)))
 return cap
}

// Fully separated cars queue on the service road. A merging car reserves
// a mainline gap while the parapet is still between the two streams.
export function mergeConflict(car,other,canYield=false){
 const delta=other.d-car.d
 const closing=delta<0?other.v-car.v:car.v-other.v
 const gap=Math.abs(delta)-(car.length+other.length)/2
 if(canYield){
  // A following AI vehicle can yield once the entrant joins its queue.
  // Leave braking distance for the closing speed at 4 m/s².
  return gap<12+Math.max(0,closing)**2/8
 }
 // Check the closing distance while the taper still separates the lanes.
 const horizon=Math.min(4,(car.trip.b-car.d)/Math.max(8,car.v))
 return gap<Math.max(15,other.v*1.1,8+Math.max(0,closing)*horizon)
}
export function stream(car,cars,player){
 const p=car.trip
 if(!p)return car.x
 if(p.a!==null&&car.d<p.a+61)return car.x
 if(p.b===null)return p
 if(car.d>=p.b-77){
  if(!car.reserved){
   const blocked=player&&player.x<.4&&mergeConflict(car,player)
   car.reserved=!blocked&&!cars.some(b=>b!==car&&b.x===car.x&&mergeConflict(car,b,true))
  }
  if(car.reserved)return car.x
 }
 return p
}
