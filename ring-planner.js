// Four transfer corridors in inner-ring order. C2 enters at Itabashi
// and leaves at Kumanocho, so split the two directions independently.
const orders=['ETVH','TVHE']
const names={E:['江戸橋','辰巳'],T:['竹橋','熊野町'],V:['谷町','大橋'],H:['浜崎橋','有明']}
export const complete=0xffff
export function sectors(road,rev){
 const ring=Number(road.code[1])-1
 const order=orders[ring]
 return [...order].map((key,i)=>{
  const name=ring&&rev&&key==='T'?'板橋':names[key][ring]
  const start=road.ev.find(e=>e[1]===name+'JCT')[0]/25
  return {start,bit:1<<(8*ring+4*Number(rev)+i)}
 })
}

function edges(road,ring,rev,from){
 const order=orders[ring],bounds=sectors(road,rev),out=[]
 let i=order.indexOf(from),mask=0,meters=0
 for(let n=1;n<=3;n++){
  const next=(i+(rev?3:1))%4
  const sector=rev?next:i
  mask|=bounds[sector].bit
  meters+=25*((bounds[(sector+1)%4].start-bounds[sector].start+road.path.length-1)%(road.path.length-1))
  i=next
  const to=order[i]
  if(to==='T'&&rev!==!ring)continue
  for(const dir of ['-','+']){
   if(!ring&&to==='T'&&dir==='+')continue
   out.push({arc:from+(rev?'-':'+')+to,mask,next:to+dir,meters})
  }
  // The C1 data begins and ends at Edobashi.
  if(!ring&&to==='E')break
 }
 return out
}

// Search in transfer-count order, keeping the shortest ring distance
// for each identical approach and set of completed sectors.
export function planRings(network,done=0,origin='H-'){
 if(done===complete)done=0
 const graph=orders.map((order,i)=>{
  const road=network.find(r=>r.code==='C'+(i+1))
  return Object.fromEntries([...order].flatMap(k=>['-','+'].map(d=>[k+d,edges(road,i,d==='-',k)])))
 })
 const target=done?complete:complete|65536
 const endpoints=['H-','H+','E-','E+','T-','T+','V-','V+']
 const start=endpoints.indexOf(origin)
 if(start<0)throw Error("Unknown ring origin")
 const states=graph.flatMap(g=>endpoints.map(k=>g[k]))
 for(const [i,list] of states.entries())for(const e of list){
  e.state=endpoints.indexOf(e.next)+(i<8?8:0)
  if(!done&&e.next[0]==='T')e.mask|=65536
 }
 const stride=target+1
 const seen=new Uint8Array(stride*16)
 let layer=[{state:start,mask:done,meters:0}]
 while(layer.length){
  const queue=new Map()
  for(const s of layer){
   if(s.prev&&s.state===start&&s.mask===target){
    const steps=[]
    for(let p=s;p.prev;p=p.prev)steps.push(p.edge)
    return steps.reverse()
   }
   seen[s.state*stride+s.mask]=1
   for(const e of states[s.state]){
    const mask=s.mask|e.mask,meters=s.meters+e.meters,id=e.state*stride+mask
    if(seen[id]||queue.get(id)?.meters<=meters)continue
    queue.set(id,{state:e.state,mask,meters,prev:s,edge:e})
   }
  }
  layer=[...queue.values()]
 }
 throw Error('No closed ring itinerary')
}
