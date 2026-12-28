import {buildRoadMap,bayExits} from './road-map.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {upcoming,activate} from './east-junctions.js'
import {kandabashi,fittedJunctions} from './junction-build.js'
import {follow} from './takebashi.js'
import {decks} from './carriageways.js'
import {forkDeck,forkView} from './fork-width.js'
const n=buildRoadMap(JSON.parse(readFileSync('data/network.json'))),original=JSON.stringify(n)
const east=fittedJunctions(n),{edo,hako,edoUp,hakoUp,ginza,ueno,fukagawa}=east,k=kandabashi(n)
assert.deepEqual(upcoming(n,east,k,edo.rid,true,k.at-800),[k,edo])
assert.deepEqual(upcoming(n,east,k,edo.rid,false,0),[east.miyakeIn,east.taniIn,east.ichiIn,east.hamaIn,ginza])
assert.deepEqual(upcoming(n,east,k,fukagawa.rid,true,0),[fukagawa])
assert.deepEqual(upcoming(n,east,k,fukagawa.left.rid,true,fukagawa.left.start),[edoUp])
assert.deepEqual(upcoming(n,east,k,fukagawa.right.rid,false,fukagawa.right.start),[east.ryo,east.horiDown])
assert.deepEqual(upcoming(n,east,k,hako.right.rid,false,hako.right.start),[east.tatsumi])
assert.equal(east.tatsumi.left.rev,false)
assert.equal(east.tatsumi.right.rev,true)
assert.equal(fukagawa.left.rev,true)
assert.equal(fukagawa.right.rev,false)
assert(activate(ueno)>48&&activate(ueno)<ueno.at)
assert.deepEqual(upcoming(n,east,k,hako.rid,false,0),[hako,east.ryo,east.horiDown])
assert.deepEqual(upcoming(n,east,k,hako.rid,true,0),[hakoUp,edoUp])
assert.deepEqual(upcoming(n,east,k,hako.rid,true,hakoUp.at+1),[edoUp])
assert(activate(edoUp)>hakoUp.at+300)
assert.equal(edoUp.left.rev,true)
assert.equal(edoUp.right.rev,false)
assert.equal(hakoUp.left.rev,false)
assert(activate(edo)>k.at+300)
assert(activate(hako)>300)
for(const [f,x,code] of [[edo,-2,'6M'],[edo,0,'C1'],[edo,2,'C1'],[hako,-2,'6M'],[hako,2,'9'],
 [hakoUp,-2,'9'],[hakoUp,2,'6M'],[edoUp,-2,'C1'],[edoUp,2,'C1'],
 [east.ichiIn,-2,'C1'],[east.ichiIn,2,'2'],[east.ichiOut,-2,'2'],[east.ichiOut,2,'C1'],
 [east.ichiUp,-2,'C1'],[east.ichiUp,2,'C1'],
 [east.taniIn,-2,'C1'],[east.taniIn,2,'3'],[east.taniOut,-2,'3'],[east.taniOut,2,'C1'],
 [east.taniUp,-2,'C1'],[east.taniUp,2,'C1'],
 [east.miyakeIn,-2,'C1'],[east.miyakeIn,2,'4'],[east.miyakeOut,-2,'4'],[east.miyakeOut,2,'C1'],
 [east.miyakeUp,-2,'C1'],[east.miyakeUp,2,'C1'],
 [east.tatsumi,-2,'B'],[east.tatsumi,2,'B'],
 [east.ryo,-2,'6M'],[east.ryo,2,'7'],
 [ginza,-2,'C1'],[ginza,2,'6M'],[ueno,-2,'C1'],[ueno,2,'1U'],
 [fukagawa,-2,'6M'],[fukagawa,2,'6M']]){
 const src=f===ueno?ginza.left.path:n[f.rid].path.slice()
 if(f.rev)src.reverse()
 const start=f.at/25
 for(const step of [.01,1,11.18]){
  const link=follow(f,f.at-step,f.at,x)
  assert.equal(n[link?.rid??f.rid].code,code)
  assert.equal(follow(f,f.at,f.at+step,x),undefined)
  if(!link)continue
  const j=link.start/25
  if(j>=3)assert.deepEqual(link.path.slice(j-3,j),src.slice(start-3,start))
  assert.deepEqual(link.path.slice(j,j+2),src.slice(start,start+2))
  assert.equal(forkView(null,link).path.length,13)
  const destination=n[link.rid].path.slice()
  if(link.rev)destination.reverse()
  const span=/^(tani|ichi)/.test(f.section)?33:f===east.miyakeUp?25:22
  assert.deepEqual(link.path.slice(j+span),destination.slice(j+span))
  for(let i=j+1;i<=j+span;i++){
   const ds=Math.hypot(...link.path[i].map((v,j)=>v-link.path[i-1][j]))
   assert(ds>18&&ds<31,ds)
  }
 }
}
assert.equal(original,JSON.stringify(n))
const route=n[hakoUp.rid],layout=decks('6M',(route.path.length-1)*25,true,route.ev)
for(let d=hakoUp.at-400;d<hakoUp.at+400;d++){
 const raw=layout(d),deck=forkDeck({...raw},hakoUp,d)
 if(raw.x<10.7)assert(deck.other-deck.own>=raw.other-raw.own-1e-6)
 if(d>=hakoUp.at-160&&d<=hakoUp.at+50)assert(deck.other-deck.own>=10.4)
}
import {junctions} from './junctions.js'
const {boards}=junctions([[1000,'箱崎JCT','Hakozaki','6M',,,,hakoUp.ja,hakoUp.en,'choice'],[1020,'浜町入口','Hamacho','6M',,,,,,'entry']],1600,false)
assert.deepEqual(boards.filter(b=>b.direction&&b.j==='箱崎JCT').map(b=>b.pos),[500,850,960])

