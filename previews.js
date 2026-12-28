import {drawHighways,onHighways} from './map-roads.js'
// North-up thumbnails use the same sampled centreline as the simulation.
export function preview(button,path,reverse=false,start=0,spacing=25,grid='network'){
 const canvas=document.createElement('canvas')
 canvas.width=300;canvas.height=168
 canvas.setAttribute('aria-hidden','true')
 const caption=document.createElement('span')
 caption.append(...button.childNodes)
 button.classList.add('withRoute')
 button.append(canvas,caption)
 const g=canvas.getContext('2d')
 const route=reverse?[...path].reverse():path
 function render(m){
  const points=route.slice(Math.min(route.length-2,Math.max(0,Math.floor(m/spacing))))
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
  const scale=Math.min(260/(w||1),134/(h||1))
  const project=([a,b])=>[150+(a-x-w/2)*scale,84+(b-y-h/2)*scale]
  g.fillStyle='#0a1828';g.fillRect(0,0,300,168)
  g.fillStyle='#35475b'
  for(let i=6;i<300;i+=16)for(let j=6;j<168;j+=16)g.fillRect(i,j,1.6,1.6)
  function line(p,color,width){
   g.lineJoin=g.lineCap='round'
   g.beginPath()
   for(const q of p)g.lineTo(...project(q))
   g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  drawHighways(g,a=>150+(a-x-w/2)*scale,b=>84+(b-y-h/2)*scale,scale,grid)
  if(m>0)line(route,'#506783',4)
  line(points,'#051421',11);line(points,'#51dcf4',6)
  const dot=(p,color)=>{
   g.beginPath();g.arc(...project(p),8,0,Math.PI*2)
   g.fillStyle=color;g.fill();g.lineWidth=3;g.strokeStyle='#071826';g.stroke()
  }
  dot(points.at(-1),'#fff');dot(points[0],'#d4ff36')
  const i=Math.floor((points.length-1)*.34)
  const [a,b]=project(points[i]),[c,d]=project(points[Math.min(points.length-1,i+Math.max(1,Math.floor(points.length*.045)))])
  g.save();g.translate(a,b);g.rotate(Math.atan2(d-b,c-a))
  g.beginPath();g.moveTo(13,0);g.lineTo(-9,-10);g.lineTo(-5,0);g.lineTo(-9,10);g.closePath()
  g.strokeStyle='#081827';g.stroke();g.fillStyle='#d4ff36';g.fill();g.restore()
 }
 let shown=start
 const draw=m=>render(shown=m)
 draw(start)
 onHighways(()=>render(shown))
 return draw
}
