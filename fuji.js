import * as T from 'three'
import {add} from './kit.js'
const {sin,cos,PI}=Math
const volcano=new T.MeshLambertMaterial({fog:false,vertexColors:true,flatShading:true,side:T.DoubleSide})

export function fuji(track,center){
 const vertices=[],colors=[],rings=[]
 for(let k=0;k<=24;k++){
   let t=k/24,r=15+282*(1-t)**1.55
   const ring=[]
   for(let j=0;j<=96;j++){
     let a=2*PI*j/96,ridge=sin(16*a+.7*t)+.48*cos(33*a)+.35*sin(47*a),radius=r*(1+.045*ridge)
     let h=202*t+3*ridge
     let color=new T.Color(0x354062).lerp(new T.Color(0x787890),t)
     if(t>.72+.052*ridge+.042*sin(7*a))color.set(0xe4ecff)
     color.multiplyScalar(.82+.115*ridge)
     ring.push([[radius*cos(a),h,radius*sin(a)],color.toArray()])
   }
   rings.push(ring)
 }
 for(let k=1;k<rings.length;k++)for(let j=0;j<96;j++){
   let a=rings[k-1],b=rings[k]
   for(let [v,c] of [a[j],b[j],a[j+1],a[j+1],b[j],b[j+1]]){vertices.push(...v);colors.push(...c)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 add(g,volcano,track).position.copy(center)
}
