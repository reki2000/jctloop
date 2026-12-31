import {exposedRain} from './structures.js'
import {boso} from './boso.js'
import {skyline} from './landmarks.js'
import {pins} from './pins.js'
import {setFacadeLight} from './facade.js'
import {setWater} from './water.js'
import {matchesContinuation} from './road-window.js'
import {scene,cam,renderer,sunDirection,pace} from './stage.js'
import {lightTunnels} from './tunnel-light.js'
import {sunlight} from './sky.js'
import {cutGround} from './ground.js'
import {showCity,cullCity} from './town.js'
import {drive,reflect} from './garage.js'
import {drawTraffic} from './traffic-cars.js'
import {aim} from './camera.js'
import {surfaceWeather,lampLights} from './surfaces.js'
import {buildTrack,discardTrack} from './track.js'
import * as T from 'three'
export {city} from './town.js'
export {turntable} from './garage.js'
export {discardTrack}

// The road window on screen. The next one is built beside it and swapped in.
let active
export function createTrack(road,scenery){
 const track=new T.Group()
 return {track,steps:buildTrack(track,road,scenery)}
}
export function retainBranch(link,split){
 return active.select(link,split)
}
export function retainWrap(path,split){
 return split>=0&&split+225<=active.L&&
  matchesContinuation({path,start:0},m=>active.at(split+m))
}
export const at=(...args)=>(active.driveAt??active.at)(...args)
// True when a point moving along the visible track passed a painted joint.
export const crossedJoint=(from,to)=>active.joints.some(m=>m>from&&m<=to)
export function showTrack(next){
 if(active){scene.remove(active.track);discardTrack(active.track)}
 active=next
 scene.add(next.track)
 cutGround(next)
 showCity(!next.long)
 return next.L
}

const updateSkyline=skyline(scene),updateHills=boso(scene)
let lastElapsed=0
export const localRain=(d,wet)=>exposedRain(active.shelters,active.base+d,wet)
export function draw(d,x,v,steer,day,wet,traffic,hood,brake,elapsed,showPins,networkPins,en,mine=0,shot=-1,f=0,parking=null){
 const {align,base,foliage,landmarkGrid,signFaces}=active
 const dt=Math.min(.1,Math.max(0,elapsed-lastElapsed));lastElapsed=elapsed
 pace(dt)
 // Parking lanes follow their own path beside the main road.
 const point=parking&&((m,h)=>{
  const p=parking.point(m+base)
  return at(m,p.x,p.y+h,false,true)
 })
 const place=car=>{
  if(point){car.position.copy(point(d,.04));car.lookAt(point(d-2,.04))}
  else if(active.driveAt){car.position.copy(at(d,x,.04,false,true));car.lookAt(at(d-2,x,.04,false,true))}
  else align(car,d,x,.04,true)
 }
 const own=drive(mine,{place,x,v,steer,brake,day,hood,dt})
 aim({at,point,d,x,v,hood,shot,f})
 const precipitation=localRain(d,wet)
 sunlight(cam,at(d+30),day,wet,precipitation)
 setFacadeLight(day,wet,sunDirection);setWater(performance.now()/1000,day,wet)
 surfaceWeather(precipitation,day,!!active.street,active.canopy)
 lightTunnels(active.shelters,active.base+d,at(d),at(d+4))
 lampLights.update(day,elapsed)
 for(const set of foliage)set.userData.lod(cam.position)
 active.track.userData.trainTime?.(elapsed)
 drawTraffic(active,own,{d,v,brake,traffic,day,wet,elapsed,dt,localRain})
 updateSkyline(landmarkGrid,cam.position,day)
 updateHills(landmarkGrid,cam.position,day,wet)
 cullCity(cam.position)
 active.track.userData.buildings?.update(cam.position)
 reflect(own.player,hood)
 renderer.render(scene,cam);pins(cam,showPins,networkPins,en,signFaces)
}
