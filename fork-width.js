import {carriageway} from './cross-section.js'
const {half,lane,laneWidth,spacing}=carriageway
// Approximate lane allocations based on Shutoko junction diagrams.
// Taper and shoulder dimensions in metres are estimates.
export const sections={
 showa:{left:1,right:1,nose:65},tokai:{left:1,right:2,nose:75},
 komaOuter:{left:1,right:2,nose:70},komaUp:{left:1,right:2,nose:80},
 kohInner:{left:1,right:2,nose:66},kohOuter:{left:1,right:2,nose:58},kohUp:{left:2,right:1,nose:62},
 kosuInner:{left:2,right:2,nose:90},kosuOuter:{left:1,right:2,nose:60},kosuUp:{left:2,right:1,nose:64},
 horiDown:{left:1,right:1,nose:58},horiOuter:{left:2,right:2,nose:85},horiInner:{left:1,right:2,nose:62},
 itaIn:{left:2,right:1,nose:65},itaUp:{left:1,right:2,nose:65},
 itaSplit:{left:2,right:2,nose:80},kumaSplit:{left:2,right:2,nose:80},
 nishiIn:{left:2,right:1,nose:68},nishiOut:{left:2,right:1,nose:70},nishiUp:{left:1,right:2,nose:72},nishiFork:{left:1,right:1,nose:66},
 // The inbound ramp from Shibuya follows the main deck for the first 75 m.
 ohashiDown:{left:1,right:2,nose:120},
 ohashiLeft:{left:1,right:2,nose:70},ohashiRight:{left:2,right:1,nose:70},ohashiExit:{left:1,right:1,nose:65},
 oiIn:{left:1,right:1,nose:70},oiLink:{left:1,right:1,nose:58},oiEast:{left:1,right:2,nose:75},oiWest:{left:1,right:2,nose:70},
 ...Object.fromEntries(['ariakeEast','ariakeWest','shinonomeEast','shinonomeWest'].map(key=>[key,{left:1,right:2,nose:68}])),
 hamaIn:{left:2,right:1,nose:60},hamaOut:{left:2,right:1,nose:60},hamaUp:{left:1,right:1,nose:68},
 shibaOut:{left:1,right:2,nose:80},ariake:{left:1,right:1,nose:72},shinonome:{left:1,right:1,nose:72},
 ichiIn:{left:2,right:1,nose:60},
 ichiOut:{left:1,right:2,nose:60},
 ichiUp:{left:1,right:1,nose:68},
 taniIn:{left:1,right:1,nose:64},
 taniOut:{left:1,right:2,nose:60},
 taniUp:{left:1,right:1,nose:80},
 miyakeIn:{left:2,right:1,nose:48},
 miyakeOut:{left:1,right:2,nose:48},
 miyakeUp:{left:2,right:1,nose:48},
 bayNine:{left:1,right:2,nose:68},
 tatsumi:{left:1,right:1,nose:44},
 ryo:{left:2,right:2,nose:44},
 ginza:{left:2,right:2,nose:40},
 ueno:{left:1,right:1,nose:44},
 fukagawa:{left:1,right:1,nose:44},
 edoUp:{left:1,right:1,nose:48},
 hakoUp:{left:1,right:2,nose:48},
 edo:{left:2,right:1,nose:48},
 hako:{left:2,right:1,nose:48},
 kanda:{left:2,right:1,nose:56},
 inner:{left:1,right:2,nose:48},
 outer:{left:1,right:2,nose:52},
 up:{left:2,right:1,nose:44}
}
export function forkView(choice,link){
 if((!choice&&!link)||choice?.only||link?.only)return null
 const spec=sections[choice?.section||link.section]
 const target=link||(choice.shared?choice.left:choice.right||choice.left)
 const side=link?.side??choice.side
 return {shared:!!(link?.shared||choice?.shared),shift:link?.shift||choice?.shift,closed:!!choice?.closed,section:choice?.section||link.section,at:link?.start??choice.at,path:link?link.alt:target.path.slice(target.start/25,target.start/25+13),
  side,nose:spec.nose,own:side>0?spec.left:spec.right,other:side>0?spec.right:spec.left}
}
// Width available beyond the original centre line, toward the gore.
export function extent(m,count,fork){
 if((fork?.shared||fork?.shift||fork?.section==='bayNine')&&count===2)return half
 if(fork?.section==='ohashiDown'&&count===2)return half*smooth((m-78)/44)
 if(fork?.closed&&count===2)return half
 if(fork?.section==="outer"&&count===2)return 4.5+.5*smooth((m-26)/42)
 const t=Math.max(0,Math.min(1,count===1?(m-152)/76:(m-26)/42))
 return half*t*t*(3-2*t)
}
export function constrain(fork,d,x){
 if((fork?.shared||fork?.shift||fork?.section==='bayNine')&&fork.side<0)return x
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
 return fork?.section==='outer'&&fork.side===-1&&m<0?4.5*smooth((m+230)/135):0
}
export function branchLaneShift(fork,link){
 if(fork.shared)return link===fork.left?7:0
 if(fork.section==='outer')return 4.5
 return fork.shift||(fork.section==='bayNine'?7.5:0)
}
export function grade(fork,m,side){
 if(m<=18||m>=364)return 0
 if(fork?.section==='oiIn'&&side===1)return 6.5*smooth((m-18)/150)*(1-smooth((m-240)/124))
 if(fork?.shift&&fork.section.endsWith("West")&&side===-1)return 6.5*smooth((m-18)/136)*(1-smooth((m-210)/154))
 if(['hamaIn','hamaOut','hamaUp','shibaOut','ariake','shinonome','ichiIn','ichiOut','ichiUp','taniIn','taniOut','taniUp','edo','hako','edoUp','hakoUp','fukagawa'].includes(fork?.section)){
  const rise=smooth((m-18)/145)*(1-smooth((m-178)/186))
  return rise*(side===1?4.6:-.8)
 }
 if(fork?.section!=='outer')return 0
 const rise=smooth((m-18)/150)*(1-smooth((m-184)/180))
 return rise*(side===1?5.7:-1.3)
}

