import {isUrayasu} from './parking.js'
import {hasPortalEntry} from './portal-entries.js'
const pairLength=210
// Metres before and after its event that the ramps of an interchange take.
const extents={exit:[48,140],entry:[140,48],both:[48,pairLength+48]}
// Move interchanges to the nearest place outside the busy stretches, where a
// fork or a connecting ramp needs the side of the road.
export function makeRoom(events,busy){
 const clear=(a,b)=>busy.every(([from,to])=>b<=from||a>=to)
 for(const e of events){
  const [before,after]=extents[e[9]]||[]
  if(!before||clear(e[0]-before,e[0]+after))continue
  const places=busy.flatMap(([from,to])=>[from-after,to+before]).filter(m=>m>before&&clear(m-before,m+after))
  if(places.length)e[0]=places.reduce((a,b)=>Math.abs(b-e[0])<Math.abs(a-e[0])?b:a)
 }
}
// Chainage is local to the current streaming window. Keep complete tapers
// across window boundaries, including the advance signs for the next window.
export function junctions(events,length,rural){
 const ramps=[],boards=[]
 function ramp(pos,merge,toll=false,linked=0,blocked=false,etc=false,separate=false){
  const dir=merge?-1:1
  const from=pos-48*dir
  ramps.push({from,dir,toll,etc,blocked,linked:linked>0,length:separate?128:linked?linked/2+48:188,returnToll:linked===pairLength})
 }
 function board(pos,j,e,hint,arrow,badge,town=false,direction=false,signs,turn,shared,exitNumber,section){
  if(pos<4||pos>length+32)return
  boards.push({pos,j,e,hint,arrow,badge,town,direction,signs,turn,shared,exitNumber,section})
 }
 for(const event of events){
  const [d,j,e,code,,note,,branch,english,kind,site]=event
  if(kind==='choice'){
   for(const m of [500,150,40])board(d-m,j,english||e,branch,site?.closed||site?.only?'↑':code==='5'?'↑':branch?.startsWith('左端 5')?'↖':'↗',m+' m',false,true,site?.signs,site?.turn,site?.shared,undefined,site?.section)
   continue
  }
  if(code==='town'){board(d,j,e,'','','',true);continue}
  if(code==='toll'||code==='sight'||code==='river'){
   const gate=code==='toll'
   board(d-(gate?300:code==='river'?site.span/2+35:90),j,e,code==='river'?note:gate?'料金所　速度を落としてください':'','↑',gate?'300 m':'◆')
   continue
  }
  // The ramps of a drivable junction are drawn with their fork.
  if(kind==='passing'){
   board(d-72,j,e,note||'本線を直進','↑',code)
   continue
  }
  const rest=code==='rest'||/[SP]A/.test(j)
  const fork=kind==='junction'||/JCT/.test(j)
  const pair=rest||kind==='both'||(!kind&&/出入口|IC/.test(j))
  const enter=kind==='entry'||(!kind&&!pair&&/入口/.test(j))
  const exit=pair||fork||kind==='exit'||(!kind&&/出口/.test(j))
  const badge=site?.number||(rest?'P':code)
  const hint=site?.etc&&enter?'ETC専用入口　左から合流':fork&&branch?'分岐　'+branch:branch||(fork?(note||'本線を直進'):rest?'休憩施設 ／ 本線は直進':enter?'左から合流':exit?'出口 ／ 本線は直進':'')
  const arrow=enter?'↗':exit?'↖':'↑'
  // Leave 50 m between the two independent ramp ends. Only playable
  // return routes share a lower deck. Hakozaki has its own rotary.
  const link=pair&&!fork?(rest?290:isUrayasu(event)?pairLength:0):0
  const separate=pair&&!fork&&!link
  const rotary=code==='6M'&&j.includes('箱崎')&&!fork
  if(exit&&!rotary)ramp(d,false,!rest&&!fork&&rural,link,fork,false,separate)
  if(enter&&!rotary){
   ramp(d,true,true,0,false,site?.etc)
   if(hasPortalEntry(code,j))ramps.at(-1).portal=true
   if(badge==='703'||badge==='C45')ramps.at(-1).approach=badge
  }
  const name=rest?j+' 入口':pair?j.replace('出入口','').trim()+' 出口':j
  const exitNumber=exit&&!fork&&!rest&&!rural?(site?.exitNumber||site?.number?.split('/').at(-1)||'EXIT'):null
  if(exit||enter){
   const advance=rural?1000:300
   board(d-advance,name,e,hint,arrow,advance===1000?'1 km':'300 m',false,false,null,null,false,exitNumber)
  }
  board(d-72,name,e,hint,arrow,badge,false,false,null,null,false,exitNumber)
  if(pair){
   const merge=d+(rest?290:pairLength)
   if(!rotary)ramp(merge,true,!rest,link,fork,site?.etc,separate)
   board(merge-58,rest?j+' 出口合流':j.replace('出入口','').trim()+' 入口',e+' · Merge',site?.etc?'ETC専用入口　左から合流':'左から本線に合流','↗',badge)
  }
 }
 const open=d=>ramps.some(({from,dir})=>(d-from)*dir>=-2&&(d-from)*dir<=68)
 // At shared IC / PA sites keep both names but use one gantry.
 boards.sort((a,b)=>a.pos-b.pos)
 for(let i=boards.length-1;i>0;i--){
  const a=boards[i-1],b=boards[i]
  if(!a.direction&&!b.direction&&!a.town&&!b.town&&b.pos-a.pos<36){
   a.j+='・'+b.j
   a.e+=' / '+b.e
   boards.splice(i,1)
  }
 }
 return {ramps,boards,open}
}
