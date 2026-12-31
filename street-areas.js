import areas from './street-areas.json' with {type:'json'}

// [start,end) intervals follow the reference road even on the return leg.
// Gaps, including unassigned water, have no inferred nearest place.
export function streetArea(code,position,total,reverse){
 const spans=areas[code]
 if(!spans||position<0||position>total)return ''
 const m=reverse?total-position:position
 const names=[]
 for(const [start,end,name] of spans){
  if(start>m)break
  if(m<end||m===total&&end===total)names.push(name)
 }
 return names.join(' / ')
}

export function pointLabel(row,en){
 const suffix=row[11]?.connection
  ?row[9]==='choice'?['分岐',' fork']:['接続部',' connection']
  :null
 return row[1+en]+(suffix?.[en]??'')
}
