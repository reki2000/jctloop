import {pointLabel} from './street-areas.js'
import {urayasuStart} from './parking.js'
import {network,roadCount,hakoLinks,label,access} from './network.js'
import {roadGroups,junctions,sights,directionName,approachStart} from './courses.js'
import {tourPlaces,tourStopsBy} from './grand-tour.js'
import {parkingLessons} from './rest.js'
import {mergeApproaches} from './merge-practice.js'
import {rotary} from './hakozaki.js'
import {W,events} from './routes.js'
import {routeMap} from './previews.js'

// One card per course. The first press opens it; the direction, the starting
// point and the start button appear inside.
// ways: [{name, detail, path, grid, spacing, starts:[[text, metres]], go(start)}]
let open=null
function card(en,{title,note,ways,extra}){
 const box=document.createElement('section')
 box.className='course'
 box.innerHTML='<button class="courseHead" aria-expanded="false"><canvas width="300" height="168" aria-hidden="true"></canvas><span><b></b><small></small></span></button>'+
  '<div class="coursePick" hidden><div class="ways" role="group"></div></div>'
 const head=box.firstChild,pick=box.lastChild,buttons=pick.firstChild
 head.querySelector('b').textContent=title
 head.querySelector('small').textContent=note||''
 const list=document.createElement('select'),from=document.createElement('label'),go=document.createElement('button')
 from.append(en?'Start':'開始地点',list)
 go.className='courseGo';go.textContent=en?'▶  Drive':'▶　走る'
 let way=ways[0]
 const redraw=routeMap(head.querySelector('canvas'))
 const show=()=>{const {path,spacing,grid,sections}=way.map();redraw(path,+list.value||0,spacing,grid,sections)}
 function choose(next){
  way=next
  for(const [i,b] of [...buttons.children].entries())b.setAttribute('aria-pressed',String(ways[i]===way))
  list.replaceChildren(...way.starts().map(([text,m])=>new Option(text,m)))
  from.hidden=list.length<2
  show()
 }
 for(const w of ways){
  const b=document.createElement('button')
  b.innerHTML='<b></b><small></small>'
  b.firstChild.textContent=w.name;b.lastChild.textContent=w.detail||''
  b.onclick=()=>choose(w)
  buttons.append(b)
 }
 buttons.hidden=ways.length<2
 list.onchange=show
 go.onclick=()=>way.go(+list.value||0)
 if(extra)pick.append(extra(()=>choose(way)))
 pick.append(from,go)
 function fold(shut){
  pick.hidden=shut
  box.classList.toggle('open',!shut)
  head.setAttribute('aria-expanded',String(!shut))
 }
 head.onclick=()=>{
  if(!pick.hidden){fold(true);open=null;return}
  open?.(true);open=fold
  fold(false);box.scrollIntoView({block:'nearest'})
 }
 choose(way)
 return box
}

function group(title,make,shown=false){
 const box=document.createElement('details')
 box.className='courses'
 box.innerHTML='<summary></summary><div class="courseGrid"></div>'
 box.firstChild.textContent=title
 // Maps are drawn when a group is first opened.
 let made=false
 const fill=()=>{if(box.open&&!made){made=true;box.lastChild.append(...make())}}
 box.ontoggle=fill;box.open=shown;fill()
 return box
}

