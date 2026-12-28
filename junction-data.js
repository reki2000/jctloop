// One record per decision point. Everything specific to a junction lives
// here: position, legs, lanes, heights and signs. junction-build.js turns the
// records into drivable forks and junction-check.js looks for contradictions.
//
// Points are samples of data/network.json: fwd(road, n) is sample n driven
// in the stored direction, rev(road, n) the same sample driven backwards.
// Samples are 25 m apart and negative numbers count from the end of the road.
// Lane allocations follow Shutoko's diagrams. Curves, tapers and heights are
// fitted estimates, not survey values.
//
//  from      where the driver decides
//  lanes     lanes on the left and right leg     nose   metres to the gore
//  shift     metres an exit-only far left lane lies outside lane 2
//  shared    four lanes divide into two pairs    only   forced merge
//  lead      metres before the fork at which it is drawn (740 by default)
//  signs     left and right panel: route, Japanese, English
//  ja, en    guidance, otherwise composed from signs
//  arrow     side marked on the advance sign, when not the leaving leg
//  widen     how the second lane opens after the fork, otherwise a short taper
//  level     delay the difference in height a little beyond the nose
//  panel     hand-drawn sign variant     centrePlate   name between the panels
//  screen    chevron wall on the outside of the first bend
//  climb     height of the left and right leg while they overlap
//  stack     how the opposite carriageway keeps clear, see fork-width.js
//
// A leg is fitted in one of these ways:
//  start+turn  replace samples from start, easing the offset [x,z,samples] out
//  start+blend one smooth curve over that many samples
//  end+via     a curve through control points, joining the road at end
//              spread: longer than the road it replaces, so space it evenly
//              lift: from, top, hold and end station and metres above the profile
import {hakoInbound,edoInbound,takebashi} from './guide-signs.js'
import {movementSections} from './movements.js'
const fwd=(road,sample)=>({road,rev:false,sample})
const rev=(road,sample)=>({road,rev:true,sample})
const over={left:4.6,right:-.8,up:145,hold:178,down:186}
const overBay={left:0,right:6.5,up:136,hold:210,down:154}

const c1Ginza=['C1','銀座　箱崎','Ginza   Hakozaki'],c1Shiba=['C1','芝公園　新宿','Shibakoen   Shinjuku']
const c1Kasumi=['C1','霞が関　羽田','Kasumigaseki   Haneda'],c1Take=['C1','竹橋　池袋','Takebashi   Ikebukuro']
const c1North=['C1','霞が関　北池袋','Kasumigaseki   Kita-ikebukuro'],c1South=['C1','芝公園　湾岸線','Shibakoen   Bayshore']
const r1=['1','羽田　横浜','Haneda   Yokohama'],r2=['2','目黒　戸越','Meguro   Togoshi']
const r3=['3','渋谷　東名','Shibuya   Tomei'],r4=['4','新宿　中央道','Shinjuku   Chuo']
const r11=['11','台場　芝浦','Daiba   Shibaura'],r10=['10','豊洲','Toyosu']
const bayChiba=['B','千葉','Chiba'],bayYokohama=['B','横浜','Yokohama']
const bayKasai=['B','葛西　千葉','Kasai   Chiba'],bayOi=['B','大井　横浜','Oi   Yokohama']
const bayEast=['B','有明　千葉','Ariake   Chiba'],bayWest=['B','横浜　空港','Yokohama   Airport']
const bayTokan=['B','千葉　東関東道','Chiba   Higashi-Kanto'],bayAirport=['B','空港中央　横浜','Haneda Airport   Yokohama']
const c2Chuo=['C2','新宿　中央道','Shinjuku   Chuo'],c2Bay=['C2','大井　湾岸線','Oi   Bayshore']
const c2Tohoku=['C2','新宿　東北道','Shinjuku   Tohoku'],c2Ike=['C2','池袋　東北道','Ikebukuro   Tohoku'],c2Tomei=['C2','東名　湾岸線','Tomei   Bayshore']
const r4West=['4','高井戸　中央道','Takaido   Chuo'],r3City=['3','渋谷　都心環状','Shibuya   C1'],r3Tomei=['3','用賀　東名','Yoga   Tomei']
const c2Loop=['C2','新宿　湾岸線','Shinjuku   Bayshore']
const r5North=['5','大宮　関越道','Omiya   Kan-etsu'],r5City=['5','池袋　都心環状','Ikebukuro   C1']
const c2Kohoku=['C2','江北　東北道','Kohoku   Tohoku'],c2Shinjuku=['C2','新宿　東名','Shinjuku   Tomei']
const c2Kosuge=['C2','小菅　東北道','Kosuge   Tohoku'],c2Yotsugi=['C2','四つ木　湾岸線','Yotsugi   Bayshore']
const r6City=['6','銀座　箱崎','Ginza   Hakozaki'],r6Misato=['6','三郷　常磐道','Misato   Joban']
const c2Horikiri=['C2','堀切　銀座','Horikiri   Ginza'],c2Oji=['C2','大宮　東池袋','Omiya   Higashi-ikebukuro']
const s1=['S1','東北道　川口','Tohoku   Kawaguchi'],c2Kasai=['C2','葛西　湾岸線','Kasai   Bayshore']

