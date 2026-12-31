import {asset} from './assets.js'
import {streetLevel} from './street-profile.js'

// Anchors and relative offsets are in decimetres in the Tokyo projection.
// Keep the packed rows until a road window actually needs their polygons.
export function footprint(row){
 const [,h,X,Z,dx,dz]=row,ring=[]
 for(let i=6;i<row.length;i+=2)ring.push([(X+row[i])/10,(Z+row[i+1])/10])
 const front={x:(X+dx)/10,z:(Z+dz)/10,y:streetLevel+.16,distance:Math.hypot(dx,dz)/10}
 return {x:X/10,z:Z/10,height:h/10,ring,front}
}
export async function loadPlateau(){
 const response=await fetch(asset('plateau.bin'))
 if(!response.ok)throw Error('plateau.bin: '+response.status)
 return new Response(response.body.pipeThrough(new DecompressionStream('deflate'))).json()
}
export function indexPlateau(index,{cells,rows}){
 for(const [i,[ids,row,gml]] of rows.entries()){
  index.add('pt:'+(gml??i),'plateau',row,ids.map(id=>cells[id]))
 }
}
