import {ringEntry,drivePath,bayAlignment} from './road-map.js'
import {manualForks} from './east-junctions.js'
import {follow} from './takebashi.js'
import {tourLane} from './ring-tour.js'
import {rotaryEntryStation} from './hakozaki-links.js'

// Both loops and every road between them, each in both directions. The plan
// is a closed walk on the junctions of the game: first the quickest way to the
// chosen stop, then all that is left with as little repetition as possible.
// Routes 4 and 7 meet the C2 only toward the suburbs, so they join nothing.
const osakaRoads=['H1','H4','H6','H12','H13','H14','H16','E26']
const scope=['C1','C2','3','5','6M','9','11','1H']

// Junctions in the order they are offered, C1 first, then C2 and between.
// A course opens with a turn, so those only driven through cannot start one.
export const tourPlaces=[
 ['江戸橋','Edobashi'],['竹橋','Takebashi'],['三宅坂','Miyakezaka',true],['谷町','Tanimachi'],['一ノ橋','Ichinohashi',true],['浜崎橋','Hamazakibashi'],
 ['大橋','Ohashi'],['西新宿','Nishi-shinjuku',true],['熊野町','Kumanocho'],['板橋','Itabashi'],['江北','Kohoku',true],['小菅','Kosuge',true],['堀切','Horikiri'],
 ['小松川','Komatsugawa',true],['葛西','Kasai',true],['辰巳','Tatsumi'],['有明','Ariake'],
 ['箱崎','Hakozaki'],['両国','Ryogoku',true],['芝浦','Shibaura']
].map(([ja,en,through])=>({key:ja+'JCT',ja:ja+'JCT',en:en+' JCT',through:!!through}))
// Sights to call at. They lie on a stretch of road, not at a junction.
const sights=[['箱崎PA','Hakozaki PA','HR'],['レインボーブリッジ','Rainbow Bridge','11',1200],['スカイツリーと向島','Skytree and Mukojima','6M',6300],['五色桜大橋','Goshikizakura Bridge','C2',19200]]
export const tourStopsBy=[...tourPlaces,...sights.map(([ja,en])=>({key:ja,ja,en}))]

const stay=f=>['left','right'].find(dir=>follow(f,f.at-1,f.at+1,tourLane({...f,dir}))===undefined&&!f[dir])

