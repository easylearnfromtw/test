#!/usr/bin/env python3
"""Append exactly 20 licensed tracks without changing IDs 0..9.
Run in CI, only commit when all audio, charts, and bundle checks succeed."""
import json, pathlib, subprocess, tempfile, urllib.request, concurrent.futures, math
import numpy as np
from scipy.signal import butter, sosfilt, correlate
from scipy.ndimage import maximum_filter1d
ROOT=pathlib.Path(__file__).resolve().parent
GAME=ROOT.parent
S=44100
patterns=[[0,1,2,3],[0,1.5,2,3],[0,1,2,2.75,3.5],[0,2.5],[0,1.5,2.5,3.5],[0,1,2,3],[0,1.5,2,3.5],[0,1.75,2.5],[0,1,2,3.5],[0,1,2,3]]
def read(p):return json.loads(p.read_text(encoding='utf-8'))
def write(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def hp(x,f):return sosfilt(butter(2,f,btype='high',fs=S,output='sos'),x)
def timegrid(t):return np.arange(round(S*t))/S
def analyze(raw):
    # Low-frequency and broadband positive energy changes, at 100 Hz.
    hop=441; mono=raw.mean(axis=1); n=len(mono)//hop
    if n<3500:raise RuntimeError('Source shorter than 35 seconds')
    low=sosfilt(butter(2,180,fs=S,output='sos'),mono)
    def flux(x):
        rms=np.sqrt(np.mean(x[:n*hop].reshape(n,hop)**2,axis=1)+1e-9)
        return np.maximum(0,np.diff(np.log1p(rms*35),prepend=0))
    env=.62*flux(low)+.38*flux(mono)
    env=maximum_filter1d(env,size=3)
    env=env-np.mean(env)
    ac=correlate(env,env,mode='full',method='fft')[n-1:]
    ac/=np.maximum(1,n-np.arange(n))
    candidates=np.arange(33,67)
    strength=ac[candidates]+.38*ac[candidates*2]+.12*ac[candidates*3]
    lag=int(candidates[np.argmax(strength)])
    # Parabolic interpolation around the peak, then search beat-phase coherence.
    den=ac[lag-1]-2*ac[lag]+ac[lag+1]
    refined=lag+float(np.clip(.5*(ac[lag-1]-ac[lag+1])/den,-.5,.5)) if abs(den)>1e-12 else lag
    positive=np.maximum(0,env)
    times=np.arange(n)
    # Search a fine grid around the periodicity using weighted complex phase.
    search=np.linspace(max(32.9,refined-.9),min(67.1,refined+.9),181)
    scores=[abs(np.dot(positive,np.exp(2j*np.pi*times/t))) for t in search]
    period=float(search[int(np.argmax(scores))])
    bpm=round(6000/period,2)
    b=S*60/bpm
    phase=(np.angle(np.dot(positive,np.exp(2j*np.pi*times/period)))/(2*np.pi)%1)*period*hop
    return bpm,b,int(round(phase)),float(max(scores)/(positive.sum()+1e-9))
def make(track,tmp):
    i=track['gameId']; rng=np.random.default_rng(2200+i)
    target=tmp/f'{i}.mp3'; download=tmp/f'{i}.source'
    req=urllib.request.Request(track['url'],headers={'User-Agent':'Mozilla/5.0 CITYMUS-ORCHID/1.0'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req,timeout=45) as resp:download.write_bytes(resp.read())
            break
        except Exception:
            if attempt==2:raise
    raw=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(download),'-ar',str(S),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)
    bpm,b,phase,confidence=analyze(raw)
    available=int((len(raw)-phase-4)/b)
    if available<32:raise RuntimeError('Not enough music for one section')
    # Select distinct beat-aligned 32-beat regions where possible, keeping 4/4.
    limit=max(0,(available-32)//4)
    parts=[round(limit*f)*4 for f in (.05,.38,.67,.94)]
    mix=np.zeros((round(b*128),2),np.float32)
    for k,part in enumerate(parts):
        start=round(phase+part*b)
        seg=mix[round(b*k*32):round(b*(k+1)*32)]
        actual=raw[start:start+len(seg)]
        if len(actual)!=len(seg):raise RuntimeError('Incomplete section')
        seg[:]=actual*min(2.8,.17/max(1e-5,float(actual.std())))
        fade=min(500,len(seg)//2)
        seg[:fade]*=np.linspace(0,1,fade)[:,None];seg[-fade:]*=np.linspace(1,0,fade)[:,None]
        if k in (0,2):
            n=round(b*(4 if k==0 else 8))
            low=sosfilt(butter(2,1300,fs=S,output='sos'),seg[:n],axis=0)
            seg[:n]+=(low-seg[:n])*np.linspace(.9,0,n)[:,None]
    t=timegrid(.32)
    kick=np.tanh(2*np.sin(6.283*(51*t+3.8*(1-np.exp(-42*t)))))*np.exp(-13*t)
    snare=hp(rng.normal(size=len(t)),1450)*np.exp(-t*18)+.37*np.sin(6.283*194*t)*np.exp(-t*24)
    hat=hp(rng.normal(size=len(t)),8500)*np.exp(-t*33)
    def add(p,x,v):
        pos=round(p*b);s=mix[pos:pos+len(x)];s+=x[:len(s),None]*v
    for bar in range(32):
        p=bar*4
        if bar not in (15,16,23):
            for j in patterns[i%10]:add(p+j,kick,.30)
            for j in ([2] if bpm>155 else [1,3]):add(p+j,snare,.19)
            for j in range(4):add(p+j+.5,hat,.09)
        if bar in (7,15,23):
            for j in range(8):add(p+2+j/4,snare,.04+j*.024)
        if bar in (8,24):
            a=timegrid(1.4);add(p,hp(rng.normal(size=len(a)),5100)*np.exp(-3*a),.11)
    n=round(b*3);mix[-n:]*=np.linspace(1,0,n)[:,None]
    mix=np.tanh(mix*1.38)*.95
    wave=[round(float(np.abs(chunk).mean())*225) for chunk in np.array_split(mix,125)]
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-b:a','160k',str(target)],input=mix.astype('float32').tobytes(),check=True)
    duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(target)]))
    if abs(duration-128*60/bpm)>.15 or target.stat().st_size<500000:raise RuntimeError('Invalid exported MP3')
    print(f"{i}: {track['title']} {bpm} BPM phase confidence={confidence:.3f}",flush=True)
    return [track['title'],track['genre'],bpm,2,track['cover'],track['artist']],wave,{k:v for k,v in track.items() if k not in ('genre','cover','gameId')}, {'id':i,'bpm':bpm,'phaseConfidence':confidence,'duration':duration,'sections':parts}
