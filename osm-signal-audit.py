"""Run after osm-crossings.py using the same Geofabrik Kanto PBF."""
import json, sys, math
from collections import defaultdict
from pathlib import Path
import osmium

def read(path):
    return json.loads(Path(path).read_text())

signals=read('osm-crossings.json')
roads={r['code']:r for r in read('data/network.json') if r['code'] in signals}
ways={s[3]:set() for rows in signals.values() for s in rows}
samples=defaultdict(list)
for code,r in roads.items():
    for i,(x,z,*_) in enumerate(r['path']):
        samples[x//100,z//100].append((code,i*25,x,z))
unnamed=defaultdict(set)
nodes=osmium.FileProcessor(sys.argv[1],osmium.osm.NODE).with_filter(osmium.filter.TagFilter(('highway','traffic_signals')))
for n in nodes:
    if n.tags.get('name') or n.tags.get('name:ja'):continue
    x=(n.location.lon-139.75)*90500
    z=(35.68-n.location.lat)*111000
    for a in range(int(x//100)-1,int(x//100)+2):
        for b in range(int(z//100)-1,int(z//100)+2):
            for code,m,u,v in samples[a,b]:
                if math.hypot(x-u,z-v)<=22 and all(abs(row[0]-m)>100 for row in signals[code]):
                    unnamed[code].add(n.id)

source=osmium.FileProcessor(sys.argv[1],osmium.osm.WAY).with_filter(osmium.filter.KeyFilter('highway'))
for w in source:
    if w.tags['highway'] not in ('primary','secondary','trunk','tertiary','primary_link','secondary_link','trunk_link','unclassified','residential'):continue
    for n in w.nodes:
        if n.ref in ways:
            for k in ('name','alt_name','name:ja','ref'):
                ways[n.ref].update(v.strip() for v in w.tags.get(k,'').split(';') if v.strip())

lines=['# 交差点の道路名照合','',
       '[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)・[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。Geofabrik 関東の同一ファイルで osm-crossings.py の後に python3 osm-signal-audit.py kanto-latest.osm.pbf を実行。','',
       '信号・交差点ノードを含む車道の名称、別名、路線番号を比較。名称が一致しなくても、交差道路側だけに信号がある場合や通称道路の区間外を走る場合があります。候補を自動削除しません。','',
       '無名候補は収録線の25 mごとの点から22 m以内、登録済みの名称から進行距離で100 m超離れた無名信号のノード数。交差点数とは異なり、横断歩道の信号も含みます。名前は推定しません。','',
       '|通り|採用候補|道路名一致|要確認|無名候補|','|---|---:|---:|---:|---:|']
review=[]
for code,rows in signals.items():
    title=roads[code]['ja']
    missing=0
    for m,name,_,nid in rows:
        if title in ways[nid]:continue
        missing+=1
        labels='、'.join(sorted(ways[nid])).replace('|','｜') or '名称・番号なし'
        review.append(f'|{title}|{m}|[{name}](https://www.openstreetmap.org/node/{nid})|{labels}|')
    lines.append(f'|{title}|{len(rows)}|{len(rows)-missing}|{missing}|{len(unnamed[code])}|')
lines+=['','## 現地位置を確認する候補','', '|通り|順方向 m|OSM|接続道路の名称・番号|','|---|---:|---|---|',*review]
lines+=['','## 無名信号の確認先','']
for code in sorted(unnamed):
    links=[f'[{nid}](https://www.openstreetmap.org/node/{nid})' for nid in sorted(unnamed[code])]
    lines.append('- '+roads[code]['ja']+'　'+'、'.join(links))
Path('SIGNAL-AUDIT.md').write_text('\n'.join(lines)+'\n')
print(len(review),sum(map(len,unnamed.values())))
