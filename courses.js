import {legs,westernSites} from './western-junctions.js'
import {interchanges} from './movements-data.js'
// Courses of the menu. Every road or junction appears once. The direction and
// the starting point are chosen after the course.

// code, both ends in the outbound direction, and what the road is known for.
export const roadGroups=[
 {ja:'東京の通り・一般道',en:'Tokyo streets',roads:[
  ['NAKA','西巣鴨','戸田橋','Nishi-sugamo','Toda Bridge'],
  ['KAWA','池袋六ツ又','成増','Ikebukuro','Narimasu'],
  ['SHOWA', '新橋', '入谷', 'Shimbashi', 'Iriya','首都高1号上野線の高架下','Under the Ueno Line'],
  ['SHIN', '新宿駅東口', '半蔵門', 'Shinjuku East', 'Hanzomon'],
  ['YASU', '新宿大ガード', '浅草橋', 'Shinjuku Oguard', 'Asakusabashi'],
  ['SOTO', '溜池', '御茶ノ水', 'Tameike', 'Ochanomizu'],
  ['UCHI', '日比谷', '竹橋', 'Hibiya', 'Takebashi'],
  ['HAKU', '神保町', '西巣鴨', 'Jimbocho', 'Nishi-sugamo'],
  ['KASU', '茗荷谷', '御徒町', 'Myogadani', 'Okachimachi'],
  ['KAN7', '板橋本町', '大森', 'Itabashi-honcho', 'Omori'],
  ['KAN8', '谷原', '千鳥町', 'Yahara', 'Chidoricho'],
  ['KEI1', '新橋', '平和島', 'Shimbashi', 'Heiwajima'],
  ['KEI2', '白金', '池上', 'Shirokane', 'Ikegami'],
  ['MEGU', '白金高輪', '上野毛', 'Shirokane-takanawa', 'Kaminoge'],
  ['AOYA','赤坂見附','渋谷','Akasaka-mitsuke','Shibuya'],
  ['MEIJ','新宿','広尾','Shinjuku','Hiroo'],
  ['YAMA','仲宿','大鳥神社','Nakajuku','Otori Shrine'],
  ['KOMA','恵比寿南','五本木','Ebisu-minami','Gohongi'],
  ['SHIBA','芝','芝浦ふ頭','Shiba','Shibaura-futo'],
  ['RB','芝浦ふ頭','お台場海浜公園','Shibaura-futo','Odaiba-kaihinkoen','ゆりかもめと並走','Alongside Yurikamome'],
  ['KOS','新宿','給田','Shinjuku','Kyuden'],
  ['ROPP','霞が関','渋谷','Kasumigaseki','Shibuya'],
  ['TAMA','渋谷','瀬田','Shibuya','Seta'],
  ['MEJI','練馬','目白','Nerima','Mejiro']]},
 {ja:'湖を渡る橋',en:'Lake crossings',roads:[
  ['R354','かすみがうら','行方','Kasumigaura','Namegata'],
  ['R477','堅田','今浜','Katata','Imahama']]},
 {ja:'信州・軽井沢',en:'Shinshu and Karuizawa',roads:[
  ['E20','高井戸','小淵沢','Takaido','Kobuchizawa'],
  ['SN','小淵沢','小諸','Kobuchizawa','Komoro','諏訪湖・松本・更埴','Suwa · Matsumoto · Koshoku'],
  ['E18','藤岡','小諸','Fujioka','Komoro'],
  ['E17','練馬','湯沢','Nerima','Yuzawa']]},
 {ja:'新東名・小牧〜博多',en:'Shin-Tomei and Hakata',roads:[
  ['E1A','海老名南','新御殿場','Ebina-Minami','Shin-Gotemba','新秦野〜新御殿場は仮想区間','Simulated beyond Shin-Hadano'],
  ['E1AW','新御殿場','豊田東','Shin-Gotemba','Toyota-Higashi'],
  ...legs.map(([code,,,,,...ends])=>[code,...ends])]},
 {ja:'東名高速と接続道路',en:'Tomei and connections',roads:[
  ['E1','東京','小牧','Tokyo','Komaki'],
  ['E52','清水','新清水','Shimizu','Shin-Shimizu'],
  ['E69','三ヶ日','浜松いなさ','Mikkabi','Hamamatsu-Inasa'],
  ['E1AI','四日市方面','土岐方面','From Yokkaichi','Towards Toki'],
  ['NS','日進','長久手方面','Nisshin','Towards Nagakute'],
  ['E19','小牧','多治見方面','Komaki','Towards Tajimi']]},

 {ja:'都心から放射線',en:'Radial routes',roads:[
  ['1U','江戸橋','入谷','Edobashi','Iriya'],
  ['1H','浜崎橋','羽田','Hamazakibashi','Haneda'],
  ['2','一ノ橋','戸越','Ichinohashi','Togoshi','東京タワー','Tokyo Tower'],
  ['3','谷町','用賀','Tanimachi','Yoga','大橋ジャンクション','Ohashi junction'],
  ['4','三宅坂','高井戸','Miyakezaka','Takaido'],
  ['5','竹橋','美女木','Takebashi','Bijogi'],
  ['6M','江戸橋','堀切','Edobashi','Horikiri','箱崎・スカイツリー','Hakozaki · Skytree'],
  ['6S','小菅','三郷','Kosuge','Misato'],
  ['7','両国','京葉道路','Ryogoku','Keiyo Road'],
  ['9','箱崎','辰巳','Hakozaki','Tatsumi'],
  ['S1','江北','川口','Kohoku','Kawaguchi']]},
 {ja:'外環・圏央道',en:'Gaikan and Ken-O',roads:[
  ['C3','大泉','高谷','Oizumi','Koya','美女木・川口・三郷・京葉','Bijogi · Kawaguchi · Misato · Keiyo'],
  ['C4','茅ヶ崎','多古','Chigasaki','Tako','海老名・八王子・鶴ヶ島・久喜白岡・つくば・大栄','Ebina · Hachioji · Tsurugashima · Kuki-Shiraoka · Tsukuba · Taiei'],
  ['C4E','松尾横芝','木更津','Matsuo-Yokoshiba','Kisarazu','東金','Togane']]},
 {ja:'湾岸・神奈川',en:'Bay area and Kanagawa',roads:[
  ['11','芝浦','有明','Shibaura','Ariake','レインボーブリッジ上層','Rainbow Bridge'],
  ['B','並木','高谷','Namiki','Koya','ベイブリッジ・つばさ橋・お台場・浦安','Bay Bridge · Tsubasa Bridge · Odaiba · Urayasu'],
  ['CA','川崎浮島','木更津','Kawasaki-Ukishima','Kisarazu','海ほたる','Umihotaru'],
  ['K1','羽田','石川町','Haneda','Ishikawacho'],
  ['K3','本牧','狩場','Honmoku','Kariba'],
  ['K7','生麦','横浜青葉','Namamugi','Yokohama-Aoba'],
  ['E16','狩場','馬堀海岸','Kariba','Maborikaigan']]},
 {ja:'神奈川のバイパス・有料道路',en:'Kanagawa bypasses and toll roads',roads:[
  ['R16','南町田','狩場','Minami-Machida','Kariba'],
  ['E85','厚木','小田原西','Atsugi','Odawara-Nishi'],
  ['E84','藤沢','茅ヶ崎海岸','Fujisawa','Chigasaki-Kaigan'],
  ['E84S','西湘大磯','箱根口','Seisho-Oiso','Hakoneguchi'],
  ['R135','早川','熱海','Hayakawa','Atami','石橋支線・真鶴道路・熱海ビーチライン','Ishibashi · Manazuru · Atami'],
  ['E83Y','保土ヶ谷','戸塚','Hodogaya','Totsuka'],
  ['E83','玉川','保土ヶ谷','Tamagawa','Hodogaya'],
  ['E16B','釜利谷','並木','Kamariya','Namiki']]},
 {ja:'大阪・阪神高速と中央環状線',en:'Osaka and Hanshin Expressway',roads:[
  ['H1','湊町','湊町','Minatomachi','Minatomachi','通天閣・あべのハルカス','Tsutenkaku · Harukas'],
  ['HU','池田線','梅田出口','Ikeda Line','Umeda Exit','ゲートタワービルを通過','Through Gate Tower'],
  ['F2','大浜北町','新開橋','Ohamakitamachi','Shinkaibashi','万博記念公園・太陽の塔','Expo Park · Tower of the Sun'],
  ['E26','吹田','松原','Suita','Matsubara'],
  ['H2','北港','海老江','Hokko','Ebie'],
  ['H3','阿波座','月見山','Awaza','Tsukimiyama'],
  ['H4','天保山','りんくう','Tempozan','Rinku'],
  ['H5','天保山','六甲アイランド北','Tempozan','Rokko Island North','天保山大観覧車','Tempozan Ferris Wheel'],
  ['H6','三宝','三宅','Sambo','Miyake'],
  ['H11','中之島','池田木部','Nakanoshima','Ikeda-Kibe'],
  ['H12','天神橋','守口','Tenjinbashi','Moriguchi'],
  ['H13','西船場','水走','Nishi-Semba','Mizuhai','大阪城','Osaka Castle'],
  ['H14','えびす','松原','Ebisu','Matsubara'],
  ['H15','湊町','堺','Minatomachi','Sakai'],
  ['H16','西船場','天保山','Nishi-Semba','Tempozan','京セラドーム大阪','Kyocera Dome Osaka'],
  ['H17','南開','安治川','Minami-Hiraki','Ajigawa']]}
]
// Starting points worth picking by name, on the road's own direction.
export const sights={
 MEGU:[['目黒郵便局','Meguro Post Office',4275,false]],
 AOYA:[['赤坂郵便局','Akasaka Post Office',1675,false]],
 SOTO:[['都立工芸高校','Kogei High School',6550,false],['国立新美術館付近','The National Art Center, Tokyo',500,false],['二番町・セブン＆アイ','Nibancho',3200,false]],
 UCHI:[['桜田門・警視庁','Sakuradamon',900,false],['東京国立近代美術館','National Museum of Modern Art',3025,false]],
 YASU:[['共立女子大学','Kyoritsu Women’s University',5050,false]],
 MEIJ:[['都立大久保病院','Okubo Hospital',925,false],['都立広尾病院','Hiroo Hospital',7850,false],['神宮前・ラフォーレ原宿','Laforet Harajuku',4200,false]],
 KASU:[['御徒町駅の高架','Okachimachi Station',3900,false]],
 KAN8:[['練馬高野台駅','Nerima-takanodai Station',975,false],['高井戸駅','Takaido Station',7425,false],['小田急線高架','Odakyu Line',11625,false]],
 KAN7:[['野方駅','Nogata Station',7025,false],['中央線高架','Chuo Line',8600,false]],
 HAKU:[['京華学園','Keika Gakuen',2675,false],['水道橋・東京ドームシティ','Suidobashi · Tokyo Dome City',300,false],['ラクーア・春日','LaQua · Kasuga',825,false]],
 NAKA:[['板橋本町・5号池袋線の高架下','Under Route 5 at Itabashi-honcho',2725,false]],
 YAMA:[['板橋・熊野町の高架下','Under the expressway at Itabashi',350,false],['東京工芸大学','Tokyo Polytechnic University',7400,false]],
 SHOWA:[['日本橋郵便局','Nihonbashi Post Office',2000,false],['秋葉原駅・総武線高架','Akihabara Station',4000,false],['首都高1号上野線の高架下','Under the Ueno Line',3000,false],['首都高1号上野線の高架下','Under the Ueno Line',800,true]],
 KOS:[['4号新宿線の高架下','Under the Shinjuku Line',1750,false]],
 ROPP:[['3号渋谷線の高架下','Under the Shibuya Line',1500,false],['アークヒルズ','ARK Hills',1250,false],['六本木ヒルズ','Roppongi Hills',2500,false]],
 TAMA:[['3号渋谷線の高架下','Under the Shibuya Line',1300,false]],
 KEI2:[['五反田TOCビル','Gotanda TOC',6050,true],['中延・大井町線高架','Nakanobu',5175,false],['戸越の高架下','Under the Togoshi ramp',3625,false]],
 RB:[['ゆりかもめと並走','Rainbow Bridge · Yurikamome',1825,false],['ゆりかもめと並走','Rainbow Bridge · Yurikamome',1050,true]],
 SN:[['諏訪湖','Lake Suwa',25500,false]],
 HU:[['ゲートタワービル直前','Gate Tower approach',1375,false]],
 F2:[['万博記念公園・太陽の塔','Tower of the Sun',40750,false]],
 H1:[['通天閣とあべのハルカス','Tsutenkaku and Harukas',7350,false]],
 H13:[['大阪城公園','Osaka Castle Park',1250,false]],
 H16:[['京セラドーム大阪','Kyocera Dome Osaka',1425,false]],
 H5:[['天保山大観覧車','Tempozan Ferris Wheel',19000,true]],
 '2':[['東京タワーを右手に','Tokyo Tower on the right',4900,true]],
 '6M':[['スカイツリーと向島','Skytree and Mukojima',2625,true]],
 '11':[['レインボーブリッジの手前','Before Rainbow Bridge',875,false]],
 B:[['つばさ橋の手前','Before Tsubasa Bridge',15800,false],['お台場の手前','Before Odaiba',43000,false]],
 C2:[['五色桜大橋の手前','Before Goshikizakura Bridge',18200,false]],
 K1:[['鶴見大橋の手前','Before Tsurumi Bridge',8300,false]]
}

