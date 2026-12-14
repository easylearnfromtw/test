'use strict'
const $=id=>document.getElementById(id), canvas=$('world'), c=canvas.getContext('2d',{alpha:false}), map=$('map').getContext('2d')
const {sin,cos,PI,abs,min,max,floor,sqrt,atan2}=Math, TAU=PI*2
const clamp=(v,a,b)=>max(a,min(b,v)), wrap=v=>(v%L+L)%L, delta=a=>atan2(sin(a),cos(a))
const art=new Image(),lake=new Image()
art.src='art.webp';lake.src='lake.webp'
let W,H,F,ratio
function resize(){
 ratio=min(devicePixelRatio,1.75,1750/innerWidth,1160/innerHeight)
 W=canvas.width=Math.round(innerWidth*ratio);H=canvas.height=Math.round(innerHeight*ratio)
 F=min(H*1.04,W*.84)
}
resize();window.onresize=resize
// Sample a closed Catmull-Rom spline once per metre, using arc length.
const L=8400, points=[[20,61],[2,53],[5,33],[23,29],[36,9],[56,3],[64,18],[52,31],[61,39],[82,30],[92,12],[115,10],[134,27],[128,45],[111,48],[103,64],[120,72],[124,88],[99,94],[78,80],[68,59],[52,57],[41,77],[20,81]]
let dense=[],lengthSum=0,path=[],angle=[],curve=[]
for(let n=0;n<=points.length*200;n++){
 let i=floor(n/200),t=n/200-i
 let p=[0,1].map(k=>{
  let [a,b,d,e]=[-1,0,1,2].map(j=>points[(i+j+points.length)%points.length][k])
  return b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*b-a-3*d+e)))
 })
 if(n)lengthSum+=Math.hypot(p[0]-dense[n-1][0],p[1]-dense[n-1][1])
 dense.push([...p,lengthSum])
}
for(let i=0,k=1;i<L;i++){
 let s=i/L*lengthSum
 while(dense[k][2]<s)k++
 let a=dense[k-1],b=dense[k],t=(s-a[2])/(b[2]-a[2])
 path.push([0,1].map(j=>24+2*(a[j]+(b[j]-a[j])*t)))
}
for(let i=0;i<L;i++){
 let a=path[wrap(i-8)],b=path[wrap(i+8)]
 angle.push(atan2(b[1]-a[1],b[0]-a[0]))
}
for(let i=0;i<L;i++)curve.push(delta(angle[wrap(i+22)]-angle[wrap(i-22)])/44)
const zones=['蘭若寺','青鳳林','羅剎海市','畫皮鬼街','蘭若歸途']
const zone=s=>floor(wrap(s)/1680)
const flames=Array.from({length:35},(_,i)=>[120+240*i,[0,-3,2.8,0,3,-2.8,-1.5][i%7]])
let seed=741
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
// Wet flagstones and inlaid road markings, projected a scanline at a time.
const road=surface(768,1024)
road.fillStyle='#253546';road.fillRect(0,0,768,1024)
for(let y=0;y<1024;y+=64){
 for(let x=-(y%128);x<768;x+=128){
  road.fillStyle='rgba(140,187,208,'+rnd()*.12+')';road.fillRect(x,y,128,64)
  road.strokeStyle='#07132388';road.lineWidth=1.5;road.strokeRect(x,y,128,64)
  road.strokeStyle='#8bb7cc33';road.lineWidth=1;road.strokeRect(x+1,y+1,126,62)
 }
}
for(let i=0;i<19000;i++){
 road.fillStyle=rnd()<.65?'#09132231':'#aac4cb26'
 road.fillRect(rnd()*768,rnd()*1024,rnd()*14,1+rnd()*3)
}
for(let i=0;i<2;i++){
 let x=i?728:34
 road.fillStyle='#d9b780';road.fillRect(x,0,6,1024)
 road.fillStyle='#a07e58';road.fillRect(x+(i?-8:11),0,2,1024)
 road.fillStyle='#e1e5d383';road.fillRect(i?500:260,0,5,215);road.fillRect(i?500:260,512,5,215)
}
let pixels=road.getImageData(0,0,768,1024)
for(let i=0;i<pixels.data.length;i+=4){
 let n=(rnd()-.5)*27+11*cos((i/4%768-384)*.016)
 for(let j=0;j<3;j++)pixels.data[i+j]+=n
}
road.putImageData(pixels,0,0)
for(let i=0;i<65;i++){
 let x=rnd()*768
 if(x>180&&x<590)continue
 road.fillStyle=rnd()<.5?'#b23422':'#792715';road.fillRect(x,rnd()*1024,5+rnd()*8,rnd()*9)
}
const ground=surface(256,512)
ground.fillStyle='#0b1a29';ground.fillRect(0,0,256,512)
for(let i=0;i<9000;i++){
 ground.fillStyle=rnd()<.82?'#31516748':rnd()<.65?'#03081599':'#8a272196'
 ground.fillRect(rnd()*256,rnd()*512,3+rnd()*9,1+rnd()*4)
}
const lights={}
for(let color of ['255,50,14','55,255,248','255,196,81','0,0,0','255,0,0']){
 let g=surface(128,128),gr=g.createRadialGradient(64,64,0,64,64,64)
 for(let [s,v] of [[0,1],[.22,.59],[.5,.22],[1,0]])gr.addColorStop(s,'rgba('+color+','+v+')')
 g.fillStyle=gr;g.fillRect(0,0,128,128);lights[color]=g.canvas
}
const [red,cyan,gold,shadow,tail]=Object.values(lights)
function glow(img,x,y,w,h,alpha=1){
 let a=c.globalAlpha;c.globalAlpha*=alpha;c.drawImage(img,x-w,y-h,w*2,h*2);c.globalAlpha=a
}
const sprites=[[67,84,441,370],[657,3,215,501],[1006,30,521,423],[6,514,525,490],[578,510,382,502],[1060,527,472,454]]
function sprite(id,x,y,w,h,flip=false){
 if(flip){c.save();c.translate(x,0);c.scale(-1,1);x=0}
 c.drawImage(art,...sprites[id],x-w/2,y-h,w,h)
 if(flip)c.restore()
}
let state='home',pos=0,speed=0,offset=0,steering=0,elapsed=0,boost=0,hit=0,fire=0,countdown=3,previous,muted=false,record=0,newBest=false
let keys={},sound,engine,volume,filter
function initSound(){
 if(!window.AudioContext)return
 if(!sound){
  sound=new AudioContext()
  engine=sound.createOscillator();engine.type='sawtooth'
  volume=sound.createGain();volume.gain.value=0
  filter=sound.createBiquadFilter();filter.frequency.value=190
  engine.connect(filter).connect(volume).connect(sound.destination);engine.start()
 }
 if(sound.state==='suspended')sound.resume()
}
function chime(freq,duration=.45,delay=0){
 if(muted||!sound)return
 let a=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+delay
 a.frequency.value=freq;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 a.connect(g).connect(sound.destination);a.start(t);a.stop(t+duration)
}
function motor(){
 if(!sound)return
 let t=sound.currentTime
 volume.gain.setTargetAtTime(!muted&&state==='race'?.025+.04*speed/55:0,t,.06)
 engine.frequency.setTargetAtTime(36+speed*2.1+(speed%15)*1.8,t,.05)
 filter.frequency.setTargetAtTime(130+speed*4,t,.06)
}
function time(s){
 let ms=Math.round(s*1000)
 return [floor(ms/60000),floor(ms/1000)%60,ms%1000].map((n,i)=>String(n).padStart(i===2?3:2,'0')).join(':').replace(/:(\d{3})$/,'.$1')
}
try{record=Number(localStorage.liaozhaiBest)||0}catch{}
function show(mode){
 state=mode
 let dialog=['help','pause','finish'].includes(mode)
 $('home').hidden=!['home','help'].includes(mode);$('hud').hidden=!$('home').hidden||dialog
 $('overlay').hidden=!dialog;$('hold').hidden=$('hud').hidden
 $('best').textContent=record?time(record):'--:--.---'
 if(dialog){
  $('heading').textContent={help:'操作說明',pause:'競速暫停',finish:'完賽'}[mode]
  $('instructions').hidden=mode!=='help'
  $('retry').hidden=mode!=='pause';$('quit').hidden=mode==='help'
  $('action').textContent={help:'知道了',pause:'繼續競速',finish:'再挑戰'}[mode]
  $('result').hidden=mode==='help'
  $('result').innerHTML=(mode==='finish'?'蘭若寺環道':zones[zone(pos)])+' ・ '+(pos/1000).toFixed(2)+' km<strong>'+time(elapsed)+'</strong>'+(mode==='finish'?(newBest?'刷新個人最佳紀錄':'個人最佳　'+time(record)):'')+'<br>拾取狐火　'+fire+' / '+flames.length
 }
 if(mode!=='race')clearKeys()
 document.activeElement?.blur()
 motor()
}
function start(){
 initSound()
 pos=speed=offset=steering=elapsed=boost=hit=fire=0
 countdown=3;previous=performance.now()
 show('ready');chime(440)
}
function pause(){if(['race','ready'].includes(state))show('pause')}
function resume(){previous=performance.now();show(countdown>0?'ready':'race')}
$('start').onclick=start;$('help').onclick=()=>show('help')
$('hold').onclick=pause;$('retry').onclick=start;$('quit').onclick=()=>show('home')
$('action').onclick=()=>state==='help'?show('home'):state==='pause'?resume():start()
$('audio').onclick=()=>{
 initSound();muted=!muted;motor();chime(659)
 $('audio').querySelector('use').setAttribute('href',muted?'#silent':'#sound')
 $('audio').setAttribute('aria-label',muted?'開啟音效':'關閉音效');$('audio').blur()
}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>{ $('full').blur(); (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{}) }
document.onfullscreenchange=()=>{
 $('full').querySelector('use').setAttribute('href',document.fullscreenElement?'#shrink':'#expand')
 $('full').setAttribute('aria-label',document.fullscreenElement?'離開全螢幕':'全螢幕')
}
function clearKeys(){keys={};document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))}
window.onblur=()=>{clearKeys();pause()};document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.onkeydown=e=>{
 if(e.code.startsWith('Arrow'))e.preventDefault()
 if(!e.repeat){
  if(e.code==='Escape'||e.code==='KeyP')state==='pause'?resume():state==='help'?show('home'):pause()
  if(e.code==='Enter'&&document.activeElement===document.body)state==='home'?start():!$('overlay').hidden&&$('action').click()
 }
 keys[e.code]=true
}
window.onkeyup=e=>keys[e.code]=false
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true;b.classList.add('pressed')}
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{keys[b.dataset.key]=false;b.classList.remove('pressed')}
 b.oncontextmenu=e=>e.preventDefault()
}
show('home')
// Metres, seconds, m/s. Unit steering counters lateral drift on bends.
function step(dt){
 if(state==='ready'){
  let n=Math.ceil(countdown);countdown-=dt
  if(countdown<=0){show('race');chime(880,.85)}
  else if(Math.ceil(countdown)!==n)chime(440)
  return
 }
 if(state!=='race')return
 let up=keys.ArrowUp||keys.KeyW,down=keys.ArrowDown||keys.KeyS
 let turn=Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA))
 let bend=curve[floor(pos)]
 boost=max(0,boost-dt);hit=max(0,hit-dt)
 let cap=(boost?56:47)-min(7,abs(bend)*600)
 speed=clamp(speed+dt*(down?-22:up||boost?(speed<cap?boost?18:10:-7):-5),0,60)
 steering+=(turn-steering)*min(1,dt*9)
 offset+=dt*(steering*min(10,speed*.46)-bend*speed*speed*.235)
 if(abs(offset)>4.94){
  offset=Math.sign(offset)*4.94
  if(hit<=0&&speed>25){hit=.65;speed*=.77;boost=0;chime(82,.3)}
 }
 let before=pos;pos+=speed*dt;elapsed+=dt
 for(let [s,x] of flames){
  if(before<s&&pos>=s&&abs(x-offset)<1.78){
   boost=2.7;fire++;chime(659);chime(988,.6,.1)
  }
 }
 if(pos>=L){
  elapsed-=(pos-L)/speed;pos=L;newBest=!record||elapsed<record
  if(newBest){record=elapsed;try{localStorage.liaozhaiBest=record}catch{}}
  show('finish');[440,554,659,880].forEach((f,i)=>chime(f,1,i*.15))
 }
}
function minimap(){
 map.clearRect(0,0,320,230)
 map.beginPath()
 for(let i=0;i<L;i+=10)map.lineTo(...path[i])
 map.closePath();map.lineJoin='round';map.lineCap='round'
 map.lineWidth=14;map.strokeStyle='#03101dbb';map.stroke()
 map.lineWidth=6;map.strokeStyle='#fbead3ad';map.stroke()
 map.beginPath()
 for(let i=0;i<pos;i+=8)map.lineTo(...path[i])
 map.strokeStyle='#ffa965';map.stroke()
 map.fillStyle='white';map.fillRect(path[0][0]-6,path[0][1]-6,12,12)
 map.beginPath();map.arc(...path[floor(pos)%L],10,0,TAU);map.fillStyle='#ec331c';map.fill()
 map.lineWidth=3;map.strokeStyle='white';map.stroke()
}
const centers=new Float32Array(401)
// A procession of sky lanterns over the ghost market and wandering lights in the woods.
function spirits(region,t,pan){
 if(region===0||region===4)return
 const intensity=clamp(min(pos%1680,1680-pos%1680)/110,0,1)
 for(let i=0;i<44;i++){
  let x=((i*.618+.04*sin(i+t*.32)-pan*.14+2)%1)*W
  let p=(i*.371+t*.024)%1,y=(.48-p*.5)*H
  let size=H*(.003+.009*(.5+.5*sin(i*71)))
  c.globalAlpha=intensity*sin(PI*p)
  if(region===1){
   glow(cyan,x,y,size*3,size*3,.63)
   glow(cyan,x,y,size*.68,size*1.25)
  }else{
   glow(region===3?red:gold,x,y,size*4,size*4,.52)
   c.fillStyle=region===3?'#ff5124':'#ffae50'
   c.fillRect(x-size*.5,y-size*.65,size,size*1.3)
   c.fillStyle='#fff6bb';c.fillRect(x-.28*size,y+.12*size,size*.56,size*.46)
  }
 }
 c.globalAlpha=1
}
function render(t){
 const q=pos%L,idx=floor(q),frac=q-idx,area=zone(q)
 const heading=angle[idx]+frac*delta(angle[(idx+1)%L]-angle[idx])
 const horizon=H*.42,cam=max(3.45,1.97*H/W),base=F*cam/(.41*H),focus=W/2+offset*min(H*.053,W*.047)
 let w=max(W*1.15,H*1.7),h=w*.563,pan=sin(heading-angle[0])
 c.fillStyle='#06192a';c.fillRect(0,0,W,H);c.drawImage(lake,(W-w)/2-pan*(w-W)*.46,horizon-h*.45,w,h)
 if(area===3||area===1){
  c.globalAlpha=clamp(min(q%1680,1680-q%1680)/140,0,1);c.fillStyle=area===3?'#67122c56':'#03393948';c.fillRect(0,0,W,H);c.globalAlpha=1
 }
 spirits(area,t,pan)
 // Integrate heading changes in camera space.
 let dx=0
 for(let j=0;j<401;j++){
  let s=j-frac
  centers[j]=dx-offset
  dx+=clamp(delta(angle[(idx+j)%L]-heading),-1.42,1.42)
 }
 let first=Math.ceil(horizon+F*cam/(390+base))
 for(let y=first;y<H;y++){
  let scale=(y-horizon)/cam,d=F/scale-base,u=d+frac,j=floor(u)
  let x=focus+scale*(j>=0?centers[j]+(u-j)*(centers[j+1]-centers[j]):-offset)
  if(zone(q+d)!==2){
   let size=scale*6.25
   c.drawImage(ground.canvas,0,511-(floor(wrap(q+d)*32)%512),256,1,x-size*7,y,size*6+1,1)
   c.drawImage(ground.canvas,0,511-(floor(wrap(q+d)*32)%512),256,1,x+size-1,y,size*6+1,1)
  }
  c.drawImage(road.canvas,0,1023-(floor(wrap(q+d)*64)%1024),768,1,x-scale*6.25,y,scale*12.5,1)
 }
 // Continuous stone balustrade with gilded edge and marker posts.
 function rail(x,y,z,X,Y,Z,side){
  for(let [a,b,color] of [[-.24,.19,'#0a1422'],[.19,.27,'#a1825b'],[.55,.74,'#1d2b38'],[.74,.81,'#8d9da3']]){
   c.fillStyle=color;c.beginPath();c.moveTo(x,y-z*a);c.lineTo(X,Y-Z*a);c.lineTo(X,Y-Z*b);c.lineTo(x,y-z*b);c.fill()
  }
  c.fillStyle='#101d2b';c.fillRect(x-.18*z,y-z,.36*z,1.04*z)
  c.fillStyle='#526275';c.fillRect(x-.21*z,y-z,.42*z,.12*z)
  c.fillStyle='#ffcf7b';c.fillRect(x-.1*z,y-z*.85,.2*z,.18*z)
 }
 for(let j=360;j>=-10;j--){
  let d=j-frac
  if(d+base<1.4)break
  let m=wrap(idx+j),z=F/(d+base),y=horizon+cam*z,x=focus+(j>=0?centers[j]:-offset)*z
  let region=zone(m)
  c.globalAlpha=clamp((360-d)/230,0,1)
  if(m%8===0||d+base<2.4){
   let n=8-m%8,Z=F/(d+base+n),Y=horizon+cam*Z,X=focus+(j+n>=0?centers[j+n]:-offset)*Z
   for(let side of [-1,1])rail(x+side*z*6.17,y,z,X+side*Z*6.17,Y,Z,side)
  }
  if(m%12===0&&d>-3){
   for(let side of [-1,1]){
    let r=sin(m*35+side*5),px=x+side*z*(11+3*r)
    if(region===3&&m%24===0||region!==1&&m%120===0&&side*r>-.4){
     let size=region===3?15+4*r:27+8*r
     let towerX=x+side*z*(size*.42+8)
     glow(shadow,towerX,y+.3*z,size*z*.75,z*2.6)
     sprite(4,towerX,y+z*.4,z*size*.84,z*size)
    }else if(region!==2&&(r>.1||region===1||region===4)){
     let size=region===1?13+r*3:10+3*r
     glow(shadow,px+side*z*2,y+z*.25,z*size*.64,z*2.6)
     sprite(3,px+side*z*2,y+z*.3,z*size*1.15,z*size,side>0)
    }
   }
  }
  if(m%240===96){
   let side=sin(m)>0?1:-1
   glow(cyan,x+side*8.8*z,y-2*z,5*z,5*z,.6)
   sprite(5,x+side*8.8*z,y-.18*z,4.7*z,4.5*z,side<0)
  }
  if(m%(region===3?12:24)===0&&d>-4){
   for(let side of [-1,1]){
    let xx=x+side*z*6.5
    if(xx<-2*z||xx>W+2*z)continue
    if(region!==2){
     sprite(1,xx,y,2.26*z,5.3*z,side===1)
     glow(red,xx-side*.6*z,y-3.3*z,z*2,z*2,.52)
     glow(red,xx,y+z*.3,z*2.1,z*1.45,.42)
    }else{
     glow(cyan,xx,y-1.25*z,2*z,2*z,.68)
     glow(cyan,xx,y,z*1.7,z*1.3,.36)
     flame(xx,y-z*.85,z*.55,t+m)
    }
   }
  }
  if(m%560===32&&d>-2)sprite(2,x,y+.09*z,z*24.7,z*15.9)
  if(m===0){
   for(let k=0;k<20;k++){
    c.fillStyle=k%2?'#fff9dc':'#10151f';c.fillRect(x+(k-10)*z*.6,y,.6*z,.6*z*z/F*cam)
   }
  }
  if(m%240===120&&d>=0){
   let xx=x+z*flames[floor(m/240)][1]
   glow(cyan,xx,y,z*1.3,z*.32,.72)
   flame(xx,y-.44*z,z*.98,t)
  }
 }
 c.globalAlpha=1
 let cw=min(H*.28,W*.46),cy=H*.83,cx=focus
 if(boost>0){
  glow(cyan,cx,cy,cw*1.2,cw*.6,.72)
  c.strokeStyle='#b9fffd7a';c.lineWidth=1.3*ratio
  for(let i=0;i<42;i++){
   let a=i*2.4,r=.32+((i*.123+t*1.3)%1)*.5
   c.beginPath();c.moveTo(W*(.5+cos(a)*r),H*(.47+sin(a)*r));c.lineTo(W*(.5+cos(a)*(r+.07)),H*(.47+sin(a)*(r+.07)));c.stroke()
  }
 }
 glow(shadow,cx,cy,cw*.92,cw*.2)
 for(let side of [-1,1]){
  glow(tail,cx+side*cw*.29,cy+cw*.085,cw*.24,cw*.25,.53)
  if(boost>0)glow(cyan,cx+side*cw*.32,cy+.08*cw,.1*cw,.31*cw)
 }
 c.save();c.translate(cx,cy);c.transform(1,.025*steering,-steering*.14,1,0,0)
 sprite(0,0,0,cw,cw*.61)
 for(let side of [-1,1])glow(tail,side*cw*.302,-cw*.26,.25*cw,.14*cw,(keys.KeyS||keys.ArrowDown) ? .95 : .4)
 c.restore()
 if(hit>.32){c.fillStyle='rgba(245,43,13,'+(hit-.32)*.46+')';c.fillRect(0,0,W,H)}
 minimap()
 $('timer').textContent=time(elapsed);$('area').textContent=zones[area]
 $('bar').style.width=pos/L*100+'%'
 $('distance').textContent=(pos/1000).toFixed(2)+' / 8.40 km'
 $('speed').textContent=Math.round(speed*3.6)
 $('speed').style.color=boost?'#8efffb':'white'
 $('count').textContent=countdown>0?Math.ceil(countdown):elapsed<.77?'出發':''
 let entry=pos%1680
 let legend=['','青鳳林 ・ 狐火引路','羅剎海市 ・ 燈影浮空','畫皮鬼街 ・ 百鬼夜行','蘭若歸途 ・ 小倩候月']
 $('alert').textContent=hit?'擦碰護欄':entry<195&&area?legend[area]:boost?'狐火加速':!speed&&elapsed>1?'按住油門 ↑ 起步':countdown>0?'按住油門準備起步':pos>25&&pos<113?'拾取青色狐火加速':pos>L-270?'即將抵達蘭若寺':''
 $('alert').style.color=hit?'#ffb299':boost?'#8efffb':'#ffe0ae'
}
function flame(x,y,z,t){
 y+=.12*z*sin(4*t)
 glow(cyan,x,y-z*.6,z*2,z*2,.95)
 c.save();c.translate(x,y);c.scale(z,z)
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-1,-.4,.2,-1.2,.2*sin(t*6),-1.7);c.bezierCurveTo(.22,-1,.85,-.3,0,0)
 c.fillStyle='#34fbef';c.fill();c.restore()
 glow(cyan,x,y-.55*z,z*.45,.68*z)
 c.fillStyle='#f5ffff';c.beginPath();c.ellipse(x,y-.45*z,.175*z,.32*z,0,0,TAU);c.fill()
}
function frame(ms){
 if((state==='race'||state==='ready')&&art.naturalWidth&&lake.naturalWidth){
  let dt=clamp((ms-previous)/1000,0,.25)
  while(dt>0){let s=min(dt,1/120);step(s);dt-=s}
  motor();render(ms/1000)
 }
 previous=ms;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
