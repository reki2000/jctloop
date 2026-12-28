import {carriageway} from './cross-section.js'
import {crossSection} from './ramp-traffic.js'

// Entries sharing a portal or tunnel in the game network. The direction
// is checked against the road's entrance metadata when building events.
export const portalEntries=[
 ['C1','代官町',false,'Daikancho'],['C1','汐留',true,'Shiodome'],
 ['C2','初台南',false,'Hatsudai-minami'],['C2','中野長者橋',true,'Nakano-chojabashi'],
 ['C2','富ヶ谷',true,'Tomigaya'],['C2','五反田',true,'Gotanda'],
 ['B','幸浦',false,'Sachiura']
]
export function hasPortalEntry(code,label){
 return portalEntries.some(([c,j])=>c===code&&label.replace(/\s*入口$/,'')===j)
}

// Return the outer lining in the same shoulder-relative frame as the
// ramp and its traffic. Allow for the booth's two column bases.
export function entryEnvelope(entries,m){
 for(const r of entries){
  const u=(m-r.from)*(r.dir??-1)
  if(u<0||u>r.length+4)continue
  const {edge,width,height}=crossSection(Math.min(u,r.length),r.linked)
  return {outer:Math.min(-carriageway.lining,edge-width-.91),inner:edge,height,u}
 }
}
