// Operational entrances on Shutoko's ETC-only list, checked 2026-12-27.
// https://www.shutoko.jp/ss/etc_only_no_cash/ — planned conversions excluded.
// Direction order matches the game: outbound/inner/east, inbound/outer/west.
const entries={
 'C1':['代官町 宝町 神田橋 芝公園 霞が関 飯倉','汐留 神田橋 芝公園 霞が関'],
 '1U':['本町','上野 入谷 本町'],
 '1H':['勝島 羽田 芝浦','空港西 羽田 芝浦 鈴ヶ森'],
 '2':['','天現寺'],
 '3':['池尻 渋谷','三軒茶屋 渋谷 高樹町'],
 '4':['初台 外苑','代々木 外苑 幡ヶ谷 新宿 永福'],
 '5':['一ツ橋 東池袋 板橋本町 飯田橋','北池袋 東池袋 板橋本町 西神田 護国寺'],
 '6M':['向島 堤通 浜町 箱崎','向島 堤通 浜町 箱崎 駒形'],
 '6S':['八潮南 加平','八潮南 加平'],
 '9':['福住','木場'],
 '10':['晴海 豊洲',''],
 'C2':['初台南 千住新橋 四つ木 平井大橋 扇大橋 清新町 滝野川 王子南 西池袋','中環大井南 中野長者橋 五反田 千住新橋 四つ木 富ヶ谷 小菅 扇大橋 王子北 船堀橋 高松'],
 'S1':['新郷 足立入谷 鹿浜橋','加賀 安行 新郷 鹿浜橋'],
 'S2':['新都心 新都心西','さいたま見沼 新都心 新都心西'],
 'S5':['浦和北','浦和南'],
 'B':['大井 大黒ふ頭 新木場 杉田 磯子 葛西','三渓園 大黒ふ頭 新木場 杉田 湾岸環八 臨海副都心 葛西'],
 'K1':['みなとみらい 大師 東神奈川 横浜駅東口 浅田','みなとみらい 大師 東神奈川 汐入 浜川崎'],
 'K3':['新山下 阪東橋','新山下 永田 石川町 花之木'],
 'K6':['','殿町'],
 'K7':['岸谷生麦 新横浜 馬場','岸谷生麦 新横浜 馬場'],
}
export function entranceInfo(code,name,station,reverse,kind){
 if(!['entry','exit','both'].includes(kind))return
 const number=code==='6M'&&name==='浜町'?'604':code==='6M'&&name==='清洲橋'?'603':
  code==='6M'&&name==='箱崎'?(kind==='entry'?'601':kind==='exit'?'602':'601/602'):
  code==='C2'&&name==='小菅'?'C40':
  code==='C2'&&name==='中環小松川'?'C45':code==='7'&&name==='小松川'?'703':''
 if(code==='C2'&&station>46125)code='B'
 const list=entries[code]?.[+reverse]?.split(' ')
 const etc=kind!=='exit'&&name.split('/').some(n=>list?.includes(n))
 if(reverse&&code==='C1'&&name==='神田橋')return {etc,number,exitNumber:'29'}
 if(!reverse&&code==='5'&&['西神田','早稲田'].includes(name))return {etc,number,exitNumber:name==='西神田'?'501':'503'}
 if(etc||number)return {etc,number}
}
