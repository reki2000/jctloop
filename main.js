import {streetArea,pointLabel} from './street-areas.js'
import {passedCrossing} from './named-crossings.js'
import {indexPlateau} from './plateau.js'
import {urban,alignStreetGuidance} from './street-profile.js'
import {buildSceneIndex,indexCity} from './scene-index.js'
import {regionalBranches,regionalTour} from './regional-tour.js'
import {isStreet} from './tokyo-streets.js'
import {openViewer} from './junction-viewer.js'
import {paceMerge} from './merge-practice.js'
import {rotaryParking,addRotaryEntry} from './hakozaki.js'
import {drivePath,coastalExits} from './road-map.js'
import {stream,rollover} from './stream.js'
import {roadOrigin,renderRoad,handoffStation,junctionHandoffDeadline} from './road-window.js'
import {paintRings,horikiriTour,ringTour,tourLane,tourProfile,tourStops} from './ring-tour.js'
import {grandTour} from './grand-tour.js'
import {directionName} from './courses.js'
import {dragInput,shoulderSpeed} from './drag.js'
const drag=dragInput()
const touchDevice=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0
const dragHint=()=>t('左右にドラッグで操舵、上で加速、下でブレーキ。離すと巡航。','Drag sideways to steer, up to accelerate or down to brake. Release to cruise.')
import {eastJunctions,manualForks,connectorFork,activate} from './east-junctions.js'
import {kandabashi} from './junction-build.js'
import {sections} from './junction-data.js'
import {forkView,constrain,approachWidth,branchLaneShift,onOtherLeg,approachCar} from './fork-width.js'
import {approaches,follow} from './takebashi.js'
import {parkingAccess,isUrayasu} from './parking.js'
let parking,hakoApproach,parkingQueue=[]
import {itineraries,dispatch,pose} from './ramp-traffic.js'
import {junctions,makeRoom} from './junctions.js'
import {tunnels} from './structures.js'
let trips=[]
import {laneProfile,mergeAssist,sharedLanes,kosugeLanes,legLanes} from './lanes.js'
let lanes
import {nav,gestures,nextJunction,exits} from './map-view.js'
import {sites} from './landmark-data.js'
import {carriageway} from './cross-section.js'
import {convert,drawHighways,onHighways,setHighways} from './map-roads.js'
import {riverEvents} from './rivers.js'
import {facilities} from './facilities.js'
let gates=[]
import {demoLimit,accelerate,rainTarget,itinerary,navigatorPanel,nextPoint} from './navigation.js'
import {restStops,hasParkingLane} from './rest.js'
// Best-time key, garage button label and settings label.
const garage=[['car','VELA GT','VELA GT'],['ev','Model 3','Tesla Model 3 · EV'],['suv','VELA X','VELA X · SUV']]
let guidance=[],mine=0,titleSong=-1,listenMode=false,musicPaused=false,showStarted=performance.now()
import {municipalities} from './municipalities.js'
let manualSong=null,currentSong=0,lap=1,markers=[]
const looping=()=>auto&&idx===6&&['C1','C2','H1'].includes(network[rid].code)
function nextTrack(){
 manualSong=currentSong=(currentSong+1)%(tunes.length-1)
 muted=false;music();ui()
}
function advancePoint(){
 if(modal.open||mode!=='run'&&mode!=='pause')return
 const target=nextPoint(guidance,d,L,tour,looping())
 if(!target)return
 if(target.wrap)lap++
 if(tour){
  tour.index=target.index
  const leg=tour.current
  rid=leg.rid;reverse=leg.rev;chapter=leg.start
 }else if(idx===6&&network[rid].access&&target.station>=network[rid].access.merge){
  const dest=network[rid].access.dest
  rid=dest.rid;reverse=dest.rev;chapter=target.station=dest.start
 }
 reset(target.station,false,false,false,null,true)
 avoid=createAvoidance()
 log.say(t('移動先　','At · ')+target.row[1+en])
 if(!tour&&d>=L){mode='end';v=0;ui()}
}
const showAhead=navigatorPanel(document.querySelector('#ahead'),advancePoint)
import {dimensions} from './fleet.js'
import {createLog} from './messages.js'
import {powertrain,populate,advance,recycle,rotaryTraffic,mergeRotaryTraffic} from './driving.js'
import {createEngine} from './engine.js'
import {createAvoidance} from './avoid.js'
let avoid=createAvoidance()
import {createJoints,wheelbase} from './joints.js'
let transmission=powertrain(),motor,thump,gasOn=false,footBrake=false,drive=transmission(0,0,false,false)
import {canSwitch,rotaryEntryStation} from './hakozaki-links.js'
import {hakoLinks,network,buildings,plateau,prepare} from './network.js'
import {courseMenu} from './course-menu.js'
let rid=0,reverse=false
import {soundtrack as playMusic,registerRoad} from './audio.js'
import {profile} from './limits.js'
let best=0,topSpeed=0,prev=-Infinity,stamp="",fast=true,plan
import {load} from './pack.js'
import {toggleFullscreen,fullscreenButton} from './fullscreen.js'
import {city,draw,at,crossedJoint,turntable,createTrack,discardTrack,showTrack,retainBranch,retainWrap,localRain} from './world.js'
import {W,paths,names,lessons,stops,events,cuts} from './routes.js'
const $=s=>document.querySelector(s),el=id=>$('#'+id),modal=$('dialog'),article=$('article')
let en=0,idx=0,mode='title',auto=false,muted=false,hood=true,time=0,weather=0,day=.49,wet=0,offset=0,L,d,x,v,steer,run,traffic,ev,chapter=0,keys={},road,ctx
const t=(a,b)=>en?b:a,km=n=>(n/1000).toFixed(1)+' km',clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
const choices=approaches(network),east=eastJunctions(network)
buildings.scene=buildSceneIndex(network,buildings,[...choices,...Object.values(east),kandabashi(network)],regionalBranches(network))
indexPlateau(buildings.scene,plateau)
const rotaryRoads=hakoLinks.flatMap(r=>r.access.options)
const drivable=new Set([...choices,...Object.values(east),kandabashi(network)].map(f=>f.name))
let tour=null,tourChoice={from:'江戸橋JCT',via:'箱崎PA'}
function advanceTour(){
 tour.advance()
 if(!tour.index)lap++
}
let entryRoad=null,joinHeight=null
let slope=null,spiral=null,joined=false,choice,visibleFork,pending=[],historic=false
// The scanned buildings only stand along the first five courses.
const scenery=[load('city').then(rows=>{indexCity(buildings.scene,rows);city(rows)}),load('highways').then(setHighways)]
window.loadingStage('scripts',14)
onHighways(()=>{prev=-Infinity})
const windows=stream(createTrack,discardTrack)
const rotaryWindows=stream(createTrack,discardTrack)
const returnWindows=new Map()
let requestedReturn=null
let stagedRotary=null
let changeAt=Infinity,exitAt=null,junctionDeadline=null
function requestSection(distance,next=choice,view=visibleFork,rolling=false){
 const p=paths[idx],west=idx>=5,spacing=idx===6?25:75
 const origin=rolling?Math.floor((distance-600)/spacing)*spacing:west?roadOrigin(distance,entryRoad,tour?.regional?tour.current:null):0
 windows.request(next,origin,()=>{
  const wrap=tour?tour.current.wrap:looping()?p:null
  const from=origin/spacing
  const net=idx===6?network[rid]:null,rev=idx>=5&&reverse
  if(net?.access&&origin===0)return rotarySection(net,joinHeight,ev,markers,lanes)
  const continuation=next??net?.access?.returnFork
  const visible=tour?.regional?(tour.current.deck??p).slice(0,tour.current.end/25+1):p
  const path=west?renderRoad(visible,continuation,tour?.current.turnOut?null:wrap,from,from+4800/spacing+1):p
  const signs=markers.filter(e=>!west||e[0]>=origin-400&&e[0]<origin+5900).map(e=>[e[0]-origin,...e.slice(1)])
  const road=[path,signs,origin,west,spacing,net?.code??(idx===5?'E1':''),spacing*(p.length-1),rev,ev,lanes,view,spiral,slope,joinHeight,continuation,tour?.regional?tour.current:null]
  const landmarks=markers.filter(e=>e[9]!=='choice')
  return [road,len=>[origin,west,idx===5?1055250:idx===4?len-385:0,landmarks,net,buildings,rev,view,hakoApproach?.access]]
 })
}
let namedSignals=[]
function section(distance=d,rolling=false,next=null){
 if(!next){
  requestSection(distance,choice,visibleFork,rolling)
  next=windows.take()
 }
 namedSignals=next.street?.crossings.filter(c=>c.name)??[]
 el('osmCredit').hidden=!namedSignals.length
 offset=next.base
 const len=showTrack(next)
 L=idx>=5?(paths[idx].length-1)*(idx===6?25:75):len
 exitAt=null
 junctionDeadline=null
 changeAt=idx>=5?rollover(offset,markers):Infinity
}
function prefetch(){
 if(idx<5)return
 const preparingRotary=prefetchRotary()||prefetchReturns()
 if(exitAt===null){
  const f=pending[0],trigger=f?activate(f):Infinity
  const boundary=Math.min(trigger,changeAt)
  // The road ends for this car at a fork whose legs both leave it.
  if(tour?.regional&&boundary>=tour.current.end)return
  if(boundary===changeAt&&(choice?.shared||tour?.current.turns.at(-1)===choice)&&choice&&boundary>choice.at)return
  if(boundary>=L||(boundary>L-600&&boundary!==trigger)){
   if(tour||!looping()||L-d>1200)return
   requestSection(0,null,null)
  }else if(boundary-d>2100)return
  else if(trigger<=changeAt)requestSection(trigger,f,forkView(f))
  else requestSection(changeAt,choice,visibleFork,true)
 }
 windows.advance(preparingRotary?1.5:3)
}
function prefetchRotary(){
 const net=hakoApproach,remaining=net?.access?.src.start-d
 if(!(remaining>0&&remaining<=650)){
  if(stagedRotary){rotaryWindows.cancel();stagedRotary=null}
  return false
 }
 const y=at(net.access.src.start-offset).y
 if(stagedRotary?.net!==net||Math.abs(stagedRotary.y-y)>1e-5){
  stagedRotary={net,y}
  rotaryWindows.request(net,y,()=>previewRotary(net,{start:rotaryEntryStation,y}))
 }
 rotaryWindows.advance(1.5)
 return true
}
function previewRotary(net,height){
 const length=(net.path.length-1)*25,events=net.access.signs
 const signs=itinerary(events,restStops(6,net.code),length,false,false).slice(0,-1)
 return rotarySection(net,height,events,signs,laneProfile(net.code,length))
}
function rotarySection(net,height,events,signs,widths){
 const length=(net.path.length-1)*25,continuation=net.access.returnFork
 const path=renderRoad(net.path,continuation,null,0,193)
 const road=[path,signs,0,true,25,net.code,length,false,events,widths,null,null,null,height,continuation]
 return [road,()=>[0,true,0,signs,net,buildings,false,null,null,null]]
}
function reset(start=0,link=false,continuing=false,rerouting=false,wrapFrom=null,seeking=false){
 windows.cancel()
 exitAt=null
 junctionDeadline=null
 // Sample the outgoing surface before replacing the scene.
 if(!rerouting){
  const entry=link||(tour?.regional&&continuing?tour.current:null)
  joinHeight=entry?{start:entry.start,y:at(d-offset-(start-entry.start)).y}:null
 }
 let preparedRotary=null
 if(rerouting){
  preparedRotary=returnWindows.get(network[rid])?.takeReady()
  returnWindows.delete(network[rid])
 }else{
  for(const job of returnWindows.values())job.cancel()
  returnWindows.clear()
  requestedReturn=null
  if(link?.rotaryEntry&&stagedRotary?.net===network[rid]&&Math.abs(stagedRotary.y-joinHeight.y)<=1e-5){
   preparedRotary=rotaryWindows.takeReady()
  }
 }
 rotaryWindows.cancel()
 stagedRotary=null
 entryRoad=link?.rotaryLink?null:link||tour?.current.entry||null
 // A demo enters the rotary only where its route says so.
 const ramp=tour?.current.turns.find(f=>f.rotary&&f.left.rotaryEntry)
 hakoApproach=tour?ramp&&network[ramp.left.rid]:idx===6&&!auto&&hakoLinks.find(({access:{src}})=>src.rid===rid&&src.rev===reverse&&src.start>start)
 const shift=start-d
 if(!rerouting)joined=seeking||!!link
 const approach=link||(seeking&&tour?.current.entry)
 spiral=approach?.spiral||null
 slope=approach?.slope||null
 choice=null
 pending=idx===6&&!auto?manualForks(network,east,kandabashi(network,historic),choices,rid,reverse,start,link):[]
 if(tour)pending=tour.current.turns.filter(f=>!f.rotary)
 else if(idx===6&&auto)pending=coastalExits(network,east,rid,reverse)
 if(tour||auto){
  const next=connectorFork(link)
  if(next&&next!==link.next&&!pending.some(f=>f.section===next.section))pending.unshift(next)
 }
 while(pending.length&&start>=activate(pending[0]))choice=pending.shift()
 visibleFork=forkView(choice,tour&&choice?null:link)
 if(!link&&!continuing&&!seeking)topSpeed=0
 best=0
 try{best=Number(localStorage.getItem('best-'+garage[mine][0]+(idx===6?rid+'net'+reverse:idx+(idx===5&&reverse?'back':''))+'-'+start))}catch{}
 ev=idx===6?prepare(rid,reverse,paths,names,lessons,stops):events(idx,reverse)
 if(idx===5){
  paths[5]=reverse?W.slice().reverse():W
  lessons[5]=reverse?['博多駅 → 東京IC','Hakata Station → Tokyo IC']:['東京IC → 博多駅','Tokyo IC → Hakata Station']
 }
 if(idx===6){
  const airport=rid===east.showaMerge.rid?(reverse?east.tokai:east.showa).left:null
  const exit=choice?.path?choice:pending.find(f=>f.path)
  paths[6]=tour?tour.current.points:drivePath(network[rid],reverse,link||airport,exit,looping())
 }
 if(link){
  const connector=spiral||slope
  if(connector)ev=ev.filter(e=>e[1]===link.name||e[0]>connector.end)
  const name=link.name||'竹橋JCT'
  if(![choice,...pending].some(f=>f?.name===name))ev=ev.filter(e=>e[1]!==name)
  if(link.onward?.nameEn){
   const branch=ev.find(e=>e[1]===name).slice()
   branch[1]=link.onward.name
   branch[2]=link.onward.nameEn
   ev.push(branch)
  }
 }
 if(tour){
  const entry=tour.current.entry
  if(entry&&!link)ev=ev.filter(e=>e[1]!==(entry.name||'竹橋JCT'))
 }
 for(const item of [choice,...pending].filter(Boolean)){
  let fork=ev.find(e=>e[1]===(item.name||'竹橋JCT'))
  if(!fork||fork[9]==='choice'){
   // Some roads meet without an event of their own, or meet twice.
   const near=ev.reduce((a,e)=>!a||Math.abs(e[0]-item.at)<Math.abs(a[0]-item.at)?e:a,null)
   fork=near?near.slice():[item.at,'','','',null];fork[11]=null;fork[1]=item.name;fork[2]=item.nameEn;ev.push(fork)
  }
  fork[0]=item.at
  fork[7]=item.ja
  fork[8]=item.en
  fork[9]='choice'
  fork[10]={shared:item.shared,signs:item.signs,turn:sections[item.section]?.arrow??(item.left&&item.right?0:item.side),section:item.section,closed:!!item.closed,only:!!item.only}
 }
 if(idx===6)for(const e of ev)if(e[9]==='junction'&&drivable.has(e[1]))e[9]='passing'
 // A leg on the left takes the place of the ramps there. Generated forks
 // keep both sides free.
 if(idx===6){
  const beside=f=>f&&!f.only&&(f.generated||f.side<0)
  makeRoom(ev,[...[choice,...pending].filter(beside).map(f=>[f.at-70,f.at+345]),
   ...link?.until?[[link.start-70,link.until+60]]:beside(link)&&!link.rotaryLink?[[link.start-70,link.start+345]]:[]])
 }
 ev.sort((a,b)=>a[0]-b[0])
 const features=idx<5?[]:facilities(idx===5?'E1':network[rid].code,(paths[idx].length-1)*(idx===5?75:25),idx>=5&&reverse)
 if(idx>=5)features.push(...riverEvents(idx===5?'E1':network[rid].code,(paths[idx].length-1)*(idx===5?75:25),idx>=5&&reverse,idx===5))
 gates=features.filter(a=>a[3]==='toll').map(a=>a[0])
 plan=tour?.plan||profile(paths[idx],idx>=5,fast,[...ev,...features],idx===6?25:75)
 if(!fast&&!tour&&idx===6&&isStreet(network[rid].code))for(let i=0;i<plan.speed.length;i++)plan.speed[i]=Math.min(plan.speed[i],50/3.6)
 if(!fast&&idx===6&&network[rid].code==='HR')plan.speed.fill(30/3.6)
 if(!fast&&!tour&&idx===6&&network[rid].access)plan.speed.fill(35/3.6)
 d=start;prev=-Infinity;stamp=""
 if(!link&&!continuing){
  x=idx===6&&urban(network[rid].code)&&!choice?-carriageway.lane:0
  steer=0
  drag.cancel();keys={}
  if(seeking){
   v=Math.min(v,demoLimit(plan,tour?tour.distance(d):d,v,0,wet))
   if(choice?.at===d&&tour)x=tourLane(choice)
  }else{run=v=0;lap=1;manualSong=null}
 }
 const length=idx>=5?(paths[idx].length-1)*(idx===6?25:75):plan.step*(plan.speed.length-1)
 lanes=laneProfile(idx===6?network[rid].code:"local"+idx,length,idx>=5&&reverse)
 if(idx===6&&(rid===east.bayEast.rid||rid===east.oiIn.rid)){
  // The far-left lane leaves with its ramp. Restore it progressively
  // after the gore, allowing for the fourth lane ending at Shinonome.
  const exits=auto?[]:Object.values(east).filter(f=>f.generated&&f.shift&&f.rid===rid&&f.rev===reverse)
  const splits=[...coastalExits(network,east,rid,reverse),...exits].map(f=>[f.at,lanes.extra(f.at)-carriageway.laneWidth])
  const extra=lanes.extra
  lanes.extra=m=>{
   const width=extra(m)
   for(const [at,remaining] of splits){
    if(m>=at&&m<at+420)return Math.min(width,remaining+carriageway.laneWidth*clamp((m-at-260)/160,0,1))
   }
   return width
  }
 }
 const shared=[choice,...pending].find(f=>f?.shared)
 if(shared||link?.shared||link?.fourLanes)sharedLanes(lanes,shared,link)
 if(idx===6){kosugeLanes(lanes,network[rid].code,reverse,length,link);legLanes(lanes,link)}
 const stopsHere=restStops(idx,network[rid]?.code)
 guidance=itinerary([...ev,...features],stopsHere,length,idx>=5&&reverse,idx===5)
 if(link?.stop){
  guidance.push(link.stop)
  guidance.sort((a,b)=>a[0]-b[0])
 }
 // Include the junction shared by the first and last samples of a ring.
 const seam=ev.find(e=>(e[9]==='junction'||e[9]==='passing')&&e[0]===0&&looping())
 const terminal=ev.find(e=>e[0]>=length-20)||seam
 if(terminal&&idx===6)guidance.splice(-1,0,[length-21,...terminal.slice(1)])
 // The PA is accessed through the Hakozaki interchange. A separate
 // generated PA ramp here would cross the Route 9 connector.
 markers=[...guidance.slice(0,-1).filter(e=>!(idx===6&&rid===east.hako.rid&&e[1]==='箱崎PA')),...municipalities(idx,network[rid]?.code,idx>=5&&reverse).map(([m,j,e])=>[m,j,e,'town'])]
 const nextFork=pending.length?activate(pending[0]):Infinity
 // Crossing between physics ticks leaves fractional overshoot. Recover
 // the integer decision station on the outgoing window's distance grid.
 const split=link?Math.round(link.start-offset-shift):wrapFrom-offset
 const handoff=idx===6&&!choice?(link?handoffStation(link,nextFork,length):
  wrapFrom!==null?Math.min(180,nextFork):null):null
 if(!preparedRotary&&handoff!==null&&handoff>start&&
    (link?retainBranch(link,split):retainWrap(paths[6],split))){
  joinHeight??={start:0,y:at(split).y}
  joinHeight.deck=Array.from({length:10},(_,i)=>at(split+i*25).y)
  offset+=shift
  L=length
  exitAt=handoff
  if(handoff===nextFork){
   const next=pending[0]
   junctionDeadline=junctionHandoffDeadline(link?.start??0,handoff,next.at)
   requestSection(handoff,next,forkView(next))
  }else{
   // The original mesh has already carried us beyond the nose. Keep
   // the selected deck profile without rebuilding the opposite leg.
   if(visibleFork)visibleFork={...visibleFork,passed:true}
   requestSection(handoff)
  }
 }else section(d,false,preparedRotary)
 guidance.at(-1)[0]=L
 if(choice?.path||[choice,...pending].some(f=>f?.seam))guidance.pop() // Both directions continue beyond this course boundary.
 if(idx===6&&network[rid].access){
  const {merge,target}=network[rid].access
  guidance.splice(-1,1,[merge,'本線合流','Merge','sight',null,...target])
 }
 if(looping())guidance.splice(-1,1,[L,'周回ライン','Lap line','lap'])
 const code=idx===6?network[rid].code:idx===5?'E1':''
 const rural=idx>=5&&/^[EC][0-9]/.test(code)&&!['C1','C2'].includes(code)
 trips=itineraries(junctions(markers,L,rural).ramps,tunnels(code,L,idx>=5&&reverse))
 guidance=alignStreetGuidance(guidance,code,length,reverse,tour?.regional?tour.current:null)
 const pa=code.startsWith('HR')&&guidance.find(e=>e[1]==='箱崎PA')
 parkingQueue=auto||pa||link?.stop?[]:guidance
  .filter(e=>e[0]-48>d&&(isUrayasu(e)||e[3]==='rest'&&hasParkingLane(code,e[1])))
  .map(stop=>parkingAccess(stop,trips)).filter(Boolean)
 if(rerouting&&pa&&parking?.stop[0]===pa[0])parking.stop=pa
 else parking=pa?rotaryParking(pa,auto):parkingAccess(link?.stop,trips)||parkingQueue.shift()
 if(pa)plan.parking=parking
 if(tour){
  const {start,end,base}=tour.current
  guidance=guidance.filter(e=>e[0]<=end&&e[3]!=='goal'&&e[3]!=='lap')
  const after=tour.ahead.find(e=>e[0]>base+end-start)
  guidance.push([after[0]-base+start,...after.slice(1)])
 }
 // Return choices share the same approach. Keep any car already
 // entering from 601 on its own ramp until its merge is complete.
 if(rerouting)return
 if(!link?.rotaryLink&&(link||continuing)){
  for(const car of traffic){
   car.d+=shift
   car.trip=null
   car.reserved=false
  }
  return
 }
 if(idx===6&&network[rid].access)traffic=rotaryTraffic(d,auto,dimensions)
 else if(link?.rotaryLink)traffic=mergeRotaryTraffic(traffic,shift,d,auto,dimensions)
 else traffic=code==='HR'?[]:populate(d,auto,dimensions)
 if(!link?.rotaryLink){transmission=powertrain();gasOn=footBrake=false}
}
reset()
function music(){
 if(!ctx){
 ctx=new AudioContext();motor=createEngine(ctx);thump=createJoints(ctx)}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
}
function soundtrack(id,dt){
 let on=mode==='run'&&!muted&&!modal.open
 if(mode==='run'&&!modal.open)drive=transmission(dt,v,gasOn,footBrake)
 motor?.(on,v,drive.rpm,drive.load,footBrake,steer,localRain(d-offset,wet),mine===1)
 playMusic(id,dt,on,ctx)
}
let mergeLesson=null
function start(demo,archive=false,course=null,lesson=false){
 log.clear()
 if(!demo)log.say(touchDevice?dragHint():t('↑ 加速　↓ ブレーキ　← → 操舵　C 視点　M 地図','↑ Gas　↓ Brake　← → Steer　C View　M Map'))
 mergeLesson=lesson?{rid,chapter}:null
 tour=course
 if(tour){
  tour.index=0
  idx=6;rid=tour.current.rid;reverse=tour.current.rev;chapter=tour.current.start
  tour.ahead=tourStops(tour,leg=>{
   const local=prepare(leg.rid,leg.rev,[],[],[],[])
   const length=(leg.points.length-1)*25
   const rivers=riverEvents(leg.code,length,leg.rev,false)
   const rows=itinerary([...local,...rivers],restStops(6,leg.code),length,leg.rev,false)
   // A ring's sampling seam can also be a junction. Keep it in the tour.
   for(const event of local){
    if(rows.includes(event))continue
    if(leg.turns.some(f=>f.name===event[1]))rows.push(event)
    else if(event[1]==='葛西JCT'&&leg.code==='C2'&&leg.end===length)rows.push([length,...event.slice(1)])
   }
   return alignStreetGuidance(rows,leg.code,length,leg.rev,leg)
  })
  tour.plan=tourProfile(tour,profile,fast)
 }
 historic=archive||idx===6&&network[rid].code==="Y"
 listenMode=false;musicPaused=false;auto=demo;avoid=createAvoidance();reset(chapter)
 if(mergeLesson&&demo&&!fast)paceMerge(plan,chapter)
 mode='run';music();modal.close();ui()
}
function pauseGame(){
 if(modal.open){modal.close();return}
 if(mode==='run')mode='pause';else if(mode==='pause')mode='run';else options()
 ui()
}
function ui(){
 document.documentElement.lang=en?'en':'ja'
 document.body.className=mode==='title'?'lobby':mode==='run'?'playing':''
 el('race').textContent=t('ドライブ','Drive')
 el('tour').textContent=t('オートデモ','Auto demo')
 $('#garage small').textContent=t('車両','Vehicle')
 $('#garage b').textContent=garage[mine][1]
 el('garage').title=t('クリックで車両を切り替え','Click to switch vehicle')
 el('jukebox').textContent=t('ミュージックモード','Music mode')
 el('junctionViewer').textContent=t('JCTビューア','JCT viewer')
 el('exitMusic').textContent=t('メニューへ戻る','Back to menu')
 el('menu').style.display=listenMode?'none':'grid'
 el('playerPanel').hidden=!listenMode
 el('musicToggle').textContent=musicPaused?'▶':'Ⅱ'
 for(const id of ['gear','rev','rpm'])el(id).hidden=mine===1
 el('range').textContent=orientation()
 if(mode!=='run'||auto)drag.cancel()
 el('lang').textContent=t('EN','日')
 el('sound').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
 el('pause').textContent=mode==='pause'?'▶':mode==='run'?'Ⅱ':'☰'
 el('returnTitle').textContent=t('タイトルに戻る','Back to title')
 el('go').textContent=mode==='pause'?t('▶　再開','▶ Resume'):mode==='end'?t('もう一度','Retry'):t('▶　走行開始','▶  Drive')
 el('courses').textContent=t('コースを選ぶ','Choose a course')
 el('hint').textContent=touchDevice?dragHint():t('↑ 加速　 ↓ ブレーキ　 ← → 操舵　 C 視点　 M 地図','↑ Gas　 ↓ Brake　 ← → Steer　 C View　 M Map')
 $('#map span').innerHTML=t('コースマップ','Course map')+' <b>'+km(tour?.length||L)+'　⛶</b>'
 for(let [id,a,b] of [['settings','時間・天候・コース','Time, weather & course'],['sound','音声','Audio'],['pause','メニュー / 一時停止','Menu / pause'],['fullscreen','全画面（F）','Full screen (F)']])el(id).title=t(a,b)
}
function options(demo=false){
 article.innerHTML='<h2>'+t(demo?'オートデモ':'走行設定',demo?'Auto demo':'Drive settings')+'</h2>'+
 (demo?'<label>'+t('デモ速度','Demo speed')+'<select id="fast"><option>'+t('通常','Normal')+'</option><option '+(fast?'selected':'')+'>'+t('高速・上限 1,000 km/h','Fast · up to 1,000 km/h')+'</option></select></label>':[['時間帯' ,'Time',['自動','昼','夕暮れ','夜'],['Auto','Day','Dusk','Night'],time],['天候','Weather',['自動','晴れ','雨'],['Auto','Clear','Rain'],weather],['視点','View',['後方','ドライバー'],['Chase','Driver'],+hood]].map(([j,e,a,b,v],i)=>'<label>'+t(j,e)+'<select id="s'+i+'">'+t(a,b).map((s,k)=>'<option '+(k===v?'selected':'')+'>'+s+'</option>').join('')+'</select></label>').join(''))+
 '<label>'+t('自車','My car')+'<select id="car">'+garage.map(g=>'<option>'+g[2]+'</option>').join('')+'</select></label>'+
 (demo?'':'<p>'+(touchDevice?dragHint():t('アクセルを離すと巡航。カーブは操舵補助付き。','Release throttle to cruise. Steering assist follows the road.'))+'</p>')
 if(!demo){
  const offline=document.createElement('p')
  if(globalThis.jctFiles){
   offline.textContent=t('オフライン版　','Offline edition · ')
   const credits=document.createElement('button')
   credits.textContent=t('出典・ライセンス','Credits & licenses')
   credits.onclick=()=>{article.textContent=globalThis.jctCredits;article.style.whiteSpace='pre-wrap';modal.addEventListener('close',()=>article.style.whiteSpace='',{once:true})}
   offline.append(credits)
  }else if(import.meta.env.PROD){
   const save=document.createElement('a')
   save.download='JCT-LOOP.html'
   save.href='./JCT-LOOP.html'
   save.textContent=t('オフライン版をダウンロード','Download offline edition')
   save.style.color='#6ce7ee'
   offline.append(save,t('　約35 MB。保存したHTMLをブラウザで開いてください。',' · About 35 MB. Open the saved HTML in your browser.'))
  }
  if(offline.hasChildNodes())article.append(offline)
 }
 el('car').selectedIndex=mine
 el('car').onchange=e=>{mine=e.target.selectedIndex;ui()}
 if(demo)el('fast').onchange=e=>fast=!!e.target.selectedIndex
 else{el('s0').onchange=e=>time=e.target.selectedIndex;el('s1').onchange=e=>weather=e.target.selectedIndex;el('s2').onchange=e=>hood=!!e.target.selectedIndex}
 const tours=demo?{choice:tourChoice,make:arcs=>ringTour(network,east,choices,arcs),horikiri:(outbound,bay)=>horikiriTour(network,east,choices,outbound,bay),
  regional:mixed=>regionalTour(network,mixed),osaka:()=>grandTour(network,east,choices,[],'西船場JCT',null,true),grand:(from,via)=>grandTour(network,east,choices,rotaryRoads,from,via)}:null
 article.append(courseMenu(en,tours,course=>{
  if(course.tour){start(true,false,course.tour);return}
  idx=course.idx??6;rid=course.rid??rid;reverse=!!course.reverse;chapter=course.start||0
  start(demo,course.archive,null,course.lesson)
 }))
 drag.cancel();modal.showModal();modal.scrollTop=0
}
const orientation=()=>nav.heading?t('▲ 進行方向','▲ Heading up'):t('↑ 北固定','↑ North up')
function map(c,big=false,view=nav){
 const g=c.getContext('2d'),w=c.width,h=c.height,p=paths[idx]
 const center=at(d-offset,x,0,false,true),ahead=at(d-offset+8,x,0,false,true)
 const bearing=Math.atan2(ahead.x-center.x,center.z-ahead.z)
 const angle=nav.heading?-bearing:0,cos=Math.cos(angle),sin=Math.sin(angle)
 const scale=Math.min(w,h)/view.span
 const ox=w/2+(view.x||0)*scale,oy=h/2+(view.y||0)*scale
 const X=x=>(x-center.x)*scale,Y=y=>(y-center.z)*scale
 const project=(x,y)=>[ox+cos*X(x)-sin*Y(y),oy+sin*X(x)+cos*Y(y)]
 g.clearRect(0,0,w,h);g.strokeStyle='#b0d3ff14';g.lineWidth=1
 for(let i=0;i<w;i+=38){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
 function line(points,color,r){g.beginPath();for(let [x,y] of points)g.lineTo(X(x),Y(y));g.strokeStyle=color;g.lineWidth=r;g.lineJoin=g.lineCap='round';g.stroke()}
 g.save();g.translate(ox,oy);g.rotate(angle)
 drawHighways(g,X,Y,scale,idx<5?'local':idx===5?'west':'network',{ox,oy,cos,sin})
 if(tour){
  const outlines=tour.sections||[tour.path]
  for(const points of outlines)line(points,'#071728',13)
  for(const points of outlines)line(points,'#52667a',6)
  const covered=lap>1?tour.length:tour.distance(d)
  paintRings(g,X,Y,tour.paint,covered)
  const i=Math.floor(tour.distance(d)/25)
  const ahead=tour.path.slice(i,i+201)
  if(ahead.length<201)ahead.push(...tour.path.slice(1,202-ahead.length))
  if(tour.regional){
   let left=200,start=Math.floor(d/25)
   for(let j=tour.index;left>0;j=(j+1)%tour.legs.length){
    const leg=tour.legs[j],end=Math.min(leg.end/25,start+left)
    line(leg.points.slice(start,end+1),'#d4ff36',4)
    left-=end-start
    start=tour.legs[(j+1)%tour.legs.length].start/25
   }
  }else line(ahead,'#d4ff36',4)
 }else{
  const shown=entryRoad?p.slice(entryRoad.start/25):p
  line(shown,'#071728',16);line(shown,'#55e8f5',8)
 }
 if(idx===6&&!auto&&view.span<18000){
  for(const branch of exits(nextJunction(choice,pending,d))){
   line(branch,'#081626',14);line(branch,'#80f5ba',7)
  }
 }
 g.restore()
 function dot(a,b,r,col){g.beginPath();g.arc(a,b,r,0,7);g.fillStyle=col;g.fill();g.strokeStyle='#0b1c2b';g.lineWidth=4;g.stroke()}
 const occupied=[[ox-28,oy-28,ox+28,oy+28],[0,0,77,77],[0,h-62,150,h]]
 if(big)occupied.push([w-115,0,w,216])
 function available(l,t,r,b){
  if(l<0||r>w||t<0||b>h||occupied.some(([x,y,X,Y])=>x<r&&X>l&&y<b&&Y>t))return false
  occupied.push([l,t,r,b])
  return true
 }
 function label(a,b,s,color){
  g.fillStyle=color;g.font='bold '+(big?23:24)+'px sans-serif'
  const width=g.measureText(s).width
  for(const [u,v] of [[a+15,b],[a-15-width,b],[a-width/2,b+29],[a-width/2,b-29]]){
   if(!available(u-3,v-16,u+width+3,v+16))continue
   g.textAlign='left';g.strokeStyle='#091727';g.lineWidth=6
   g.strokeText(s,u,v+7);g.fillText(s,u,v+7)
   break
  }
 }
 if(big&&idx!==5)for(const {ja,english,x,z} of sites){
  const [a,b]=project(...convert(x,z,idx<5?'local':'network'))
  if(!available(a-9,b-9,a+9,b+9))continue
  dot(a,b,8,'#ff94be');label(a,b,t(ja,english),'#ffb3d4')
 }
 if(idx!==5){
 let ids=idx===6?ev.filter((e,i)=>i%Math.ceil(ev.length/4)===0).map(e=>e[4]):[[0,2,3,5],[0,2,3,6],[0,2,7,8],[9,2,3,5],[0,2,3,6]][idx]
 if(big)ids=[...new Set(ev.map(e=>e[4]).filter(i=>i!=null))]
 if(big)for(let [i,e] of ev.entries()){let v=idx===6?{x:p[Math.round(e[0]/25)][0],z:p[Math.round(e[0]/25)][1]}:at(e[0]);const [a,b]=project(v.x,v.z);if(!available(a-15,b-15,a+15,b+15))continue;dot(a,b,14,'#d4ff36');g.textAlign='center';g.font='bold 18px Arial';g.fillStyle='#071728';g.fillText(i+1,a,b+6)}
 for(let i of ids){if(i==null)continue;let [x,y,j,e]=stops[i],[a,b]=project(3*x,3*y);if(b<8||b>h-10||a<0||a>w)continue;dot(a,b,8,'#ffd670');label(a,b,t(j+'駅',e),'#ffe0a1')}

 }else for(let [z,j,e] of [[0,'東京IC','Tokyo IC'],[L,'博多駅','Hakata Station']]){let [x,y]=p[Math.min(p.length-1,Math.floor((reverse?L-z:z)/75))];dot(...project(x,y),7,'white');label(...project(x,y),t(j,e),'white')}
 g.save();g.translate(ox,oy);g.rotate(bearing+angle)
 g.beginPath();g.moveTo(0,-27);g.lineTo(19,19);g.lineTo(0,12);g.lineTo(-19,19);g.closePath()
 g.fillStyle='#d4ff36';g.strokeStyle='#081426';g.lineWidth=7;g.stroke();g.fill()
 g.restore()
 g.save();g.translate(42,42);g.rotate(angle)
 dot(0,0,30,'#122439');g.fillStyle='#ff8877';g.textAlign='center';g.font='bold 24px Arial';g.fillText('▲',0,-5)
 g.fillStyle='white';g.fillText('N',0,20);g.restore()
 const unit=10**Math.floor(Math.log10(120/scale)),length=[5,2,1].find(n=>n*unit*scale<=120)*unit
 g.fillStyle='white';g.fillRect(20,h-15,length*scale,4)
 g.font='bold 23px Arial';g.textAlign='left';g.fillText(length>=1000?length/1000+' km':length+' m',20,h-24)
}
function toggleHeading(){
 nav.heading=!nav.heading
 el('range').textContent=orientation()
 prev=-Infinity
}
function showMap(){
 article.innerHTML='<h2>'+lessons[idx][en]+'</h2><canvas width="1000" height="650"></canvas><p>'+t('ドラッグで移動、ピンチで拡大縮小。水色は走行ルート、緑は次の接続路、青灰色は周辺の高速道路、黄色は鉄道駅、ピンクはランドマークです。','Drag to pan, pinch or scroll to zoom. Cyan route, green connectors, muted highways, yellow stations and pink landmarks.')+'</p>'+ev.map((e,i)=>'<p><b>'+(i+1)+'　'+pointLabel(e,en)+'</b>　'+km(e[0])+(e[4]!=null?'　'+stops[e[4]][2+en]+t('駅',' Station')+'<br>'+e[5+en]:(e[5+en]?'　'+e[5+en]:''))+'</p>').join('')+'<small>© <a href="https://www.mlit.go.jp/plateau/" target="_blank">国土交通省 PLATEAU</a> 東京23区 2025 / <a href="https://nlftp.mlit.go.jp/ksj/" target="_blank">国土数値情報</a> N06-23 / N02-23 · 国土地理院ベクトルタイル・標高タイル · <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a> · <a href="./NOTICE.txt" target="_blank">出典・利用条件 / Credits</a> '+t('を加工。ゲーム用の概略表示です。','adapted for game use.')+'</small>'
 if(globalThis.jctFiles){
  const notice=article.querySelector('a[href="./NOTICE.txt"]')
  if(notice)notice.onclick=e=>{e.preventDefault();const pre=document.createElement('pre');pre.style.whiteSpace='pre-wrap';pre.textContent=globalThis.jctCredits;notice.replaceWith(pre)}
 }
 if(tour){
  article.querySelector('h2').textContent=tour.regional?tour.labels[en]+t('　走行記録',' · Coverage'):tour.osaka?t('大阪　走行記録','Osaka · Coverage'):t('C1 ⇄ C2　走行記録','C1 ⇄ C2 · Coverage')
  const m=lap>1?tour.length:tour.distance(d)
  const legend=article.querySelector('p')
  legend.innerHTML=tour.regional?t('水色は往路、オレンジは復路、黄緑はこの先5 km。新橋に戻ると一周です。','Cyan and orange mark opposite directions. Lime shows the next 5 km. The lap ends at Shimbashi.'):t('水色は内回り・下り、オレンジは外回り・上り、黄緑はこの先5 km。区間の重複は数えません。','Cyan marks inner and outbound, orange outer and inbound, lime the next 5 km. Each direction counts once.')
  for(const track of tour.paint.tracks){
   const percent=Math.floor(100*track.when.filter(x=>x<=m).length/track.when.filter(x=>!Number.isNaN(x)).length)
   const row=document.createElement('div')
   const color=track.rev?'#ff9961':'#42e5ff'
   row.className='coverageRow'
   row.innerHTML='<b style="color:'+color+'">'+track.code+' '+directionName(track.code,track.rev)[en]+'</b><progress style="accent-color:'+color+'" max="100" value="'+percent+'"></progress>'+percent+'%'
   legend.append(row)
  }
  const list=document.createElement('section')
  list.innerHTML='<h3>'+t('乗り換え順','Transfer sequence')+'</h3>'
  for(const [i,v] of tour.visits.entries()){
   const row=document.createElement('div')
   row.className='tourVisit'
   if(i===tour.current.visit)row.classList.add('current')
   const dir=v.ring==='箱崎'?'':directionName(v.ring,v.rev)[en]
   row.textContent=(i<tour.current.visit?'✓ ':i===tour.current.visit?'▶ ':'')+(i+1)+'　'+v.ring+' '+dir+'　'+v.turns.map(a=>a[en].replace(/ *JCT$/,'')).join(' → ')
   list.append(row)
  }
  legend.after(list)
 }
 const canvas=$('article canvas'),view={...nav,x:0,y:0}
 const frame=document.createElement('div');frame.id='mapView'
 canvas.before(frame);frame.append(canvas)
 const bar=document.createElement('div');bar.id='scales';frame.append(bar)
 function render(){
  nav.span=view.span
  prev=-Infinity
  map(canvas,true,view)
 }
 const button=(label,fn)=>{
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>{fn();render()}
  bar.append(b);return b
 }
 const center=()=>{view.x=view.y=0}
 const compass=button(orientation(),()=>{toggleHeading();compass.textContent=orientation();center()})
 button(t('◎ 現在地','◎ Locate'),center)
 button(t('全体','All'),()=>{
  center()
  const car=at(d-offset,x,0,false,true)
  let radius=0
  for(const [a,b] of tour?.path||paths[idx])radius=Math.max(radius,Math.hypot(a-car.x,b-car.z))
  view.span=radius*2.18
 })
 for(const [label,factor] of [['＋',1.6],['−',1/1.6]]){
  const zoom=button(label,()=>{view.span=Math.max(180,Math.min(3500000,view.span/factor))})
  zoom.className='mapZoom'
 }
 gestures(canvas,view,render)
 drag.cancel();modal.showModal();modal.scrollTop=0
 if(idx===6&&!auto){
  const fork=nextJunction(choice,pending,d)
  if(fork){
   const focus=document.createElement('button');focus.id='focusJct'
   focus.textContent=t('次の分岐を表示　','View ahead · ')+t(fork.name||'竹橋JCT','JCT')+'　'+t(fork.ja,fork.en)
   focus.onclick=()=>{
    const car=at(d-offset,x,0,false,true),ahead=at(d-offset+8,x,0,false,true)
    const angle=nav.heading?-Math.atan2(ahead.x-car.x,car.z-ahead.z):0
    const [a,b]=paths[idx][Math.round(fork.at/25)]
    view.x=(car.x-a)*Math.cos(angle)-(car.z-b)*Math.sin(angle)
    view.y=(car.x-a)*Math.sin(angle)+(car.z-b)*Math.cos(angle)
    view.span=1400
    render()
   }
   frame.append(focus)
  }
 }
 function fit(){
  if(!canvas.clientWidth||!canvas.clientHeight)return
  canvas.width=Math.round(canvas.clientWidth*2);canvas.height=Math.round(canvas.clientHeight*2)
  render()
 }
 fit()
 const resize=new ResizeObserver(fit)
 resize.observe(canvas)
 function cleanup(){
  if(modal.open&&canvas.isConnected)return
  resize.disconnect()
  modal.removeEventListener('close',cleanup)
 }
 modal.addEventListener('close',cleanup)
}
el('range').onclick=toggleHeading
el('title').onclick=()=>options()
el('race').onclick=()=>options()
el('tour').onclick=()=>options(true)
el('garage').onclick=()=>{mine=(mine+1)%garage.length;ui()}
el('returnTitle').onclick=()=>{
 tour=null;idx=0;chapter=0;auto=false;reset();mode='title';showStarted=performance.now()
 listenMode=false;titleSong=-1;musicPaused=false;ui()
}
const tracks=el('tracks')
const tunes=['JCT LOOP — MAIN TITLE','C1 / PHASE I','C1 / PHASE II','C1 / AURORA','C1 / SUNLINE','01 / NIGHT AIR','01 / COAST','02 / LIQUID','02 / GROOVE','03 / PULSE','03 / CITY','11 / NEON','11 / SKY']
for(const [i,n] of names.slice(5,11).entries())tunes.push(n[1]+' / NIGHT',n[1]+' / DAY')
for(const [i,r] of network.entries()){
 const code=network[r.access?.src.rid??i].code
 for(const phase of [0,1]){
  const name=registerRoad(24+2*i+phase,code)
  tunes.push(r.en+' / '+name+(phase?' · DAY':' · NIGHT'))
 }
}
tunes.forEach((n,i)=>tracks.add(new Option(n,i-1)))
function selectSong(i){
 tracks.selectedIndex=(i+tunes.length)%tunes.length
 titleSong=tracks.selectedIndex-1;musicPaused=muted=false;music();ui()
}
tracks.onchange=()=>selectSong(tracks.selectedIndex)
el('backSong').onclick=()=>selectSong(tracks.selectedIndex-1)
el('forwardSong').onclick=()=>selectSong(tracks.selectedIndex+1)
el('musicToggle').onclick=()=>{musicPaused=!musicPaused;muted=false;music();ui()}
el('junctionViewer').onclick=()=>openViewer(modal,article,en,network,east,choices,hakoLinks,buildings)
el('jukebox').onclick=()=>{listenMode=true;selectSong(titleSong+1)}
el('exitMusic').onclick=()=>{listenMode=false;titleSong=-1;musicPaused=false;ui()}
function unlock(){if(!ctx||ctx.state!=='running')music()}
window.addEventListener('pointerdown',unlock,true)
window.addEventListener('keydown',unlock,true)
music()
const turntableCanvas=$('#garage canvas')
function titleFrame(now,dt){
 const elapsed=Math.max(0,now-showStarted)/1000,shot=Math.floor(elapsed/5)%5,f=(elapsed%5)/5
 const [start,light,rain]=[[10,.49,0],[1280,.05,.52],[3080,.98,0],[4520,.22,0],[850,.68,.75]][shot]
 const pos=start+f*115
 el('cut').style.opacity=String(Math.max(0,1-Math.min(f,1-f)*9))
 const playing=ctx?.state==='running'&&!muted&&!musicPaused
 const msg=playing?'♫　'+tunes[titleSong+1]:muted||musicPaused?'':t('タップして音楽を再生','Tap to enable music')
 if(el('listen').textContent!==msg)el('listen').textContent=msg
 motor?.(false,0,0,0,false,0,0,true)
 playMusic(titleSong,dt,playing,ctx)
 if(modal.open&&article.firstElementChild?.classList.contains('atlas'))return
 turntable(turntableCanvas,mine,now/1000)
 draw(pos,1.55,23,0,light,rain,traffic.map((a,i)=>({...a,d:pos+22+i*48+f*(a.v-21)*5})),false,false,elapsed,false,false,en,mine,shot,f)
}
el('go').onclick=()=>mode==='pause'?pauseGame():start(mode==='end'&&auto);el('courses').onclick=()=>options(auto);el('settings').onclick=()=>options();el('pause').onclick=pauseGame;el('close').onclick=()=>modal.close();el('map').onclick=showMap;el('lang').onclick=()=>{en=1-en;ui()};el('sound').onclick=()=>{muted=!muted;ui()}
const log=createLog(el('messages'))
const returns=el('returns')
function prefetchReturns(){
 const current=idx===6&&!tour&&network[rid],options=current?.access?.options
 if(!options)return false
 for(const [route,job] of returnWindows){
  if(canSwitch(current,route,d))continue
  job.cancel()
  returnWindows.delete(route)
 }
 if(requestedReturn&&!canSwitch(current,requestedReturn,d))requestedReturn=null
 const next=requestedReturn??options.find(route=>canSwitch(current,route,d)&&!returnWindows.get(route)?.ready())
 if(!next)return false
 let job=returnWindows.get(next)
 if(!job){
  job=stream(createTrack,discardTrack)
  returnWindows.set(next,job)
  job.request(next,0,()=>previewRotary(next,joinHeight))
 }
 job.advance(1.5)
 if(next===requestedReturn&&job.ready())applyReturn(next)
 return true
}
function selectReturn(i){
 if(mode!=='run'||modal.open||idx!==6)return
 const current=network[rid],next=current.access?.options[i]
 if(!canSwitch(current,next,d))return
 requestedReturn=next
 if(returnWindows.get(next)?.ready())applyReturn(next)
 updateReturns()
}
function applyReturn(next){
 requestedReturn=null
 rid=network.indexOf(next)
 reset(d,false,true,true)
}
const returnButtons=['向島','江戸橋','深川'].map((ja,i)=>{
 const b=document.createElement('button')
 b.onclick=()=>selectReturn(i)
 returns.append(b)
 return {b,ja,english:['Mukojima','Edobashi','Fukagawa'][i]}
})
let lastReturn=''
function updateReturns(){
 const current=idx===6&&!tour&&network[rid],options=current?.access?.options
 if(!options&&!lastReturn)return
 const available=options?.map(next=>canSwitch(current,next,d))
 const key=options?[rid,en,options.indexOf(requestedReturn),...available].join():''
 if(lastReturn===key)return
 lastReturn=key
 returns.hidden=!available?.some(Boolean)
 if(returns.hidden)return
 returns.setAttribute('aria-label',t('箱崎・復帰先を選択','Hakozaki · Select return route'))
 returnButtons.forEach(({b,ja,english},i)=>{
  const busy=requestedReturn===options[i]
  b.textContent=t(ja,english)+(busy?'…':'')
  b.setAttribute('aria-label',options[i].access.target[en])
  b.setAttribute('aria-pressed',String(current===options[i]))
  b.setAttribute('aria-busy',String(busy))
  b.disabled=!available[i]
  b.title=(i+1)+' · '+options[i].access.target[en]
 })
}
fullscreenButton(el('fullscreen'))
window.onkeydown=e=>{
 if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,select')){toggleFullscreen();return}
 if(modal.open||e.repeat||mode==='title')return;keys[e.code]=true
 if(/^Digit[123]$/.test(e.code))selectReturn(Number(e.code.at(-1))-1)
 if(e.code==='KeyN'&&mode==='run')nextTrack()
 if(e.code==='KeyC')hood=!hood
 if(e.code==='KeyM')showMap()
 if(e.code==='KeyR')start(auto,false,tour,mergeLesson?.rid===rid&&mergeLesson.chapter===chapter)
 if(['Space','Escape','KeyP'].includes(e.code)){e.preventDefault();pauseGame()}
 if((e.code==='ArrowUp'||e.code==='KeyW')&&mode==='ready'){start(false);keys[e.code]=true}}
window.onkeyup=e=>keys[e.code]=false
window.onblur=()=>{drag.cancel();keys={};if(mode==='run'&&!modal.open)pauseGame()}
const roadInput=document.documentElement
roadInput.addEventListener('pointerdown',e=>{
 if(mode!=='run'||auto||modal.open||e.button!==0||!e.isPrimary)return
 if(e.target.closest('button,select,input,a,dialog,nav'))return
 if(drag.begin(e.pointerId,e.clientX,e.clientY,x,innerWidth)){
  roadInput.setPointerCapture(e.pointerId)
  e.preventDefault()
 }
})
roadInput.addEventListener('pointermove',e=>drag.move(e.pointerId,e.clientX,e.clientY))
roadInput.addEventListener('pointerup',e=>drag.end(e.pointerId))
for(const type of ['pointercancel','lostpointercapture']){
 roadInput.addEventListener(type,e=>drag.interrupt(e.pointerId))
}
window.addEventListener('resize',()=>drag.cancel())

ui()
const pad=n=>String(Math.floor(n)).padStart(2,'0'),clock=n=>pad(n/60)+':'+pad(n%60)+'.'+pad(n*100%100)
let last=performance.now()
const westNotes={
 '御殿場':['右手に富士山。新東名へは入らず東名を西へ','Mt. Fuji on the right. Stay on the Tomei.'],
 '由比海岸':['左手に駿河湾、右手に山並み','Suruga Bay to the left, hills to the right.'],
 '浜名湖':['浜名湖を横断。三ヶ日へ','Cross Lake Hamana toward Mikkabi.'],
 '小牧IC':['ここから名神高速。関ヶ原・京都方面へ','The Meishin begins here. Head for Kyoto.'],
 '吹田JCT':['名神から中国道へ。山陽道には入らず下関方面へ','Take the Chugoku Expressway toward Shimonoseki.'],
 '関門橋':['関門海峡を渡り、本州から九州へ','Cross the Kanmon Strait into Kyushu.'],
 '門司IC':['九州道へ。北九州を経て福岡へ向かう','Join the Kyushu Expressway toward Fukuoka.'],
 '太宰府IC':['福岡都市高速へ。半道橋方面へ進む','Take the Fukuoka Expressway to Hanmichibashi.'],
 '半道橋方面':['都市高速を降り、博多駅へ','Leave the expressway for Hakata Station.']
}
const blocked=a=>Math.abs(trafficPose(a,traffic.indexOf(a)).x-x)<(a.width+2)/2+.2
function trafficPose(a,i,m=a.d){
 const p=pose(a,i,lanes.extra,m)
 if(visibleFork)p.x=approachCar(visibleFork,m-visibleFork.at,p.x,i)
 return p
}
function driveStep(dt){
 let held=false
 let gas=keys.ArrowUp||keys.KeyW||drag.pedal===1,brake=keys.ArrowDown||keys.KeyS||drag.pedal===-1,turn=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0)
 if(auto){
 const limit=demoLimit(plan,tour?tour.distance(d):d,v,dt,wet)
 gasOn=v<limit-.2;footBrake=v>limit+.5
 const leaving=tour&&visibleFork&&d>=visibleFork.at&&d<visibleFork.at+165
 const ramp=hakoApproach&&hakoApproach.access.src.start-d
 const street=idx===6&&urban(network[rid].code)
 const leg=tour?.current
 const turning=leg?.turnIn&&d-leg.start<45||leg?.turnOut&&leg.end-d<90
 const target=ramp>0&&ramp<420?(ramp<60?-3.2:-2):leaving&&visibleFork.own===1?-2*visibleFork.side:
  tour&&choice&&d<=choice.at+120?tourLane(choice):street?-carriageway.lane:carriageway.lane
 // Overtake whenever that can be finished before the next fork.
 const inFork=!!visibleFork&&d>visibleFork.at-150&&d<visibleFork.at+330
 const ahead=choice&&choice.at>d?choice.at-d:Infinity
 const room=Math.min(ahead,ramp>0?ramp-270:Infinity)-150
 const cars=traffic.flatMap((a,i)=>visibleFork&&a.d>visibleFork.at+36&&a.d<visibleFork.at+300&&onOtherLeg(visibleFork,a.x,i)?[]:
  [{id:a,d:a.d,v:a.v,length:a.length,width:a.width,x:trafficPose(a,i).x}])
 held=!!(inFork||room<Math.max(170,v*4)||parking||idx===6&&network[rid].access)
 const path=avoid({d,x,v,limit,brake:plan.brake,cars,want:target,room,dt,
  hold:!!(turning||inFork||parking||idx===6&&network[rid].access)})
 if(path.cap<v)footBrake=true
 if(path.cap<=v)gasOn=false
 const turnLimit=leg?.turnOut?Math.sqrt(4.5**2+10*Math.max(0,leg.end-d-15)):Infinity
 v=Math.min(turning&&leg.turnIn&&d-leg.start<15?4.5:turnLimit,Math.max(0,accelerate(plan,v,Math.min(limit,path.cap),fast,dt)))
 turn=turning||parking?.approach?.(d)?clamp((-carriageway.lane-x)*1.4,-1,1):clamp((path.lane-x)*1.4,-1,1)
 }
 else {gasOn=!!gas||(!brake&&v<26);footBrake=!!brake;v=clamp(v+(brake?-23:gas?13-v*.088:v<26&&!brake?6:0)*dt,0,1000/3.6)}
 if(parkingQueue.length&&d>=parking.stop[0]+338)parking=parkingQueue.shift()
 const inside=parking?.active(d)
 if(inside){
  const limited=parking.speed(d,v,dt)
  if(limited<v){gasOn=false;footBrake=!!brake||limited<v-6.1*dt}
  v=limited
  turn=0
 }
 const atGate=!auto&&gates.some(g=>g-d<80&&g-d>-9)
 if(atGate){
  x+=((x<0?-carriageway.lane:carriageway.lane)-x)*Math.min(1,dt*8)
  turn=0
 }
 const added=visibleFork?approachWidth(visibleFork,d-visibleFork.at):0
 const left=-carriageway.limit-lanes.extra(d)-added
 if(!auto&&turn)drag.cancel()
 const input=auto||atGate||inside?null:drag.steer(x,dt,left+.48,3.14)
 steer=input??(steer+(turn-steer)*Math.min(1,dt*7))
 if(!inside)x=clamp(x+steer*dt*5.4,auto&&!tour?-carriageway.lane:left,auto?carriageway.lane:carriageway.limit)
 if(!inside&&!auto&&(x>carriageway.shoulder||x< -carriageway.shoulder-lanes.extra(d)-added))v=shoulderSpeed(v,dt)
 const before=d
 d+=v*dt
 const passed=passedCrossing(namedSignals,before-offset,d-offset)
 if(passed)log.say(t(passed.ja.replace(/(交差点)?$/,'交差点')+'　通過','Passed · '+(passed.en||passed.ja)+' intersection'))
 // Sound each painted joint as the front axle reaches it.
 const axle=wheelbase/2-offset
 if(!inside&&!muted&&ctx?.state==='running'&&crossedJoint(before+axle,d+axle))thump(v,localRain(d-offset,wet))
 if(parking?.enter(before,d,x)||inside){
  x=parking.point(d).x
  steer=0
  if(!inside||!parking.active(d))drag.cancel()
 }
 const transit=idx===6&&network[rid].access
 const gate=hakoApproach?.access?.src.start
 const entering=before<gate&&d>=gate&&(auto||x<=-2.75)
 const merging=transit&&before<transit.merge&&d>=transit.merge
 if(entering||merging){
  const dest=entering?{rid:network.indexOf(hakoApproach),rev:false,start:rotaryEntryStation,rotaryLink:true,rotaryEntry:true,only:true}:transit.dest
  const excess=d-(entering?gate:transit.merge)
  if(tour)advanceTour()
  rid=dest.rid;reverse=dest.rev;chapter=dest.start
  reset(chapter+excess,dest)
  drag.cancel()
 }
 // After a jump onto the decision line, take the branch on departure.
 const approachStart=choice?.at===before&&d>before?before-.01:before
 const link=!entering&&!merging&&follow(choice,approachStart,d,tour&&choice?tourLane(choice):x)
 if(!auto&&!entering&&!merging&&!link&&!inside)x=mergeAssist(x,lanes.extra(before),lanes.extra(d))
 if(link){
  const dx=branchLaneShift(choice,link)
  if(dx){x+=dx;drag.shift(dx)}
  if(tour)advanceTour()
  rid=link.rid
  reverse=link.rev
  chapter=link.start
  reset(link.start+d-choice.at,link)
 }
 if(pending.length&&d>=activate(pending[0])){
  // When a matched continuation is already visible, let a late builder
  // finish there. Never wait until the car reaches the next split.
  if(junctionDeadline===null||windows.ready()||d+v*dt>=junctionDeadline){
   choice=pending.shift()
   visibleFork=forkView(choice)
   section(activate(choice))
  }
 }else if(exitAt!==null&&d>=exitAt)section(exitAt)
 if(exitAt===null&&d>=changeAt&&d<L-600)section(changeAt,true)
 if(visibleFork){
  x=constrain(visibleFork,d,x)
  // Retire traffic only at the far end of the other rendered leg.
  for(const [i,a] of traffic.entries())if(onOtherLeg(visibleFork,a.x,i)&&a.d>=visibleFork.at+290&&
    a.d<visibleFork.at+310&&d<visibleFork.at+280)recycle(a,traffic,d)
 }
 if(idx===6&&network[rid].code.startsWith('HR'))addRotaryEntry(network[rid],traffic,d,auto,dimensions)
 dispatch(trips,traffic,d,v)
 advance(traffic,d,dt,gates,{d,x,v,length:4.7,held:held&&!(idx===6&&network[rid].access),blocks:auto?blocked:null})
 for(const [i,a] of traffic.entries()){
  if(visibleFork&&a.d>visibleFork.at+36&&a.d<visibleFork.at+300&&onOtherLeg(visibleFork,a.x,i))continue
  if(!auto&&Math.abs(d-a.d)<2.32+a.length/2&&Math.abs(x-trafficPose(a,i).x)<1+a.width/2){
   recycle(a,traffic,d)
  }
 }
 topSpeed=Math.max(topSpeed,v)
 if(tour?.regional&&d>=tour.current.end){
  const excess=d-tour.current.end
  advanceTour()
  const leg=tour.current
  rid=leg.rid;reverse=leg.rev;chapter=leg.start
  reset(chapter+excess,false,true)
  steer=0
 }else if(d>=L&&tour){
  const overshoot=d-L
  const wrap=tour.current.wrap,boundary=L
  advanceTour()
  reset(overshoot,false,true,false,wrap===tour.current.points?boundary:null)
 }else if(d>=L&&looping()){
  const boundary=L
  d-=boundary;lap++;prev=-Infinity;stamp=''
  pending=coastalExits(network,east,rid,reverse)
  choice=visibleFork=null
  for(const a of traffic){a.d-=L;a.trip=null;a.reserved=false}
  for(const t of trips)t.used=false
  if(retainWrap(paths[6],boundary-offset)){
   offset-=boundary
   exitAt=180
   requestSection(exitAt)
  }else section()
 }else if(d>=L){d=L;mode='end';v=0;stamp=''
 if(!auto&&!joined&&(!best||best>run)){best=run;try{localStorage.setItem('best-'+garage[mine][0]+(idx===6?rid+'net'+reverse:idx+(idx===5&&reverse?'back':''))+'-'+chapter,String(run))}catch{}}
 ui()}
 }