// The Route 6 and Route 7 lanes stay on their respective levels through
// both Ryogoku handoffs, including the view built after the split.
const {ryo,ryoUp}=east
function ryogokuDeck(rid,rev,station,fork){
 const road=n[rid],length=(road.path.length-1)*25
 const ev=road.ev.map(e=>[rev?length-e[0]:e[0],...e.slice(1)])
 const deck=decks(road.code,length,rev,ev)(station)
 return fork?forkDeck(deck,fork,station):deck
}
for(const [fork,link] of [[ryo,ryo.right],[ryoUp,ryoUp.left]]){
 const approachView=forkView(fork),entryView=forkView(null,link)
 for(let m=0;m<=75;m+=5){
  const source=ryogokuDeck(fork.rid,fork.rev,fork.at+m,approachView)
  const dest=ryogokuDeck(link.rid,link.rev,link.start+m,entryView)
  for(const deck of [source,dest]){
   const clearance=(deck.other-deck.own)*(fork.rev?1:-1)
   assert(clearance>=8.3,`${fork.section} at +${m} m: ${clearance} m clearance`)
  }
  assert.equal(source.own,dest.own)
  assert.equal(source.other,dest.other)
 }
}
for(const rid of [ryo.rid,ryoUp.rid]){
 const road=n[rid],length=(road.path.length-1)*25
 const start=rid===ryo.rid?ryo.at-350:0,end=rid===ryo.rid?ryo.at+800:550
 for(let m=start;m<=end;m+=5){
  const down=ryogokuDeck(rid,false,m),up=ryogokuDeck(rid,true,length-m)
  assert.deepEqual(up,{x:down.x,own:down.other,other:down.own})
  if(down.x<10.5)assert(down.own-down.other>6)
  const next=ryogokuDeck(rid,false,m+5)
  assert(Math.abs(next.other-down.other)<.2)
 }
}

