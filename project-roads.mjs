import {tokyoStreets} from './tokyo-streets.js'
import {streetPlan,urban} from './street-profile.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {project} from './geography.js'
const source=JSON.parse(readFileSync('data/roads.geojson'))
const roads=source.features.map(({properties,geometry})=>{
 const path=geometry.coordinates.map(project)
 if(urban(properties.code)){
  const {connections,signalIds,...road}=properties
  const total=(path.length-1)*25
  const {crossings}=streetPlan({roadCode:road.code,total,L:total,origin:0})
  const signal=id=>{
   const c=crossings.find(c=>c.name?.id===id)
   if(!c)throw Error('Missing signal '+road.code+' '+id)
   return c
  }
  // Network anchors are road operations, never neighbourhood centroids.
  const ev=connections.map(([key,m,en,id])=>{
   const site=tokyoStreets.find(s=>s.id===key)
   if(id)signal(id)
   return [m,site.name,en,null,null,'','','',0,0,null,{connection:key,signal:id}]
  })
  for(const id of signalIds){
   const {d,name}=signal(id)
   ev.push([d,name.ja+'交差点',(name.en||name.ja)+' intersection',null,null,'','','',0,0,null,{signal:id}])
  }
  return {...road,ev:ev.sort((a,b)=>a[0]-b[0]),path}
 }
 const ev=properties.ev.map(([m,j,en,lon,lat,...info])=>{
  const [x,z]=project([lon,lat])
  return [m,j,en,x,z,...info]
 })
 return {...properties,path,ev}
})
const output=JSON.stringify(roads)
if(process.argv.includes('--check')){
 if(readFileSync('data/network.json','utf8')!==output)throw Error('Rebuild the network with npm run roads')
}else writeFileSync('data/network.json',output)

// The 75 m special course shares its frame with its existing map artwork.
const hakata=JSON.parse(readFileSync('data/hakata.geojson'))
const west=hakata.geometry.coordinates.map(([lon,lat])=>[
 Math.round((lon-139.626402)*913000)/10,Math.round((35.627268-lat)*1110000)/10
])
const special=JSON.stringify([west,hakata.properties.cuts])
if(process.argv.includes('--check')){
 if(JSON.stringify(JSON.parse(readFileSync('data/west.json')))!==special)throw Error('Rebuild the west course with npm run roads')
}else writeFileSync('data/west.json',special)
