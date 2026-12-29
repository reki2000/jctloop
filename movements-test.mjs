import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRoadMap,direction} from './road-map.js'
import {buildMovements} from './movements.js'
import {interchanges,continuations} from './movements-data.js'
import {eastJunctions,manualForks,activate} from './east-junctions.js'
import {fits} from './movement-fits.js'
import {clears} from './sweep.js'
import {follow} from './takebashi.js'
const roads=buildRoadMap(JSON.parse(readFileSync('data/network.json'))),before=JSON.stringify(roads)
const forks=buildMovements(roads,fits),east=eastJunctions(roads)
assert.equal(JSON.stringify(roads),before)
const name=f=>roads[f.rid].code+(f.rev?'-':'+')
// Every movement in the table is drivable, on the side it is listed.
let count=0
const check=(id,key,left,right)=>{
 const f=forks[id]
 assert.equal(name(f),key,id)
 if(left)assert.equal(name(f.left),left,id)
 if(right)assert.equal(name(f.right),right,id)
 count+=!!left+!!right
}
for(const s of interchanges){
 for(const [key,[a,b]] of Object.entries(s.exits||{})){
  check(s.id+key,key,a)
  if(b)check(s.id+key+'/',a,null,b)
 }
 for(const [key,[a,b]] of Object.entries(s.ends||{}))check(s.id+key,key,a,b)
}
for(const s of [...interchanges,...continuations])for(const [a,b] of s.joins||[])check((s.id||s.at.join('-'))+a+'>',a,b)
assert.equal(count,Object.keys(fits).length)
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
for(const [id,f] of Object.entries(forks)){
 const onward=Object.values(forks).find(g=>g.left?.onward===f)
 const src=onward?onward.left.path:direction(roads[f.rid],f.rev)
 for(const leg of [f.left,f.right])if(leg){
  const i=f.at/25,j=leg.start/25,dest=direction(roads[leg.rid],leg.rev)
  assert.deepEqual(leg.path.slice(j,j+2),src.slice(i,i+2),id)
  assert.equal(leg.path.length,dest.length,id)
  let k=j+1
  while(gap(leg.path[k],dest[k])>1e-6){
   const step=gap(leg.path[k],leg.path[k-1])
   assert(step>17&&step<33,`${id} step ${step} at ${k-j}`)
   k++
   assert(k-j<130,id+' never reaches its road')
  }
  for(let m=j+2;m<k+2;m++){
   // Radius through three samples. Loops reach about 50 m.
   const [a,b,c]=[m-2,m-1,m].map(n=>leg.path[n]),u=gap(a,b),v=gap(b,c),w=gap(a,c)
   const area=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
   if(!leg.path[m])break
   assert(u*v*w/(4*area||1e-9)>38,`${id} radius ${u*v*w/(4*area)} at ${m-j}`)
   assert(Math.abs(b[2]-c[2])*.28/v<.09,`${id} grade ${Math.abs(b[2]-c[2])*.28/v} at ${m-j}`)
  }
 }
 // Roads leaving one fork must not overlap at the gore.
 if(!f.only){
  const ahead=src.slice(f.at/25),[leg,other,side]=f.left?[f.left,f.right?f.right.path.slice(f.right.start/25):ahead,-1]:[f.right,ahead,1]
  assert(clears(leg,other,side),id+' overlaps the road it leaves')
 }
 // The far left lane is the only one that leaves the Bayshore.
 const outside=follow(f,f.at-1,f.at,-(f.shift||0)-1)
 assert.equal(outside,f.only||f.left?f.left:undefined,id)
}
// Arriving on a ramp must not offer the same junction again, nor hide the next.
for(const f of Object.values(forks))for(const leg of [f.left,f.right])if(leg&&!leg.onward){
 const next=manualForks(roads,east,null,[],leg.rid,leg.rev,leg.start,leg)[0]
 if(next)assert(activate(next)>leg.start-200,`${f.name} then ${next.name} ${leg.start} ${next.at}`)
}
console.log(count+' movements at '+interchanges.length+' junctions and '+continuations.length+' road ends passed')

import {forkView} from './fork-width.js'
const tomei=roads.find(r=>r.code==='E1')
const sites=tomei.ev.filter(e=>e[1].endsWith('JCT')).map(e=>e[1])
assert.deepEqual(sites,['横浜青葉','海老名','伊勢原','御殿場','清水','三ヶ日','豊田','日進','小牧'].map(n=>n+'JCT'))
for(const name of sites)assert(Object.values(forks).some(f=>roads[f.rid]===tomei&&f.name===name&&f.left))
for(const f of Object.values(forks))if(!f.only){
 const view=forkView(f)
 for(const leg of [f.left,f.right])if(leg){
  const after=forkView(null,leg)
  assert.equal(view.paths,after.paths)
  assert.equal(after.path,leg.alt)
  assert.equal(after.paths[leg===f.left?'left':'right'][0],leg.path[leg.start/25])
 }
}