const toOmiya={end:fwd('5',374),via:[[-3759,-7720],[-3755,-7910],[-3746,-8090]]}
const toKohoku={end:rev('C2',987),via:[[-3750,-7710],[-3723,-7780],[-3676,-7813],[-3612,-7804],[-3508,-7768]]}
const toCity={end:rev('5',297),via:[[-3821,-6910],[-3816,-6825],[-3786,-6738],[-3730,-6636]]}
const toShinjuku={end:fwd('C2',1063),via:[[-3818,-6950],[-3872,-6850],[-3960,-6710],[-4055,-6578]]}
// Ohashi's two exits divide again at the end of the enclosed loop.
const loopUp={end:rev('3',172),up:true,next:{end:fwd('3',212),signs:[r3Tomei,r3City],via:[[-5668,3168],[-5770,3198]]}}
const loopDown={end:rev('C2',1458),up:false,next:{end:fwd('C2',1504),signs:[c2Bay,c2Tohoku],
 via:[[-5668,3177],[-5723,3221],[-5722,3295],[-5615,3360],[-5420,3380]]}}

// Forks that share the same layout refer to it through their section.
export const layouts={
 bayNine:{shift:7.5,lanes:[1,2],nose:68},
 kanda:{lanes:[2,1],nose:56},
 itaSplit:{lanes:[2,2],nose:80,stack:'above'},
 kumaSplit:{lanes:[2,2],nose:80,stack:'below'},
 ohashiLeft:{lanes:[1,2],nose:70,level:true},
 ohashiRight:{lanes:[2,1],nose:70,level:true},
 ohashiExit:{lanes:[1,1],nose:65,level:true,arrow:0}
}