// Nodes are places on a directed road. An edge is a stretch of road or a turn.
export function tourGraph(network,east,choices,links,osaka=false){
 const nodes=new Map(),edges=[]
 const node=(rid,rev,m,side)=>{
  const id=[rid,+rev,m,side].join()
  if(!nodes.has(id))nodes.set(id,{id,rid,rev,m,side,out:[],in:[]})
  return nodes.get(id)
 }
 const edge=(from,to,cost,more)=>{const e={from,to,cost,...more};edges.push(e);from.out.push(e);to.in.push(e)}
 const inside=(osaka?osakaRoads:scope).map(code=>network.findIndex(r=>r.code===code))
 const c2=network.findIndex(r=>r.code==='C2'),bay=network.findIndex(r=>r.code==='B')
 const {index,first,last}=bayAlignment(network),lengthOf=rid=>(network[rid].path.length-1)*25
 // The Bayshore between Oi and Kasai is driven as part of the C2.
 function onto(f,side){
  const leg=f[side]
  if(!leg||inside.includes(leg.rid))return leg&&{fork:f,leg}
  if(leg.rid!==bay)return null
  const j=index(leg.rev,leg.start/25),k=leg.rev?network[c2].path.length-1-j:j
  if(k<first-12||k>last-5||(leg.rev?k-first:last-k)<40)return null
  const fork=ringEntry(network,f,side)
  return {fork,leg:fork[side]}
 }
 const roads=inside.flatMap(rid=>[false,true].map(rev=>({rid,rev,cuts:new Map(),forks:manualForks(network,east,null,choices,rid,rev,0)})))
 const road=(rid,rev)=>roads.find(r=>r.rid===rid&&r.rev===rev)
 for(const r of roads)for(const f of r.forks)r.cuts.set(f.at,f)
 // Where a leg reaches its road, past a fork of the same junction.
 function land(leg,name,from=leg.start){
  const r=road(leg.rid,leg.rev)
  const passed=r.forks.filter(f=>f.name===name&&f.at>=from&&f.at<from+2000).at(-1)
  if(passed)return node(leg.rid,leg.rev,passed.at,'after')
  const m=Math.round(from)
  if(!r.cuts.has(m))r.cuts.set(m,null)
  return node(leg.rid,leg.rev,m,'after')
 }
 for(const r of roads)for(const f of r.forks){
  const here=node(r.rid,r.rev,f.at,'before'),name=f.name||'竹橋JCT'
  here.name=name
  const straight=!f.only&&stay(f)
  // Oi has two legs, but one of them simply is the C2.
  if(straight)edge(here,node(r.rid,r.rev,f.at,'after'),50,{turns:[{fork:f,dir:straight}],name})
  for(const side of ['left','right']){
   const to=onto(f,side)
   if(!to)continue
   const {fork,leg}=to,next=leg.next
   if(!next){edge(here,land(leg,f.name),200,{turns:[{fork,dir:side,leg}],name});continue}
   const on=stay(next)
   if(on)edge(here,land(leg,f.name,next.at),next.at-leg.start,{turns:[{fork,dir:side,leg},{fork:next,dir:on}],name})
   for(const s of ['left','right']){
    const second=onto(next,s)
    if(second)edge(here,land(second.leg,f.name),next.at-leg.start+200,{turns:[{fork,dir:side,leg},{fork:second.fork,dir:s,leg:second.leg}],name})
   }
  }
 }
 if(osaka){
  // Route 1 is one-way. Crossing its sampling seam is not a fork.
  const r=road(inside[0],false),rid=r.rid,at=lengthOf(rid)
  r.cuts.set(0,null)
  r.cuts.set(at,{at})
  edge(node(rid,false,at,'before'),node(rid,false,0,'after'),0,
   {turns:[{fork:{rid,at,name:'湊町JCT',osakaWrap:true},leg:{rid,rev:false,start:0,osakaWrap:true}}]})
 }
 // The rotary under Hakozaki joins Routes 6 and 9 both ways, so it also
 // serves to turn round.
 for(const net of links){
  const {src,dest,merge,target}=net.access,rid=network.indexOf(net),r=road(src.rid,src.rev)
  if(!r.cuts.has(src.start))r.cuts.set(src.start,{at:src.start,pass:true})
  const enter={rid,rev:false,start:rotaryEntryStation,path:net.path,only:true,rotaryLink:true,rotaryEntry:true}
  const guide=['箱崎ロータリー　'+target[0],'Hakozaki rotary · '+target[1]]
  edge(node(src.rid,src.rev,src.start,'before'),land(dest,null),merge-rotaryEntryStation,{name:'箱崎JCT',parking:net.access.signs.some(s=>s[1]==='箱崎PA'),turns:[
   {fork:{rid:src.rid,rev:src.rev,at:src.start,name:'箱崎JCT',rotary:true,left:enter,guide},dir:'left',leg:enter},
   {fork:{rid,rev:false,at:merge,name:'箱崎JCT',rotary:true,left:dest,guide:['本線へ合流　'+target[0],'Return to '+target[1]]},dir:'left',leg:dest}]})
 }
 for(const r of roads){
  const cuts=[...r.cuts.keys()].sort((a,b)=>a-b)
  for(const [i,m] of cuts.entries()){
   const cut=r.cuts.get(m)
   if(cut?.pass)edge(node(r.rid,r.rev,m,'before'),node(r.rid,r.rev,m,'after'),0,{turns:[]})
   const to=cuts[i+1]
   if(to===undefined)continue
   const target=node(r.rid,r.rev,to,'before')
   if(r.cuts.get(to)===null&&!target.out.length)edge(target,node(r.rid,r.rev,to,'after'),0,{turns:[]})
   edge(node(r.rid,r.rev,m,'after'),target,to-m,{road:network[r.rid].code,rid:r.rid,rev:r.rev,a:m,b:to})
  }
 }
 // Keep what can be left again, and driven to.
 const reach=(from,way,next)=>{
  const seen=new Set([from]),queue=[from]
  for(const n of queue)for(const e of n[way])if(!seen.has(e[next])){seen.add(e[next]);queue.push(e[next])}
  return seen
 }
 const origin=node(inside[0],false,0,'after')
 const out=reach(origin,'out','to'),back=reach(origin,'in','from')
 const kept=edges.filter(e=>[e.from,e.to].every(n=>out.has(n)&&back.has(n)))
 const list=[...nodes.values()].filter(n=>out.has(n)&&back.has(n))
 for(const [i,n] of list.entries()){n.index=i;n.out=n.out.filter(e=>kept.includes(e));n.in=[]}
 for(const [i,e] of kept.entries()){
  e.index=i
  // Between the two halves of a junction nothing needs painting.
  e.wanted=!!e.road&&e.cost>=400&&!(e.road==='5'&&shared(network,e))
 }
 return {nodes:list,edges:kept,lengthOf}
}
// Route 5 and the C2 are one road between Kumanocho and Itabashi.
function shared(network,e){
 const r=network[e.rid],total=(r.path.length-1)*25,m=e.rev?total-(e.a+e.b)/2:(e.a+e.b)/2
 const at=n=>r.ev.find(v=>v[1]===n+'JCT')[0]
 return m>at('熊野町')&&m<at('板橋')
}

