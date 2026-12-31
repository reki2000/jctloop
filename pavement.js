import {tex} from './kit.js'
import {MeshLambertMaterial,DoubleSide} from 'three'

// Four metres across, with a kerb, guide blocks and a border at the lot line.
let materials
export function paving(){
 if(materials)return materials
 const map=tex(512,512,c=>{
  c.fillStyle='#585751'
  c.fillRect(0,0,512,512)
  for(let row=0;row<16;row++)for(let i=-1;i<8;i++){
   const grey=145+Math.round(7*Math.sin(i*931+row*89))
   c.fillStyle='rgb('+grey+','+grey+','+(grey-5)+')'
   c.fillRect(64*i+32*(row%2),32*row,62,30)
  }
  for(let y=0;y<512;y+=64){
   c.fillStyle='#bdb9af'
   c.fillRect(0,y,23,62)
   c.fillStyle='#706e65'
   c.fillRect(494,y,18,64)
  }
  for(let y=0;y<512;y+=32){
   c.fillStyle='#c5a148'
   c.fillRect(312,y,40,31)
   for(let x=315;x<350;x+=9){
    c.fillStyle='#e3bf60'
    c.fillRect(x,y+2,5,27)
    c.fillStyle='#927235'
    c.fillRect(x+5,y+2,1,27)
   }
  }
 })
 const lot=tex(512,512,c=>{
  c.fillStyle='#636260'
  c.fillRect(0,0,512,512)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const g=128+Math.round(4*Math.sin(i*12+j*48))
   c.fillStyle='rgb('+g+','+g+','+(g-2)+')'
   c.fillRect(64*i,64*j,62,62)
  }
 })
 lot.repeat.x=8
 const stone=map=>new MeshLambertMaterial({map,side:DoubleSide})
 return materials={walk:stone(map),lot:stone(lot)}
}
