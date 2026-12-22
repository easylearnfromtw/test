#!/usr/bin/env python3
"""Import pinned CC0 character/street assets; validate bytes, GLB structure and embedded dependencies. No upstream code executed."""
import hashlib,json,os,re,struct,subprocess,tempfile
from pathlib import Path
ROOT=Path("or-sport/assets/model-library")
PACK=ROOT/"aaa/packages/people-streets"
CAT=ROOT/"catalog.json"
MAN=Path("or-sport/assets-manifest.json")
def git(cwd,*args):
    return subprocess.check_output(["git","-C",str(cwd),*args])
def write_json(p,obj):
    p.parent.mkdir(parents=True,exist_ok=True)
    t=p.with_suffix(p.suffix+".tmp")
    t.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    t.replace(p)
def gitsha(data):
    return hashlib.sha1(("blob "+str(len(data))+"\0").encode()+data).hexdigest()
def inspect_glb(data):
    if len(data)<20 or len(data)>25*1024*1024: raise ValueError("Invalid GLB size")
    magic,ver,size,n,typ=struct.unpack_from("<4sIIII",data)
    if magic!=b"glTF" or ver!=2 or size!=len(data) or typ!=0x4e4f534a or n+20>len(data): raise ValueError("Invalid GLB header")
    obj=json.loads(data[20:20+n])
    for k in ("buffers","images"):
        for v in obj.get(k,[]):
            if v.get("uri") and not v["uri"].startswith("data:"): raise ValueError("External dependency: "+v["uri"])
    return {"animations":len(obj.get("animations",[])),"animationNames":[a.get("name","") for a in obj.get("animations",[])],"skinCount":len(obj.get("skins",[])),"jointCount":max((len(s.get("joints",[])) for s in obj.get("skins",[])),default=0),"meshCount":len(obj.get("meshes",[]))}
def main():
    sources=json.loads((PACK/"sources.json").read_text())
    catalog=json.loads(CAT.read_text())
    registry={x["id"]:x for x in catalog["items"]}
    # Deduplicate by original source path and ID; never discard other catalog entries.
    report=[]; failures=[]
    with tempfile.TemporaryDirectory(prefix="or-cc0-") as t:
        for s in sources["packs"]:
            repo=Path(t)/s["key"];repo.mkdir()
            git(repo,"init","-q")
            git(repo,"remote","add","origin","https://github.com/"+s["repo"]+".git")
            git(repo,"config","remote.origin.promisor","true")
            git(repo,"config","remote.origin.partialclonefilter","blob:none")
            git(repo,"fetch","--depth=1","--filter=blob:none","origin",s["ref"])
            if git(repo,"rev-parse","FETCH_HEAD").decode().strip()!=s["ref"]: raise ValueError("Source revision mismatch")
            git(repo,"sparse-checkout","init","--no-cone")
            paths=["/"+s["licensePath"]]+["/"+s["base"]+"/"+g+"/" for g in s["groups"]] if s["groups"] else ["/"+s["licensePath"],"/"+s["base"]+"/"]
            subprocess.run(["git","-C",str(repo),"sparse-checkout","set","--no-cone","--stdin"],input=("\n".join(paths)+"\n").encode(),check=True)
            git(repo,"checkout","--detach",s["ref"])
            notice=(repo/s["licensePath"]).read_bytes()
            if b"CC0" not in notice or b"creativecommons.org/publicdomain/zero/1.0" not in notice: raise ValueError("CC0 evidence missing")
            target=PACK/s["key"];target.mkdir(parents=True,exist_ok=True)
            (target/"LICENSE.txt").write_bytes(notice)
            tree={}
            for line in git(repo,"ls-tree","-r",s["ref"]).decode().splitlines():
                meta,p=line.split("\t",1);mode,kind,sha=meta.split()
                if kind=="blob":tree[p]=sha
            glbs=[]
            for p,sha in sorted(tree.items()):
                if not p.startswith(s["base"]+"/") or not p.endswith(".glb"):continue
                if s["groups"] and p.split("/")[1] not in s["groups"]:continue
                glbs.append((p,sha))
            if len(glbs)!=s["expected"]:raise ValueError("Unexpected pack count "+s["key"]+" "+str(len(glbs)))
            for p,sha in glbs:
                try:
                    data=(repo/p).read_bytes()
                    if gitsha(data)!=sha: raise ValueError("Blob mismatch")
                    meta=inspect_glb(data)
                    dest=target/p;dest.parent.mkdir(parents=True,exist_ok=True)
                    if dest.exists() and gitsha(dest.read_bytes())!=sha: raise ValueError("Existing destination differs; manual review")
                    if not dest.exists():dest.write_bytes(data)
                    catkey="aaa-people-streets:"+s["key"]+":"+p
                    group=p.split("/")[1] if s["groups"] else "adventurers"
                    entry={"id":catkey,"project":"AAA People & Streets / "+("Kenney" if s["key"]=="kenney" else "KayKit"),"kind":"mesh","format":"glb","name":Path(p).name,"sourceRepo":s["repo"],"sourceRef":s["ref"],"sourcePath":p,"sourceUrl":"https://github.com/"+s["repo"]+"/blob/"+s["ref"]+"/"+p,"sha":sha,"sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data),"status":"local-copy","license":"CC0-1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/","author":s["author"],"attributionRequired":False,"publicRedistribution":True,"commercialUse":True,"requiresReview":False,"localPath":dest.as_posix(),"category":group,"notes":"Pinned CC0 GLB, original binary verified. Embedded dependencies verified; animation/geometry render QA pending.",**meta}
                    # Copy matching small preview if supplied by this source.
                    thumb=Path(p).parent/"thumbs"/(Path(p).stem+".webp")
                    if thumb.as_posix() in tree and (repo/thumb).is_file():
                        td=(repo/thumb).read_bytes()
                        if gitsha(td)==tree[thumb.as_posix()] and len(td)<500000:
                            tp=target/thumb;tp.parent.mkdir(parents=True,exist_ok=True);tp.write_bytes(td);entry["thumbnailPath"]=tp.as_posix()
                    registry[catkey]=entry
                    report.append({"id":catkey,"sha":sha,"bytes":len(data),**meta})
                except Exception as e:
                    failures.append({"path":p,"error":str(e)})
    if not report: raise RuntimeError("No verified assets")
    catalog["items"]=sorted(registry.values(),key=lambda i:(i["project"],i["sourcePath"]))
    stats={};projects={}
    for i in catalog["items"]:
        st=i["status"];stats[st]=stats.get(st,0)+1
        p=projects.setdefault(i["project"],{"mesh":0,"material":0,"source":0,"other":0})
        p[{"mesh":"mesh","material":"material","procedural-source":"source"}.get(i["kind"],"other")]+=1
    catalog["stats"],catalog["byProject"]=stats,projects
    verified=sum(i["id"].startswith("aaa-people-streets:") and i["status"]=="local-copy" for i in catalog["items"])
    catalog["peopleStreets"].update({"verifiedModels":verified,"status":"complete; rendering QA pending" if not failures and verified==sources["expectedGLB"] else "partial; see import-report.json"})
    manifest=json.loads(MAN.read_text())
    manifest["modelLibrary"].update({"totalEntries":len(catalog["items"]),"projectCount":len(projects),"stats":stats,"peopleStreets":catalog["peopleStreets"]})
    write_json(CAT,catalog);write_json(MAN,manifest);write_json(PACK/"import-report.json",{"expected":sources["expectedGLB"],"verified":verified,"failures":failures,"assets":report})
    print("Verified",verified,"GLB; failures",len(failures))
if __name__=="__main__":main()
