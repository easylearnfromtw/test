#!/usr/bin/env python3
"""Refine existing beat phase on the decoded game audio, not the upstream master.
Conservative spectral-flux alignment; retain low-confidence grids for review."""
import json,pathlib,subprocess,tempfile
import numpy as np
from scipy import signal,ndimage
GAME=pathlib.Path(__file__).resolve().parent.parent
RATE=22050
def getjson(path,prefix):
    s=path.read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(s.split(prefix,1)[1].lstrip())[0]
def measure(path,g,keep_exact=False):
    y=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-ac','1','-ar',str(RATE),'-f','f32le','-']),dtype=np.float32)
    if len(y)<RATE*20:raise ValueError('audio too short')
    f,t,z=signal.stft(y,fs=RATE,nperseg=512,noverlap=402,boundary='zeros',padded=False)
    mag=np.log1p(60*np.abs(z))
    flux=np.maximum(0,np.diff(mag,axis=1,prepend=mag[:,:1]))
    low=np.mean(flux[(f>=40)&(f<=220)],axis=0)
    mid=np.mean(flux[(f>220)&(f<=3000)],axis=0)
    high=np.mean(flux[(f>3000)&(f<=8500)],axis=0)
    def norm(x):
        return np.clip(x/max(np.percentile(x,95),1e-6),0,4)
    env=ndimage.gaussian_filter1d(.50*norm(low)+.32*norm(mid)+.18*norm(high),1.0)
    env=np.maximum(0,env-ndimage.median_filter(env,size=61)*.75)
    beat=np.asarray(g,dtype=float);interior=beat[4:125]
    offsets=np.arange(-.18,.181,.005)
    # Seek a consistent onset phase across all beats, avoiding large arbitrary jumps.
    scores=np.array([np.mean(np.interp(interior+d,t,env)) for d in offsets])
    zero=float(np.mean(np.interp(interior,t,env)))
    k=int(np.argmax(scores-.18*np.abs(offsets)/.18*max(np.max(scores),.001)))
    shift=float(offsets[k]);best=float(scores[k])
    reliable=best>max(.06,zero*1.12) and abs(shift)<.176
    if not reliable:shift=0.
    shifted=beat.copy()
    # Smooth per-beat residuals with a confidence gate; retain actual audio endpoints.
    candidates=[];weights=[]
    for b in beat[1:-1]:
        center=b+shift
        mask=(t>=center-.055)&(t<=center+.055)
        ix=np.flatnonzero(mask)
        if not len(ix):candidates.append(0.);weights.append(0.);continue
        peak=ix[np.argmax(env[ix])];base=float(np.interp(center,t,env))
        quality=float(env[peak])
        good=quality>=max(.12,base*1.20)
        candidates.append(float(t[peak]-center) if good else 0.);weights.append(float(good))
    residual=np.asarray(candidates)
    weights=np.asarray(weights)
    residual=ndimage.gaussian_filter1d(residual*weights,1.5)/np.maximum(.6,ndimage.gaussian_filter1d(weights,1.5))
    adjusted=beat[1:-1]+shift+np.clip(residual,-.035,.035)
    # Prevent any nonmonotonic time or implausible interval change.
    limit=np.minimum(np.diff(beat)[:-1],np.diff(beat)[1:])*.25
    shifted[1:-1]=beat[1:-1]+np.clip(adjusted-beat[1:-1],-limit,limit)
    after=float(np.mean(np.interp(shifted[4:125],t,env)))
    if after<zero*1.04 or not np.all(np.diff(shifted)>0):
        shifted=beat;after=zero
    if keep_exact:
        shifted=beat.copy();after=zero
    # Report the nearest credible transient for each interior beat; no arbitrary snapping to subdivisions.
    peaks,_=signal.find_peaks(env,height=max(.10,float(np.percentile(env,75))),distance=max(1,int(.075/(t[1]-t[0]))))
    peak_times=t[peaks]
    errors=[]
    for b in shifted[4:125]:
        errors.append(float(np.min(np.abs(peak_times-b))) if len(peak_times) else 1.)
    close=float(np.mean(np.asarray(errors)<=.065))
    return [round(float(x),6) for x in shifted],dict(durationSec=round(len(y)/RATE,6),gridEndSec=round(float(shifted[-1]),6),nearOnset65ms=round(close,4),medianNearestOnsetMs=round(float(np.median(errors))*1000,1),phaseMs=round(shift*1000,1),onsetBefore=round(zero,5),onsetAfter=round(after,5),changed=bool(np.any(np.abs(shifted-beat)>.001)),review=(not keep_exact and (not reliable or after<.12 or close<.55)))
def main():
    grids=getjson(GAME/'beat-grid.js','window.orchidAudio=')['grids']
    exp=getjson(GAME/'citymus-expansion.js','window.orchidCitymusExpansion=')['tracks']
    source=json.loads((GAME/'sources.json').read_text())
    original={30:148,31:96,32:108}
    lookup={i:g for i,g in enumerate(grids)}
    lookup.update({i:[k*60/bpm for k in range(129)] for i,bpm in original.items()})
    lookup.update({x['id']:x['grid'] for x in exp})
    assert len(lookup)==100 and len(source)==100
    revised={};reports=[]
    names={30:'orientation.wav',31:'horizon.wav',32:'fiction.wav'}
    for i in range(100):
        g=lookup[i]
        path=GAME/(names[i] if i in original else f'{i}.mp3')
        new,r=measure(path,g,keep_exact=i in original)
        assert len(new)==129 and new[0]==g[0] and abs(new[-1]-g[-1])<1e-6 and all(b>a for a,b in zip(new,new[1:]))
        if i not in original:revised[str(i)]=new
        reports.append(dict(id=i,title=source[i]['title'],method='decoded-wav-exact-grid' if i in original else 'decoded-mp3-spectral-flux',**r))
        print(i,source[i]['title'],r,flush=True)
    # Render the very same browser-generated WAV and check it without changing the exact MIDI-derived grid.
    with tempfile.TemporaryDirectory() as tmp:
        path=pathlib.Path(tmp)/'elise.wav'
        node="const fs=require('fs');const w={orchidAudio:{grids:[]}};new Function('window',fs.readFileSync(process.argv[1],'utf8'))(w);fs.writeFileSync(process.argv[2],Buffer.from(w.orchidElise.synthesize()));console.log(JSON.stringify(w.orchidElise.grid));"
        g=json.loads(subprocess.check_output(['node','-e',node,str(GAME/'taiwan-elise.js'),str(path)],text=True))
        _,r=measure(path,g,keep_exact=True)
        reports.append(dict(id=100,title='台灣垃圾車（給愛麗絲）',method='synthesized-wav-exact-melody',**r))
    assert len(revised)==97 and len(reports)==101
    result=dict(version='sync3',grids=revised)
    (GAME/'beat-refined.js').write_text('window.orchidBeatRefined='+json.dumps(result,separators=(',',':'))+';\\nfor(const [id,grid] of Object.entries(window.orchidBeatRefined.grids))window.orchidAudio.grids[id]=grid;\\n',encoding='utf-8')
    (GAME/'src/beat-refined-report.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2)+'\\n',encoding='utf-8')
if __name__=='__main__':main()
