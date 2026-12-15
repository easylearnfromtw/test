import json,subprocess,numpy as np,os,urllib.request
from scipy.signal import butter,sosfilt
# CITYMUS ID, theme, tempo, offset, four eight-bar sections, difficulty, cover
plans=[
(55,'Sport',130,.004,[0,4,16,20],2,1),
(111,'Old Tokyo',142,0,[4,8,16,20],3,2),
(114,'Old Tokyo',130,.014,[4,8,16,24],1,4),
(103,'Sport',170,.035,[4,8,12,16],3,8),
(61,'Crooner',164,0,[4,8,16,24],2,6),
(104,'New York',120,.01,[0,4,12,16],1,3),
(50,'Taipei Dream',180,0,[4,8,16,24],3,9),
(92,'Rock',116,0,[0,4,8,12],2,7),
(59,'Crooner',120,.055,[0,8,16,28],2,5),
(88,'Rock',120,.01,[4,8,12,20],1,0)]
S=44100
def times(t):return np.arange(round(S*t))/S
def hp(x,f):return sosfilt(butter(2,f,btype='high',fs=S,output='sos'),x)
rng=np.random.default_rng(22)
t=times(.32)
kick=np.tanh(2*np.sin(6.283*(51*t+3.8*(1-np.exp(-42*t))))*np.exp(-13*t))
snare=hp(rng.normal(size=len(t)),1450)*np.exp(-t*18)+.37*np.sin(6.283*194*t)*np.exp(-t*24)
hat=hp(rng.normal(size=len(t)),8500)*np.exp(-t*33)
waves=[];songs=[]
for i,(key,genre,bpm,offset,parts,level,img) in enumerate(plans):
 track=json.load(open('../sources.json'))[i]
 fn=f'/tmp/music/{key}'
 os.makedirs('/tmp/music',exist_ok=True)
 if not os.path.exists(fn):urllib.request.urlretrieve(track['url'],fn)
 raw=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',fn,'-ar',str(S),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)
 b=S*60/bpm
 mix=np.zeros((round(b*128),2))
 for k,part in enumerate(parts):
  start=round(b*part*8+offset*S)
  seg=mix[round(b*k*32):round(b*(k+1)*32)]
  seg[:]=raw[start:start+len(seg)]
  seg*=min(3,.18/seg.std())
  seg[:500]*=np.linspace(0,1,500)[:,None];seg[-500:]*=np.linspace(1,0,500)[:,None]
  if k in (0,2):
   n=round(b*(4 if k==0 else 8))
   low=sosfilt(butter(2,1300,fs=S,output='sos'),seg[:n],axis=0)
   seg[:n]+=(low-seg[:n])*np.linspace(.9,0,n)[:,None]
 def add(p,x,v):
  start=round(p*b);s=mix[start:start+len(x)];s+=x[:len(s),None]*v
 pattern=[[0,1,2,3],[0,1.5,2,3],[0,1,2,2.75,3.5],[0,2.5],[0,1.5,2.5,3.5],[0,1,2,3],[0,1.5,2,3.5],[0,1.75,2.5],[0,1,2,3.5],[0,1,2,3]][i]
 for bar in range(32):
  p=bar*4
  if bar not in (15,16,23):
   for j in pattern:add(p+j,kick,.32)
   for j in ([2] if bpm>155 else [1,3]):add(p+j,snare,.205)
   for j in range(4):add(p+j+.5,hat,.102)
  if bar in (7,15,23):
   for j in range(8):add(p+2+j/4,snare,.04+j*.027)
  if bar in (8,24):
   a=times(1.4);add(p,hp(rng.normal(size=len(a)),5100)*np.exp(-3*a),.12)
 mix[-round(b*3):]*=np.linspace(1,0,round(b*3))[:,None]
 mix=np.tanh(mix*1.38)*.95
 waves.append([round(np.abs(chunk).mean()*225) for chunk in np.array_split(mix,125)])
 songs.append([track['title'],genre,bpm,level,img,track['artist']])
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-b:a','160k',f'../{i}.mp3'],input=mix.astype('float32').tobytes(),check=True)
 print(songs[-1],flush=True)
json.dump(waves,open('waves.json','w'))
json.dump(songs,open('songs.json','w'))
