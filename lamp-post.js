import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {natural} from './grain.js'

// A street light as it stands on the Shuto Expressway: on top of the parapet,
// not in the road. Modelled from stills of videos 4YVUYRKzlXg (C2, Ogi-ohashi)
// and nWupeOaUTP4 (a pole being raised on a median wall): the wall thickens
// to a pedestal, the pole flares into ribs on a bolted base plate, and the
// wiring sits behind a square lid in the face of the wall beside it.
// Sizes are estimates from those pictures.
// Local frame: x away from traffic from the pole axis, y from the road.
export const postAt=.17 // from the slab edge to the pole axis
const wallTop=.86,plateTop=wallTop+.1
const steel=0xc3c9ca,zinc=0xccd2d3,grout=0xa19f97,concrete=0xb4b2aa,dark=0x4b5053
const tint=new T.Color()
let shape=null
function post(){
 if(shape)return shape
 const list=[]
 const put=(g,color,x=0,y=0,z=0)=>{
  g.translate(x,y,z);tint.set(color)
  const n=g.attributes.position.count,c=new Float32Array(n*3)
  for(let i=0;i<n;i++)c.set([tint.r,tint.g,tint.b],i*3)
  g.setAttribute('color',new T.BufferAttribute(c,3));list.push(g.index?g.toNonIndexed():g)
 }
 // Pedestal behind the parapet face, with a bevelled cap, and the grout bed.
 put(new T.BoxGeometry(.5,1.32,.92),concrete,.05,wallTop-.62)
 put(new T.CylinderGeometry(.29,.34,.05,4,1).rotateY(Math.PI/4).scale(1,1,1.45),concrete,.03,wallTop+.055)
 put(new T.BoxGeometry(.38,.02,.38),grout,0,wallTop+.072)
 put(new T.BoxGeometry(.36,.028,.36),zinc,0,plateTop-.002)
 // Tapered pole, its weld collar and the curved arm.
 put(new T.CylinderGeometry(.052,.088,7,12,1,true),steel,0,plateTop+3.5)
 put(new T.CylinderGeometry(.092,.108,.05,12,1,true),steel,0,plateTop+.03)
 const arm=new T.QuadraticBezierCurve3(new T.Vector3(0,plateTop+6.98,0),new T.Vector3(-.04,8.6,0),new T.Vector3(-1.42,8.7,0))
 put(new T.TubeGeometry(arm,9,.046,8),steel)
 put(new T.BoxGeometry(1.02,.09,.3),steel,-1.83,8.73)
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2
  // Triangular stiffener from the plate up the pole.
  const rib=new T.ExtrudeGeometry(new T.Shape([[.07,0],[.17,0],[.17,.025],[.085,.23],[.07,.23]].map(p=>new T.Vector2(...p))),{depth:.012,bevelEnabled:false})
  put(rib.translate(0,0,-.006).rotateY(a),steel,0,plateTop+.01)
  // Anchor bolt with washer, double nut and the thread left above it.
  const b=a+Math.PI/4,x=Math.cos(b)*.185,z=Math.sin(b)*.185
  put(new T.CylinderGeometry(.032,.032,.008,10),zinc,x,plateTop+.016,z)
  put(new T.CylinderGeometry(.025,.025,.042,6),zinc,x,plateTop+.041,z)
  put(new T.CylinderGeometry(.012,.012,.05,6),dark,x,plateTop+.085,z)
 }
 // Hand hole with its cover, and the lid of the pull box in the parapet.
 put(new T.BoxGeometry(.03,.3,.11),zinc,-.086,plateTop+.72)
 put(new T.BoxGeometry(.012,.05,.05),dark,-.105,plateTop+.72)
 const lean=Math.atan(.14/.635)
 const lid=(w,h,d,color,out)=>put(new T.BoxGeometry(d,h,w).translate(-out,0,0).rotateZ(-lean),color,-.375,.5,-.72)
 lid(.36,.38,.02,dark,0);lid(.33,.35,.02,zinc,.006)
 for(const y of [-.13,.13])for(const z of [-.12,.12])put(new T.BoxGeometry(.016,.022,.022).translate(-.018,y,z).rotateZ(-lean),dark,-.375,.5,-.72)
 for(const g of list)g.deleteAttribute('uv')
 return shape=mergeGeometries(list)
}
let material=null
// One draw call per road window. Each entry is a matrix in track space.
export function lampPosts(matrices){
 material??=natural(new T.MeshLambertMaterial({vertexColors:true}),'steel')
 const mesh=new T.InstancedMesh(post(),material,matrices.length)
 matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
 mesh.castShadow=true
 return mesh
}
