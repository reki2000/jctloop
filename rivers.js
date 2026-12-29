import {mappedWater} from './water-map.js'
import {carriageway} from './cross-section.js'
import * as T from 'three'
import {natural} from './grain.js'
import {water} from './water.js'
import rows from './rivers.json' with {type:'json'}
const names=[['多摩川','Tama River'],['荒川','Arakawa River'],['江戸川','Edo River'],['鶴見川','Tsurumi River'],['旧江戸川','Old Edo River']]
const paint=(color,finish='steel')=>natural(new T.MeshLambertMaterial({color}),finish)
const steel=paint(0x58879a),concrete=paint(0x9b9d99,'concrete'),edge=paint(0xc6d8e1),arch=paint(0xd8e7e8),bank=paint(0x4c6231,'grass')
const light=new T.MeshBasicMaterial({color:0xffc665})
export function riverEvents(code,total,reverse,west=false){
 return (rows[code]||[]).map(([m,id,span,label,polys])=>{
  const d=west?(reverse?total-Math.round(m*34050/33900):Math.round(m*34050/33900)):reverse?total-m:m
  const [ja,en]=names[id]
  const [j,e]=label.length?label:[ja+'橋',en+' Bridge']
  return [d,j,e,'river',null,ja+'　／　'+(j.includes('トンネル')?'川底を通過':'橋を渡る'),en+' · '+(j.includes('トンネル')?'Tunnel':'Bridge'),null,null,null,{span,polys}]
 })
}
export function waterways({track,events,offset,length,at,bar,beam,reverse,widen=()=>0,fork}){
 const sites=events.filter(e=>e[3]==='river'&&e[0]>=offset-850&&e[0]<offset+length+850)
 const P=(d,x,h)=>at(d-offset,x,h)
 for(const [d,j,,,,,,,,,{span,polys}] of sites){
  if(j.includes('トンネル'))continue
  const min=d-span/2,max=d+span/2
  const level=j==='鶴見つばさ橋'?-12:Math.min(P(min,0,0).y,P(d,0,0).y,P(max,0,0).y)-10
  // Keep bridge details, but use one continuous surface through the crossing.
  const center=P(d,0,0)
  const mapped=mappedWater(center.x,center.z)
  for(const polygon of mapped?[]:polys){
   const g=new T.ShapeGeometry(new T.Shape(polygon.map(([x,z])=>new T.Vector2(x,-z))))
   const river=new T.Mesh(g,water)
   river.rotation.x=-Math.PI/2;river.position.y=level;track.add(river)
   for(let i=1;i<polygon.length;i++){
    const [x,z]=polygon[i-1],[u,v]=polygon[i]
    if(Math.hypot(u-x,v-z)>180)continue
    beam(new T.Vector3(x,level,z),new T.Vector3(u,level,v),1.6,bank)
   }
  }
  const arched=j==='五色桜大橋',stacked=j==='新荒川橋'
  for(let m=min;m<max;m+=12){
   if(m<offset-12||m>offset+length)continue
   // A ramp takes the place of the outer girder along the gore.
   const gore=fork&&m>fork.at-60&&m<fork.at+330
   for(const x of [gore?null:-5.16-widen(m-offset),arched||stacked?5.16:16.38+widen(m-offset)]){
    if(x===null)continue
    beam(P(m,x,-.8),P(m+12,x,-.8),1.45,steel)
    beam(P(m,x,1.45),P(m+12,x,1.45),.16,edge)
    bar(m,x,1.18,.19,.75,.19,edge)
    bar(m,x,1.55,.16,.15,.3,light)
   }
   if(stacked){
    // The city-bound deck is above the outbound deck. Keep the support
    // columns on the shoulders, including on the lower carriageway.
    if((m-min)%96===0){
     const low=reverse?-10.5:0
     bar(m,0,low-1.9,16.8,1.3,2,concrete)
     bar(m,0,low-10,2.5,15,3,concrete)
     for(const side of [-1,1])bar(m,side*6.7,low+4,.85,10.8,1.4,steel)
     bar(m,0,low+8.9,15,1,1.5,steel)
    }
    continue
   }
   if(j!=='鶴見つばさ橋'&&(m-min)%60===0&&(!arched||Math.abs(m-d)>145)){
    for(const x of arched?[0]:[0,carriageway.spacing]){
     bar(m,x,-2.1,10.6,1.36,3,concrete)
     bar(m,x,-10,2.6,16,2.7,concrete)
    }
   }
  }
  if(arched){
   const p=(s,x)=>P(d+s,x,(reverse?10.6:2)+34*(1-(s/140)**2))
   for(const x of [-6.1,6.1])for(let s=-140;s<140;s+=10){
    beam(p(s,x),p(s+10,x),1.54,arch)
    beam(p(s,x),P(d+s,x,.2),.19,edge)
    if(Math.abs(s)<110&&s%30===0)beam(p(s,-6.1),p(s,6.1),.78,arch)
   }
  }
 }
 return m=>sites.some(e=>Math.abs(m-e[0])<e[10].span/2+22)
}
