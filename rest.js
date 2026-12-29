import {legs} from './western-junctions.js'
import {westDistance} from './west.js'
// Approximate game chainages, in the stored path direction (not GPS guidance).
// Sources: MLIT N06-23 road sections and junctions, Shutoko PA directory
// https://www.shutoko.jp/use/pa/ and published per-road interchange distance
// tables (Japanese Wikipedia, e.g. 東名高速道路, 名神高速道路, 中国自動車道).
// Locations are rounded to the simulated route. Facilities shared between
// directions use one marker unless their approaches are substantially offset.
// + / - in the data means forward only / reverse only. Default type is PA.
const rows = (text,offset=0) => text.trim().split(/\s+/).map(item=>{
  const [km,ja,en]=item.split('/')
  const type=ja.endsWith('SA')?'SA':'PA'
  const result=[Math.round((offset+Math.abs(Number(km)))*1000),type==='SA'?ja:ja+'PA',en.replaceAll('_',' ')+' '+type]
  if(/^[+-]/.test(km))result.push(Math.sign(Number(km)))
  return result
})

const tomei=rows(`
14.4/港北/Kohoku 31.4/海老名SA/Ebina 53.7/中井/Nakai 72/鮎沢/Ayuzawa 80.7/足柄SA/Ashigara
90.6/駒門/Komakado 105.7/愛鷹/Ashitaka 127/富士川SA/Fujikawa 138.8/由比/Yui 155.5/日本平/Nihondaira`)
const west=[
 ...tomei,
 ...rows(`
171.2/日本坂/Nihonzaka 194.4/牧之原SA/Makinohara 209.8/小笠/Ogasa 225.3/遠州豊田/Enshu-Toyoda
234.9/三方原/Mikatahara 247.9/浜名湖SA/Hamanako 261/新城/Shinshiro +265.7/豊橋/Toyohashi
274/赤塚/Akatsuka 288.9/美合/Miai 305.8/豊田上郷SA/Toyota-Kamigo 318/東郷/Togo 333.6/守山/Moriyama
352.5/尾張一宮/Owari-Ichinomiya +366/羽島/Hashima 381.7/養老SA/Yoro 398/伊吹/Ibuki 418/多賀SA/Taga
424.5/湖東三山/Koto-Sanzan 438/黒丸/Kuromaru 451.7/菩提寺/Bodaiji 465.6/草津/Kusatsu
474.6/大津SA/Otsu 492.4/桂川/Katsuragawa`),
 ...rows(`
24.1/西宮名塩SA/Nishinomiya-Najio 38.4/赤松/Akamatsu 55.8/社/Yashiro 75.6/加西SA/Kasai
94.5/安富/Yasutomi 106.6/揖保川/Ibogawa 125.7/上月/Kozuki 136.4/楢原/Narahara
145.3/勝央SA/Shoo 159.1/二宮/Ninomiya 173.9/美作追分/Mimasaka-Oiwake 184.6/真庭/Maniwa
209.5/大佐SA/Osa 228.8/神郷/Shingo 249.2/帝釈峡/Taishakukyo 265.9/本村/Honmura
283.1/七塚原SA/Nanatsukahara 302/江の川/Gonokawa 322.2/本郷/Hongo 339.9/安佐SA/Asa
363.2/筒賀/Tsutsuga 379.1/吉和SA/Yoshiwa 395.5/深谷/Fukatani 408.5/朝倉/Asakura
432.2/鹿野SA/Kano 455.7/荷卸峠/Nioroshi-Toge 472.4/湯田温泉/Yuda-Onsen 487.5/美東SA/Mito
505.5/伊佐/Isa 529.1/王司/Oji`,518.14),
 ...rows('+1057.8/壇之浦/Dannoura -1060.4/めかり/Mekari'),
 ...rows('6.2/吉志/Kishi -34.9/直方/Nogata +36.3/鞍手/Kurate 54.5/古賀SA/Koga 73.4/須恵/Sue',1065.77)
]

