import * as T from 'three'

// One mipmapped sheet of offices. Each building gets a stable row and
// column offset, bay size, tint and frame width from its position.
function officeSheet(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const ctx=canvas.getContext('2d')
  let seed=1871
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
  for(let floor=0;floor<16;floor++){
    const y=64*floor, occupancy=.05+random()*.42
    rect(0,y,1024,64,'#50607a')
    rect(0,y,1024,3,'#111b2b')
    rect(0,y+3,1024,2,'#8695a8')
    rect(0,y+5,1024,49,'#243347')
    rect(0,y+57,1024,2,'#26354a')
    let lit=false
    for(let i=0;i<16;i++){
      const x=64*i
      if(i===0||random()>.31)lit=random()<occupancy
      const warm=random()<.68
      const window=ctx.createLinearGradient(0,y+9,0,y+52)
      window.addColorStop(0,lit?(warm?'#fff7d7':'#ecfaff'):'#526b8b')
      window.addColorStop(1,lit?(warm?'#df9852':'#88b6cf'):'#243347')
      rect(x+1,y+6,62,48,'#0e1828')
      rect(x+4,y+9,56,42,window)
      if(lit){
        rect(x+7,y+11,19,2,'#fffef5')
        rect(x+37,y+11,19,2,'#fffef5')
        for(let j=0;j<4;j++){
          const height=4+Math.floor(random()*12)
          rect(x+5+j*13,y+51-height,10,height,'#2f30464a')
        }
      }
      const slats=Math.floor(random()**2*12)
      for(let j=0;j<slats;j++)rect(x+4,y+9+j*3,56,2,lit?'#5d51486b':'#1a253965')
      // Recessed side jamb, central mullion and pale projecting sill.
      rect(x+3,y+9,2,42,'#9eadbb')
      rect(x+30,y+8,4,43,'#182132')
      rect(x+30,y+8,1,43,'#8494a7')
      rect(x,y+52,64,2,'#b7c2cd')
      rect(x,y+54,64,3,'#101c2c')
      rect(x,y,1,64,'#182638')
    }
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.anisotropy=4
  return texture
}

export function facadeMaterial(){
  const material=new T.MeshBasicMaterial({side:T.DoubleSide})
  const sheet=officeSheet()
  // Retain Three's built-in fog, output encoding and instancing transforms.
  material.onBeforeCompile=shader=>{
    shader.uniforms.offices={value:sheet}
    const varying='varying vec4 vPanel; varying vec4 vStyle;'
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
      #else
        vec2 span=panel.xy;
        float seed=panel.z;
        vec3 n=normal;
      #endif
      vPanel=vec4(uv*span,span);
      vStyle=vec4(seed,abs(n.y),.63+.32*dot(n,vec3(-.8,0.,.6)),fract(seed*19.31));
    `)
    shader.fragmentShader=varying+'uniform sampler2D offices;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=vPanel.xy, span=max(vPanel.zw,vec2(.1));
      float day=clamp((diffuse.r-.49)/.56,0.,1.);
      float seed=vStyle.x, variant=vStyle.w;
      vec2 bays=max(vec2(1.),floor(span/vec2(2.55+seed*1.12,3.1+variant*.58)+.5));
      vec2 coords=p/span*bays;
      vec2 offset=floor(16.*vec2(seed,variant));
      vec3 office=texture2D(offices,(coords+offset)/16.).rgb;
      vec3 steel=mix(vec3(.105,.134,.19),vec3(.36,.39,.41),variant);
      vec3 tint=mix(vec3(.68,.82,1.05),vec3(1.14,.99,.85),seed);
      float up=.47+.53*p.y/span.y;
      float exposure=(.22+1.26*day)*vStyle.z*up;
      float lit=smoothstep(.27,.64,max(office.r,office.g));
      vec3 glass=office*tint*exposure;
      glass+=vec3(.034,.06,.105)*day*up;
      vec3 surface=mix(glass,office*(1.46-.83*day),lit);
      // Distances in metres, with antialiased corner columns, fascia
      // and recessed courses. Fade subpixel strips at long range.
      vec2 edge=min(p,span-p);
      vec2 aa=max(fwidth(p),vec2(.008));
      float column=1.-smoothstep(.0,.1+aa.x,edge.x-.10-.19*seed);
      float cap=1.-smoothstep(.21,.41+aa.y,edge.y);
      float rib=1.-smoothstep(.07,.14+aa.y,abs(edge.y-.46));
      float fade=1.-smoothstep(.25,1.6,max(aa.x,aa.y));
      surface=mix(surface,steel*exposure,max(column,cap)*fade);
      surface+=steel*exposure*1.2*rib*fade;
      if(vStyle.y>.5||span.y<2.||span.x<.95)surface=steel*(.18+.7*day);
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
    function prism(ring,base,h){
      const top=base+h
      let start=p.length/3
      for(let i=0;i<ring.length;i++){
        const [a,b]=ring[i]
        p.push(a,top,b);n.push(0,127,0);uv.push(0,0);panel.push(1,1,seed)
        if(i>=2)index.push(start,start+i-1,start+i)
      }
      for(let i=0;i<ring.length;i++){
        const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length]
        const dx=c-a,dz=d-b,w=Math.hypot(dx,dz)
        if(w<.01)continue
        start=p.length/3
        p.push(a,base,b,c,base,d,c,top,d,a,top,b)
        uv.push(0,0,1,0,1,1,0,1)
        const nx=Math.round(127*dz/w),nz=Math.round(-127*dx/w)
        for(let k=0;k<4;k++){n.push(nx,0,nz);panel.push(w,h,seed)}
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
    g.setAttribute('uv',new T.Uint8BufferAttribute(uv,2))
    g.setAttribute('panel',new T.Float32BufferAttribute(panel,3))
    g.computeBoundingSphere()
    return g
  })
}
