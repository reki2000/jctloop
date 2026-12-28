import {entryEnvelope} from './portal-entries.js'
import * as T from 'three'
import {natural} from './grain.js'
const mat=color=>new T.MeshLambertMaterial({color,flatShading:true})
export const bark=mat(0x473d36)
const slope=natural(mat(0x4c6231),'grass'),stone=natural(mat(0x8a8d88),'concrete'),joint=mat(0x495557)
export const palette=[0x33502f,0x3b5832,0x456236,0x50683a,0x2f4a2e,0x596b3e]
export const leaves=natural(new T.MeshLambertMaterial(),'leaf')
function crownShape(detail,size){
 const g=new T.IcosahedronGeometry(1,detail),pos=g.attributes.position,round=pos.clone()
 for(let i=0;i<pos.count;i++){
  const u=new T.Vector3().fromBufferAttribute(pos,i)
  u.multiplyScalar(size+.12*Math.sin(u.x*16+u.y*23+u.z*11))
  pos.setXYZ(i,u.x,u.y,u.z)
 }
 // Rounded shading; the leaf finish supplies the small shapes.
 g.setAttribute('normal',round)
 return g
}
// The distant crown is slightly larger to keep the same silhouette.
export const crown=crownShape(2,.98)
crown.userData.far=[crownShape(1,1.02),crownShape(0,1.08)]
// Depth of the cut varies continuously between the moat and the portals.
export function cutDepth(m){
 const t=Math.min(1,Math.max(0,(m-2325)/410),Math.max(0,(4480-m)/355))
 return t*t*(3-2*t)
}
export function* park({fork,offset,length,total,reverse,model,bar,beam,at,random,splitActive,ramps=[]}){
 const D=m=>reverse?total-m:m
 const P=(d,x,h)=>at(d-offset,x,h)
 function tree(d,x,base,height,seed){
  const spread=height*(.29+random(seed)*.18)
  if(onLeg(d,x,7+spread))return
  const top=P(d,x,base+height*.68)
  beam(P(d,x,base-.8),top,.28+height*.023,bark)
  for(let i=0;i<5;i++){
   const a=i*1.57+seed,r=i===4?0:spread*.66
   const leaf=model(crown,leaves)
   leaf.userData.tint=palette[Math.floor(random(seed+i)*5.99)]
   leaf.position.copy(top)
   leaf.position.x+=Math.sin(a)*r
   leaf.position.z+=Math.cos(a)*r
   leaf.position.y+=i===4?spread*.67:spread*(random(seed-i)-.64)
   leaf.rotation.y=a
   const w=spread*(.7+random(i+seed*.31)*.34)
   leaf.scale.set(w,w*.93,w*.92)
  }
 }
 // The leg of a junction passes through the bank on its way out.
 const leg=[]
 for(let i=0;i<Math.min(12,(fork?.path.length??0)-1);i++)for(const t of [0,.25,.5,.75]){
  const [a,b]=[fork.path[i],fork.path[i+1]];leg.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
 }
 const onLeg=(d,x,r)=>{const p=P(d,x,0);return leg.some(([u,v])=>Math.hypot(p.x-u,p.z-v)<r)}
 const entries=ramps.filter(r=>r.portal)
 for(let m=2330;m<4480;m+=5){
  if((m-2330)%80===0)yield
  const d=D(m)
  if(d<offset-90||d>offset+length+90)continue
  const k=cutDepth(m),roof=(m>2775&&m<2950)||(m>3400&&m<4125)
  if(roof){
   bar(d,5.6,11.6,55,1.8,6,slope)
   for(let i=-1;i<3;i++)if(random(m+i)>.29)tree(d,5.6+i*8,12,7+random(m+i+1)*9,m+i)
  }
  for(const s of [-1,1]){
   if(splitActive&&reverse&&s<0&&m<2420)continue
   const seed=m+s*8
   const h=2.4+6.3*k+random(seed)*.65
   const edge=s<0?-8:19.25
   const ramp=s<0&&((!reverse&&m>2550&&m<2760)||(reverse&&m>2880&&m<3200))
   const lining=s<0?entryEnvelope(entries,d-offset):null
   const bank=edge+s*((1-k)*12+(ramp?7:0))
   const x=lining?Math.min(bank,lining.outer-2):bank
   const open=e=>onLeg(e,x,9)||onLeg(e,x+s*6,11)
   if(open(d))continue
   // A wing wall closes the cut end of the bank.
   for(const e of [-1,1])if(open(d+e*5))bar(d+e*3.2,x+s*6.4,h/2,14,h+8.6,.9,stone)
   bar(d,x,h/2-2,1.2,h+4,5.72,stone)
   for(let y=1;y<h;y+=1.6)bar(d,x-s*.62,y,.09,.068,5.58,joint)
   bar(d,x,h,1.65,.32,5.82,joint)
   bar(d,x+s*6,h+.28,13,4.6,6.6,slope).rotateZ(s*.28)
   for(let i=0;i<2;i++){
    const height=7+random(seed+i*3)*9
    tree(d+i*2,x+s*(2+i*8+random(seed)*2),h+i*1.5,height,seed+i)
   }
   const bush=model(crown,leaves)
   bush.userData.tint=palette[Math.floor(random(seed+.3)*5)]
   bush.position.copy(P(d,x,h+.3))
   bush.scale.set(2,1.2+random(seed),3.7)
  }
 }
}
