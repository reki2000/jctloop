import {westernSites} from './western-junctions.js'
// Approximate 25 m chainages from GSI road junctions, with nearest N02-23 railway stations.
export const interchanges={
 E16B:[
  [475,"金沢自然公園IC","Kanazawa-Park IC",-11604,37378,"金沢文庫","Kanazawa-Bunko","本線",2278,5,null],
  [2775,"堀口能見台IC","Horiguchi-Nokendai IC",-10930,35458,"能見台","Nokendai","本線",635,3,null],
 ],
 E16:[
  [2800,"別所IC","Bessho IC",-13939,30058,"上大岡","Kamiooka","1号線",1634,5,null],
  [7075,"日野IC","Hino IC",-15731,33839,"港南台","Konandai","根岸線",1136,7,null],
  [8850,"港南台IC","Konandai IC",-13852,33432,"洋光台","Yokodai","根岸線",968,2,null],
  [13200,"朝比奈IC","Asahina IC",-12535,39658,"六浦","Mutsuura","逗子線",2192,5,null],
  [18700,"逗子IC","Zushi IC",-11293,42069,"京急田浦","Keikyu-Taura","本線",1147,3,null],
  [20950,"横須賀IC","Yokosuka IC",-9700,43658,"安針塚","Anjinzuka","本線",1377,3,null],
  [25900,"衣笠IC","Kinugasa IC",-8055,46941,"衣笠","Kinugasa","横須賀線",1756,2,null],
  [27600,"佐原IC","Sahara IC",-5757,47823,"北久里浜","Kita-Kurihama","久里浜線",1571,3,null],
  [31000,"浦賀IC","Uraga IC",-3809,46669,"馬堀海岸","Maborikaigan","本線",679,2,null],
 ],
 E83:[
  [2350,"京浜川崎IC","Keihin-Kawasaki IC",-10942,10277,"武蔵新城","Musashi-Shinjo","南武線",635,5,null],
  [7850,"都筑IC","Tsuzuki IC",-13028,13963,"東山田","Higashi-Yamata","4号線",907,2,null],
  [10950,"港北IC","Kohoku IC",-13609,19022,"小机","Kozukue","横浜線",1387,5,null],
  [15200,"羽沢IC","Hazawa IC",-14830,22064,"羽沢横浜国大","Hazawa-Yokohama-Kokudai","相鉄新横浜線",740,7,null],
 ],
 E14:[
  [2225,"京葉市川IC","Keiyo-Ichikawa IC",17368,-2586,"原木中山","Baraki-Nakayama","5号線東西線",1184,5,null],
  [4200,"原木IC","Baraki IC",18828,-3106,"西船橋","Nishi-Funabashi","総武線",761,3,null],
  [5675,"船橋IC","Funabashi IC",20072,-2878,"海神","Kaijin","本線",851,3,null],
  [9150,"花輪IC","Hanawa IC",22440,-1070,"船橋競馬場","Funabashi-Keibajo","本線",493,1,null],
  [12925,"幕張IC","Makuhari IC",26397,786,"京成幕張本郷","Keisei-Makuharihongo","千葉線",735,3,null],
  [15100,"武石IC","Takeishi IC",27693,2158,"京成幕張","Keisei-Makuhari","千葉線",1124,6,null],
 ],
 E82:[
  [3150,"大宮IC","Omiya IC",36161,10657,"大森台","Omoridai","千原線",2619,0,null],
  [7450,"高田IC","Takada IC",41973,14763,"誉田","Honda","外房線",2894,6,null],
  [11450,"中野IC","Nakano IC",47044,16550,"土気","Toke","外房線",4565,6,null],
 ],
 E85:[
  [1525,"厚木西IC","Atsugi-Nishi IC",-36729,29108,"愛甲石田","Aiko-Ishida","小田原線",619,0,null],
  [5650,"伊勢原IC","Isehara IC",-39477,31514,"伊勢原","Isehara","小田原線",1964,1,null],
  [9150,"平塚IC","Hiratsuka IC",-42794,33239,"鶴巻温泉","Tsurumaki-Onsen","小田原線",3266,1,null],
  [15400,"大磯IC","Oiso IC",-44639,42328,"二宮","Ninomiya","東海道線",2560,7,null],
  [18625,"二宮IC","Ninomiya IC",-44639,42328,"二宮","Ninomiya","東海道線",1999,5,null],
  [25375,"小田原東IC","Odawara-Higashi IC",-51593,44879,"鴨宮","Kamonomiya","東海道線",1471,5,null],
  [30450,"荻窪IC","Ogikubo IC",-56186,48147,"風祭","Kazamatsuri","鉄道線",1446,7,null],
 ],
 E81:[
  [5100,"徳次郎IC","Tokujiro IC",-1593,-111715,"下野大沢","Shimotsuke-Osawa","日光線",7994,0,null],
  [11525,"大沢IC","Osawa IC",-1593,-111715,"下野大沢","Shimotsuke-Osawa","日光線",2094,0,null],
  [15700,"土沢IC","Dosawa IC",-1593,-111715,"下野大沢","Shimotsuke-Osawa","日光線",2238,5,null],
 ],
 E83Y:[
  [1100,"常盤台IC","Tokiwadai IC",-14808,24008,"和田町","Wadamachi","相鉄本線",963,7,null],
  [2250,"峰岡IC","Mineoka IC",-14808,24008,"和田町","Wadamachi","相鉄本線",338,1,null],
  [5525,"今井IC","Imai IC",-17511,27749,"東戸塚","Higashi-Totsuka","東海道線",1459,6,null],
  [6875,"川上IC","Kawakami IC",-17511,27749,"東戸塚","Higashi-Totsuka","東海道線",444,5,null],
  [7450,"上矢部IC","Kamiyabe IC",-17511,27749,"東戸塚","Higashi-Totsuka","東海道線",770,4,null],
 ],
 E84:[
  [4350,"茅ヶ崎中央IC","Chigasaki-Chuo IC",-31690,35897,"香川","Kagawa","相模線",654,2,null],
  [6800,"茅ヶ崎西IC","Chigasaki-Nishi IC",-31042,38776,"茅ヶ崎","Chigasaki","相模線",1997,4,null],
 ],
}