const strip=s=>s.replace(/JCT.*|IC$|SIC$/,'').replace(/^.*\//,'')
const total=r=>(r.path.length-1)*25
function roadCard(en,rid,start,known,note){
 const r=network[rid],n=en?1:0,ring=r.code==='C1'||r.code==='C2'||r.code==='H1'
 const ends=known||[strip(r.ev[0]?.[1]||''),strip(r.ev.at(-1)?.[1]||''),strip(r.ev[0]?.[2]||''),strip(r.ev.at(-1)?.[2]||'')]
 const [a,b]=en?ends.slice(2):ends
 const ways=(r.oneWay||r.forwardOnly?[false]:[false,true]).map(reverse=>({
  name:directionName(r.code,reverse)[n],
  detail:ring?'':reverse?b+' → '+a:a+' → '+b,
  map:()=>({path:reverse?r.path.slice().reverse():r.path,spacing:25,grid:'network'}),
  starts:()=>[[en?(ring?'Whole loop':'Entire road'):ring?'一周':'全区間',0],
   ...(r.code==='B'?[[en?'★ Urayasu exit and return':'★ 浦安出入口・本線復帰',urayasuStart(r,reverse)]]:[]),
   ...(sights[r.code]||[]).filter(s=>s[3]===reverse).map(s=>['★ '+s[n],s[2]]),
   ...(reverse?[...r.ev].reverse():r.ev).filter(e=>access(r,e,reverse))
    .map(e=>[pointLabel(e,n),Math.max(0,(reverse?total(r)-e[0]:e[0])-350)])],
  go:m=>start({rid,reverse,start:m})
 }))
 return card(en,{title:en?label(r)+' · '+r.en:/^\d/.test(r.ja)?r.ja:label(r)+'　'+r.ja,note:(note?note+' · ':'')+(total(r)/1000).toFixed(1)+' km',ways})
}
const find=code=>network.findIndex(r=>r.code===code)

function tourCards(en,tours,start){
 const t=(a,b)=>en?b:a
 const km=c=>(c.length/1000).toFixed(1)+' km'
 // Planning a tour takes a while, so each direction is planned once.
 const way=(name,detail,make)=>{
  let course
  const tour=()=>course??=make()
  return {name,detail,map:()=>({path:tour().path,sections:tour().sections,spacing:25,grid:'network'}),starts:()=>[],go:()=>start({tour:tour()}),tour,reset(){course=null}}
 }
 // The complete course is planned from a start and a place to see first.
 const pick=tours.choice,full=way('','',()=>tours.grand(pick.from,pick.via))
 const extra=refresh=>{
  const box=document.createElement('div'),info=document.createElement('p')
  const tell=()=>{
   const {length,called}=full.tour(),stop=tourStopsBy.find(p=>p.key===pick.via)
   const total=(length/1000).toFixed(0)+' km',first=called?(called/1000).toFixed(1)+' km':''
   info.textContent=t('全長 ','Total ')+total+(first?t('　'+stop.ja+'まで ',' · '+stop.en+' after ')+first:'')
  }
  function field(text,places,key,none){
   const row=document.createElement('label'),list=document.createElement('select')
   if(none)list.add(new Option(none,''))
   for(const p of places)list.add(new Option(t(p.ja,p.en),p.key))
   list.value=pick[key]||'';row.append(text,list);box.append(row)
   list.onchange=()=>{pick[key]=list.value||null;full.reset();tell();refresh()}
  }
  field(t('出発・帰着','Start and finish'),tourPlaces.filter(p=>!p.through),'from')
  field(t('最初に最短で向かう先','Head straight for'),tourStopsBy,'via',t('指定なし','Anywhere'))
  box.append(info);tell()
  return box
 }
 const pair=(title,note,ways)=>card(en,{title,note:note+' · '+km(ways[0].tour()),ways})
 return [
  pair(t('東京下道　塗りつぶし周回','Tokyo streets · Coverage loop'),t('一般道24路線・新橋発着','24 streets · Shimbashi'),[
   way(t('新橋発着','From Shimbashi'),'',()=>tours.regional(false))]),
  pair(t('東京・横浜　高速＋下道 塗りつぶし周回','Tokyo & Yokohama · Coverage loop'),t('高速・一般道58路線・新橋発着','58 roads · Shimbashi'),[
   way(t('新橋発着','From Shimbashi'),'',()=>tours.regional(true))]),
  pair(t('大阪　塗りつぶし周回','Osaka · Coverage loop'),t('阪神高速と近畿道','Hanshin and Kinki expressways'),[
   way(t('西船場JCT発着','From Nishi-Semba JCT'),'',()=>tours.osaka())]),
  card(en,{title:t('C1 + C2　全線制覇','C1 + C2 · Every road'),
   note:t('両環状と連絡路を双方向とも走って戻る','Both loops and the roads between, both ways'),ways:[full],extra}),
  pair(t('C1 ⇄ C2　湾岸ショート','C1 ⇄ C2 · Bay sprint'),t('台場・辰巳・箱崎','Daiba · Tatsumi · Hakozaki'),[
   way(t('台場 → 箱崎','Daiba → Hakozaki'),'',()=>tours.make()),
   way(t('箱崎 → 台場','Hakozaki → Daiba'),'',()=>tours.make(['H+E','E-H']))]),
  pair(t('C1 ⇄ C2　堀切・池袋','C1 ⇄ C2 · Horikiri and Ikebukuro'),t('6号・5号を経由','Via Routes 6 and 5'),[
   way(t('堀切 → 熊野町','Horikiri → Kumanocho'),'',()=>tours.horikiri(true,false)),
   way(t('板橋 → 堀切','Itabashi → Horikiri'),'',()=>tours.horikiri(false,false))]),
  pair(t('C1 ⇄ C2　堀切・湾岸','C1 ⇄ C2 · Horikiri and the bay'),t('6号・11号を経由','Via Routes 6 and 11'),[
   way(t('堀切 → 有明','Horikiri → Ariake'),'',()=>tours.horikiri(true,true)),
   way(t('有明 → 堀切','Ariake → Horikiri'),'',()=>tours.horikiri(false,true))])
 ]
}

function hakataCard(en,start){
 const n=en?1:0,length=(W.length-1)*75
 const ways=[false,true].map(reverse=>({
  name:en?(reverse?'To Tokyo':'To Hakata'):reverse?'東京ゆき':'博多ゆき',
  detail:en?(reverse?'Hakata → Tokyo IC':'Tokyo IC → Hakata'):reverse?'博多駅 → 東京IC':'東京IC → 博多駅',
  map:()=>({path:reverse?W.slice().reverse():W,spacing:75,grid:'west'}),
  starts:()=>[[en?'Entire road':'全区間',0],...events(5,reverse).filter(e=>e[0]>1100).map(e=>[e[1+n],e[0]-1100])],
  go:m=>start({idx:5,reverse,start:m})
 }))
 return card(en,{title:en?'Tokyo ⇄ Hakata':'東京 ⇄ 博多',note:(en?'Tomei, Meishin, Chugoku, Kyushu':'東名・名神・中国道・九州道')+' · '+Math.round(length/1000)+' km',ways})
}
function rotaryCard(en,start){
 const ways=[rotary,...hakoLinks].map(r=>({
  name:r===rotary?(en?'One lap':'一周'):(en?r.en:r.ja).split(' → ')[0],
  detail:r===rotary?'':(en?r.en:r.ja).split(' → ').slice(1).join(' → '),
  map:()=>({path:r.path,spacing:25,grid:'network'}),starts:()=>[],go:()=>start({rid:network.indexOf(r)})
 }))
 return card(en,{title:en?'Hakozaki rotary':'箱崎ロータリー',note:en?'Under Route 6, with a stop at the PA':'6号の下を回り、PAに停車',ways})
}
function junctionCard(en,[ja,english,approaches],start){
 const n=en?1:0
 const ways=approaches.map(a=>{
  const [code,reverse,to,toEn,,archive]=a,rid=find(code),r=network[rid],from=approachStart(r,ja,a)
  const path=reverse?r.path.slice().reverse():r.path
  return {name:label(r)+' '+directionName(code,reverse)[n],detail:'→ '+(en?toEn:to),
   map:()=>({path:path.slice(from/25|0,(from/25|0)+130),spacing:25,grid:'network'}),
   starts:()=>[],go:()=>start({rid,reverse,start:from,archive})}
 })
 return card(en,{title:en?english+' JCT':ja+'JCT',note:en?approaches.length+' approaches':approaches.length+'方向から',ways})
}
function lessonButton(en,text,small,go){
 const b=document.createElement('button')
 b.className='lesson';b.textContent=text
 if(small){const s=document.createElement('small');s.textContent=small;b.append(s)}
 b.onclick=go
 return b
}

export function courseMenu(en,tours,start){
 const t=(a,b)=>en?b:a,box=document.createElement('section'),n=en?1:0
 const title=document.createElement('h3')
 title.textContent=t('コース','Courses')
 open=null
 box.append(title,group(t('環状線を周回','Loops'),()=>[
  roadCard(en,find('C1'),start),roadCard(en,find('C2'),start),...tours?tourCards(en,tours,start):[]],true))
 for(const {ja,en:english,roads} of roadGroups)box.append(group(t(ja,english),()=>roads.map(([code,a,b,c,d,note,noteEn])=>
  roadCard(en,find(code),start,[a,b,c,d],t(note,noteEn)))))
 box.append(group(t('長距離','Long distance'),()=>[roadCard(en,find('ALPS'),start,['三宅坂','練馬','Miyakezaka','Nerima']),hakataCard(en,start)]))
 if(!tours)box.append(group(t('JCTを選んで分岐を練習　'+junctions.length+'か所','Junctions · '+junctions.length),()=>[
  ...junctions.map(j=>junctionCard(en,j,start)),rotaryCard(en,start)]))
 const merges=mergeApproaches(network)
 box.append(group(t('入口からの合流を練習　'+merges.length+'か所','Entrance merges · '+merges.length),()=>merges.map(m=>
  lessonButton(en,m.code+'　'+t(m.name+'入口','')+(en?m.english+' · ':'　')+directionName(m.code,m.reverse)[n],
   t(m.stationJa+'駅付近','Near '+m.stationEn+' Station'),()=>start({rid:m.rid,reverse:m.reverse,start:m.start,lesson:true})))))
 if(!tours){
  const lessons=parkingLessons(network)
  box.append(group(t('PAへの進入と本線復帰　'+lessons.length+'か所','Parking areas · '+lessons.length),()=>lessons.map(p=>
   lessonButton(en,p.code+'　'+t(p.name,p.english)+'　'+directionName(p.code,p.reverse)[n],
    t('分岐前に左端へ寄せる','Keep far left before it'),()=>start({rid:p.rid,reverse:p.reverse,start:p.start})))))
 }
 box.append(group(t('全'+roadCount+'路線から探す','All '+roadCount+' routes'),()=>[search(en,start)]))
 return box
}

function search(en,start){
 const box=document.createElement('div'),find=document.createElement('input'),list=document.createElement('select')
 box.className='courseSearch'
 find.id='search';find.placeholder=en?'Road, IC, JCT or station':'路線・IC・JCT・駅を検索'
 list.id='roads';list.size=5
 const slot=document.createElement('div')
 function update(){
  slot.replaceChildren(...list.value===''?[]:[roadCard(en,+list.value,start)])
  open=null;slot.querySelector('.courseHead')?.click()
 }
 function filter(){
  const q=find.value.trim().toLowerCase();list.replaceChildren()
  network.forEach((r,i)=>{
   if(i>=roadCount)return
   const words=[r.code,r.ja,r.en,r.code.startsWith('E16')?'横横 よこよこ Yokoyoko':'',r.code==='B'?'Wangan 湾岸 首都高湾岸線':'',...r.ev.flat()]
   if(!words.join(' ').toLowerCase().includes(q))return
   const past=r.code==='Y'?(en?' (historic)':'（通行止め前）'):''
   list.add(new Option((r.group?'':'首都高 ')+label(r)+'　'+(en?r.en:r.ja)+past+'　'+(total(r)/1000).toFixed(1)+' km',i))
  })
  list.selectedIndex=0;update()
 }
 find.oninput=filter;list.onchange=update
 box.append(find,list,slot)
 filter()
 return box
}
