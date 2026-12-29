// npm run junctions:fit [-- id ...] : for all or the given junctions, choose where every generated ramp leaves and joins,
// and its radius. The choices are stored so the game only draws them.
import {readFileSync,writeFileSync} from 'node:fs'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {buildRoadMap} from './road-map.js'
import {tunnels} from './structures.js'
import {buildMovements} from './movements.js'
import {interchanges,continuations} from './movements-data.js'
import {search,clears} from './sweep.js'
const network=buildRoadMap(JSON.parse(readFileSync('data/network.json')))
const range=(a,b,step=1)=>Array.from({length:Math.max(0,Math.floor((b-a)/step)+1)},(_,i)=>a+i*step)
const entry=f=>[f.from,f.end,f.r,...f.flyover?[1]:[]]
// Where the second ramp finds no way round or makes a long detour, bend the
// first one differently.
function plan(task){
 let best=null
 for(const radii of [undefined,[60],[200,260]]){
  const found=fit(task,radii)
  if(found&&!(best?.cost<=found.cost))best=found
  if(!task.b||best?.second<3000)break
 }
 if(!best)console.log('no ramp for',task.id)
 return best?.fits||{}
}
function fit({id,src,a,b,ending,off,over,straight},radii){
 let best
 const {node,path}=src,tubes=tunnels(network[src.rid].code,(path.length-1)*25,src.rev)
 // A ramp cannot leave through a tunnel wall.
 const open=i=>['hatsudaiminamiC2-','tomigayaC2+','nishiikebukuroC2+','nishiikebukuroC2-','nakanochojabashiC2+'].includes(id)||!tubes.some(([from,to])=>i*25+150>from&&i*25<to+30)
 // Leave room to complete the merge before Nishi-Shinjuku.
 const last=id==='tomigayaYAMA-'?node-24:id==='hatagayaKOS-'?node-18:straight||open(node-5)?node-5:node+16
 // An exit just before the end of its road would leave no room to draw both.
 for(const i of straight?(src.rid===a.rid?range(path.length-10,path.length-4):[path.length-4]):range(Math.max(3,node-40),Math.min(last,path.length-(ending?8:22)),2)){
  if(!straight&&(b||!ending)&&!open(i))continue
  const l=search(path,i,a.path,a.node,straight||{...off,radii})
  if(!l)continue
  let r=null
  if(b){
   const from=ending?[i]:range(l.start/25+7,l.start/25+26)
   for(const k of from){
    if(r&&!ending&&k>l.start/25+14)break
    const f=search(ending?path:l.path,k,b.path,b.node,over)
    if(f&&(!ending||clears(l,f.path.slice(f.start/25),-1))&&(!r||f.cost<r.cost))r=f
   }
   if(!r)continue
  }
  // Prefer a decision a few hundred metres before the junction.
  const cost=l.cost+(r?.cost||0)+Math.abs(node-i)*25
  if(!best||cost<best.cost)best={cost,l,r}
 }
 if(!best)return null
 return {cost:best.cost,second:best.r?.cost||0,fits:{[id]:entry(best.l),...best.r&&{[id+'/']:entry(best.r)}}}
}
// Junctions are independent of each other, so share them among threads.
const threads=3,only=process.argv.slice(2),chosen=site=>!only.length||only.includes(site.id||site.at.join('-'))
if(isMainThread){
 const parts=await Promise.all(Array.from({length:threads},(_,shard)=>new Promise((resolve,reject)=>
  new Worker(new URL(import.meta.url),{workerData:shard,argv:only}).on('message',resolve).on('error',reject))))
 const found=Object.assign({},only.length?(await import('./movement-fits.js')).fits:{},...parts),fits={}
 // Keep the order of the movement lists.
 try{buildMovements(network,found,({id})=>{for(const key of [id,id+'/'])if(found[key])fits[key]=found[key];return {}})}catch(error){console.log(error.message)}
 writeFileSync('movement-fits.js','// Written by npm run junctions:fit. [leaving sample, joining sample, radius, flyover]\nexport const fits={\n'+Object.entries(fits).map(e=>' '+JSON.stringify(e[0])+':'+JSON.stringify(e[1])).join(',\n')+'\n}\n')
 console.log(Object.keys(fits).length,'ramps fitted')
}else{
 const fits={},mine=(_,i)=>i%threads===workerData
 try{buildMovements(network,fits,plan,interchanges.filter(chosen).filter(mine),continuations.filter(chosen).filter(mine))}catch(error){console.log(error.message)}
 parentPort.postMessage(fits)
}
