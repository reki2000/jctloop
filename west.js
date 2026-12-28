// MLIT N06-23 Joint points, nearest 75 m samples on the western drive.
// Retain the original cue coordinates so scenery and rest stops share the
// corrections for the removed Ritto spur and Suita backtrack.
export const westDistance=m=>m-(m>=460950?2475:0)-(m>=518100?900:0)

// Interchanges use a shared reference point. A plus or minus prefix marks
// a one-way access in the game's travel direction. SIC = smart interchange.
const ramps=`
7575 東名川崎 Tomei-Kawasaki
13350 横浜青葉 Yokohama-Aoba
19725 横浜町田 Yokohama-Machida
29025 綾瀬SIC Ayase
35100 厚木 Atsugi
50250 秦野中井 Hadano-Nakai
58050 大井松田 Oi-Matsuda
81150 足柄SIC Ashigara
83850 御殿場 Gotemba
90000 駒門SIC Komakado
93975 裾野 Susono
103425 沼津 Numazu
106125 愛鷹SIC Ashitaka
121725 富士 Fuji
127650 富士川SIC Fujikawa
148050 清水 Shimizu
159075 日本平久能山SIC Nihondaira-Kunozan
162150 静岡 Shizuoka
173925 焼津 Yaizu
181650 大井川焼津藤枝SIC Oigawa-Yaizu-Fujieda
185925 吉田 Yoshida
196950 相良牧之原 Sagara-Makinohara
202125 菊川 Kikugawa
208050 掛川 Kakegawa
219675 袋井 Fukuroi
223650 磐田 Iwata
225525 遠州豊田SIC Enshu-Toyoda
230250 浜松 Hamamatsu
235125 三方原SIC Mikatahara
240750 浜松西 Hamamatsu-Nishi
244950 舘山寺SIC Kanzanji
251250 三ヶ日 Mikkabi
269100 豊川 Toyokawa
280275 音羽蒲郡 Otowa-Gamagori
293550 岡崎 Okazaki
305925 豊田上郷SIC Toyota-Kamigo
310950 豊田 Toyota
315975 東名三好 Tomei-Miyoshi
325650 名古屋 Nagoya
333825 守山SIC Moriyama
337800 春日井 Kasugai
346695 小牧 Komaki
355125 一宮 Ichinomiya
368475 岐阜羽島 Gifu-Hashima
372000 安八SIC Anpachi
375300 大垣 Ogaki
382275 養老SIC Yoro
389775 関ヶ原 Sekigahara
413325 彦根 Hikone
417750 多賀SIC Taga
424350 湖東三山SIC Koto-Sanzan
434700 八日市 Yokaichi
441525 蒲生SIC Gamo
447375 竜王 Ryuo
457050 栗東湖南 Ritto-Konan
460950 栗東 Ritto
471750 瀬田西 Seta-Nishi
477225 大津 Otsu
480600 京都東 Kyoto-Higashi
490275 京都南 Kyoto-Minami
514425 茨木 Ibaraki
519075 +中国吹田 Chugoku-Suita
526425 中国豊中 Chugoku-Toyonaka
528675 中国池田 Chugoku-Ikeda
534825 宝塚 Takarazuka
548025 西宮北 Nishinomiya-Kita
554925 神戸三田 Kobe-Sanda
561825 吉川 Yokawa
565725 ひょうご東条 Hyogo-Tojo
577575 滝野社 Takino-Yashiro
587325 加西 Kasai
597375 福崎 Fukusaki
604050 夢前SIC Yumesaki
617775 山崎 Yamasaki
637425 佐用 Sayo
649425 作東 Sakuto
657675 美作 Mimasaka
669000 津山 Tsuyama
679500 院庄 Innosho
699900 落合 Ochiai
711750 北房 Hokubo
727350 大佐SIC Osa
739050 新見 Niimi
763875 東城 Tojo
793950 庄原 Shobara
810900 三次 Miyoshi
831000 高田 Takata
845925 千代田 Chiyoda
872400 加計SIC Kake
877425 戸河内 Togouchi
893625 吉和 Yoshiwa
920475 六日市 Muikaichi
947400 鹿野 Kano
964125 徳地 Tokuji
984075 山口 Yamaguchi
990075 湯田温泉SIC Yuda-Onsen
996675 小郡 Ogori
1014675 美祢 Mine
1028100 美祢西 Mine-Nishi
1040850 小月 Ozuki
1056300 下関 Shimonoseki
1059300 -門司港 Mojiko
1065675 門司 Moji
1070100 新門司 Shin-Moji
1078950 小倉東 Kokura-Higashi
1085850 小倉南 Kokura-Minami
1096500 八幡 Yahata
1101600 鞍手 Kurate
1107525 宮田SIC Miyata
1110600 若宮 Wakamiya
1122900 古賀 Koga
1133475 福岡 Fukuoka
1138575 須恵SIC Sue
1145175 太宰府 Dazaifu
1145700 +水城 Mizuki
1148550 -大野城 Onojo
1149900 +金の隈 Kanenokuma
1151625 -月隈 Tsukiguma
1153425 -半道橋 Hanmichibashi
`
const branches=`
34050 海老名 Ebina C4圏央道 C4-Ken-O
40200 伊勢原 Isehara E1A新東名 E1A-Shin-Tomei
88950 御殿場 Gotemba E1A新東名 E1A-Shin-Tomei
146625 清水 Shimizu 新東名連絡路 Shin-Tomei-Link
256050 三ヶ日 Mikkabi 新東名連絡路 Shin-Tomei-Link
304275 豊田 Toyota E1A伊勢湾岸道 E1A-Isewangan
322425 日進 Nisshin 名古屋瀬戸道路 Nagoya-Seto
340050 小牧 Komaki E19中央道 E19-Chuo
359700 一宮 Ichinomiya E41東海北陸道 E41-Tokai-Hokuriku
378750 養老 Yoro C3東海環状道 C3-Tokai-Kanjo
405525 米原 Maibara E8北陸道 E8-Hokuriku
467025 草津 Kusatsu E1A新名神 E1A-Shin-Meishin
470175 瀬田東 Seta-Higashi E88京滋バイパス E88-Keiji
498375 大山崎 Oyamazaki 京滋バイパス・京都縦貫道 Keiji/Kyoto-Jukan
506625 高槻 Takatsuki E1A新名神 E1A-Shin-Meishin
518100 吹田 Suita E1名神・近畿道 E1-Meishin/Kinki
545550 西宮山口 Nishinomiya-Yamaguchi 阪神高速7号 Hanshin-7
549825 神戸 Kobe 山陽道・新名神 Sanyo/Shin-Meishin
558525 吉川 Yokawa E27舞鶴若狭道 E27-Maizuru-Wakasa
621600 宍粟 Shiso 播磨道 Harima
635550 佐用 Sayo E29鳥取道 E29-Tottori
660150 勝央 Shoo 美作岡山道路 Mimasaka-Okayama
693225 落合 Ochiai E73米子道 E73-Yonago
709275 北房 Hokubo E73岡山道 E73-Okayama
805875 三次東 Miyoshi-Higashi 尾道道・松江道 Onomichi/Matsue
847950 千代田 Chiyoda E74浜田道 E74-Hamada
860025 広島北 Hiroshima-Kita 広島道 Hiroshima
991650 山口 Yamaguchi E2山陽道 E2-Sanyo
1007025 美祢東 Mine-Higashi 小郡萩道路 Ogori-Hagi
1035450 下関 Shimonoseki E2山陽道 E2-Sanyo
1082100 北九州 Kitakyushu E10東九州道 E10-Higashi-Kyushu
1150425 月隈 Tsukiguma 福岡都市高速環状線 Fukuoka-Loop
`
const through=m=>m<346695?['E1','東名','Tomei']:m<518100?['E1','名神','Meishin']:m<1056300?['E2A','中国道','Chugoku']:m<1065675?['E2A','関門道','Kanmon']:m<1145175?['E3','九州道','Kyushu']:m<1150425?['2','都市高速2号','Route 2']:['C','環状線','Loop']
const back={
 '半道橋':['環状線から都市高速2号へ','Take Route 2 from the loop'],
 '太宰府':['都市高速から九州道へ　関門方面','Join the Kyushu Expressway for Kanmon'],
 '小牧':['名神から東名へ　東京方面','Continue on the Tomei for Tokyo']
}
const lines=s=>s.trim().split('\n').map(r=>r.split(' '))
// total: length of the drive, given for the run back to Tokyo.
export function westernEvents(total=0){
 const out=[
 [68300,'都夫良野トンネル','Toburano Tunnel','E1'],
 [136000,'由比海岸','Yui Coast','E1'],
 [168000,'日本坂トンネル','Nihonzaka Tunnel','E1'],
 [249000,'浜名湖','Lake Hamana','E1'],
 [1058625,'関門橋','Kanmon Bridge','E2A']]
 for(const [m,name,en] of lines(ramps)){
  const [code,road,english]=through(+m)
  const entry=name.startsWith(total?'-':'+'),exit=name.startsWith(total?'+':'-'),ic=name.endsWith('SIC')?'SIC':'IC'
  const j=name.replace(/^[-+]/,'').replace(/SIC$/,'')
  let ja=entry?'入口合流':exit?'出口':'出入口',eng=entry?'Entry':exit?'Exit':'Ramps'
  const msg=entry?['本線に合流','Merge ahead']:['出口は'+j+'方面','Exit for '+en]
  if(total&&['半道橋','太宰府','小牧'].includes(j))msg.splice(0,2,...back[j])
  else if(j==='半道橋')msg.splice(0,2,'ここで降りて博多駅へ','Exit here for Hakata Station')
  else if(j==='太宰府')msg.splice(0,2,'九州道から都市高速2号へ','Leave Kyushu for Route 2')
  else if(j==='小牧')msg.splice(0,2,'東名から名神へ　京都方面','Continue on Meishin for Kyoto')
  else if(j==='横浜青葉')msg.splice(0,2,'K7横浜北西線はここで分岐','K7 branches here')
  else if(ic==='SIC')msg.splice(0,2,'スマートIC　ETC専用','Smart IC · ETC only')
  else if(!exit&&!entry)msg.splice(0,2,road+'本線を進む　出口は'+j+'方面','Stay on '+english+' • Exit for '+en)
  out.push([+m,j+ic+' '+ja,en+' '+ic+' '+eng,code,null,...msg,null,null,entry?'entry':exit?'exit':'both'])
 }
 for(const [m,j,e,other,en] of lines(branches)){
  const [code,road,english]=through(+m)
  const suffix=['瀬田東','大山崎'].includes(j)?'JCT/IC':'JCT'
  out.push([+m,j+suffix,e+' '+suffix,code,null,road+'へ　'+other+'と分岐',english+' • Branch: '+en])
 }
 return out.map(([d,...row])=>[total?total-westDistance(d):westDistance(d),...row]).sort((a,b)=>a[0]-b[0])
}
