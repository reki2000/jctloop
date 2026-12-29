import {manualForks,connectorFork} from './east-junctions.js'
import {kandabashi} from './junction-build.js'
import {direction} from './road-map.js'
import {rotary} from './hakozaki.js'

// Generated sweeps have an explicit merge station. Hand-fitted connectors
// replace a run of samples in a shallow copy of the destination road.
function connector(roads,leg){
 const start=leg.start/25,target=direction(roads[leg.rid],leg.rev)
 let end=leg.until==null?start+2:leg.until/25
 if(leg.until==null)while(end<leg.path.length&&leg.path[end]!==target[end])end++
 return leg.path.slice(start,end+1)
}

function bounds(points){
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
 for(const [x,z] of points){
  x0=Math.min(x,x0);z0=Math.min(z,z0)
  x1=Math.max(x,x1);z1=Math.max(z,z1)
 }
 return {x0,z0,x1,z1}
}

export function junctionAtlas(roads,east,choices,links){
 const groups=new Map(),seen=new Set(),kanda=kandabashi(roads,true)
 function visit(f,entry,via=''){
  const key=JSON.stringify([f.rid,f.rev,f.at,f.section,via])
  if(seen.has(key))return
  seen.add(key)
  const name=(f.name??'竹橋JCT').replace(' 上野分岐','')
  const road=roads[f.rid],sample=(entry?.path??f.path??direction(road,f.rev))[f.at/25]
  const event=road.ev.find(e=>e[1]===name)
  if(!groups.has(name))groups.set(name,{name,english:f.nameEn||event?.[2],codes:new Set(),points:[],lines:[]})
  const site=groups.get(name)
  site.english ||= event?.[2]
  site.historic ||= f===kanda
  site.points.push(sample)
  site.codes.add(road.code)
  for(const leg of [f.left,f.right]){
   if(!leg)continue
   site.codes.add(roads[leg.rid].code)
   site.lines.push(connector(roads,leg))
   const next=connectorFork(leg)
   if(next)visit(next,leg,road.code+Number(f.rev)+'/'+via)
  }
 }
 for(const rid of roads.keys())for(const rev of [false,true]){
  for(const f of manualForks(roads,east,kanda,choices,rid,rev,0))visit(f)
 }
 const hako=groups.get(east.hako.name)
 if(hako&&links.length){
  hako.codes.add(rotary.code)
  hako.lower=links.flatMap(link=>link.access.options.map(o=>o.path.slice(0,o.access.merge/25+1)))
 }
 const sites=[...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,'ja'))
 for(const site of sites){
  site.codes=[...site.codes]
  const {x0,z0,x1,z1}=bounds([...site.points,...site.lines.flat(),...(site.lower||[]).flat()])
  Object.assign(site,{x:(x0+x1)/2,z:(z0+z1)/2,width:x1-x0,height:z1-z0})
 }
 // Cull whole stretches before projecting individual samples on pan/zoom.
 const stretches=[]
 for(const {code,path} of [...roads,rotary]){
  for(let i=0;i<path.length-1;i+=64){
   const points=path.slice(i,i+65)
   stretches.push({code,points,...bounds(points)})
  }
 }
 return {sites,stretches}
}

export function matchesSite(site,query){
 const text=[site.name,site.english,...site.codes].join(' ').normalize('NFKC').toUpperCase()
 return query.normalize('NFKC').trim().toUpperCase().split(/\s+/).every(word=>text.includes(word))
}
