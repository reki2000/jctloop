// Each pair is an allowed movement, in driving order. The surface road
// continues after an entrance just as the expressway continues after an exit.
const signs={
 '5+':['5','戸田　大宮','Toda   Omiya'],'5-':['5','池袋　都心環状','Ikebukuro   C1'],
 'NAKA+':['17','中山道　戸田','Nakasendo   Toda'],'NAKA-':['17','中山道　西巣鴨','Nakasendo   Nishi-sugamo'],
 'KAWA+':['254','川越街道　成増','Kawagoe-kaido   Narimasu'],'KAWA-':['254','川越街道　池袋','Kawagoe-kaido   Ikebukuro'],
 'SHIN-':['新宿通り', '新宿駅東口', 'Shinjuku East'],'SHIN+':['新宿通り', '半蔵門', 'Hanzomon'],
 'YASU-':['靖国通り', '新宿大ガード', 'Shinjuku Oguard'],'YASU+':['靖国通り', '浅草橋', 'Asakusabashi'],
 'SOTO-':['外堀通り', '溜池', 'Tameike'],'SOTO+':['外堀通り', '御茶ノ水', 'Ochanomizu'],
 'UCHI-':['内堀通り', '日比谷', 'Hibiya'],'UCHI+':['内堀通り', '竹橋', 'Takebashi'],
 'HAKU-':['白山通り', '神保町', 'Jimbocho'],'HAKU+':['白山通り', '西巣鴨', 'Nishi-sugamo'],
 'KASU-':['春日通り', '茗荷谷', 'Myogadani'],'KASU+':['春日通り', '御徒町', 'Okachimachi'],
 'KAN7-':['環七通り', '板橋本町', 'Itabashi-honcho'],'KAN7+':['環七通り', '大森', 'Omori'],
 'KEI1-':['第一京浜', '新橋', 'Shimbashi'],'KEI1+':['第一京浜', '平和島', 'Heiwajima'],
 '1U+':['1','上野','Ueno'],'1U-':['1','都心環状','C1'],
 'SHOWA+':['昭和通り','上野','Ueno'],'SHOWA-':['昭和通り','新橋','Shimbashi'],
 '2+':['2','戸越','Togoshi'],'2-':['2','都心環状','C1'],
 'KEI2+':['1','第二京浜　池上','Daini Keihin   Ikegami'],'KEI2-':['1','五反田','Gotanda'],
 'MEGU+':['目黒通り','碑文谷','Himonya'],'MEGU-':['目黒通り','白金','Shirokane'],
 'E83+':['E83','第三京浜　横浜','Daisan Keihin   Yokohama'],
 'KAN8+':['環八通り','田園調布','Den-en-chofu'],'KAN8-':['環八通り','瀬田','Seta'],
 'C2+':['C2','大橋','Ohashi'],'C2-':['C2','西新宿','Nishi-shinjuku'],
 'YAMA+':['山手通り','中目黒','Naka-meguro'],'YAMA-':['山手通り','板橋','Itabashi'],
 '3+':['3','用賀　東名','Yoga   Tomei'],'3-':['3','都心環状','C1'],
 '4+':['4','高井戸　中央道','Takaido   Chuo'],'4-':['4','都心環状','C1'],
 'KOS+':['20','甲州街道　調布','Koshu-kaido   Chofu'],'KOS-':['20','甲州街道　新宿','Koshu-kaido   Shinjuku'],
 'ROPP+':['六本木通り','渋谷','Shibuya'],'ROPP-':['六本木通り','六本木','Roppongi'],
 'TAMA+':['246','玉川通り　三軒茶屋','Tamagawa-dori   Sangenjaya'],'TAMA-':['246','玉川通り　渋谷','Tamagawa-dori   Shibuya'],
 'MEJI+':['目白通り','谷原','Yahara'],'E17+':['E17','関越道　所沢','Kan-etsu   Tokorozawa']
}
function access(id,name,exits,joins=[]){
 return {id,name,exits,joins,panels:signs,anchor:Object.keys(exits)[0]||joins[0][0]}
}
export const tokyoStreets=[
 access('nishisugamo','西巣鴨',{},[['HAKU+','NAKA+'],['NAKA-','HAKU-']]),
 access('itabashihoncho','板橋本町',{'5+':['NAKA+'],'5-':['NAKA-'],'NAKA+':['5+'],'NAKA-':['5-']}),
 access('kitaikebukuro','北池袋',{'5+':['KAWA+'],'KAWA-':['5-']}),
 access('takamatsu','高松',{'YAMA-':['C2-']}),
 access('nishiikebukuro','西池袋',{'C2+':['YAMA+'],'C2-':['YAMA-'],'YAMA+':['C2+']}),
 access('nakanochojabashi','中野長者橋',{'C2+':['YAMA+'],'YAMA-':['C2-']}),
 access('shimbashiStreet','新橋',{},[['KEI1-','SHOWA+'],['SHOWA-','KEI1+']]),
 access('yotsuyaStreet','四谷見附',{'SHIN+':['SOTO+'],'SOTO+':['SHIN-'],'SHIN-':['SOTO-'],'SOTO-':['SHIN+']}),
 access('ichigayaStreet','市ヶ谷',{'YASU+':['SOTO+'],'SOTO-':['YASU+']}),
 access('kasugaStreet','春日',{'KASU+':['HAKU+'],'HAKU+':['KASU-'],'KASU-':['HAKU-'],'HAKU-':['KASU+']}),
 access('hanzomonStreet','半蔵門',{},[['SHIN+','UCHI+']]),
 access('oharaStreet','大原',{'KAN7+':['KOS-'],'KAN7-':['KOS+']}),
 access('setaStreet','瀬田',{'KAN8+':['TAMA-']},[['TAMA+','KAN8+']]),
 access('honcho','本町',{'SHOWA+':['1U+'],'1U+':['SHOWA+'],'SHOWA-':['1U-'],'1U-':['SHOWA-']}),
 access('ueno','上野',{'1U+':['SHOWA+'],'SHOWA-':['1U-']}),
 access('togoshi','戸越',{'KEI2-':['2-']},[['2+','KEI2+']]),
 access('meguro','目黒',{'2+':['MEGU+'],'MEGU-':['2-']}),
 {...access('tamagawaIC','玉川IC',{'KAN8+':['E83+'],'KAN8-':['E83+']}),ends:{'E83-':['KAN8+','KAN8-']}},
 access('hatsudaiminami','初台南',{'YAMA+':['C2+'],'C2-':['YAMA-']}),
 access('tomigaya','富ヶ谷',{'YAMA-':['C2-'],'C2+':['YAMA+']}),
 access('hatsudai','初台',{'KOS+':['4+'],'4-':['KOS-']}),
 access('hatagaya','幡ヶ谷',{'4+':['KOS+'],'KOS-':['4-']}),
 access('eifuku','永福',{'4+':['KOS+'],'KOS+':['4+'],'4-':['KOS-'],'KOS-':['4-']}),
 access('takagicho','高樹町',{'3+':['ROPP+'],'ROPP-':['3-']}),
 access('ikejiri','池尻',{'TAMA+':['3+'],'3-':['TAMA-']}),
 access('sangenjaya','三軒茶屋',{'3+':['TAMA+'],'TAMA-':['3-']}),
 access('shibuyaStreet','渋谷',{},[['AOYA+','TAMA+'],['ROPP+','TAMA+'],['TAMA-','ROPP-']]),
 access('nerima','練馬IC',{},[['MEJI-','E17+'],['E17-','MEJI+']])
]

export const isStreet=code=>['SHIBA','NAKA','KAWA','KOS','ROPP','TAMA','MEJI','AOYA','MEIJ','YAMA','KOMA','SHOWA','SHIN','YASU','SOTO','UCHI','HAKU','KASU','KAN7','KAN8','KEI1','KEI2','MEGU'].includes(code)

// Report only direct connections to a playable surface road in manual mode.
// A decorative ramp or a rotary that rejoins the expressway is not one.
const destinations=new Map()
for(const site of tokyoStreets){
 const links=[...site.joins,...Object.entries(site.exits).map(([key,ways])=>[key,ways[0]])]
 for(const [from,to] of links){
  const code=to.slice(0,-1)
  if(isStreet(code))destinations.set(from+':'+site.name,code)
 }
}
export function exitStreet(code,reverse,name){
 return destinations.get(code+(reverse?'-:':'+:')+name)
}
