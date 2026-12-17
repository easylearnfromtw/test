#!/usr/bin/env python3
"""Fetch ODbL OSM source geometry and tags for OR-SPORT worlds."""
import json, math, time, pathlib, urllib.request, urllib.parse, os
OUT=pathlib.Path(__file__).resolve().parents[1]/'assets'/'world-osm'
OUT.mkdir(parents=True,exist_ok=True)
sites={'ginza':(35.6717,139.7641,1800,1800),'heping':(25.1578,121.7645,2100,2400),'maldives':(5.83102,73.20935,1800,1800),'central':(24.135,121.276,4200,4200),'alps':(45.9885,7.769,5200,4400)}
selectors=["way[\"building\"]","way[\"building:part\"]","way[\"highway\"]","way[\"natural\"~\"^(coastline|water|wood|scrub|sand|beach|bare_rock|scree|grassland)$\"]","way[\"landuse\"~\"^(forest|grass|orchard|residential|commercial|retail|reservoir)$\"]","way[\"golf\"]","way[\"leisure\"~\"^(golf_course|park|garden)$\"]","way[\"waterway\"]","way[\"amenity\"=\"parking\"]","node[\"natural\"=\"tree\"]","relation[\"natural\"~\"^(water|wood|scrub)$\"]","relation[\"landuse\"~\"^(forest|grass|reservoir)$\"]"]
hosts=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter']
missing=[]
for name,(lat,lon,w,d) in sites.items():
    dl=d/2/110540; dw=w/2/(111320*math.cos(math.radians(lat)))
    bbox=','.join(f'{v:.6f}' for v in (lat-dl,lon-dw,lat+dl,lon+dw))
    query='[out:json][timeout:90];('+''.join(s+'('+bbox+');' for s in selectors)+');out tags geom;'
    for host in hosts:
        try:
            req=urllib.request.Request(host,data=urllib.parse.urlencode({'data':query}).encode(),headers={'User-Agent':'OR-SPORT open-data map builder (github.com/easylearnfromtw/test)','Accept':'application/json'})
            with urllib.request.urlopen(req,timeout=120) as resp: data=json.load(resp)
            if not data.get('elements') or data.get('remark'): raise ValueError('empty or incomplete result')
            data['attribution']='© OpenStreetMap contributors'; data['license']='ODbL-1.0'; data['bbox']=bbox
            target=OUT/(name+'.json'); tmp=target.with_suffix('.tmp'); tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8'); tmp.replace(target)
            print(name,len(data['elements']),flush=True); break
        except Exception as e: print(name,host,e,flush=True); time.sleep(5)
    else:
        print(name,'unavailable; existing pack preserved',flush=True)
        if not (OUT/(name+'.json')).exists(): missing.append(name)
    time.sleep(3)

if missing:
    raise SystemExit('Missing real OSM source packs: '+', '.join(missing))
