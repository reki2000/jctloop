import {portalEntries} from './portal-entries.js'
// Use each entrance's direction and station in the shared network.
// The extra 48 m matches the end of the taper in junctions.js.
export function mergeApproaches(roads){
 return [
  ['C1','飯倉'],['3','池尻'],['4','初台'],['5','飯田橋'],['9','福住'],['11','台場',true],...portalEntries
 ].map(([code,name,reverse=false,translation])=>{
  const rid=roads.findIndex(r=>r.code===code),road=roads[rid]
  const [m,,english]=road.ev.find(e=>e[1]===name)
  const station=reverse?(road.path.length-1)*25-m:m
  return {code,name,english:translation||(name==='初台'?'Hatsudai':english),rid,reverse,station,start:Math.max(0,station-500)}
 })
}

export function paceMerge(plan,start){
 // Retain lower limits on tight bends and through toll gates.
 const end=Math.min(plan.speed.length-1,Math.ceil((start+650)/plan.step))
 for(let i=Math.floor(start/plan.step);i<=end;i++){
  plan.speed[i]=Math.min(plan.speed[i],60/3.6)
 }
}
