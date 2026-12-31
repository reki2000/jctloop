import names from './osm-crossings.json' with {type:'json'}

// Stations here are relative to the active road window, in driving order.
export function nameCrossings(code,station,leg,origin,crossings,add){
 for(const [m,ja,en,id] of names[code]||[]){
  const d=station(m)
  if(leg&&(origin+d<leg.start||origin+d>leg.end))continue
  // Prefer a junction already built for a turn or a surveyed side street.
  const near=crossings.filter(c=>Math.abs(c.d-d)<55).sort((a,b)=>Math.abs(a.d-d)-Math.abs(b.d-d))[0]
  if(!near)add(origin+d,[])
  const target=near||crossings.find(c=>c.d===d)
  if(target&&!target.name)target.name={ja,en,id}
 }
}
export function passedCrossing(crossings,from,to){
 return crossings?.find(c=>c.name&&from<c.d&&c.d<=to)?.name
}
