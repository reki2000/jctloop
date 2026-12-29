// One pair of 300 m centre lines per decision. Both the approach and
// either destination refer to these same samples, even on a chained ramp.
export function bindForkPaths(fork,path,index){
 const samples=leg=>leg?leg.path.slice(leg.start/25,leg.start/25+13):path.slice(index,index+13)
 const paths={left:samples(fork.left),right:samples(fork.right)}
 fork.paths=paths
 for(const side of ['left','right']){
  const leg=fork[side]
  if(!leg)continue
  leg.paths=paths
  leg.alt=paths[side==='left'?'right':'left']
 }
}
