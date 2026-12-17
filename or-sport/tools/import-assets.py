#!/usr/bin/env python3
"""Download pinned CC0 peak GLBs and record SHA256, without auto-pushing."""
import hashlib, json, pathlib, struct, urllib.request
dest=pathlib.Path(__file__).resolve().parents[1]/"assets"/"mountains"
dest.mkdir(parents=True,exist_ok=True)
out=[]
for n in range(3):
    url=f"https://tevy.dev/models/mountain-peak/v1/lod{n}.glb"
    p=dest/f"mountain-peak-lod{n}.glb"
    with urllib.request.urlopen(url,timeout=40) as r:
        data=r.read(8_000_001)
    if len(data)<20 or len(data)>8_000_000 or struct.unpack_from("<4sII",data)!=(b"glTF",2,len(data)):
        raise ValueError(f"Invalid GLB: {url}")
    tmp=p.with_suffix(".tmp")
    tmp.write_bytes(data)
    tmp.replace(p)
    out.append({"file":p.name,"url":url,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"license":"CC0-1.0"})
(dest/"peak-lock.json").write_text(json.dumps(out,indent=2)+"\n")
print("Verified",len(out),"GLBs")
