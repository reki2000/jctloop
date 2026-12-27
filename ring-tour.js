import {roundSeam} from './road-window.js'
import {planRings,sectors} from './ring-planner.js'
// Keep the route's own 25 m coordinates for scenery, and a continuous
// distance for preview, progress, speed planning and the next four stops.
export function horikiriTour(network,east,choices,outbound,bay=false){
 const arcs=bay?(outbound?['H+N','N-H']:['E-H','H+N']):
  outbound?['T-N','N+T']:['E-T','T-N']
 return ringTour(network,east,choices,false,null,arcs[0].slice(0,2),arcs)
}
export function ringTour(network,east,choices,full=true,done=null,origin='H-',arcs=null,viaSix=false){
 const steps=done===null?null:planRings(network,done,origin,viaSix)
 const legs=[],path=[],visits=[]
 const [key,dir]=steps||arcs?origin:full?'H-':'E-'
 const approach={H:east.hamaUp,E:east.edoUp,V:east.taniUp,T:choices.find(f=>f.section==='up')}[key]
 let entry=approach[dir==='-'?'left':'right'],rid=entry.rid,rev=entry.rev
 function leg(fork,side,destination,english){
  const road=network[rid],start=entry?.start||0
  // Seam rounding and connector splices must stay local to this leg.
  const points=(entry?.path??road.path).slice()
  if(!entry&&rev)points.reverse()
  const end=fork?.at??(points.length-1)*25
  if(end<=start||fork&&(fork.rid!==rid||fork.rev!==rev))throw Error('Invalid ring tour leg: '+road.code)
  if(fork?.path)points.splice(end/25,points.length-end/25,...fork.path.slice(end/25))
  const turns=[]
  function turn(f,dir,ja,en){
   const name=f.name||'竹橋JCT'
   turns.push({...f,name,dir,guideJa:(f.only?'':dir==='left'?'左へ　':'右へ　')+ja,
    guideEn:(f.only?'':dir==='left'?'Left · ':'Right · ')+en})
  }
  if(entry?.next&&entry.next!==fork){
   if(road.code==='C2')turn(entry.next,'right','C2 外回り・新宿','C2 outer · Shinjuku')
   else turn(entry.next,'right','3号 渋谷・都心環状','Route 3 · Shibuya / C1')
  }
  const koh=rev?east.kohOuter:east.kohInner
  if(rid===koh.rid&&start<koh.at&&koh.at<end){
   if(rev)turn(koh,'right','C2 葛西・湾岸線','C2 · Kasai / Bayshore')
   else turn(koh,'left','C2 大宮・東池袋','C2 · Omiya / Higashi-ikebukuro')
  }
  if(fork===east.horiOuter)turn(east.kosuOuter,'right','C2 堀切・銀座','C2 · Horikiri / Ginza')
  const koma=east.komaOuter
  if(rev&&rid===koma.rid&&start<koma.at&&koma.at<end)
   turn(koma,'right','C2 葛西・湾岸線','C2 · Kasai / Bayshore')
  if(fork===east.horiDown){
   turn(east.hako,'left','6号 両国','Route 6 · Ryogoku')
   turn(east.ryo,'left','6号 向島・堀切','Route 6 · Mukojima / Horikiri')
  }
  if(fork===east.edoUp&&entry?.name==='堀切JCT')turn(east.hakoUp,'right','6号 江戸橋','Route 6 · Edobashi')
  if(fork)turn(fork,side,destination,english)
  legs.push({rid,rev,entry,start,end,turns,points,base:path.length*25,code:road.code,visit:visits.length-1})
  path.push(...points.slice(start/25,end/25))
  entry=fork?fork[side]:null
  if(entry){rid=entry.rid;rev=entry.rev}
 }
 transfers(network,east,choices,leg,arcs||(steps?steps.map(e=>e.arc):full?weave:south),visits)
 if(steps)visits.forEach((v,i)=>v.mask=steps[i].mask)
 for(let i=1;i<legs.length;i++){
  const a=legs[i-1],b=legs[i]
  if(a.code!=='C2'||b.code!=='C2'||b.entry||a.end!==(a.points.length-1)*25)continue
  roundSeam(a.points,b.points,a.code)
  a.wrap=b.points
  const k=b.base/25
  path.splice(k-4,9,...a.points.slice(-5,-1),...b.points.slice(0,5))
 }
 const length=path.length*25
 path.push(path[0])
 return {legs,path,length,full,visits,done,paint:coverage(network,legs,done),index:0,get current(){return legs[this.index]},
  distance(d){return this.current.base+d-this.current.start},
  advance(){this.index=(this.index+1)%legs.length;return this.current}}
}

