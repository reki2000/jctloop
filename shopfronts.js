import {doors} from './frontage-layout.js'
import * as T from 'three'

// Two columns by four rows, indexed from the bottom in the wall shader.
// Generic uses only. Tenant names and entrance positions aren't surveyed.
const types=[
 ['COFFEE','#754331','#ffe9bd'],
 ['MARKET','#17715e','#fffad9'],
 ['OFFICE','#39434b','#c3d6dd'],
 ['RESIDENCE','#64584b','#ddc7a3'],
 ['DINING','#972f22','#ffc578'],
 ['BOOKS','#254966','#fff1cd'],
 ['', '#596164','#a3afad'],
 ['GALLERY','#e4dfcf','#fff9e6']
]
export function shopfronts(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d',{alpha:false})
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 types.forEach(([label,trim,light],i)=>{
  const door=doors[i]
  c.setTransform(1,0,0,1,i%2*512,768-256*Math.floor(i/2))
  const stone=i===3?'#746455':'#9d9990',frame='#21282b'
  rect(0,0,512,256,stone)
  for(let y=6;y<256;y+=24)rect(0,y,512,1,'#0003')
  rect(0,240,512,16,'#484642')
  rect(18,67,476,181,frame)
  if(!label){
   for(let y=72;y<246;y+=7){
    rect(26,y,460,6,light)
    rect(26,y,460,2,'#d2d2cb')
   }
   rect(245,220,22,5,frame)
   return
  }
  const interior=c.createLinearGradient(0,75,0,245)
  interior.addColorStop(0,'#131d26')
  interior.addColorStop(.38,light)
  interior.addColorStop(1,'#393732')
  for(let n=0;n<4;n++){
   const x=24+117*n,entry=n===door
   rect(x,76,112,entry?169:154,interior)
   rect(x+17,97,78,4,light)
   if(entry){
    rect(x,106,112,138,'#102431aa')
    rect(x,104,112,6,frame)
    rect(x+54,106,4,138,frame)
    for(const dx of [45,63])rect(x+dx,158,4,38,'#ece7d8')
    rect(x,241,112,5,'#c7c0ae')
   }else if(i===1||i===5){
    for(let y=141;y<223;y+=26){
     for(let k=0;k<12;k++)rect(x+4+9*k,y+k%4,7,21-k%4,[trim,light,'#ac6747','#aca776'][(n+k+y)%4])
     rect(x,y+21,112,5,frame)
    }
   }else if(i===0||i===4){
    rect(x+55,78,2,38,frame)
    rect(x+39,113,35,12,light)
    rect(x,176,112,8,'#573324')
    rect(x+18,184,6,46,frame)
    rect(x+88,184,6,46,frame)
   }else{
    rect(x,75,112,155,'#21344277')
    rect(x,163,112,9,'#e2f1f555')
   }
   rect(x,76,13,154,'#ffffff16')
  }
  rect(14,10,484,55,trim)
  c.textAlign='center'
  c.font=(i===3?'26px serif':'bold 32px sans-serif')
  c.fillStyle=i===7?frame:light
  c.fillText(label.split('').join(' '),256,48)
  rect(14,65,484,10,'#181a1b')
  rect(18,75,476,12,'#0005')
 })
 const t=new T.CanvasTexture(canvas)
 t.anisotropy=4
 t.colorSpace=T.SRGBColorSpace
 return t
}
