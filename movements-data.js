// Junctions described by their movements. Each road is written with its
// driving direction: 'C3+' follows data/network.json, 'C3-' runs against it.
//
//  exits   [left, right] destinations of the ramp leaving on the far left.
//          The road itself continues, and two destinations divide again.
//  ends    [left, right] destinations where the road itself ends
//  joins   roads continuing under another name
//  wide    the Bayshore has four lanes each way here
//  panels  route, Japanese and English for every way out
//
// Movements missing here do not exist, or no source confirmed them. Where a
// ramp leaves the road and its curve are estimates.
const c3West=['C3','大泉　関越道','Oizumi   Kan-etsu'],c3East=['C3','高谷　常磐道','Koya   Joban']
const bayEast=['B','空港中央　東京','Haneda Airport   Tokyo'],baySouth=['B','幸浦　横横道路','Sachiura   Yokosuka']
const k1North=['K1','羽田　東京','Haneda   Tokyo'],k1South=['K1','横浜公園　狩場','Yokohama-koen   Kariba']
export const interchanges=[
 {id:'kasai',name:'葛西JCT',wide:true,exits:{'C2-':['B+'],'C2+':['C2+'],'B+':['C2+'],'B-':['C2+']},
  // The ring turns north here, and straight on is the Bayshore.
  joins:[['C2+','B+'],['C2-','C2-']],
  panels:{'B+':['B','千葉　東関東道','Chiba   Higashi-Kanto'],'B-':['B','有明　横浜','Ariake   Yokohama'],
   'C2+':['C2','小松川　東北道','Komatsugawa   Tohoku'],'C2-':['B','有明　横浜','Ariake   Yokohama']}},
 {id:'koya',name:'高谷JCT',exits:{'B+':['C3-'],'E51-':['C3-']},ends:{'C3+':['E51+','B-']},joins:[['B+','E51+'],['E51-','B-']],
  panels:{'B-':['B','東京　葛西','Tokyo   Kasai'],'C3-':['C3','三郷　常磐道','Misato   Joban'],'E51+':['E51','成田　千葉','Narita   Chiba']}},
 {id:'misato',name:'三郷JCT',joins:[['6S+','E6+'],['E6-','6S-']],
  exits:{'6S+':['C3-','C3+'],'E6-':['C3+','C3-'],'C3+':['E6+','6S-'],'C3-':['6S-','E6+']},
  panels:{'C3+':['C3','高谷　千葉','Koya   Chiba'],'C3-':['C3','川口　関越道','Kawaguchi   Kan-etsu'],
   'E6+':['E6','水戸　柏','Mito   Kashiwa'],'6S-':['6','都心環状　銀座','C1   Ginza']}},
 {id:'kawaguchi',name:'川口JCT',joins:[['S1+','E4+'],['E4-','S1-']],
  exits:{'S1+':['C3-','C3+'],'E4-':['C3+','C3-'],'C3+':['E4+','S1-'],'C3-':['S1-','E4+']},
  panels:{'C3+':c3East,'C3-':c3West,'E4+':['E4','宇都宮　浦和','Utsunomiya   Urawa'],'S1-':['S1','都心環状　江北','C1   Kohoku']}},
 {id:'bijogi',name:'美女木JCT',joins:[['5+','S5+'],['S5-','5-']],
  exits:{'5+':['C3-','C3+'],'S5-':['C3+','C3-'],'C3+':['S5+','5-'],'C3-':['5-','S5+']},
  panels:{'C3+':['C3','川口　三郷','Kawaguchi   Misato'],'C3-':c3West,'S5+':['S5','さいたま　大宮','Saitama   Omiya'],'5-':['5','池袋　都心環状','Ikebukuro   C1']}},
 {id:'daikoku',name:'大黒JCT',exits:{'B+':['K5-'],'B-':['K5-']},ends:{'K5+':['B+','B-']},
  panels:{'B+':bayEast,'B-':baySouth,'K5-':['K5','生麦　横浜北線','Namamugi   Yokohama North']}},
 {id:'honmoku',name:'本牧JCT',exits:{'B+':['K3+'],'B-':['K3+']},ends:{'K3-':['B+','B-']},
  panels:{'B+':['B','ベイブリッジ　東京','Bay Bridge   Tokyo'],'B-':baySouth,'K3+':['K3','狩場　石川町','Kariba   Ishikawacho']}},
 {id:'namamugi',name:'生麦JCT',joins:[['K5-','K7+'],['K7-','K5+']],
  exits:{'K1+':['K5+','K7+'],'K1-':['K7+','K5+'],'K5-':['K1+','K1-'],'K7-':['K1-','K1+']},
  panels:{'K1+':k1South,'K1-':k1North,'K5+':['K5','大黒ふ頭　湾岸線','Daikoku   Bayshore'],'K7+':['K7','横浜港北　東名','Kohoku   Tomei']}},
 {id:'kinko',name:'金港JCT',exits:{'K1+':['K2+'],'K1-':['K2+']},ends:{'K2-':['K1-','K1+']},
  panels:{'K1+':k1South,'K1-':k1North,'K2+':['K2','三ツ沢　第三京浜','Mitsuzawa   Daisan-Keihin']}},
 {id:'ishikawa',name:'石川町JCT',exits:{'K3+':['K1-'],'K3-':['K1-']},ends:{'K1+':['K3-','K3+']},
  panels:{'K1-':['K1','みなとみらい　羽田','Minato Mirai   Haneda'],'K3+':['K3','狩場　横横道路','Kariba   Yokosuka'],'K3-':['K3','本牧　湾岸線','Honmoku   Bayshore']}},
 // Only the Yokohama side of Route K1 connects.
 {id:'daishi',name:'大師JCT',exits:{'K1-':['K6-']},ends:{'K6+':['K1+']},
  panels:{'K1-':k1North,'K1+':['K1','横浜公園　生麦','Yokohama-koen   Namamugi'],'K6-':['K6','浮島　アクアライン','Ukishima   Aqua-Line']}},
 {id:'ukishima',name:'川崎浮島JCT',exits:{'B+':['CA+'],'B-':['CA+','K6+']},ends:{'CA-':['B-','B+'],'K6-':['CA+']},
  panels:{'B+':bayEast,'B-':['B','横浜　大黒ふ頭','Yokohama   Daikoku'],'K6+':['K6','川崎　横羽線','Kawasaki   Yokohane'],'CA+':['CA','木更津　海ほたる','Kisarazu   Umihotaru']}},
 {id:'kohoku',name:'横浜港北JCT',exits:{'K7+':['E83+','E83-'],'K7-':['E83-','E83+'],'E83+':['K7-','K7+'],'E83-':['K7+','K7-']},
  panels:{'K7+':['K7','横浜青葉　東名','Yokohama-Aoba   Tomei'],'K7-':['K7','生麦　湾岸線','Namamugi   Bayshore'],
   'E83+':['E83','保土ヶ谷　横浜新道','Hodogaya   Yokohama-Shindo'],'E83-':['E83','玉川　東京','Tamagawa   Tokyo']}}
]

