import {readFileSync,writeFileSync} from 'node:fs'
import {project} from './geography.js'
const source=JSON.parse(readFileSync('data/roads.geojson'))
const roads=source.features.map(({properties,geometry})=>{
 const path=geometry.coordinates.map(project)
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
