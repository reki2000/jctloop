import {ramp} from './coastal-links.js'

// The two directional flyovers cross their source roads. Fit each branch
// and its forced merge as one curve so the two route changes share tangents.
export function airportLinks(network){
 const id=code=>network.findIndex(r=>r.code===code)
 const haneda=id('1H'),bay=id('B'),connector=id('B-L')
 const last=network[connector].path.length-1
 function build(section,src,sample,dest,end,via,signs,mergeJa,mergeEn){
  const rev=src===bay,shift=rev?4:0
  const name=rev?'東海JCT':'昭和島JCT',exit=rev?'昭和島JCT':'東海JCT'
  const source=network[src].path.slice().reverse(),i=source.length-1-sample
  const target={path:network[dest].path,index:end}
  const fit=ramp(source,i,target,via)
  const first=fit.start/25,path=fit.path.slice(first,first+last+1)
  const start=fit.start+(last-2)*25
  const left={section,name,rid:connector,rev,path,start:0,side:1,shift,coastal:true,alt:source.slice(i,i+13)}
  const [a,b]=signs
  const fork={name,section,rid:src,rev:true,at:i*25,side:-1,shift,left,signs,
   ja:(shift?'左端 ':'左 ')+a[0]+' '+a[1]+' ／ 右 '+b[0]+' '+b[1],
   en:(shift?'Far left ':'Left ')+a[0]+' '+a[2]+' / Right '+b[0]+' '+b[2]}
  const merge={section:section+'Merge',name:exit,rid:connector,rev,at:(last-2)*25,
   seam:true,only:true,ja:mergeJa,en:mergeEn,
   left:{name:exit,section:section+'Merge',rid:dest,rev:false,only:true,path:fit.path,start}}
  return [fork,merge]
 }
 // Control heights use the same units as network.json (0.28 m per unit).
 const [showa,tokaiMerge]=build('showa',haneda,400,bay,1536,
  [[-115,12120,10],[-106,12022,26],[-60,11938,31],[78,11826,18],
   [210,11674,4],[409,11448,1],[535,11292,2],[576,11195,3],[582,11065,3],[527,10753,4]],
  [['B','中央道　東関東道','Chuo   Higashi-Kanto'],['1','都心環状','Inner Circular']],
  '湾岸線 東行き・大井方面に合流','Merge onto B east · Oi')
 const [tokai,showaMerge]=build('tokai',bay,1524,haneda,412,
  [[558,10835,8],[586,10940,23],[597,11060,33],[568,11207,28],[476,11373,10],
   [342,11523,1],[147,11753,2],[18,11894,3],[-40,11982,4],[-94,12180,3],[-113,12300,2]],
  [['1','横浜公園　横羽線','Yokohama-koen   Yokohane'],['B','空港中央　大黒ふ頭','Haneda Airport   Daikoku']],
  '1号 羽田・横浜方面に合流','Merge onto Route 1 · Haneda / Yokohama')
 return {showa,tokai,tokaiMerge,showaMerge}
}
