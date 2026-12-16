"""Extract a metric, game-oriented Taipei dataset from a local Geofabrik file.
Python 3.12, osmium 4.4.0, Shapely 2.2.0. Only the derived data is ODbL.
Usage: python tools/taipei.py taiwan-261215.osm.pbf /tmp/city-cache
"""
from datetime import date
from pathlib import Path
from hashlib import sha256
from collections import Counter
import gzip
import json
import math
import pickle
import sys

import osmium as osm
import shapely as shape
import numpy as np

src, cache = map(Path, sys.argv[1:3])
out = Path(__file__).resolve().parents[1] / 'assets/taipei'
out.mkdir(parents=True, exist_ok=True)
origin = (121.5519, 25.0630)
width = dict(motorway=11, trunk=10, primary=10, secondary=9, tertiary=8,
             residential=6, unclassified=6, living_street=5, service=4)
rivers = {'淡水河': 245, '基隆河': 105, '新店溪': 130, '景美溪': 55, '雙溪': 28}
stops = '動物園 木柵 萬芳社區 萬芳醫院 辛亥 麟光 六張犁 科技大樓 大安 忠孝復興 南京復興 中山國中 松山機場 大直 劍南路 西湖 港墘 文德 內湖 大湖公園 葫洲 東湖 南港軟體園區 南港展覽館'.split()


def xy(loc):
    return (round((loc.lon-origin[0])*100910, 1), round((loc.lat-origin[1])*110774, 1))


def read_source():
    admin, metro = {}, {}
    for r in osm.FileProcessor(src, osm.osm.RELATION).with_filter(osm.filter.KeyFilter('admin_level')):
        if r.tags.get('name') in ['臺北市', '台北市'] and r.tags.get('boundary') == 'administrative':
            admin.update({m.ref: None for m in r.members if m.type == 'w' and m.role != 'inner'})
            print('Boundary', r.id, len(admin), flush=True)
    if not admin:
        raise ValueError('No Taipei municipal boundary')
    for n in osm.FileProcessor(src, osm.osm.NODE).with_filter(osm.filter.TagFilter(('railway', 'station'), ('public_transport', 'stop_position'))):
        name = n.tags.get('name', '').rstrip('站')
        if name in stops and 121.5 < n.location.lon < 121.65 and 24.97 < n.location.lat < 25.12:
            if name not in metro or n.tags.get('railway') == 'station':
                metro[name] = xy(n.location)
    print('Stations', metro, flush=True)
    roads, buildings, waterways = [], [], []
    processor = osm.FileProcessor(src).with_locations('flex_mem').with_filter(osm.filter.EntityFilter(osm.osm.WAY))
    for way in processor:
        if not way.nodes or not way.nodes[0].location.valid():
            continue
        loc = way.nodes[0].location
        if way.id in admin:
            admin[way.id] = [xy(n.location) for n in way.nodes]
        if not (121.408 < loc.lon < 121.72 and 24.91 < loc.lat < 25.235):
            continue
        tags = way.tags
        kind = tags.get('highway', '').removesuffix('_link')
        if kind in width and tags.get('tunnel') != 'yes' and tags.get('access') != 'private':
            roads.append(([xy(n.location) for n in way.nodes], width[kind], int(tags.get('bridge','no')!='no'), tags.get('name','')))
        elif tags.get('waterway')=='river':
            waterways.append(([xy(n.location) for n in way.nodes], tags.get('name', '')))
        elif 'building' in tags and way.is_closed() and len(way.nodes)>3 and tags['building'] not in ('roof', 'shed', 'no'):
            floors = tags.get('building:levels', '0')
            buildings.append(([xy(n.location) for n in way.nodes], min(85,int(floors)) if floors.isdigit() else 0))
    print('River names', Counter(n for _,n in waterways).most_common(20), flush=True)
    return admin, metro, roads, buildings, waterways


if not cache.exists():
    cache.write_bytes(pickle.dumps(read_source()))
# This scratch file must be locally produced, never supplied by a map provider.
admin, metro, roads, buildings, waterways = pickle.loads(cache.read_bytes())
polys = shape.get_parts(shape.polygonize([shape.LineString(v) for v in admin.values() if v]))
city = max(polys, key=lambda p:p.area).simplify(9)
print('Area', city.area/1e6, city.bounds, flush=True)
bounds = city.buffer(120)
shape.prepare(bounds)
shape.prepare(city)
data = {'border': np.rint(city.exterior.coords).astype(int).tolist(), 'roads': [], 'houses': [],
        'rivers': [], 'metro': [[s, *metro[s]] for s in stops if s in metro], 'names': ['']}
names = {'':0}
for points,w,b,name in roads:
    if len(points)<2 or not shape.contains_xy(bounds,*points[0]):
        continue
    line = shape.LineString(points).simplify(1)
    if line.length < 2:
        continue
    if name not in names:
        names[name]=len(names)
        data['names'].append(name)
    data['roads'].append([w,b,names[name],*np.rint(line.coords).astype(int).flatten().tolist()])
for points,name in waterways:
    if len(points)<2 or name not in rivers:
        continue
    line = shape.LineString(points).intersection(city.buffer(350)).simplify(5)
    for seg in shape.get_parts(line):
        if seg.length>0:
            data['rivers'].append([rivers[name],name,*np.rint(seg.coords).astype(int).flatten().tolist()])
# Keep an oriented box per footprint. Shrink to leave passageways at shared walls.
for offset in range(0,len(buildings),10000):
    group=buildings[offset:offset+10000]
    polygons=np.array([shape.Polygon(p) for p,_ in group])
    levels=np.array([n for _,n in group])
    area=shape.area(polygons)
    good=(area>32)&(area<18000)&shape.contains(city,shape.centroid(polygons))
    if not good.any():
        continue
    corners=shape.get_coordinates(shape.minimum_rotated_rectangle(polygons[good])).reshape(-1,5,2)[:,:4,:]
    centers=corners.mean(axis=1)
    side=corners[:,1]-corners[:,0]
    a=np.arctan2(-side[:,1],side[:,0])
    w=np.linalg.norm(side,axis=1)
    d=np.linalg.norm(corners[:,2]-corners[:,1],axis=1)
    for (x,z),W,D,angle,h,A in zip(centers,w,d,a,levels[good],area[good]):
        shrink=min(.94,math.sqrt(A/(W*D))*.96)
        if min(W,D)*shrink<4.5:
            continue
        data['houses'].append([round(x),round(z),round(min(56,W*shrink)*10),round(min(56,D*shrink)*10),round(angle*1000),int(h)])
print({k:len(v) for k,v in data.items()},data['metro'],flush=True)
binary=gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=7,mtime=0)
(out/'streets.bin').write_bytes(binary)
manifest={'source':'https://download.geofabrik.de/asia/taiwan/'+src.name, 'attribution':'© OpenStreetMap contributors',
          'retrievalDate':date.today().isoformat(), 'license':'ODbL-1.0', 'licenseURL':'https://www.openstreetmap.org/copyright',
          'processingScript':'tools/taipei.py','originLonLat':origin,'areaKm2':round(city.area/1e6,2),
          'counts':{k:len(v) for k,v in data.items()},'sha256':sha256(binary).hexdigest(),'file':'streets.bin'}
(out/'source.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