for(const only of [east.uenoUp,east.ryoUp]){
assert.deepEqual(upcoming(n,east,k,only.rid,true,0),only===east.ryoUp?[east.komaUp,only]:[only])
assert.equal(forkView(only),null)
for(const x of [-2,0,2]){
 const out=follow(only,only.at-1,only.at,x)
 assert.equal(n[out.rid].code,only===east.uenoUp?'C1':'6M')
 assert(out.rev)
 assert.equal(forkView(null,out),null)
 assert.deepEqual(out.path.slice(out.start/25,out.start/25+2),n[only.rid].path.slice(1,3).reverse())
 for(let i=out.start/25+1;i<out.start/25+21;i++){
  const ds=Math.hypot(...out.path[i].map((v,j)=>v-out.path[i-1][j]))
  assert(ds>18&&ds<31,ds)
 }
}
}
for(const f of [east.bayEast,east.bayWest]){
 const {left,rev}=f
 assert.deepEqual(upcoming(n,east,k,f.rid,rev,0),rev?[f,east.shinonomeWest,east.ariakeWest,east.oiWest,east.tokai]:[east.oiEast,east.ariakeEast,east.shinonomeEast,f])
 assert.deepEqual(upcoming(n,east,k,f.rid,rev,east.tatsumi[rev?'right':'left'].start),rev?[east.shinonomeWest,east.ariakeWest,east.oiWest,east.tokai]:[])
 assert.equal(follow(f,f.at-1,f.at,-9),left)
 for(const x of [-6,-2,2])assert.equal(follow(f,f.at-1,f.at,x),undefined)
 assert.equal(left.stop[1],rev?'辰巳第二PA':'辰巳第一PA')
 assert.deepEqual(upcoming(n,east,k,left.rid,left.rev,left.start),[fukagawa])
 const src=n[f.rid].path.slice()
 if(rev)src.reverse()
 const first=left.start/25
 assert.deepEqual(left.path.slice(0,first+2).map(p=>p.slice(0,3)),src.slice(f.at/25-first,f.at/25+2))
 for(let i=1;i<=50;i++){
  const ds=Math.hypot(...left.path[i].map((v,j)=>v-left.path[i-1][j]))
  assert(ds>18&&ds<31,ds)
 }
}
assert.equal(east.miyakeUp.left.rev,true)
assert.equal(east.miyakeUp.right.rev,false)
assert.deepEqual(upcoming(n,east,k,east.miyakeUp.rid,true,0),[east.nishiUp,east.miyakeUp])
for(const f of [east.miyakeIn,east.miyakeOut]){
 const c=n[f.rid],deckAt=decks(c.code,(c.path.length-1)*25,f.rev,c.ev)
 for(let m=f.at-500;m<f.at+500;m+=5){
  const deck=forkDeck(deckAt(m),f,m)
  if(deck.x<10.7)assert((deck.other-deck.own)*(f.rev?-1:1)>9)
 }
}
assert.equal(east.taniUp.left.rev,true)
assert.equal(east.taniUp.right.rev,false)
assert.deepEqual(upcoming(n,east,k,east.taniUp.rid,true,0),[east.ohashiUp,east.taniUp])
assert.deepEqual(upcoming(n,east,k,east.taniOut.rid,true,0),[east.hamaOut,east.ichiOut,east.taniOut,east.miyakeOut,k,edo])
assert(activate(east.taniIn)>east.miyakeIn.at+300)
assert(activate(east.miyakeOut)>east.taniOut.at+300)
assert.equal(east.ichiUp.left.rev,true)
assert.equal(east.ichiUp.right.rev,false)
assert.deepEqual(upcoming(n,east,k,east.ichiUp.rid,true,0),[east.ichiUp])
assert(activate(east.ichiIn)>east.taniIn.at+300)
assert(activate(east.taniOut)>east.ichiOut.at+300)
for(const f of [east.taniIn,east.taniOut,east.taniUp,east.ichiIn,east.ichiOut,east.ichiUp]){
 const event=[f.at,f.name,'Tanimachi JCT',n[f.rid].code,,,,f.ja,f.en,'choice']
 const signs=junctions([event],f.at+300,false)
 assert.deepEqual(signs.boards.map(b=>f.at-b.pos),[500,150,40])
 assert.equal(signs.ramps.length,0)
}

