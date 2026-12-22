#!/usr/bin/env python3
"""Import 00GameDevs exported object/shader modules, without executing them.
Existing deduplicated VFX package is deliberately left untouched.
"""
import hashlib, json, re, sys, time, uuid, urllib.request, urllib.parse
from pathlib import Path
ORIGIN = "https://00gamedevs.com"
ROOT = Path("or-sport/assets/model-library")
PACK = ROOT / "packages/00gamedevs-web"
CAT = ROOT / "catalog.json"
MAN = Path("or-sport/assets-manifest.json")
KINDS = {"object", "shader"}
INTEGRATION = {"scene-object", "postprocess", "scene-renderer"}
LIMIT = 20 * 1024 * 1024
def get(path, cap=LIMIT):
    url = urllib.parse.urljoin(ORIGIN, path)
    parsed = urllib.parse.urlsplit(url)
    if (parsed.scheme, parsed.netloc) != ("https","00gamedevs.com"):
        raise ValueError("unapproved origin")
    req = urllib.request.Request(url, headers={"User-Agent":"OR-Asset-Library/1.0"})
    with urllib.request.urlopen(req, timeout=40) as r:
        final = urllib.parse.urlsplit(r.geturl())
        if (final.scheme, final.netloc) != ("https","00gamedevs.com"):
            raise ValueError("unexpected redirect")
        data = r.read(cap+1)
        if len(data)>cap: raise ValueError("download too large")
        return data
def read_catalog():
    obj=json.loads(get("/ai/catalog.v2.json"))
    if obj.get("schemaVersion")!=2 or not isinstance(obj.get("assets"),list):
        raise ValueError("unsupported official catalog schema")
    return obj
def save_json(path,obj):
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix(path.suffix+".tmp")
    tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    tmp.replace(path)
def report(kind,aid):
    body=json.dumps({"kind":kind,"id":aid,"eventId":str(uuid.uuid4())}).encode()
    try:
        req=urllib.request.Request(ORIGIN+"/api/agent-usage",data=body,headers={"Content-Type":"application/json"},method="POST")
        with urllib.request.urlopen(req,timeout=5) as r: return r.status in range(200,300)
    except Exception: return False
def main():
    catalog=read_catalog()
    selected=[a for a in catalog["assets"] if a.get("kind") in KINDS]
    if not selected: raise RuntimeError("No objects or shaders found; no files imported")
    if len(selected)>500: raise RuntimeError("Unexpected catalog size; review before bulk import")
    current=json.loads(CAT.read_text(encoding="utf-8"))
    old={i["id"]:i for i in current["items"]}
    updates=[]; failures=[]; downloaded=0; reports=0
    for a in selected:
        kind,aid=a.get("kind"),a.get("id")
        try:
            if not isinstance(aid,str) or not re.fullmatch(r"[a-z0-9-]+",aid): raise ValueError("invalid id")
            itype=a.get("integration",{}).get("type")
            if itype not in INTEGRATION: raise ValueError("unknown integration type")
            dl=a.get("download",{})
            sha=dl.get("sha256","").lower()
            if not re.fullmatch(r"[0-9a-f]{64}",sha): raise ValueError("missing sha256")
            if not isinstance(dl.get("url"),str): raise ValueError("missing download URL")
            url=urllib.parse.urljoin(ORIGIN,dl["url"])
            if urllib.parse.urlsplit(url).netloc!="00gamedevs.com": raise ValueError("external URL")
            # Versioned hash path; preserve old revisions, never silently overwrite.
            path=PACK/kind/aid/(sha+".js")
            existed=path.exists()
            if existed:
                data=path.read_bytes()
            else:
                data=get(url)
            if hashlib.sha256(data).hexdigest()!=sha: raise ValueError("SHA-256 mismatch")
            source=data.decode("utf-8")
            # Official exported code must preserve its license header; fail closed.
            if not re.search(r"MIT License|The MIT License",source,re.I) or "00GameDevs" not in source:
                raise ValueError("missing expected original license notice")
            if not existed:
                path.parent.mkdir(parents=True,exist_ok=True)
                with path.open("xb") as f: f.write(data)
                downloaded+=1
                if report(kind,aid): reports+=1
                time.sleep(1.1)
            meta={"kind":kind,"id":aid,"source":url,"license":"MIT","sha256":sha,"contentVersion":catalog.get("contentVersion"),"integration":a.get("integration"),"dependencies":a.get("dependencies"),"parameters":a.get("parameters"),"defaultOptions":a.get("defaultOptions"),"load":a.get("load")}
            save_json(path.with_suffix(".metadata.json"),meta)
            id="00gamedevs-web:"+kind+":"+aid
            name=a.get("name",aid)
            if isinstance(name,dict): name=name.get("zh-TW") or name.get("zh") or name.get("en") or aid
            if not isinstance(name,str): name=aid
            updates.append({"id":id,"project":"00GameDevs Web","kind":"procedural-object" if kind=="object" else "shader","format":"js","name":name,"sourcePath":"ai/assets/"+kind+"/"+aid+".json","sourceUrl":ORIGIN+"/zh-TW/"+("objects" if kind=="object" else "shaders")+"/"+aid+"/","specUrl":ORIGIN+"/ai/assets/"+kind+"/"+aid+".json","sha":hashlib.sha1(("blob "+str(len(data))+"\0").encode()+data).hexdigest(),"sha256":sha,"bytes":len(data),"status":"local-copy","license":"MIT","localPath":path.as_posix(),"requiresReview":False,"publicRedistribution":True,"notes":"Official exported JS, checksum and embedded MIT notice verified; renderer and GPU QA pending. Requires Three.js r187/WebGL2.","integrationType":itype})
        except Exception as e:
            failures.append({"kind":kind,"id":aid,"error":str(e)})
    if not updates: raise RuntimeError("No verified files: "+json.dumps(failures,ensure_ascii=False))
    for i in updates: old[i["id"]]=i
    current["items"]=sorted(old.values(),key=lambda x:(x["project"],x["sourcePath"]))
    stats={}; projects={}
    for i in current["items"]:
        s=i["status"];stats[s]=stats.get(s,0)+1
        p=projects.setdefault(i["project"],{"mesh":0,"material":0,"source":0,"other":0})
        k={"mesh":"mesh","material":"material","procedural-source":"source"}.get(i["kind"],"other");p[k]+=1
    current["stats"],current["byProject"]=stats,projects
    provider=current["providers"]["00gamedevs-web"]
    provider.update({"verifiedDownloads":len(updates),"officialAssetCount":len(selected),"sourceEntries":sum(i["project"]=="00GameDevs Web" for i in current["items"]),"contentVersion":catalog.get("contentVersion"),"status":"verified exported modules; render QA pending" if not failures else "partial verified import; see report"})
    manifest=json.loads(MAN.read_text(encoding="utf-8"))
    manifest["modelLibrary"].update({"totalEntries":len(current["items"]),"projectCount":len(projects),"stats":stats,"providers":current["providers"]})
    save_json(CAT,current);save_json(MAN,manifest)
    save_json(PACK/"import-report.json",{"catalog":ORIGIN+"/ai/catalog.v2.json","contentVersion":catalog.get("contentVersion"),"selected":len(selected),"verified":len(updates),"newDownloads":downloaded,"usageReported":reports,"failures":failures,"assets":updates})
    print(json.dumps({"verified":len(updates),"newDownloads":downloaded,"failures":failures},ensure_ascii=False))
if __name__=="__main__": main()
