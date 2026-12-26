// Counts at the split, read from the Shutoko Takebashi diagram.
// Taper and shoulder dimensions in metres are estimates.
export const sections={
 inner:{left:1,right:2,nose:48},
 outer:{left:1,right:1,nose:52},
 up:{left:2,right:1,nose:44}
}
export function forkView(choice,link){
 if(!choice&&!link)return null
 const spec=sections[choice?.section||link.section]
 const target=link||choice.right||choice.left
 const side=link?.side??choice.side
 return {at:link?.start??choice.at,path:link?link.alt:target.path.slice(target.start/25,target.start/25+13),
  side,nose:spec.nose,own:side>0?spec.left:spec.right,other:side>0?spec.right:spec.left}
}
// Width available beyond the original centre line, toward the gore.
export function extent(m,count){
 const t=Math.max(0,Math.min(1,count===1?(m-152)/76:(m-26)/42))
 return 5*t*t*(3-2*t)
}
export function constrain(fork,d,x){
 if(!fork||d<fork.at||d>=fork.at+228)return x
 const m=d-fork.at
 const bound=extent(m,fork.own)-1.38*Math.min(1,m/18)
 return fork.side*Math.min(fork.side*x,bound)
}
