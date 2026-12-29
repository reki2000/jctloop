"""Rebuild the offline GSI tiles. Requires Pillow and NumPy."""
import io
import json
import struct
import sys
import urllib.request
import zlib
from pathlib import Path

import numpy as np
from PIL import Image

cache = Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)
output = bytearray()
for zoom, x, y in json.loads(Path('data/relief-tiles.json').read_text()):
    path = cache / f'{zoom}-{x}-{y}.png'
    if not path.exists():
        url = f'https://cyberjapandata.gsi.go.jp/xyz/dem_png/{zoom}/{x}/{y}.png'
        with urllib.request.urlopen(url, timeout=30) as response:
            data = response.read()
        Image.open(io.BytesIO(data)).verify()
        path.write_bytes(data)
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(int)
    cm = rgb @ [65536, 256, 1]
    water = cm == 8388608
    # Negative elevations are land below datum. Reserve the missing
    # value for water before converting to square-root quantized metres.
    cm[cm >= 8388608] = 0
    output.extend(struct.pack('<HHH', zoom, x, y))
    if zoom == 10:
        tile = np.rint(np.sqrt(cm / 100) * 4).clip(0, 254).astype('uint8')
        tile[water] = 255
    else:
        tile = np.packbits(water)
    output.extend(tile.tobytes())

Path('public/relief.bin').write_bytes(zlib.compress(output, 9))