// Cheapest way from one node to all others.
function search(graph,start){
 const cost=new Float64Array(graph.nodes.length).fill(Infinity),via=[],queue=new Set([start])
 cost[start.index]=0
 for(const n of queue){
  queue.delete(n)
  for(const e of n.out){
   const c=cost[n.index]+e.cost
   if(c<cost[e.to.index]-1e-6){cost[e.to.index]=c;via[e.to.index]=e;queue.add(e.to)}
  }
 }
 return {cost,route(to){
  const list=[]
  for(let n=to;n!==start;n=via[n.index].from)list.unshift(via[n.index])
  return list
 }}
}

// Minimum cost flow by successive shortest augmenting paths. Every wanted edge
// is driven once; the flow adds the repeats that make the walk continuous.
function repeats(graph,balance){
 const extra=new Int32Array(graph.edges.length)
 for(;;){
  const cost=new Float64Array(graph.nodes.length).fill(Infinity),via=[]
  const queue=new Set(graph.nodes.filter(n=>balance[n.index]>0))
  for(const n of queue)cost[n.index]=0
  if(!queue.size)return extra
  for(const n of queue){
   queue.delete(n)
   const step=(to,c,e,sign)=>{if(c<cost[to.index]-1e-6){cost[to.index]=c;via[to.index]=[e,sign,n];queue.add(to)}}
   for(const e of n.out)step(e.to,cost[n.index]+e.cost,e,1)
   for(const e of n.in)if(extra[e.index])step(e.from,cost[n.index]-e.cost,e,-1)
  }
  const sink=graph.nodes.filter(n=>balance[n.index]<0).reduce((a,b)=>cost[b.index]<cost[a.index]?b:a)
  let n=sink
  balance[sink.index]++
  while(via[n.index]&&cost[n.index]>0||via[n.index]&&!(balance[n.index]>0)){
   const [e,sign,from]=via[n.index]
   extra[e.index]+=sign;n=from
  }
  balance[n.index]--
 }
}

// One continuous walk over all copies of the edges.
function walk(graph,copies,start){
 const left=graph.nodes.map(n=>n.out.flatMap(e=>Array(copies[e.index]).fill(e)))
 const stack=[[start,null]],path=[]
 while(stack.length){
  const [n]=stack.at(-1),e=left[n.index].pop()
  if(e)stack.push([e.to,e])
  else path.push(stack.pop()[1])
 }
 return path.reverse().filter(Boolean)
}