export function tourLane(f){
 if(f.section==='bayNine')return -9
 if(f.shift)return -5.5
 if(f.section==='outer')return -5.5
 if(f.shared)return f.dir==='left'?-5.5:2
 return f.dir==='left'?-2:2
}

// Keep local stations and connector limits. Look beyond the current
// junction when braking so a tight turn on the next road is anticipated.
export function tourProfile(tour,profile,fast){
 const {path,legs}=tour
 const plan=profile(path.concat(path.slice(1,501)),true,fast,tour.ahead||[],25)
 for(const leg of legs){
  const spiral=leg.entry?.spiral
  if(!spiral)continue
  const exit=leg.base+spiral.end-leg.start
  for(let i=Math.floor((exit-1125)/plan.step);i<=Math.ceil((exit+80)/plan.step);i++)
   plan.speed[i]=Math.min(plan.speed[i],40/3.6)
 }
 for(let i=plan.speed.length-2;i>=0;i--)
  plan.speed[i]=Math.min(plan.speed[i],Math.sqrt(plan.speed[i+1]**2+2*plan.brake*plan.step))
 return plan
}

// Announce only the facilities ahead on this itinerary. Retain the next
// four after the seam so the navigator never runs out of rows.
export function tourStops(tour,eventsFor){
 const rows=[]
 for(const leg of tour.legs){
  const local=eventsFor(leg)
  for(const [m,j,en,kind] of local){
   const turn=leg.turns.find(f=>f.name===j)
   const pos=turn?.at??m
   if(pos<=leg.start||pos>leg.end||kind==='goal')continue
   if(!turn&&((leg.entry&&(leg.entry.name||'竹橋JCT')===j)||leg.entry?.spiral&&pos<=leg.entry.spiral.end))continue
   rows.push([leg.base+pos-leg.start,j,en,kind])
  }
 }
 rows.sort((a,b)=>a[0]-b[0])
 return rows.concat(rows.slice(0,4).map(([m,...e])=>[tour.length+m,...e]))
}
// The B section of the ring shares the same surveyed road between Oi and
// Kasai. Align chainage at Ariake, preserving the fitted ramp tangents.
function bayshore(network){
 const rid=network.findIndex(r=>r.code==='C2')
 const ring=network[rid],bay=network.find(r=>r.code==='B')
 const at=r=>r.ev.find(e=>e[1]==='有明JCT')[0]/25
 const delta=at(ring)-at(bay)
 function index(rev,i){
  return rev?i+ring.path.length-bay.path.length-delta:i+delta
 }
 function blend(a,i,b,j,n){
  for(let k=-3;k<=n;k++){
   const t=Math.max(0,k-1)/(n-1)
   a[i+k]=b[j+k].map((v,h)=>v*(1-t)+t*a[i+k][h])
  }
 }
 function enter(f,side){
  const leg=f[side],rev=leg.rev,path=ring.path.slice()
  if(rev)path.reverse()
  const j=index(rev,leg.start/25)
  blend(path,j,leg.path,leg.start/25,30)
  return {...f,[side]:{...leg,rid,path,start:j*25}}
 }
 function leave(f){
  const src=ring.path.slice()
  if(f.rev)src.reverse()
  const i=index(f.rev,f.at/25),leg=f.left,path=leg.path.slice()
  const j=leg.start/25
  for(let k=-Math.min(j,3);k<=1;k++)path[j+k]=src[i+k]
  return {...f,rid,at:i*25,left:{...leg,path,alt:src.slice(i,i+13)}}
 }
 return {enter,leave}
}