// Roads that change their name without a junction.
export const continuations=[
 {at:['1H','K1'],joins:[['1H+','K1+'],['K1-','1H-']],panels:{'K1+':['K1','横浜　大師','Yokohama   Daishi'],'1H-':['1','都心環状　芝浦','C1   Shibaura']}},
 {at:['3','E1'],joins:[['3+','E1+'],['E1-','3-']],panels:{'E1+':['E1','東名　名古屋','Tomei   Nagoya'],'3-':['3','渋谷　都心環状','Shibuya   C1']}},
 {at:['4','E20'],joins:[['4+','E20+'],['E20-','4-']],panels:{'E20+':['E20','中央道　八王子','Chuo   Hachioji'],'4-':['4','新宿　都心環状','Shinjuku   C1']}},
 {at:['7','E14'],joins:[['7+','E14+'],['E14-','7-']],panels:{'E14+':['E14','京葉道路　千葉','Keiyo   Chiba'],'7-':['7','錦糸町　都心環状','Kinshicho   C1']}},
 {at:['K2','E83'],joins:[['K2+','E83-'],['E83+','K2-']],panels:{'E83-':['E83','第三京浜　玉川','Daisan-Keihin   Tamagawa'],'K2-':['K2','三ツ沢　横羽線','Mitsuzawa   Yokohane']}},
 {at:['K3','E16'],joins:[['K3+','E16+'],['E16-','K3-']],panels:{'E16+':['E16','横横道路　横須賀','Yokohama-Yokosuka Road'],'K3-':['K3','石川町　湾岸線','Ishikawacho   Bayshore']}},
 {at:['B','E16B'],joins:[['B-','E16B-'],['E16B+','B+']],panels:{'E16B-':['E16','横横道路　横須賀','Yokohama-Yokosuka Road'],'B+':['B','ベイブリッジ　東京','Bay Bridge   Tokyo']}},
 {at:['S5','S2'],joins:[['S5+','S2+'],['S2-','S5-']],panels:{'S2+':['S2','さいたま見沼','Saitama-Minuma'],'S5-':['S5','美女木　都心環状','Bijogi   C1']}}
]
