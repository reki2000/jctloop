import * as T from 'three'

// Shared drawing helpers and the few materials used by cars and roads.
export function flat(color,map){return new T.MeshBasicMaterial({color,map:map||null,side:T.DoubleSide})}
export function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
export function add(g,m,parent){let obj=new T.Mesh(g,m);parent.add(obj);return obj}
export function geometry(p,u){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
export const cube=new T.BoxGeometry()
export function box(group,x,y,z,w,h,d,mat){let o=add(cube,mat,group);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
export const glowTex=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.15,'#ffffffe0');g.addColorStop(.38,'#ffffff48');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
export function glow(group,x,y,z,w,h,color){let o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(x,y,z);o.scale.set(w,h,1);group.add(o);return o}
export const metal=(color)=>new T.MeshPhongMaterial({color,shininess:85,specular:0xaabbcc,side:T.DoubleSide})
export const black=metal(0x0c1020),red=flat(0xff1425),white=flat(0xfff7dc)
