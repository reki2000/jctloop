"""Run after plateau-frontage.py against the same PLATEAU 2025 cache.
Stations span the street, so keep the entire footprint before road clipping.
"""
from pathlib import Path
import json,runpy,sys
root=Path(sys.argv[1])
extract=runpy.run_path('plateau-frontage.py')['extract']
sites=json.load(open('street-rail.json'))
ids={r['gml'] for r in sites if r['gml']}
files={'13106-18-232852-39534_bldg_Building.glb','13115-data221.b3dm',
       '13120-data191.b3dm','13114-data91.b3dm','13101-data0.b3dm'}
out={}
for name in sorted(files):
 for key,h,coords in extract(root/name,limit=False):
  if key in ids:
   out[key]={'height':h,'ring':coords[:-1]}
if set(out)!=ids:raise ValueError(ids-set(out))
Path('station-floors.json').write_text(json.dumps(out,indent=1)+'\n')
