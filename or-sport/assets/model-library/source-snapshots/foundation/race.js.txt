'use strict'
const $=id=>document.getElementById(id), canvas=$('world'), c=canvas.getContext('2d',{alpha:false}), map=$('map').getContext('2d')
const {sin,cos,PI,abs,min,max,floor,sqrt,atan2}=Math, TAU=PI*2
const clamp=(v,a,b)=>max(a,min(b,v)), wrap=v=>(v%L+L)%L, delta=a=>atan2(sin(a),cos(a))
const art=new Image(),lake=new Image()
art.src='art.webp';lake.src='lake.webp'
const car=new Image()
car.src='cockpit.webp'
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
const circuit=surface(768,1024)
circuit.drawImage(road.canvas,0,0)
for(let x of [260,500])circuit.drawImage(road.canvas,x-12,0,5,1024,x,0,5,1024)
for(let x of [0,728]){
 for(let i=0;i<8;i++){
  circuit.fillStyle=i%2?'#b43630':'#cdc6b9'
  circuit.fillRect(x,i*128,40,128)
 }
 circuit.fillStyle='#020d2280';circuit.fillRect(x+15,0,4,1024)
 circuit.fillStyle='#feefca';circuit.fillRect(x?719:43,0,5,1024)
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
// Plan a speed profile in reverse. Leave enough room to brake before each apex.
function planLap(grip,braking){
 const limits=curve.map(k=>min(82,sqrt(grip/max(.0001,abs(k)))))
 for(let n=L*2-1;n>=0;n--){
  let i=n%L
  limits[i]=min(limits[i],sqrt(limits[(i+1)%L]**2+2*braking))
 }
 return limits
}
const pace=planLap(8,11)
// Aim for the inside of a bend, with room to open up on entry and exit.
const line=curve.map((k,i)=>{
 const sample=d=>curve[wrap(i+d)]
 const mean=(sample(-30)+2*k+sample(30))/4
 return 3.25*Math.tanh(240*(mean-.65*(sample(-105)+sample(105))))
})
const gears=[0,79,113,148,182,216,245,273,306]
let gear=1,rpm=0,braking=false,brakeDuration=0
function transmission(){
 const kmh=speed*3.6
 while(gear<8&&kmh>gears[gear])gear++
 while(gear>1&&kmh<gears[gear-1]-7)gear--
 const range=(kmh-gears[gear-1])/(gears[gear]-gears[gear-1])
 rpm=gear===1?max(.12,range):.62+.38*clamp(range,0,1)
}
function drive(dt,up,down,bend){
 const limit=pace[floor(pos)]*(boost?1.08:1)
 const push=(boost?16.5:12.8)-.00155*speed**2
 const auto=assist&&speed>=limit-.6
 const slide=max(0,speed*speed*abs(bend)-13.5)
 braking=!!down||auto&&pace[wrap(floor(pos)+4)]<pace[floor(pos)]-.1
 brakeDuration=braking?brakeDuration+dt:0
 const accel=down?-28:up||boost?push:-4-.0012*speed**2
 const nextSpeed=speed+dt*(accel-min(21,slide*1.85))
 const assisted=assist?min(nextSpeed,max(limit,speed-18*dt)):nextSpeed
 speed=clamp(assisted,0,boost?85:82)
 transmission()
 const grip=1/(1+.055*slide)
 offset+=dt*(steering*min(10.9,speed*.53)*grip-bend*speed**2*.38)
}
function setting(key,fallback){
 try{return localStorage.getItem('lz-'+key)??fallback}catch{return fallback}
}
function save(key,value){
 try{localStorage.setItem('lz-'+key,value)}catch{}
}
let formula=setting('car','formula')==='formula',inside=setting('camera','inside')==='inside'
let assist=setting('assist','on')==='on',guided=setting('guide','on')==='on'
let splits=[],bestSplits=[],lastMark=0,trial=null
function chooseCar(single){
 formula=single
 save('car',formula?'formula':'classic')
 $('home').classList.toggle('formula',formula)
 $('formula').setAttribute('aria-pressed',formula)
 $('classic').setAttribute('aria-pressed',!formula)
 $('raceHelp').hidden=$('camHelp').hidden=!formula
 $('gear').hidden=$('revs').hidden=!formula
 record=0;bestSplits=[]
 try{
  record=Number(localStorage[formula?'lz-formulaBest':'liaozhaiBest'])||0
  const stored=JSON.parse(setting('sectors-'+formula,'[]'))
  if(Array.isArray(stored)&&stored.every(Number.isFinite))bestSplits=stored
 }catch{}
 $('best').textContent=record?time(record):'--:--.---'
 updateCamera()
}
function updateCamera(){
 $('hud').classList.toggle('inside',formula&&inside)
 const label=inside?'切換到追車視角':'切換到駕駛艙'
 $('camera').title=label+' (C)'
 $('camera').setAttribute('aria-label',label)
}
function switchCamera(){
 if(!formula||!['race','ready'].includes(state))return
 inside=!inside;save('camera',inside?'inside':'chase');updateCamera()
 $('camera').blur()
}
function setOptions(){
 for(const [id,label,active] of [['assist','輔助煞車',assist],['line','賽車線',guided]]){
  $(id).textContent=label+'　'+(active?'開':'關')
  $(id).setAttribute('aria-pressed',active)
 }
 save('assist',assist?'on':'off');save('guide',guided?'on':'off')
}
$('camera').onclick=switchCamera
$('formula').onclick=()=>chooseCar(true)
$('classic').onclick=()=>chooseCar(false)
$('line').onclick=()=>{guided=!guided;setOptions()}
$('assist').onclick=()=>{assist=!assist;setOptions()}
function showSplits(){
 Array.from($('splits').children).forEach((node,i)=>{
  node.textContent='S'+(i+1)
  const s=splits[i]
  node.className=s?s.grade:i===splits.length?'current':''
  if(s)node.textContent+=' '+s.value.toFixed(3)
 })
}
function markSector(){
 const at=(splits.length+1)*L/3
 if(pos<at)return
 const stamp=elapsed-(pos-at)/speed
 const i=splits.length,value=stamp-lastMark
 lastMark=stamp
 const diff=bestSplits[i]?value-bestSplits[i]:0
 splits.push({value,diff,grade:diff<=0?'fast':'slow'})
 showSplits()
}
function storeLap(){
 if(newBest){
  record=elapsed
  try{localStorage[formula?'lz-formulaBest':'liaozhaiBest']=record}catch{}
 }
 bestSplits=splits.map(({value},i)=>min(value,bestSplits[i]||Infinity))
 save('sectors-'+formula,JSON.stringify(bestSplits))
}
function sectorTable(){
 return '<div id="sectors">'+splits.map(({value,grade},i)=>
  '<span class="'+grade+'">S'+(i+1)+'<br>'+time(value)+'</span>').join('')+'</div>'
}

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
 engine.frequency.setTargetAtTime(formula?58+rpm*219:36+speed*2.1+(speed%15)*1.8,t,.045)
 filter.frequency.setTargetAtTime(formula?205+rpm*485:130+speed*4,t,.05)
}
function time(s){
 let ms=Math.round(s*1000)
 return [floor(ms/60000),floor(ms/1000)%60,ms%1000].map((n,i)=>String(n).padStart(i===2?3:2,'0')).join(':').replace(/:(\d{3})$/,'.$1')
}
chooseCar(formula);setOptions()
function show(mode){
 state=mode
 let dialog=['intro','help','pause','finish','chapters'].includes(mode)
 $('home').hidden=!['intro','home','help','chapters'].includes(mode);$('hud').hidden=!$('home').hidden||dialog
 $('overlay').hidden=!dialog;$('hold').hidden=$('hud').hidden
 $('camera').hidden=!formula||$('hud').hidden
 $('assists').hidden=mode!=='pause'||!formula
 $('best').textContent=record?time(record):'--:--.---'
 if(dialog){
  $('chapterIntro').hidden=mode!=='intro'
  $('heading').textContent=mode==='intro'?trial.name+'・'+trial.label:{help:'操作說明',pause:'競速暫停',finish:trial?'試駕完成':'完賽',chapters:'章節試駕'}[mode]
  $('stories').hidden=mode!=='chapters'
  $('instructions').hidden=mode!=='help'
  $('retry').hidden=mode!=='pause'&&!(trial&&mode==='finish')
  $('retry').textContent=mode==='pause'?'重新開始':'選擇其他章節'
  $('quit').hidden=mode==='help'||mode==='chapters'
  $('action').textContent={intro:'開始試駕',help:'知道了',pause:'繼續競速',finish:'再挑戰',chapters:'返回主畫面'}[mode]
  $('result').hidden=mode!=='pause'&&mode!=='finish'
  const name=trial?trial.name+'・'+trial.label:mode==='finish'?'蘭若寺環道':tales.area(pos)
  const count=trial?flames.filter(([s])=>s>trial.from&&s<=trial.to).length:flames.length
  const stats=(!trial||trial.name==='勞山道士')?'　金符 '+tales.charms+' / 3':''
  const summary=mode==='finish'&&!trial?(newBest?'刷新個人最佳紀錄':'個人最佳　'+time(record))+sectorTable():''
  $('result').innerHTML=name+'<strong>'+time(elapsed)+'</strong>'+summary+'狐火 '+fire+' / '+count+stats
 }
 if(mode!=='race')clearKeys()
 if(dialog)$('overlay').querySelector('section').scrollTop=0
 document.activeElement?.blur()
 motor()
}
function start(chapter=null){
 initSound()
 trial=chapter
 tales.reset()
 $('splits').hidden=!!trial
 speed=offset=steering=elapsed=boost=hit=fire=0
 pos=trial?.from??0
 gear=1;rpm=0;braking=false;brakeDuration=0;splits=[];lastMark=0;showSplits()
 countdown=3;previous=performance.now()
 show('ready');chime(440)
}
function pause(){if(['race','ready'].includes(state))show('pause')}
function resume(){previous=performance.now();show(countdown>0?'ready':'race')}
function home(){trial=null;show('home')}
function chapters(){trial=null;show('chapters')}
tales.chapters.forEach((chapter,i)=>{
 const button=document.createElement('button')
 button.innerHTML='<b>0'+(i+1)+'</b><span>'+chapter.name+'</span><em>'+chapter.label+'</em>›'
 button.onclick=()=>start(chapter)
 $('chapterList').append(button)
})
$('start').onclick=()=>start()
$('help').onclick=()=>show('help')
$('browse').onclick=chapters
$('hold').onclick=pause
$('retry').onclick=()=>state==='pause'?start(trial):chapters()
$('quit').onclick=home
$('action').onclick=()=>state==='pause'?resume():['intro','finish'].includes(state)?start(trial):home()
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
  if(e.code==='KeyC')switchCamera()
  if(e.code==='Escape'||e.code==='KeyP')state==='pause'?resume():['intro','help','chapters'].includes(state)?home():pause()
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
const requested=new URLSearchParams(location.search).get('story')
trial=tales.chapters.find(item=>item.key&&item.key===requested)??null
if(trial){
 tales.preview(trial)
 show('intro')
}else show('home')
// Metres, seconds, m/s. Unit steering counters lateral drift on bends.
function step(dt){
 if(state==='ready'){
  const rate=formula?5/3:1
  let n=Math.ceil(countdown*rate);countdown-=dt
  if(countdown<=0){show('race');chime(880,.85)}
  else if(Math.ceil(countdown*rate)!==n)chime(440)
  return
 }
 if(state!=='race')return
 let up=keys.ArrowUp||keys.KeyW,down=keys.ArrowDown||keys.KeyS
 let turn=Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA))
 let bend=curve[floor(pos)]
 boost=max(0,boost-dt);hit=max(0,hit-dt)
 steering+=(turn-steering)*min(1,dt*9)
 if(formula)drive(dt,up,down,bend)
 else{
  let cap=(boost?56:47)-min(7,abs(bend)*600)
  speed=clamp(speed+dt*(down?-22:up||boost?(speed<cap?boost?18:10:-7):-5),0,60)
  offset+=dt*(steering*min(10,speed*.46)-bend*speed*speed*.235)
 }
 if(abs(offset)>4.94){
  offset=Math.sign(offset)*4.94
  if(hit<=0&&speed>25){hit=.65;speed*=.77;boost=0;chime(82,.3)}
 }
 let before=pos;pos+=speed*dt;elapsed+=dt
 if(!trial)markSector()
 tales.event(before,pos)
 for(let [s,x] of flames){
  if(before<s&&pos>=s&&abs((formula?line[s]:x)-offset)<1.78){
   boost=2.7;fire++;chime(659);chime(988,.6,.1)
  }
 }
 const end=trial?.to??L
 if(pos>=end){
  elapsed-=(pos-end)/speed;pos=end
  newBest=!trial&&(!record||elapsed<record)
  if(!trial)storeLap()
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
 for(let i=trial?.from??0;i<pos;i+=8)map.lineTo(...path[i])
 map.strokeStyle='#ffa965';map.stroke()
 for(let i of [2800,5600]){
  map.fillStyle='#ffdc85';map.beginPath();map.arc(...path[i],6,0,TAU);map.fill()
 }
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
// Draw independent sections of the ideal line in the same projection as the road.
function raceLine(idx,frac,focus,base,horizon,cam){
 const project=d=>{
  const n=d+frac,j=floor(n),z=F/(d+base)
  const x=centers[j]+line[(idx+j)%L],next=centers[j+1]+line[(idx+j+1)%L]
  return [focus+(x+(next-x)*(n-j))*z,horizon+cam*z,.52*z]
 }
 for(let m=idx+132-idx%4;m>=idx-4;m-=4){
  const d=m-idx-frac
  if(d+3.6<=0)break
  const [x,y,r]=project(max(0,d)),[X,Y,R]=project(d+3.6)
  const [u,v]=project(max(0,d+1.65))
  const factor=boost?1.08:1
  const excess=speed-pace[wrap(m)]*factor
  const warn=pace[wrap(m+28)]*factor<speed-2
  const stop=excess>1||excess>-.6&&pace[wrap(m+5)]<pace[wrap(m)]-.1
  c.globalAlpha=.68*clamp((132-d)/64,0,1)*clamp((H*.8-y)/(.14*H),0,1)
  c.fillStyle=stop?'#ff3329':warn?'#ffbd2e':'#42ff9e'
  c.beginPath();c.moveTo(x-r,y);c.lineTo(X-R,Y);c.lineTo(X+R,Y)
  c.lineTo(x+r,y);c.lineTo(u,v);c.fill()
 }
 c.globalAlpha=1
}
function drawCockpit(){
 // Draw the instrument display in the coordinate system of the steering wheel.
 const w=max(W,H*.94),h=min(w/3.68,H*.476)
 c.save()
 c.translate((W-w)/2,H-h)
 c.scale(w/1536,h/420)
 c.drawImage(car,0,604,1536,420,0,0,1536,420)
 // Reflected lane edges sweep across the two small mirrors.
 for(const x of [109,1429]){
  c.save()
  c.translate(x,185);c.rotate(x<768?-.037:.037)
  c.beginPath();c.roundRect(-79,-26,158,53,8);c.clip()
  c.fillStyle='#1b3a56';c.fillRect(-80,-26,160,54)
  c.drawImage(lake,0,270,lake.width,300,-80,-27,160,30)
  c.fillStyle='#1e2832';c.fillRect(-80,-1,160,30)
  const side=x<768?-1:1,shift=side*24-offset*4
  c.fillStyle='#060e19';c.beginPath();c.moveTo(shift,0);c.lineTo(shift+side*68,26);c.lineTo(shift+side*68,-2);c.fill()
  c.strokeStyle='#fde8b9';c.lineWidth=1.8;c.beginPath()
  c.moveTo(shift,0);c.lineTo(shift+side*61,30);c.stroke()
  for(let n=0;n<4;n++){
   const u=1/((pos/24+n)%4+.78)
   glow(red,shift+side*u*65,-u*18,12*u,15*u,.82)
  }
  c.restore()
 }
 c.translate(770,262)
 const tilt=steering*.115
 if(abs(tilt)>.001){
  c.save()
  c.beginPath();c.roundRect(-313,-90,626,294,85);c.clip()
  c.rotate(tilt)
  c.drawImage(car,387,741,766,283,-383,-125,766,283)
  c.restore()
 }
 c.rotate(tilt)
 c.textAlign='center'
 c.fillStyle='#04080d';c.fillRect(-75,-47,150,94)
 for(let n=0;n<13;n++){
  c.fillStyle=braking?'#ff3a31':rpm*13>n?(n<7?'#64ffa1':n<10?'#ff5945':'#9596ff'):'#233442'
  c.fillRect(n*11-70,-42,9,8)
 }
 c.fillStyle=boost?'#69fff6':'#f0f7ff';c.font='bold 45px Arial'
 c.fillText(Math.round(speed*3.6),-26,11)
 c.fillStyle='#ffd387';c.font='bold 54px Arial'
 c.fillText(speed?gear:'N',45,18)
 c.fillStyle='#cbdce9';c.font='bold 18px Arial';c.fillText('KM/H',-26,34)
 c.restore()
}

function render(t){
 const q=pos%L,idx=floor(q),frac=q-idx,area=zone(q)
 const heading=angle[idx]+frac*delta(angle[(idx+1)%L]-angle[idx])
 const cockpit=formula&&inside
 const horizon=H*.42,cam=cockpit?max(1.58,1.4*H/W):max(3.45,1.97*H/W)
 const base=cockpit ? .95 : F*cam/(.41*H)
 const focus=W/2+(cockpit?-steering*min(W,H)*.026:offset*min(H*.053,W*.047))
 let w=max(W*1.15,H*1.7),h=w*.563,pan=sin(heading-angle[0])
 c.fillStyle='#06192a';c.fillRect(0,0,W,H);c.drawImage(lake,(W-w)/2-pan*(w-W)*.46,horizon-h*.45,w,h)
 if(area===3||area===1){
  c.globalAlpha=clamp(min(q%1680,1680-q%1680)/140,0,1);c.fillStyle=area===3?'#67122c56':'#03393948';c.fillRect(0,0,W,H);c.globalAlpha=1
 }
 tales.backdrop(q)
 spirits(area,t,pan)
 // Integrate heading changes in camera space.
 let dx=0
 for(let j=0;j<401;j++){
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
  c.drawImage(formula?circuit.canvas:road.canvas,0,1023-(floor(wrap(q+d)*64)%1024),768,1,x-scale*6.25,y,scale*12.5,1)
 }
 const view={idx,frac,base,horizon,focus,cam}
 tales.tunnel(view)
 if(formula&&guided)raceLine(idx,frac,focus,base,horizon,cam)
 // Continuous stone balustrade with gilded edge and marker posts.
 function rail(x,y,z,X,Y,Z,side){
  for(let [a,b,color] of [[-.24,.19,'#0a1422'],[.19,.27,'#a1825b'],[.55,.74,'#1d2b38'],[.74,.81,'#8d9da3']]){
   c.fillStyle=color;c.beginPath();c.moveTo(x,y-z*a);c.lineTo(X,Y-Z*a);c.lineTo(X,Y-Z*b);c.lineTo(x,y-z*b);c.fill()
  }
  c.fillStyle='#101d2b';c.fillRect(x-.18*z,y-z,.36*z,1.04*z)
  c.fillStyle='#526275';c.fillRect(x-.21*z,y-z,.42*z,.12*z)
  c.fillStyle='#ffcf7b';c.fillRect(x-.1*z,y-z*.85,.2*z,.18*z)
 }
 let clipEnd=tales.sightline(view)
 for(let j=360;j>=-10;j--){
  let d=j-frac
  if(d+base<(cockpit ? .1 : 1.4))break
  let m=wrap(idx+j),z=F/(d+base),y=horizon+cam*z,x=focus+(j>=0?centers[j]:-offset)*z
  if(m===clipEnd){c.restore();clipEnd=-1}
  let region=zone(m)
  c.globalAlpha=clamp((360-d)/230,0,1)
  if(m%8===0||d+base<(cockpit ? 1.1 : 2.4)){
   let n=8-m%8,Z=F/(d+base+n),Y=horizon+cam*Z,X=focus+(j+n>=0?centers[j+n]:-offset)*Z
   for(let side of [-1,1])rail(x+side*z*6.17,y,z,X+side*Z*6.17,Y,Z,side)
  }
  const clear=tales.clearing(m)
  if(!clear&&m%12===0&&d>-3){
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
  if(!clear&&m%240===96&&region===1){
   let side=sin(m)>0?1:-1
   glow(cyan,x+side*8.8*z,y-2*z,5*z,5*z,.6)
   sprite(5,x+side*8.8*z,y-.18*z,4.7*z,4.5*z,side<0)
  }
  if(!tales.inside(m)&&m%(clear?48:region===3?12:24)===0&&d>-4){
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
  if(d+base>1.1)tales.prop(m,x,y,z,d,t)
  if(!clear&&m%560===32&&d>-2)sprite(2,x,y+.09*z,z*24.7,z*15.9)
  if(formula&&m%2800===0&&m!==0&&y<=H){
   c.fillStyle='#ffe3a6';c.fillRect(x-6*z,y,12*z,max(1,.22*z*z/F*cam))
  }
  if(m===0&&y<=H){
   for(let k=0;k<20;k++){
    c.fillStyle=k%2?'#fff9dc':'#10151f';c.fillRect(x+(k-10)*z*.6,y,.6*z,.6*z*z/F*cam)
   }
  }
  if(m%240===120&&d>=0){
   let xx=x+z*(formula?line[m]:flames[floor(m/240)][1])
   glow(cyan,xx,y,z*1.3,z*.32,.72)
   flame(xx,y-.44*z,z*.98,t)
  }
 }
 if(clipEnd>=0)c.restore()
 c.globalAlpha=1
 tales.actors(t,cockpit)
 let cw=min(H*.28,W*.46),cy=H*.83,cx=focus
 if(boost>0){
  if(!cockpit)glow(cyan,cx,cy,cw*1.2,cw*.6,.72)
  c.strokeStyle='#b9fffd7a';c.lineWidth=1.3*ratio
  for(let i=0;i<42;i++){
   let a=i*2.4,r=.32+((i*.123+t*1.3)%1)*.5
   c.beginPath();c.moveTo(W*(.5+cos(a)*r),H*(.47+sin(a)*r));c.lineTo(W*(.5+cos(a)*(r+.07)),H*(.47+sin(a)*(r+.07)));c.stroke()
  }
 }
 if(cockpit)drawCockpit()
 else if(formula){
  glow(shadow,cx,cy,cw*.98,cw*.2)
  glow(tail,cx,cy+cw*.07,cw*.17,cw*.29,braking ? .97 : .45)
  c.save();c.translate(cx,cy);c.rotate(steering*.027)
  c.drawImage(car,352,0,832,470,-cw*.5,-cw*.565,cw,cw*.565)
  glow(tail,0,-cw*.147,cw*.16,cw*.16,braking ? .95 : .35)
  c.restore()
 }else{
 glow(shadow,cx,cy,cw*.92,cw*.2)
 for(let side of [-1,1]){
  glow(tail,cx+side*cw*.29,cy+cw*.085,cw*.24,cw*.25,.53)
  if(boost>0)glow(cyan,cx+side*cw*.32,cy+.08*cw,.1*cw,.31*cw)
 }
 c.save();c.translate(cx,cy);c.transform(1,.025*steering,-steering*.14,1,0,0)
 sprite(0,0,0,cw,cw*.61)
 for(let side of [-1,1])glow(tail,side*cw*.302,-cw*.26,.25*cw,.14*cw,(keys.KeyS||keys.ArrowDown) ? .95 : .4)
 c.restore()
 }
 if(hit>.32){c.fillStyle='rgba(245,43,13,'+(hit-.32)*.46+')';c.fillRect(0,0,W,H)}
 minimap()
 $('timer').textContent=time(elapsed);$('area').textContent=tales.area(q)
 const run=pos-(trial?.from??0),total=trial?trial.to-trial.from:L
 $('bar').style.width=run/total*100+'%'
 $('distance').textContent=(trial?'試駕　':'')+(run/1000).toFixed(2)+' / '+(total/1000).toFixed(2)+' km'
 $('speed').textContent=Math.round(speed*3.6)
 $('speed').style.color=boost?'#8efffb':'white'
 $('gear').textContent=speed>0?gear:'N'
 $('revs').style.setProperty('--off',(1-min(1,rpm))*100+'%')
 $('lights').hidden=!formula||countdown<=0
 if(formula&&countdown>0){
  const lamps=$('lights').children
  for(let i=0;i<5;i++)lamps[i].classList.toggle('lit',i<6-Math.ceil(countdown*5/3))
 }
 $('count').textContent=countdown>0?(formula?'':Math.ceil(countdown)):elapsed<.77?'出發':''
 let entry=pos%1680
 let legend=['','青鳳・狐腹幻境','羅剎海市・燈影浮空','畫皮鬼街・百鬼夜行','勞山道士・穿牆術']
 $('alert').textContent=hit?'擦碰護欄':entry<195&&area?legend[area]:boost?'狐火加速':!speed&&elapsed>1?'按住油門 ↑ 起步':countdown>0?'按住油門準備起步':pos>25&&pos<113?'拾取青色狐火加速':pos>L-270?'即將抵達蘭若寺':''
 $('alert').style.color=hit?'#ffb299':boost?'#8efffb':'#ffe0ae'
 if(!hit&&formula&&braking&&brakeDuration<1.1&&speed>0&&!(entry<195&&area)){
  $('alert').textContent=keys.ArrowDown||keys.KeyS?'煞車':'輔助煞車'
  $('alert').style.color='#ffb699'
 }
 const caption=tales.caption()
 if(caption&&countdown<=0&&!hit&&speed){
  $('alert').textContent=caption
  $('alert').style.color='#ffe6ac'
 }
 if(!hit&&pos>=1518&&pos<1640&&elapsed>1)$('alert').textContent=''
 if(!hit&&splits.length&&elapsed-lastMark<3){
  const {value,diff,grade}=splits.at(-1)
  $('alert').textContent='S'+splits.length+'　'+time(value)+(diff?'　'+(diff>0?'+':'')+diff.toFixed(3):'')
  $('alert').style.color=grade==='fast'?'#7effc4':'#ffdb92'
 }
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
 if((state==='race'||state==='ready')&&art.naturalWidth&&lake.naturalWidth&&(!formula||car.naturalWidth)){
  let dt=clamp((ms-previous)/1000,0,.25)
  while(dt>0){let s=min(dt,1/120);step(s);dt-=s}
  motor();render(ms/1000)
 }
 previous=ms;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
