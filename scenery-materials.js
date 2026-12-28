import * as T from 'three'
import {flat} from './kit.js'
import {buildings} from './town.js'
import {natural} from './grain.js'
export {red,white} from './kit.js'
const {sin,cos}=Math

// Repeated shapes and colours of terrain and landmarks.
export const ridge=new T.SphereGeometry(1,72,30)
const pos=ridge.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
 pos.setY(i,y*(.9+.08*cos(8*x+2*z)+.047*sin(22*x+15*z)+.025*cos(52*z)+.018*sin(41*x-27*z))-.5)
}
ridge.computeVertexNormals()
export const hills=new T.ConeGeometry(1,1,9),green=natural(new T.MeshLambertMaterial({color:0x4d6440}),'forest'),rock=natural(new T.MeshLambertMaterial({color:0x5a6a50}),'forest'),amber=flat(0xffb43d)
export const railWhite=flat(0xdde4ef),urban=buildings
export const maroon=flat(0xcb322f),navy=flat(0x1c2e42),slate=natural(new T.MeshLambertMaterial({color:0x7d868c,side:T.DoubleSide}),'concrete'),lining=natural(new T.MeshLambertMaterial({color:0xaaa8a4,side:T.DoubleSide}),'concrete')
export const pine=natural(new T.MeshLambertMaterial({color:0x34503a}),'forest')
export const ivory=flat(0xffe3ad)