// Approaches to each junction: road, reversed, where it leads, and the start
// when the usual distance before the junction does not fit.
export const junctions=[
 ...['awaza','ebie','hokko','miyake','matsubara','minamihiraki','hayakawa','nakanoshima','tenjinbashi','ebisu','higashisemba','moriguchi','higashiosaka','tempozan','sambo','nishisemba','oizumi','bijogi','kawaguchi','misato','chigasaki','hachioji','tsurugashima','kuki','tsukuba','taiei','togane','kisarazu','aoba','ebina','isehara','gotemba','shimizu','mikkabi','toyota','nisshin','komaki','shinShimizu','ebinaminami',...westernSites.map(s=>s.id)].map(id=>{
  const {name,english,exits,ends,panels}=interchanges.find(site=>site.id===id)
  const ways=Object.entries({...exits,...ends}).map(([key,targets])=>{
   const to=i=>targets.map(t=>panels[t][i].trim()).join(' / ')
   return [key.slice(0,-1),key.endsWith('-'),to(1),to(2)]
  })
  const names={higashiosaka:'Higashi-Osaka',nishisemba:'Nishi-Semba',higashisemba:'Higashi-Semba',kuki:'Kuki-Shiraoka',ebinaminami:'Ebina-Minami',aoba:'Yokohama-Aoba',shinShimizu:'Shin-Shimizu'}
  return [name.slice(0,-3),english||names[id]||id[0].toUpperCase()+id.slice(1),ways]
 }),
 ['竹橋','Takebashi',[['C1',false,'池袋・神田橋','Ikebukuro / Kandabashi'],['C1',true,'池袋・三宅坂','Ikebukuro / Miyakezaka'],['5',true,'銀座・新宿','Ginza / Shinjuku']]],
 ['神田橋','Kandabashi',[['C1',true,'八重洲線（通行止め前）','Yaesu (historic)',null,true]]],
 ['江戸橋','Edobashi',[['C1',false,'上野・箱崎','Ueno / Hakozaki',-1500],['C1',true,'箱崎','Hakozaki'],['6M',true,'銀座・神田橋','Ginza / Kandabashi',-700],['1U',true,'銀座','Ginza']]],
 ['箱崎','Hakozaki',[['6M',false,'両国・辰巳','Ryogoku / Tatsumi'],['6M',true,'江戸橋','Edobashi'],['9',true,'江戸橋・両国','Edobashi / Ryogoku']]],
 ['両国','Ryogoku',[['6M',false,'向島・錦糸町','Mukojima / Kinshicho'],['7',true,'箱崎','Hakozaki']]],
 ['浜崎橋','Hamazakibashi',[['C1',false,'銀座・羽田','Ginza / Haneda'],['C1',true,'羽田・芝公園','Haneda / Shibakoen'],['1H',true,'芝公園・銀座','Shibakoen / Ginza']]],
 ['一ノ橋','Ichinohashi',[['C1',false,'芝公園・目黒','Shibakoen / Meguro'],['C1',true,'目黒・谷町','Meguro / Tanimachi'],['2',true,'谷町・芝公園','Tanimachi / Shibakoen']]],
 ['谷町','Tanimachi',[['C1',false,'芝公園・渋谷','Shibakoen / Shibuya'],['C1',true,'渋谷・霞が関','Shibuya / Kasumigaseki'],['3',true,'霞が関・芝公園','Kasumigaseki / Shibakoen']]],
 ['三宅坂','Miyakezaka',[['C1',false,'霞が関・新宿','Kasumigaseki / Shinjuku'],['C1',true,'新宿・竹橋','Shinjuku / Takebashi'],['4',true,'竹橋・霞が関','Takebashi / Kasumigaseki']]],
 ['芝浦','Shibaura',[['1H',false,'台場・羽田','Daiba / Haneda'],['11',true,'浜崎橋','Hamazakibashi']]],
 ['有明','Ariake',[['B',false,'台場','Daiba',-1050],['B',true,'台場','Daiba',-1050],['11',false,'葛西・大井','Kasai / Oi']]],
 ['東雲','Shinonome',[['B',false,'豊洲','Toyosu',-1050],['B',true,'豊洲','Toyosu',-1050],['10',false,'葛西・大井','Kasai / Oi']]],
 ['辰巳','Tatsumi',[['B',false,'辰巳第一PA・箱崎','Tatsumi No.1 PA / Hakozaki'],['B',true,'辰巳第二PA・箱崎','Tatsumi No.2 PA / Hakozaki'],['9',false,'千葉・横浜','Chiba / Yokohama']]],
 ['大井','Oi',[['C2',false,'有明・横浜','Ariake / Yokohama'],['B',false,'新宿・芝浦・有明','Shinjuku / Shibaura / Ariake'],['B',true,'新宿・横浜','Shinjuku / Yokohama']]],
 ['東海','Tokai',[['B',true,'羽田線・空港中央','Haneda Line / Airport',22800]]],
 ['昭和島','Showajima',[['1H',true,'湾岸線・都心環状','Bayshore / C1',1650]]],
 ['高谷','Koya',[['C3',false,'東関東道・湾岸線','Higashi-Kanto / Bayshore'],['B',false,'外環・東関東道','Gaikan / Higashi-Kanto',60050],['E51',true,'外環・湾岸線','Gaikan / Bayshore']]],
 ['京葉','Keiyo',[['C3',false,'千葉・東京','Chiba / Tokyo'],['C3',true,'東京','Tokyo'],['E14',false,'三郷・高谷','Misato / Koya'],['E14',true,'三郷','Misato']]],
 ['葛西','Kasai',[['B',false,'中央環状・千葉','C2 / Chiba']]],
 ['大橋','Ohashi',[['C2',false,'用賀・渋谷','Yoga / Shibuya'],['C2',true,'用賀・渋谷','Yoga / Shibuya'],['3',false,'大井・新宿','Oi / Shinjuku'],['3',true,'大井・新宿','Oi / Shinjuku']]],
 ['西新宿','Nishi-shinjuku',[['C2',false,'大橋・高井戸','Ohashi / Takaido'],['C2',true,'池袋・高井戸','Ikebukuro / Takaido'],['4',true,'池袋・東名・都心','Ikebukuro / Tomei / C1']]],
 ['熊野町','Kumanocho',[['C2',true,'大宮・江北','Omiya / Kohoku'],['5',false,'大宮・江北','Omiya / Kohoku']]],
 ['板橋','Itabashi',[['C2',false,'熊野町・大宮','Kumanocho / Omiya'],['5',true,'江北・熊野町','Kohoku / Kumanocho']]],
 ['江北','Kohoku',[['C2',false,'東池袋・川口','Higashi-ikebukuro / Kawaguchi',18100],['C2',true,'川口・葛西','Kawaguchi / Kasai',36500],['S1',true,'葛西・東池袋','Kasai / Higashi-ikebukuro',11100]]],
 ['小菅','Kosuge',[['C2',false,'江北・三郷','Kohoku / Misato',12200],['C2',true,'堀切・三郷','Horikiri / Misato'],['6S',true,'堀切・江北','Horikiri / Kohoku']]],
 ['堀切','Horikiri',[['C2',false,'銀座・小菅','Ginza / Kosuge'],['C2',true,'四つ木・銀座','Yotsugi / Ginza',43400],['6M',false,'小菅・四つ木','Kosuge / Yotsugi']]],
 ['小松川','Komatsugawa',[['C2',true,'京葉道路・葛西','Keiyo / Kasai',49200],['7',true,'堀切・両国','Horikiri / Ryogoku',2950]]]
]