// C1 → Haneda → Daiba → Bayshore → Harumi and the return approaches.
for(const [f,l,r] of [
 [east.hamaIn,'C1','1H'],[east.hamaOut,'1H','C1'],[east.hamaUp,'C1','C1'],
 [east.shibaOut,'11','1H'],[east.shibaUp,'1H','1H'],
 [east.ariake,'B','B'],[east.shinonome,'B','B'],
 [east.ariakeEast,'11','B'],[east.ariakeWest,'11','B'],
 [east.shinonomeEast,'10','B'],[east.shinonomeWest,'10','B']
]){
 const src=n[f.rid].path.slice(),i=f.at/25
 if(f.rev)src.reverse()
 assert(n[f.rid].ev.some(e=>e[1]===f.name))
 assert.equal(upcoming(n,east,k,f.rid,f.rev,f.at-1)[0],f)
 for(const [x,code] of [[-(f.shift||0)-2,l],[2,r]]){
  const leg=follow(f,f.at-11,f.at+2,x)
  assert.equal(n[leg?.rid??f.rid].code,code)
  if(!leg)continue
  const j=leg.start/25,p=leg.path,back=Math.min(j,3)
  assert.deepEqual(p.slice(j-back,j+2),src.slice(i-back,i+2))
  const dest=n[leg.rid].path.slice()
  if(leg.rev)dest.reverse()
  assert.deepEqual(p.slice(j+39),dest.slice(j+39))
  for(let m=j+1;m<p.length&&m<=j+39;m++){
   const ds=Math.hypot(...p[m].map((v,h)=>v-p[m-1][h]))
   assert(ds>18&&ds<31.2,f.section+' '+ds)
  }
  if(!f.only)assert.equal(forkView(null,leg).path.length,13)
 }
 if(f.shift)assert.equal(follow(f,f.at-1,f.at,-f.shift+1),undefined)
}
for(const f of [east.ariake,east.shinonome,east.hamaUp]){
 assert.equal(f.left.rev,f===east.hamaUp)
 assert.notEqual(f.left.rev,f.right.rev)
}
for(const [leg,next] of [[east.hamaIn.right,east.shibaOut],[east.shibaOut.left,east.ariake],
 [east.ariake.left,east.shinonomeEast],[east.shinonome.right,east.ariakeWest],
 [east.ariakeWest.left,east.shibaUp],[east.shibaUp.left,east.hamaUp]]){
 assert.equal(upcoming(n,east,k,leg.rid,leg.rev,leg.start).find(f=>f.name!==leg.name),next)
}

// Oi: the Haneda connector branches from the eastbound C2 ramp only.
const {oiEast,oiWest,oiLink,oiIn}=east
for(const [f,side,code,rev] of [
 [oiEast,-6,'C2',true],[oiWest,-6,'C2',true],
 [oiLink,-2,'1H',true],[oiIn,-2,'B',false],[oiIn,2,'B',true]
]){
 const leg=follow(f,f.at-3,f.at+4,side),j=leg.start/25,i=f.at/25
 assert.equal(n[leg.rid].code,code)
 assert.equal(leg.rev,rev)
 const src=f===oiLink?oiEast.left.path:f.rev?n[f.rid].path.slice().reverse():n[f.rid].path
 assert.deepEqual(leg.path.slice(j-3,j+2),src.slice(i-3,i+2))
 assert.equal(forkView(null,leg).path.length,13)
 const dest=rev?n[leg.rid].path.slice().reverse():n[leg.rid].path
 assert.deepEqual(leg.path.slice(j+45),dest.slice(j+45))
 for(let k=j+1;k<j+45;k++){
  const delta=Math.hypot(...leg.path[k].map((v,h)=>v-leg.path[k-1][h]))
  assert(delta>20&&delta<29,f.section+' '+delta)
 }
}
for(const f of [oiEast,oiWest,oiLink]){
 assert.equal(follow(f,f.at-1,f.at,2),undefined)
 assert.equal(follow(f,f.at-1,f.at,0),undefined)
}
assert.equal(oiLink.at-oiEast.left.start,375)
assert(activate(oiLink)>oiEast.left.start+240)
assert.equal(upcoming(n,east,k,oiIn.rid,false,oiIn.at-500)[0],oiIn)
assert.equal(upcoming(n,east,k,oiWest.left.rid,true,oiWest.left.start)[0],east.ohashiOut)