export function planGrandTour(graph,from,via=null){
 const {nodes,edges}=graph
 for(const n of nodes)n.in=[]
 for(const e of edges)e.to.in.push(e)
 // The course opens just after a turn at the start and closes with that turn.
 const openings=edges.filter(e=>e.name===from&&e.turns.some(t=>t.leg)&&!e.turns[0].fork.rotary)
 if(!openings.length)throw Error('No tour starts at '+from)
 // The rotary at Hakozaki is worth a visit, so one of its ramps is always
 // part of the course: the one that fits in with the least detour.
 const ramps=edges.filter(e=>e.turns?.[0]?.fork.rotary)
 let best=null
 for(const opening of openings){
  const start=opening.to,ways=search(graph,start)
  let lead=[],stop=start
  if(via&&via!==from){
   let cost=Infinity
   for(const e of edges)if(calls(e,via)){
    const c=ways.cost[e.from.index]+e.cost
    if(c<cost){cost=c;lead=[...ways.route(e.from),e];stop=e.to}
   }
   if(!lead.length)throw Error('No way to '+via)
  }
  const driven=new Set([...lead,opening])
  for(const ramp of !ramps.length||ramps.some(e=>driven.has(e))?[null]:ramps){
   const copies=new Int32Array(edges.length),balance=new Int32Array(nodes.length)
   for(const e of edges)if(e===ramp||e.wanted&&!driven.has(e)){copies[e.index]=1;balance[e.to.index]++;balance[e.from.index]--}
   balance[stop.index]++;balance[opening.from.index]--
   const extra=repeats(graph,balance)
   for(const e of edges)copies[e.index]+=extra[e.index]
   join(graph,copies,stop)
   const cost=edges.reduce((a,e)=>a+e.cost*copies[e.index],[...driven].reduce((a,e)=>a+e.cost,0))
   if(!best||cost<best.cost)best={cost,copies,stop,lead,opening}
  }
 }
 return {cost:best.cost,edges:[...best.lead,...walk(graph,best.copies,best.stop),best.opening],lead:best.lead.length}
}
// Tie any separate loop to the rest with the cheapest return trip.
function join(graph,copies,start){
 for(;;){
  const seen=new Set([start]),queue=[start]
  for(const n of queue)for(const [way,next] of [['out','to'],['in','from']])
   for(const e of n[way])if(copies[e.index]&&!seen.has(e[next])){seen.add(e[next]);queue.push(e[next])}
  const apart=graph.edges.filter(e=>copies[e.index]&&!seen.has(e.from))
  if(!apart.length)return
  let best=null
  for(const a of seen){
   const out=search(graph,a)
   for(const {from:b} of apart)if(!best||out.cost[b.index]<best.cost)best={cost:out.cost[b.index],a,b,go:out.route(b)}
  }
  for(const e of [...best.go,...search(graph,best.b).route(best.a)])copies[e.index]++
 }
}
function calls(e,place){
 const sight=sights.find(s=>s[0]===place)
 if(!sight)return e.name===place
 const [,,code,at]=sight
 if(code==='HR')return !!e.parking
 if(e.road!==code)return false
 return e.rev?e.total-at>=e.a&&e.total-at<=e.b:at>=e.a&&at<=e.b
}

