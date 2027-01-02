"""Run with the raw PLATEAU directory as argument, before any road clipping."""
import sys
import json
import runpy
import multiprocessing as mp
import shapely as sh

src = runpy.run_path('plateau-frontage.py')
lines = src['lines']
codes = list(src['profiles'])
tree = sh.STRtree(lines)
# A second pass over a known list of candidates can skip unrelated LOD1 unions.
selected = None
if len(sys.argv)>2:
    with open(sys.argv[2]) as f:
        selected = {r[1] for r in json.load(f)}

def scan(tile):
    hits = []
    for gid, height, ring in src['extract'](tile, ids_of_interest=selected):
        p = sh.Polygon(ring)
        if not p.is_valid:
            continue
        for i in tree.query(p, predicate='intersects'):
            cut = lines[i].intersection(p)
            length = cut.length
            if length >= 1:
                x, z = cut.interpolate(.5, normalized=True).coords[0]
                hits.append((codes[i], gid, round(length, 1), height,
                             round(35.68-z/111000, 6), round(139.75+x/90500, 6)))
    return hits

if __name__ == '__main__':
    tiles = sorted(p for p in src['root'].iterdir() if p.suffix in ('.glb', '.b3dm'))
    if not tiles:
        raise SystemExit('No raw PLATEAU tiles')
    with mp.get_context('fork').Pool(3) as pool:
        rows = {(r[0], r[1]): r for result in pool.imap(scan, tiles) for r in result}
    print(json.dumps(sorted(rows.values())))
