import * as T from 'three'
const {sin,cos,PI}=Math,V=T.Vector3
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,1800),renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),soft=dbg&&/SwiftShader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt((soft?450000:2200000)/(innerWidth*innerHeight))))}
window.addEventListener('resize',resize);resize()
scene.fog=new T.FogExp2(0xffbea2,.002)
const light=new T.HemisphereLight(0xddecff,0x767596,1.6),sun=new T.DirectionalLight(0xffc195,2)
sun.position.set(-100,70,45);scene.add(light,sun)
function add(g,m,parent=scene){let obj=new T.Mesh(g,m);parent.add(obj);return obj}
function flat(color,map){return new T.MeshBasicMaterial({color,map:map||null,side:T.DoubleSide})}
function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let sky=add(new T.SphereGeometry(1400,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{day:{value:0},wet:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float day,wet;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec2 p=d.xz/(abs(d.y)+.05)*vec2(1.,3.);float n=noise(p)*.52+noise(p*2.)*.27+noise(p*5.)*.14+noise(p*12.)*.07;
float dusk=1.-abs(day*2.-1.);
vec3 a=mix(vec3(.13,.19,.34),vec3(.71,.88,1.),day);
a=mix(a,vec3(1.,.64,.43),dusk);
vec3 b=mix(vec3(.012,.026,.106),vec3(.13,.52,.94),day);
vec3 col=mix(a,b,1.-exp(-h*5.));
col=mix(col,mix(vec3(.36,.32,.51),vec3(1.,.87,.79),day),smoothstep(.46,.8,n)*(.45+day*.3)*smoothstep(0.,.06,h));
col+=vec3(1.,.52,.21)*pow(max(dot(d,normalize(vec3(-.48,.13,.89))),0.),20.)*dusk;
gl_FragColor=vec4(mix(col,vec3(.21,.27,.36)*(day+.47+n),wet*.84),1.);}`}))
const windows=tex(512,512,(c,w,h)=>{
 c.fillStyle='#243148';c.fillRect(0,0,w,h)
 for(let j=0;j<16;j++){c.fillStyle='#111c30';c.fillRect(0,j*32,w,4)
 for(let i=0;i<24;i++){let x=i*21.34,y=j*32+6
 c.fillStyle=Math.random()<.28?['#ffdf9c','#ffbd72','#caedff','#fff2d4'][i%4]:['#4c6480','#213650','#304864'][i%3];c.fillRect(x+2,y,18,19);c.fillStyle='#22334477';c.fillRect(x+2,y,18,Math.random()*14)}}})
const buildings=new T.MeshBasicMaterial({map:windows,vertexColors:true,side:T.DoubleSide})
let cityGroups=[]
export function city(data){
 let chunks={}
 for(let [height,...coords] of data){
 let key=Math.floor(coords[0]/260)+','+Math.floor(coords[1]/260)
 let {p,u,c}=chunks[key]??={p:[],u:[],c:[]}
 let base=-15,top=height+base,fac=.4+Math.random()*.58
 let verts=[]
 for(let i=0;i<coords.length;i+=2)verts.push([coords[i],top,coords[i+1]])
 for(let [i,a] of verts.entries()){
 let b=verts[(i+1)%verts.length],dx=a[0]-b[0],dz=a[2]-b[2],len=Math.hypot(dx,dz)||1,s=fac*(.55+.38*dz/len)
 p.push(...a,...b,b[0],base,b[2],...a,b[0],base,b[2],a[0],base,a[2])
 let w=len/44,h=height/53
 u.push(0,h,w,h,w,0,0,h,w,0,0,0)
 for(let j of [1,1,.24,1,.24,.24])c.push(s*j,s*j,s*j)
 if(i>0&&i<verts.length-1){p.push(...verts[0],...a,...b);for(let j=0;j<3;j++){c.push(.25,.25,.29);u.push(0,0)}}}
 }
 for(let {p,u,c} of Object.values(chunks)){let g=geometry(p,u);g.setAttribute('color',new T.Float32BufferAttribute(c,3));cityGroups.push(add(g,buildings))}
}
function geometry(p,u){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
const asphalt=tex(1024,1024,(c,w,h)=>{
 let im=c.createImageData(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let k=(j*w+i)*4,f=64+Math.random()*39+4*sin(i*.31)+3*sin(i*.67)-17*Math.pow(cos(i/1024*PI*5),8)-35*Math.pow(Math.abs(i/512-1),8)
 im.data.set([f-8,f-3,f+6,255],k)}c.putImageData(im,0,0)
 c.fillStyle='#141927';c.fillRect(0,0,w,4);c.fillStyle='#fff3';c.fillRect(0,4,w,3)
})
const wall=tex(128,512,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,0)
 for(let [x,col] of [[0,'#272b34'],[.22,'#515865'],[.9,'#969eae'],[1,'#cad3df']])g.addColorStop(x,col)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let n=0;n<16000;n++){c.fillStyle=Math.random()<.5?'#0001':'#fff1';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
 c.fillStyle='#111728';c.fillRect(0,0,w,3)
 for(let y of [40,470])for(let x of [30,100])c.fillRect(x,y,3,4)
})
const roadMat=new T.MeshPhongMaterial({map:asphalt,side:T.DoubleSide,specular:0x474555,shininess:12})
const ground=add(new T.PlaneGeometry(17000,17000),flat(0x223447));ground.rotation.x=-PI/2;ground.position.y=-14
const cube=new T.BoxGeometry()
function box(group,x,y,z,w,h,d,mat){let o=add(cube,mat,group);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
const glowTex=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.15,'#ffffffe0');g.addColorStop(.38,'#ffffff48');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(group,x,y,z,w,h,color){let o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(x,y,z);o.scale.set(w,h,1);group.add(o);return o}
const metal=(color)=>new T.MeshPhongMaterial({color,shininess:85,specular:0xaabbcc,side:T.DoubleSide})
const black=metal(0x0c1020),red=flat(0xff1425),white=flat(0xfff7dc)
function car(){
 let group=new T.Group();scene.add(group)
 let body=metal(0xc5d4ed),glass=metal(0x101c31)
 function shell(rows,mat){
 let pts=[]
 for(let i=1;i<rows.length;i++){
 let ring=([z,w,b,t])=>[[-w*.78,t,z],[w*.78,t,z],[w*.972,t-.055,z],[w,b+.085,z],[w*.91,b,z],[-w*.91,b,z],[-w,b+.085,z],[-w*.972,t-.055,z]]
 let a=ring(rows[i-1]),b=ring(rows[i])
 for(let j=0;j<8;j++){let k=(j+1)%8;pts.push(...a[j],...a[k],...b[k],...a[j],...b[k],...b[j])}
 if(i==rows.length-1||i==1){let r=i==1?a:b;for(let j=1;j<7;j++)pts.push(...r[0],...r[j],...r[j+1])}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();add(g,mat,group)}
 shell([[-2.28,.87,.17,.56],[-1.54,1,.14,.8],[-.75,.96,.13,.81],[.62,.98,.13,.8],[1.45,1.06,.16,.95],[2.08,1.01,.2,.93],[2.25,.91,.26,.88]],body)
 shell([[-1.12,.88,.65,.8],[-.34,.73,.75,1.28],[.49,.74,.75,1.3],[1.59,.89,.76,.93]],glass)
 shell([[-.38,.72,1.21,1.295],[.18,.76,1.24,1.34],[.55,.72,1.21,1.31]],body)
 box(group,0,.7,2.253,1.9,.254,.06,black)
 box(group,0,.268,2.22,1.86,.24,.14,black)
 box(group,0,.143,2.25,2,.045,.24,black)
 box(group,0,.812,2.29,1.7,.022,.02,red)
 box(group,0,.99,2.095,2.08,.055,.24,black)
 let badge=tex(512,128,c=>{c.fillStyle='#111623';c.fillRect(0,0,512,128);c.fillStyle='white';c.font='italic 900 76px Arial';c.textAlign='center';c.fillText('V E L A',256,92)})
 let plate=add(new T.PlaneGeometry(.46,.12),flat(0xffffff,badge),group);plate.position.set(0,.475,2.26)
 for(let side of [-1,1]){
 box(group,side*.69,.94,2.08,.045,.14,.16,black)
 box(group,side*1.02,.98,-.38,.22,.09,.15,black)
 box(group,side*.81,1.075,1.03,.09,.08,1.22,body).rotation.x=.34
 for(let j=0;j<2;j++){
 let x=side*(.55+j*.228)
 let ring=add(new T.TorusGeometry(.085,.021,10,36),red,group);ring.position.set(x,.69,2.3)
 let led=add(new T.TorusGeometry(.084,.007,8,36),flat(0xffb896),group);led.position.set(x,.69,2.32)
 let pipe=add(new T.TorusGeometry(.071,.015,8,24),metal(0x909aab),group);pipe.position.set(x,.266,2.32)
 }
 glow(group,side*.68,.7,2.34,.94,.49,0xff1510)
 for(let z of [-1.46,1.46]){let wheel=add(new T.CylinderGeometry(.36,.36,.31,24),flat(0x080a10),group);wheel.rotation.z=PI/2;wheel.position.set(.887*side,.36,z)}
 for(let j=0;j<3;j++)box(group,side*(.13+.13*j),.235,2.345,.025,.17,.105,black)
 }
 let shadow=add(new T.PlaneGeometry(4,7),new T.MeshBasicMaterial({color:0x000007,map:glowTex,transparent:true,opacity:1,depthWrite:false}),group);shadow.rotation.x=-PI/2;shadow.position.y=.035
 box(group,0,.052,0,1.88,.02,4.4,flat(0x080b15))
 return group
}
const player=car()
const up=new V(0,1,0)
const tower=new T.Group()
scene.add(tower)
tower.position.set(952,-14,1375)
const vermillion=flat(0xff5b1a),ivory=flat(0xffe3ad)
function truss(a,b,r,m){
 let bar=box(tower,0,0,0,r,r,a.distanceTo(b),m)
 bar.position.lerpVectors(a,b,.5);bar.lookAt(b)
}
for(let k=0;k<4;k++){
 let pos=(h,x)=>new V(x,h,2+42*Math.pow(1-h/270,3)).applyAxisAngle(up,k*PI/2)
 for(let h=0;h<246;h+=6){
 let a=2+42*Math.pow(1-h/270,3),b=2+42*Math.pow(1-(h+6)/270,3),m=h>150&&h<190?ivory:vermillion
 truss(pos(h,-a),pos(h+6,-b),1.22,m);truss(pos(h,-a),pos(h,a),.64,m)
 truss(pos(h,-a),pos(h+6,b),.47,m);truss(pos(h,a),pos(h+6,-b),.47,m)
 }}
for(let h=246;h<333;h+=6)box(tower,0,h,0,2,6,2,h%24<12?ivory:vermillion)
for(let h of [145,246]){let w=h===145?30:13;box(tower,0,h,0,w,9,w,ivory);box(tower,0,h,0,w+.3,5,w+.3,black)}
for(const mat of [vermillion,ivory,black]){const bars=tower.children.filter(o=>o.material===mat),mesh=new T.InstancedMesh(cube,mat,bars.length);bars.forEach((b,i)=>{b.updateMatrix();mesh.setMatrixAt(i,b.matrix);tower.remove(b)});tower.add(mesh)}
glow(tower,0,333,0,13,13,0xff4422)

let track,curve,L,lamps=[],long=false
export function at(d,x=0,y=0){
 let t=T.MathUtils.clamp(d/L,0,1),p=long?curve.getPoint(t):curve.getPointAt(t),dir=long?curve.getTangent(t):curve.getTangentAt(t)
 p.addScaledVector(dir,d<0?d:d>L?d-L:0);p.addScaledVector(dir.clone().cross(up).normalize(),x);p.y+=y
 return p
}
function align(obj,d,x=0,y=0){obj.position.copy(at(d,x,y));obj.lookAt(at(d-2,x,y))}
export function route(path,events,origin=0,west=false,spacing=75){
 long=west
 if(track){scene.remove(track);track.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSprite)o.material.dispose();if(o.geometry&&o.geometry!==cube&&!o.isSprite)o.geometry.dispose();if(o.material?.map?.userData.sign){o.material.map.dispose();o.material.dispose()}})}
 track=new T.Group();scene.add(track);lamps=[]
 curve=new T.CatmullRomCurve3(path.map(([x,z,h],i)=>new V(x,h==null?2.7*sin((i+origin/75)*.56):h*.28,z)));curve.arcLengthDivisions=3000;L=west?(path.length-1)*spacing:curve.getLength()
 let parts=[]
 function strip(x,y,X,Y,mat,period=1,dashed=false){
 let p=[],u=[]
 for(let d=-48;d<L+64;d+=4){
 if(dashed&&d%12)continue
 let a=at(d,x,y),b=at(d,X,Y),c=at(d+4,X,Y),e=at(d+4,x,y)
 for(let v of [a,b,c,a,c,e])p.push(v.x,v.y,v.z)
 let k=d/period,l=(d+4)/period;u.push(0,k,1,k,1,l,0,k,1,l,0,l)}
 let g=geometry(p,u);g.computeVertexNormals();add(g,mat,track)}
 strip(-5,0,5,0,roadMat,18)
 strip(-.085,.022,.085,.022,white,1,true)
 const concrete=new T.MeshBasicMaterial({map:wall,side:T.DoubleSide}),rail=flat(0x98a7b9)
 for(let s of [-1,1]){
 strip(s*4,.02,s*4.16,.02,white)
 strip(s*4.73,0,s*4.94,.86,concrete,6)
 strip(s*4.94,.86,s*5.25,.86,rail)
 for(let y of [1,1.24])strip(s*4.95,y,s*4.95,y+.08,rail)
 strip(s*4.79,.23,s*4.82,.33,flat(0x3c485c))
 }
 let o=new T.Object3D()
 function block(d,x,y,w,h,z,color,angle=0){align(o,d,x,y);o.scale.set(w,h,z);o.rotateZ(angle);o.updateMatrix();parts.push([o.matrix.clone(),color])}
 for(let d=-40;d<L+60;d+=4)for(let s of [-1,1]){
 block(d,s*5,1.05,.11,.55,.14,0x48505d)
 if(d%12===0)block(d,s*4.83,.7,.12,.115,.27,0xffb229)
 if((d+(s===1?20:0))%40===0){
 block(d,s*5,4,.115,8,.115,0x404b60)
 block(d,s*4.35,8.32,1.54,.095,.13,0x566178,-s*.45)
 block(d,s*3.34,8.64,1,.09,.33,0xfff2bf)
 let lamp=glow(track,0,0,0,3.3,2.5,0xffc175);lamp.position.copy(at(d,s*3.34,8.58));lamps.push(lamp)
 }}
 for(let [d,jp,en,num] of events){
 let pos=Math.max(34,d-65)
 for(let s of [-1,1])block(pos,s*5.2,4,.18,8,.24,0x94a1b5)
 for(let h of [6.1,7.6])block(pos,0,h,10.7,.15,.32,0x8497ae)
 let t=tex(1024,256,c=>{c.fillStyle='#007451';c.fillRect(0,0,1024,256);c.strokeStyle=c.fillStyle='white';c.lineWidth=6;c.strokeRect(7,7,1010,242);c.font='bold 134px sans-serif';c.fillText('↑',35,169);c.font='bold 75px sans-serif';c.fillText(jp,196,121,570);c.font='bold 42px Arial';c.fillText(en,199,192,570);c.beginPath();c.arc(887,128,84,0,2*PI);c.stroke();c.font='bold 69px Arial';c.textAlign='center';c.fillText(num,887,151)})
 t.userData.sign=true;let sign=add(new T.PlaneGeometry(8.6,2.15),flat(0xffffff,t),track);align(sign,pos-.3,0,6.84)
 }
 let mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),parts.length);parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});track.add(mesh)
 return L
}
const rain=new T.BufferGeometry(),drops=new Float32Array(1000*6)
for(let i=0;i<drops.length;i+=6){let x=Math.random()*40-20,y=Math.random()*25,z=Math.random()*40-20;drops.set([x,y,z,x+.04,y-.55,z],i)}
rain.setAttribute('position',new T.BufferAttribute(drops,3))
const lines=new T.LineSegments(rain,new T.LineBasicMaterial({transparent:true,color:0xc3daff}));scene.add(lines)
const rivals=Array.from({length:9},(_,i)=>{
 let group=new T.Group();scene.add(group)
 let paint=metal([0xa42330,0x424768,0xe7e9ed,0x22869d][i%4])
 box(group,0,.54,0,1.79,.67,4.2,paint);box(group,0,1.08,.12,1.52,.52,2.63,black);box(group,0,1.36,.11,1.55,.07,2.63,paint)
 box(group,0,.22,0,1.68,.37,3.6,flat(0x11141a))
 for(let s of [-1,1]){box(group,s*.66,.7,2.12,.4,.11,.07,red);glow(group,s*.66,.7,2.17,.95,.48,0xff3520)}
 return group})
export function draw(d,x,v,steer,day,wet,traffic,hood){
 align(player,d,x,.04);player.rotateY(-steer*.094);player.visible=!hood
 const back=hood?.3:cam.aspect<.85?10:7.55
 cam.position.copy(at(d-back,x*.87,hood?1.34:2.45))
 cam.lookAt(at(d+13,x*.88,hood?1.15:-.11))
 cam.fov=(cam.aspect<.9?68:54)+Math.min(v,95)*.14;cam.updateProjectionMatrix()
 sky.position.copy(cam.position);sky.material.uniforms.day.value=day;sky.material.uniforms.wet.value=wet
 scene.fog.density=.00165+wet*.0023;scene.fog.color.set(0x293454).lerp(new T.Color(0xc9e7fc),day).lerp(new T.Color(0xffb487),Math.sin(day*PI)*.7).lerp(new T.Color(0x657288),wet*.72)
 light.intensity=1.05+day*1.7;sun.intensity=.45+day*2.1-wet*.42
 buildings.color.setScalar(.49+day*.56)
 roadMat.specular.setScalar(.08+wet*.75)
 for(let l of lamps){l.visible=l.position.distanceToSquared(cam.position)<50000;l.material.opacity=1-day*.88}
 lines.visible=wet>.01;lines.material.opacity=.39*wet;lines.position.copy(cam.position);lines.position.y-=7
 for(let i=1;i<drops.length;i+=6){drops[i]=(drops[i]+24.5)%25;drops[i+3]=drops[i]-.55}rain.attributes.position.needsUpdate=true
 rivals.forEach((r,i)=>{let t=traffic[i];r.visible=t.d>d-9&&t.d<d+450&&t.d<L+45;if(r.visible)align(r,t.d,t.x)})
 tower.visible=!long&&tower.position.distanceToSquared(cam.position)<1600000;
 if(!long)for(let g of cityGroups){if(!g.geometry.boundingSphere)g.geometry.computeBoundingSphere();g.visible=g.geometry.boundingSphere.center.distanceToSquared(cam.position)<630000}
 renderer.render(scene,cam)
}
const ridge=new T.SphereGeometry(1,26,14)
const pos=ridge.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
 pos.setY(i,y*(.9+.08*cos(8*x+2*z)+.047*sin(22*x+15*z)+.025*cos(52*z))-.5)
}
ridge.computeVertexNormals()
const hills=new T.ConeGeometry(1,1,9),green=new T.MeshLambertMaterial({color:0x38624c,flatShading:true}),rock=new T.MeshLambertMaterial({color:0x496771,flatShading:true}),snow=flat(0xfff7ef),cement=flat(0x303948),amber=flat(0xffb43d)
export function landscape(offset,west,bridge,events,net,towers){
 long=west
 for(let g of cityGroups)g.visible=!west
 const local=d=>d-offset, nearby=(d,r=1300)=>d>offset-r&&d<offset+L+r
 const groups=new Map()
 // Batch repeated scenery by material to keep long stretches cheap.
 function model(geometry,material){
   const m=new T.Object3D()
   if(!groups.has(material))groups.set(material,{geometry,items:[]})
   groups.get(material).items.push(m)
   return m
 }
 function mountain(d,x,height,r,mat){
   let m=model(mat===pine?hills:ridge,mat);m.position.copy(at(local(d),x,height/2-20));m.scale.set(r,height,r);return m
 }
 function beam(a,b,width,mat){
   let m=model(cube,mat);m.scale.set(width,width,a.distanceTo(b));m.position.lerpVectors(a,b,.5);m.lookAt(b)
 }
 function bar(d,x,y,w,h,z,mat){let m=model(cube,mat);m.scale.set(w,h,z);align(m,local(d),x,y);return m}
 function panel(d,x,y,w,h,draw){
   const t=tex(1024,256,draw);t.userData.sign=true
   const m=add(new T.PlaneGeometry(w,h),flat(0xffffff,t),track)
   m.material.alphaTest=.3
   align(m,local(d),x,y)
 }
 const random=n=>.5+.5*sin(n*47.682+sin(n*1.31)*509)
 if(net){
   const grid=new Map()
   const key=(x,z)=>Math.floor(x/100)+','+Math.floor(z/100)
   for(let d=0;d<=L;d+=10){
    const p=at(d)
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const k=key(p.x+i*100,p.z+j*100)
     if(!grid.has(k))grid.set(k,[])
     grid.get(k).push(p)
    }
   }
   let count=0
   for(let [x,z,w,l,h] of towers){
    if(!grid.has(key(x,z))||grid.get(key(x,z)).some(p=>Math.abs(p.x-x)<w/2+14&&Math.abs(p.z-z)<l/2+14))continue
    const b=model(cube,urban);b.position.set(x,h/2-14,z);b.scale.set(w,h,l);count++
   }
   if(count<60)for(let d=0;d<L;d+=65)for(let side of [-1,1]){
    const p=at(d,side*(42+random(d)*39))
    if(grid.get(key(p.x,p.z))?.some(v=>v.distanceTo(p)<31))continue
    if(net.code==='CA'||net.code==='B')continue
    if(net.group&&p.y>12){mountain(offset+d,side*100,55+random(d)*35,65,green);continue}
    const b=model(cube,urban),h=22+random(d+side)*45;b.position.set(p.x,p.y+h/2-15,p.z);b.scale.set(23,h,24)
   }
 }
 if(west&&!net){
   // Keep terrain clear of the carriageway even on winding mountain roads.
   let center=[]
   for(let d=0;d<L+30;d+=30)center.push(at(d))
   function clear(p,r){return center.every(c=>(p.x-c.x)**2+(p.z-c.z)**2>(r+12)**2)}
   for(let d=Math.ceil(offset/95)*95;d<offset+L;d+=95){
     let city=d<30000||Math.abs(d-345000)<33000||Math.abs(d-512000)<33000||d>1144000
     let sea=Math.abs(d-1059500)<920||Math.abs(d-251000)<650
     if(sea)continue
     for(let s of [-1,1]){
       if(city){
         for(let k=0;k<3;k++){
           let h=22+random(d+k*s)*72,x=s*(45+random(d*s+k)*95)
           if(clear(at(local(d+k*28),x),20))bar(d+k*28,x,h/2-15,25,h,25,urban).rotation.y=0
         }
       }else if(!(d>82000&&d<88000&&s>0||d>130000&&d<146000&&s<0)){
         for(let [x,h,r,mat] of [[360,135+95*sin(d*.032),245,rock],[129,55+30*sin(d*.022),90,green]]){
           if(clear(at(local(d),s*x),r))mountain(d,s*x,h,r,mat)
         }
         for(let j=0;j<10;j++){
             let z=d+9*j,x=s*(24+random(d+j)*16),h=21+random(d-j)*10
             mountain(z,x,h,6,pine);mountain(z,x,h-4,10,pine)
           }
       }
     }
   }
   if(nearby(84000)){fuji(at(local(84000),340,-14));for(let d=82900;d<85000;d+=85)if(nearby(d,300))mountain(d,150,34+sin(d)*6,99,green)}
   // A ship passing the Yui coast, plus fishing boats at Lake Hamana.
   for(let [d,x] of [[135970,-142],[136410,-235],[250930,120],[251140,-105],[1059700,170]]){
     if(!nearby(d))continue
     bar(d,x,-11,26,7,91,maroon);bar(d,x,-6,25,4,86,navy)
     bar(d+26,x,1,18,12,15,railWhite);bar(d+26,x,4,19,2,16,navy)
     for(let j=0;j<4;j++)bar(d-30+j*12,x,-1,20,7,11,j%2?maroon:slate)
     bar(d+26,x,12,1,13,1,railWhite)
   }
   // Kyoto skyline, tapering white observation tower with red antenna.
   if(nearby(485000)){
     const p=at(local(485000),-115)
     function tier(y,r,R,h,mat){
       let o=add(new T.CylinderGeometry(r,R,h,20),mat,track)
       o.position.copy(p);o.position.y+=y
     }
     bar(485000,-115,8,51,40,44,urban)
     tier(58,3,12,60,railWhite);tier(90,10,4,6,railWhite)
     tier(96,10,10,6,navy);tier(101,7,10,4,railWhite)
     for(let j=0;j<5;j++)tier(106+j*5,1,1,5,j%2?railWhite:red)
   }
   for(let [start,len] of [[69500,1650],[172200,2010],[477000,1100],[531000,900],[794000,1900],[904000,1200]]){
     const end=start+len
     if(start>offset+L||end<offset)continue
     // Swept vault with continuous seams, amber lights and a dark portal.
     const from=Math.max(start,offset),to=Math.min(end,offset+L),vertices=[],colors=[]
     const ring=(d,rx,ry)=>Array.from({length:21},(_,i)=>{
       let a=PI*i/20
       return at(local(d),rx*cos(a),3.4+ry*sin(a))
     })
     function band(a,b,shade){
       for(let j=0;j<a.length-1;j++){
         const c=new T.Color(shade).multiplyScalar(1-.4*Math.sin(j*.16))
         for(let v of [a[j],a[j+1],b[j],b[j],a[j+1],b[j+1]]){vertices.push(...v.toArray());colors.push(c.r,c.g,c.b)}
       }
     }
     for(let d=from;d<to;d+=8){
       let endD=Math.min(to,d+8),span=endD-d,mid=(endD+d)/2
       band(ring(d,5.65,3.9),ring(endD,5.65,3.9),0x242634)
       for(let s of [-1,1]){
         bar(mid,s*5.91,1.65,.6,3.6,span+.1,lining)
         bar(mid,s*5.56,2.15,.08,.24,span+.1,maroon)
         bar(mid,s*4.25,5.86,.2,.13,span*.55,amber)
         bar(mid,s*5.48,1.25,.19,.16,.33,white)
       }
     }
     for(let d of [start,end])if(d>=from&&d<=to){
       band(ring(d,5.65,3.9),ring(d,7.6,5.6),0xa2a8b0)
       band(ring(d,7.6,5.6),ring(d+1.3,7.6,5.6),0x62667a)
       for(let s of [-1,1]){
         bar(d,s*7,1.3,2.3,4.5,2,railWhite)
         bar(d+4,s*21,1,27,20,8,slate)
         mountain(d+16,s*46,68,37,green)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     add(g,vault,track)
   }
   if(1155800-offset<L&&1155800>offset){
     let end=offset+L
     bar(end+25,0,17,138,46,24,urban)
     for(let j=-15;j<=15;j++)bar(end+12.5,j*4.4,17,.45,45,.65,railWhite)
     for(let j=0;j<9;j++)bar(end+12,0,j*4.6,138,.3,.5,slate)
     bar(end+10,0,7,74,1,8,railWhite);bar(end+11,0,11,26,6,1,navy)
     panel(end+10.2,0,11,24,6,c=>{
       c.fillStyle='white';c.font='bold 118px sans-serif';c.textAlign='center';c.fillText('博多駅 HAKATA',512,166,940)
     })
     for(let j=0;j<16;j++)for(let k=0;k<2;k++)bar(end-2+k*.6,j*.6-4.5,.042,.6,.02,.6,(k+j)%2?white:navy)
   }
 }
 if(bridge&&nearby(bridge,600)){
   for(let z of [-230,230]){
     for(let s of [-1,1])bar(bridge+z,s*7,30,3,99,4,railWhite)
     for(let y of [16,66,76])bar(bridge+z,0,y,15,3,4,railWhite)
     for(let s of [-1,1])beam(at(local(bridge+z),-6*s,18),at(local(bridge+z),6*s,64),.7,railWhite)
   }
   for(let s of [-1,1])for(let j=-460;j<460;j+=20){
     const point=z=>at(local(bridge+z),s*6.4,12+65*Math.pow(Math.min(Math.abs(z),460-Math.abs(z))/230,2))
     beam(point(j),point(j+20),.63,railWhite);beam(point(j),at(local(bridge+j),s*6.4),.13,railWhite)
   }
 }
 for(let [d,jp] of events)if(d>offset&&d<offset+L&&/JCT|IC/.test(jp)){
   for(let k=0;k<12;k++)bar(d+k*4,-7-k*.58,-.18,5,.3,4.3,cement)
   bar(d+9,-7.8,1,5,1.25,.25,white)
   for(let j=-2;j<=2;j++)bar(d+8.8,-7.8+j,1,.49,1.22,.15,red).rotateZ(-.4)
   if(west){
     bar(d+9,-7.8,2.4,4,1.12,.2,maroon)
     panel(d+8.84,-7.8,2.4,3.96,.99,c=>{
       c.fillStyle='white';c.textAlign='center';c.font='bold 132px sans-serif';c.fillText('通行止',512,138);c.font='bold 80px Arial';c.fillText('ROAD CLOSED',512,230)
     })
   }
 }
 for(const [mat,{geometry,items}] of groups){
   const m=new T.InstancedMesh(geometry,mat,items.length)
   items.forEach((item,i)=>{item.updateMatrix();m.setMatrixAt(i,item.matrix)})
   track.add(m)
 }
}
const railWhite=flat(0xdde4ef),urban=flat(0xa4b3cf,windows)
const maroon=flat(0xcb322f),navy=flat(0x1c2e42),slate=flat(0x647587),lining=flat(0x999695)
const vault=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const pine=new T.MeshLambertMaterial({color:0x27523e,flatShading:true})
const volcano=new T.MeshLambertMaterial({fog:false,vertexColors:true,flatShading:true,side:T.DoubleSide})
function fuji(center){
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
