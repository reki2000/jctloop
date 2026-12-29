import {Vector3} from 'three'
import stations from './stations.json' with {type:'json'}
const canvas=document.querySelector('#pins'),g=canvas.getContext('2d')
const p=new Vector3()
let oldW,oldH,oldRatio
export function pins(camera,active,network,en,signs=[]){
 const scale=Number(document.body.style.getPropertyValue("--ui-scale"))||1
 const w=innerWidth/scale,h=innerHeight/scale,ratio=Math.min(2,devicePixelRatio*scale)
 if(oldW!==w||oldH!==h||oldRatio!==ratio){
  oldW=w;oldH=h;oldRatio=ratio;canvas.width=w*ratio;canvas.height=h*ratio
  g.setTransform(ratio,0,0,ratio,0,0)
 }
 g.clearRect(0,0,w,h)
 if(!active)return
 const blocked=[]
 for(const {center,corners} of signs){
  if(center.distanceToSquared(camera.position)>180**2)continue
  let l=w,r=0,t=h,b=0
  for(const corner of corners){
   p.copy(corner).project(camera)
   if(p.z<0||p.z>1)continue
   const x=(p.x+1)*w/2,y=(1-p.y)*h/2
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  }
  if(l<r&&t<b)blocked.push({l:l-5,r:r+5,t:t-5,b:b+5})
 }
 const possible=[]
 for(const s of stations){
  p.set(s[network?0:2],-14,s[network?1:3])
  const dist=p.distanceTo(camera.position)
  if(dist>1380)continue
  p.project(camera)
  if(p.z>1||p.z<0||Math.abs(p.x)>1.05||Math.abs(p.y)>1)continue
  possible.push({x:(p.x+1)*w/2,y:(1-p.y)*h/2,dist,name:s[4+en]+(en?' Sta.':'駅')})
 }
 const small=w<720||h<490,fh=small?10:13
 g.font='bold '+fh+'px Arial, sans-serif';g.textBaseline='middle'
 const used=[]
 for(const {x,y,dist,name} of possible.sort((a,b)=>a.dist-b.dist)){
  const width=Math.min(g.measureText(name).width+32,w*.32),height=fh+12
  const left=Math.max(5,Math.min(w-width-5,x-width/2))
  if(left<w*.25&&y<h*.56)continue
  let top=Math.max(h*(small?.315:.23),y-Math.min(h*.245,75+44000/dist))
  // Keep the station anchor fixed while clearing overhead directions.
  for(const box of blocked){
   if(box.l>=left+width||box.r<=left)continue
   if(top<box.b&&top+height>box.t)top=box.t-height
  }
  if(top<68||blocked.some(b=>b.l<left+width&&b.r>left&&b.t<top+height&&b.b>top))continue
  if(y<top+height+7||used.some(b=>b.left<left+width+9&&left<b.left+b.width+9))continue
  g.globalAlpha=Math.min(1,(1380-dist)/230,(1.05-Math.abs(x/w*2-1))*8)
  g.beginPath();g.moveTo(x,y);g.lineTo(left+width/2,top+height)
  g.strokeStyle='#081628bb';g.lineWidth=4;g.stroke();g.strokeStyle='#ffd770';g.lineWidth=1.6;g.stroke()
  g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fillStyle='#ffda76';g.fill()
  g.beginPath();g.roundRect(left,top,width,height,6);g.fillStyle='#091726ed';g.fill();g.lineWidth=1;g.stroke()
  g.fillStyle='#ffda76';g.fillText('▣',left+7,top+height/2)
  g.fillStyle='white';g.fillText(name,left+23,top+height/2,width-29)
  used.push({left,width})
  if(used.length>=(small?1:3))break
 }
 // A label may sit above a sign while its leader crosses the route shield.
 // Clear the projected faces on this transparent overlay only.
 for(const {l,r,t,b} of blocked)g.clearRect(l,t,r-l,b-t)
 g.globalAlpha=1
}
