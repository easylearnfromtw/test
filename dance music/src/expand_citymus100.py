#!/usr/bin/env python3
"""Add 67 distinct CITYMUS recordings with actual measured beat grids.
Publish only if all 100 tracks can be played. Never rebuild the live app from stale src."""
import concurrent.futures as cf
import hashlib, json, os, pathlib, re, subprocess, tempfile, unicodedata, urllib.request
import numpy as np
from rebuild_original_audio import analyze,download,S,ROOT,GAME
TARGET=100
def read(p):return json.loads(p.read_text(encoding='utf-8'))
def write(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKC',s).casefold() if c.isalnum())
def safe(s):return isinstance(s,str) and bool(s.strip()) and not re.search(r'[<>\x00-\x1f]',s)
def reserve(config):
    # Pinned CITYMUS legal library. Only explicit CC0 entries with a direct download.
    url='https://raw.githubusercontent.com/'+config['sourceRepo']+'/'+config['sourceCommit']+'/data/legal_music_library.json'
    with urllib.request.urlopen(url,timeout=60) as r: library=json.load(r)
    for x in library['tracks']:
        tag=(x.get('genre','')+' '+x.get('tags','')).casefold()
        if not re.search(r'dance|pop|hip.hop|funk|electro|rock|house|disco|synth|chiptune',tag):continue
        if x.get('license')!='CC0 1.0 Universal' or not x.get('download','').startswith('https://'):continue
        if not safe(x.get('title')) or not safe(x.get('artist')):continue
        if isinstance(x.get('duration'),(int,float)) and x['duration']<45:continue
        genre='Rock' if 'rock' in tag else 'New York' if re.search(r'hip.hop|funk',tag) else 'Sport' if re.search(r'dance|house|electro',tag) else 'Taipei Dream'
        yield dict(title=x['title'],artist=x['artist'],masterId=x['libraryId'],source=x['source'],license=x['license'],licenseChecked=x.get('licenseChecked',''),licenseEvidence=x.get('licenseEvidence',''),url=x['download'],genre=genre)
def build(c,tmp):
    mid=hashlib.sha256(c['masterId'].encode()).hexdigest()[:20]
    src=tmp/(mid+'.source');out=tmp/(mid+'.mp3')
    try:
        download(c,src);digest=hashlib.sha256(src.read_bytes()).hexdigest()
        raw=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(src),'-ar',str(S),'-ac','2','-f','f32le','-'],timeout=120),np.float32).reshape(-1,2)
        prior={'Sport':140,'Rock':125,'Crooner':105,'Taipei Dream':120,'New York':115,'Old Tokyo':125}[c['genre']]
        start,end,grid,bpm,method,jitter,strength=analyze(raw,prior)
        if jitter>.15 or strength<.12:raise RuntimeError('weak beat grid')
        mix=raw[start:end].copy()
        n=min(round(.06*S),len(mix)//8);mix[:n]*=np.linspace(0,1,n)[:,None]
        n=min(round(.65*S),len(mix)//8);mix[-n:]*=np.linspace(1,0,n)[:,None]
        wave=[round(float(np.abs(chunk).mean())*225) for chunk in np.array_split(mix,125)]
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-b:a','128k',str(out)],input=mix.astype('float32').tobytes(),check=True,timeout=120)
        dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(out)]))
        assert abs(dur-grid[-1])<.15 and len(grid)==129 and grid[0]==0 and np.all(np.diff(grid)>0) and out.stat().st_size>400000
        # Stable independent chart motif from the recording's hash.
        motif=''.join(str(int(v,16)%4) for v in digest[:8])
        return dict(candidate=c,path=out,digest=digest,bpm=bpm,wave=wave,grid=[round(float(x),6) for x in grid],motif=motif,report=dict(sourceSHA256=digest,sourceStartSeconds=round(start/S,6),sourceEndSeconds=round(end/S,6),duration=dur,bpm=bpm,method=method,medianIntervalJitter=round(jitter,4),onsetStrengthRatio=round(strength,4),manualReviewSuggested=bool(method!='tracked' or jitter>.08 or strength<.22)))
    finally:
        src.unlink(missing_ok=True)