export const records={
 // Edobashi. C1's sampling seam lies in the middle of the turn to Ginza.
 edo:{name:'江戸橋JCT',from:rev('C1',2),lanes:[2,1],nose:48,climb:over,centre:'right',
  left:{start:fwd('6M',0),turn:[[2603,-457,4],[2628,-448,4],[2651,-433,4],[2672,-414,3]],ease:[-15,-40,15]},
  right:{start:rev('C1',-1),turn:[[2590,-440,4],[2590,-416,4],[2577,-393,3],[2559,-370,3]],ease:[16,-25,13]},
  panel:'edoRing',signs:[['6','箱崎　向島','Hakozaki   Mukojima'],['C1','銀座　横浜','Ginza   Yokohama']],
  ja:'左 6 箱崎・向島　／　右 C1 銀座',en:'Left 6 Hakozaki / Right C1 Ginza'},
 edoUp:{name:'江戸橋JCT',from:rev('6M',2),lanes:[1,1],nose:48,climb:over,centre:'right',lead:540,
  left:{start:rev('C1',-1),turn:[[2599,-439,3],[2579,-424,3],[2563,-403,3]],ease:[10,-36,15]},
  right:{start:fwd('C1',0),turn:[[2602,-456,4],[2579,-467,4],[2555,-475,4]],ease:[48,6,15]},
  panel:'edoUp',signs:edoInbound,arrow:-1,
  ja:'左 C1 銀座・横浜　／　右 C1 神田橋・北池袋',en:'Left C1 Ginza / Right C1 Kandabashi'},
 ginza:{name:'江戸橋JCT',from:fwd('C1',-3),lanes:[2,2],nose:40,
  left:{start:fwd('C1',0),turn:[[2581,-454,4],[2559,-468,4],[2534,-474,4]],ease:[28,1,14]},
  right:{start:fwd('6M',0),turn:[[2611,-439,3],[2636,-429,3],[2658,-413,3]],ease:[-16,-19,14]},
  panel:'edoRing',signs:[['C1','神田橋・1 上野','Kandabashi / 1 Ueno'],['6','箱崎　向島','Hakozaki   Mukojima']],
  ja:'左 C1 神田橋・1 上野 ／ 右 6 箱崎',en:'Left C1 Kandabashi / 1 Ueno · Right 6 Hakozaki'},
 ueno:{name:'江戸橋JCT 上野分岐',nameEn:'Edobashi · Ueno',legName:'江戸橋JCT',from:{leg:'ginza.left',after:6},chain:'onward',lanes:[1,1],nose:44,lead:86,
  right:{start:fwd('1U',6),behind:6,turn:[[2439,-493,4],[2431,-517,4],[2430,-543,4]],ease:[-2,65,14]},
  signs:[['C1','神田橋','Kandabashi'],['1','上野　本町','Ueno   Honcho']],
  ja:'左 C1 神田橋 ／ 右 1 上野',en:'Left C1 Kandabashi / Right 1 Ueno'},
 // There is no direct connection from inbound Route 1 to Route 6
 // or to the Kandabashi side of C1.
 uenoUp:{name:'江戸橋JCT',from:rev('1U',2),only:true,
  left:{start:rev('C1',-1),turn:[[2594,-444,4],[2589,-419,3],[2575,-396,3]],ease:[21,-29,14]},
  ja:'C1 外回り　銀座・横浜方面',en:'C1 outer · Ginza / Yokohama'},

 // Hakozaki
 hako:{name:'箱崎JCT',from:fwd('6M',37),lanes:[2,1],nose:48,climb:over,lead:540,
  right:{start:fwd('9',0),turn:[[3285,-156,2],[3305,-140,2],[3320,-119,2]],ease:[-28,-35,13]},
  signs:[['6','両国　向島','Ryogoku   Mukojima'],['9','深川　湾岸線','Fukagawa   Bayshore']],
  laneColours:[[0xe54945,'#ff7370'],[0x2496ff,'#64c7ff']],
  ja:'左 6 両国・向島　／　右 9 深川・湾岸線',en:'Left 6 Ryogoku / Right 9 Fukagawa'},
 hakoUp:{name:'箱崎JCT',from:rev('6M',41),lanes:[1,2],nose:48,climb:over,stack:'cover',
  left:{start:fwd('9',0),turn:[[3295,-154,2],[3299,-130,2],[3313,-108,2]],ease:[-32,-20,14]},
  panel:'hakoUp',curveWarning:true,signs:hakoInbound,
  screen:{turn:-1,start:65,end:181,height:2.55,tint:0xbac4ca,spacing:8},
  ja:'左 9 深川・湾岸線　／　右 6 江戸橋',en:'Left 9 Fukagawa / Right 6 Edobashi'},
 fukagawa:{name:'箱崎JCT',from:rev('9',2),lanes:[1,1],nose:44,climb:over,
  left:{start:rev('6M',39),turn:[[3282,-151,2],[3258,-151,2],[3235,-141,2]],ease:[38,-21,14]},
  right:{start:fwd('6M',39),turn:[[3307,-172,2],[3323,-192,2],[3344,-207,2]],ease:[-23,10,14]},
  signs:[['6','江戸橋　都心環状','Edobashi   C1'],['6','両国　向島','Ryogoku   Mukojima']],arrow:-1,
  ja:'左 6 江戸橋 ／ 右 6 両国・向島',en:'Left 6 Edobashi / Right 6 Ryogoku'},

 // Ryogoku. Routes 6 and 7 have a matched two-level profile already.
 ryo:{name:'両国JCT',from:fwd('6M',96),lanes:[2,2],nose:44,stack:'surveyed',
  right:{start:fwd('7',0),turn:[[3617,-1246,2],[3639,-1261,2]],ease:[-16,13,14]},
  signs:[['6','向島　三郷','Mukojima   Misato'],['7','錦糸町　京葉道','Kinshicho   Keiyo']],
  ja:'左 6 向島・三郷 ／ 右 7 錦糸町・京葉道路',en:'Left 6 Mukojima / Right 7 Keiyo Rd'},
 ryoUp:{name:'両国JCT',from:rev('7',2),only:true,
  left:{start:rev('6M',99),turn:[[3596,-1231,2],[3579,-1215,2],[3561,-1198,2]]},
  ja:'6 箱崎・江戸橋方面',en:'6 Hakozaki / Edobashi'},

 // Tatsumi. Route 9 ends at a split onto both directions of the Bayshore.
 tatsumi:{name:'辰巳JCT',from:fwd('9',-10),lanes:[1,1],nose:44,
  left:{start:fwd('B',1900),climbFrom:1,turn:[[5657,3794],[5667,3819],[5681,3842],[5698,3863],
   [5719,3882],[5741,3897],[5765,3906],[5790,3910],[5815,3909]]},
  right:{start:rev('B',1911),climbFrom:1,turn:[[5653,3794],[5653,3819],[5651,3844],[5647,3869],
   [5641,3893],[5632,3916],[5621,3938],[5608,3959],[5592,3978],
   [5574,3995],[5554,4010],[5533,4023],[5511,4034]]},
  signs:[bayTokan,bayAirport],
  ja:'左 B 千葉・東関東道 ／ 右 B 空港中央・横浜',en:'Left B Chiba / Right B Haneda Airport · Yokohama'},
 bayEast:{section:'bayNine',name:'辰巳JCT',from:fwd('B',1891),
  left:{start:rev('9',-4),blend:46,arms:[11,19],stop:[15,'辰巳第一PA','Tatsumi No.1 PA']},
  signs:[['9','箱崎　辰巳第一PA','Hakozaki   P1'],bayTokan],
  ja:'左端 9 箱崎・辰巳第一PA ／ 直進 B 千葉',en:'Far left 9 Hakozaki / Ahead B Chiba'},
 bayWest:{section:'bayNine',name:'辰巳JCT',from:rev('B',1919),
  // Leaves on the outside, climbs and turns north over the Bayshore Route.
  left:{end:rev('9',160),spread:true,lift:[55,215,285,620,8.6],stop:[17,'辰巳第二PA','Tatsumi No.2 PA'],
   via:[[5969,3857,2.4],[5929,3878,9],[5889,3900,19],[5849,3908,28],[5809,3905,31],[5771,3889,31],[5741,3862,28],[5700,3750,20],[5669,3634,12],[5635,3510,6],[5603,3372,2],[5570,3150,2],[5545,2950,2],[5532,2830,2]]},
  signs:[['9','箱崎　辰巳第二PA','Hakozaki   P2'],bayAirport],
  ja:'左端 9 箱崎・辰巳第二PA ／ 直進 B 横浜',en:'Far left 9 Hakozaki / Ahead B Yokohama'},

 // Miyakezaka
 miyakeIn:{name:'三宅坂JCT',from:fwd('C1',173),lanes:[2,1],nose:48,stack:'separate',
  right:{start:fwd('4',0),turn:[[-407,-23,17],[-409,2,18],[-420,24,18],[-441,38,19],[-465,45,19]],ease:[59,-9,14]},
  signs:[c1Kasumi,r4],ja:'左 C1 霞が関・羽田 ／ 右 4 新宿・中央道',en:'Left C1 Kasumigaseki / Right 4 Shinjuku'},
 miyakeOut:{name:'三宅坂JCT',from:rev('C1',180),lanes:[1,2],nose:48,stack:'separate',
  left:{start:fwd('4',0),turn:[[-351,33,17],[-376,33,18],[-401,36,19],[-426,40,19]],ease:[73,-9,14]},
  signs:[r4,c1Take],ja:'左 4 新宿・中央道 ／ 右 C1 竹橋・池袋',en:'Left 4 Shinjuku / Right C1 Takebashi'},
 miyakeUp:{name:'三宅坂JCT',from:rev('4',7),lanes:[2,1],nose:48,stack:'separate',
  left:{start:rev('C1',181),turn:[[-500,46,19],[-478,35,19],[-462,16,18],[-453,-8,18],[-448,-32,18],[-445,-57,18],[-444,-82,18]],ease:[0,-12,14]},
  right:{start:fwd('C1',171),turn:[[-500,49,19],[-475,47,19],[-450,46,19],[-425,46,18],[-400,46,18],[-375,46,17],
   [-350,47,17],[-325,49,16],[-300,53,16]],ease:[-17,-10,14]},
  signs:[c1Take,c1Kasumi],arrow:1,ja:'左 C1 竹橋・池袋 ／ 右 C1 霞が関・羽田',en:'Left C1 Takebashi / Right C1 Kasumigaseki'},

 // Tanimachi. The two Route 3 ramps share the Shibuya alignment only
 // after the tighter turn from Ichinohashi has straightened.
 taniIn:{name:'谷町JCT',from:fwd('C1',256),lanes:[1,1],nose:64,climb:over,
  right:{start:fwd('3',0),turn:[[-1028,1460,18],[-1047,1476,19],[-1067,1492,19]],ease:[54,-54,24]},
  signs:[c1South,r3],ja:'左 C1 芝公園・湾岸線 ／ 右 3 渋谷・東名',en:'Left C1 Shibakoen / Right 3 Shibuya'},
 taniOut:{name:'谷町JCT',from:rev('C1',265),lanes:[1,2],nose:68,climb:over,widen:{from:0,start:36,length:42},
  left:{start:fwd('3',0),turn:[[-1014,1586,21],[-1024,1563,20],[-1042,1546,20],[-1065,1537,20],
   [-1090,1537,19],[-1113,1546,19],[-1135,1559,20]],ease:[68,-44,24]},
  signs:[r3,c1North],ja:'左 3 渋谷・東名 ／ 右 C1 霞が関・北池袋',en:'Left 3 Shibuya / Right C1 Kasumigaseki'},
 taniUp:{name:'谷町JCT',from:rev('3',7),lanes:[1,1],nose:80,climb:over,
  left:{start:rev('C1',265),turn:[[-1141,1561,20],[-1121,1546,19],[-1101,1531,19],[-1082,1515,19],
   [-1063,1499,19],[-1045,1482,19],[-1027,1464,19]],ease:[-16,22,14]},
  right:{start:fwd('C1',256),turn:[[-1141,1561,20],[-1118,1551,20],[-1094,1548,20],[-1070,1553,20],
   [-1050,1568,21],[-1035,1588,21],[-1025,1611,21],[-1021,1636,22]],ease:[-4,0,14]},
  signs:[c1North,c1South],ja:'左 C1 霞が関・北池袋 ／ 右 C1 芝公園・湾岸線',en:'Left C1 Kasumigaseki / Right C1 Shibakoen'},

 // Ichinohashi. C1 bends east here and Route 2 continues south.
 ichiIn:{name:'一ノ橋JCT',from:fwd('C1',306),lanes:[2,1],nose:60,climb:over,
  right:{start:fwd('2',0),turn:[[-1139,2653,8],[-1132,2677,7],[-1128,2702,7],[-1127,2727,7],[-1129,2752,6]],ease:[-8,-79,24]},
  signs:[c1South,r2],ja:'左 C1 芝公園・湾岸線 ／ 右 2 目黒・戸越',en:'Left C1 Shibakoen / Right 2 Meguro'},
 ichiOut:{name:'一ノ橋JCT',from:rev('C1',315),lanes:[1,2],nose:60,climb:over,
  left:{start:fwd('2',0),turn:[[-1026,2715,6],[-1050,2722,6],[-1071,2735,6],[-1088,2753,6],
   [-1100,2775,6],[-1108,2799,6]],ease:[16,-58,24]},
  signs:[r2,['C1','渋谷　新宿','Shibuya   Shinjuku']],arrow:0,
  ja:'左 2 目黒・戸越 ／ 右 C1 渋谷・新宿',en:'Left 2 Meguro / Right C1 Shibuya'},
 ichiUp:{name:'一ノ橋JCT',from:rev('2',6),lanes:[1,1],nose:68,climb:over,
  left:{start:rev('C1',315),turn:[[-1113,2782,6],[-1112,2757,6],[-1114,2732,6],[-1119,2708,7],
   [-1127,2684,7],[-1137,2661,8],[-1148,2639,8]],ease:[2,8,14]},
  right:{start:fwd('C1',307),turn:[[-1109,2783,6],[-1097,2761,6],[-1080,2743,6],[-1059,2730,6],
   [-1035,2722,6],[-1010,2719,6]],ease:[-9,3,14]},
  signs:[['C1','北池袋　新宿','Kita-ikebukuro   Shinjuku'],['C1','湾岸線　銀座','Bayshore   Ginza']],
  ja:'左 C1 北池袋・新宿 ／ 右 C1 湾岸線・銀座',en:'Left C1 Kita-ikebukuro / Right C1 Ginza'},

 // Hamazakibashi and Shibaura
 hamaIn:{name:'浜崎橋JCT',from:fwd('C1',389),lanes:[2,1],nose:60,climb:over,signs:[c1Ginza,r1],
  right:{start:fwd('1H',0),blend:22}},
 hamaOut:{name:'浜崎橋JCT',from:rev('C1',397),lanes:[2,1],nose:60,climb:over,signs:[r1,c1Shiba],
  left:{start:fwd('1H',0),blend:22}},
 hamaUp:{name:'浜崎橋JCT',from:rev('1H',6),lanes:[1,1],nose:68,climb:over,lead:300,signs:[c1Shiba,c1Ginza],
  left:{start:rev('C1',398),blend:13},right:{start:fwd('C1',389),blend:13}},
 shibaOut:{name:'芝浦JCT',from:fwd('1H',23),lanes:[1,2],nose:88,climb:over,widen:{from:0,start:50,length:48},lead:300,
  signs:[['11','台場　湾岸線','Daiba   Bayshore'],r1],
  left:{start:fwd('11',0),blend:24}},
 shibaUp:{name:'芝浦JCT',from:rev('11',5),only:true,left:{start:rev('1H',32),blend:12},
  ja:'1 羽田線 浜崎橋方面へ合流',en:'Merge onto Route 1 for Hamazakibashi'},

 // Ariake and Shinonome. Westbound ramps leave on the left before
 // crossing above the Bayshore.
 ariakeEast:{name:'有明JCT',from:fwd('B',1774),shift:4,lanes:[1,2],nose:68,signs:[r11,bayChiba],
  left:{start:rev('11',147),blend:30}},
 ariakeWest:{name:'有明JCT',from:rev('B',1794),shift:4,lanes:[1,2],nose:68,climb:overBay,signs:[r11,bayYokohama],
  left:{start:rev('11',147),blend:39,flyover:true}},
 ariake:{name:'有明JCT',from:fwd('11',140),lanes:[1,1],nose:72,climb:over,signs:[bayKasai,bayOi],
  left:{start:fwd('B',1780),blend:13},right:{start:rev('B',1788),blend:13}},
 shinonomeEast:{name:'東雲JCT',from:fwd('B',1831),shift:4,lanes:[1,2],nose:68,signs:[r10,bayChiba],
  left:{start:rev('10',91),blend:30}},
 shinonomeWest:{name:'東雲JCT',from:rev('B',1851),shift:7.5,lanes:[1,2],nose:68,climb:overBay,signs:[r10,bayYokohama],
  left:{start:rev('10',91),blend:39,flyover:true}},
 shinonome:{name:'東雲JCT',from:fwd('10',84),lanes:[1,1],nose:72,climb:over,signs:[bayKasai,bayOi],
  left:{start:fwd('B',1837),blend:13},right:{start:rev('B',1845),blend:13}},

 // Oi. Only eastbound traffic can take the connector to the Haneda line.
 oiIn:{name:'大井JCT',from:fwd('C2',1823),lanes:[1,1],nose:70,climb:{left:6.5,right:0,up:150,hold:240,down:124},signs:[bayEast,bayWest],
  left:{end:fwd('B',1640),via:[[268,7895],[298,7970],[352,8010],[414,8012],[464,7977],[482,7920]]},
  right:{end:rev('B',1612),via:[[254,7910],[255,8010],[272,8096],[324,8150],[410,8185],[468,8240],[488,8320],[489,8430]]}},
 oiWest:{name:'大井JCT',from:rev('B',1641),shift:4,lanes:[1,2],nose:70,climb:overBay,signs:[c2Chuo,bayWest],
  left:{end:rev('C2',1821),via:[[501,7950],[525,8050],[512,8126],[465,8170],[390,8173],[307,8140],[264,8084],[257,7990]]}},
 oiEast:{name:'大井JCT',from:fwd('B',1603),shift:4,lanes:[1,2],nose:75,signs:[['C2','新宿　1 芝浦','Shinjuku   Shibaura'],bayEast],
  left:{end:rev('C2',1821),via:[[464,8630],[432,8530],[419,8440],[397,8350],[355,8275],[290,8210],[259,8135],[256,8010]]}},
 oiLink:{name:'大井JCT',from:{leg:'oiEast.left',after:15},chain:'onward',lanes:[1,1],nose:58,lead:120,arrow:0,
  signs:[['1','芝浦　都心環状','Shibaura   C1'],c2Chuo],
  left:{end:rev('1H',201),via:[[350,8308],[285,8241],[206,8190],[130,8138],[81,8076],[71,7980]]}},

 // Ohashi. The inbound ramp from Shibuya follows the main deck for 75 m.
 ohashiIn:{section:'ohashiRight',name:'大橋JCT',from:fwd('C2',1460),signs:[c2Bay,r3],
  right:{loop:loopUp,via:[[-5400,2660],[-5480,2790],[-5480,2940],[-5490,3110],[-5530,3172]],portal:70}},
 ohashiOut:{section:'ohashiLeft',name:'大橋JCT',from:rev('C2',1502),signs:[r3,c2Tohoku],
  left:{loop:loopUp,via:[[-5360,3390],[-5450,3300],[-5490,3210],[-5540,3184]],portal:70}},
 ohashiDown:{name:'大橋JCT',from:fwd('3',174),lanes:[1,2],nose:120,level:true,widen:{from:0,start:78,length:44},signs:[c2Loop,r3Tomei],
  left:{loop:loopDown,via:[[-5180,2950],[-5300,3050],[-5420,3130],[-5520,3174]],portal:150}},
 ohashiUp:{section:'ohashiRight',name:'大橋JCT',from:rev('3',210),signs:[r3City,c2Loop],
  right:{loop:loopDown,via:[[-5798,3189],[-5745,3191],[-5670,3232],[-5580,3280],[-5500,3284],[-5454,3232],[-5478,3188],[-5530,3181]],portal:70,fromYoga:true}},

 // Nishi-Shinjuku. Route 4 connects on the Takaido side only, and the
 // inbound exit divides again underground.
 nishiIn:{name:'西新宿JCT',from:fwd('C2',1324),lanes:[2,1],nose:68,signs:[c2Tomei,r4West],
  right:{end:fwd('4',266),slope:'up',via:[[-5835,-550],[-5795,-431],[-5745,-326],[-5743,-245],[-5804,-166],[-5930,-62],[-6100,82]]}},
 nishiOut:{name:'西新宿JCT',from:rev('C2',1362),lanes:[2,1],nose:70,signs:[c2Ike,r4West],
  right:{end:fwd('4',266),slope:'up',via:[[-5525,66],[-5480,-90],[-5495,-189],[-5565,-242],[-5660,-222],[-5810,-119],[-6020,28]]}},
 nishiUp:{name:'西新宿JCT',from:rev('4',275),lanes:[1,2],nose:72,signs:[['C2','池袋　東名','Ikebukuro   Tomei'],['4','新宿　都心環状','Shinjuku   C1']],
  left:{end:fwd('C2',1369),slope:'down',via:[[-6340,196],[-6180,101],[-6020,4],[-5840,-126],[-5680,-241],[-5585,-268],[-5510,-208],[-5504,-90],[-5550,90],[-5588,246]]}},
 nishiFork:{name:'西新宿JCT',from:{leg:'nishiUp.left',after:32},chain:'next',lanes:[1,1],nose:66,lead:480,arrow:0,signs:[c2Ike,c2Tomei],
  left:{end:rev('C2',1319),via:[[-5685,-352],[-5730,-467],[-5840,-652]]}},

 // Itabashi and Kumanocho. C2 and Route 5 share the four lanes between.
 itaIn:{name:'板橋JCT',from:fwd('C2',986),lanes:[2,1],nose:65,stack:'below',signs:[['C2','新宿　池袋','Shinjuku   Ikebukuro'],r5North],
  right:{end:fwd('5',378),height:29,fourLanes:true,via:[[-3380,-7738],[-3510,-7850],[-3650,-7970],[-3720,-8070],[-3765,-8200]]}},
 itaUp:{name:'板橋JCT',from:rev('5',382),lanes:[1,2],nose:65,stack:'above',signs:[c2Kohoku,['5','池袋　新宿','Ikebukuro   Shinjuku']],
  left:{end:rev('C2',983),height:29,fourLanes:true,via:[[-3773,-8300],[-3705,-8130],[-3610,-7950],[-3530,-7835],[-3420,-7742]]}},
 itaOut:{section:'itaSplit',name:'板橋JCT',from:rev('C2',1014),shared:true,pairs:true,signs:[r5North,c2Kohoku],
  left:{...toOmiya,height:29},right:{...toKohoku,height:29}},
 itaDown:{section:'itaSplit',name:'板橋JCT',from:fwd('5',349),shared:true,pairs:true,signs:[r5North,c2Kohoku],
  left:{...toOmiya,height:29},right:{...toKohoku,height:29}},
 kumaIn:{section:'kumaSplit',name:'熊野町JCT',from:fwd('C2',1039),shared:true,pairs:true,signs:[r5City,c2Shinjuku],
  left:{...toCity,height:29},right:{...toShinjuku,height:29}},
 kumaUp:{section:'kumaSplit',name:'熊野町JCT',from:rev('5',324),shared:true,pairs:true,signs:[r5City,c2Shinjuku],
  left:{...toCity,height:29},right:{...toShinjuku,height:29}},

 // Komatsugawa. Only the Keiyo and Horikiri arms connect.
 komaOuter:{name:'小松川JCT',from:rev('C2',254),lanes:[1,2],nose:70,signs:[['7','小松川　京葉道路','Komatsugawa   Keiyo'],c2Kasai],
  left:{end:fwd('7',276),height:0,via:[[9943,-2260],[9963,-2180],[9988,-2130],[10050,-2111],[10172,-2116]]}},
 komaUp:{name:'小松川JCT',from:rev('7',294),lanes:[1,2],nose:80,signs:[['C2','堀切　東北道','Horikiri   Tohoku'],['7','両国　都心環状','Ryogoku   C1']],
  left:{end:fwd('C2',259),height:0,via:[[10688,-2106],[10582,-2101],[10418,-2100,3],[10260,-2094,9],[10070,-2087,24],[9990,-2090,27],[9940,-2124,23],[9918,-2200,14]]}},

 // Kohoku. Ogi-ohashi here is the C2 mainline; its entrance only feeds S1.
 kohInner:{name:'江北JCT',from:fwd('C2',758),lanes:[1,2],nose:66,stack:'spread',signs:[c2Oji,s1],
  right:{end:fwd('S1',36),via:[[1196,-9505,2],[1167,-9590,2],[1090,-9778,3],[942,-10036,3]]}},
 kohOuter:{name:'江北JCT',from:rev('C2',772),lanes:[1,2],nose:58,stack:'spread',signs:[s1,c2Kasai],
  left:{end:fwd('S1',36),via:[[1039,-9537,3],[1084,-9592,3],[1102,-9664,3],[1085,-9776,3],[942,-10036,3]]}},
 kohUp:{name:'江北JCT',from:rev('S1',8),lanes:[2,1],nose:62,stack:'spread',signs:[c2Kasai,c2Oji],
  left:{end:rev('C2',748),via:[[1124,-9696,2],[1170,-9574,2],[1236,-9384,2]]},
  right:{end:fwd('C2',780),via:[[1108,-9700,3],[1102,-9624,3],[1060,-9555,3],[973,-9491,3]]}},

 // Kosuge and Horikiri
 kosuInner:{name:'小菅JCT',from:fwd('C2',521),shared:true,lanes:[2,2],nose:90,stack:'above',signs:[c2Kohoku,r6Misato],
  left:{stay:true},right:{end:fwd('6S',36),height:0,via:[[6427,-8085],[6430,-8210],[6402,-8360],[6372,-8580]]}},
 kosuOuter:{name:'小菅JCT',from:rev('C2',538),lanes:[1,2],nose:60,signs:[r6Misato,c2Horikiri],
  left:{end:fwd('6S',36),height:0,via:[[6320,-8237],[6385,-8285],[6391,-8412],[6369,-8620]]}},
 kosuUp:{name:'小菅JCT',from:rev('6S',9),lanes:[2,1],nose:64,gantry:'threeLanes',signs:[c2Horikiri,c2Kohoku],
  screen:{turn:1,start:78,end:194,height:3.05,tint:0x738391,spacing:4},
  left:{end:rev('C2',510),height:0,via:[[6414,-8305],[6422,-8140],[6420,-7940]]},
  right:{end:fwd('C2',546),height:0,via:[[6380,-8310],[6323,-8255],[6220,-8229]]}},
 horiDown:{name:'堀切JCT',from:fwd('6M',369),lanes:[1,1],nose:58,signs:[c2Kosuge,c2Yotsugi],
  left:{end:fwd('C2',498),height:0,via:[[6555,-7100],[6584,-7147],[6586,-7204],[6563,-7315]]},
  right:{end:rev('C2',469),height:0,via:[[6560,-7080],[6613,-7055],[6667,-6985],[6730,-6880]]}},
 horiOuter:{name:'堀切JCT',from:rev('C2',493),shared:true,lanes:[2,2],nose:85,stack:'above',signs:[c2Yotsugi,r6City],
  left:{stay:true},right:{end:rev('6M',350),height:0,via:[[6609,-7205],[6602,-7162],[6557,-7110],[6450,-7042]]}},
 horiInner:{name:'堀切JCT',from:fwd('C2',475),lanes:[1,2],nose:62,signs:[r6City,c2Kosuge],
  left:{end:rev('6M',350),height:0,via:[[6696,-7016],[6655,-7060],[6575,-7080],[6460,-7034]]}},

 // Airport connector. Each flyover and its forced merge are one curve, so
 // both route changes share tangents. The link road B-L lies in between.
 showa:{name:'昭和島JCT',from:rev('1H',400),lanes:[1,1],nose:65,signs:[['B','中央道　東関東道','Chuo   Higashi-Kanto'],['1','都心環状','Inner Circular']],
  left:{link:fwd('B-L',0),end:fwd('B',1536),via:[[-115,12120,10],[-106,12022,26],[-60,11938,31],[78,11826,18],
   [210,11674,4],[409,11448,1],[535,11292,2],[576,11195,3],[582,11065,3],[527,10753,4]]}},
 tokaiMerge:{section:'showaMerge',name:'東海JCT',from:fwd('B-L',-3),only:true,left:{rest:'showa.left'},
  ja:'湾岸線 東行き・大井方面に合流',en:'Merge onto B east · Oi'},
 tokai:{name:'東海JCT',from:rev('B',1524),shift:4,lanes:[1,2],nose:75,signs:[['1','横浜公園　横羽線','Yokohama-koen   Yokohane'],['B','空港中央　大黒ふ頭','Haneda Airport   Daikoku']],
  left:{link:rev('B-L',-1),end:fwd('1H',412),via:[[558,10835,8],[586,10940,23],[597,11060,33],[568,11207,28],[476,11373,10],
   [342,11523,1],[147,11753,2],[18,11894,3],[-40,11982,4],[-94,12180,3],[-113,12300,2]]},
  ja:'左端 1 横浜公園　横羽線 ／ 右 B 空港中央　大黒ふ頭',en:'Far left 1 Yokohama-koen   Yokohane / Right B Haneda Airport   Daikoku'},
 showaMerge:{section:'tokaiMerge',name:'昭和島JCT',from:rev('B-L',2),only:true,left:{rest:'tokai.left'},
  ja:'1号 羽田・横浜方面に合流',en:'Merge onto Route 1 · Haneda / Yokohama'}
}

