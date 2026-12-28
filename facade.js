import * as T from 'three'

// Shared by static PLATEAU meshes and instanced roadside buildings.
// Varying this uniform never rebuilds geometry or recompiles a shader.
const light={value:new T.Vector2(.49,0)},sun={value:new T.Vector3(-.48,.13,.89)}
export function setFacadeLight(day,wet,direction){light.value.set(day,wet);sun.value.copy(direction)}

// An atlas of four 16 x 16 suites of rooms. The three linear channels
// hold wall reflectance, glass coverage and interior lighting separately.
// This keeps the mullions dark when their windows light up at dusk.
function officeSheet(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d',{alpha:false})
  let seed=1871
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function wall(x,y,w,h,value){rect(x,y,w,h,'rgb('+value+',0,0)')}
  function rail(x,y,w){
    wall(x,y,w,3,43);wall(x,y,w,1,195)
    for(let j=3;j<w;j+=9)wall(x+j,y+2,1,12,67)
  }
  for(let type=0;type<4;type++)for(let j=0;j<16;j++)for(let i=0;i<16;i++){
    const x=(type%2)*1024+64*i,y=Math.floor(type/2)*1024+j*64
    const [left,top,width,height]=[[2,3,60,56],[7,9,50,46],[2,12,60,36],[12,9,40,42]][type]
    const a=x+left,b=y+top
    wall(x,y,64,64,[76,159,132,206][type])
    wall(x,y,64,2,44);wall(x,y+2,64,1,215)
    wall(a-2,b-2,width+4,height+4,24)
    const glass=c.createLinearGradient(a,b,a,b+height)
    glass.addColorStop(0,'#00f8e7');glass.addColorStop(.58,'#00c2a4');glass.addColorStop(1,'#008276')
    rect(a,b,width,height,glass)
    // Ceiling strips, partially drawn blinds, curtains and desk silhouettes.
    rect(a+3,b+3,width*.35,2,'#0085ff')
    rect(a+width*.56,b+3,width*.35,2,'#0085ff')
    for(let k=0;k<3;k++){
      const h=3+Math.floor(rand()*height*.27)
      rect(a+2+Math.floor(rand()*(width-16)),b+height-h,6+Math.floor(rand()*8),h,'#002137a0')
    }
    if(type===1||type===3){
      const curtain=Math.floor(rand()*width*.27)
      for(let k=0;k<curtain;k+=3){
        rect(a+k,b,2,height,'#382d98a0')
        rect(a+width-k-2,b,2,height,'#382d98a0')
      }
    }else{
      const slats=Math.floor(rand()**2*height*.29)
      for(let k=0;k<slats;k++)rect(a,b+k*3,width,2,'#25296585')
    }
    for(let k=1;k<(type===2?3:2);k++){
      const post=a+Math.floor(k*width/(type===2?3:2))
      wall(post-1,b,3,height,23);wall(post-1,b,1,height,129)
    }
    wall(a-1,b,1,height,145)
    wall(a-2,b+height,width+4,2,171)
    wall(a-2,b+height+2,width+4,2,25)
    if(type===1){
      rail(x,y+40,64);wall(x,y+52,64,7,116);wall(x,y+52,64,2,235);wall(x,y+59,64,5,38)
      wall(x,y,4,64,139);wall(x,y,1,64,215)
    }
    if(type===2){wall(x,y+53,64,5,47);wall(x,y+52,64,2,214)}
    if(type===3){wall(x,y,4,64,98);wall(x+4,y,2,64,253);wall(x+8,y+53,48,2,117)}
  }
  const sheet=new T.CanvasTexture(canvas)
  sheet.anisotropy=4

  // Adjacent rooms share tenants and floor schedules. The pattern is
  // fixed in building space and the light threshold fades continuously.
  const pixels=new Uint8Array(128*128*4)
  for(let y=0;y<128;y++){
    const floor=rand()
    let threshold=0,warm=0
    for(let x=0;x<128;x++){
      if(!x||rand()<.51){threshold=rand()*.69+.31*floor;warm=rand()}
      const k=4*(128*y+x)
      pixels[k]=255*threshold
      pixels[k+1]=255*warm
      pixels[k+2]=255*(.36+.64*rand())
      pixels[k+3]=255*rand()
    }
  }
  const occupants=new T.DataTexture(pixels,128,128)
  occupants.wrapS=occupants.wrapT=T.RepeatWrapping
  occupants.needsUpdate=true
  return {sheet,occupants}
}

