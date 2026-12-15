import {Heart,Music2,Trophy,Volume2,VolumeX,CircleHelp,Search,ChevronLeft,ChevronRight,ChevronsRight,Play,Pause,SkipBack,SkipForward,ListMusic,X,ArrowLeft,ArrowUp,ArrowDown,ArrowRight,RotateCcw,House,AudioLines,Check,Gamepad2} from 'lucide'
import songs from './songs.json'
import waves from './waves.json'
import {stage} from './stage'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
function icon(shape,size=22,fill=false){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+shape.map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
}
const btn=(name,label,body,cls='')=>'<button class="'+cls+'" data-a="'+name+'" aria-label="'+label+'">'+body+'</button>'
const audio=new Audio(),dialog=$('dialog'),game=$('#game')
let fav=JSON.parse(localStorage.hearts||'[]'),records=JSON.parse(localStorage.records||'{}'),idx=0,tab=0,filter='全部',pool=[],mode='menu',query=''
const genres=['全部','Sport','Rock','Crooner','Old Tokyo','New York','Taipei Dream']
const level=['','簡單','中等','困難']
const cover=(id,klass='')=>{const n=songs[id][4];return '<span class="art '+klass+'" style="'+(n===9?'background-image:url(red.png);background-size:cover':'background-position:'+[.5,50,99.5][n%3]+'% '+[.5,50,99.5][Math.floor(n/3)]+'%')+'"></span>'}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const dur=i=>128*60/songs[i][2]
const heart=id=>btn('heart'+id,fav.includes(id)?'取消收藏':'加入收藏',icon(Heart,21,fav.includes(id)),'heart '+(fav.includes(id)?'liked':''))
function badge(id){
 let n=songs[id][3]
 return '<span class="badge"><i>'+[1,2,3].map(i=>'<b style="opacity:'+(n>=i?1:.35)+'"></b>').join('')+'</i>'+level[n]+'</span>'
}
function tools(){
 $('#tools').innerHTML=btn('help','玩法說明',icon(CircleHelp))+btn('volume','音效開關',icon(audio.muted?VolumeX:Volume2))+'<em></em>'+btn('profile','我的成績',cover(6))
}
function render(){
 pool=songs.map((_,i)=>i).filter(i=>(filter==='全部'||songs[i][1]===filter)&&(tab===0||tab===1&&fav.includes(i)||tab===2&&records[i])&&songs[i].slice(0,2).join(' ').toLowerCase().includes(query.toLowerCase()))
 if(!pool.includes(idx)){audio.pause();idx=pool[0]??0}
 $('nav').innerHTML=['音樂庫','我的收藏','成績紀錄'].map((n,i)=>btn('tab'+i,n,icon([Music2,Heart,Trophy][i],19)+n,tab===i?'active':'')).join('')
 $('#tabs').innerHTML=genres.map((n,i)=>btn('genre'+i,n,n,n===filter?'selected':'')).join('')
 $('#search').innerHTML=icon(Search,19)+'<span></span>'+ (query?icon(X,16):'')
 $('#search span').textContent=query||'搜尋歌曲'
 $('#search').setAttribute('aria-label',query?'清除搜尋':'搜尋歌曲')
 $('#arrows').innerHTML=pool.length>1?btn('prev','上一首',icon(ChevronLeft,28))+btn('next','下一首',icon(ChevronRight,28)):''
 $('#lower').hidden=!pool.length
 $('#dots').innerHTML=pool.map(i=>btn('select'+i,songs[i][0],'',idx===i?'on':'')).join('')
 const cards=$('#cards')
 if(!pool.length){
 cards.innerHTML='<div class="empty">'+icon([Search,Heart,Trophy][tab],44)+'<h2>'+(query||filter!=='全部'?'找不到符合的歌曲':tab===1?'點愛心收藏喜歡的歌曲':'完成一首舞曲就能查看成績')+'</h2>'+btn('home','回音樂庫','回音樂庫','primary')+'</div>'
 return
 }
 $('.empty')?.remove()
 const positions=pool.map((id,j)=>{
 let d=(j-pool.indexOf(idx)+pool.length)%pool.length
 return d>pool.length/2?d-pool.length:d
 })
 all('.card').forEach(el=>{if(!pool.includes(+el.id.slice(1)))el.remove()})
 pool.forEach((id,j)=>{
 const d=positions[j],k=Math.abs(d),[name,genre,bpm]=songs[id]
 let el=$('#c'+id)
 if(!el){el=document.createElement('article');el.id='c'+id;cards.append(el)}
 el.className='card '+(d?'side':'current')
 el.style.cssText='--d:'+d+';--k:'+k+';z-index:'+(8-k)+';opacity:'+(k>2?0:1)+';visibility:'+(k>2?'hidden':'visible')
 el.innerHTML=btn('select'+id,name,cover(id)+badge(id)+'<span class="glass"><strong>'+name+'</strong><small>'+genre+'<i></i>'+bpm+' BPM</small></span>','cover')+(!d?heart(id):'')
 })
 $('#deck').innerHTML='<div id="player">'+btn('prev','上一首',icon(SkipBack,21,true))+btn('play','試聽或暫停','','play')+btn('next','下一首',icon(SkipForward,21,true))+'<div class="info">'+cover(idx)+'<div><b>'+songs[idx][0]+'</b><small>'+'CITYMUS · '+songs[idx][5]+'</small></div></div><div id="progress"><div id="wave">'+waves[idx].map((h,j)=>'<i style="height:'+Math.min(100,Math.max(7,(h-24)*2.4))+'%"></i>').join('')+'</div><input type="range" min="0" max="1000" value="0" aria-label="播放進度"></div><small id="time"></small></div>'+btn('start','開始跳舞','開始跳舞'+icon(ChevronsRight,27),'primary')
 $('#progress input').oninput=e=>{load();audio.currentTime=dur(idx)*e.target.value/1000;progress()}
 $('#list').innerHTML='<h2>'+icon(tab===2?Trophy:ListMusic,26)+['歌曲列表','我的收藏','成績紀錄'][tab]+'<small>'+pool.length+' 首</small></h2>'+pool.map((id,j)=>{
 const [name,g,bpm]=songs[id]
 return '<div class="row '+(id===idx?'chosen':'')+'">'+btn('row'+id,name,'<span class="num">'+(id===idx?icon(AudioLines,20):String(j+1).padStart(2,'0'))+'</span>'+cover(id)+'<strong>'+name+'</strong><span class="genre">'+g+'</span><span class="bpm">'+bpm+' BPM</span>'+badge(id)+'<span class="duration">'+(records[id]?records[id].score.toLocaleString()+' 分':clock(dur(id)))+'</span>')+heart(id)+'</div>'
 }).join('')
 updatePlay();progress()
}
function load(){if(audio.dataset.id!=idx){audio.src=window.musicFiles?.[idx]||idx+'.mp3';audio.dataset.id=idx}}
function toggle(){load();if(audio.paused)audio.play();else audio.pause()}
function updatePlay(){if($('.play'))$('.play').innerHTML=icon(audio.paused?Play:Pause,24,true)}
function progress(){
 if(!$('#wave')||mode!=='menu')return
 let t=audio.dataset.id==idx?audio.currentTime:0
 $('#progress input').value=1000*t/dur(idx)
 all('#wave i').forEach((el,j)=>el.style.background=j<125*t/dur(idx)?'var(--red)':'')
 $('#time').textContent=clock(t)+' / '+clock(dur(idx))
}
audio.onplay=audio.onpause=updatePlay
audio.ontimeupdate=progress
function select(i,play=false){
 const run=!audio.paused||play
 audio.pause();idx=i;load();audio.currentTime=0;render()
 if(run)audio.play()
}
function shift(d){if(pool.length) select(pool[(pool.indexOf(idx)+d+pool.length)%pool.length])}
function modal(content,close=true){
 dialog.innerHTML=(close?btn('close','關閉',icon(X),'close'):'')+content
 if(!dialog.open)dialog.showModal()
}
function home(){tab=0;filter='全部';query='';render()}
$('#brand').onclick=home
$('#search').onclick=()=>{
 if(query){query='';render();return}
 modal('<h2>搜尋歌曲</h2><form><input placeholder="輸入歌名或分類" autofocus><button class="primary">搜尋</button></form>')
 $('form').onsubmit=e=>{e.preventDefault();query=$('form input').value.trim();filter='全部';render();dialog.close()}
}
let x
$('#cards').ontouchstart=e=>x=e.touches[0].clientX
$('#cards').ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>35){e.preventDefault();shift(dx<0?1:-1)}}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]')?.dataset.a
 if(!a)return
 const n=+a.match(/\d+$/)?.[0]
 if(a.startsWith('select'))return n===idx?toggle():select(n)
 if(a.startsWith('row')){n===idx?toggle():select(n,true);return}
 if(a.startsWith('tab')){tab=n;filter='全部';query='';render();return}
 if(a.startsWith('genre')){filter=genres[n];query='';render();return}
 if(a.startsWith('heart')){fav=fav.includes(n)?fav.filter(i=>i!==n):[...fav,n];localStorage.hearts=JSON.stringify(fav);render();return}
 const actions={
 prev:()=>shift(-1),next:()=>shift(1),play:toggle,home,
 volume:()=>{audio.muted=!audio.muted;tools()},
 help:()=>modal('<h2>玩法說明</h2><p>左右滑動封面選曲，點播放鍵試聽。選好後按「開始跳舞」。</p><p>箭頭落到下方圓圈時，點擊對應方向，帶領兩位伴舞完成舞步。電腦也能用方向鍵或 D F J K。</p><p>連續 7 次 Excellent 進入 Zone 1，累計 15 次升到 Zone 2。Good 或失誤會中斷連續 Excellent。</p><p>連續失誤 4 次會摔倒，3 秒後才能繼續。倒地期間不計漏拍。按右上角暫停或按 Esc 休息。</p><p>音樂取自 CITYMUS 曲庫，原作 SUPERARE，CC0 1.0。遊戲版每首重新編排為 128 拍。</p>'+btn('close','知道了','知道了','primary')),
 profile:()=>modal(cover(6)+'<h2>我的舞台</h2><p>完成歌曲　'+Object.keys(records).length+' / 10</p><p>最佳連擊　'+Math.max(0,...Object.values(records).map(r=>r.combo))+'</p><p>收藏歌曲　'+fav.length+'</p>'),
 close:()=>dialog.close(),start,pause,resume,exit:leave
 }
 actions[a]?.()
})
tools();render()
// Each phrase covers eight beats. Its rhythm thickens during the two choruses.
const motifs=[
 '03122013','32010312','10230231','13203201','23012031',
 '03120321','21303210','30123102','01321032','12031230'
]
const rhythms=[
 [0,2,4,6],[0,2,3,4,6],[0,1,2,4,5,6],[0,1,2,3,4,6,7],[0,1,2,3,4,5,6,7],
 [0,1.5,2,3,4,5.5,6,7],[0,1,2,3.5,4,5,6,7]
]
function chart(id){
 const level=songs[id][3],out=[]
 for(let phrase=0;phrase<16;phrase++){
  const chorus=(phrase>=4&&phrase<8)||phrase>=12
  const pattern=level===1?(chorus?1:0):level===2?(chorus?3:1+(id+phrase)%2):(chorus?4+(id+phrase)%3:3)
  rhythms[pattern].forEach((n,j)=>{
   let beat=8*phrase+n
   if(beat<4||beat>126)return
   let dir=+motifs[id][(j+2*Math.floor(phrase/2))%8]
   if(phrase%2)dir=3-dir
   out.push({beat,dir})
  })
 }
 return out
}
const arrows=[ArrowLeft,ArrowDown,ArrowUp,ArrowRight],labels=['左伸','下蹲','抬膝','右伸']
let notes,score,combo,maxCombo,excellent,good,hitTime,hitDir,frame,draw,beatLength,scrollPos
let slipAt,slipSide,downAt,errors,chain,zone,peakZone,falls,skipped
const downSeconds=3
function setChain(value){
 chain=value
 const next=chain>=15?2:chain>=7?1:0
 const changed=next!==zone
 zone=next
 peakZone=Math.max(peakZone,zone)
 game.dataset.zone=zone
 $('#level').textContent=zone?'ZONE '+zone:'EXCELLENT'
 $('#streak').textContent=zone===2?'× '+chain:chain+' / '+(zone?15:7)
 $('#charge').style.width=Math.min(100,100*chain/(zone?15:7))+'%'
 if(changed&&zone){
  $('#level').animate([{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:420})
  $('#stage').animate([{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:540})
 }
}
function lockSteps(locked){
 game.classList.toggle('down',locked)
 for(const pad of all('.lane button'))pad.disabled=locked
 $('#countdown').hidden=!locked
}
function miss(dir,now,message='MISS'){
 combo=0
 setChain(0)
 errors++
 if(errors<4){
  stumble(dir)
  feedback(message+'　'+errors+' / 4','#a0464a')
  return
 }
 falls++
 errors=0
 downAt=now
 slipAt=now
 slipSide=dir<2?-1:1
 hitTime=-10
 lockSteps(true)
 $('#countdown b').textContent=downSeconds
 $('#countdown').style.setProperty('--remaining','360deg')
 feedback('摔倒了！舞步暫停','#ba352c')
 for(const note of notes){
  if(!note.done && note.beat*beatLength<now+downSeconds){
   note.done=true
   note.el.hidden=true
   skipped++
  }
 }
}
// Resolve expired notes before both taps and frames to keep streaks in time order.
function advance(now){
 if(now<downAt+downSeconds){
  const left=downAt+downSeconds-now
  $('#countdown b').textContent=Math.ceil(left)
  $('#countdown').style.setProperty('--remaining',left/downSeconds*360+'deg')
  return false
 }
 if(game.classList.contains('down')){
  lockSteps(false)
  feedback('站穩了，繼續！','var(--red)')
 }
 for(const note of notes){
  if(note.done)continue
  if(now-note.beat*beatLength<=.168)break
  note.done=true
  note.el.hidden=true
  miss(note.dir,now)
  if(now<downAt+downSeconds)return false
 }
 return true
}
function stumble(dir){
 const now=audio.currentTime
 // Let the dancer catch her balance before another miss can start a new fall.
 if(now-slipAt<.50)return
 slipAt=now
 slipSide=dir<2?-1:1
 hitTime=-10
}
function start(){
 if(mode==='menu')scrollPos=scrollY
 dialog.close();cancelAnimationFrame(frame)
 audio.pause();load();audio.currentTime=0
 const [name,genre,bpm]=songs[idx]
 mode='playing';notes=chart(idx);score=combo=maxCombo=excellent=good=0;hitTime=-10;hitDir=0;beatLength=60/bpm
 slipAt=downAt=-10;slipSide=1;errors=zone=peakZone=falls=skipped=0;game.classList.remove("down")
 $('main').hidden=true;game.hidden=false
 game.innerHTML='<div id="hud">'+cover(idx)+'<div><strong>'+name+'</strong><small>'+bpm+' BPM · '+level[songs[idx][3]]+'</small></div><div id="score">000000</div>'+btn('pause','暫停',icon(Pause,20,true))+'</div><div id="elapsed"></div><div id="stage"><div id="sun"></div><div id="halo"></div><div id="beams"></div><div id="meter"><strong id="level"></strong><span id="streak"></span><i><b id="charge"></b></i></div><div id="skyline"></div><div id="floor"></div><div class="star">✦</div><div class="star right">✦</div><div id="combo"></div></div><div id="feedback">箭頭到達圓圈時，點擊對應方向</div><div id="lanes">'+labels.map((n,i)=>'<div class="lane"><button aria-label="'+n+'">'+icon(arrows[i],36)+'<small>'+n+' <b>'+('DFJK'[i])+'</b></small></button></div>').join('')+'</div>'
 $('#lanes').insertAdjacentHTML('beforeend','<div id="countdown" hidden><b>3</b><small>秒後站起</small></div>')
 setChain(0)
 $('#skyline').innerHTML=Array.from({length:45},(_,j)=>'<i style="height:'+(10+Math.abs(Math.sin(j*232.1))*90)+'%"></i>').join('')
 const lanes=all('.lane')
 lanes.forEach((lane,i)=>lane.onpointerdown=e=>{e.preventDefault();hit(i)})
 for(const note of notes){
  let el=note.el=document.createElement('div')
  el.className='note';el.hidden=true
  el.innerHTML=icon(arrows[note.dir],33)
  lanes[note.dir].append(el)
 }
 try{draw=stage($('#stage'))}catch(error){
  console.error(error);leave();modal('<h2>無法載入 3D 舞台</h2><p>請使用支援 WebGL 2 的瀏覽器，並開啟硬體加速。</p>');return
 }
 draw(0,[0,0],[0,0])
 audio.play();tick()
}
function feedback(text,color){
 const el=$('#feedback');el.textContent=text;el.style.color=color
 el.animate([{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:220})
 $('#combo').innerHTML=combo>1?combo+'<small>COMBO</small>':''
 $('#score').textContent=String(score).padStart(6,'0')
}
function hit(i){
 if(mode!=='playing')return
 const time=audio.currentTime
 if(!advance(time))return
 const pad=all('.lane button')[i]
 pad.animate([{scale:'.82',background:'var(--red)',color:'white'},{scale:'1'}],{duration:180})
 const candidate=notes.find(n=>!n.done&&Math.abs(time-n.beat*beatLength)<.168&&n.dir===i)
 if(!candidate){
  const wrong=notes.find(n=>!n.done&&Math.abs(time-n.beat*beatLength)<.168)
  if(wrong){wrong.done=true;wrong.el.hidden=true}
  miss(i,time,wrong?'MISS':'再對準節拍');return
 }
 const precise=Math.abs(time-candidate.beat*beatLength)<.083
 errors=0
 setChain(precise?chain+1:0)
 if(precise)excellent++;else good++
 candidate.done=true;candidate.el.hidden=true
 combo++;maxCombo=Math.max(combo,maxCombo)
 score+=(precise?1000:600)+Math.min(combo,40)*5
 hitTime=time/beatLength;hitDir=i
 feedback(precise?'EXCELLENT!':'GOOD!',precise?'var(--accent,var(--red))':'#318987')
}
function tick(){
 if(mode!=='playing')return
 const now=audio.currentTime
 advance(now)
 const t=now/beatLength
 let backup=[0,0]
 for(const n of notes){
  const d=n.beat-t
  if(d<=.08&&d> -1)backup=[n.dir,Math.min(1,(1+d)*1.7)]
  if(n.done||d*beatLength>1.45)continue
  n.el.hidden=false
  n.el.style.top=(100-Math.max(-.025,d*beatLength)*68)+'%'
 }
 $('#elapsed').style.width=t/1.28+'%'
 $('#sun').style.transform='scale('+(1+.018*Math.cos(t*2*Math.PI))+')'
 const recovery=hitTime*beatLength>slipAt?Math.max(0,1-(t-hitTime)*beatLength/.12):1
 draw(t,[hitDir,Math.max(0,Math.min(1,(1.1-t+hitTime)*1.8))],backup,
      {age:t*beatLength-slipAt,side:slipSide,recovery,downAge:now-downAt,zone})
 frame=requestAnimationFrame(tick)
}
function pause(){
 if(mode!=='playing')return
 mode='paused';audio.pause();cancelAnimationFrame(frame)
 modal('<h2>已暫停</h2>'+btn('resume','繼續跳舞',icon(Play,18,true)+'繼續跳舞','primary')+otherActions(),false)
}
function otherActions(){return '<div class="other">'+btn('start','重新挑戰',icon(RotateCcw,18)+'重新挑戰')+btn('exit','回選曲',icon(House,18)+'回選曲')+'</div>'}
function resume(){dialog.close();mode='playing';audio.play();tick()}
function leave(){
 mode='menu';audio.pause();audio.currentTime=0;dialog.close();game.hidden=true;$('main').hidden=false;render();scrollTo(0,scrollPos||0)
}
audio.onended=()=>{
 if(mode!=='playing')return
 mode='end';cancelAnimationFrame(frame)
 const judged=Math.max(1,notes.length-skipped)
 const accuracy=(excellent+.6*good)/judged
 const best=records[idx]||{score:0,combo:0}
 records[idx]={score:Math.max(score,best.score),combo:Math.max(maxCombo,best.combo)}
 localStorage.records=JSON.stringify(records)
 modal('<h2>'+songs[idx][0]+'</h2><div class="rank">'+(accuracy>=.95?'S':accuracy>=.85?'A':accuracy>=.7?'B':accuracy>=.5?'C':'D')+'</div><h2>'+score.toLocaleString()+' 分</h2><div class="stats">Excellent　'+excellent+'　 Good　'+good+'　 Miss　'+(judged-excellent-good)+'<br>最大連擊　'+maxCombo+'　 命中率　'+Math.round(100*(excellent+good)/judged)+'%<br>最高階段　'+(peakZone?'Zone '+peakZone:'—')+'　 摔倒　'+falls+' 次</div>'+otherActions(),false)
}
dialog.oncancel=e=>{if(mode!=='menu'){e.preventDefault();mode==='paused'?resume():leave()}}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
document.onkeydown=e=>{
 if(dialog.open||e.repeat)return
 if(mode==='playing'){
  if(e.key==='Escape'||e.code==='Space'){e.preventDefault();pause();return}
  let i=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight','KeyD','KeyF','KeyJ','KeyK'].indexOf(e.code)
  if(i>=0){e.preventDefault();hit(i%4)}
 }else if(mode==='menu'&&pool.length&&e.target.tagName!=='INPUT'){
  if(e.key==='ArrowLeft')shift(-1)
  if(e.key==='ArrowRight')shift(1)
 }
}