export function onOtherLeg(fork,x,index=-1){
 if(fork.closed)return false
 if(fork.shared){
  // Preserve the source lane assignment after the roadway narrows to two.
  const left=index<0?x< -4:index%2===0&&index%3!==0
  return fork.side<0?left:!left
 }
 if(fork.shift||fork.section==='bayNine')return fork.side<0?x< -(fork.shift||7.5):x>0
 if(fork.section!=='outer')return x*fork.side>0
 const toFive=x<0&&index%4===0
 return fork.side<0?toFive:!toFive
}

export function approachCar(fork,m,x,index){
 if(fork?.shared&&m>=0&&m<=300&&index%2===0&&index%3===1)return 1.5
 if(fork?.section!=="outer")return x
 if(!fork||m>=0||index%4!==0||x>=0)return x
 return x-approachWidth(fork,m)

}
// Keep the stacked carriageways separated when flattening a connector.
// Allow room for the sign gantry and the slab beneath the upper deck.
export function forkDeck(deck,fork,m){
 // Ryogoku already has a matched two-level profile on Routes 6 and 7.
 // The generic hump would raise the inbound deck through the split.
 if(fork.section==='ryo')return deck
 const distance=m-fork.at
 const blend=smooth(Math.abs(distance)/180)
 const old=deck.own
 deck.own*=blend
 // At Itabashi the upper road must clear the sign gantry before the
 // carriageways overlap. Keep it underneath when driving the upper deck.
 if((fork.shared||fork.section==='itaIn'||fork.section==='itaUp')&&distance>=-1500&&distance<=1700){
  const lower=fork.section==='kumaSplit'||fork.section==='itaIn'
  const cover=smooth((distance+1120)/300)*(1-smooth((distance-180)/350))
  const clearance=Math.max(10.5*smooth((spacing-deck.x)/2),10.5*cover)
  const separation=Math.max(Math.abs(deck.other-old),clearance)
  deck.other=deck.own+(lower?1:-1)*separation
  return deck
 }
 if(fork.section.startsWith('koh')){
  deck.other=deck.own+1.25*(deck.other-old)
  return deck
 }
 if(fork.section.startsWith('miyake')&&(old>0||deck.other>3)){
  // Keep the other carriageway below the upper C1 even at the seam.
  const sign=old>deck.other?-1:1
  const gap=Math.abs(deck.other-old)
  deck.other=deck.own+sign*(gap+3.2*smooth((gap-3)/3))
  return deck
 }
 if(fork.section==='hakoUp'){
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
