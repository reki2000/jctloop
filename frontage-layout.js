// Door columns in the shop atlas, counted from the viewer's left.
export const doors=[1,2,1,2,2,1,null,1]

// Mirror the shader's right-to-left UV and float panel encoding.
export function entrances(width,seed){
 const count=Math.max(1,Math.round(width/8)),pitch=width/count
 const first=Math.floor((Math.fround(70+seed)-70)*113)
 const spans=[]
 for(let i=0;i<count;i++){
  const col=doors[(first+3*(count-1-i))%8]
  if(col==null)continue
  const right=(i+1-(21+117*col)/512)*pitch
  spans.push([right-pitch*118/512,right])
 }
 return spans
}
