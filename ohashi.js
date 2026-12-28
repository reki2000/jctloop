import {ramp} from './connectors.js'

// The enclosed ramp has its own stationing. Keep both exits on the same
// samples until the second decision, then rejoin the original survey grid.
const centre=[-5590,3270]
const exits={
 up:[[-5650,3150],[-5670,3095],[-5640,3048],[-5565,3010],[-5440,2992],[-5250,2948]],
 down:[[-5662,3153],[-5675,3085],[-5580,3010],[-5475,2860],[-5400,2700]]
}
export function ohashiLoop(src,{loop,via,portal,fromYoga},locate,guidance){
 const {path,index:i}=src,{up}=loop,name='大橋JCT'
 // Approximate the oval using two turns with a shared tangent at each end.
 const oval=[]
 for(let k=0;k<=40;k++){
  const a=-Math.PI/2-k*Math.PI/10
  oval.push([centre[0]+78*Math.cos(a),centre[1]+88*Math.sin(a)])
 }
 const dest=locate(loop.end)
 const connection=ramp(path,i,dest,[...via,...oval,...exits[up?'up':'down']])
 const p=connection.path,j=connection.start/25
 // Locate the final pass over the north end of the oval.
 let split=dest.index,best=Infinity
 for(let k=dest.index;k>j;k--){
  const delta=Math.hypot(p[k][0]-centre[0],p[k][1]-centre[1]+88)
  if(delta<best){best=delta;split=k}
  if(best<16&&delta>70)break
 }
 const second=locate(loop.next.end),other=ramp(p,split,second,loop.next.via)
 const left={rid:second.rid,rev:second.rev,...other,name,section:'ohashiExit',side:1,alt:p.slice(split,split+13)}
 // Carry the high deck over the seam to the westbound Shibuya ramp.
 if(up)for(let m=-3;m<=10;m++){
  const k=left.start/25+m,[x,z,h]=left.path[k]
  const t=Math.max(0,m)/10
  left.path[k]=[x,z,h*t+dest.path[dest.index][2]*(1-t)]
 }
 const next={section:'ohashiExit',name,rid:dest.rid,rev:dest.rev,at:split*25,side:-1,left,
  signs:loop.next.signs,...guidance(loop.next)}
 return {rid:dest.rid,rev:dest.rev,...connection,next,spiral:{up,fromYoga:!!fromYoga,portal,
  start:j*25,end:split*25,high:(up?dest.path[dest.index]:path[i])[2]*.28}}
}

// A ramp replaces the destination's chainage until the second fork.
// Keep vertical separation on successive laps even near the tunnel mouth.
export function spiralHeight(spiral,m,normal){
 if(!spiral)return normal
 const {start,end,up,high}=spiral
 if(m<start-75||m>end+200)return normal
 // The ramp from Yoga crosses the first turn near station +210 m.
 // Crest above the crossing, then descend over the full remaining ramp.
 if(spiral.fromYoga&&m<=end){
  const crest=start+200,rise=3.2
  if(m<crest){
   const u=Math.max(0,(m-start)/200)
   return high+rise*u*u*(3-2*u)
  }
  return high+rise-(high+rise+28)*(m-crest)/(end-crest)
 }
 const t=Math.max(0,Math.min(1,(m-end+1175)/1175))
 const y=-28+(high+28)*(up?t:1-t)
 const blend=Math.max(0,(m-end)/200)
 return y+(normal-y)*blend
}
// Straight grade between the elevated road and the C2 tunnel.
export function rampHeight(slope,m,normal){
 if(!slope||m<slope.start-75||m>slope.end)return normal
 const t=Math.max(0,(m-slope.start)/(slope.end-slope.start))
 return -28+(slope.high+28)*(slope.up?t:1-t)
}
