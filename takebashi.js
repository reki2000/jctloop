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
export function chooseFive(before,after,x,split){
 return before<split&&after>=split&&x>0
}