import {profile as loopProfile} from './limits.js'
import {demoLimit as loopLimit,accelerate as loopAccelerate} from './navigation.js'
import {spiralHeight} from './ohashi.js'
for(const [key,x,code] of [['ohashiIn',2,'3'],['ohashiOut',-2,'3'],['ohashiUp',2,'C2'],['ohashiDown',-2,'C2']]){
 const f=east[key],leg=follow(f,f.at-1,f.at,x),exit=leg.next
 assert.equal(follow(f,f.at-1,f.at,-x),undefined)
 assert.equal(n[leg.rid].code,code)
 assert.equal(leg.rev,true)
 assert.equal(n[exit.left.rid].code,code)
 assert.equal(exit.left.rev,false)
 assert.equal(follow(exit,exit.at-5,exit.at,-2),exit.left)
 assert.equal(follow(exit,exit.at-5,exit.at,2),undefined)
 const {spiral,path}=leg,{start,end,up,high}=spiral
 assert.equal(exit.at,end)
 assert(end-start>1400&&end-start<2000)
 const i=end/25,j=exit.left.start/25
 for(let k=-3;k<=1;k++)assert.deepEqual(path[i+k].slice(0,2),exit.left.path[j+k].slice(0,2))
 for(let k=start/25+1;k<=i;k++){
  const ds=Math.hypot(...path[k].map((v,h)=>v-path[k-1][h]))
  assert(ds>20&&ds<29,key+' '+ds)
 }
 const height=m=>spiralHeight(spiral,m,0)
 assert(Math.abs(height(start)-(up?-28:high))<.001)
 assert(Math.abs(height(end)-(up?high:-28))<.001)
 for(let m=end-1000;m<=end-525;m+=25)assert(Math.abs(height(m+525)-height(m))>12)
 for(const fast of [true,false]){
  const plan=loopProfile(path,true,fast,[],25)
  for(const wet of [0,1]){
   let d=start,v=0,min=Infinity,max=0
   const dt=.1
   while(d<end&&v>=0){
    v=loopAccelerate(plan,v,loopLimit(plan,d,v,dt,wet),fast,dt)
    assert(v>0)
    if(d>=end-1025){min=Math.min(min,v*3.6);max=Math.max(max,v*3.6)}
    d+=v*dt
   }
   console.log(key,fast,wet,min.toFixed(1),max.toFixed(1))
   assert(min>40&&max>70&&max<150)
  }
 }
}

