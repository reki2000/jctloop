"""python3 -m pip install osmium
python3 osm-crossings.py kanto-latest.osm.pbf
Source https://download.geofabrik.de/asia/japan/kanto.html (ODbL).
"""
import json, math, sys
from collections import defaultdict
from pathlib import Path
import osmium

roads=json.loads(Path('data/network.json').read_text())
nodes=json.loads(Path('street-nodes.json').read_text())
# Reviewed road/node pairs and projection limits (see STREET-SIGNALS.md).
preferred={('KAN8',286841411):40}
off_route={('KAN8',12319916321)}
for rule in json.loads(Path('signal-review.json').read_text()):
    code=rule['code']
    off_route.update((code,nid) for nid in rule.get('exclude',[]))
    if 'prefer' in rule:
        preferred[code,rule['prefer']]=rule['limit']
bins=defaultdict(list)
for road in roads:
    code=road['code']
    if code not in nodes: continue
    pad=max([25]+[v for (c,_),v in preferred.items() if c==code])
    path=road['path']
    for i,((x,z,*_), (u,v,*_)) in enumerate(zip(path,path[1:])):
        for a in range(math.floor((min(x,u)-pad)/100),math.floor((max(x,u)+pad)/100)+1):
            for b in range(math.floor((min(z,v)-pad)/100),math.floor((max(z,v)+pad)/100)+1):
                bins[a,b].append((code,i,x,z,u-x,v-z))
matches=defaultdict(list)
source=osmium.FileProcessor(sys.argv[1],osmium.osm.NODE).with_filter(osmium.filter.KeyFilter('name','name:ja'))
for n in source:
    if n.tags.get('highway')!='traffic_signals' and n.tags.get('junction')!='yes': continue
    name=n.tags.get('name:ja') or n.tags.get('name')
    if not name: continue
    x=(n.location.lon-139.75)*90500
    z=(35.68-n.location.lat)*111000
    best={}
    for code,i,u,v,dx,dz in bins[x//100,z//100]:
        t=max(0,min(1,((x-u)*dx+(z-v)*dz)/max(1,dx*dx+dz*dz)))
        gap=math.hypot(x-u-dx*t,z-v-dz*t)
        if (code,n.id) in off_route: continue
        if gap<=preferred.get((code,n.id),22) and (code not in best or gap<best[code][0]):
            best[code]=(gap,round((i+t)*25))
    for code,(gap,m) in best.items():
        matches[code].append((gap,m,name,n.tags.get('name:en') or '',n.id))
out={}
for code,items in sorted(matches.items()):
    selected=[]
    for gap,m,name,en,id in sorted(items,key=lambda item:((code,item[-1]) not in preferred,item)):
        # Use the closest signal in a group. Align with an existing road crossing.
        nearest=min(nodes[code],key=lambda row:abs(row[0]-m))[0]
        if abs(nearest-m)<=30: m=nearest
        if any(abs(row[0]-m)<(100 if row[1]==name else 55) for row in selected): continue
        selected.append([m,name,en,id])
    out[code]=sorted(selected)
Path('osm-crossings.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(out),sum(map(len,out.values())))
