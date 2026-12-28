import {parkingLessons} from './rest.js'
import {mergeApproaches} from './merge-practice.js'
import {hakozakiLinks} from './hakozaki-links.js'
import {rotary,rotaryEvents} from './hakozaki.js'
import {cityMap} from './city-map.js'
import {entranceInfo} from './etc.js'
import {buildRoadMap,direction} from './road-map.js'
import {drawHighways,onHighways} from './map-roads.js'
import {preview} from './previews.js'
import {interchanges,junction,rampType} from './interchanges.js'
const [rows,towers]=await Promise.all(['network','towers'].map(n=>fetch('./'+n+'.json').then(r=>r.json())))
export const network=buildRoadMap(rows)
export const buildings=cityMap(network,towers)
const label=r=>({E14T:'E14',E14K:'E14',E1AW:'E1A',E16B:'E16',C4E:'C4',E51N:'E51',E50H:'E50',E84S:'E84',E83Y:'E83'}[r.code]||r.code)
for(const r of network){
 const extra=interchanges[r.code]||[]
 r.ev=r.ev.filter(e=>!extra.some(a=>a[1]===e[1]))
 // These two ramps belong to adjacent routes at the same interchange.
 if(r.code==='B')r.ev=r.ev.filter(e=>e[1]!=='中環大井南')
 if(r.code==='E1AW')r.ev=r.ev.filter(e=>e[1]!=='駒門SIC')
 r.ev.push(...extra)
 r.ev.sort((a,b)=>a[0]-b[0])
}
export const roadCount=network.length
export const hakoLinks=hakozakiLinks(network)
network.push(rotary,...hakoLinks.flatMap(r=>r.access.options))
function access(r,row,rev){
 const [d,j]=row
 if(j==='小松川JCT'&&!rev)return null
 if(j==='東海JCT'||j==='昭和島JCT'){
  if(r.code==='B-L')return (j==='昭和島JCT')===rev?'junction':null
  if(!rev)return null
 }
 return j.includes('JCT')?'junction':rampType(r,j,d,rev,row[10])
}
export function choose(host,en,launch){
 const t=(a,b)=>en?b:a
 host.innerHTML='<h3>'+t('首都圏の路線','Expressway network')+' · '+roadCount+'</h3><input id="search" placeholder="'+t('路線・IC・JCT・駅を検索','Road, IC, JCT or station')+'"><select id="roads" size="5"></select><canvas width="900" height="310"></canvas><label>'+t('逆方向','Reverse')+'<input type="checkbox" id="reverse"></label><label>'+t('開始地点','Start')+'<select id="begin"></select></label><button id="launch">'+t('この路線を走る　→','Start route　→')+'</button>'
 const $=id=>host.querySelector('#'+id),list=$('roads'),flip=$('reverse'),begin=$('begin')
 function update(){
  const r=network[list.value],g=host.querySelector('canvas').getContext('2d')
  g.clearRect(0,0,900,310);begin.innerHTML='';$('launch').disabled=!r
  if(!r)return
  begin.add(new Option(t('全区間','Entire road'),0))
  for(const e of flip.checked?[...r.ev].reverse():r.ev)if(access(r,e,flip.checked))begin.add(new Option(e[1+en]+' · '+e[5+en]+t('駅',' Station'),Math.max(0,(flip.checked?(r.path.length-1)*25-e[0]:e[0])-350)))
  const xs=r.path.map(p=>p[0]),ys=r.path.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,k=Math.min(820/w,240/h)
  const X=a=>450+(a-x-w/2)*k,Y=a=>155+(a-y-h/2)*k
  function line(p,c,b){g.beginPath();for(const [i,j] of p)g.lineTo(X(i),Y(j));g.strokeStyle=c;g.lineWidth=b;g.stroke()}
  drawHighways(g,X,Y,k)
  line(r.path,'#55e8f5',6)
  const [a,b]=r.path.at(flip.checked?-1:0);g.fillStyle='#d4ff36';g.beginPath();g.arc(X(a),Y(b),11,0,7);g.fill()
  g.fillStyle='white';g.font='bold 23px Arial';g.fillText('↑ N',10,27)
 }
 function filter(){
  const q=$('search').value.trim().toLowerCase();list.innerHTML=''
  network.forEach((r,i)=>{if(i>=roadCount)return;if([r.code,r.ja,r.en,r.code.startsWith('E16')?'横横 よこよこ Yokoyoko':'',r.code==='B'?'Wangan 湾岸 首都高湾岸線':'',...r.ev.flat()].join(' ').toLowerCase().includes(q))list.add(new Option((r.group?'':'首都高 ')+(label(r))+'　'+(en?r.en:r.ja)+(r.code==='Y'?(en?' (historic)':'（通行止め前）'):'')+'　'+((r.path.length-1)/40).toFixed(1)+' km',i))})
  list.selectedIndex=0;update()
 }
 $('search').oninput=filter;flip.onchange=list.onchange=update
 $('launch').onclick=()=>launch(+list.value,flip.checked,+begin.value)
 filter()
 onHighways(()=>{const chosen=begin.value;update();begin.value=chosen})
}
export function prepare(i,rev,paths,names,lessons,stops){
 const r=network[i],len=(r.path.length-1)*25
 paths[6]=direction(r,rev)
 names[11]=lessons[6]=[label(r)+' '+r.ja,label(r)+' '+r.en]
 stops.length=16
 if(r===rotary)return rotaryEvents()
 if(r.access)return r.access.signs.map(e=>e.slice())
 return r.ev.filter(row=>access(r,row,rev)).map(([d,j,e,x,z,s,a,rail,m,b,ramps])=>{
 const n=stops.push([x/3,z/3,s,a])-1
 const dirs=['東','南東','南','南西','西','北西','北','北東'],eng=['E','SE','S','SW','W','NW','N','NE']
 const kind=rampType(r,j,d,rev,ramps)
 const branch=junction(r,j,network,label)
 const type=branch?'junction':kind
 const site=entranceInfo(r.code,j,d,rev,type)
 const [jp,en]=branch||({entry:['入口・本線合流','Entry / Merge'],exit:['出口・一般道','Exit / Local road'],both:['出口・入口合流','Exit / Merge'],rest:['休憩施設','Rest area'],link:['路線接続','Road link']}[type])
 if(!r.group&&!branch&&['entry','exit','both'].includes(type)&&!/[出入]口/.test(j)){
  j+=type==='both'?' 出入口':type==='entry'?' 入口':' 出口'
  e+=type==='both'?' Entry/Exit':type==='entry'?' Entry':' Exit'
 }
 if(site?.number){j=site.number+' '+j;e=site.number+' '+e}
 const info=ramps?'　入口 '+ramps[0]+' / 出口 '+ramps[1]:''
 const tr=v=>v.replaceAll('内回り','inner').replaceAll('外回り','outer').replaceAll('上り','inbound').replaceAll('下り','outbound').replaceAll('東行き','east').replaceAll('西行き','west').replaceAll('北行き','north').replaceAll('南行き','south').replaceAll('、',', ')
 return [rev?len-d:d,j,e,label(r),n,rail+'・駅の'+dirs[b]+' 約'+m+'m'+info,eng[b]+' of station · '+m+' m'+(ramps?' · Entry '+tr(ramps[0])+' / Exit '+tr(ramps[1]):''),site?.etc?(type==='both'?'出入口・入口はETC専用':'ETC専用入口・本線合流'):jp,site?.etc?(type==='both'?'Exit / ETC-only entry':'ETC-only entry · Merge'):en,type,site]
 }).sort((a,b)=>a[0]-b[0])
}

