import {project} from './geography.js'
function osaka(ja,en,kind,lon,lat,height,yaw,radius,base=-10){
 const [x,z]=project([lon,lat])
 return {...site(ja,en,kind,x,z,height,yaw,0x9a7750,radius),lon,lat,base}
}
// Network metres (east, south), height from model base, yaw east towards north.
// radius reserves space for the silhouette among generated city blocks.
function site(ja,english,kind,x,z,height,yaw,light,radius=32,halfSpan=0,rail=null){
 return {ja,english,kind,x,z,height,yaw,light,radius,halfSpan,rail}
}
export const sites=[
 osaka('万博記念公園・太陽の塔','Tower of the Sun','sun',135.532306,34.809639,70,0,105,8),
 osaka('あべのハルカス','Abeno Harukas','harukas',135.513389,34.646,300,0,72,-5),
 osaka('大阪城天守閣','Osaka Castle','osakaCastle',135.52583,34.68722,55,5,50,0),
 osaka('通天閣','Tsutenkaku','tsutenkaku',135.50611,34.65222,108,0,22),
 osaka('京セラドーム大阪','Kyocera Dome Osaka','kyocera',135.476103,34.6693,72,0,125),
 osaka('天保山大観覧車','Tempozan Ferris Wheel','wheel',135.431031,34.656166,117,25,65),
 osaka('ゲートタワービル','Gate Tower Building','gateTower',135.48954,34.69805,64,27,21,-13),
 site('羽田空港・管制塔と駐機場','Haneda Tower and Apron','airport',3180,14900,115,28,0x556f8b,210),
 site('東京ビッグサイト','Tokyo Big Sight','bigSight',4210,5590,58,30,0x6581a1,120),
 site('浦安・舞浜のホテル群','Maihama Resort Hotels','resort',11680,6660,64,32,0xbb8247,95,210),
 site('国立競技場','Japan National Stadium','stadium',-3200,275,47,15,0x927746,165),
 site('明治神宮の森','Meiji Jingu Forest','grove',-4320,440,41,-10,0,295,120),
 site('日本武道館','Nippon Budokan','budokan',275,-1510,42,12,0xb39544,67),
 site('虎ノ門ヒルズ ステーションタワー','Toranomon Hills Station Tower','toranomon',-90,1510,266,12,0x5483ad,65),
 site('三郷の物流施設群','Misato Logistics','warehouse',10300,-16400,49,8,0x657596,155,120),
 site('江戸川水門','Edogawa Sluice Gate','sluice',14100,-3500,32,36,0x516a72,35,85),
 site('JR総武線 荒川橋梁','JR Sobu Line Arakawa Bridge','jr',9420,-1770,36,22,0x864e3b,10,405,{truss:0x944439,stripe:0xffcb16}),
 site('JR常磐線 荒川橋梁','JR Joban Line Arakawa Bridge','jr',5450,-7950,36,37,0x427f78,10,405,{truss:0x388687,stripe:0x12b686}),
 site('根岸の製油所群','Negishi Refineries','refinery',-9110,29580,125,-8,0xe07f30,235),
 site('鶴見・扇島の製鉄所','Ogishima Steelworks','works',-2980,22590,132,28,0xd76f29,205),
 site('川崎・千鳥町の工場群','Chidoricho Plants','refinery',-1130,19070,105,24,0xe57825,235),
 site('本牧ふ頭の倉庫群','Honmoku Warehouses','warehouse',-6720,27850,38,85,0x765539,155,120),
 site('東扇島の物流倉庫群','Higashi-Ogishima Logistics','warehouse',-250,21170,44,28,0x776449,155,120),
 site('大井ふ頭の倉庫群','Oi Wharf Warehouses','warehouse',930,8680,42,88,0x576b87,155,120),
 site('辰巳の物流倉庫群','Tatsumi Logistics','warehouse',5040,3280,36,26,0x726044,155,120),
 site('新木場の倉庫群','Shin-Kiba Warehouses','warehouse',7840,4080,31,3,0x465c79,155,120),
 site('平和島公園の森','Heiwajima Park','grove',-790,10920,34,-64,0,135,195),
 site('大井ふ頭中央海浜公園の森','Oi Central Seaside Park','grove',-210,9570,36,-72,0,190,320),
 site('皇居・吹上御苑の森','Fukiage Gardens','grove',240,-290,39,10,0,280,170),
 site('皇居東御苑の森','Imperial Palace East Gardens','grove',940,-580,35,30,0,220,125),
 site('国会議事堂','National Diet Building','diet',-500,490,65.45,75,0xa58148,110),
 site('東京都庁第一本庁舎','Tokyo Metropolitan Government','tocho',-5270,-1075,243,5,0x4265af,80),
 site('渋谷スクランブルスクエア','Shibuya Scramble Square','scramble',-4260,2340,229.7,9,0x5286aa,58),
 site('渋谷サクラステージ','Shibuya Sakura Stage','sakura',-4450,2660,179,9,0xad6581,60),
 site('初台・東京オペラシティ','Hatsudai Tokyo Opera City','opera',-5800,-360,234,-34,0x99825a,85),
 site('笹塚・メルクマール京王笹塚','Merkmal Keio Sasazuka','sasazuka',-7480,840,93,20,0x996a46,65),
 site('白金高輪・白金ザ・スカイ','Shirokane The Sky','shirokane',-1360,3980,215,5,0xb18961,135),
 site('高輪ゲートウェイシティ','Takanawa Gateway City','gateway',-860,4960,164,-79,0x479497,85,150),
 site('東京タワー','Tokyo Tower','tokyo',-402,2374,333,-28,0xff4a07),
 site('東京スカイツリー','Tokyo Skytree','skytree',5505,-3345,634,5,0x387edf),
 site('フジテレビ','Fuji TV','fuji',2212,5890,123.45,32,0x30455c),
 site('コクーンタワー','Cocoon Tower','cocoon',-4803,-1317,203.65,5,0x445577),
 site('御殿山トラストタワー','Gotenyama Trust Tower','gotenyama',-1170,6499,97,-37,0x554030),
 site('横浜ランドマークタワー','Yokohama Landmark Tower','landmark',-10780,24980,296.3,29,0x886644,65),
 site('ヨコハマ グランド インターコンチネンタル ホテル','InterContinental Yokohama Grand','sail',-10170,24600,140,29,0x527699,75),
 site('横浜マリンタワー','Yokohama Marine Tower','marine',-9070,26150,106,-15,0x55a1b0),
 site('千葉ポートタワー','Chiba Port Tower','port',32220,8540,125,35,0x357ace),
 site('川崎工場地帯・浮島','Ukishima Works','works',2190,18800,150,27,0xff7722,200),
 site('川崎工場地帯・東扇島','Higashi-Ogishima Works','works',-870,20350,170,28,0xff923a,200),
 site('大黒ふ頭','Daikoku Pier','pier',-5600,24400,96,29,0xff9742,210),
 site('ヒルトン東京お台場','Hilton Tokyo Odaiba','terrace',1870,5680,77,32,0x99663a,95),
 site('グランドニッコー東京 台場','Grand Nikko Tokyo Daiba','hotel',1940,5980,113,32,0x846044,60),
 site('東京ゲートブリッジ','Tokyo Gate Bridge','gate',7000,6860,87.8,28,0x427bd1,18,800),
 site('ゆりかもめ・青海','Yurikamome Aomi','yurikamome',3030,6400,32,-57,0x368fa0,10,405),
 site('東京モノレール・大井競馬場前','Tokyo Monorail Oi Keibajo-mae','monorail',-1200,9220,31,-76,0x558abb,10,405),
 site('JR京葉線 荒川橋梁','JR Keiyo Line Arakawa Bridge','jr',9650,2440,36,5,0x804433,10,405),
 site('葛西臨海公園 大観覧車','Kasai Ferris Wheel','wheel',11000,3860,117,10,0xb44573,60)
]

// A capsule along each model's local X axis keeps lots off elevated tracks.
const footprints=sites.map(({x,z,yaw,radius,halfSpan})=>{
 const a=yaw*Math.PI/180
 return {x,z,radius,halfSpan,dx:Math.cos(a),dz:-Math.sin(a)}
})
export function overlapsLandmark(x,z,w,l){
 const margin=Math.hypot(w,l)/2
 return footprints.some(f=>{
  const u=x-f.x,v=z-f.z,r=f.radius+margin
  if(Math.abs(u)>f.halfSpan+r||Math.abs(v)>f.halfSpan+r)return false
  const t=Math.max(-f.halfSpan,Math.min(f.halfSpan,u*f.dx+v*f.dz))
  return (u-t*f.dx)**2+(v-t*f.dz)**2<r*r
 })
}
