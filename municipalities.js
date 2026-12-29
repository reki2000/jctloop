import {legs} from './western-junctions.js'
// MLIT N03-2025 polygons intersected with game paths. Each list starts
// in the first known district. Short clips (<100 m) and unassigned land
// are omitted. Crossing distances use game metres, including on bridges.
import districts from './municipality-data.json' with {type:'json'}

export function municipalities(idx, code, reverse=false){
 const key=idx===6?code:idx===5?'west':'local'+idx
 const leg=idx===6&&legs.find(([route])=>route===code)
 const [length,areas]=leg?segment(leg):districts[key]??[0,[]]
 if(idx<5||!reverse)return areas.slice(1)
 // Crossing in reverse enters the area preceding the boundary.
 return areas.slice(1).map(([d],i)=>[length-d,areas[i][1],areas[i][2]]).reverse()
}

function segment([,start,end]){
 const all=districts.west[1],first=all.findLast(([m])=>m<=start)
 return [end-start,[[0,...first.slice(1)],...all.filter(([m])=>m>start&&m<end).map(([m,...row])=>[m-start,...row])]]
}
