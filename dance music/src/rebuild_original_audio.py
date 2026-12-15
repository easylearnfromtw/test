#!/usr/bin/env python3
"""Rebuild all 30 tracks from a single uninterrupted source excerpt per track.
No drum overlays, section splicing, time stretching or pitch shifting.
Measure beat times and keep exactly 128 chart beats."""
import json, pathlib, subprocess, tempfile, urllib.request, hashlib, re
import numpy as np
from scipy.signal import resample_poly
import librosa

ROOT=pathlib.Path(__file__).resolve().parent
GAME=ROOT.parent
S=44100
A=22050
HOP=256
def read(p):return json.loads(p.read_text(encoding='utf-8'))
def write(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def download(track,path):
    req=urllib.request.Request(track['url'],headers={'User-Agent':'Mozilla/5.0 ORCHID-Original-Audio/2.0'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req,timeout=60) as resp:path.write_bytes(resp.read())
            if path.stat().st_size<20000:raise RuntimeError('Source too small')
            return
        except Exception:
            if attempt==2:raise
def analyze(raw,prior):
    # Standard onset envelope and dynamic-programming beat tracker.
    mono=resample_poly(raw.mean(axis=1),1,2).astype(np.float32)
    env=librosa.onset.onset_strength(y=mono,sr=A,hop_length=HOP)
    duration=len(raw)/S
    candidates=[]
    def track(bpm=None):
        kw={'onset_envelope':env,'sr':A,'hop_length':HOP,'trim':False,'start_bpm':float(prior),'tightness':100}
        if bpm is not None:kw['bpm']=float(bpm)
        tempo,frames=librosa.beat.beat_track(**kw)
        return float(np.asarray(tempo).reshape(-1)[0]),np.asarray(frames,dtype=int)
    tempo,frames=track()
    def consider(frames,method,tempo):
        if len(frames)<129:return
        times=librosa.frames_to_time(frames,sr=A,hop_length=HOP)
        # Prefer an early, sustained, regularly spaced passage; score every valid
        # contiguous 128-beat window, without concatenating any source material.
        onset=np.asarray([max(env[max(0,f-2):min(len(env),f+3)],default=0) for f in frames])
        base=max(float(np.percentile(env,95)),1e-6)
        for i in range(0,len(times)-128):
            t=times[i:i+129];delta=np.diff(t)
            if t[-1]>duration-.035 or t[0]<0 or min(delta)<.16 or max(delta)>1.25:continue
            med=float(np.median(delta))
            jitter=float(np.median(np.abs(delta-med))/med)
            if not 65<=60/med<=230:continue
            strength=float(np.mean(onset[i:i+129])/base)
            # Prefer an accurate early excerpt over late arbitrary selection.
            merit=strength-2.2*jitter-.12*(t[0]/max(duration,1))
            candidates.append((merit,t.copy(),method,jitter,strength))
    consider(frames,'tracked',tempo)
    if not candidates or (len(frames)>2 and (tempo<.75*prior or tempo>1.4*prior)):
        for bpm in dict.fromkeys([round(prior,2),round(tempo*2,2),round(tempo/2,2)]):
            if 65<=bpm<=230:
                _,f=track(bpm);consider(f,'tempo-guided',bpm)
    if not candidates:
        # A half-time tracker can produce fewer than 129 beats for a short song.
        # Subdivide only the detected intervals; never add or repeat audio.
        t=librosa.frames_to_time(frames,sr=A,hop_length=HOP)
        if len(t)>=65:
            subdiv=np.sort(np.r_[t,(t[:-1]+t[1:])/2])
            f=np.rint(subdiv*A/HOP).astype(int)
            consider(f,'subdivided',tempo*2)
    if not candidates:
        raise RuntimeError('No valid uninterrupted 128-beat passage; manual beat map required')
    merit,t,method,jitter,strength=max(candidates,key=lambda x:x[0])
    sample=np.rint(t*S).astype(np.int64)
    start,end=int(sample[0]),int(sample[-1])
    grid=(sample-start)/S
    bpm=round(60/float(np.median(np.diff(grid))),2)
    return start,end,grid,bpm,method,jitter,strength
def main():
    songs=read(ROOT/'songs.json');sources=read(GAME/'sources.json')
    assert len(songs)==len(sources)==30
    assert len({s['masterId'] for s in sources})==30
    assert len({s['url'] for s in sources})==30
    assert all(s['license']=='CC0 1.0 Universal' for s in sources)
    report=[];waves=[];grids=[]
    with tempfile.TemporaryDirectory() as td:
        tmp=pathlib.Path(td)
        for i,(song,source) in enumerate(zip(songs,sources)):
            assert song[0]==source['title']
            src=tmp/f'{i}.source';out=tmp/f'{i}.mp3';download(source,src)
            digest=hashlib.sha256(src.read_bytes()).hexdigest()
            raw=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(src),'-ar',str(S),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)
            start,end,grid,bpm,method,jitter,strength=analyze(raw,song[2])
            mix=raw[start:end].copy()
            # Very short edge fades only; preserve original music, speed and mix.
            n=min(round(.06*S),len(mix)//8);mix[:n]*=np.linspace(0,1,n)[:,None]
            n=min(round(.65*S),len(mix)//8);mix[-n:]*=np.linspace(1,0,n)[:,None]
            wave=[round(float(np.abs(chunk).mean())*225) for chunk in np.array_split(mix,125)]
            subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-b:a','160k',str(out)],input=mix.astype('float32').tobytes(),check=True)
            duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(out)]))
            assert abs(duration-grid[-1])<.15 and out.stat().st_size>500000
            assert len(grid)==129 and grid[0]==0 and np.all(np.diff(grid)>0)
            song[2]=bpm;waves.append(wave);grids.append([round(float(x),6) for x in grid])
            report.append({'id':i,'title':song[0],'masterId':source['masterId'],'sourceSHA256':digest,'sourceStartSeconds':round(start/S,6),'sourceEndSeconds':round(end/S,6),'duration':duration,'bpm':bpm,'method':method,'medianIntervalJitter':round(jitter,4),'onsetStrengthRatio':round(strength,4),'manualReviewSuggested':bool(method!='tracked' or jitter>.08 or strength<.22)})
            print(f'{i:02} {song[0]} {bpm:.2f} BPM {method} jitter={jitter:.3f} strength={strength:.3f}',flush=True)
            src.unlink()
        assert len({r['sourceSHA256'] for r in report})==30
        for i in range(30):(tmp/f'{i}.mp3').replace(GAME/f'{i}.mp3')
        write(ROOT/'songs.json',songs);write(ROOT/'waves.json',waves);write(ROOT/'original-audio-report.json',report)
        (GAME/'beat-grid.js').write_text('window.orchidAudio='+json.dumps({'version':'original1','grids':grids},separators=(',',':'))+';\n',encoding='utf-8')
    html=(GAME/'index.html').read_text(encoding='utf-8')
    html=re.sub(r'<script src="beat-grid\.js[^"]*"></script>','',html)
    html=html.replace('<script src="app.js', '<script src="beat-grid.js?v=original1"></script><script src="app.js')
    html=re.sub(r'app\.js\?v=[^"]+', 'app.js?v=original1',html)
    (GAME/'index.html').write_text(html,encoding='utf-8')
    doc=(GAME/'README.md').read_text(encoding='utf-8')
    doc=doc.replace('每首擷取四段各 32 拍，重新編排鼓組、濾波與轉場，並配置舞步譜。','每首採用原曲單一連續 128 拍片段，不再拼接段落、混入鼓組、變速或改音高；僅有短淡入淡出。以逐拍時間表進行判定、長按、下落與運鏡；BPM 顯示為中位節拍速率。舊分數保留，但不同音樂版本的難度可能不完全相同。自動分析品質與需人工校對的曲目見 src/original-audio-report.json。')
    doc=doc.replace('每首歌曲使用獨立雙色燈光及原編曲鼓點位置','每首歌曲使用獨立雙色燈光及分析出的原曲拍點')
    (GAME/'README.md').write_text(doc,encoding='utf-8')
if __name__=='__main__':main()
