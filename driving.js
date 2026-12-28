import {carriageway} from './cross-section.js'
import {speedCap,stream} from './ramp-traffic.js'
const ratios=[4.2,2.93,2.14,1.64,1.32,1.08,.9]
export function powertrain(){
 let gear=0,shift=0,rpm=880,load=0
 return (dt,v,gas,brake)=>{
  const input=v*60*3.45/(2*Math.PI*.345)
  shift=Math.max(0,shift-dt)
  const prev=gear
  if(!shift){
   if(input*ratios[gear]>(gas?7350:5100)&&gear<6)gear++
   else if(gear&&input*ratios[gear-1]<(gas?6100:3900))gear--
  }
  if(prev!==gear)shift=.24
  const pull=brake?0:gas?1:.19
  load+=(shift>.12?-load:pull-load)*(1-Math.exp(-dt*13))
  const coupled=input*ratios[gear]
  const target=Math.min(7950,Math.max(880+load*1500,coupled))
  rpm+=(target-rpm)*(1-Math.exp(-dt*14))
  return {gear:v>.05?gear+1:0,load,rpm}
 }
}
// Vehicle kinds of the twelve cars in the pool. Trucks cannot use the ramps,
// so their places are fixed to leave a compact car near every entrance.
export const lineup=[0,1,2,3,4,5,0,6,2,3,4,5]
export function populate(d,auto,sizes){
 return Array.from({length:12},(_,i)=>{
  const [width,length]=sizes[lineup[i]]
  const cruise=[25,21,23,27,20,31,29,22,24,26,21,32][i]
  return {width,length,cruise,x:auto||i%2===0?-carriageway.lane:carriageway.lane,v:cruise,d:d+23+i*(auto?59:45),stop:false}
 })
}
export function recycle(a,cars,d){
 a.trip=null;a.reserved=false
 a.d=Math.max(d+480,...cars.filter(b=>b!==a&&a.x===b.x).map(b=>b.d+80+a.length))
 a.v=a.cruise
}
// The player cannot pass while one car drives in front and another holds the
// next lane, or while a junction ahead keeps the player in lane (held). The
// one in front then pulls away until there is room.
export function yielding(cars,player){
 const swift=new Map()
 if(!player||player.v<8)return swift
 const own=a=>Math.abs(a.x-player.x)<1.9
 const ahead=cars.filter(a=>!a.trip&&own(a)&&a.d>player.d&&a.d<player.d+110)
 if(!ahead.length)return swift
 const front=Math.min(...ahead.map(a=>a.d))
 const beside=player.held?ahead[0]:cars.find(b=>!b.trip&&!own(b)&&b.d>player.d-16&&b.d<front+22)
 if(beside)for(const a of ahead)swift.set(a,Math.min(40,Math.max(a.cruise,beside.cruise)+8))
 return swift
}
// Process leaders before followers. A hard bound also protects against long frames.
export function advance(cars,d,dt,gates=[],player=null){
 for(const a of cars)if(a.d<d-35||a.d>d+1150||(a.trip?.b===null&&a.d>=a.trip.end-8))recycle(a,cars,d)
 const leaders=new Map(),swift=yielding(cars,player)
 for(const a of [...cars].sort((a,b)=>b.d-a.d)){
  const key=stream(a,cars,player)
  const front=leaders.get(key)
  const wish=swift.get(a)
  let accel=wish?3.4*(1-(a.v/wish)**4):1.7*(1-(a.v/a.cruise)**4),limit=Infinity
  // The auto demo also occupies its lane, so vehicles behind it keep back.
  if(player?.blocks&&a.d<player.d&&player.blocks(a)){
   const gap=player.d-a.d-(player.length+a.length)*.5
   // One the demo is just driving through carries on as before.
   if(gap>0){
    const desired=4+Math.max(0,a.v+a.v*(a.v-player.v)/4.5)
    accel-=1.7*(desired/Math.max(1,gap))**2
    limit=Math.max(a.d,player.d-(player.length+a.length)*.5-2)
   }
  }
  if(front){
   const gap=front.d-a.d-(front.length+a.length)*.5
   const desired=5+Math.max(0,a.v*1.5+a.v*(a.v-front.v)/4.5)
   accel-=1.7*(desired/Math.max(1,gap))**2
   limit=Math.min(limit,front.d-(front.length+a.length)*.5-5)
  }
  if(a.trip&&a.trip.b!==null&&a.d>a.trip.end+120){a.trip=null;a.reserved=false}
  if(a.trip&&key===a.trip&&a.trip.b!==null){
   const stop=a.trip.b-56
   limit=Math.min(limit,stop,a.d+dt*Math.sqrt(Math.max(0,10*(stop-a.d))))
  }
  if(a.trip)limit=Math.min(limit,a.d+speedCap(a.trip,a.d)*dt)
  for(const gate of gates){
   const gap=gate-a.d
   if(gap>=-12&&gap<200)limit=Math.min(limit,a.d+dt*Math.sqrt(28+7*Math.max(0,gap-16)))
  }
  a.stop=limit<a.d+a.v*dt||accel<-.65
  a.v=Math.max(0,Math.min(a.v+Math.max(-7,accel)*dt,(limit-a.d)/Math.max(dt,.001)))
  a.d=Math.min(limit,a.d+a.v*dt)
  leaders.set(key,a)
 }
}

// Lead the player through the lower deck with two compact vehicles.
// Keep their fleet indices across the join so their bodies don't change.
export function rotaryTraffic(d,auto,sizes){
 const speed=(auto?35:40)/3.6
 return populate(d,auto,sizes).slice(0,2).map((car,i)=>({
  ...car,d:d+30+46*i,x:-carriageway.lane,cruise:i?speed:speed*1.08,v:speed
 }))
}
export function mergeRotaryTraffic(cars,shift,d,auto,sizes){
 const flow=populate(d,auto,sizes)
 let tail=d
 for(const [i,car] of cars.entries()){
  car.d+=shift
  car.cruise=flow[i].cruise
  flow[i]=car
  tail=Math.max(tail,car.d)
 }
 // Reserve the space ahead of the merging pair before adding mainline traffic.
 for(const car of flow.slice(cars.length)){
  car.d=Math.max(car.d,tail+55)
  tail=car.d
 }
 return flow
}
