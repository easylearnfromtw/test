"""Pack the base-colour variants actually sampled by EXODUS. Python 3.11+."""
from pathlib import Path
from urllib.request import Request, urlopen
from hashlib import md5, sha256
from datetime import date
import json
import struct
import sys

CACHE = Path(sys.argv[1])
OUT = Path(__file__).resolve().parents[1] / 'assets/taipei'
OUT.mkdir(parents=True, exist_ok=True)


def fetch(path, url, checksum=None):
    if not path.exists():
        path.parent.mkdir(exist_ok=True, parents=True)
        with urlopen(Request(url, headers={'User-Agent': 'TaipeiExodus/3.0 asset pipeline'})) as r:
            path.write_bytes(r.read())
    data = path.read_bytes()
    if checksum and md5(data).hexdigest() != checksum:
        raise ValueError(f'Checksum mismatch for {path}')
    return data


def align(data, fill=b'\0'):
    return data + fill * (-len(data) % 4)


def chunk(kind, data):
    return struct.pack('<I', len(data)) + kind + data


def pack(key):
    meta = json.loads(fetch(CACHE/key, 'https://api.polyhaven.com/files/'+key))['gltf']['1k']['gltf']
    sources = []

    def source(file):
        ref = meta if file == 'model.gltf' else meta['include'][file]
        sources.append({'url': ref['url'], 'md5': ref['md5']})
        return fetch(CACHE/'gltf'/key/file, ref['url'], ref['md5'])

    obj = json.loads(source('model.gltf'))
    if key == 'brass_pan_01':
        # Rotate the handle down into the shared upright grip, bowl facing the player.
        obj['nodes'][0]['rotation'] = [-2**-.5, 0, 0, 2**-.5]
    data = align(source(obj['buffers'][0]['uri']))
    mat = obj['materials'][0]
    tex = obj['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]
    jpeg = source(obj['images'][tex['source']]['uri'])
    obj['images'] = [{'bufferView': len(obj['bufferViews']), 'mimeType': 'image/jpeg'}]
    obj['textures'] = [{'source': 0}]
    obj['bufferViews'].append({'buffer': 0, 'byteOffset': len(data), 'byteLength': len(jpeg)})
    for mat in obj['materials']:
        for prop in ['extensions', 'normalTexture', 'occlusionTexture', 'emissiveTexture']:
            mat.pop(prop, None)
        mat['pbrMetallicRoughness'] = {'baseColorTexture': {'index': 0}, 'baseColorFactor': [1, 1, 1, 1]}
    obj.pop('extensionsUsed', None)
    data = align(data + jpeg)
    obj['buffers'] = [{'byteLength': len(data)}]
    chunks = chunk(b'JSON', align(json.dumps(obj, separators=(',', ':')).encode(), b' ')) + chunk(b'BIN\0', data)
    glb = struct.pack('<4sII', b'glTF', 2, 12 + len(chunks)) + chunks
    (OUT/(key+'.glb')).write_bytes(glb)
    return {'file': key+'.glb', 'authors': catalog[key]['authors'], 'source': 'https://polyhaven.com/a/'+key,
            'inputs': sources, 'sha256': sha256(glb).hexdigest()}


catalog = json.loads(fetch(CACHE/'poly', 'https://api.polyhaven.com/assets?t=models'))
if '--pan' in sys.argv:
    print(json.dumps(pack('brass_pan_01'), indent=2))
    sys.exit()
manifest = {'retrievalDate': date.today().isoformat(), 'license': 'CC0-1.0',
            'licenseURL': 'https://polyhaven.com/license', 'processingScript': 'tools/pack-cc0.py',
            'assets': [pack(key) for key in ['trashbag', 'covered_car', 'street_lamp_02', 'street_rat',
                'utility_box_01', 'hand_truck', 'barrel_03', 'painted_wooden_bench',
                'cardboard_box_01', 'plastic_crate_01', 'medical_box', 'ammo_box', 'metal_toolbox', 'brass_pan_01']]}
(OUT/'models.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n')
