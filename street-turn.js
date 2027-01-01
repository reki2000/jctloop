import {carriageway} from './cross-section.js'

const median=carriageway.spacing/2
// Both visits use the same survey line. The player turns through the gap
// in the median while the two carriageways and their sidewalks stay put.
export function turnaround(leg){
 if(!leg?.turnIn&&!leg?.turnOut)return null
 return m=>Math.min(leg.turnIn?m-leg.start:Infinity,leg.turnOut?leg.end-m:Infinity)
}

export function turnPath(plan,leg){
 const {at,origin}=plan
 const distance=turnaround(leg)
 if(!distance)return at
 const run=12
 return (d,x=0,y=0,opposite=false,physical=false)=>{
  const m=origin+d,remaining=distance(m)
  if(opposite||remaining>=run)return at(d,x,y,opposite,physical)
  const dir=leg.turnOut&&leg.end-m===remaining?1:-1
  const base=d-dir*(run-remaining)
  const center=at(base,median,y,false,true)
  const forward=at(base+1,median,y,false,true).sub(at(base-1,median,y,false,true)).setY(0).normalize()
  const right=at(base,median+1,y,false,true).sub(center).normalize()
  const theta=Math.min(Math.PI,(1-remaining/run)*Math.PI/2)
  const radius=center.distanceTo(at(base,x,y,false,physical))
  return center.addScaledVector(right,-radius*Math.cos(theta))
   .addScaledVector(forward,dir*radius*Math.sin(theta))
   .addScaledVector(forward,dir*Math.min(0,remaining+run))
 }
}
