// Approximate connector, in the same 25 m sampling frame as network.json.
// Keep the original route arrays immutable for independent starts and demos.
export function takebashi(network){
 const ring=network.find(r=>r.code==='C1')
 const target=network.findIndex(r=>r.code==='5')
 const branch=network[target].path.slice()
 const index=ring.ev.find(e=>e[1]==='竹橋JCT')[0]/25-2
 const straight=ring.path.slice(index,index+13)
 branch.splice(0,5,straight[0],straight[1],[643,-1269,8],[625,-1291,8],[611,-1317,7])
 // Spread the additional connector distance across the straight approach.
 for(let i=5;i<13;i++){
  const t=(13-i)/9
  branch[i]=branch[i].map((v,k)=>v+(k===1?32*t:k===0?12*t:0))
 }
 return {target,branch,straight,at:index*25}
}
// Direction pairs from the Shutoko Takebashi diagram. Coordinates are
// game approximations. Each transition includes the shared entry tangent.
export function approaches(network){
 const ring=network.findIndex(r=>r.code==='C1')
 const c=network[ring].path,outer=c.slice().reverse()
 const {target,branch,at,straight}=takebashi(network)
 const five=network[target].path,up=five.slice().reverse()
 const outAt=outer.length-1-96
 const outBranch=five.slice()
 outBranch.splice(0,5,c[96],c[95],[566,-1273,10],[582,-1294,9],[589,-1319,8])
 for(let i=5;i<13;i++){
  const t=(13-i)/9
  outBranch[i]=[five[i][0]+10*t,five[i][1]+28*t,five[i][2]]
 }
 // Offset the ramp origin into the added lane, blending back to Route 5.
 for(let i=0;i<5;i++){
  const [x,z,h]=outBranch[i]
  const [a,b]=outer[outAt+i+1]
  const [u,v]=outer[outAt+i]
  const scale=4.5*Math.min(1,(5-i)/4)/Math.hypot(a-u,b-v)
  outBranch[i]=[x+(b-v)*scale,z-(a-u)*scale,h]
 }
 const split=up.length-7
 const left=[five[6],five[5],[604,-1351,7],[622,-1332,7],[641,-1314,7],[662,-1297,7],[683,-1279,7],[705,-1264,8],[724,-1254,8]]
 const right=[five[6],five[5],[592,-1347,7],[588,-1323,7],[576,-1302,8],[556,-1284,9],[533,-1271,10],[512,-1260,10],[490,-1251,11]]
 function join(rev,start,points,side){
  const path=(rev?outer:c).slice()
  // The last approach samples also determine the chase camera's heading.
  path.splice(start-3,3+points.length,...up.slice(split-3,split),...points)
  return {rid:ring,rev,path,start:start*25,side}
 }
 const west=join(false,89,right,-1)
 const east=join(true,outer.length-1-96,left,1)
 east.alt=west.path.slice(west.start/25,west.start/25+13)
 west.alt=east.path.slice(east.start/25,east.start/25+13)
 up.splice(split,7,...left.slice(0,7))
 east.section=west.section="up"
 const down=(path,alt,side)=>({section:side<0?"inner":"outer",rid:target,rev:false,path,start:0,alt,side})
 return [
  {section:"inner",rid:ring,rev:false,at,side:1,right:down(branch,straight,-1),
   ja:'左 C1 霞が関　／　右 5 池袋',en:'Left C1 Kasumigaseki / Right 5 Ikebukuro'},
  {section:"outer",rid:ring,rev:true,at:outAt*25,side:-1,left:down(outBranch,outer.slice(outAt,outAt+13),1),
   ja:'左端 5 池袋　／　右2車線 C1 神田橋',en:'Far left 5 Ikebukuro / Two right C1 Kandabashi'},
  {section:"up",rid:target,rev:true,at:split*25,side:1,path:up,left:east,right:west,seam:true,
   ja:'左 C1 神田橋・銀座　／　右 C1 霞が関・新宿',en:'Left C1 Ginza / Right C1 Shinjuku'}
 ]
}
export function follow(fork,before,after,x){
 if(!fork||fork.closed||before>=fork.at||after<fork.at)return
 if(fork.shared)return x< -4?fork.left:fork.right
 if(fork.shift||fork.section==="bayNine")return x< -(fork.shift||7.5)?fork.left:undefined
 if(fork.only)return fork.left
 if(fork.section==='edo'||fork.section==='edoUp')return x<0?fork.left:fork.right
 if(fork.section==='outer')return x< -4?fork.left:undefined
 return x>0?fork.right:x<0?fork.left:fork.left&&fork.right?fork.left:undefined
}
