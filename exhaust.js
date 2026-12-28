import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Tailpipes modelled from photos of R35 GT-R titanium silencers and of a
// finisher on a compact SUV (stills from videos LYbxDrBsEls, WvXg2rury4k,
// wd78S0mc4YE and nPiRGjYd0-A): a rolled lip, a slash cut that reaches
// further back at the top, heat bands behind the lip and a sooty bore that
// steps down to the narrower pipe. No photo is used as a texture.
const metal=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,metalness:.62,roughness:.3,clearcoat:.35,clearcoatRoughness:.3})
// Colour along the outside, by distance in front of the lip in metres.
const burnt=[[0,0xb9c4d4],[.007,0x7fa3d8],[.018,0x3f63b8],[.03,0x69549c],[.042,0xa27c68],[.058,0xb5a37c],[.08,0x9da0a4]]
const polished=[[0,0xf2f6fa],[.03,0xd4dae1],[.08,0xb4bac2]]
const tint=new T.Color(),next=new T.Color()
function ramp(stops,s){
 for(let i=1;i<stops.length;i++)if(s<=stops[i][0]){
  const [a,p]=stops[i-1],[b,q]=stops[i]
  return tint.set(p).lerp(next.set(q),(s-a)/(b-a))
 }
 return tint.set(stops.at(-1)[1])
}
// One tip whose lip is centred on z, seen from behind (+z).
function tip({x,y,z,r,depth=.09,slash=.22,heat=true}){
 const around=40,rows=[],wall=r*.06
 const outside=heat?burnt:polished
 // [radius, distance in front of the lip, colour]
 for(let i=10;i>=0;i--){const s=depth*(i/10)**1.4;rows.push([r-.004*(s/depth),s+wall,ramp(outside,s).getHex()])}
 for(let i=1;i<6;i++){const a=Math.PI*i/6;rows.push([r-wall+wall*Math.cos(a),wall-wall*Math.sin(a),heat?0xc3d2ea:0xffffff])}
 // The inside darkens quickly with soot, then steps to the inner pipe.
 for(const [q,s,c] of [[r-2*wall,wall,heat?0x5b6478:0x9aa1a8],[r-2.1*wall,.018,0x33363d],[r-2.2*wall,.04,0x17181b],[r*.8,depth*.66,0x0c0c0e],[r*.7,depth*.68,0x2a2b2e],[r*.67,depth*.7,0x141416],[r*.66,depth,0x030303],[0,depth,0x010101]])rows.push([q,s,c])
 const position=[],color=[],index=[]
 rows.forEach(([q,s,c],i)=>{
  tint.set(c)
  for(let j=0;j<=around;j++){
   const a=j/around*Math.PI*2,h=Math.sin(a)*q
   // Only the open end is cut; the root stays square to the bumper.
   const cut=slash*h*Math.max(0,1-s/depth)
   position.push(x+Math.cos(a)*q,y+h,z-s+cut);color.push(tint.r,tint.g,tint.b)
   if(i&&j){const k=i*(around+1)+j,b=k-around-1;index.push(b-1,b,k,b-1,k,k-1)}
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
function painted(g,hex){
 tint.set(hex);const n=g.attributes.position.count,c=new Float32Array(n*3)
 for(let i=0;i<n;i++)c.set([tint.r,tint.g,tint.b],i*3)
 g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv')
 return g
}
// The opening in the bumper: a dark recess inside a satin surround.
function surround({x,y,z,w,h}){
 const s=new T.Shape(),r=h
 s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,0,r,-Math.PI/2,Math.PI/2,false);s.lineTo(-w+r,h);s.absarc(-w+r,0,r,Math.PI/2,Math.PI*1.5,false)
 const line=s.getSpacedPoints(48).slice(0,-1).map(p=>new T.Vector3(p.x,p.y,0))
 return [painted(new T.ShapeGeometry(s,10).translate(x,y,z),0x020203),
  painted(new T.TubeGeometry(new T.CatmullRomCurve3(line,true),64,.011,6,true).translate(x,y,z+.004),0x3a3f48)]
}
export function exhaust(tips,openings=[]){
 const mesh=new T.Mesh(mergeGeometries([...tips.map(tip),...openings.flatMap(surround)]),metal)
 mesh.name='exhaust'
 return mesh
}