import {rampHeight} from './ohashi.js'
const {nishiIn,nishiOut,nishiUp}=east
assert.deepEqual(upcoming(n,east,k,nishiUp.rid,false,0),[])
assert.deepEqual(upcoming(n,east,k,nishiIn.rid,false,0),[east.horiInner,east.kosuInner,east.kohInner,east.itaIn,east.kumaIn,nishiIn,east.ohashiIn,oiIn,...bayExits(n,east,false)])
assert.deepEqual(upcoming(n,east,k,nishiIn.rid,true,0),[...bayExits(n,east,true),east.ohashiOut,nishiOut,east.itaOut,east.kohOuter,east.kosuOuter,east.horiOuter,east.komaOuter])
for(const f of [nishiIn,nishiOut,nishiUp]){
 const x=f===nishiUp?-2:2
 assert.equal(follow(f,f.at-3,f.at,-x),undefined)
 const leg=follow(f,f.at-3,f.at,x)
 assert.equal(n[leg.rid].code,f===nishiUp?'C2':'4')
 assert.equal(leg.rev,false)
 const {slope,path}=leg,{up,start,end,high}=slope
 const normal=up?high:-28
 assert(Math.abs(rampHeight(slope,start,normal)-(up?-28:high))<.001)
 assert(Math.abs(rampHeight(slope,end,normal)-normal)<.001)
 for(let m=start/25+1;m<=end/25;m++){
  assert(Math.abs(rampHeight(slope,m*25,normal)-rampHeight(slope,m*25-25,normal))<1.4)
  const ds=Math.hypot(path[m][0]-path[m-1][0],path[m][1]-path[m-1][1])
  assert(ds>21&&ds<29)
 }
}
const nishiFork=nishiUp.left.next
assert(activate(nishiFork)>nishiUp.left.start+300)
assert.equal(follow(nishiFork,nishiFork.at-4,nishiFork.at,-2).rev,true)
assert.equal(follow(nishiFork,nishiFork.at-4,nishiFork.at,2),undefined)
assert.equal(upcoming(n,east,k,nishiFork.left.rid,true,nishiFork.left.start)[0],east.itaOut)

import {sharedLanes} from './lanes.js'
import {laneProfile} from './lanes.js'
import {onOtherLeg,approachCar} from './fork-width.js'
const {itaIn,itaUp,itaDown,itaOut,kumaUp,kumaIn}=east
assert.deepEqual(upcoming(n,east,k,itaUp.rid,true,0),[itaUp,kumaUp])
assert.deepEqual(upcoming(n,east,k,itaDown.rid,false,0),[itaDown])
for(const [f,x,code,rev] of [[itaIn,2,'5',false],[itaUp,-2,'C2',true]]){
 const link=follow(f,f.at-4,f.at,x)
 assert.equal(n[link.rid].code,code)
 assert.equal(link.rev,rev)
 assert.equal(follow(f,f.at-4,f.at,-x),undefined)
}
for(const f of [itaOut,itaDown,kumaIn,kumaUp]){
 const src=n[f.rid],path=src.path.slice(),i=f.at/25
 if(f.rev)path.reverse()
 const lanes=laneProfile(src.code,(path.length-1)*25,f.rev)
 sharedLanes(lanes,f)
 for(let m=f.at-500;m<f.at;m++)assert.equal(lanes.extra(m),7)
 assert.equal(lanes.extra(f.at),0)
 assert(!lanes.warnings.some(m=>Math.abs(m-f.at)<400))
 const north=f===itaOut||f===itaDown
 for(const x of [-9,-5.5,-2,2]){
  const left=x< -4,leg=follow(f,f.at-11,f.at+1,x),j=leg.start/25
  assert.equal(n[leg.rid].code,left?'5':'C2')
  assert.equal(leg.rev,left?!north:north)
  assert.deepEqual(leg.path.slice(j-3,j+2),path.slice(i-3,i+2))
  assert(Math.abs(x+(left?7:0))<3.62)
  for(let m=j+1;m<j+30;m++){
   const a=leg.path[m-1],b=leg.path[m]
   const ds=Math.hypot(b[0]-a[0],b[1]-a[1])
   assert(ds>20&&ds<29)
  }
  const view=forkView(null,leg)
  assert.equal(onOtherLeg(view,-2,2),!left)
  assert.equal(onOtherLeg(view,2,1),left)
  assert.equal(approachCar(view,1,-2,4),1.5)
 }
}
for(const f of [itaOut,itaDown,kumaIn,kumaUp]){
 const route=n[f.rid],deckAt=decks(route.code,(route.path.length-1)*25,f.rev,route.ev)
 const visible=forkView(f)
 for(const m of [500,150,40]){
  const pos=f.at-m,deck=forkDeck(deckAt(pos),visible,pos)
  const direction=f.section==='kumaSplit'?1:-1
  assert(direction*(deck.other-deck.own)>=10.5)
 }
}

