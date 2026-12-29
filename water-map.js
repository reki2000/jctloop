import tiles from './coast.json' with {type:'json'}

// Network metres. Use the same islands and banks as the visible mesh.
function inside(ring,x,z){
 let hit=false
 for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
  const a=ring[i+1],b=ring[j+1]
  if((a>z)!==(b>z)&&x<ring[i]+(ring[j]-ring[i])*(z-a)/(b-a))hit=!hit
 }
 return hit
}

export function mappedWater(x,z){
 const tile=tiles.find(([a,b,c,d])=>x>=a&&x<c&&z>=b&&z<d)
 return !!tile&&tile[4].some(([outer,...holes])=>inside(outer,x,z)&&!holes.some(h=>inside(h,x,z)))
}
