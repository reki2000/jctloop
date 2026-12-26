// MLIT N03-2025 polygons intersected with game paths. Each list starts
// in the first known district. Short clips (<100 m) and unassigned land
// are omitted. Crossing distances use game metres, including on bridges.
import districts from './municipality-data.json' with {type:'json'}

export function municipalities(idx, code, reverse=false){
 const key=idx===6?code:idx===5?'west':'local'+idx
 const [length,areas]=districts[key]??[0,[]]
 if(idx!==6||!reverse)return areas.slice(1)
 // Crossing in reverse enters the area preceding the boundary.
 return areas.slice(1).map(([d],i)=>[length-d,areas[i][1],areas[i][2]]).reverse()
}
