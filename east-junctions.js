import {bayExits} from './road-map.js'
export {eastJunctions} from './junction-build.js'

const ahead=(a,b)=>a.at-b.at
// Keep the current fork visible until both legs are behind the driver.
export function upcoming(network,east,kanda,rid,rev,start){
 const list=[...Object.values(east),kanda].filter(f=>f&&!f.chained&&f.rid===rid&&f.rev===rev)
 // C2 traffic also meets the exits of the section shared with the Bayshore.
 if(rid===east.oiIn.rid)list.push(...bayExits(network,east,rev))
 return list.filter(f=>f.at>=start).sort(ahead)
}

// Manual drives also include Takebashi and forks reached only via a connector.
export function manualForks(network,east,kanda,takebashi,rid,rev,start,entry){
 const list=[...upcoming(network,east,kanda,rid,rev,start),
  ...takebashi.filter(f=>f.rid===rid&&f.rev===rev&&f.at>=start)]
  // A ramp joins beyond the decision made by cars already on the road.
  .filter(f=>!(entry&&f.name===entry.name&&f.at<start+2000)).sort(ahead)
 const next=connectorFork(entry)
 if(next)list.unshift(next)
 return list
}

// A second decision on the ramp itself. Demos plan for next by themselves.
export const connectorFork=entry=>entry?.next||entry?.onward
export const activate=fork=>fork.at-(fork.lead??740)