// Takebashi. On the outer loop two lanes continue and a third opens on the
// left for Route 5, so its ramp starts beside the carriageway.
export const takebashiRecords={
 inner:{name:'竹橋JCT',from:fwd('C1',89),lanes:[1,2],nose:48,centrePlate:['竹 橋','Takebashi'],signs:[['C1','霞が関','Kasumigaseki'],takebashi[0]],
  right:{start:fwd('5',0),turn:[[643,-1269,8],[625,-1291,8],[611,-1317,7]],ease:[12*8/9,32*8/9,8]},
  ja:'左 C1 霞が関　／　右 5 池袋',en:'Left C1 Kasumigaseki / Right 5 Ikebukuro'},
 outer:{name:'竹橋JCT',from:rev('C1',96),lanes:[1,2],nose:52,centrePlate:['竹 橋','Takebashi'],signs:takebashi,
  addedLane:4.5,widen:{from:4.5,start:26,length:42},climb:{left:5.7,right:-1.3,up:150,hold:184,down:180},
  left:{start:fwd('5',0),turn:[[566,-1273,10],[582,-1294,9],[589,-1319,8]],ease:[10*8/9,28*8/9,8],beside:[-4.5,5]},
  ja:'左端 5 池袋　／　右2車線 C1 神田橋',en:'Far left 5 Ikebukuro / Two right C1 Kandabashi'},
 up:{name:'竹橋JCT',from:rev('5',6),lanes:[2,1],nose:44,centrePlate:['竹 橋','Takebashi'],signs:[['C1','神田橋　銀座','Kandabashi   Ginza'],['C1','霞が関　新宿','Kasumigaseki   Shinjuku']],
  followsLeft:true,
  left:{start:rev('C1',96),turn:[[604,-1351,7],[622,-1332,7],[641,-1314,7],[662,-1297,7],[683,-1279,7],[705,-1264,8],[724,-1254,8]]},
  right:{start:fwd('C1',89),turn:[[592,-1347,7],[588,-1323,7],[576,-1302,8],[556,-1284,9],[533,-1271,10],[512,-1260,10],[490,-1251,11]]},
  ja:'左 C1 神田橋・銀座　／　右 C1 霞が関・新宿',en:'Left C1 Ginza / Right C1 Shinjuku'}
}

// Kandabashi before the Yaesu line closed, and the closed stub kept outside
// the two live C1 lanes. The historic ramp is an explicit opt-in.
const kanda={section:'kanda',name:'神田橋JCT',from:rev('C1',46),
 right:{start:fwd('Y',0),turn:[[1705,-865,5],[1715,-843,5],[1724,-821,5]],ease:[4,6,7]}}
export const kandaRecords={
 historic:{...kanda,ja:'左 C1 江戸橋　／　右 Y 丸の内・新橋',en:'Left C1 Edobashi / Right Y Marunouchi'},
 closed:{...kanda,closed:true,right:{...kanda.right,beside:[5,6]},ja:'C1 江戸橋へ　／　八重洲線 通行止',en:'C1 Edobashi / Yaesu closed'}
}

// Properties of a section, used by drawing, lane logic and traffic.
export const sections={...layouts,...movementSections}
for(const table of [records,takebashiRecords])for(const [key,record] of Object.entries(table))sections[record.section||key]??=record
