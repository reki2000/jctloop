// Each pair is an allowed movement, in driving order. The surface road
// continues after an entrance just as the expressway continues after an exit.
const signs={
 'C2+':['C2','大橋','Ohashi'],'C2-':['C2','西新宿','Nishi-shinjuku'],
 'YAMA+':['山手通り','中目黒','Naka-meguro'],'YAMA-':['山手通り','初台','Hatsudai'],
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

export const isStreet=code=>['KOS','ROPP','TAMA','MEJI','AOYA','MEIJ','YAMA','KOMA'].includes(code)