def main():
    tracks=read(ROOT/'expansion20.json');songs=read(ROOT/'songs.json')[:10];waves=read(ROOT/'waves.json')[:10];sources=read(GAME/'sources.json')[:10]
    assert len(tracks)==20 and len(songs)==len(waves)==len(sources)==10
    assert [t['gameId'] for t in tracks]==list(range(10,30))
    assert len({t['masterId'] for t in tracks+sources})==30
    assert all(t['license']=='CC0 1.0 Universal' for t in tracks)
    with tempfile.TemporaryDirectory() as name:
        tmp=pathlib.Path(name)
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            results=list(pool.map(lambda t:make(t,tmp),tracks))
        for song,wave,source,report in results:
            songs.append(song);waves.append(wave);sources.append(source)
        assert len(songs)==len(waves)==len(sources)==30
        for t in tracks:(tmp/f"{t['gameId']}.mp3").replace(GAME/f"{t['gameId']}.mp3")
        write(ROOT/'songs.json',songs);write(ROOT/'waves.json',waves);write(GAME/'sources.json',sources)
        write(ROOT/'expansion-report.json',[x[3] for x in results])
    html=(GAME/'index.html').read_text(encoding='utf-8')
    import re
    html=re.sub(r'app\.js\?v=[^"]+', 'app.js?v=catalog30',html)
    html=re.sub(r'style\.css\?v=[^"]+', 'style.css?v=catalog30',html)
    (GAME/'index.html').write_text(html,encoding='utf-8')
    doc=(GAME/'README.md').read_text(encoding='utf-8')
    doc=doc.replace('30 套以歌曲 BPM','90 套以歌曲 BPM').replace('10 首原作均為','30 首原作均為')
    (GAME/'README.md').write_text(doc,encoding='utf-8')
if __name__=='__main__':main()
