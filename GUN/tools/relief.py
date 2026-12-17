"""Build the Taipei relief layer from two GLO-30 elevation grids."""
from pathlib import Path
import hashlib
import json
import urllib.request
import io
import numpy as np
from PIL import Image

directory = Path(__file__).resolve().parents[1] / "assets/taipei"
sources = []
tiles = []
for lat, expected in [(25, "e966d68a43d99fe09cf2df90a4cb888ac79e5ae400872eab91a01076fc9e8f2a"),
                      (24, "cdd4e1dc60a0da87a556e07e20f7c20b5dad21eca69e80aadff498743ea3f82f")]:
    key = f"Copernicus_DSM_COG_10_N{lat}_00_E121_00_DEM"
    url = f"https://copernicus-dem-30m.s3.amazonaws.com/{key}/{key}.tif"
    data = urllib.request.urlopen(url, timeout=60).read()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError("Unexpected grid revision")
    sources.append(dict(source=url, sha256=expected))
    tiles.append(np.asarray(Image.open(io.BytesIO(data))))

# One pixel covers 30 m. Match the local coordinates in taipei.py.
q = np.arange(1000) * 30 + 15
cols = np.rint((.5519 + (q-15000)/100910)*3600).astype(int)
rows = np.rint((.937 - (17500-q)/110774)*3600).astype(int)
h = np.concatenate(tiles)[np.ix_(rows,cols)]
dy, dx = np.gradient(h, 30)
light = np.clip((.79 + .76*dx + .65*dy) / np.sqrt(1+dx*dx+dy*dy), .2, 1.3)
tone = np.clip(h/950,0,1)
rgb = np.stack([29+92*tone,49+98*tone,55+76*tone], axis=2)
rgb *= light[:,:,None]
rgb[(h>80) & (h%100<5)] += 13
out = directory/"relief.webp"
Image.fromarray(rgb.astype('uint8')).save(out,quality=93)
meta = dict(sources=sources,retrievalDate="2026-12-17",processingScript="tools/relief.py",
            license="https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM",
            attribution="produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.",
            outputHash=hashlib.sha256(out.read_bytes()).hexdigest(),boundsXZ=[-15000,-12500,15000,17500])
(directory/"relief.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2)+"\n")
