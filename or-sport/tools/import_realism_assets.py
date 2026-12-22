#!/usr/bin/env python3
"""Pinned commercial-ready data import. No upstream programs executed."""
import hashlib,json,struct,re,urllib.request,urllib.parse,time
from pathlib import Path
ROOT=Path("or-sport/assets/model-library")
PACK=ROOT/"aaa/packages/realism"
CAT=ROOT/"catalog.json"
MAN=Path("or-sport/assets-manifest.json")
def save(p,o):
    p.parent.mkdir(parents=True,exist_ok=True)
    t=p.with_suffix(p.suffix+".tmp");t.write_text(json.dumps(o,ensure_ascii=False,indent=2)+"\n");t.replace(p)
def get(url):
    for i in range(3):
        try:
            req=urllib.request.Request(url,headers={"User-Agent":"OR-AAA-Assets/1.0"})
            with urllib.request.urlopen(req,timeout=60) as r:
                if urllib.parse.urlsplit(r.geturl()).hostname not in ("api.github.com","raw.githubusercontent.com"):raise ValueError("Unexpected host")
                data=r.read(35*1024*1024+1)
                if len(data)>35*1024*1024:raise ValueError("Asset too large")
                return data
        except Exception:
            if i==2:raise
            time.sleep(2**i)
def blob(data):return hashlib.sha1(("blob "+str(len(data))+"\0").encode()+data).hexdigest()
def raw(s,p):return get("https://raw.githubusercontent.com/"+s["repo"]+"/"+s["ref"]+"/"+urllib.parse.quote(p,safe="/"))
def inspect(data,p):
    if p.endswith(".glb"):
        magic,ver,size,n,typ=struct.unpack_from("<4sIIII",data)
        if magic!=b"glTF" or ver!=2 or size!=len(data) or typ!=0x4e4f534a or n+20>len(data):raise ValueError("Invalid GLB")
        j=json.loads(data[20:20+n])
        for k in ("buffers","images"):
            for x in j.get(k,[]):
                if x.get("uri") and not x["uri"].startswith("data:"):raise ValueError("External URI")
        return {"jointCount":max((len(s.get("joints",[])) for s in j.get("skins",[])),default=0),"animationNames":[a.get("name","") for a in j.get("animations",[])],"extensionsRequired":j.get("extensionsRequired",[])}
    if p.endswith(".jpg") and not data.startswith(b"\xff\xd8"):raise ValueError("Invalid JPEG")
    if p.endswith(".json"):json.loads(data)
    return {}
def main():
    cfg=json.loads((PACK/"sources.json").read_text())
    cat=json.loads(CAT.read_text());old={i["id"]:i for i in cat["items"]};report=[];failures=[];credits=[]
    cache={}
    for s in cfg["sources"]:
        try:
            repo,ref=s["repo"],s["ref"]
            if (repo,ref) not in cache:
                j=json.loads(get("https://api.github.com/repos/"+repo+"/git/trees/"+ref+"?recursive=1"))
                if j.get("truncated"):raise ValueError("Truncated source tree")
                cache[(repo,ref)]={x["path"]:x for x in j["tree"] if x["type"]=="blob"}
            tree=cache[(repo,ref)]
            notices={}
            for p in s["notices"]:
                data=raw(s,p)
                if blob(data)!=tree[p]["sha"]:raise ValueError("Notice hash mismatch")
                dest=PACK/s["key"]/p;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data);notices[p]=data.decode("utf-8")
            joined="\n".join(notices.values())
            if s["license"]=="CC0-1.0" and not ("CC0" in joined or "Creative Commons Zero" in joined):raise ValueError("CC0 evidence absent")
            if s["license"]=="CC-BY-4.0" and "CC-BY-4.0" not in joined:raise ValueError("CC BY evidence absent")
            for p in s["files"]:
                try:
                    dest=PACK/s["key"]/p;src=tree[p];sha=src["sha"]
                    data=dest.read_bytes() if dest.exists() else raw(s,p)
                    if blob(data)!=sha or len(data)!=src["size"]:raise ValueError("Source hash or size mismatch")
                    info=inspect(data,p);dest.parent.mkdir(parents=True,exist_ok=True)
                    if not dest.exists():dest.write_bytes(data)
                    attribution=s["license"]=="CC-BY-4.0"
                    item={"id":"aaa-realism:"+s["key"]+":"+p,"project":"AAA Realism / "+s["key"].split("/")[0],"kind":"mesh" if p.endswith((".glb",".obj")) else s["kind"],"format":p.rsplit(".",1)[-1],"name":Path(p).name,"sourceRepo":repo,"sourceRef":ref,"sourcePath":p,"sourceUrl":"https://github.com/"+repo+"/blob/"+ref+"/"+p,"sha":sha,"sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data),"status":"local-copy","license":s["license"],"author":s["author"],"attributionRequired":attribution,"publicRedistribution":True,"commercialUse":True,"requiresReview":False,"localPath":dest.as_posix(),"notes":"Original source bytes verified; no upstream executable code. Runtime QA pending.",**info}
                    if attribution:
                        item.update({"licenseUrl":"https://creativecommons.org/licenses/by/4.0/","usageWarning":"CC BY 4.0: 使用時須署名、保留授權連結與修改紀錄；不得暗示原作者背書。商標另行審查。","changes":"None (byte-identical copy)","attribution":s["author"]+" | "+item["sourceUrl"]+" | CC BY 4.0 | no changes"})
                        credits.append(item["attribution"])
                    old[item["id"]]=item;report.append(item)
                except Exception as e:failures.append({"source":s["key"],"path":p,"error":str(e)})
        except Exception as e:failures.append({"source":s["key"],"error":str(e)})
    if not report:raise RuntimeError("No verified imports")
    cat["items"]=sorted(old.values(),key=lambda x:(x["project"],x["sourcePath"]));stats={};projects={}
    for x in cat["items"]:
        st=x["status"];stats[st]=stats.get(st,0)+1;p=projects.setdefault(x["project"],{"mesh":0,"material":0,"source":0,"other":0});p[{"mesh":"mesh","material":"material","procedural-source":"source"}.get(x["kind"],"other")]+=1
    cat["stats"],cat["byProject"]=stats,projects
    total=sum(x["id"].startswith("aaa-realism:") and x["status"]=="local-copy" for x in cat["items"])
    cat["realism"].update({"verifiedFiles":total,"status":"complete; runtime QA pending" if total==cfg["expectedFiles"] and not failures else "partial; see import-report.json"})
    man=json.loads(MAN.read_text());man["modelLibrary"].update({"totalEntries":len(cat["items"]),"stats":stats,"projectCount":len(projects),"realism":cat["realism"]})
    save(CAT,cat);save(MAN,man);save(PACK/"import-report.json",{"expected":cfg["expectedFiles"],"verified":total,"failures":failures,"files":report})
    (PACK/"CREDITS.md").write_text("# CC BY 4.0 attribution\n\n"+"\n\n".join(credits)+"\n",encoding="utf-8")
    print("Verified",total,"of",cfg["expectedFiles"],"failures",len(failures))
if __name__=="__main__":main()