// Separate the game tapers from adjacent ramps. These are diversion
// points, not the coordinates of the buildings or measured ramp lengths.
const network={
 ...Object.fromEntries(legs.map(([code,start,end])=>[code,west
  .filter(([m])=>westDistance(m)>start&&westDistance(m)<end)
  .map(([m,...row])=>[westDistance(m)-start,...row])])),
 '1H':rows('+8.15/平和島/Heiwajima -8.25/平和島/Heiwajima'),
 '3':rows('-10.95/用賀/Yoga'),
 '4':rows('-4.6/代々木/Yoyogi -9.4/永福/Eifuku'),
 '5':rows('-5.85/南池袋/Minami-Ikebukuro -12.5/志村/Shimura'),
 '6M':rows('1/箱崎/Hakozaki -4.025/駒形/Komagata'),
 '6S':rows('+2.15/加平/Kahei -6.775/八潮/Yashio'),
 // Tatsumi PA access depends on the incoming Bayshore ramp (city-links.js).
 '11':rows('-0.32/芝浦/Shibaura'),
 B:rows('17.4/大黒/Daikoku 39.7/大井/Oi -60.8/市川/Ichikawa'),
 K1:rows('+1.78/大師/Daishi'),
 K5:rows('+3.1/大黒/Daikoku'),
 C3:rows('5.1/新倉/Niikura'),
 C4:rows('17.3/厚木/Atsugi 67.4/狭山/Sayama 99.2/菖蒲/Shobu 175.1/江戸崎/Edosaki'),
 C4E:rows('43.8/高滝湖/Takatakiko'),
 E1:west.filter(([m])=>m<346700).map(([m,...row])=>[m>162150?m-800:m,...row]),
 E1AW:rows('26.3/駿河湾沼津SA/Surugawan-Numazu 57.5/清水/Shimizu 91/静岡SA/Shizuoka 116/掛川/Kakegawa 137/遠州森町/Enshu-Morimachi 146/浜松SA/Hamamatsu 173/長篠設楽原/Nagashino-Shitaragahara 192/岡崎SA/Okazaki'),
 E4:rows('15.6/蓮田SA/Hasuda 40.6/羽生/Hanyu 57.9/佐野SA/Sano 79.3/都賀西方/Tsuga-Nishikata 99.3/大谷/Oya 111/上河内SA/Kamikawachi 127.8/矢板北/Yaita-Kita 141.6/黒磯/Kuroiso 161/那須高原SA/Nasu-Kogen'),
 E6:rows('15.5/守谷SA/Moriya 36.1/谷田部東/Yatabe-Higashi 50.4/千代田/Chiyoda 63.2/美野里/Minori 72.9/友部SA/Tomobe 85.5/田野/Tano 101.9/東海/Tokai 117.8/日立中央/Hitachi-Chuo 136.8/中郷SA/Nakago 150.5/関本/Sekimoto 169.4/湯ノ岳/Yunotake'),
 E14:rows('+4.7/京葉市川/Keiyo-Ichikawa 17/幕張/Makuhari'),
 E14T:rows('16.2/市原SA/Ichihara 42.9/君津/Kimitsu'),
 E16:rows('24.1/横須賀/Yokosuka'),
 E17:rows('13.9/三芳/Miyoshi 34.8/高坂SA/Takasaka 50.1/嵐山/Ranzan 63.7/寄居/Yorii 75.5/上里SA/Kamisato 98.5/駒寄/Komayose 111.2/赤城/Akagi 118.5/赤城高原SA/Akagi-Kogen 135.5/下牧/Shimomoku 146/谷川岳/Tanigawadake 157.5/土樽/Tsuchitaru'),
 E18:rows('15.5/甘楽/Kanra 42.1/横川SA/Yokokawa 68.8/佐久平/Sakudaira'),
 E20:rows('23.3/石川/Ishikawa 46.5/藤野/Fujino 56.5/談合坂SA/Dangozaka 74.7/初狩/Hatsukari 92.4/釈迦堂/Shakado 103.9/境川/Sakaigawa 118/双葉SA/Futaba 142.5/八ヶ岳/Yatsugatake'),
 E68:rows('8.1/谷村/Yamura'),
 E50:rows('11.8/波志江/Hashie 26.6/太田強戸/Ota-Godo 47.1/出流原/Izuruhara 77/壬生/Mibu 125.8/笠間/Kasama'),
 E51:rows('8.7/湾岸幕張/Wangan-Makuhari 35.1/酒々井/Shisui +51.6/大栄/Taiei -51.75/大栄/Taiei 68.5/佐原/Sawara'),
 E81:rows('22.2/日光口/Nikkoguchi'),
 E83:rows('-7.6/都筑/Tsuzuki +15.7/保土ヶ谷/Hodogaya'),
 E83Y:rows('8.7/戸塚/Totsuka'),
 E84S:rows('9.7/西湘/Seisho'),
 E85:rows('+9.4/平塚/Hiratsuka -15.4/大磯/Oiso +24.3/小田原/Odawara'),
 CA:rows('9.5/海ほたる/Umihotaru')
}

// Return fresh tuples so reversing or sorting a route cannot alter later runs.
export function restStops(idx,code){
  const list=idx===5?west.map(([m,...row])=>[westDistance(m),...row]):idx===6?network[code]:null
  return Array.isArray(list)?list.map(row=>row.slice()):[]
}

export function hasParkingLane(code,name){
 return network[code]?.some(([,j])=>j===name)&&
  ['1H','3','4','6M','6S'].includes(code)&&name!=='箱崎PA'
}

export function parkingLessons(roads){
 return roads.flatMap(({code,path},rid)=>restStops(6,code)
  .filter(([,j])=>hasParkingLane(code,j))
  .map(([m,j,e,dir])=>{
   const reverse=dir<0
   const station=reverse?(path.length-1)*25-m:m
   return {code,rid,reverse,station,name:j,english:e,start:Math.max(0,station-640)}
  }))
}
