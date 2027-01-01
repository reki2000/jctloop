"""Street clearances exported from the game's metric cross sections."""
import json
import subprocess
from shapely.geometry import LineString

def profiles():
    return json.loads(subprocess.check_output(['node', 'street-corridors.mjs']))

def segments(path):
    for (x,z,w),(u,v,t) in zip(path,path[1:]):
        if (x,z)!=(u,v):
            yield LineString([(x,z),(u,v)]),max(w,t)

if __name__ == '__main__':
    # Verify final 0.1 m quantization, including long edges between vertices.
    import zlib
    from pathlib import Path
    import numpy as np
    import shapely as sh

    spans = [(s, w - .75, code) for code, path in profiles().items()
             if code != 'RB' for s, w in segments(path)]
    lines = np.array([s for s, _, _ in spans])
    widths = np.array([w for _, w, _ in spans])
    rows = json.loads(zlib.decompress(Path('public/plateau.bin').read_bytes()))['rows']
    polygons = np.array([sh.Polygon([((row[2]+x)/10, (row[3]+z)/10)
                         for x,z in zip(row[6::2],row[7::2])]) for _,row,*_ in rows])
    a,b = sh.STRtree(lines).query(polygons, predicate='dwithin', distance=widths.max()+1)
    clearance = sh.distance(polygons[a],lines[b])-widths[b]
    i = clearance.argmin()
    print(len(rows), 'buildings, minimum sidewalk clearance', round(clearance[i],3),
          'm on', spans[b[i]][2])
    if clearance[i]<0:
        raise ValueError(f'Building overlaps a sidewalk: {rows[a[i]][1][:4]}')