// Junction names sometimes combine IC and JCT in a single N06 record.
// Use explicit link groups to avoid treating parallel route sections as ramps.
const connections=[
 ['江戸橋','C1 1U 6M'],['神田橋','C1 Y'],['竹橋','C1 5'],['三宅坂','C1 4'],['谷町','C1 3'],['一ノ橋','C1 2'],
 ['浜崎橋','C1 1H'],['汐留','C1 Y'],['京橋','C1 8'],['小松川','C2 7'],['堀切','C2 6M'],['小菅','C2 6S'],
 ['江北','C2 S1'],['板橋 熊野町','C2 5'],['西新宿','C2 4'],['大橋','C2 3'],['大井','B C2 1-L'],
 ['有明','B 11'],['東雲','B 10'],['辰巳','B 9'],['葛西','B C2'],['芝浦','1H 11'],['昭和島','1H B-L'],
 ['美女木','5 S5 C3'],['箱崎','6M 9'],['両国','6M 7'],['三郷','C3 E6 6S'],['本牧','B K3'],['大黒','B K5'],
 ['川崎浮島','B CA K6'],['東海','B B-L'],['大師','K1 K6'],['生麦','K1 K5 K7'],['金港','K1 K2'],['石川町','K1 K3'],
 ['横浜港北','K7 E83'],['川口','C3 E4 S1'],['大泉','C3 E17'],['京葉','C3 E14'],['高谷','C3 E51'],['茅ヶ崎','C4 E84'],
 ['海老名南','C4 E1A'],['海老名','C4 E1'],['八王子','C4 E20'],['鶴ヶ島','C4 E17'],['久喜白岡','C4 E4'],
 ['つくば','C4 E6'],['大栄','C4 E51'],['木更津','C4E E14T CA'],['伊勢原','E1 E1A'],['御殿場','E1 E1AW'],
 ['清水','E1 E52'],['新清水','E52 E1AW'],['横浜青葉','E1 K7'],['三ヶ日','E1 E69'],['豊田','E1 E1AI'],['日進','E1 NS'],['小牧','E1 E19'],['岩舟 栃木都賀','E4 E50'],['友部','E6 E50'],['宮野木','E14 E51'],
 ['千葉東','E14 E82'],['木更津南','E14T E14K'],['狩場','E16 K3 R16'],['天保山','H4 H5 H16'],['三宝','H4 H6'],['東大阪','E26 H13'],['中之島','H1 H11'],['天神橋','H1 H12'],['西船場','H1 H13 H16'],['東船場','H1 H13'],['えびす','H1 H14'],['守口','E26 H12'],['松原','E26 H14'],['南開','H15 H17'],['三宅','H6 H14'],['湊町','H1 H15'],['阿波座','H16 H3'],['海老江','H3 H2'],['北港','H5 H2'],['藤岡','E17 E18'],['高崎','E17 E50'],
 ['大月','E20 E68'],['茨城','E50 E51N'],['成田','E51 E65'],['東金','C4E E82']
]
const links=new Map(connections.flatMap(([names,codes])=>names.split(' ').map(n=>[n,codes.split(' ')])))
const specials={
 '釜利谷':['並木・B 湾岸線','Namiki / B Bayshore'],
 'いわき':['E49 磐越道','E49 Ban-etsu'],
 '佐久小諸':['E52 中部横断道','E52 Chubu-Odan'],
 '双葉':['E52 中部横断道','E52 Chubu-Odan'],
 '早川':['箱根・熱海','Hakone / Atami'],
 '西銀座':['銀座方面','Ginza']
}

