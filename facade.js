import {asset} from './assets.js'
import {shopfronts} from './shopfronts.js'
import * as T from 'three'
import {noise} from './grain.js'
import {liveries,logo} from './liveries.js'

// Shared by static PLATEAU meshes and instanced roadside buildings.
// Varying this uniform never rebuilds geometry or recompiles a shader.
const light={value:new T.Vector2(.49,0)},sun={value:new T.Vector3(-.48,.13,.89)}
export function setFacadeLight(day,wet,direction){light.value.set(day,wet);sun.value.copy(direction)}

// Eight scanned outer walls, 512 px each, stacked in one picture. A pixel is
// the square root of the colour over 2.5 times the mean of its wall, so that
// any paint can be put on any surface. Plain walls stand in until it arrives.
const layers=8
function wallSheet(){
  const texture=(data,size)=>{
    const t=new T.DataArrayTexture(data,size,size,layers)
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
    t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
    return t
  }
  const walls={value:texture(new Uint8Array(4*layers).fill(161),1)}
  const picture=new Image()
  picture.onload=()=>{
    const size=picture.width,canvas=document.createElement('canvas')
    canvas.width=size;canvas.height=size*layers
    const c=canvas.getContext('2d',{willReadFrequently:true})
    c.drawImage(picture,0,0)
    const plain=walls.value
    walls.value=texture(new Uint8Array(c.getImageData(0,0,size,size*layers).data.buffer),size)
    plain.dispose()
  }
  picture.src=asset('walls.webp')
  return walls
}

