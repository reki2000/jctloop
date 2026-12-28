import {ramp} from './coastal-links.js'

// The enclosed ramp has its own stationing. Keep both exits on the same
// samples until the second decision, then rejoin the original survey grid.
export function ohashiLinks(network){
 const result={},name='大橋JCT'
 function road(code,rev,sample){
  const rid=network.findIndex(r=>r.code===code)
  const path=network[rid].path.slice()
  if(rev)path.reverse()
  return {rid,rev,path,index:rev?path.length-1-sample:sample}
 }
 const shibuya=['3','渋谷　都心環状','Shibuya   C1'],tomei=['3','用賀　東名','Yoga   Tomei']
 const shinjuku=['C2','新宿　東北道','Shinjuku   Tohoku'],bay=['C2','大井　湾岸線','Oi   Bayshore']
 const loop3=['3','渋谷　東名','Shibuya   Tomei'],loop2=['C2','新宿　湾岸線','Shinjuku   Bayshore']
 function fork(section,src,signs,left,right){
  const {rid,rev,index}=src
  const ja='左 '+signs[0].slice(0,2).join(' ')+' ／ 右 '+signs[1].slice(0,2).join(' ')
  const en='Left '+signs[0][2]+' / Right '+signs[1][2]
  return {section,name,rid,rev,at:index*25,signs,ja,en,left,right,side:right?1:-1}
 }
 function build(key,src,side,signs,via,up){
  const {path,index:i}=src
  // Approximate the oval using two turns with a shared tangent at each end.
  const oval=[]
  for(let k=0;k<=40;k++){
   const a=-Math.PI/2-k*Math.PI/10
   oval.push([-5590+78*Math.cos(a),3270+88*Math.sin(a)])
  }
  const dest=up?road('3',true,172):road('C2',true,1458)
  const exit=up?[[-5650,3150],[-5670,3095],[-5640,3048],[-5565,3010],[-5440,2992],[-5250,2948]]:
   [[-5662,3153],[-5675,3085],[-5580,3010],[-5475,2860],[-5400,2700]]
  const connection=ramp(path,i,dest,[...via,...oval,...exit])
  const p=connection.path,j=connection.start/25
  // Locate the final pass over the north end of the oval.
  let split=dest.index,best=Infinity
  for(let k=dest.index;k>j;k--){
   const delta=Math.hypot(p[k][0]+5590,p[k][1]-3182)
   if(delta<best){best=delta;split=k}
   if(best<16&&delta>70)break
  }
  const section=key==='ohashiDown'?'ohashiDown':side<0?'ohashiLeft':'ohashiRight'
  const leg={...dest,...connection,name,section,side:-side,coastal:true,alt:path.slice(i,i+13)}
  const second=up?road('3',false,212):road('C2',false,1504)
  const other=ramp(p,split,second,up?[[-5668,3168],[-5770,3198]]:
   [[-5668,3177],[-5723,3221],[-5722,3295],[-5615,3360],[-5420,3380]])
  const left={...second,...other,name,section:'ohashiExit',side:1,coastal:true,alt:p.slice(split,split+13)}
  // Carry the high deck over the seam to the westbound Shibuya ramp.
  if(up)for(let m=-3;m<=10;m++){
   const k=left.start/25+m,[x,z,h]=left.path[k]
   const t=Math.max(0,m)/10
   left.path[k]=[x,z,h*t+dest.path[dest.index][2]*(1-t)]
  }
  leg.next=fork('ohashiExit',{...dest,index:split},up?[tomei,shibuya]:[bay,shinjuku],left)
  leg.spiral={
   up,fromYoga:key==='ohashiUp',portal:key==='ohashiDown'?150:70,
   start:j*25,end:split*25,high:(up?dest.path[dest.index]:path[i])[2]*.28
  }
  result[key]=fork(section,src,signs,side<0?leg:undefined,side>0?leg:undefined)
 }
 build('ohashiIn',road('C2',false,1460),1,[bay,loop3],
  [[-5400,2660],[-5480,2790],[-5480,2940],[-5490,3110],[-5530,3172]],true)
 build('ohashiOut',road('C2',true,1502),-1,[loop3,shinjuku],
  [[-5360,3390],[-5450,3300],[-5490,3210],[-5540,3184]],true)
 build('ohashiDown',road('3',false,174),-1,[loop2,tomei],
  [[-5180,2950],[-5300,3050],[-5420,3130],[-5520,3174]],false)
 build('ohashiUp',road('3',true,210),1,[shibuya,loop2],
  [[-5798,3189],[-5745,3191],[-5670,3232],[-5580,3280],[-5500,3284],[-5454,3232],[-5478,3188],[-5530,3181]],false)
 return result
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

// Gameplay ceiling. The demo's wet-weather multiplier gives 41 km/h in rain.
const spiralLimit=50/3.6
export function limitSpiral(plan,exit){
 const {speed,step}=plan
 // Playback uses the tour station, which can differ from the local ramp.
 const rates=plan.playback??=new Float32Array(speed.length).fill(1)
 for(let i=Math.max(0,Math.ceil((exit-1125)/step));i*step<exit&&i<rates.length;i++){
  const m=exit-i*step,t=Math.min(1,m/75,(1125-m)/75)
  rates[i]=1+t*t*(3-2*t)
 }
 const from=Math.max(0,Math.floor((exit-1125)/step))
 const to=Math.min(speed.length-1,Math.ceil((exit+80)/step))
 for(let i=from;i<=to;i++)speed[i]=Math.min(speed[i],spiralLimit)
}

// Keep manual braking available all the way to a stop.
export function spiralSpeed(spiral,d,v,dt){
 if(!spiral||d<spiral.start||d>spiral.end+80)return v
 const target=spiralLimit
 const approach=Math.max(0,spiral.end-1125-d)
 return Math.min(v,Math.max(v-19*dt,Math.sqrt(target*target+30*approach)))
}