function loop(now){
 const elapsed=(now-last)/1000
 const dt=clamp(elapsed,0,auto&&spiral&&d<spiral.end ? .5 : .13)
 last=now
 if(mode==='title'){titleFrame(now,dt);requestAnimationFrame(loop);return}
 if(mode==='run'&&!modal.open){
  // Keep music, weather and the timer on real time. Integrate the cars
  // in short steps so slower frames cannot skip a fork or a merge.
  prefetch()
  run+=dt
  const steps=Math.max(1,Math.ceil(dt/.13))
  for(let i=0;i<steps&&mode==='run';i++)driveStep(dt/steps)
 }
 updateReturns()
 const area=idx===6?streetArea(network[rid].code,d,L,reverse):''
 const areaLine=el('streetArea')
 if(areaLine.textContent!==area)areaLine.textContent=area
 let shift=idx===3?1925:0
 road=idx===6?11:idx===5?5+cuts.filter(z=>z<=(reverse?L-d:d)).length-1:idx===3&&d<2500?3:idx===2&&d>1830?2:idx===4&&d>4620?4:(idx===1||idx===4)&&d>3970?1:0
 let target=[.49-.49*Math.sin(run*.047),1,.49,0][time],rain=rainTarget(weather,run)
 day+=(target-day)*Math.min(1,dt*2);wet+=(rain-wet)*Math.min(1,dt*1.25)
 let id=(road+1)*2+(day>.54?1:0)
 if(road===0)id=(d>3350+shift?1:0)+(day>.54?2:0)
 if(idx===6)id=24+(network[rid].access?.src.rid??rid)*2+(day>.54?1:0)
 currentSong=id=manualSong??id
 soundtrack(id,dt)
 let next=guidance.find(a=>a[0]>d)||guidance.at(-1),dist=next[0]-d
 const inPA=parking?.active(d)
 const paHint=parking?.approach?.(d)
 const toRotary=hakoApproach&&hakoApproach.access.src.start-d
 const rotaryHint=toRotary>0&&toRotary<=320?Math.ceil(toRotary/10)*10:0
 let text=[rotaryHint,inPA,paHint,parking?.parked,en,mode,next[0],Math.ceil(dist/10),road,id,auto,idx,muted].join()
 if(text!==stamp){
 stamp=text;el('title').textContent=spiral&&d<spiral.end?t('大橋JCT　ループ','Ohashi JCT · Loop'):names[road][en]+(historic?t('（通行止め前）',' (historic)'):'')+'　/　'+km(L)+(looping()?'　LAP '+lap:'')
 let message=rotaryHint?t('左端　箱崎経由 → ','Far left via rotary → ')+hakoApproach.access.target[en]+'　'+rotaryHint+' m':parking?.parked?t('箱崎PA　停車中・自動発進','Hakozaki PA · Parked · Auto departure'):paHint?(auto?t('箱崎PA　左へ入庫','Hakozaki PA · Enter left'):t('箱崎PA　左端へ寄せて入庫','Hakozaki PA · Keep far left to enter')):inPA&&isUrayasu(parking.stop)?t('浦安　料金所を通過して自動合流','Urayasu · Toll gate and assisted merge'):inPA?parking.stop[1+en]+t('　場内走行・自動合流',' · Assisted return'):next===parking?.stop&&isUrayasu(next)?t('浦安出口は左端へ　／　直進で本線','Far left for Urayasu · Ahead to stay on B'):!parking?.approach&&next===parking?.stop?t('PAへは入口手前で左端に寄せる','Keep far left before the PA entrance'):['toll','sight','river'].includes(next[3])?next[5+en]:next[1]==='箱崎PA'?t('箱崎ロータリー経由','Via Hakozaki rotary'):next[3]==='rest'?t('左へ休憩施設　／　先で本線に合流','Rest area left · rejoins ahead'):idx===5?(next[5+en]||(reverse?'':westNotes[next[1]]?.[en])||t(reverse?'東京方面　残り ':'博多方面　残り ',reverse?'Tokyo　':'Hakata　')+km(L-d)):next[4]!=null?'<span>▣　'+stops[next[4]][2+en]+t('駅',' Station')+'</span>'+(next[7+en]||auto?'<br>'+(next[9]==='junction'?t('分岐　','Branch · '):'')+(next[7+en]||next[5+en]):''):lessons[idx][en]
 if(tour){
  const pct=tour.paint.percent(lap>1?tour.length:tour.distance(d))
  $('#map span').innerHTML='<i style="color:#42e5ff">'+(tour.regional?t('往','A'):tour.osaka?t('下','OUT'):t('内','IN'))+'</i> / <i style="color:#ff9961">'+(tour.regional?t('復','B'):tour.osaka?t('上','IN'):t('外','OUT'))+'</i>　<b>'+pct+'%　⛶</b>'
  const dir=directionName(tour.current.code,reverse)[en]
  const bayshore=tour.current.code==='C2'&&(reverse?L-d:d)>46125
  const here=tour.regional?network[rid][en?'en':'ja']+' '+dir:spiral&&d<spiral.end?t('大橋ループ','Ohashi loop'):bayshore?t('湾岸線','B')+' · C2 '+dir:(network[rid].access?t('箱崎ロータリー','Hakozaki rotary'):tour.current.code+' '+dir)
  el('title').textContent=(tour.regional?tour.labels[en]+'　':tour.osaka?t('大阪　','Osaka · '):'C1 ⇄ C2　')+here+'　'+(tour.current.visit+1)+'/'+tour.visits.length
  if(tour.regional&&tour.current.end-d<650){
   const nextRoad=network[tour.legs[(tour.index+1)%tour.legs.length].rid]
   message=km(tour.current.end-d)+t(' 先で接続　',' to next section · ')+nextRoad[en?'en':'ja']
  }
  const turn=tour.current.turns.find(f=>f.at>=d)
  if(turn&&turn.at-d<1800){
   const name=network[rid].ev.find(e=>e[1]===turn.name)
   const metres=turn.at-d
   const remaining=metres<1000?Math.ceil(metres/10)*10+' m':km(metres)
   message=(name?.[1+en]??t('箱崎','Hakozaki'))+'　'+remaining+'　'+t(turn.guideJa,turn.guideEn)
  }
 }
 if(mode==='run')log.guide(message.replace(/<br>/g,'　').replace(/<[^>]+>/g,''))
 el('song').textContent=(muted?'× ':'♫ ')+tunes[id+1]
 el('status').textContent=mode==='end'?t('完走　','FINISH　')+clock(run)+'　MAX '+Math.round(topSpeed*3.6)+' km/h'+(!auto&&!joined?'　BEST '+clock(best):''):mode==='pause'?t('一時停止','PAUSED'):''
 }
 const watermark='AUTO DEMO'
 if(el('watermark').textContent!==watermark)el('watermark').textContent=watermark
 el('watermark').hidden=!(auto&&mode==='run')
 if(tour)showAhead(tour.ahead,plan,tour.distance(d),v,run,wet,weather,fast,en,true)
 else showAhead(guidance,plan,d,v,run,wet,weather,fast,en,auto)
 el('rpm').textContent=Math.round((v?drive.rpm:880)/10)*10+' RPM'
 el('speed').textContent=String(Math.round(v*3.6)).padStart(3,'0');el('gear').textContent=v?drive.gear:'N'
 el('timer').textContent=mode==='ready'&&best?'BEST '+clock(best):clock(run);$('#rev div').style.width=(v?drive.rpm/80:11)+'%';$('#progress div').style.width=100*(tour?tour.distance(d)/tour.length:d/L)+'%'
 if(Math.abs(prev-d)>Math.min(nav.span/600,40)||el('map').dataset.state!==idx+':'+en){prev=d;map($('#map canvas'));el('map').dataset.state=idx+':'+en}
 if(!modal.open)draw(d-offset,x,v,steer,day,wet,traffic.map((a,i)=>({...a,...trafficPose(a,i),rear:trafficPose(a,i,a.d-2),d:a.d-offset})),hood,footBrake,run,idx<5||(idx===6&&!network[rid].group),idx===6,en,mine,-1,0,inPA?parking:null)
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
let frames=0
function reveal(){
 if(++frames<3){requestAnimationFrame(reveal);return}
 // The shaders of the first view are ready once two frames have been drawn.
 window.loadingStage('scene',18)
 Promise.allSettled(scenery).then(()=>requestAnimationFrame(window.loadingDone))
}
requestAnimationFrame(reveal)
