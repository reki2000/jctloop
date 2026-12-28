import {portalEntries} from './portal-entries.js'
// Use each entrance's direction and station in the shared network.
// The extra 48 m matches the end of the taper in junctions.js.
const stationNames={
 初台:'Hatsudai',井土ヶ谷:'Idogaya',参宮橋:'Sangubashi',池尻大橋:'Ikejiri-ohashi',
 門前仲町:'Monzen-nakacho',お台場海浜公園:'Odaiba-kaihinkoen',新豊洲:'Shin-toyosu',舎人公園:'Toneri-koen'
}
export function mergeApproaches(roads){
 return [
  ['C1','飯倉'],['3','池尻'],['4','初台'],['5','飯田橋'],['9','福住'],['11','台場',true],...portalEntries,
  ['1U','上野',true],['1H','勝島'],['2','目黒',true],['3','三軒茶屋',true],
  ['4','代々木',true],['5','護国寺',true],['6M','駒形',true],
  ['7','一之江',true],['9','木場',true],['9','塩浜'],['10','豊洲'],
  ['B','磯子'],['K1','浜川崎',true],['K3','永田',true],['S1','加賀',true],['6S','八潮',true]
 ].map(([code,name,reverse=false,translation])=>{
  const rid=roads.findIndex(r=>r.code===code),road=roads[rid]
  const [m,,english,,,stationJa,stationEn]=road.ev.find(e=>e[1]===name)
  const station=reverse?(road.path.length-1)*25-m:m
  return {code,name,stationJa,stationEn:stationNames[stationJa]||stationEn,
   english:translation||(name==='初台'?'Hatsudai':english),rid,reverse,station,start:Math.max(0,station-500)}
 })
}

export function paceMerge(plan,start){
 // Retain lower limits on tight bends and through toll gates.
 const end=Math.min(plan.speed.length-1,Math.ceil((start+650)/plan.step))
 for(let i=Math.floor(start/plan.step);i<=end;i++){
  plan.speed[i]=Math.min(plan.speed[i],60/3.6)
 }
}
