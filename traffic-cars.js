import {onOtherLeg} from './fork-width.js'
import {tex,glow} from './kit.js'
import {scene,cam,shadeCar} from './stage.js'
import {carriageway} from './cross-section.js'
import {wetTraffic} from './wet-traffic.js'
import {lineup} from './driving.js'
import {vehicle,dimensions,wheels} from './fleet.js'
import {trafficWheels} from './wheels.js'
import {footprint} from './garage.js'
const {laneWidth,lane:laneX}=carriageway

const rivals=Array.from({length:12},(_,i)=>{
 const group=vehicle(lineup[i],i>>1),[w,l]=dimensions[lineup[i]];scene.add(group)
 footprint(group,w,l)
 group.userData.indicators=[-1,1].map(side=>glow(group,side*w*.42,l>6?.78:.7,l/2+.09,.65,.48,0xff9d07))
 group.userData.lights=[-1,1].map(side=>glow(group,side*w*.36,l>6?.78:.7,l/2+.06,.82,.45,0xff2211))
 return group})
const incoming=Array.from({length:10},(_,i)=>{
 const r=vehicle(lineup[i+2],(i+2>>1)+3);scene.add(r)
 const [w,l]=dimensions[lineup[i+2]]
 footprint(r,w,l)
 for(let s of [-1,1])glow(r,w*.35*s,.69,-l/2-.06,1.65,.84,0xfff5db)
 return r
})
const rolling=trafficWheels(scene,8*(rivals.length+incoming.length))
const spray=wetTraffic(scene,tex,1+rivals.length+incoming.length)
for(const car of [...rivals,...incoming])shadeCar(car)

// Place the surrounding traffic, its lamps, rolling wheels and road spray.
export function drawTraffic(track,own,{d,v,brake,traffic,day,wet,elapsed,dt,localRain}){
 const {at,base,widen,rotaryPlate,L,alternatePoint}=track
 spray.begin();rolling.begin()
 spray.vehicle(own.player,own.width,own.length,v,brake,d,1,wet,day,elapsed,cam,localRain,0)
 incoming.forEach((r,i)=>{
  const dist=((i*75+160-(elapsed*25+d+base))%750+750)%750-55
  const z=d+dist,side=i%2?laneX+Math.min(widen(z),laneWidth*(i%3)):-laneX
  r.visible=!(track.street?.turn(z)<26)&&!track.oneWay&&!rotaryPlate&&dist<420&&dist>-20&&z<L
  if(r.visible){
   r.position.copy(at(z,side,.045,true,true))
   r.lookAt(at(z+2,side,.045,true,true))
   const kind=lineup[i+2],[w,l]=dimensions[kind]
   rolling.vehicle(r,wheels[kind],25,dt,cam)
   spray.vehicle(r,w,l,25,false,z,-1,wet,day,elapsed,cam,localRain,i+1)
  }
 })
 rivals.forEach((r,i)=>{
  const t=traffic[i]
  if(!t){r.visible=false;return}
  r.visible=!(track.street?.turn(t.d)<26)&&t.d>d-9&&t.d<d+450&&t.d<L+45
  if(track.fork?.passed&&t.d<track.split+300&&onOtherLeg(track.fork,t.x,i))r.visible=false
  if(!r.visible)return
  const place=alternatePoint||((m,x,h)=>at(m,x,h,false,true))
  r.position.copy(place(t.d,t.x,.035+(t.y||0),i))
  r.lookAt(place(t.d-2,t.rear?.x??t.x,.035+(t.rear?.y||0),i))
  const kind=lineup[i],[w,l]=dimensions[kind]
  rolling.vehicle(r,wheels[kind],t.v,dt,cam)
  spray.vehicle(r,w,l,t.v,t.stop,t.d,1,wet,day,elapsed,cam,localRain,incoming.length+i+1)
  for(const lamp of r.userData.lights)lamp.material.opacity=t.stop?1:.15+.28*(1-day)
  r.userData.indicators.forEach((lamp,k)=>lamp.visible=t.signal===(k?1:-1)&&elapsed%.72<.36)
 })
 spray.end();rolling.end()
}