// Horikiri. Both sides of C2 can reach the upper Shin-Arakawa deck.
for(const [f,x,code,rev] of [
 [east.komaOuter,-2,'7',false],[east.komaUp,-2,'C2',false],
 [east.kohInner,2,'S1',false],[east.kohOuter,-2,'S1',false],
 [east.kohUp,-2,'C2',true],[east.kohUp,2,'C2',false],
 [east.kosuInner,-6,'C2',false],[east.kosuInner,2,'6S',false],
 [east.kosuUp,-2,'C2',true],[east.kosuUp,2,'C2',false],
 [east.kosuOuter,-2,'6S',false],
 [east.horiDown,-2,'C2',false],[east.horiDown,2,'C2',true],
 [east.horiOuter,-6,'C2',true],[east.horiOuter,2,'6M',true],
 [east.horiInner,-2,'6M',true]
]){
 const l=follow(f,f.at-2,f.at+1,x)
 assert.equal(n[l.rid].code,code)
 assert.equal(l.rev,rev)
 assert(l.start>=0)
 assert.equal(upcoming(n,east,k,f.rid,f.rev,f.at-10)[0],f)
 const src=n[f.rid].path.slice()
 if(f.rev)src.reverse()
 assert.deepEqual(l.path.slice(l.start/25,l.start/25+2),src.slice(f.at/25,f.at/25+2))
 assert.equal(forkView(null,l).path.length,13)
 for(let i=l.start/25+1;i<l.start/25+28;i++){
  const [a,b]=l.path[i-1],[c,d]=l.path[i]
  assert(Math.hypot(a-c,b-d)>15&&Math.hypot(a-c,b-d)<34)
 }
}
assert.equal(follow(east.horiInner,east.horiInner.at-1,east.horiInner.at+1,2),undefined)
for(const rev of [false,true]){
 const deck=decks('6M',9425,rev,[])(rev?325:9100)
 assert.equal(deck.x,0)
 assert.equal(deck.own-deck.other,rev?10.5:-10.5)
}
import {kosugeLanes} from './lanes.js'
const approach={extra:()=>0},toHori={extra:()=>0}
kosugeLanes(approach,'6S',true,10250)
kosugeLanes(toHori,'C2',true,56550,east.kosuUp.left)
assert.equal(approach.extra(east.kosuUp.at),3.5)
assert.equal(approach.extra(east.kosuUp.at-800),0)
assert.equal(toHori.extra(east.kosuUp.left.start),3.5)
assert.equal(toHori.extra(east.kosuUp.left.start+560),0)

// At 75 m both branches must have diverged in the signed direction.
// Compare against the left tangent so differing sample lengths cannot
// disguise a crossing or two nearly coincident carriageways.
for(const f of Object.values(east).filter(f=>/^(koma|koh|kosu|hori)/.test(f.section))){
 const src=n[f.rid].path.slice()
 if(f.rev)src.reverse()
 const [left,right]=[f.left,f.right].map(l=>l?l.path.slice(l.start/25,l.start/25+5):src.slice(f.at/25,f.at/25+5))
 for(const i of [2,3,4]){
  const [x,z]=left[i],dx=x-left[i-1][0],dz=z-left[i-1][1]
  const width=(dx*(right[i][1]-z)-dz*(right[i][0]-x))/Math.hypot(dx,dz)
  assert(width>(i===2?0:5),f.section+' lateral clearance at '+i*25+' m')
 }
}
for(const f of [east.komaUp,east.komaOuter]){
 assert.equal(follow(f,f.at-1,f.at+1,2),undefined)
 assert(!upcoming(n,east,k,f.rid,false,0).some(item=>item.name===f.name))
}
assert.equal(upcoming(n,east,k,east.komaUp.rid,true,east.komaUp.at+1)[0],east.ryoUp)
assert.equal(upcoming(n,east,k,east.komaUp.left.rid,false,east.komaUp.left.start)[0],east.horiInner)
for(const [f,x] of [[east.kohInner,-2],[east.kohOuter,2]]){
 assert.equal(follow(f,f.at-1,f.at+1,x),undefined)
 const deck=decks('C2',56550,f.rev,[])(f.at)
 const g=forkDeck(deck,forkView(f,null),f.at)
 assert((g.own-g.other)*(f.rev?-1:1)>7)
}