def main():
    sources=read(GAME/'sources.json')
    if len(sources)==TARGET:
        print('Already published');return
    assert len(sources)==33
    config=read(ROOT/'citymus-candidates.json')
    report0=read(ROOT/'original-audio-report.json')
    digests={r['sourceSHA256'] for r in report0}
    ids={s['masterId'] for s in sources};titles={norm(s['title']) for s in sources};urls={s['url'] for s in sources}
    accepted=[];failures=[]
    def eligible(c):
        if c['masterId'] in ids or norm(c['title']) in titles or c['url'] in urls:return False
        if c['license']!='CC0 1.0 Universal' or not safe(c['title']) or not safe(c['artist']):return False
        ids.add(c['masterId']);titles.add(norm(c['title']));urls.add(c['url']);return True
    with tempfile.TemporaryDirectory() as td:
        tmp=pathlib.Path(td)
        def run(pool):
            with cf.ThreadPoolExecutor(max_workers=4) as ex:
                for offset in range(0,len(pool),8):
                    if len(accepted)>=67:break
                    batch=[c for c in pool[offset:offset+8] if eligible(c)]
                    jobs=[(c,ex.submit(build,c,tmp)) for c in batch]
                    for c,fut in jobs:
                        try:
                            r=fut.result()
                            if r['digest'] in digests:raise RuntimeError('duplicate recording hash')
                            digests.add(r['digest'])
                            if len(accepted)<67:accepted.append(r);print('OK',len(accepted),c['title'],r['bpm'],flush=True)
                        except Exception as e:
                            failures.append(dict(title=c['title'],masterId=c['masterId'],error=str(e)[:500]));print('SKIP',c['title'],str(e)[:150],flush=True)
        run(config['candidates'])
        if len(accepted)<67:run(list(reserve(config))[:250])
        if len(accepted)!=67:raise RuntimeError('Only '+str(len(accepted))+' valid new tracks; refusing partial 100-song release')
        tracks=[];report=[]
        for i,r in enumerate(accepted,33):
            c=r['candidate'];r['path'].replace(GAME/f'{i}.mp3')
            t=dict(id=i,song=[c['title'],c['genre'],r['bpm'],2,i%10,c['artist']],wave=r['wave'],grid=r['grid'],motif=r['motif'])
            tracks.append(t);sources.append({**c,'bpm':r['bpm'],'sourceSHA256':r['digest'],'id':i})
            report.append(dict(id=i,title=c['title'],masterId=c['masterId'],**r['report']))
        assert len(sources)==100 and len({norm(c['title']) for c in sources})==100 and len({c['masterId'] for c in sources})==100 and len({c['url'] for c in sources})==100
        assert all((GAME/f'{i}.mp3').stat().st_size>400000 for i in range(33,100))
        payload=json.dumps({'tracks':tracks},ensure_ascii=False,separators=(',',':'))
        (GAME/'citymus-expansion.js').write_text('window.orchidCitymusExpansion='+payload+';\nfor(const t of window.orchidCitymusExpansion.tracks)window.orchidAudio.grids[t.id]=t.grid;\n',encoding='utf-8')
        write(GAME/'sources.json',sources)
        write(ROOT/'citymus100-report.json',dict(count=100,newTracks=67,sourceCommit=config['sourceCommit'],tracks=report,skipped=failures))
        for name in ['index.html','progression.js']:
            path=GAME/name;v=path.read_text(encoding='utf-8').replace('33 首舞曲','100 首舞曲').replace('citymus-expansion.js?v=1','citymus-expansion.js?v=100').replace('progression.js?v=rewards1','progression.js?v=citymus100')
            path.write_text(v,encoding='utf-8')
        doc=GAME/'README.md';v=doc.read_text(encoding='utf-8')
        v+='\n## CITYMUS 100\n\n100 首曲目、300 套程式譜面：原有 33 首保留，新增 67 首 CITYMUS CC0 錄音，按 masterId、標準化曲名、網址及來源 SHA256 去重。每首為未變速、未混音的連續 128 拍片段；實測拍點及分析品質見 src/citymus100-report.json。曲譜自動生成，仍須人工校譜。新增封面為程序生成的無字城市抽象圖案。\n'
        doc.write_text(v,encoding='utf-8')
if __name__=='__main__':main()
