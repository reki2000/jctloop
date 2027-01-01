// Offline input for both PLATEAU and GSI. Use the same smoothed stations,
// lane tapers and sidewalk edges as the driving view.
import {CatmullRomCurve3,Vector3} from 'three'
import roads from './data/network.json' with {type:'json'}
import {urban} from './street-profile.js'
import {smoothRoad,streetLine} from './centerline.js'
import {laneProfile} from './lanes.js'
import {streetSection} from './street-width.js'
const paths={}
for(const {code,path} of roads.filter(r=>urban(r.code))){
 const total=(path.length-1)*25,lanes=laneProfile(code,total)
 const points=(code==='RB'?smoothRoad:streetLine)(path).map(([x,z])=>new Vector3(x,0,z))
 const curve=new CatmullRomCurve3(points)
 const rows=paths[code]=[]
 function sample(m){
  const {x,z}=curve.getPoint(m/total)
  // RB has its own split decks and rail corridor.
  return [x,z,code==='RB'?22:streetSection(code,m,lanes.extra(m)).half+.75]
 }
 rows.push(sample(0))
 for(let m=0;m<total;m+=25){
  const a=rows.at(-1),b=sample(m+25)
  // Keep straights compact. Refine curves and lane tapers to five metres.
  const inner=[5,10,15,20].map(d=>sample(m+d))
  if(Math.abs(b[2]-a[2])>.05||inner.some(([x,z],j)=>{
   const t=(j+1)/5
   return Math.hypot(x-a[0]-(b[0]-a[0])*t,z-a[1]-(b[1]-a[1])*t)>.15
  }))rows.push(...inner)
  rows.push(b)
 }
}
console.log(JSON.stringify(paths))