// T: Takebashi–Itabashi, V: Tanimachi–Ohashi, H: Hamazakibashi–Ariake,
// E: Edobashi–Tatsumi. Each pair describes a directed arc between transfers.
// At T only the Omiya-facing end of the shared section feeds C2 outer.
const weave=['H-V','V+H','H+E','E+V','V+H','H-V','V-T','T-E',
 'E+V','V-E','E-H','H+T','T-E','E-H']
const south=['E-H','H+E']

function transfers(network,east,choices,leg,arcs,visits){
 const bay=bayshore(network),take=s=>choices.find(f=>f.section===s)

 for(let i=0;i<arcs.length;i++){
  const [from,direction,to]=arcs[i],ring=i%2===0?'C1':'C2'
  const rev=direction==='-',outer=arcs[(i+1)%arcs.length][1]==='-'
  const visit={ring,rev,turns:[]}
  visits.push(visit)
  const go=(f,side,j,e)=>{
   const name=f.name||'竹橋JCT'
   const row=network[f.rid].ev.find(a=>a[1]===name)
   if(!row)throw Error('Unknown JCT '+name)
   if(visit.turns.at(-1)?.[0]!==name)visit.turns.push([name,row[2]])
   leg(f,side,j,e)
  }
  const innerRing=(f,side)=>go(f,side,outer?'C1 外回り':'C1 内回り',outer?'C1 outer':'C1 inner')
  // C2's sampling origin is Kasai, between Tatsumi and Itabashi.
  if(from==='N'&&!rev)go(east.kosuInner,'left','C2 江北・東北道','C2 · Kohoku / Tohoku')
  const order='NTVHE'
  if(ring==='C2'&&(rev?order.indexOf(to)>order.indexOf(from):order.indexOf(to)<order.indexOf(from)))leg()
  if(ring==='C1'){
   if(to==='N'){
    go(rev?east.edo:east.ginza,rev?'left':'right','6号 箱崎・向島','Route 6 · Hakozaki / Mukojima')
    if(outer)go(east.horiDown,'right','C2 外回り・四つ木','C2 outer · Yotsugi')
    else go(east.horiDown,'left','C2 内回り・小菅','C2 inner · Kosuge')
   }else if(to==='H'){
    go(rev?east.hamaOut:east.hamaIn,rev?'left':'right','1号 芝浦','Route 1 · Shibaura')
    go(east.shibaOut,'left','11号 台場・有明','Route 11 · Ariake')
    const side=outer?'right':'left'
    go(bay.enter(east.ariake,side),side,outer?'湾岸線 大井・C2外回り':'湾岸線 葛西・C2内回り',outer?'B · Oi / C2 outer':'B · Kasai / C2 inner')
   }else if(to==='E'){
    go(rev?east.edo:east.ginza,rev?'left':'right','6号 箱崎','Route 6 · Hakozaki')
    go(east.hako,'right','9号 辰巳','Route 9 · Tatsumi')
    const side=outer?'right':'left'
    go(bay.enter(east.tatsumi,side),side,outer?'湾岸線 大井・C2外回り':'湾岸線 葛西・C2内回り',outer?'B · Oi / C2 outer':'B · Kasai / C2 inner')
   }else if(to==='T'){
    go(take('outer'),'left','5号 池袋・板橋','Route 5 · Itabashi')
    go(east.itaDown,'right','C2 外回り・江北','C2 outer · Kohoku')
   }else{
    go(rev?east.taniOut:east.taniIn,rev?'left':'right','3号 渋谷・大橋','Route 3 · Ohashi')
    go(east.ohashiDown,'left','大橋ループ・C2','Ohashi loop · C2')
    if(!outer)go(east.ohashiDown.left.next,'left','C2 内回り・大井','C2 inner · Oi')
   }
  }else if(to==='N'){
   go(rev?east.horiOuter:east.horiInner,rev?'right':'left','6号 向島・箱崎','Route 6 · Mukojima / Hakozaki')
   innerRing(east.edoUp,outer?'left':'right')
  }else if(to==='T'){
   go(east.kumaIn,'left','5号 池袋・竹橋','Route 5 · Takebashi')
   innerRing(take('up'),outer?'left':'right')
  }else if(to==='V'){
   go(rev?east.ohashiOut:east.ohashiIn,rev?'left':'right','大橋ループ・3号渋谷線','Ohashi loop · Route 3')
   innerRing(east.taniUp,outer?'left':'right')
  }else if(to==='H'){
   go(bay.leave(rev?east.ariakeWest:east.ariakeEast),'left','11号 台場・芝浦','Route 11 · Shibaura')
   go(east.shibaUp,'left','1号 浜崎橋へ合流','Merge · Hamazakibashi')
   innerRing(east.hamaUp,outer?'left':'right')
  }else{
   go(bay.leave(rev?east.bayWest:east.bayEast),'left','9号 深川・箱崎','Route 9 · Hakozaki')
   go(east.fukagawa,'left','6号 江戸橋','Route 6 · Edobashi')
   innerRing(east.edoUp,outer?'left':'right')
  }
 }
}

