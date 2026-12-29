import {carriageway} from './cross-section.js'
import {sections} from './junction-data.js'
const {half,lane,line,laneWidth,spacing}=carriageway
const traits=fork=>sections[fork?.section]||{}
// Exits taken from lanes outside the through lanes. The rest stays put.
const outerExit=fork=>!!(fork?.shared||fork?.shift)
export function forkView(choice,link){
 if((!choice&&!link)||choice?.only||link?.only)return null
 const spec=sections[choice?.section||link.section]
 const target=link||(choice.shared?choice.left:choice.right||choice.left)
 const side=link?.side??choice.side
 const paths=link?.paths??choice?.paths
 const path=paths?.[side<0?'left':'right']??link?.alt??target.path.slice(target.start/25,target.start/25+13)
 // A leg with a grade of its own is drawn on it before it is chosen, too.
 const {spiral,slope,start}=target
 return {name:link?.name??choice?.name,taken:!!link,grade:link||!spiral&&!slope?null:{spiral,slope,start},shared:!!(link?.shared||choice?.shared),shift:spec.shift,closed:!!choice?.closed,section:choice?.section||link.section,at:link?.start??choice.at,paths,path,
  side,nose:spec.nose,own:spec.lanes[side>0?0:1],other:spec.lanes[side>0?1:0]}
}
// Width available beyond the original centre line, toward the gore.
export function extent(m,count,fork){
 if(count===2){
  if(outerExit(fork)||fork?.closed)return half
  const {widen}=traits(fork)
  if(widen)return widen.from+(half-widen.from)*smooth((m-widen.start)/widen.length)
 }
 const t=Math.max(0,Math.min(1,count===1?(m-152)/76:(m-26)/42))
 return half*t*t*(3-2*t)
}
export function constrain(fork,d,x){
 if(outerExit(fork)&&fork.side<0)return x
 if(!fork||d<fork.at||d>=fork.at+228)return x
 const m=d-fork.at
 const bound=extent(m,fork.own,fork)-1.38*Math.min(1,m/18)
 return fork.side*Math.min(fork.side*x,bound)
}

// Outer C1 keeps its two lanes. A separate lane opens on the left.
// Grade and lane taper lengths are visual estimates from the approach photo.
function smooth(t){
 t=Math.min(1,Math.max(0,t))
 return t*t*(3-2*t)
}
export function approachWidth(fork,m){
 const {addedLane}=traits(fork)
 return addedLane&&fork.side===-1&&m<0?addedLane*smooth((m+230)/135):0
}
export function branchLaneShift(fork,link){
 if(fork.shared)return link===fork.left?2*laneWidth:0
 return traits(fork).addedLane||fork.shift||0
}
export function grade(fork,m,side){
 if(m<=18||m>=364)return 0
 const {climb}=traits(fork)
 if(!climb)return 0
 return (side===1?climb.left:climb.right)*smooth((m-18)/climb.up)*(1-smooth((m-climb.hold)/climb.down))
}

export function onOtherLeg(fork,x,index=-1){
 if(fork.closed)return false
 if(fork.shared){
  // Preserve the source lane assignment after the roadway narrows to two.
  const left=index<0?x< -line:index%2===0&&index%3!==0
  return fork.side<0?left:!left
 }
 if(fork.shift)return fork.side<0?x< -fork.shift:x>0
 if(!traits(fork).addedLane)return x*fork.side>0
 const toFive=x<0&&index%4===0
 return fork.side<0?toFive:!toFive
}

export function approachCar(fork,m,x,index){
 if(fork?.shared&&m>=0&&m<=300&&index%2===0&&index%3===1)return 1.5
 if(!traits(fork).addedLane)return x
 if(m>=0||index%4!==0||x>=0)return x
 return x-approachWidth(fork,m)

}
// Keep the stacked carriageways separated when flattening a connector.
// Allow room for the sign gantry and the slab beneath the upper deck.
export function forkDeck(deck,fork,m){
 const {stack}=traits(fork)
 // A matched two-level profile already exists. The generic hump would
 // raise the inbound deck through the split.
 if(stack==='surveyed')return deck
 const distance=m-fork.at
 const blend=smooth(Math.abs(distance)/180)
 const old=deck.own
 deck.own*=blend
 // On a shared four-lane section the upper road must clear the sign gantry before the
 // carriageways overlap. Keep it underneath when driving the upper deck.
 if((stack==='above'||stack==='below')&&distance>=-1500&&distance<=1700){
  const cover=smooth((distance+1120)/300)*(1-smooth((distance-180)/350))
  const clearance=Math.max(10.5*smooth((spacing-deck.x)/2),10.5*cover)
  const separation=Math.max(Math.abs(deck.other-old),clearance)
  deck.other=deck.own+(stack==='below'?1:-1)*separation
  return deck
 }
 if(stack==='spread'){
  deck.other=deck.own+1.25*(deck.other-old)
  return deck
 }
 if(stack==='separate'&&(old>0||deck.other>3)){
  // Keep the other carriageway below the upper C1 even at the seam.
  const sign=old>deck.other?-1:1
  const gap=Math.abs(deck.other-old)
  deck.other=deck.own+sign*(gap+3.2*smooth((gap-3)/3))
  return deck
 }
 if(stack==='cover'){
  deck.other+=deck.own-old
  const cover=smooth((distance+335)/150)*(1-smooth((distance-85)/195))
  deck.other=Math.max(deck.other,deck.own+10.5*cover)
 }
 if(fork.side===1)deck.other=Math.max(deck.other,7.2*Math.max(0,1-((distance-60)/290)**2)**2)
 return deck
}

// A chord between the two parapets may cut across the inside of a bend.
// Reserve the traffic envelope on each branch before placing crash blocks.
export function noseClearance(fork,main,other){
 const lanes=[]
 for(let m=0;m<=180;m+=2){
  for(const [sample,side,count] of [[main,fork.side,fork.own],[other,-fork.side,fork.other]]){
   lanes.push(sample(m,-side*lane))
   if(count>1&&extent(m,count,fork)>=laneWidth)lanes.push(sample(m,side*lane))
  }
 }
 return p=>lanes.every(q=>Math.abs(p.y-q.y)>2.6||(p.x-q.x)**2+(p.z-q.z)**2>1.8**2)
}
