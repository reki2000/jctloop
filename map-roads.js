import {drawLakes} from './lakes.js'
import {project} from './geography.js'
// The nationwide backdrop is not needed to drive, so it arrives after the
// first frames. Maps drawn earlier register to be drawn once more.
let highways=[]
const waiting=[]
export function setHighways(rows){
 highways=rows;cached.clear()
 for(const redraw of waiting.splice(0))redraw()
}
export function onHighways(redraw){if(!highways.length)waiting.push(redraw)}

// Input uses network.json's metric origin. The PLATEAU courses use local
// tile coordinates and the westbound drive starts at Tokyo IC.
export function convert(x,y,grid){
 if(grid==='west')return [(x/90500+139.75-139.626402)*91300,y+(35.627268-35.68)*111000]
 if(grid==='local'){
  const lon=139.75+x/90500,lat=35.68-y/111000
  return [((lon+180)*65536/360-58206)*508,
   ((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*32768-25809)*508]
 }
 if(x< -257100)return project([139.75+x/90500,35.68-y/111000]).slice(0,2)
 return [x,y]
}

const cached=new Map()
function chunks(grid){
 if(cached.has(grid))return cached.get(grid)
 const result=[]
 for(const road of highways){
  for(let i=0;i<road.length-1;i+=48){
   const points=road.slice(i,i+49).map(([x,y])=>convert(x,y,grid))
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
   result.push({points,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)})
  }
 }
 cached.set(grid,result)
 return result
}

export function drawHighways(g,X,Y,scale,grid='network',view){
 const {width,height}=g.canvas
 const thumbnail=width<=300
 const pen=thumbnail?1.9:width<700?4:3.2
 const metres=width/scale
 g.save()
 drawLakes(g,X,Y,grid,view)
 g.beginPath()
 for(const {points,left,right,top,bottom} of chunks(grid)){
  if(view){
   const {ox,oy,cos,sin}=view
   const x=X((left+right)/2),y=Y((top+bottom)/2),r=Math.hypot(right-left,bottom-top)*scale/2
   const a=ox+x*cos-y*sin,b=oy+x*sin+y*cos
   if(a< -r||a>width+r||b< -r||b>height+r)continue
  }else if(X(left)>width||X(right)<0||Y(top)>height||Y(bottom)<0)continue
  g.moveTo(X(points[0][0]),Y(points[0][1]))
  for(let i=1;i<points.length;i++)g.lineTo(X(points[i][0]),Y(points[i][1]))
 }
 g.strokeStyle='#83a7c7'
 g.globalAlpha=metres>350000?.34:.47
 g.lineWidth=pen*(metres>350000?.72:1)
 g.lineJoin=g.lineCap='round'
 g.stroke()
 g.restore()
}
