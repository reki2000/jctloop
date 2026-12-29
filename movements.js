import {interchanges,continuations} from './movements-data.js'
import {sweep,flyover} from './sweep.js'

// Traits of the generated forks. The far left lane leaves the Bayshore, which
// has three lanes each way; elsewhere the ramp leaves from the left lane.
export const movementSections={
 // The second through lane opens only as fast as the ramp moves away.
 exit:{lanes:[1,2],nose:74,widen:{from:0,start:32,length:50}},
 bayExit:{lanes:[1,2],nose:70,shift:4},
 // Four lanes each way around Kasai.
 wideExit:{lanes:[1,2],nose:78,shift:7.5},
 divide:{lanes:[1,1],nose:62,arrow:0,lead:300},
 stem:{lanes:[1,1],nose:66},
 join:{}
}

const leaving=(site,key)=>key[0]!=='B'&&key!=='C2+'?'exit':site.wide?'wideExit':'bayExit'
// Expand the movement lists into the same fork objects as the fitted
// records. Roads keep their own names for the shared junction.
export function buildMovements(network,fits,plan,sites=interchanges,ends=continuations){
 const forks={},paths=new Map(),missing=[]
 const directed=key=>{
  if(!paths.has(key)){
   const rid=network.findIndex(r=>r.code===key.slice(0,-1)),rev=key.endsWith('-')
   if(rid<0)throw Error('Unknown road '+key)
   const {path}=network[rid]
   paths.set(key,{rid,rev,path:rev?path.slice().reverse():path})
  }
  return paths.get(key)
 }
 // The junction's own event, or the end that touches the other road.
 function locate(key,site,leaving=false){
  const way=directed(key),{rid,path}=way,road=network[rid]
  const named=site.name&&road.ev.find(e=>e[1].replace('/IC','').endsWith(site.name)||e[1].endsWith('/'+site.name.slice(-5))&&e[1].includes(site.name.slice(0,2)))
  let stored=named?Math.round(named[0]/25):null
  if(stored===null){
   const other=network.find(r=>r.code===(site.at||[]).find(c=>c!==road.code))
   const anchor=other?[other.path[0],other.path.at(-1)]:[site.centre]
   const gap=p=>Math.min(...anchor.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])))
   stored=gap(road.path[0])<gap(road.path.at(-1))?0:road.path.length-1
   // Or it passes the junction without mentioning it.
   if(site.id&&gap(road.path[stored])>300)stored=road.path.reduce((a,p,i)=>gap(p)<gap(road.path[a])?i:a,0)
  }
  // A ring starts and ends at the same place.
  if(Math.hypot(road.path[0][0]-road.path.at(-1)[0],road.path[0][1]-road.path.at(-1)[1])<60&&(stored<20||stored>road.path.length-20))
   stored=leaving===way.rev?road.path.length-1:0
  return {...way,node:way.rev?path.length-1-stored:stored,
   event:named||road.ev.reduce((a,e)=>!a||Math.abs(e[0]-stored*25)<Math.abs(a[0]-stored*25)?e:a,null)}
 }
 const label=way=>({name:way.event[1],nameEn:way.event[2]})
 const leg=(fit,dest,section,side,only=false)=>({rid:dest.rid,rev:dest.rev,path:fit.path,start:fit.start,until:fit.until,section,...label(dest),side,shared:false,only,shift:movementSections[section].shift})
 function fork(key,section,src,at,parts){
  const {left,right,only,signs}=parts
  const f={section,...label(src),rid:src.rid,rev:src.rev,at:at*25,signs,shared:false,only:!!only,closed:false,generated:true,
   shift:movementSections[section].shift,lead:movementSections[section].lead??740,seam:!!only||!!(left&&right),side:right?1:-1,...parts}
  for(const [a,b] of [[left,right],[right,left]])if(a)a.alt=b?b.path.slice(b.start/25,b.start/25+13):src.path.slice(at,at+13)
  return forks[key]=f
 }
 const say=([route,ja])=>route+' '+ja,tell=([route,,en])=>route+' '+en
 const merged=(a,b)=>[a[0]===b[0]?a[0]:a[0]+'・'+b[0],a[1].split('　')[0]+'　'+b[1].split('　')[0],a[2].split('   ')[0]+'   '+b[2].split('   ')[0]]

 const straight={split:0,merge:0},over={split:1,merge:-1,rise:24}
 // A stored fit is [station, end sample, radius, flyover] in driving direction.
 const build=(id,src,dest,options)=>{
  const f=fits[id]
  const made=f&&sweep(src.path,f[0],dest.path,f[1],f[2],f[3]?{...options,...flyover}:options)
  if(!made)missing.push(id)
  return made
 }
 for(const site of sites){
  const {panels}=site,off=site.wide?{split:-1,merge:-1,aside:16}:{split:-1,merge:-1},first=site.anchor||Object.keys(panels)[0]
  const here={...site,centre:directed(first).path[locate(first,{...site,centre:[0,0]}).node]}
  const tasks=[...Object.entries(site.exits||{}).map(e=>[...e,false]),...Object.entries(site.ends||{}).map(e=>[...e,true])]
  for(const [key,[one,two],ending] of tasks){
   const src=locate(key,here),id=site.id+key,a=locate(one,here,true),b=two&&locate(two,here,true)
   // On B the route boundary is recorded instead of the nearby Koya exit.
   if(site.nameEn&&src.event[1]!==site.name)src.event=[src.node*25,site.name,site.nameEn]
   const single=ending&&!two
   if(plan)Object.assign(fits,plan({id,src,a,b,ending,off:single?{split:0,merge:-1}:off,over}))
   const l=build(id,src,a,single?{split:0,merge:-1}:off)
   if(!l)continue
   if(single){
    fork(id,'join',src,l.from,{only:true,left:leg(l,a,'join',1,true),ja:say(panels[one])+' 方面',en:tell(panels[one])})
    continue
   }
   const ways={signs:two&&[panels[one],panels[two]],ja:two&&`左 ${say(panels[one])} ／ 右 ${say(panels[two])}`,en:two&&`Left ${tell(panels[one])} / Right ${tell(panels[two])}`}
   if(ending){
    const r=build(id+'/',src,b,over)
    if(r)fork(id,'stem',src,l.from,{left:leg(l,a,'stem',1),right:leg(r,b,'stem',-1),...ways})
    continue
   }
   const section=leaving(site,key),left=leg(l,a,section,1)
   const through=panels[(site.joins||[]).find(j=>j[0]===key)?.[1]||key]
   const both=two?merged(panels[one],panels[two]):panels[one]
   fork(id,section,src,l.from,{left,signs:[both,through],
    ja:`${movementSections[section].shift?'左端':'左'} ${say(both)} ／ 直進 ${say(through)}`,en:`${movementSections[section].shift?'Far left':'Left'} ${tell(both)} / Ahead ${tell(through)}`})
   if(!two)continue
   // Both ways share the ramp for a while, then the right one crosses over.
   const ramp={...a,path:l.path},r=build(id+'/',ramp,b,over)
   if(!r)continue
   left.onward=fork(id+'/','divide',ramp,r.from,{right:leg(r,b,'divide',-1),...ways})
   left.onward.chained=true
  }
 }
 // Straight on under another number.
 for(const site of [...sites,...ends])for(const [key,to] of site.joins||[]){
  const here={...site,centre:directed(key).path.at(-1)}
  const src=locate(key,here),dest=locate(to,here,true),panel=site.panels[to]
  const id=(site.id||site.at.join('-'))+key+'>'
  if(plan)Object.assign(fits,plan({id,src,a:dest,straight}))
  const l=build(id,src,dest,straight)
  if(l)fork(id,'join',src,l.from,{only:true,left:leg(l,dest,'join',1,true),ja:say(panel)+' 方面',en:tell(panel)})
 }
 // An exit may lie shortly before the road changes its name. Draw the exit
 // first, and take over the continuing road once the gore has passed.
 for(const f of Object.values(forks))if(f.section==='join')
  for(const e of Object.values(forks))if(!e.chained&&e!==f&&e.rid===f.rid&&e.rev===f.rev&&e.at<f.at)f.lead=Math.min(f.lead,f.at-e.at-240)
 if(missing.length)throw Error('No ramp fits: '+missing.join(', '))
 return forks
}
