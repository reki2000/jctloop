import {streetRail} from './street-rail.js'
import {korakuen} from './korakuen.js'
import {turnPath} from './street-turn.js'
import {urban,streetPlan} from './street-profile.js'
import {mapped} from './relief.js'
import {elevation} from './routes.js'
import {cube,tex} from './kit.js'
import {renderer,soft} from './stage.js'
import {matchesContinuation} from './road-window.js'
import {branchLaneShift} from './fork-width.js'
import {junctions} from './junctions.js'
import {equipment,layBys} from './roadside.js'
import {alignment} from './alignment.js'
import {trackParts} from './track-parts.js'
import {lampLights} from './surfaces.js'
import {earthworks} from './earthworks.js'
import {roadDeck} from './road-deck.js'
import {roadPaint} from './road-paint.js'
import {gore} from './gore.js'
import {rampDecks} from './ramp-deck.js'
import {signBoards} from './sign-boards.js'
import {landscape} from './landscape.js'

// Build one window of road off screen, in small steps between frames. The
// plan carries positions and tools from each builder to the next.
export function* buildTrack(track,road,scenery){
 const plan=alignment(track,...road)
 const site=scenery(plan.L),[,west,,,net]=site
 if(net&&site[5]?.scene){
  if(mapped(net.code))plan.ground=({x,y,z})=>Math.min(y-12,-14+.28*elevation(x,z))
  const scene=site[5].scene
  plan.coast=scene.layer(road[0],'coast',4)
  const items=scene.along(road[0])
  if(plan.fork?.path){
   const seen=new Set(items)
   for(const item of scene.along(plan.fork.path.slice(0,25)))if(!seen.has(item))items.push(item)
  }
  plan.nearby=Object.groupBy(items,item=>item.type)
 }
 if(urban(plan.roadCode))plan.street=streetPlan(plan,road[15])
 if(road[15]?.turnIn||road[15]?.turnOut)plan.driveAt=turnPath(plan,road[15])
 plan.oneWay=!!net?.oneWay
 yield
 Object.assign(plan,trackParts(plan),{joints:[],foliage:[],choice:road[14],alternatePoint:null,rotaryPlate:null})
 yield* structure(plan)
 yield
 plan.long=west
 plan.landmarkGrid=net?'network':west?'west':'local'
 yield* landscape(plan,...site)
 plan.forget()
 for(const child of track.children){
  if(child.isInstancedMesh)child.computeBoundingSphere()
  else if(child.isMesh&&!child.geometry.boundingSphere)child.geometry.computeBoundingSphere()
  if(!soft&&child.material?.map?.userData.sign)renderer.initTexture(child.material.map)
  if(child.isMesh)yield
 }
 plan.select=(link,split)=>select(plan,link,split)
 return plan
}

function* structure(plan){
 const {track,L,long:west,roadCode,events,origin,at,layout,widen,ranges,block,plate,lamps}=plan
 const {ramps,boards,open:opening}=junctions(events,L,west&&(!roadCode||/^[EC][0-9]{1,2}/.test(roadCode)&&!["C1","C2"].includes(roadCode)))
 plan.ramps=ramps
 // The rotary under Hakozaki draws its own road.
 if(roadCode.startsWith('HR')){plan.rotaryPlate=plate;plan.ramps=[];return}
 yield
 const bays=plan.street?[]:equipment({widen,tubes:ranges,origin,length:L,at,block,events,boards,ramps,layout,plate,code:roadCode,fork:plan.fork})
 const open=d=>plan.street?.turn(d)<23||plan.street?.atCrossing(d)||opening(d)||bays.some(m=>Math.abs(m-d)<46)
 Object.assign(plan,{boards,open,bays})
 if(plan.street&&plan.nearby){
  const labelAt=(name,position,w,h,angle)=>{
   const label=plan.sign(tex(512,96,c=>{
    c.fillStyle='#1b414e';c.fillRect(0,0,512,96)
    c.fillStyle='#fff7eb';c.font='bold 68px sans-serif'
    c.textAlign='center';c.fillText(name,256,72,480)
   }),w,h)
   label.position.copy(position)
   label.rotation.y=angle
  }
  if(plan.nearby.korakuen)korakuen(plan,labelAt)
  for(const {value} of plan.nearby.streetRail||[]){
   streetRail(plan,value,labelAt)
   yield
  }
 }
 yield* earthworks(plan)
 yield* roadDeck(plan)
 yield* roadPaint(plan)
 yield* gore(plan)
 yield* rampDecks(plan)
 yield* layBys(plan)
 yield
 yield* plan.finishWalls()
 yield* signBoards(plan)
 yield
 plan.finishBlocks()
 if(lamps.length)track.add(lampLights.build(lamps))
}

// The same asphalt, gore, signs and barriers remain visible on both
// sides of the decision. Use the selected ribbon for camera and player.
function select(active,link,split){
 const {fork,choice,at,L,base,branchPoint}=active
 const merge=choice?.only&&choice.seam&&choice.left===link&&choice.at-base===split
 const branch=fork&&branchPoint&&fork.at-base===split&&fork.section===link.section&&fork.paths===link.paths&&link.side
 if(!merge&&!branch)return false
 const other=branch&&link.side!==fork.side
 if(split<0||split+225>L||
    !matchesContinuation(link,m=>other?branchPoint(m,0,0,true,true):at(split+m)))return false
 if(other){
  const current=at
  const laneShift=branchLaneShift(choice,link)
  active.at=(d,x=0,y=0,opposite=false,physical=false)=>{
   if(!opposite&&d>=split&&d<=split+300)return branchPoint(d-split,x,y,true)
   // The chase camera and rear axle can still sample the old lanes.
   return current(d,!opposite&&d<split?x-laneShift:x,y,opposite,physical)
  }
  active.align=(obj,d,x,y,physical=false)=>{
   obj.position.copy(active.at(d,x,y,false,physical))
   obj.lookAt(active.at(d-2,x,y,false,physical))
  }
 }
 return true
}
export function discardTrack(track){
 track.userData.buildings?.detach()
 track.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.isSprite)o.material.dispose()
  if(o.geometry&&o.geometry!==cube&&!o.isSprite&&!o.isInstancedMesh)o.geometry.dispose()
  if(o.material?.map?.userData.sign){o.material.map.dispose();o.material.dispose()}
 })
}