// Count each directed interval once. The ramp nose and the merge lie on
// opposite sides of a JCT, so measure progress between junction centres.
function coverage(network,legs,done){
 const tracks=[]
 for(const road of network.filter(r=>r.code==='C1'||r.code==='C2')){
  const last=road.path.length-1
  for(const rev of [false,true]){
   const when=new Float64Array(last).fill(Infinity)
   if(done){
    const bounds=sectors(road,rev)
    for(let k=0;k<bounds.length;k++){
     const {start,bit}=bounds[k]
     if(!(done&bit))continue
     const end=bounds[(k+1)%bounds.length].start
     if(end<start)when.fill(0,start)
     when.fill(0,end<start?0:start,end)
    }
   }
   for(const l of legs){
    if(l.code!==road.code||l.rev!==rev)continue
    const from=l.entry?.spiral?.end??l.start
    if(from>=l.end)continue
    function marker(name,fallback){
     if(!name||name==='江戸橋JCT')return fallback
     const pos=road.ev.find(e=>e[1]===name)?.[0]
     return pos===undefined?fallback:rev?last-pos/25:pos/25
    }
    const a=marker(l.entry?.name||(l.entry?'竹橋JCT':null),0)
    const endTurn=l.turns.find(f=>f.at===l.end)
    const b=marker(endTurn?.name,last)
    for(let j=a;j<b;j++){
     const i=rev?last-1-j:j
     const m=l.base+from-l.start+(l.end-from)*(j-a+1)/(b-a)
     when[i]=Math.min(when[i],m)
    }
   }
   tracks.push({code:road.code,rev,points:road.path,when})
  }
 }
 const sorted=tracks.flatMap(t=>Array.from(t.when)).sort((a,b)=>a-b)
 return {tracks,percent(m){
  let lo=0,hi=sorted.length
  while(lo<hi){
   const mid=(lo+hi)>>1
   if(sorted[mid]<=m)lo=mid+1
   else hi=mid
  }
  return Math.floor(100*lo/sorted.length)
 }}
}

export function paintRings(g,X,Y,paint,m){
 g.lineJoin='round';g.lineCap='round'
 for(const {points,rev,when} of paint.tracks){
  g.beginPath()
  let pen=false
  for(let i=0;i<points.length;i++){
   const active=when[i]<=m
   if(!pen&&!active)continue
   const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)]
   const dx=b[0]-a[0],dz=b[1]-a[1],k=(rev?4:-4)/(Math.hypot(dx,dz)||1)
   const x=X(points[i][0])-dz*k,y=Y(points[i][1])+dx*k
   if(pen)g.lineTo(x,y)
   else g.moveTo(x,y)
   pen=active
  }
  g.strokeStyle='#071826';g.lineWidth=8;g.stroke()
  g.strokeStyle=rev?'#ff9961':'#42e5ff';g.lineWidth=5;g.stroke()
 }
}
