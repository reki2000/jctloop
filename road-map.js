import {bayOffset,bayLimits} from './bay-stations.js'
import {urban} from './street-profile.js'
import {smoothRoad,streetLine} from './centerline.js'
import {roundSeam} from './road-window.js'

// Chainage differs between the C2 itinerary and the Bayshore mainline.
// Both use 25 m stations in the same metric grid.
export function bayAlignment(roads){
 const ring=roads.find(r=>r.code==='C2'),bay=roads.find(r=>r.code==='B')
 const at=(road,name)=>road.ev.find(e=>e[1]===name)[0]/25
 const delta=at(ring,'有明JCT')-at(bay,'有明JCT')
 const first=at(ring,'大井JCT')+1,last=at(ring,'葛西JCT')
 if(delta*25!==bayOffset||last*25!==bayLimits[1]+bayOffset||first*25!==bayLimits[0]+bayOffset)
  throw Error('C2 and Bayshore station references have changed')
 function index(rev,i){
  return rev?i+ring.path.length-bay.path.length-delta:i+delta
 }
 return {ring,bay,delta,first,last,index}
}

export function buildRoadMap(rows){
 const roads=rows.map(r=>({...r,path:urban(r.code)&&r.code!=='RB'?streetLine(r.path):smoothRoad(r.path)}))
 const {ring,bay,first,last,delta}=bayAlignment(roads)
 // Keep Oi's turning point separate. Ease the small survey offset back
 // to the C2 endpoint at Kasai, where the ring closes on its first point.
 const end=last-delta
 for(let i=first;i<=last;i++){
  const j=i-delta
  if(j>end-12){
   const t=(j-end+12)/12
   bay.path[j]=bay.path[j].map((v,k)=>v+(ring.path[i][k]-v)*t)
  }
  ring.path[i]=bay.path[j]
 }
 for(const r of roads)Object.freeze(r.path)
 return roads
}

const reversePaths=new WeakMap(),loops=new WeakMap()
export function direction(road,rev){
 const path=road.path
 if(!rev)return path
 if(!reversePaths.has(path))reversePaths.set(path,Object.freeze(path.slice().reverse()))
 return reversePaths.get(path)
}

// Reuse the surveyed road or fitted ramp unless a particular exit
// replaces its tail. A closed loop has its own cached end treatment.
export function drivePath(road,rev,entry,exit,loop=false){
 const base=entry?.path||direction(road,rev)
 if(exit?.path){
  const i=exit.at/25
  return base.slice(0,i).concat(exit.path.slice(i))
 }
 if(!loop)return base
 if(!loops.has(base)){
  const p=base.slice()
  roundSeam(p,p,road.code)
  loops.set(base,Object.freeze(p))
 }
 return loops.get(base)
}

// A shared exit has two station labels but only one ramp, sign and target.
export function ringExit(roads,f){
 const {ring,index}=bayAlignment(roads)
 return {...f,rid:roads.indexOf(ring),at:index(f.rev,f.at/25)*25}
}
export function bayExits(roads,east,rev){
 const exits=rev?[east.bayWest,east.shinonomeWest,east.ariakeWest]:
  [east.ariakeEast,east.shinonomeEast,east.bayEast]
 return exits.map(f=>ringExit(roads,f))
}

// A ring itinerary entering from Route 9 or 11 uses the very same
// connector samples as the corresponding manual Bayshore movement.
export function ringEntry(roads,f,side){
 const {ring,index}=bayAlignment(roads)
 const leg=f[side],rid=roads.indexOf(ring)
 const path=direction(ring,leg.rev).slice()
 const i=leg.start/25,j=index(leg.rev,i)
 for(let k=-3;k<=30;k++)path[j+k]=leg.path[i+k]
 return {...f,[side]:{...leg,rid,path,start:j*25}}
}

// Shared by navigation, the lane taper model and both driving modes.
export function coastalExits(roads,east,rid,rev){
 if(rid===east.oiIn.rid)return bayExits(roads,east,rev)
 if(rid!==east.bayEast.rid)return []
 return rev?[east.bayWest,east.shinonomeWest,east.ariakeWest,east.oiWest,east.tokai]:
  [east.oiEast,east.ariakeEast,east.shinonomeEast,east.bayEast]
}
