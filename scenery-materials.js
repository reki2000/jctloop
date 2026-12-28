import * as T from 'three'
import {flat} from './kit.js'
import {buildings} from './town.js'
export {red,white} from './kit.js'
const {sin,cos}=Math

// Repeated shapes and colours of terrain and landmarks.
export const ridge=new T.SphereGeometry(1,26,14)
const pos=ridge.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
 pos.setY(i,y*(.9+.08*cos(8*x+2*z)+.047*sin(22*x+15*z)+.025*cos(52*z))-.5)
}
ridge.computeVertexNormals()
export const hills=new T.ConeGeometry(1,1,9),green=new T.MeshLambertMaterial({color:0x38624c,flatShading:true}),rock=new T.MeshLambertMaterial({color:0x496771,flatShading:true}),amber=flat(0xffb43d)
export const railWhite=flat(0xdde4ef),urban=buildings
export const maroon=flat(0xcb322f),navy=flat(0x1c2e42),slate=flat(0x647587),lining=flat(0x999695)
export const pine=new T.MeshLambertMaterial({color:0x27523e,flatShading:true})
export const ivory=flat(0xffe3ad)