// Airport connector: two directed entries, each followed by one forced
// merge. Retain the exact source and destination samples at both seams.
for(const [fork,merge,target,lane] of [
 [east.showa,east.tokaiMerge,'B',-2],
 [east.tokai,east.showaMerge,'1H',-5.5]
]){
 const choices=upcoming(n,east,k,fork.rid,true,fork.at-500)
 assert.equal(choices[0],fork)
 assert(!upcoming(n,east,k,fork.rid,false,0).includes(fork))
 assert.equal(follow(fork,fork.at-1,fork.at,2),undefined)
 if(fork.shift)assert.equal(follow(fork,fork.at-1,fork.at,-2),undefined)
 const leg=follow(fork,fork.at-1,fork.at,lane)
 assert.equal(n[leg.rid].code,'B-L')
 assert.deepEqual(upcoming(n,east,k,leg.rid,leg.rev,0),[merge])
 const src=n[fork.rid].path.slice().reverse()
 assert.deepEqual(leg.path.slice(0,2),src.slice(fork.at/25,fork.at/25+2))
 assert.equal(leg.path.length,n[leg.rid].path.length)
 assert.equal(forkView(merge),null)
 for(const x of [-2,0,2]){
  const out=follow(merge,merge.at-1,merge.at,x)
  assert.equal(n[out.rid].code,target)
  assert(!out.rev)
  assert.deepEqual(leg.path.slice(merge.at/25),out.path.slice(out.start/25,out.start/25+3))
  const p=leg.path.slice(0,merge.at/25).concat(out.path.slice(out.start/25,out.start/25+35))
  for(let i=1;i<p.length;i++){
   const [a,b,h]=p[i-1],[c,d,y]=p[i]
   assert(Math.abs(Math.hypot(c-a,d-b)-25)<3)
   assert(Math.abs(y-h)*.28<1.6)
  }
 }
}

// Route 3 from Shibuya shares its tangent with the C2 ramp. Check the
// through-road parapet against the ramp lane over the full split.
import {CatmullRomCurve3,Vector3} from 'three'
import {extent} from './fork-width.js'
{
 const link=east.ohashiDown.left,view=forkView(null,link)
 const curve=rows=>new CatmullRomCurve3(rows.map(([x,z])=>new Vector3(x,0,z)))
 const ramp=curve(link.path.slice(link.start/25,link.start/25+13))
 const through=curve(link.alt),up=new Vector3(0,1,0)
 const sample=(c,m,x)=>c.getPoint(m/300).addScaledVector(c.getTangent(m/300).cross(up),x)
 const lane=Array.from({length:281},(_,m)=>sample(ramp,m,-2))
 for(let m=view.nose;m<230;m++){
  const wall=sample(through,m,-extent(m,view.other,view))
  assert(lane.every(p=>p.distanceTo(wall)>1.6),'Ohashi wall at '+m)
 }
 assert(link.spiral.portal>view.nose)
}

// The approach from Yoga crosses the descending loop before the first
// full revolution. Allow for the lining above the lower driving surface.
{
 const {spiral:s}=east.ohashiUp.right
 const h=m=>spiralHeight(s,s.start+m,-28)
 for(let m=195;m<=230;m++)assert(h(m)-h(m+480)>11)
 for(let m=0;m<s.end-s.start;m++)assert(Math.abs(h(m+1)-h(m))<.03)
}
