import {carriageway} from './cross-section.js'
const {laneWidth,lane}=carriageway
// MLIT R3 census, column 122. Metres refer to the game's forward centreline.
// Rows add one or more lanes outside the two through lanes. Keep just three
// per direction on the seven-lane Ariake–Shinonome section pending a split.
const intervals={
 // Tokyo arterials, approximate station boundaries listed in STREET-ROADS.md.
 KEI1:[[0,5350,2],[9475,10975,2]],
 KEI2:[[0,9775],[0,2350]],
 KOS:[[0,7700],[0,2050],[4700,7700]],
 NAKA:[[0,8650]],
 SHOWA:[[4025,6875]],
 TAMA:[[1825,7625]],
 C1:[[9850,11125],[12725,13925]],
 C2:[[12100,13225,2],[25125,26200,2],[46125,56550],[51500,56550]],
 '5':[[7875,8975,2]],
 B:[[0,Infinity],[46025,52050]],
 local0:[[3970,5310]],local3:[[5895,7235]]
}
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function laneProfile(code,total,reverse=false){
 const spans=[],warnings=new Set(),ring=code==='C1'||code==='C2'
 for(const [start,end,count=1] of intervals[code]||[]){
  if(start>=total)continue
  const a=reverse?total-Math.min(total,end):start,b=reverse?total-start:Math.min(total,end)
  const keepLeft=a===0&&!ring,keepRight=b===total&&!ring
  // Stagger adjacent tapers to let the outermost lane merge first.
  for(let i=0;i<count;i++)spans.push([keepLeft?-Infinity:a+i*115,keepRight?Infinity:b-i*115])
  if(!keepRight)warnings.add(b)
 }
 function extra(d){
  let width=0
  for(const [a,b] of spans)width+=laneWidth*smooth((d-a)/190)*smooth((b-d)/190)
  return width
 }
 return {extra,warnings:[...warnings]}
}
// Leader/follower ordering is maintained across the entire merging group.
// Cars move inwards before the shoulder reaches their lane.
export function trafficX(car,extra,i){
 if(car.x>0)return car.x
 return -lane-Math.min((i%3)*laneWidth,extra)
}
export function mergeAssist(x,before,after){
 if(after>=before||x>=-lane)return x
 return Math.min(-lane,x+Math.max(0,Math.min(before,-lane-x)-after))
}

// Hold all four lanes right up to the gore. The selected pair then becomes
// a normal two-lane carriageway, with no lane-drop warning or merge assist.
export function sharedLanes(lanes,fork,link){
 const at=fork?.at??link.start,extra=lanes.extra
 lanes.extra=m=>{
  if(m<at-600||m>at+550)return extra(m)
  if(!fork||m>=at)return 0
  return Math.max(extra(m),2*laneWidth*Math.min(1,(m-at+600)/100))
 }
 lanes.warnings=lanes.warnings.filter(m=>Math.abs(m-at)>550)
}

// The Misato inbound approach has two lanes toward Horikiri and one
// toward Kohoku. Carry the extra lane until the common section takes over.
export function kosugeLanes(lanes,code,rev,total,link){
 const incoming=code==='6S'&&rev
 const joining=link?.section==='kosuUp'&&rev
 if(!incoming&&!joining)return
 const extra=lanes.extra
 lanes.extra=m=>{
  const t=Math.max(0,Math.min(1,incoming?(m-total+980)/210:(link.start+560-m)/150))
  return Math.max(extra(m),laneWidth*smooth(t))
 }
}

// A right-hand leg starts with its left edge drawn in towards the gore. Open
// the extra lanes only once that edge has reached its full width.
export function legLanes(lanes,link){
 if(link?.side!==-1||link.shared||link.shift)return
 const extra=lanes.extra,open=link.start+228
 lanes.extra=m=>m<open-300||m>open+150?extra(m):extra(m)*smooth((m-open)/150)
}
