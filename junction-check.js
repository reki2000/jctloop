import {sections} from './junction-data.js'
import {compose} from './junction-build.js'

const recordKeys=new Set(['section','name','nameEn','legName','from','chain','lanes','nose','lead','shift','shared','pairs','only','closed',
 'left','right','signs','ja','en','arrow','climb','stack','level','widen','addedLane','centre','panel','centrePlate','curveWarning','gantry','laneColours','screen','followsLeft'])
const legKeys=new Set(['start','turn','ease','behind','beside','climbFrom','blend','arms','flyover','end','via','height','slope','link','stay','rest','loop','portal','fromYoga','stop','fourLanes','spread','lift'])
const stacks=['surveyed','above','below','spread','separate','cover']
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// Look for contradictions a drawing would only reveal at the wheel.
// Returns one readable line per problem.
export function checkJunctions(network,table){
 const problems=[]
 let forks
 for(const [key,r] of Object.entries(table)){
  const say=text=>problems.push(key+': '+text)
  for(const k in r)if(!recordKeys.has(k))say('unknown field '+k)
  if(!r.name)say('has no name')
  if(!r.left&&!r.right)say('has no leg')
  for(const side of ['left','right']){
   const leg=r[side]
   if(!leg)continue
   for(const k in leg)if(!legKeys.has(k))say(side+' leg has unknown field '+k)
   const ways=['start','end','stay','rest','loop'].filter(k=>leg[k])
   if(ways.length!==1)say(side+' leg needs exactly one of start, end, stay, rest or loop')
   if(leg.start&&!leg.turn===!leg.blend)say(side+' leg needs either turn or blend')
   if(leg.end&&!leg.via?.length)say(side+' leg has no control points')
  }
  for(const ref of [r.from,...['left','right'].flatMap(s=>r[s]?[r[s].start,r[s].end,r[s].link]:[])]){
   if(!ref||ref.leg)continue
   const road=network.find(n=>n.code===ref.road)
   if(!road)say('unknown road '+ref.road)
   else if(ref.sample>=road.path.length||ref.sample< -road.path.length)say(`sample ${ref.sample} is beyond road ${ref.road}`)
  }
  if(r.only){
   if(!r.left||r.right)say('a forced merge has a left leg only')
   if(!r.ja||!r.en)say('a forced merge needs ja and en')
   continue
  }
  const s=sections[r.section||key]
  if(!s?.lanes||!s.nose)say('needs lanes and nose')
  else if(s.lanes.some(n=>n!==1&&n!==2))say('a leg has one or two lanes')
  if(s?.stack&&!stacks.includes(s.stack))say('unknown stack '+s.stack)
  if(r.shared&&s?.lanes?.join()!=='2,2')say('shared forks need two lanes on both legs')
  if(s?.shift&&r.right)say('a far left exit has no right leg')
  if(!r.signs&&!(r.ja&&r.en))say('needs signs, or ja and en')
  if(r.signs&&(r.signs.length!==2||r.signs.some(row=>row.length<3||row.some(t=>!t))))say('signs need two rows of route, Japanese and English')
 }
 if(problems.length)return problems
 try{forks=compose(network,table)}catch(e){return [e.message]}
 for(const [key,f] of Object.entries(forks)){
  const say=text=>problems.push(key+': '+text),r=table[key]
  const road=network[f.rid],end=(road.path.length-1)*25
  if(!f.chained){
   const at=f.rev?end-f.at:f.at
   const site=road.ev.filter(e=>e[1]===f.name)
   const loop=distance(road.path[0],road.path.at(-1))<60
   const gap=Math.min(...site.map(e=>{const d=Math.abs(e[0]-at);return loop?Math.min(d,end-d):d}))
   if(!site.length)say(`${f.name} is not on road ${road.code}`)
   else if(gap>1100)say(`lies ${gap} m from ${f.name} on road ${road.code}`)
   if(f.at-f.lead<0&&f.at<300)say('is too close to the start of the road')
  }
  for(const side of ['left','right']){
   const leg=f[side]
   if(!leg)continue
   const i=leg.start/25,p=leg.path
   if(!Number.isInteger(i)||i<0||i+13>p.length){say(side+' leg starts outside its path');continue}
   if(!r[side].beside&&r.from.road){
    // A forced merge continues the ramp, which replaced the link road.
    const [from,dir]=r[side].rest?.split('.')||[]
    const src=from?forks[from][dir].path:f.rev?road.path.slice().reverse():road.path
    if(distance(p[i],src[f.at/25])>.01||distance(p[i+1],src[f.at/25+1])>.01)say(side+' leg does not continue the approach')
   }
   for(let k=Math.max(1,i);k<Math.min(p.length,i+40);k++){
    const ds=distance(p[k],p[k-1])
    if(!(ds>15&&ds<34)){say(`${side} leg has samples ${ds.toFixed(1)} m apart at +${(k-i)*25} m`);break}
   }
  }
 }
 return problems
}