for(const {name,exits,ends} of westernSites){
 links.set(name.slice(0,-3),[Object.keys(exits)[0].slice(0,-1),Object.keys(ends)[0].slice(0,-1)])
}
export function junction(road,name,roads,label){
 const n=name.split('/').find(a=>a.includes('JCT'))?.replace('JCT','')
 if(!n)return null
 if(n==='釜利谷'&&road.code==='E16B')return ['E16 横須賀・横浜','E16 Yokosuka / Yokohama']
 if(specials[n])return specials[n]
 const here=road.code==='C2'&&['有明','東雲','辰巳'].includes(n)?'B':road.code
 const other=(links.get(n)||[]).filter(c=>c!==here).map(c=>roads.find(r=>r.code===c)).filter(Boolean)
 if(!other.length)return ['分岐','Junction']
 return ['ja','en'].map(lang=>other.map(r=>{
  const code=label(r).replace(/^(1|6)[UHMS]$/,'$1')
  if(r.code==='8')return lang==='ja'?'8 東銀座出口':'8 Higashi-Ginza'
  const text=r[lang].split(/[（・•]/)[0].replace(/^\d+号/,'').trim()
  return code+' '+text
 }).join(' / '))
}

export function rampType(r,j,d,rev,ramps){
 if(['羽沢IC','佐原IC','浦賀IC','荻窪IC','堀口能見台IC','並木IC'].includes(j))return rev?'entry':'exit'
 if(j==='伊勢原IC')return rev?'exit':'entry'
 if(j==='相模湖東出口')return rev?null:'exit'
 if(!ramps){
  if(/接続/.test(j))return 'link'
  if(/[SP]A$/.test(j))return 'rest'
  return j.includes('出口')?'exit':j.includes('入口')?'entry':'both'
 }
 const direction=['C1','C2','8'].includes(r.code)&&!(r.code==='C2'&&d>46125)
  ?['内回り','外回り']:r.code==='B'||r.code==='C2'?['東行き','西行き']:r.code==='Y'?['南行き','北行き']:['下り','上り']
 const [entry,exit]=ramps.map(v=>v.includes(direction[+rev]))
 return entry?(exit?'both':'entry'):exit?'exit':null
}
