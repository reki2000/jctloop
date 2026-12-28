import {records,takebashiRecords,kandaRecords,sections} from './junction-data.js'
import {join,ramp,turnInto,moveBeside} from './connectors.js'
import {ohashiLoop} from './ohashi.js'
import {buildMovements} from './movements.js'
import {fits} from './movement-fits.js'

const flat=.28 // metres per height unit in network.json
export function compose(network,table){
 const forks={},ids=new Map(network.map((r,i)=>[r.code,i])),reversed=new Map()
 function directed(rid,rev){
  const path=network[rid].path
  if(!rev)return path
  if(!reversed.has(rid))reversed.set(rid,path.slice().reverse())
  return reversed.get(rid)
 }
 function locate(ref){
  if(ref.leg){
   const [key,side]=ref.leg.split('.'),leg=forks[key][side]
   return {rid:leg.rid,rev:leg.rev,path:leg.path,index:leg.start/25+ref.after,leg}
  }
  const rid=ids.get(ref.road)
  if(rid===undefined)throw Error('Unknown road '+ref.road)
  const path=directed(rid,ref.rev),n=path.length
  const sample=ref.sample<0?n+ref.sample:ref.sample
  return {rid,rev:ref.rev,path,index:ref.rev?n-1-sample:sample}
 }
 function fit(spec,src,key){
  const {path,index:i}=src
  if(spec.stay)return {rid:src.rid,rev:src.rev,path,start:i*25}
  if(spec.rest){
   const [k,side]=spec.rest.split('.'),{whole}=forks[k][side]
   return {rid:whole.rid,rev:whole.rev,path:whole.path,start:whole.start+i*25}
  }
  if(spec.loop)return ohashiLoop(src,spec,locate,guidance)
  const dest=locate(spec.start||spec.end),leg={rid:dest.rid,rev:dest.rev}
  if(spec.start){
   leg.start=dest.index*25
   leg.path=spec.turn?turnInto(path,i,dest,spec):join(path,i,dest.path,dest.index,spec.blend,spec)
   if(spec.beside)moveBeside(leg.path,dest.index,path,i,...spec.beside)
  }else{
   Object.assign(leg,ramp(path,i,dest,spec.via.map(([x,z,h=spec.height??4])=>[x,z,h]),spec.spread))
   if(spec.slope){
    const up=spec.slope==='up'
    leg.slope={start:leg.start,end:up?dest.index*25:leg.start+725,up,high:(up?dest.path[dest.index]:path[i])[2]*flat}
   }
   if(spec.link){
    // Drive the link road's own stations up to the forced merge.
    const link=locate(spec.link),first=leg.start/25
    leg.whole={rid:dest.rid,rev:dest.rev,path:leg.path,start:leg.start}
    Object.assign(leg,{rid:link.rid,rev:link.rev,path:leg.path.slice(first,first+link.path.length),start:0})
   }
  }
  if(spec.lift){
   // A crossing inside a tunnel approach, where stored heights do not count.
   const [from,top,hold,end,metres]=spec.lift,ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
   const first=leg.start/25
   for(let k=first;(k-first)*25<end;k++){
    const m=(k-first)*25,[x,z,h]=leg.path[k]
    leg.path[k]=[x,z,h,metres*ease((m-from)/(top-from))*(1-ease((m-hold)/(end-hold)))]
   }
  }
  if(spec.stop)leg.stop=[leg.start+spec.stop[0]*25,...spec.stop.slice(1),'rest']
  if(spec.fourLanes)leg.fourLanes=true
  return leg
 }
 for(const [key,record] of Object.entries(table)){
  const {left,right,from,only,closed}=record,section=record.section||key
  const src=locate(from),traits=sections[section]||{},shared=!!record.shared
  const fork={section,name:record.name,nameEn:record.nameEn,rid:src.rid,rev:src.rev,at:src.index*25,signs:record.signs,
   shared,only:!!only,closed:!!closed,shift:traits.shift,lead:traits.lead??740,
   seam:!!only||!!(left&&right&&!shared),side:right&&!shared?1:-1}
  for(const [spec,dir,side] of [[left,'left',1],[right,'right',-1]]){
   if(!spec)continue
   fork[dir]={...fit(spec,src,key),section,name:record.legName||record.name,side,shared,only:!!only,shift:traits.shift}
  }
  for(const [leg,other] of [[fork.left,fork.right],[fork.right,fork.left]]){
   if(leg)leg.alt=other?other.path.slice(other.start/25,other.start/25+13):src.path.slice(src.index,src.index+13)
  }
  if(record.followsLeft){
   // The approach itself ends here, so finish it along the left leg.
   const j=fork.left.start/25,n=src.path.length-src.index
   fork.path=src.path.slice(0,src.index).concat(fork.left.path.slice(j,j+n))
  }
  Object.assign(fork,guidance(record,traits))
  if(record.chain){fork.chained=true;src.leg[record.chain]=fork}
  forks[key]=fork
 }
 return forks
}

// Spoken guidance follows the panels unless a record has its own wording.
export function guidance({ja,en,signs,pairs},{shift}={}){
 if(ja)return {ja,en}
 const [left,right]=shift?['左端','直進']:pairs?['左2車線','右2車線']:['左','右']
 const [a,b]=shift?['Far left','Ahead']:pairs?['Left two:','Right two:']:['Left','Right']
 return {ja:`${left} ${signs[0].slice(0,2).join(' ')} ／ ${right} ${signs[1].slice(0,2).join(' ')}`,
  en:`${a} ${signs[0][0]} ${signs[0][2]} / ${b} ${signs[1][0]} ${signs[1][2]}`}
}
// Records with fitted control points only, without the generated ramps.
export const fittedJunctions=network=>compose(network,records)
export const eastJunctions=network=>({...fittedJunctions(network),...buildMovements(network,fits)})
export const approaches=network=>Object.values(compose(network,takebashiRecords))
export const kandabashi=(network,historic=false)=>compose(network,{kanda:kandaRecords[historic?'historic':'closed']}).kanda
