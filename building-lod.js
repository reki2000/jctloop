import {frontageMesh,frontageSite} from './frontage-model.js'
import * as T from 'three'
import {blocks} from './blocks.js'

// The same footprint gets the same specification in both driving directions.
export function specification(ring,height){
 const [x,z]=ring[0],seed=Math.abs(Math.sin(x*6.81+z*.76))*.9999
 const variant=n=>(seed*n)%1
 const storeys=Math.max(1,Math.round((height-4)/3.4))
 return {seed,shop:variant(13),rear:variant(17),roof:variant(23),upper:variant(29),
  change:storeys>=5?2+Math.floor(variant(31)*(storeys-3)):0,storeys}
}

// Cache batches rather than individual meshes. Only detached entries are
// evictable. Materials and textures are shared across the whole city.
export function buildingCache(limit=192,budget=48*1024*1024){
 const items=new Map()
 let bytes=0
 return {
  get size(){return items.size},
  get bytes(){return bytes},
  take(key,make){
   let item=items.get(key)
   if(item)items.delete(key)
   else{
    const group=make()
    let size=0
    for(const {geometry:g} of group.children){
     size+=g.index.array.byteLength
     for(const a of Object.values(g.attributes))size+=a.array.byteLength
    }
    item={group,size}
    bytes+=size
   }
   items.set(key,item)
   return item.group
  },
  trim(){
   for(const [key,{group,size}] of items){
    if(items.size<=limit&&bytes<=budget)break
    if(group.parent)continue
    for(const mesh of group.children)mesh.geometry.dispose()
    items.delete(key)
    bytes-=size
   }
  }
 }
}
const cache=buildingCache()

export function buildingLayer(parent,materials,pool=cache){
 const tiles=new Map()
 function add(id,ring,base,height,front){
  const [x,z]=ring[0],i=Math.floor(x/100),j=Math.floor(z/100),key=i+','+j
  if(!tiles.has(key))tiles.set(key,{x:i*100+50,z:j*100+50,sites:[],ids:[]})
  const tile=tiles.get(key)
  tile.ids.push(id)
  tile.sites.push([ring,base,height,front,specification(ring,height)])
 }
 function build(tile,lod){
  const batch=blocks(lod),group=new T.Group()
  for(const [i,params] of tile.sites.entries()){
   const site=frontageSite(tile.ids[i])
   if(site)group.add(frontageMesh(site,lod,...params))
   else batch.add(...params)
  }
  for(const [g,open] of batch.build()){
   const mesh=new T.Mesh(g,materials[+open])
   mesh.castShadow=lod===0&&!open
   group.add(mesh)
  }
  return group
 }
 function release(tile){
  if(tile.group)parent.remove(tile.group)
  tile.group=null
  tile.level=null
 }
 function update(eye){
  const pending=[]
  for(const tile of tiles.values()){
   const d=Math.hypot(eye.x-tile.x,eye.z-tile.z)
   if(d>820){if(tile.group)release(tile);continue}
   const level=d<(tile.level===0?175:160)?0:d<(tile.level===1?395:375)?1:2
   if(tile.level!==level)pending.push({tile,d,level})
  }
  // Nearest first, keeping the previous level until a replacement is ready.
  pending.sort((a,b)=>a.d-b.d)
  const start=performance.now()
  for(const {tile,level,d} of pending){
   if(d>120&&performance.now()-start>4)break
   tile.key??=tile.ids.join(';')
   const group=pool.take(level+':'+tile.key,()=>build(tile,level))
   release(tile)
   parent.add(group)
   tile.level=level
   tile.group=group
  }
  pool.trim()
 }
 function detach(){
  for(const tile of tiles.values())release(tile)
  pool.trim()
 }
 return {add,update,detach}
}
