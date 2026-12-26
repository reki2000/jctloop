// Pre-construction alignment. The historic ramp is an explicit opt-in.
export function kandabashi(network,historic=false){
 const rid=network.findIndex(r=>r.code==='C1')
 const y=network.findIndex(r=>r.code==='Y')
 const c=network[rid],outer=c.path.slice().reverse()
 const at=(outer.length-1)*25-c.ev.find(e=>e[1]==='神田橋JCT')[0]
 const alt=outer.slice(at/25,at/25+13)
 const path=network[y].path.slice()
 path.splice(0,5,alt[0],alt[1],[1705,-865,5],[1715,-843,5],[1724,-821,5])
 for(let i=5;i<12;i++){
  const [x,z,h]=path[i],t=(12-i)/7
  path[i]=[x+4*t,z+6*t,h]
 }
 // Keep the closed stub outside the two live C1 lanes.
 if(!historic)for(let i=0;i<6;i++){
  const [x,z,h]=path[i],dx=alt[i+1][0]-alt[i][0],dz=alt[i+1][1]-alt[i][1]
  const k=5*Math.min(1,(6-i)/4)/Math.hypot(dx,dz)
  path[i]=[x-dz*k,z+dx*k,h]
 }
 return {name:'神田橋JCT',rid,rev:true,at,section:'kanda',side:1,closed:!historic,
  right:{rid:y,rev:false,start:0,section:'kanda',path,alt,side:-1,name:'神田橋JCT'},
  ja:historic?'左 C1 江戸橋　／　右 Y 丸の内・新橋':'C1 江戸橋へ　／　八重洲線 通行止',
  en:historic?'Left C1 Edobashi / Right Y Marunouchi':'C1 Edobashi / Yaesu closed'}
}
