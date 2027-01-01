import {urban} from './street-profile.js'
import {streetOffset,streetSection} from './street-width.js'
import {turnaround} from './street-turn.js'
import * as T from 'three'
import {carriageway} from './cross-section.js'
import {sections} from './junction-data.js'
import {rampHeight,spiralHeight} from './ohashi.js'
import {forkDeck,extent,grade,approachWidth} from './fork-width.js'
import {cutDepth} from './kitanomaru.js'
import {tunnels} from './structures.js'
import {bridgeElevation,rainShelters} from './waterfront.js'
import {westDistance} from './routes.js'
import {tunnelProfile} from './tunnel-depth.js'
import {mountainBores} from './tomei.js'
import {decks} from './carriageways.js'
const {sin}=Math,V=T.Vector3,up=new V(0,1,0)
const {laneWidth,half}=carriageway

// Fit the centre line, heights and widths of one window. Everything drawn
// later takes its positions from the returned plan.
export function alignment(track,path,events,origin=0,west=false,spacing=75,roadCode="",total=0,reverse=false,allEvents=[],lanes,fork=null,spiral=null,slope=null,joinHeight=null,continuation=null,leg=null){
 const centred=urban(roadCode)&&roadCode!=='RB'
 const turn=turnaround(leg)
 // Repeated stations are cached until the window is complete.
 let samples=new Map()
 function at(d,x=0,y=0,opposite=false,physical=false){
  let sample=samples?.get(d)
  if(!sample){
   const t=T.MathUtils.clamp(d/L,0,1)
   const center=west?curve.getPoint(t):curve.getPointAt(t)
   const dir=west?curve.getTangent(t):curve.getTangentAt(t)
   center.addScaledVector(dir,d<0?d:d>L?d-L:0)
   const right=dir.cross(up).normalize()
   let section,weight=1
   if(centred){
    const m=origin+d
    section=streetSection(roadCode,reverse?total-m:m,widen(d))
    // Match lane centres through a turn between roads of different widths.
    const approach=Math.min(leg?.turnIn?Infinity:m-(leg?.start??-Infinity),
     leg?.turnOut?Infinity:(leg?.end??Infinity)-m)
    if(approach<85){
     const t=Math.max(0,approach/85)
     section.scale=.8+(section.scale-.8)*t*t*(3-2*t)
     section.pavement=section.scale*(2*carriageway.half+widen(d))
    }
    // Highway ramps and the dedicated RB alignment still use the lane axis.
    const gap=Math.min(leg?.axisIn?m-leg.start:Infinity,leg?.axisOut?leg.end-m:Infinity,
     fork?Math.abs(m-fork.at):Infinity,!leg&&joinHeight?m-joinHeight.start:Infinity)
    const t=Math.max(0,Math.min(1,gap/140))
    weight=t*t*(3-2*t)
   }else if(turn){
    // Align the physical median with the survey on both sides of a return.
    const t=Math.max(0,Math.min(1,(turn(origin+d)-180)/85))
    center.addScaledVector(right,-carriageway.spacing/2*(1-t*t*(3-2*t)))
   }
   sample={center,right,deck:layout(origin+d),section,weight}
   samples?.set(d,sample)
  }
  const {center,right,deck}=sample
  // The median stays fixed. Move shoulder fixtures with the outer edge,
  // while car coordinates and extra markings are already in physical metres.
  if(!physical){
   if(opposite&&x>=3.3)x+=widen(d)
   if(!opposite&&x<=-3.3)x-=widen(d)
   if(!opposite&&x>=14.5)x+=widen(d)
  }
  if(opposite){x+=deck.x;y+=deck.other}else y+=deck.own
  if(sample.section)x+=sample.weight*(streetOffset(sample.section,x)-x)
  const p=center.clone().addScaledVector(right,x);p.y+=y
  return p
 }
 function align(obj,d,x=0,y=0,physical=false){
  obj.position.copy(at(d,x,y,false,physical));obj.lookAt(at(d-2,x,y,false,physical))
 }
 const widen=d=>lanes.extra(origin+d)
 // Ohashi already has a continuous grade. A generic JCT hump here
 // would raise the lower roof into the preceding turn.
 let layout=decks(roadCode,total,reverse,spiral?allEvents.filter(e=>e[1]!=='大橋JCT'):allEvents)
 const split=(fork?.at??-10000)-origin
 const junctionTraits=sections[fork?.section]||{}
 const outerExit=fork?.shared||fork?.shift
 const exitOffset=m=>-(fork?.shared?2*laneWidth:fork?.shift)*(1-Math.min(1,Math.max(0,m/180)))**2
 const added=d=>approachWidth(fork,d-split)
 const gap=(d,s)=>fork&&s===fork.side&&d>=split-4&&d<split+fork.nose
 if(fork){
  const normal=layout
  layout=m=>forkDeck(normal(m),fork,m)
 }
 let ranges=tunnels(roadCode,total,reverse)
 let profileRanges=ranges
 // Leave the Yamate tunnel mouth open across the active surface-road fork.
 if(roadCode==='C2'&&['初台南','富ヶ谷','西池袋','中野長者橋'].includes(fork?.name)){
  const lo=fork.at-60,hi=fork.at+220
  ranges=ranges.flatMap(([a,b])=>b<=lo||a>=hi?[[a,b]]:[[a,lo],[hi,b]].filter(([x,y])=>y>x))
 }
 const mountain=roadCode==='E1',longDrive=mountain&&spacing===75
 if(mountain){
  ranges=mountainBores(total,reverse,longDrive)
  profileRanges=[]
  if(longDrive)for(const [m,len] of [[477000,1100],[531000,900],[794000,1900],[904000,1200]]){
   const near=westDistance(m),a=reverse?total-near-len:near;ranges.push([a,a+len]);profileRanges.push([a,a+len])
  }
 }
 const depth=tunnelProfile(longDrive?'west':roadCode,total,reverse?profileRanges.map(([a,b])=>[total-b,total-a]):profileRanges)
 if(spiral){
  const {start,end,up}=spiral
  if(up)ranges.push([start-50,end-35])
  else ranges=ranges.map(([a,b])=>a<=end&&b>=end?[start+spiral.portal,b]:[a,b])
 }
 if(slope){
  const {start,end,up}=slope
  if(up)ranges.push([start-50,end-165])
  else ranges=ranges.map(([a,b])=>a<=end&&b>=end?[start+165,b]:[a,b])
 }
 if(spiral||slope)ranges.sort((a,b)=>a[0]-b[0])
 const shelters=rainShelters(roadCode,total,reverse,ranges)
 const level=(m,h)=>rampHeight(slope,m,spiralHeight(spiral,m,depth(reverse?total-m:m,bridgeElevation(roadCode,reverse?total-m:m,h))))
 const curve=new T.CatmullRomCurve3(path.map(([x,z,h,lift=0],i)=>{
  const m=i*spacing+origin
  let elevation=h==null?2.7*sin((i+origin/75)*.56):h*.28
  if(roadCode==='C1')elevation-=5.4*cutDepth(reverse?total-m:m)*(fork?Math.min(1,Math.abs(m-fork.at)/150):1)
  elevation=level(m,elevation)
  if(roadCode==='RB'){
   // Survey stations coincide through the bridge. Centre both directions
   // around the same rail corridor as Route 11, easing off on each ramp.
   const station=reverse?total-m:m
   const t=Math.max(0,Math.min(1,(station-1125)/400,(3325-station)/400))
   const a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)]
   const shift=(reverse?-15.75:-4.5)*t*t*(3-2*t)/(Math.hypot(b[0]-a[0],b[1]-a[1])||1)
   x-=(b[1]-a[1])*shift
   z+=(b[0]-a[0])*shift
  }
  if(fork)elevation+=grade(fork,m-fork.at,-fork.side)
  elevation+=lift
  if(outerExit&&fork.side>0){
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
   const delta=exitOffset(m-fork.at)/Math.hypot(b[0]-a[0],b[1]-a[1])
   x-=(b[1]-a[1])*delta
   z+=(b[0]-a[0])*delta
  }
  return new V(x,elevation,z)
 }))
 // Reconcile the two roads' independently estimated elevations. Apply
 // the correction to both sides of the entry tangent and fade it out.
 let correction=()=>0
 if(joinHeight&&origin<=joinHeight.start){
  const k=(joinHeight.start-origin)/spacing
  const dy=joinHeight.y-curve.points[k].y-layout(joinHeight.start).own
  correction=m=>{
   const t=Math.max(0,Math.min(1,(m-joinHeight.start)/450))
   return dy*(1-t*t*(3-2*t))
  }
  curve.points.forEach((p,i)=>p.y+=correction(origin+i*spacing))
 }
 // Match the selected JCT deck on both sides of the handoff, then
 // ease back to the destination's own surveyed height profile.
 if(joinHeight?.deck&&origin<=joinHeight.start){
  const start=joinHeight.start
  let tail=0
  curve.points.forEach((p,i)=>{
   const m=origin+i*spacing,k=(m-start)/spacing
   if(k<0)return
   if(k<joinHeight.deck.length){
    tail=joinHeight.deck[k]-layout(m).own-p.y
    p.y+=tail
   }else{
    const t=Math.min(1,(k-joinHeight.deck.length+1)/12)
    p.y+=tail*(1-t*t*(3-2*t))
   }
  })
 }
 curve.arcLengthDivisions=3000;const L=west?(path.length-1)*spacing:curve.getLength()
 function edge(m,x,side,count){
  if(m<0||m>=228||side*x<3.3)return x
  return x-side*(half-extent(m,count,fork))
 }
 return {track,events,origin,base:origin,longDrive,long:west,roadCode,total,reverse,lanes,fork,spiral,split,junctionTraits,outerExit,
  exitOffset,added,gap,layout,ranges,shelters,level,correction,curve,L,widen,edge,at,align,forget(){samples=null}}
}
