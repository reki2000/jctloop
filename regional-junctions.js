// Sign destinations keyed by the road in driving order.
const panels={
 'H2+':['2','海老江','Ebie'],'H2-':['2','北港','Hokko'],'H3+':['3','神戸','Kobe'],'H3-':['3','大阪市内','Central Osaka'],
 'H15+':['15','堺','Sakai'],'H15-':['15','環状線','Loop'],'H17+':['17','安治川','Ajigawa'],
 'H14-':['14','大阪市内','Central Osaka'],'H6-':['6','三宝','Sambo'],
 'E84S+':['E84','箱根','Hakone'],'E84S-':['E84','大磯','Oiso'],'E85-':['E85','厚木','Atsugi'],'R135+':['135','石橋　熱海','Ishibashi   Atami'],
 'H11-':['11','環状線','Loop'],'HU+':['出口','梅田','Umeda'],'H14+':['14','松原','Matsubara'],'H12-':['12','大阪市内','Central Osaka'],
 'K3+':['K3','狩場','Kariba'],'E16-':['E16','狩場','Kariba'],'H5-':['5','天保山','Tempozan'],
 'E1+':['E1','名古屋','Nagoya'],'E1-':['E1','東京','Tokyo'],
 'R16+':['R16','狩場','Kariba'],'R16-':['R16','東名　町田','Tomei   Machida'],
 'E85+':['E85','小田原','Odawara'],'E16+':['E16','横須賀','Yokosuka'],
 'K3-':['K3','本牧','Honmoku'],'E83Y+':['E83','戸塚','Totsuka'],'E83Y-':['E83','横浜','Yokohama'],
 'E26+':['E26','松原','Matsubara'],'E26-':['E26','吹田','Suita'],
 'H1+':['1','環状線','Loop'],'H11+':['11','池田','Ikeda'],'H12+':['12','守口','Moriguchi'],
 'H13+':['13','奈良','Nara'],'H13-':['13','大阪市内','Central Osaka'],
 'H16+':['16','天保山','Tempozan'],'H16-':['16','大阪市内','Central Osaka'],
 'H4+':['4','関西空港','Kansai Airport'],'H5+':['5','神戸','Kobe'],
 'H4-':['4','天保山','Tempozan'],'H6+':['6','三宅','Miyake']
}
function site(id,name,exits,ends={},joins=[]){
 const keys=new Set([...Object.keys(exits),...Object.values(exits).flat(),...Object.values(ends).flat(),...joins.map(j=>j[1])])
 const meta=id==='kariba'?{anchor:'R16+',nameEn:'Kariba JCT'}:{}
 return {id,name,...meta,exits,ends,joins,panels:Object.fromEntries([...keys].map(k=>[k,panels[k]]))}
}
export const regionalSites=[
 site('atsugi','厚木IC',{'E1+':['E85+'],'E1-':['E85+']},{'E85-':['E1+','E1-']}),
 site('odawaranishi','小田原西IC',{'E84S+':['E85-'],'E84S-':['E85-']},{'E85+':['E84S-','E84S+']}),
 site('hayakawa','早川JCT',{'E84S+':['R135+']},{'R135-':['E84S-']}),
 site('machida','横浜町田IC',{'E1+':['R16+'],'E1-':['R16+'],'R16-':['E1-','E1+']}),
 site('hodogaya','新保土ヶ谷IC',{'R16+':['E83Y+'],'E83Y-':['R16-']}),
 site('kariba','狩場JCT',{'K3+':['R16-'],'E16-':['R16-']},{'R16+':['K3-','E16+']}),
 site('nakanoshima','中之島JCT',{'H1+':['H11+']},{'H11-':['H1+']}),
 site('tenjinbashi','天神橋JCT',{'H1+':['H12+']},{'H12-':['H1+']}),
 site('higashiosaka','東大阪JCT',{'E26+':['H13+','H13-'],'E26-':['H13-','H13+'],'H13+':['E26-','E26+'],'H13-':['E26+','E26-']}),
 site('tempozan','天保山JCT',{'H4-':['H16-'],'H5-':['H16-']},{'H16+':['H4+','H5+']},[['H4-','H5+'],['H5-','H4+']]),
 site('sambo','三宝JCT',{'H4+':['H6+'],'H4-':['H6+']},{'H6-':['H4+','H4-']}),
 site('minatomachi','湊町JCT',{'H1+':['H15+']},{'H15-':['H1+']}),
 site('minamihiraki','南開JCT',{'H15-':['H17+']},{'H17-':['H15+']}),
 site('miyake','三宅JCT',{'H14-':['H6-']},{'H6+':['H14+']}),
 site('matsubara','松原JCT',{}, {'H14+':['E26-'],'E26+':['H14-']}),
 site('awaza','阿波座JCT',{'H16+':['H3+']},{'H3-':['H16-']}),
 site('ebie','海老江JCT',{'H3-':['H2-']},{'H2+':['H3+']}),
 site('hokko','北港JCT',{'H5+':['H2+'],'H5-':['H2+']},{'H2-':['H5+','H5-']}),
 site('umeda','梅田',{'H11-':['HU+']}),
 site('ebisu','えびすJCT',{'H1+':['H14+']},{'H14-':['H1+']}),
 site('higashisemba','東船場JCT',{'H1+':['H13+'],'H13-':['H1+']}),
 site('moriguchi','守口JCT',{'E26+':['H12-'],'E26-':['H12-']},{'H12+':['E26+','E26-']}),
 site('nishisemba','西船場JCT',{'H1+':['H16+','H13+'],'H16-':['H1+']}, {},[['H16-','H13+'],['H13-','H16+']])
]
