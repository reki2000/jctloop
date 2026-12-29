// + follows the stored centreline. The three existing eastern sites stay
// in movements-data alongside the other Ken-O and Shin-Tomei movements.
const main={'E1+':['E1','名古屋　大阪','Nagoya   Osaka'],'E1-':['E1','静岡　東京','Shizuoka   Tokyo']}
function terminal(id,name,code,panel,up=false){
 const out=code+(up?'-':'+'),back=code+(up?'+':'-')
 return {id,name:name+'JCT',exits:{'E1+':[out],'E1-':[out]},ends:{[back]:['E1+','E1-']},
  panels:{...main,[out]:panel}}
}
export const tomeiSites=[
 terminal('aoba','横浜青葉','K7',['K7','横浜港北　生麦','Kohoku   Namamugi'],true),
 terminal('shimizu','清水','E52',['E52','新清水　新東名','Shin-Shimizu   Shin-Tomei']),
 {id:'shinShimizu',name:'新清水JCT',exits:{'E1AW+':['E52-'],'E1AW-':['E52-']},ends:{'E52+':['E1AW+','E1AW-']},
  panels:{'E1AW+':['E1A','新静岡','Shin-Shizuoka'],'E1AW-':['E1A','御殿場','Gotemba'],'E52-':['E52','清水　東名','Shimizu   Tomei']}},
 terminal('mikkabi','三ヶ日','E69',['E69','浜松いなさ　新東名','Hamamatsu-Inasa   Shin-Tomei']),
 {id:'toyota',name:'豊田JCT',exits:{'E1+':['E1AI-','E1AI+'],'E1-':['E1AI+','E1AI-'],'E1AI+':['E1+','E1-'],'E1AI-':['E1-','E1+']},
  panels:{...main,'E1AI-':['E1A','四日市　伊勢湾岸道','Yokkaichi   Isewangan'],'E1AI+':['E1A','静岡　新東名','Shizuoka   Shin-Tomei']}},
 {id:'nisshin',name:'日進JCT',exits:{'E1+':['NS+']},ends:{'NS-':['E1-']},
  panels:{...main,'NS+':['','長久手　瀬戸','Nagakute   Seto']}},
 terminal('komaki','小牧','E19',['E19','多治見　長野','Tajimi   Nagano'])
]