// Eight hoardings of the hauliers and of the lessor of the frames.
function hoardingSheet(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d',{alpha:false})
  c.textAlign='center'
  for(let i=0;i<8;i++){
    const l=liveries[i],x=i%2*512,y=Math.floor(i/2)*256,back=l?(i%2?l.ink:'#f7f6f1'):i===6?'#f4f4f0':'#173f7a',front=l?(i%2?'#fffdf5':l.ink):i===6?'#1b3f8f':'#fff'
    c.fillStyle=back;c.fillRect(x,y,512,256)
    if(l){
      c.fillStyle=l.accent;c.fillRect(x,y+206,512,50)
      if(!(i%2))logo(c,l.logo,x+92,y+106,62,l.ink,l.accent)
    }
    const [name,line]=l?[l.ja,l.en]:i===6?['広告募集中','貸看板  屋上・壁面']:['湾岸の夜を、走ろう。','JCT LOOP'],middle=l&&!(i%2)?x+332:x+256,room=l&&!(i%2)?320:470
    c.fillStyle=front
    c.font='bold 82px sans-serif';c.fillText(name,middle,y+128,room)
    c.font='bold 36px sans-serif';c.fillText(line,middle,y+186,room)
  }
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}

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
  for(let type=0;type<4;type++)for(let j=0;j<16;j++)for(let i=0;i<16;i++){
    const x=(type%2)*1024+64*i,y=Math.floor(type/2)*1024+j*64
    const [left,top,width,height]=[[2,3,60,56],[9,10,50,42],[2,12,60,36],[12,9,40,42]][type]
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
      // The slab and the party wall stand in front. The rail is drawn by the shader.
      wall(x,y+52,64,12,150);wall(x,y+52,64,2,215)
      wall(x,y,4,64,150);wall(x,y,1,64,205)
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
  const {sheet,occupants}=officeSheet(),walls=wallSheet(),hoardings={value:hoardingSheet()},shops={value:shopfronts()}
  material.onBeforeCompile=shader=>{
    shader.uniforms.offices={value:sheet}
    shader.uniforms.occupants={value:occupants}
    shader.uniforms.sunRain=light
    shader.uniforms.sunward=sun
    shader.uniforms.walls=walls
    shader.uniforms.grains=noise()
    shader.uniforms.hoardings=hoardings
    shader.uniforms.shops=shops
    const varying='varying vec4 vPanel; varying vec4 vStyle; varying vec3 vEye; varying vec3 vFacing; varying float vTurn,vPart;'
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
        vPart=0.;
        vTurn=-1.; // the uv of a box runs the other way round
        vEye=cameraPosition-(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      #else
        vec2 span=panel.xy;
        vPart=floor(panel.z*.1);
        float seed=panel.z-10.*vPart;
        vec3 n=normal;
        vTurn=1.;
        vEye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
      #endif
      vFacing=n;
      float kind=floor(fract(seed*13.17)*4.);
      if(span.y>85.&&kind==3.)kind=0.;
      float variant=fract(seed*19.31);
      vPanel=vec4(uv*span,span);
      vStyle=vec4(seed,kind,0.,variant);
    `)
    shader.fragmentShader=varying+`
      uniform sampler2D offices,occupants,grains,hoardings,shops;uniform vec2 sunRain;uniform vec3 sunward;
      uniform lowp sampler2DArray walls;
      vec3 paint(float k){
        return k<1.?vec3(.60,.585,.545):k<2.?vec3(.52,.45,.36):k<3.?vec3(.44,.45,.45):k<4.?vec3(.27,.165,.115)
          :k<5.?vec3(.43,.30,.225):k<6.?vec3(.20,.21,.22):k<7.?vec3(.60,.54,.44):vec3(.45,.41,.36);
      }
      // Soft test for a point inside the rectangle o (left, bottom, right, top).
      float within(vec2 p,vec4 o,vec2 aa){
        vec2 e=clamp((min(p-o.xy,o.zw-p))/aa+.5,0.,1.);
        return e.x*e.y;
      }
      // Sides of the things on a roof. See 'finish' in rooftops.js.
      vec3 rooftop(vec2 p,vec2 span,vec2 aa,float seed,float variant,vec3 wall,vec3 light,float lamps){
        if(vPart<1.5)return wall*light;
        if(vPart<2.5){
          // Louvres between posts. Far away only their mean shade remains.
          float slat=mix(smoothstep(.0,.75,fract(p.y/.21)),.62,smoothstep(.04,.13,aa.y));
          float post=smoothstep(.07+aa.x,.07,abs(fract(p.x/1.8)-.5)*1.8)*(1.-smoothstep(.2,.6,aa.x));
          vec3 metal=mix(vec3(.20,.215,.23),vec3(.52,.53,.52),smoothstep(.3,.7,fract(seed*57.3)));
          return metal*light*max(.32+.68*slat,post);
        }
        if(vPart<3.5){
          // A row of condensers, each with a round fan behind a grille.
          vec2 unit=vec2((fract(p.x/1.35)-.5)*1.35,p.y-span.y*.55);
          float gap=smoothstep(.60-aa.x,.60+aa.x,abs(unit.x)),r=length(unit);
          float fan=(1.-smoothstep(.40,.40+aa.y*1.5,r))*step(1.2,span.x);
          float ring=mix(.5+.5*smoothstep(.2,.8,abs(fract(r*11.)-.5)*2.),.75,smoothstep(.02,.06,aa.y));
          return vec3(.60,.60,.57)*light*(1.-.8*gap)*mix(1.,.34*ring,fan);
        }
        if(vPart<4.5){
          // Panelled water tank.
          vec2 rib=abs(fract(p/1.05)-.5)*1.05;
          float line=smoothstep(.46-aa.x,.50,max(rib.x,rib.y))*(1.-smoothstep(.08,.3,aa.x));
          return vec3(.66,.63,.52)*light*(1.-.35*line);
        }
        if(span.x<2.)return vec3(.3)*light;
        // Hoardings are lit by lamps after dark. Outside, u runs leftwards.
        vec2 at=vec2(1.-p.x/span.x,p.y/span.y),pick=vec2(floor(fract(seed*67.1)*2.),floor(fract(seed*29.9)*4.));
        vec3 art=texture2D(hoardings,(pick+at*.992+.004)/vec2(2.,4.)).rgb;
        return art*(light*.72+lamps*vec3(.62,.60,.55));
      }
      `+shader.fragmentShader.replace('#include <map_fragment>',`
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
      float edge=kind<.5?.32:kind<1.5?.55:kind<2.5?.48:.64;
      float crown=min(span.y*.18,.85+.45*variant);
      float pier=kind<.5?.12:kind<1.5?.32:kind<2.5?.24:.36;
      // Count complete bays first. End columns absorb spare width, so
      // switching from two to three bays cannot stretch the glass by 50%.
      float width=max(.5,span.x-2.*edge);
      float bays=max(1.,floor(width/size.x+.42));
      float pitch=min(width/bays,size.x*1.12);
      float side=max(edge,(span.x-bays*pitch)*.5);
      float bare=step(size.x*.67,pitch)*step(2.6,span.y);
      vec2 inner=vec2(bays*pitch,span.y-crown);
      float modules=mod(bays,3.)==0.?bays/3.:mod(bays,2.)==0.?bays/2.:bays;
      float per=bays/modules;
      if(per==1.)pier*=.45;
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
      vec2 wallDx=dFdx(p),wallDy=dFdy(p);
      float glazed=clamp(min(local,module-pier-local)/aa.x+.5,0.,1.);
      glazed=mix(glazed,1.-pier/module,smoothstep(.35,1.3,aa.x));
      glazed*=bare*step(vPart,.5)*clamp(min(p.x-side,span.x-side-p.x)/aa.x+.5,0.,1.)*clamp((inner.y-p.y)/aa.y+.5,0.,1.);
      vec2 sheet=vec2(mod(kind,2.),floor(kind*.5));
      vec3 view=normalize(vEye);
      float away=length(vEye);
      vec3 masks=textureGrad(offices,(sheet+fract(tile))*.5,dx*.5,dy*.5).rgb;
      // Windows sit back in the wall, balconies further still. The eye ray
      // runs on from the wall plane to the glass or to a side of the opening.
      vec3 tangent=vTurn*vec3(-vFacing.z,0.,vFacing.x);
      vec3 ray=vec3(-dot(view,tangent),-view.y,max(.03,abs(dot(view,vFacing))));
      vec3 sunray=vec3(dot(sunward,tangent),sunward.y,dot(sunward,vFacing));
      float recess=kind<.5?.13:kind<1.5?1.15:kind<2.5?.34:.26;
      vec4 hole=(kind<.5?vec4(2.,5.,62.,61.):kind<1.5?vec4(4.,12.,64.,64.):kind<2.5?vec4(2.,16.,62.,52.):vec4(12.,13.,52.,55.))/64.*cell.xyxy;
      vec2 front=fract(coords)*cell,spot=front,aim=coords;
      float open=glazed*within(front,hole,aa)*(1.-smoothstep(110.,240.,away))*(1.-smoothstep(.5,1.4,max(aa.x,aa.y)));
      // Light on the visible point: sun angle, cast shadow, sky occlusion.
      float slope=max(sunray.z,0.),sunlit=1.,hollow=1.;
      if(open>.001){
        // The soft edge reaches a little past the opening. Start inside it.
        vec2 enter=clamp(front,hole.xy,hole.zw);
        vec2 sides=mix(enter-hole.xy,hole.zw-enter,step(vec2(0.),ray.xy))/max(abs(ray.xy),vec2(.0001));
        float hit=min(min(sides.x,sides.y),recess/ray.z),deep=hit*ray.z;
        spot=clamp(enter+ray.xy*hit,hole.xy+.002,hole.zw-.002);
        aim=floor(coords)+spot/cell;
        vec3 seen;
        float turned=slope;
        if(hit==sides.x){
          // Bays of a ribbon window are parted by thin dark posts, not masonry.
          seen=vec3(kind==1.||kind==3.?.62:.14,0.,0.);turned=kind==1.||kind==3.?max(0.,-sign(ray.x)*sunray.x):0.;
        }else if(hit==sides.y){
          seen=vec3(ray.y>0.?.55:.45,0.,0.);turned=max(0.,-sign(ray.y)*sunray.y);
        }else seen=textureGrad(offices,(sheet+fract((aim+offset)/16.))*.5,dx*.5,dy*.5).rgb;
        // Follow the sun back out of the opening.
        vec2 leave=spot+sunray.xy*deep/max(sunray.z,.02);
        float soft=.02+deep*.05,shade=step(.001,sunray.z)*within(leave,hole,vec2(soft)+aa);
        vec2 rim=min(spot-hole.xy,hole.zw-spot);
        float corner=1.-.55*deep/recess*exp(-min(rim.x,rim.y)/(.25*recess+.06));
        corner*=kind==1.?mix(1.,.5,deep/recess):1.;
        // A balcony rail shades the floor and the lower part of the doors.
        if(kind==1.)shade*=1.-.8*step(leave.y,hole.y+.95);
        masks=mix(masks,seen,open);
        slope=mix(slope,turned,open);sunlit=mix(1.,shade,open);hollow=mix(1.,corner,open);
      }
      // Balcony fronts: painted slab, smoked glass or upright bars.
      float gate=0.;
      if(kind==1.){
        vec4 band=vec4(hole.x,hole.y,hole.z,hole.y+1.02);
        float rail=glazed*within(front,band,aa),top=glazed*within(front,vec4(hole.x,band.w-.07,hole.z,band.w),aa);
        float style=fract(seed*31.7);
        float bars=smoothstep(.5,.35+min(.4,aa.x*4.),abs(fract(p.x/.13)-.5)*1.4);
        bars=mix(bars,.42,smoothstep(.03,.09,aa.x));
        gate=max(top,rail*(style<.45?1.:style<.7?.72:bars));
        vec3 board=style<.45?vec3(.78,0.,0.):style<.7?vec3(.2,.3,0.):vec3(.24,0.,0.);
        board=mix(board,vec3(.5,0.,0.),top/max(gate,.001)*step(.01,top));
        masks=mix(masks,board,gate);
        slope=mix(slope,max(sunray.z,0.),gate);sunlit=mix(sunlit,1.,gate);hollow=mix(hollow,1.,gate);
      }
      // Tile and precast panel joints on the blank wall, faded by distance.
      vec2 joint=abs(fract(vec2(p.x/1.6,p.y/cell.y*2.))-.5)*vec2(1.6,cell.y*.5);
      float seams=1.-smoothstep(.012,.03+max(aa.x,aa.y),min(joint.x,joint.y));
      float blank=.8-.12*seams*(1.-smoothstep(.04,.2,max(aa.x,aa.y)));
      masks=mix(vec3(blank,0.,0.),masks,glazed);
      vec4 room=texture2D(occupants,(floor(coords)+offset+.5)/128.);
      // Tiles, brick, cast concrete, siding: one scanned surface per building.
      float pick=floor(fract(seed*41.3)*4.);
      float layer=kind<.5?(pick<2.?5.:7.):kind<1.5?(pick<1.?0.:pick<2.?1.:pick<3.?2.:7.):kind<2.5?(pick<2.?4.:pick<3.?3.:0.):(pick<1.?0.:pick<2.?6.:pick<3.?2.:4.);
      vec2 skin=p/(layer==4.?2.7:layer==5.?3.1:2.05)+floor(vec2(seed,variant)*7.);
      vec3 scan=textureGrad(walls,vec3(skin,layer),dFdx(skin),dFdy(skin)).rgb;
      scan*=scan*2.5;
      // Rain runs down from the roof edge, soot gathers in soft patches.
      float streak=texture2D(grains,vec2(p.x/31.+seed*5.,p.y/83.)).a,patchy=texture2D(grains,p/29.+seed*3.).r;
      float reach=exp(-(span.y-p.y)/(3.+9.*patchy));
      float grime=(.8+.38*patchy)*(1.-(.06+.4*reach)*smoothstep(.42,.9,streak));
      vec3 steel=kind<.5?mix(vec3(.2,.27,.34),vec3(.5,.54,.58),variant):paint(fract(seed*23.9+variant)*8.);
      steel*=scan*grime;
      vec3 tint=mix(vec3(.62,.83,1.05),vec3(1.12,.94,.77),variant);
      float up=abs(vFacing.y)>.5?1.:clamp(p.y/span.y,0.,1.);
      // Sky from all round plus the sun on the side that faces it. Streets
      // are narrow, so little of the sun reaches the lower floors.
      vec3 ambient=mix(vec3(.085,.09,.115),vec3(.80,.86,.93),day)+dusk*vec3(.17,.08,.03);
      ambient*=(.62+.38*up)*(.88+.12*dot(vFacing,vec3(-.47,0.,.88)));
      // Street lamps light the lower floors from below.
      ambient+=night*vec3(.17,.115,.065)*exp(-p.y/13.);
      ambient*=hollow;
      vec3 beam=mix(vec3(1.,.5,.24),vec3(1.,.95,.86),smoothstep(.3,.95,day))*1.75*smoothstep(.06,.75,day);
      beam*=slope*sunlit*mix(.3,1.,smoothstep(.05,.45,up));
      vec3 exposure=(ambient+beam*(1.-.85*rain))*(1.-.31*rain);
      // No two panes hang exactly in line.
      vec3 reflected=reflect(-view,normalize(vFacing+tangent*(room.a-.5)*.035+vec3(0.,(room.b-.68)*.05,0.)));
      float fresnel=1.-abs(dot(view,vFacing));
      // Reflection runs from a dark street to the warm horizon and cool sky.
      float sky=smoothstep(-.13,.37,reflected.y+.15*up);
      vec3 horizon=mix(vec3(.035,.059,.135),vec3(.57,.79,1.),day);
      horizon=mix(horizon,vec3(1.,.44,.21),dusk*(1.-rain)*.81);
      vec3 high=mix(vec3(.005,.012,.037),vec3(.075,.32,.77),day);
      vec3 reflection=mix(horizon,high,smoothstep(.025,.51,reflected.y));
      reflection=mix(reflection,vec3(.18,.23,.29)*(.14+day),rain*.85);
      // The street opposite stands dark against the sky in the lower floors.
      float bearing=atan(reflected.z,reflected.x)*9.;
      float roofs=(.04+.42*texture2D(grains,vec2(floor(bearing)*.137,seed)).b)*(1.-.75*up);
      reflection=mix(reflection*vec3(.46,.46,.47),reflection,smoothstep(roofs-.012,roofs+.012,reflected.y));
      float spec=max(0.,dot(reflected,sunward));
      reflection+=vec3(1.,.64,.32)*pow(spec,32.)*dusk*(1.-rain);
      vec3 glass=reflection*tint*(.08+sky*.85)*(.49+.53*fresnel)*(.64+.36*room.a)*(.45+.55*hollow)*mix(.8,1.,sunlit);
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
      float detail=(1.-distant)*(1.-smoothstep(65.,175.,away));
      if(detail>.001 && masks.g>.06 && abs(vFacing.y)<.5){
        vec2 bay=cell;
        vec2 start=spot;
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
        inside=mix(inside,inside*shade+vec3(.15,.135,.115)*day*shade,detail);
      }
      vec3 surface=steel*exposure*masks.r+glass*masks.g;
      surface+=inside*masks.b*(.13+1.74*night+.59*dusk);
      // Metal coping along the roof line with its shadow just below.
      float below=span.y-p.y,fade=1.-smoothstep(.2,1.2,aa.y);
      float coping=1.-smoothstep(.2,.24+aa.y,below);
      float shadow=(1.-smoothstep(.3,.42+aa.y,below))*(1.-coping);
      surface*=1.-.55*shadow*fade;
      surface=mix(surface,steel*exposure*1.15,coping*fade);
      if(abs(vFacing.y)>.5){
        // Waterproofed roofs, stained where rain stands.
        vec3 world=cameraPosition-vEye;
        float pool=texture2D(grains,world.xz/31.).r,grit=texture2D(grains,world.xz/5.).b;
        surface=mix(vec3(.22,.25,.23),vec3(.36,.36,.35),variant)*(.6+.6*pool+.12*(grit-.5))*exposure;
        if(vPart>.5)surface=(vPart<1.5?steel:vec3(.42,.44,.45))*exposure;
      }else if(vPart>6.5){
        // Read from right to left along the outward-facing wall. Use
        // continuous derivatives across shop boundaries to keep signs sharp.
        float units=max(1.,floor(span.x/8.+.5));
        vec2 shopUV=vec2((1.-p.x/span.x)*units,p.y/span.y);
        float shopId=mod(floor(seed*113.)+3.*min(floor(shopUV.x),units-1.),8.);
        if(vPart>7.5)shopUV.y=.758+.204*shopUV.y;
        vec2 slot=vec2(mod(shopId,2.),floor(shopId*.5));
        vec2 tileUV=(slot+clamp(vec2(fract(shopUV.x),shopUV.y),.012,.988))*vec2(.5,.25);
        vec2 scaleUV=vec2(-.5*units,.25)/span;
        vec3 shop=textureGrad(shops,tileUV,wallDx*scaleUV,wallDy*scaleUV).rgb;
        float signLight=smoothstep(.73,.79,shopUV.y);
        float lamps=shopId==6.?0.:(.25+.5*signLight)*night+.22*dusk;
        // Project the view into a shallow box behind each glazed bay.
        // Leave frames, the awning, doors and metal shutters in wall space.
        vec2 pane=vec2(fract(shopUV.x),shopUV.y);
        float column=fract((pane.x*512.-24.)/117.);
        float mask=smoothstep(.06,.11,column)*(1.-smoothstep(.88,.95,column));
        if(shopId!=6. && detail>.01 && pane.y>.12 && pane.y<.66 && pane.x>.05 && pane.x<.95){
          vec2 shift=vec2(-ray.x*units/span.x,ray.y/span.y)/ray.z;
          vec2 travel=(step(vec2(0.),shift)-pane)/(sign(shift)*max(abs(shift),vec2(.0001))+vec2(1e-6));
          float depth=min(1.65,min(abs(travel.x),abs(travel.y)));
          vec2 farUV=clamp(pane+depth*shift,vec2(.045,.09),vec2(.95,.67));
          vec3 interior=textureGrad(shops,(slot+farUV)*vec2(.5,.25),wallDx*scaleUV,wallDy*scaleUV).rgb;
          shop=mix(shop,interior*(.59+.41*step(1.64,depth)),mask*detail*.62);
        }
        float closed=step(.79,fract(seed*87.+shopId*.27))*night;
        surface=shop*(exposure+lamps*(1.-closed))*(1.-.36*closed);
        surface*=.68+.32*smoothstep(0.,.17,shopUV.y);
        surface+=shop*signLight*night*.15*(1.-closed);
        surface+=glass*.21*(1.-signLight)*step(.04,shopUV.y)*step(.5,abs(shopId-6.));
      }else if(vPart>.5)surface=rooftop(p,span,aa,seed,variant,steel,exposure,dusk+night*1.3);
      else if(span.y<2.||span.x<.95)surface=steel*exposure*.8;
      if(vPart<.5&&abs(vFacing.y)<.5){
        float end=min(p.x,span.x-p.x);
        float jointEdge=1.-smoothstep(.015,.035+aa.x,abs(end-edge*.65));
        surface*=1.-.32*jointEdge*(1.-smoothstep(.05,.5,aa.x));
      }
      diffuseColor.rgb=surface;
    `)
  }
  return material
}

// Railings and hoarding frames: steel bars with nothing between them. They
// have a material of their own, as cutting holes slows down solid walls.
export function frameMaterial(){
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,color:0x8c9299})
  material.onBeforeCompile=shader=>{
    shader.uniforms.sunRain=light
    shader.vertexShader='attribute vec3 panel;varying vec4 vBar;varying float vAway;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      vBar=vec4(uv*panel.xy,panel.xy);vAway=distance(cameraPosition,(modelMatrix*vec4(position,1.)).xyz);`)
    shader.fragmentShader='varying vec4 vBar;varying float vAway;uniform vec2 sunRain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      if(vAway>230.)discard;
      vec2 p=vBar.xy,aa=fwidth(p)*.55,span=vBar.zw;
      vec2 thick=max(vec2(span.y<1.5?.022:.06),aa);
      bool bar;
      if(span.y<1.5){
        // Railing: posts and three rails.
        bar=abs(fract(p.x/1.5+.5)-.5)*1.5<thick.x||abs(fract(p.y/span.y*2.+.5)-.5)*span.y*.5<thick.y;
      }else{
        float size=span.y/max(1.,floor(span.y/2.+.5));
        vec2 q=vec2(p.x/2.1,p.y/size),f=fract(q);
        float brace=min(abs(f.x-f.y),abs(f.x+f.y-1.))*1.4;
        bar=abs(fract(q.x+.5)-.5)*2.1<thick.x||abs(fract(q.y+.5)-.5)*size<thick.y||brace<max(thick.x,thick.y)*.7;
      }
      if(!bar)discard;
      diffuseColor.rgb*=.10+.85*sunRain.x;`)
  }
  return material
}