export function directionName(code,reverse){
 if(code==='ALPS')return ['松本・碓氷軽井沢経由','Via Matsumoto and Usui-Karuizawa']
 if(code==='H1')return ['時計回り','Clockwise']
 if(code==='HU')return ['梅田出口','Umeda Exit']
 if(code==='F2')return reverse?['堺方面','To Sakai']:['池田方面','To Ikeda']
 const [out,back]=code==='C1'||code==='C2'?[['内回り','Inner'],['外回り','Outer']]:
  ['C3','C4','C4E'].includes(code)?[['外回り','Outer'],['内回り','Inner']]:
  code==='B'?[['東行き','Eastbound'],['西行き','Westbound']]:[['下り','Outbound'],['上り','Inbound']]
 return reverse?back:out
}

// Where a junction approach begins. A negative start counts back from the
// junction itself, for roads with another branch close behind.
export function approachStart(road,name,[,reverse,,,start]){
 const total=(road.path.length-1)*25
 if(start>0)return start
 const at=road.ev.find(e=>e[1].replace('/IC','')===name+'JCT')?.[0]
 if(at===undefined)throw Error(name+'JCT is not on '+road.code)
 // Edobashi stands at both ends of its loop and at the foot of Route 6.
 const station=reverse?total-at:name==='江戸橋'&&start&&road.code==='C1'?total:at
 return Math.max(0,station+(start||(reverse?-2050:-1300)))
}