export function facadeMaterial(){
  const material=new T.MeshBasicMaterial({side:T.DoubleSide})
  const {sheet,occupants}=officeSheet()
  material.onBeforeCompile=shader=>{
    shader.uniforms.offices={value:sheet}
    shader.uniforms.occupants={value:occupants}
    shader.uniforms.sunRain=light
    shader.uniforms.sunward=sun
    const varying='varying vec4 vPanel; varying vec4 vStyle; varying vec3 vEye; varying vec3 vFacing;'
    shader.vertexShader=varying+`
      #ifndef USE_INSTANCING
        attribute vec3 panel;
      #endif
    `+shader.vertexShader.replace('#include <uv_vertex>',`
      #ifdef USE_INSTANCING
        vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec2 span=vec2(abs(normal.x)>.5?dims.z:dims.x,dims.y);
        float seed=fract(dot(instanceMatrix[3].xz,vec2(.0179,.0237)));
        vec3 n=normalize(mat3(instanceMatrix)*normal);
        vEye=cameraPosition-(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      #else
        vec2 span=panel.xy;
        float seed=panel.z;
        vec3 n=normal;
        vEye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
      #endif
      vFacing=n;
      float kind=floor(fract(seed*13.17)*4.);
      if(span.y>85.&&kind==3.)kind=0.;
      float variant=fract(seed*19.31);
      vPanel=vec4(uv*span,span);
      vStyle=vec4(seed,kind,.63+.32*dot(n,vec3(-.47,0.,.88)),variant);
    `)
    shader.fragmentShader=varying+'uniform sampler2D offices,occupants;uniform vec2 sunRain;uniform vec3 sunward;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=vPanel.xy, span=max(vPanel.zw,vec2(.1));
      float day=sunRain.x, rain=sunRain.y;
      float night=1.-smoothstep(.03,.72,day);
      float dusk=1.-abs(day*2.-1.);
      float seed=vStyle.x,kind=floor(vStyle.y+.5),variant=vStyle.w;
      // Curtain-wall tower, apartment balconies, ribbon-window office, hotel.
      vec2 size=kind<.5?vec2(2.95,3.87):kind<1.5?vec2(4.4,3.12):kind<2.5?vec2(4.8,3.61):vec2(2.84,3.18);
      size*=.93+.14*variant;
      // Windows stop short of the corners and the parapet. Between them the
      // bays sit in groups separated by blank structural piers.
      float side=kind<.5?.75:kind<1.5?1.5:kind<2.5?1.7:1.9;
      float crown=(kind<.5?1.5:kind<1.5?1.35:kind<2.5?1.8:2.1)+.7*variant;
      float pier=kind<.5?.3:kind<1.5?.55:kind<2.5?1.15:.8;
      float per=kind<.5?6.:kind<1.5?2.:kind<2.5?3.:2.;
      side=min(side,span.x*.16);crown=min(crown,span.y*.2);
      // Party walls keep one narrow stairwell column of windows.
      if(span.x<13.&&fract(seed*7.77)>.5)side=max(side,(span.x-size.x-pier)*.5);
      vec2 inner=span-vec2(2.*side,crown);
      float modules=max(1.,floor(inner.x/(per*size.x+pier)+.5));
      if(modules<1.5)per=max(1.,floor((inner.x-pier)/size.x+.5));
      float module=inner.x/modules;
      float along=(p.x-side)/module,group=floor(along);
      float local=(along-group)*module-pier*.5;
      vec2 cell=vec2((module-pier)/per,inner.y/max(1.,floor(inner.y/size.y+.5)));
      vec2 coords=vec2(group*per+local/cell.x,p.y/cell.y);
      vec2 offset=floor(127.*vec2(seed,variant));
      vec2 tile=(coords+offset)/16.;
      // Piers make the coordinates jump, so take derivatives from metres.
      vec2 dx=dFdx(p)/cell/16.,dy=dFdy(p)/cell/16.;
      vec2 aa=max(fwidth(p),vec2(.008));
      float glazed=clamp(min(local,module-pier-local)/aa.x+.5,0.,1.);
      glazed=mix(glazed,1.-pier/module,smoothstep(.35,1.3,aa.x));
      glazed*=clamp(min(p.x-side,span.x-side-p.x)/aa.x+.5,0.,1.)*clamp((inner.y-p.y)/aa.y+.5,0.,1.);
      vec2 sheet=vec2(mod(kind,2.),floor(kind*.5));
      vec3 masks=textureGrad(offices,(sheet+fract(tile))*.5,dx*.5,dy*.5).rgb;
      // Tile and precast panel joints on the blank wall, faded by distance.
      vec2 joint=abs(fract(vec2(p.x/1.6,p.y/cell.y*2.))-.5)*vec2(1.6,cell.y*.5);
      float seams=1.-smoothstep(.012,.03+max(aa.x,aa.y),min(joint.x,joint.y));
      float blank=.8-.22*seams*(1.-smoothstep(.04,.2,max(aa.x,aa.y)));
      masks=mix(vec3(blank,0.,0.),masks,glazed);
      vec4 room=texture2D(occupants,(floor(coords)+offset+.5)/128.);
      vec3 steel=kind<.5?mix(vec3(.2,.27,.34),vec3(.5,.54,.58),variant)
        :kind<1.5?mix(vec3(.62,.58,.52),vec3(.44,.36,.3),variant)
        :kind<2.5?mix(vec3(.42,.46,.5),vec3(.62,.62,.6),variant)
        :mix(vec3(.42,.25,.17),vec3(.62,.54,.43),smoothstep(.35,.65,variant));
      vec3 tint=mix(vec3(.62,.83,1.05),vec3(1.12,.94,.77),variant);
      float up=clamp(p.y/span.y,0.,1.);
      float exposure=(.085+1.34*day)*vStyle.z*(.45+.55*up)*(1.-.31*rain);
      vec3 view=normalize(vEye);
      vec3 reflected=reflect(-view,vFacing);
      float fresnel=1.-abs(dot(view,vFacing));
      // Reflection runs from a dark street to the warm horizon and cool sky.
      float sky=smoothstep(-.13,.37,reflected.y+.15*up);
      vec3 horizon=mix(vec3(.035,.059,.135),vec3(.57,.79,1.),day);
      horizon=mix(horizon,vec3(1.,.44,.21),dusk*(1.-rain)*.81);
      vec3 high=mix(vec3(.005,.012,.037),vec3(.075,.32,.77),day);
      vec3 reflection=mix(horizon,high,smoothstep(.025,.51,reflected.y));
      reflection=mix(reflection,vec3(.18,.23,.29)*(.14+day),rain*.85);
      float spec=max(0.,dot(reflected,sunward));
      reflection+=vec3(1.,.64,.32)*pow(spec,32.)*dusk*(1.-rain);
      vec3 glass=reflection*tint*(.08+sky*.85)*(.49+.53*fresnel)*(.64+.36*room.a);
      float density=(kind<.5?.41:kind<1.5?.52:kind<2.5?.34:.48)+.27*(variant-.5);
      float threshold=mix(.04,density,night)+.08*dusk+.055*rain;
      float lit=1.-smoothstep(threshold-.075,threshold+.075,room.r);
      float warm=smoothstep(.15,.74,room.g+(kind==1.||kind==3.?.28:-.08));
      vec3 color=mix(vec3(.59,.84,1.),vec3(1.,.58,.235),warm);
      // At long range blend unresolved rooms to average light instead of scintillating.
      float distant=smoothstep(.30,1.,max(length(dx),length(dy))*16.);
      vec3 inside=mix(color*lit*room.b,vec3(.56,.48,.39)*threshold,distant);
      // Intersect the eye ray with an open-front box in each window bay.
      // The exterior atlas (frames, blinds and railings) stays on the glass.
      float detail=(1.-distant)*(1.-smoothstep(65.,175.,length(vEye)));
      if(detail>.001 && masks.g>.06 && abs(vFacing.y)<.5){
        vec2 bay=cell;
        vec3 tangent=vec3(-vFacing.z,0.,vFacing.x);
        vec3 ray=vec3(-dot(view,tangent),-view.y,max(.001,abs(dot(view,vFacing))));
        vec2 start=fract(coords)*bay;
        vec2 sideDist=mix(start,bay-start,step(vec2(0.),ray.xy))/max(abs(ray.xy),vec2(.0001));
        float depth=2.1+room.a*2.7;
        float back=depth/ray.z;
        float hit=min(min(sideDist.x,sideDist.y),back);
        vec3 q=vec3(start,0.)+ray*hit;
        float shade=.79;
        if(hit==sideDist.x)shade=.45+.16*room.g;
        else if(hit==sideDist.y){
          shade=.26;
          if(ray.y>0.){
            vec2 lamp=abs(vec2(q.x/bay.x-.5,q.z/depth-.49));
            shade=.88+1.12*(1.-smoothstep(.23,.29,lamp.x))*(1.-smoothstep(.045,.08,lamp.y));
          }
        }else{
          vec2 panel=abs(q.xy/bay-vec2(.33+.31*room.g,.51));
          shade-=.37*(1.-smoothstep(.13,.16,max(panel.x,panel.y)));
        }
        shade*=.78+.22*q.z/depth;
        inside=mix(inside,inside*shade+vec3(.05,.042,.034)*day*shade,detail);
      }
      vec3 surface=steel*exposure*masks.r+glass*masks.g;
      surface+=inside*masks.b*(.13+1.74*night+.59*dusk);
      // Metal coping along the roof line with its shadow just below.
      float below=span.y-p.y,fade=1.-smoothstep(.2,1.2,aa.y);
      float coping=1.-smoothstep(.2,.24+aa.y,below);
      float shadow=(1.-smoothstep(.3,.42+aa.y,below))*(1.-coping);
      surface*=1.-.55*shadow*fade;
      surface=mix(surface,steel*exposure*1.25,coping*fade);
      if(abs(vFacing.y)>.5||span.y<2.||span.x<.95)surface=steel*(.055+.55*day);
      diffuseColor.rgb=surface;
    `)
  }
  return material
}

// Indexed quads keep adjacent bays on a single face. Structural details
// on the roof are limited to taller buildings; no meshes per window.
export function cityGeometry(data){
  const chunks=new Map()
  for(const row of data){
    const height=row[0]
    if(height<=11)continue
    const x=row[1],z=row[2],key=Math.floor(x/260)+','+Math.floor(z/260)
    if(!chunks.has(key))chunks.set(key,{p:[],n:[],uv:[],panel:[],index:[]})
    const {p,n,uv,panel,index}=chunks.get(key)
    const seed=Math.abs(Math.sin(x*6.81+z*.76))
    const vertices=[]
    let cx=0,cz=0
    for(let i=1;i<row.length;i+=2){
      vertices.push([row[i],row[i+1]])
      cx+=row[i];cz+=row[i+1]
    }
    cx/=vertices.length;cz/=vertices.length
    // A face runs between real corners. Collinear splits and the facets of
    // curved walls share one run, so only its two ends get a blank margin.
    function runs(ring){
      const edges=ring.map(([a,b],i)=>{
        const [c,d]=ring[(i+1)%ring.length]
        return {a,b,c,d,w:Math.hypot(c-a,d-b)}
      }).filter(e=>e.w>=.01)
      const sharp=(e,f)=>((e.c-e.a)*(f.c-f.a)+(e.d-e.b)*(f.d-f.b))/(e.w*f.w)<.86
      const first=Math.max(0,edges.findIndex((e,i)=>sharp(edges.at(i-1),e)))
      let run
      for(let k=0;k<edges.length;k++){
        const e=edges[(first+k)%edges.length]
        if(!k||sharp(edges[(first+k-1)%edges.length],e))run={length:0}
        e.run=run;e.from=run.length;run.length+=e.w
      }
      return edges
    }
    function prism(ring,base,h){
      const top=base+h
      let start=p.length/3
      for(let i=0;i<ring.length;i++){
        const [a,b]=ring[i]
        p.push(a,top,b);n.push(0,127,0);uv.push(0,0);panel.push(1,1,seed)
        if(i>=2)index.push(start,start+i-1,start+i)
      }
      for(const {a,b,c,d,w,run,from} of runs(ring)){
        const dx=c-a,dz=d-b
        start=p.length/3
        p.push(a,base,b,c,base,d,c,top,d,a,top,b)
        const u=from/run.length*65535,v=(from+w)/run.length*65535
        uv.push(u,0,v,0,v,65535,u,65535)
        const nx=Math.round(127*dz/w),nz=Math.round(-127*dx/w)
        for(let k=0;k<4;k++){n.push(nx,0,nz);panel.push(run.length,h,seed)}
        index.push(start,start+1,start+2,start,start+2,start+3)
      }
    }
    prism(vertices,-15,height)
    if(height>37){
      const inset=scale=>vertices.map(([a,b])=>[cx+(a-cx)*scale,cz+(b-cz)*scale])
      prism(inset(1.018),height-15.24,.63)
      if(seed>.34)prism(inset(.39),height-14.62,1.7)
    }
  }
  return Array.from(chunks.values(),({p,n,uv,panel,index})=>{
    const g=new T.BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('normal',new T.Int8BufferAttribute(n,3,true))
    g.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
    g.setAttribute('panel',new T.Float32BufferAttribute(panel,3))
    g.computeBoundingSphere()
    return g
  })
}
