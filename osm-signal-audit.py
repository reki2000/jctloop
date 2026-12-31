"""Run after osm-crossings.py using the same Geofabrik Kanto PBF."""
import json, sys, math
from collections import defaultdict
from pathlib import Path
import osmium

def read(path):
    return json.loads(Path(path).read_text())

rules=read('signal-review.json')
evidence={r['way']:[] for r in rules}
for r in rules:
    evidence[r['way']].append(r)
verified=set()
signals=read('osm-crossings.json')
for code in read('street-nodes.json'):
    signals.setdefault(code,[])
roads={r['code']:r for r in read('data/network.json') if r['code'] in signals}
ways={s[3]:set() for rows in signals.values() for s in rows}
samples=defaultdict(list)
for code,r in roads.items():
    for i,(x,z,*_) in enumerate(r['path']):
        samples[x//100,z//100].append((code,i*25,x,z))
unnamed=defaultdict(set)
crossing=set()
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
                    if n.tags.get('crossing') not in (None,'no') or n.tags.get('traffic_signals')=='crossing':
                        crossing.add(n.id)

# Count distinct incident road segments, even when a way continues through the node.
arms={nid:set() for nid in set(ways).union(*unnamed.values())}
source=osmium.FileProcessor(sys.argv[1],osmium.osm.WAY).with_filter(osmium.filter.KeyFilter('highway'))
for w in source:
    for r in evidence.get(w.id,()):
        if 'exclude' in r:
            valid=w.tags.get('layer','0')!='0' or w.tags.get('cutting')=='yes'
        else:
            valid=any(n.ref==r.get('prefer',r['id']) for n in w.nodes)
        if valid:verified.add((r['code'],r['id']))
    if w.tags['highway'] not in ('primary','secondary','trunk','tertiary','primary_link','secondary_link','trunk_link','unclassified','residential'):continue
    for i,n in enumerate(w.nodes):
        if n.ref in arms:
            if i: arms[n.ref].add(w.nodes[i-1].ref)
            if i+1<len(w.nodes): arms[n.ref].add(w.nodes[i+1].ref)
        if n.ref in ways:
            for k in ('name','alt_name','name:ja','ref'):
                ways[n.ref].update(v.strip() for v in w.tags.get(k,'').split(';') if v.strip())

junctions={code:{n for n in ids if len(arms[n])>=3} for code,ids in unnamed.items()}
def counts(ids):
    return [sum(len(arms[n])>=3 for n in ids),
            sum(len(arms[n])<3 and n in crossing for n in ids),
            sum(len(arms[n])<3 and n not in crossing for n in ids)]
lines=['# 交差点の道路名照合','',
       '[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)・[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。Geofabrik 関東の同一ファイルで osm-crossings.py の後に python3 osm-signal-audit.py kanto-latest.osm.pbf を実行。','',
       '信号・交差点ノードを含む車道の名称、別名、路線番号を比較。名称が一致しなくても、交差道路側だけに信号がある場合や通称道路の区間外を走る場合があります。候補を自動削除しません。','',
       '無名候補は収録線の25 mごとの点から22 m以内、登録済みの名称から進行距離で100 m超離れた無名信号のノード数。車道で直接隣接する異なるノードが3つ以上の信号を分岐候補とし、残りを横断タグありとその他に分けます。立体交差・分離車道・停止線側の信号は別途確認が必要です。名前は推定しません。','',
       '|通り|採用候補|道路名一致|要確認|無名分岐候補|横断タグあり（2枝以下）|その他（2枝以下）|','|---|---:|---:|---:|---:|---:|---:|']
review=[]
for code,rows in signals.items():
    title=roads[code]['ja']
    missing=0
    for m,name,_,nid in rows:
        if title in ways[nid]:continue
        missing+=1
        labels='、'.join(sorted(ways[nid])).replace('|','｜') or '名称・番号なし'
        review.append(f'|{title}|{m}|[{name}](https://www.openstreetmap.org/node/{nid})|{labels}|{len(arms[nid])}|')
    a,b,c=counts(unnamed[code])
    lines.append(f'|{title}|{len(rows)}|{len(rows)-missing}|{missing}|{a}|{b}|{c}|')
lines+=['','## 現地位置を確認する候補','', '|通り|順方向 m|OSM|接続道路の名称・番号|車道の枝数|','|---|---:|---|---|---:|',*review]
lines+=['','## 個別照合の記録','',
        '上表の要確認は名称の機械的不一致です。以下は調査時点の候補ごとに車道の接続と階層を確認した結果です。距離は変更前の順方向距離です。保留は名称を維持し、路線の線形を別途確認します。地理院の列は[地理院地図ベクトル](https://maps.gsi.go.jp/vector/)の地上道路から抽出した3枝以上の最寄り分岐までの距離（25 m以内）です。変更先があれば変更先で計測。「—」は条件内に該当なし。異なる階層や別の道路の分岐もあり、距離だけでは道路名を確定できません。','',
        '|通り|旧 m|調査対象|処理|根拠の車道|地理院 m|所見|','|---|---:|---|---|---|---:|---|']
for r in rules:
    code,nid=r['code'],r['id']
    if (code,nid) not in verified:
        raise ValueError(f'Recheck OSM way {r["way"]} for {code} {nid}')
    gap=r["gsiGap"] if r["gsiGap"] is not None else "—"
    action='保留'
    if 'exclude' in r:action='立体交差・本線から除外'
    elif 'prefer' in r:action=f'[変更先](https://www.openstreetmap.org/node/{r["prefer"]})'
    elif code=='SHIBA':action='連絡路として維持'
    lines.append(f'|{roads[code]["ja"]}|{r["m"]}|[{r["name"]}](https://www.openstreetmap.org/node/{nid})|{action}|[{r["way"]}](https://www.openstreetmap.org/way/{r["way"]})|{gap}|{r["note"]}|')
lines+=['','## 無名信号の確認先（3枝以上）','']
for code in sorted(unnamed):
    if not junctions[code]:continue
    links=[f'[{nid}](https://www.openstreetmap.org/node/{nid})' for nid in sorted(junctions[code])]
    lines.append('- '+roads[code]['ja']+'　'+'、'.join(links))
Path('SIGNAL-AUDIT.md').write_text('\n'.join(lines)+'\n')
print(len(review),sum(map(len,unnamed.values())))