// Turn the walk into the legs and turns that a demo drives.
export function grandTour(network,east,choices,links,from,via=null,osaka=false){
 const graph=tourGraph(network,east,choices,links,osaka)
 for(const e of graph.edges)if(e.road)e.total=graph.lengthOf(e.rid)
 const plan=planGrandTour(graph,from,via)
 const legs=[],path=[],visits=[],steps=plan.edges.flatMap(e=>e.turns||[])
 let entry=steps.findLast(s=>s.leg).leg,turns=[]
 for(const {fork,dir,leg} of steps){
  const signs=fork.signs?.[dir==='left'?0:1],name=fork.name||'竹橋JCT'
  const guide=fork.guide||(signs?[signs[0]+' '+signs[1],signs[0]+' · '+signs[2].replace(/ {2,}/g,' / ')]:[(fork.ja||name).replace(/^左 /,''),fork.en||fork.nameEn||name])
  if(!fork.osakaWrap)turns.push({...fork,name,dir,guideJa:(fork.only?'':dir==='left'?'左へ　':'右へ　')+guide[0],guideEn:(fork.only?'':dir==='left'?'Left · ':'Right · ')+guide[1]})
  if(!leg)continue
  const {rid,rev,start}=entry,road=network[rid]
  const points=entry.rotaryEntry?road.path:drivePath(road,rev,entry,fork.rotary?null:fork),end=fork.at
  if(end<=start||turns.some(t=>t.rid!==undefined&&(t.rid!==rid||!!t.rev!==!!rev)))throw Error('Invalid tour leg on '+road.code+' '+start+'-'+end)
  if(entry.onward&&!turns.some(t=>t.section===entry.onward.section)){
   const dir=stay(entry.onward)
   turns.unshift({...entry.onward,rid,rev,dir,guideJa:'左へ　C1 神田橋',guideEn:'Left · C1 Kandabashi'})
  }
  visits.push({ring:road.access?'箱崎':road.code,rev:!!rev,turns:[[name.replace('JCT','')+'JCT',network[fork.rid??rid]?.ev.find(v=>v[1]===name)?.[2]||fork.nameEn||'Hakozaki']]})
  legs.push({rid,rev,entry:entry.osakaWrap?null:entry,start,end,turns,points,base:path.length*25,code:road.code,visit:visits.length-1,limit:road.access?35/3.6:null})
  path.push(...points.slice(start/25,end/25))
  entry=leg;turns=[]
 }
 for(const [i,l] of legs.entries())if(!l.entry)legs[i-1].wrap=l.points
 const length=path.length*25
 path.push(path[0])
 return {osaka,legs,path,length,visits,called:plan.edges.slice(0,plan.lead).reduce((a,e)=>a+e.cost,0),paint:tracks(network,graph,legs),index:0,
  get current(){return legs[this.index]},
  distance(d){return this.current.base+d-this.current.start},
  advance(){this.index=(this.index+1)%legs.length;return this.current}}
}

// When each wanted stretch is painted, in metres along the tour.
function tracks(network,graph,legs){
 const list=[]
 for(const e of graph.edges.filter(e=>e.wanted)){
  let t=list.find(t=>t.code===e.road&&t.rev===e.rev)
  if(!t)list.push(t={code:e.road,rev:e.rev,points:network[e.rid].path,when:new Float64Array(network[e.rid].path.length-1).fill(NaN)})
  const last=t.when.length
  for(let j=Math.round(e.a/25);j<e.b/25;j++)t.when[e.rev?last-1-j:j]=Infinity
 }
 for(const l of legs){
  const t=list.find(t=>t.code===l.code&&t.rev===!!l.rev)
  if(!t)continue
  const last=t.when.length
  for(let j=Math.floor(l.start/25);j<l.end/25;j++){
   const i=l.rev?last-1-j:j
   if(!Number.isNaN(t.when[i]))t.when[i]=Math.min(t.when[i],l.base+(j+1)*25-l.start)
  }
 }
 // Route 5 also paints the C2 where they are one road.
 const sorted=list.flatMap(t=>[...t.when].filter(v=>!Number.isNaN(v))).sort((a,b)=>a-b)
 return {tracks:list,percent(m){
  let lo=0,hi=sorted.length
  while(lo<hi){const mid=(lo+hi)>>1;if(sorted[mid]<=m)lo=mid+1;else hi=mid}
  return Math.floor(100*lo/sorted.length)
 }}
}