// Launch just before the landmark rather than having the player hunt for it.
export function quickRoutes(en,launch,demo=false){
 const box=document.createElement('section')
 box.innerHTML='<h3>'+(en?'Featured drives':'路線・エリアから走る')+'</h3><div class="loopGrid"></div>'
 for(const [code,ja,english,place,rev=false,archive=false] of [
  ...hakoLinks.map(r=>[r.code,r.ja,r.en,0]),
  ['HR','箱崎ロータリー・PAに停車して一周','Hakozaki rotary · one lap with PA stop',0],
  ['2','東京タワーを右手に一ノ橋へ','Tokyo Tower on the right · Ichinohashi',4900,true],
  ['6M','スカイツリーと向島','Skytree · Mukojima',2625,true],
  ['11','芝浦 → レインボーブリッジ','Shibaura → Rainbow Bridge',875],
  ['B','トンネルを抜けてお台場・フジテレビへ','Tunnel exit → Odaiba · Fuji TV',43000],
  ['B','横浜ベイブリッジ → 鶴見つばさ橋','Yokohama Bay → Tsurumi Tsubasa',15800],
  ['B','本牧ふ頭 → 大黒','Honmoku → Daikoku','本牧ふ頭'],
  ['CA','海ほたる → 木更津','Umihotaru → Kisarazu','海ほたるPA'],
  ['B','湾岸線','Bayshore'],['E83','第三京浜','Daisan Keihin'],
  ['E16','横横・横浜横須賀道路','Yokohama–Yokosuka'],['E17','練馬 → 大泉','Nerima → Oizumi'],
  ...demo?[]:[['5','竹橋JCT（上り）左 銀座 ／ 右 新宿','Takebashi · L Ginza / R Shinjuku','竹橋JCT',true]],
  ...demo?[]:[['C1','竹橋 → 神田橋 → 八重洲線（通行止め前）','Takebashi → Kandabashi → Yaesu (historic)','神田橋JCT',true,true]],
  ['C1','トンネル → 竹橋（外回り）','Tunnel → Takebashi (outer)','竹橋JCT',true],
  ...demo?[]:[['C1','神田橋 → 江戸橋 → 箱崎','Kandabashi → Edobashi → Hakozaki','江戸橋JCT',true]],
  ...demo?[]:[['6M','上り　箱崎 → 江戸橋 → 銀座・神田橋','Inbound · Hakozaki → Edobashi → C1','箱崎JCT',true]],
  ...demo?[]:[['6M','江戸橋 上り → 銀座・神田橋','Edobashi inbound → Ginza / Kandabashi',(network.find(r=>r.code==='6M').path.length-1)*25-700,true]],
  ...demo?[]:[
   ['C1','銀座 → 江戸橋 → 上野・箱崎','Ginza → Edobashi → Ueno / Hakozaki',(network.find(r=>r.code==='C1').path.length-1)*25-1500],
   ['C2','小松川 外回り → 京葉道路・葛西','Komatsugawa outer → Keiyo / Kasai',49200,true],
   ['7','小松川 上り → 堀切・両国','Komatsugawa inbound → Horikiri / Ryogoku',2950,true],
   ['6M','新荒川橋 → 堀切 → 小菅・四つ木','Shin-Arakawa → Horikiri → Kosuge / Yotsugi','堀切JCT'],
   ['C2','小菅 外回り → 堀切・三郷','Kosuge outer → Horikiri / Misato','小菅JCT',true],
   ['C2','堀切 外回り → 四つ木・銀座','Horikiri outer → Yotsugi / Ginza',43400,true],
   ['C2','堀切 内回り → 銀座・小菅','Horikiri inner → Ginza / Kosuge','堀切JCT'],
   ['C2','小菅 内回り → 江北・三郷','Kosuge inner → Kohoku / Misato',12200],
   ['6S','小菅 上り → 堀切・江北','Kosuge inbound → Horikiri / Kohoku','小菅JCT',true],
   ['C2','扇大橋付近 本線 → 江北 → 東池袋・川口','Ogi-ohashi mainline → Kohoku → Higashi-ikebukuro / Kawaguchi',18100],
   ['C2','江北 外回り → 川口・葛西','Kohoku outer → Kawaguchi / Kasai',36500,true],
   ['S1','江北 上り → 葛西・東池袋','Kohoku inbound → Kasai / Higashi-ikebukuro',11100,true],
   ['C2','板橋 内回り → 熊野町・大宮','Itabashi inner → Kumanocho / Omiya','板橋JCT'],
   ['C2','熊野町 外回り → 板橋 → 大宮・江北','Kumanocho outer → Omiya / Kohoku','熊野町JCT',true],
   ['5','熊野町 下り → 板橋 → 大宮・江北','Kumanocho outbound → Omiya / Kohoku','熊野町JCT'],
   ['5','板橋 上り → 江北・熊野町','Itabashi inbound → Kohoku / Kumanocho','板橋JCT',true],
   ['C2','西新宿 内回り → 大橋・高井戸','Nishi-shinjuku inner → Ohashi / Takaido','西新宿JCT'],
   ['C2','西新宿 外回り → 池袋・高井戸','Nishi-shinjuku outer → Ikebukuro / Takaido','西新宿JCT',true],
   ['4','西新宿 上り → 池袋・東名・都心','Nishi-shinjuku inbound → Ikebukuro / Tomei / C1','西新宿JCT',true],
   ['C2','大橋 内回り → 用賀・渋谷','Ohashi inner → Yoga / Shibuya','大橋JCT'],
   ['C2','大橋 外回り → 用賀・渋谷','Ohashi outer → Yoga / Shibuya','大橋JCT',true],
   ['3','大橋 上り → 大井・新宿','Ohashi inbound → Oi / Shinjuku','大橋JCT',true],
   ['3','大橋 下り → 大井・新宿','Ohashi outbound → Oi / Shinjuku','大橋JCT'],
   ['C2','大井 内回り → 有明・横浜','Oi inner → Ariake / Yokohama','大井JCT'],
   ['B','大井 東行き → 新宿・芝浦・有明','Oi east → Shinjuku / Shibaura / Ariake','大井JCT'],
   ['B','大井 西行き → 新宿・横浜','Oi west → Shinjuku / Yokohama','大井JCT',true],
   ['C1','浜崎橋 内回り → 銀座・羽田','Hamazakibashi inner → Ginza / Haneda','浜崎橋JCT'],
   ['C1','浜崎橋 外回り → 羽田・芝公園','Hamazakibashi outer → Haneda / Shibakoen','浜崎橋JCT',true],
   ['1H','浜崎橋 上り → 芝公園・銀座','Hamazakibashi inbound → Shibakoen / Ginza','浜崎橋JCT',true],
   ['1H','昭和島 上り → 湾岸線・都心環状','Showajima inbound → Bayshore / C1',1650,true],
   ['B','東海 西行き → 羽田線・空港中央','Tokai west → Haneda Line / Airport',22800,true],
   ['1H','芝浦 下り → 台場・羽田','Shibaura outbound → Daiba / Haneda','芝浦JCT'],
   ['11','芝浦 上り → 浜崎橋','Shibaura inbound → Hamazakibashi','芝浦JCT',true],
   ['11','有明 下り → 葛西・大井','Ariake outbound → Kasai / Oi','有明JCT'],
   ['10','東雲 下り → 葛西・大井','Shinonome outbound → Kasai / Oi','東雲JCT'],
   ['B','有明 東行き → 台場','Ariake east → Daiba','有明JCT'],
   ['B','有明 西行き → 台場','Ariake west → Daiba','有明JCT',true],
   ['B','東雲 東行き → 豊洲','Shinonome east → Toyosu','東雲JCT'],
   ['B','東雲 西行き → 豊洲','Shinonome west → Toyosu','東雲JCT',true],
   ['C1','一ノ橋 内回り → 芝公園・目黒','Ichinohashi inner → Shibakoen / Meguro','一ノ橋JCT'],
   ['C1','一ノ橋 外回り → 目黒・谷町','Ichinohashi outer → Meguro / Tanimachi','一ノ橋JCT',true],
   ['2','一ノ橋 目黒線上り → 谷町・芝公園','Meguro inbound → Tanimachi / Shibakoen','一ノ橋JCT',true],
   ['C1','谷町 内回り → 芝公園・渋谷','Tanimachi inner → Shibakoen / Shibuya','谷町JCT'],
   ['C1','谷町 外回り → 渋谷・霞が関','Tanimachi outer → Shibuya / Kasumigaseki','谷町JCT',true],
   ['3','谷町 渋谷線上り → 霞が関・芝公園','Shibuya inbound → Kasumigaseki / Shibakoen','谷町JCT',true],
   ['C1','三宅坂 内回り → 霞が関・新宿','Miyakezaka inner → Kasumigaseki / Shinjuku','三宅坂JCT'],
   ['C1','三宅坂 外回り → 新宿・竹橋','Miyakezaka outer → Shinjuku / Takebashi','三宅坂JCT',true],
   ['4','三宅坂 新宿線上り → 竹橋・霞が関','Shinjuku inbound → Takebashi / Kasumigaseki','三宅坂JCT',true],
   ['B','有明 → 辰巳第一PA・箱崎','Ariake → Tatsumi No.1 PA / Hakozaki','辰巳JCT'],
   ['B','新木場 → 辰巳第二PA・箱崎','Shinkiba → Tatsumi No.2 PA / Hakozaki','辰巳JCT',true],
   ['9','辰巳 → 千葉・横浜','Tatsumi → Chiba / Yokohama','辰巳JCT'],
   ['6M','両国 → 向島・錦糸町','Ryogoku → Mukojima / Kinshicho','両国JCT'],
   ['7','小松川線上り → 両国 → 箱崎','Komatsugawa → Ryogoku → Hakozaki','両国JCT',true],
   ['1U','上野線上り → 江戸橋 → 銀座','Ueno inbound → Edobashi → Ginza','江戸橋JCT',true],
   ['9','深川線上り → 箱崎 → 江戸橋・両国','Fukagawa → Hakozaki → Edobashi / Ryogoku','箱崎JCT',true]],
  ['6M','箱崎 → 両国','Hakozaki → Ryogoku','箱崎JCT'],
  ['C1',demo?'竹橋JCT':'竹橋JCT　左 C1 ／ 右 5',demo?'Takebashi JCT':'Takebashi · L C1 / R 5','竹橋JCT'],['B','葛西JCT','Kasai JCT','葛西JCT'],
  ['C2','荒川・五色桜大橋','Arakawa · Goshikizakura',18200],
  ['E83','多摩川・新多摩川橋','Tama · Shin-Tamagawa',0],
  ['K1','鶴見川・鶴見大橋','Tsurumi · Tsurumi Ohashi',8300],
  ['E14','江戸川・江戸川大橋','Edo · Edogawa Ohashi',0],
  ['E16B','金沢支線 → 並木','Kanazawa → Namiki']
 ]){
  const i=network.findIndex(r=>r.code===code),r=network[i]
  const marker=typeof place==='string'?r.ev.find(e=>e[1]===place)[0]:0
  const approach=code==='B'&&['有明JCT','東雲JCT'].includes(place)?1050:rev?2050:1300
  const start=typeof place==='number'?place:rev?(r.path.length-1)*25-marker-approach:Math.max(0,marker-approach)
  const button=document.createElement('button')
  button.style.cssText='font-size:14px;padding:10px 3px'
  button.innerHTML='<b style="color:var(--lime)">'+label(r)+'</b>　'+(en?english:ja)
  if(demo)preview(button,r.path,rev,start,25)
  button.onclick=()=>launch(i,rev,start,archive)
  box.lastChild.append(button)
 }
 const practices=mergeApproaches(network)
 const practice=document.createElement('details')
 practice.className='merges'
 practice.innerHTML='<summary>'+(en?'Entrance merges · '+practices.length+' approaches':'入口からの合流を覚える　'+practices.length+'地点')+'</summary><div class="loopGrid"></div>'
 if(demo)practice.querySelector('summary').after(document.createTextNode(en?'First 650 m · up to 60 km/h':'最初の650 mは上限60 km/h'))
 for(const {code,name,english,rid,reverse,start,stationJa,stationEn} of practices){
  const b=document.createElement('button')
  const dir=code==='C1'||code==='C2'?(reverse?['外回り','Outer']:['内回り','Inner'])
   :code==='B'?(reverse?['西行き','Westbound']:['東行き','Eastbound'])
   :reverse?['上り','Inbound']:['下り','Outbound']
  b.textContent=code+'　'+(en?english+' · '+dir[1]:name+'入口　'+dir[0])
  const nearby=document.createElement('small')
  nearby.textContent=en?'Near '+stationEn+' Station':stationJa+'駅付近'
  b.append(nearby)
  if(demo){
   const path=network[rid].path
   const i=start/25
   const local=reverse?path.slice(Math.max(0,path.length-i-41),path.length-i):path.slice(i,i+41)
   preview(b,local,reverse)
  }
  b.onclick=()=>launch(rid,reverse,start,false,true)
  practice.lastChild.append(b)
 }
 box.querySelector('h3').after(practice)
 if(!demo){
  const parking=document.createElement('details')
  parking.className='merges'
  const lessons=parkingLessons(network)
  const heading=en?'PA access · '+lessons.length+' approaches':'PAへの進入と本線復帰　'+lessons.length+'方向'
  parking.innerHTML='<summary>'+heading+'</summary><div class="loopGrid"></div>'
  parking.querySelector('summary').after(document.createTextNode(en?'Keep far left before the PA. Assisted return.':'分岐前に左端に寄せると、場内走行と本線復帰を補助します。'))
  for(const {code,rid,reverse,name,english,start} of lessons){
   const b=document.createElement('button')
   b.textContent=code+'　'+(en?english+(reverse?' · Inbound':' · Outbound'):name+(reverse?' 上り':' 下り'))
   b.onclick=()=>launch(rid,reverse,start)
   parking.lastChild.append(b)
  }
  practice.after(parking)
 }
 return box
}
