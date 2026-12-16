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
audio.preload='auto'
let previewRequest=0,previewPending=false,previewMessage=''
let fav=JSON.parse(localStorage.hearts||'[]'),records=JSON.parse(localStorage.records||'{}'),idx=0,tab=0,filter='全部',pool=[],mode='menu',query=''
const genres=['全部','Sport','Rock','Crooner','Old Tokyo','New York','Taipei Dream']
function rankRows(song,difficulty,chart,stamp,playerScore,beat=128){
 const first=['Aoi','Mochi','Sora','Yuzu','Rin','Nagi','Haru','Mika','Lune','Kumo','Ren','Hoshi','Yuki','Kira','Mio','Suzu','Ruka','Neko','Akira','Noa'];
 const last=['Echo','Nova','Mint','Lumi','Sky','Bloom','Wave','Mori','Astra','Muse'];
 const day=Math.floor((stamp+8*3600000)/86400000);
 const reached=chart.filter(n=>(n.end??n.beat)<=beat).length;
 const cap=Array.from({length:reached},(_,i)=>1000+Math.min(i+1,40)*5).reduce((s,n)=>s+n,0);
 const random=(seed)=>{let n=seed|0;n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
 const pool=Array.from({length:200},(_,i)=>({id:'cpu'+i,name:first[i%20]+last[Math.floor(i/20)],seed:Math.imul(i+1,73856093)^Math.imul(song+1,19349663)^Math.imul(difficulty+1,83492791)}));
 const sorted=(date)=>pool.map(p=>{
  const base=.48+.46*random(p.seed);
  const drift=(random(p.seed^Math.imul(date,1597334677))-.5)*.17;
  const skill=Math.max(.32,Math.min(.99,base+drift));
  return {id:p.id,name:p.name,score:Math.round(cap*skill),simulated:true};
 }).sort((x,y)=>y.score-x.score||x.id.localeCompare(y.id));
 const players=sorted(day),previous=new Map(sorted(day-1).map((p,i)=>[p.id,i+1]));
 if(Number.isFinite(playerScore))players.push({id:'you',name:'你',score:Math.max(0,Math.round(playerScore)),simulated:false});
 let aiRank=0;
 return players.sort((x,y)=>y.score-x.score||(x.id==='you'?-1:y.id==='you'?1:x.id.localeCompare(y.id))).map((x,i)=>({...x,rank:i+1,delta:x.simulated?previous.get(x.id)-(++aiRank):null}));
}
let rankTimer=null,rankSession=0,lastRankBeat=-10
function stopRank(){if(rankTimer!==null){clearInterval(rankTimer);rankTimer=null}}
function openRanks(){
 if(mode!=='menu')return
 stopRank()
 const song=idx,d=difficulty,chart=makeChart(song,d)
 let previousDay=null
 const update=()=>{
  if(!dialog.open||!dialog.querySelector('#rankRows')){stopRank();return}
  const now=Date.now(),day=Math.floor((now+8*3600000)/86400000)
  if(day!==previousDay){
   previousDay=day
   const list=rankRows(song,d,chart,now,recordFor(song)?.score)
   dialog.querySelector('#rankRows').innerHTML=list.map(r=>{
    const trend=r.delta===null?'—':r.delta>0?'▲ '+r.delta:r.delta<0?'▼ '+(-r.delta):'—'
    return '<div class="rank-row '+(r.simulated?'':'is-you')+'"><b>'+String(r.rank).padStart(3,'0')+'</b><span class="rank-name">'+r.name+(r.simulated?'<small class="rank-ai">AI</small>':'<small class="rank-ai">本機紀錄</small>')+'</span><span class="rank-trend '+(r.delta>0?'up':r.delta<0?'down':'')+'">'+trend+'</span><strong>'+r.score.toLocaleString()+'</strong></div>'
   }).join('')
   const own=list.find(r=>r.id==='you')
   dialog.querySelector('#rankOwn').textContent=own?'我的最佳排名 #'+own.rank+' / '+list.length:'完成挑戰後，你的實際分數將列入排名'
   dialog.querySelector('#rankTime').textContent='台灣時間 '+new Date(now).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'})+' · 每日 00:00 更新'
  }
 }
 modal('<h2>挑戰榜</h2><p class="rank-sub">'+songs[song][0]+' · '+level[d]+' · 200 位 AI 對手</p><p id="rankOwn" class="rank-own"></p><div id="rankRows"></div><small id="rankTime"></small>')
 update();rankTimer=setInterval(update,3000)
}
const level=['','簡單','中等','困難']
let difficulty=2
let cinematic=localStorage.orchidonCamera!=='fixed'
let dynamicLights=localStorage.orchidonLights!=='off'
const perDifficulty=JSON.parse(localStorage.orchidonRecordsV1||'{}')
const recordKey=(id,d)=>id+':'+d+(d===3?':balanced3':'')
const recordFor=id=>perDifficulty[recordKey(id,difficulty)]
const hasRecord=id=>!!records[id]||[1,2,3].some(d=>perDifficulty[recordKey(id,d)]||perDifficulty[id+':'+d+':balanced']||perDifficulty[id+':'+d])
const totalRecordSongs=()=>songs.filter((_,i)=>hasRecord(i)).length
const windows=()=>difficulty===1?[.105,.19]:difficulty===2?[.083,.168]:[.080,.155]
const travelSeconds=()=>[0,1.65,1.45,1.40][difficulty]
function difficultyControls(){return '<div class="difficulty-picker" role="group" aria-label="歌曲難度"><span>難度</span>'+[1,2,3].map(d=>'<button data-a="difficulty'+d+'" aria-pressed="'+(difficulty===d)+'" class="difficulty d'+d+(difficulty===d?' selected':'')+'">'+level[d]+'</button>').join('')+'<small>'+['','單指・基礎節拍','雙指・長按與同押','雙指為主・最多三鍵'][difficulty]+'</small>'+btn('ranks','挑戰榜',icon(Trophy,17)+'挑戰榜','rank-open')+'</div>'}
const cover=(id,klass='')=>{const n=songs[id][4];const tint=id>=10?';filter:hue-rotate('+((id*37)%180-90)+'deg) saturate(.88)':'';return '<span class="art '+klass+'" style="'+(n===9?'background-image:url(red.png);background-size:cover':'background-position:'+[.5,50,99.5][n%3]+'% '+[.5,50,99.5][Math.floor(n/3)]+'%')+tint+'"></span>'}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const dur=i=>window.orchidAudio?.grids?.[i]?.[128]??128*60/songs[i][2]
const heart=id=>btn('heart'+id,fav.includes(id)?'取消收藏':'加入收藏',icon(Heart,21,fav.includes(id)),'heart '+(fav.includes(id)?'liked':''))
function badge(id){
 let n=difficulty
 return '<span class="badge"><i>'+[1,2,3].map(i=>'<b style="opacity:'+(n>=i?1:.35)+'"></b>').join('')+'</i>'+level[n]+'</span>'
}
function tools(){
 $('#tools').innerHTML=btn('help','玩法說明',icon(CircleHelp))+btn('volume','音效開關',icon(audio.muted?VolumeX:Volume2))+'<em></em>'+btn('profile','我的成績',window.orchidShop?.avatarHTML()||cover(6))
}
function render(){
 pool=songs.map((_,i)=>i).filter(i=>(filter==='全部'||songs[i][1]===filter)&&(tab===0||tab===1&&fav.includes(i)||tab===2&&hasRecord(i))&&songs[i].slice(0,2).join(' ').toLowerCase().includes(query.toLowerCase()))
 if(!pool.includes(idx)){stopPreview();idx=pool[0]??0}
 $('nav').innerHTML=['音樂庫','我的收藏','成績紀錄'].map((n,i)=>btn('tab'+i,n,icon([Music2,Heart,Trophy][i],19)+n,tab===i?'active':'')).join('')
 $('#tabs').innerHTML=genres.map((n,i)=>btn('genre'+i,n,n,n===filter?'selected':'')).join('')
 $('#search').innerHTML=icon(Search,19)+'<span></span>'+ (query?icon(X,16):'')
 $('#search span').textContent=query||'搜尋歌曲'
 $('#search').setAttribute('aria-label',query?'清除搜尋':'搜尋歌曲')
 $('#arrows').innerHTML=pool.length>1?btn('prev','上一首',icon(ChevronLeft,28))+btn('next','下一首',icon(ChevronRight,28)):''
 $('#lower').hidden=!pool.length
 const dotStart=Math.max(0,Math.min(pool.length-11,pool.indexOf(idx)-5));const shownDots=pool.length>11?pool.slice(dotStart,dotStart+11):pool
 $('#dots').innerHTML=shownDots.map(i=>btn('select'+i,songs[i][0],'',idx===i?'on':'')).join('')+(pool.length>11?'<small class="song-position">'+(pool.indexOf(idx)+1)+' / '+pool.length+'</small>':'')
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
 const cardKey=difficulty+':'+(!d)+':'+(!d&&fav.includes(id))
 if(el.dataset.cardKey!==cardKey){
  el.innerHTML=btn('select'+id,name,cover(id)+badge(id)+'<span class="glass"><strong>'+name+'</strong><small>'+genre+'<i></i>'+bpm+' BPM</small></span>','cover')+(!d?heart(id):'')
  el.dataset.cardKey=cardKey
 }
 })
 $('#deck').innerHTML=difficultyControls()+'<div id="player">'+btn('prev','上一首',icon(SkipBack,21,true))+btn('play','試聽或暫停','','play')+btn('next','下一首',icon(SkipForward,21,true))+'<div class="info">'+cover(idx)+'<div><b>'+songs[idx][0]+'</b><small>'+'CITYMUS · '+songs[idx][5]+'</small></div></div><div id="progress"><div id="wave">'+waves[idx].map((h,j)=>'<i style="height:'+Math.min(100,Math.max(7,(h-24)*2.4))+'%"></i>').join('')+'</div><input type="range" min="0" max="1000" value="0" aria-label="播放進度"></div><small id="time"></small></div><small id="preview-status" role="status" hidden></small>'+btn('start','開始跳舞','開始跳舞'+icon(ChevronsRight,27),'primary')
 $('#progress input').oninput=e=>{load();audio.currentTime=dur(idx)*e.target.value/1000;progress()}
 $('#list').innerHTML='<h2>'+icon(tab===2?Trophy:ListMusic,26)+['歌曲列表','我的收藏','成績紀錄'][tab]+'<small>'+pool.length+' 首</small></h2>'+pool.map((id,j)=>{
 const [name,g,bpm]=songs[id]
 return '<div class="row '+(id===idx?'chosen':'')+'">'+btn('row'+id,name,'<span class="num">'+(id===idx?icon(AudioLines,20):String(j+1).padStart(2,'0'))+'</span>'+cover(id)+'<strong>'+name+'</strong><span class="genre">'+g+'</span><span class="bpm">'+bpm+' BPM</span>'+badge(id)+'<span class="duration">'+(recordFor(id)?recordFor(id).score.toLocaleString()+' 分':tab===2?(difficulty===3&&(perDifficulty[id+':3:balanced']||perDifficulty[id+':3'])?'舊譜 '+(perDifficulty[id+':3:balanced']||perDifficulty[id+':3']).score.toLocaleString()+' 分':records[id]?'舊版紀錄':'此難度未完成'):clock(dur(id)))+'</span>')+heart(id)+'</div>'
 }).join('')
 if(mode==='menu')load()
 updatePlay();progress()
}
function load(){
 if(String(audio.dataset.id)!==String(idx)){
  audio.src=window.musicFiles?.[idx]||idx+'.mp3'+(window.orchidAudio?.version?'?v='+encodeURIComponent(window.orchidAudio.version):'')
  audio.dataset.id=String(idx)
 }
}
function stopPreview(){
 ++previewRequest;previewPending=false;previewMessage=''
 audio.pause()
 updatePlay()
}
function playPreview(){
 if(window.orchidWelcome?.ready===false||mode!=='menu')return
 load()
 const ticket=++previewRequest
 previewPending=true;previewMessage=''
 // Invoke play inside the original gesture, before rebuilding the song list.
 const fail=error=>{
  if(ticket!==previewRequest||mode!=='menu')return
  previewPending=false
  if(error?.name!=='AbortError')previewMessage='試聽無法播放，請再點一次歌曲。'
  updatePlay()
 }
 try{
  const playing=audio.play()
  if(playing?.then)playing.then(()=>{if(ticket===previewRequest&&mode==='menu'){previewPending=false;updatePlay()}},fail)
  else previewPending=false
 }catch(error){fail(error)}
 updatePlay()
}
function toggle(){
 if(mode!=='menu')return
 load()
 if(previewPending||(!audio.paused&&!audio.ended&&!previewMessage))stopPreview();else{if(audio.ended)audio.currentTime=0;playPreview()}
}
function updatePlay(){
 if(mode!=='menu')return
 const active=String(audio.dataset.id)===String(idx)&&(previewPending||(!audio.paused&&!audio.ended&&!previewMessage))
 const button=$('.play')
 if(button){
  button.innerHTML=icon(active?Pause:Play,24,true)
  button.setAttribute?.('aria-label',active?'暫停試聽':'播放試聽')
  button.setAttribute?.('aria-busy',String(previewPending))
 }
 const status=$('#preview-status')
 if(status){status.textContent=previewMessage;status.hidden=!previewMessage}
 for(const row of all('.row.chosen'))row.classList.toggle('preview-playing',active)
}
function progress(){
 if(!$('#wave')||mode!=='menu')return
 let t=audio.dataset.id==idx?audio.currentTime:0
 $('#progress input').value=1000*t/dur(idx)
 all('#wave i').forEach((el,j)=>el.style.background=j<125*t/dur(idx)?'var(--red)':'')
 $('#time').textContent=clock(t)+' / '+clock(dur(idx))
}
audio.onplay=audio.onpause=updatePlay
audio.ontimeupdate=progress
function select(i,play=true){
 if(mode!=='menu'||!songs[i])return
 if(i===idx){if(play&&(audio.paused||audio.ended||previewMessage)&&!previewPending){if(audio.ended)audio.currentTime=0;playPreview()}return}
 const run=play||previewPending||!audio.paused
 stopPreview();idx=i;load()
 if(run)playPreview()
 render()
}
function shift(d){if(pool.length)select(pool[(pool.indexOf(idx)+d+pool.length)%pool.length],true)}
function modal(content,close=true){
 stopRank();dialog.innerHTML=(close?btn('close','關閉',icon(X),'close'):'')+content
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
 if(a.startsWith('difficulty')){if(n>=1&&n<=3){difficulty=n;render()}return}
 if(a.startsWith('select')||a.startsWith('row'))return select(n,true)
 if(a.startsWith('tab')){tab=n;filter='全部';query='';render();return}
 if(a.startsWith('genre')){filter=genres[n];query='';render();return}
 if(a.startsWith('heart')){fav=fav.includes(n)?fav.filter(i=>i!==n):[...fav,n];localStorage.hearts=JSON.stringify(fav);render();return}
 const actions={
 prev:()=>shift(-1),next:()=>shift(1),play:toggle,home,
 volume:()=>{audio.muted=!audio.muted;tools()},
 help:()=>modal('<h2>玩法說明</h2><p>點選歌曲封面、列表或左右切歌即可直接試聽，播放鍵可暫停或繼續。選好後按「開始跳舞」，經過 3、2、1 倒數後播放歌曲。前奏期間可先看音符，尚未進入判定時不扣分。</p><p>箭頭落到下方圓圈時，點擊對應方向，帶領兩位伴舞完成舞步。電腦也能用方向鍵或 D F J K。</p><p>每首都有簡單、中等、困難三套譜面。金色長條要按住至尾端；同一高度的箭頭需同時按下。困難以雙指、長按及切分節奏為主，高潮最多三指同押；快速歌曲減少密集連打。</p><p>舞台鏡頭跟隨音樂段落切換。暫停時可關閉音樂運鏡或節拍燈效，音符與觸控區不受影響。</p><p>連續 7 次 Excellent 進入 Zone 1，累計 15 次升到 Zone 2。Good 或失誤會中斷連續 Excellent。</p><p>連續失誤 4 次會摔倒，3 秒後才能繼續。倒地期間不計漏拍。按右上角暫停或按 Esc 休息。</p><p>音樂取自 CITYMUS 曲庫，原作 SUPERARE，CC0 1.0。遊戲版採原曲連續 128 拍片段，依分析出的逐拍時間判定。</p>'+btn('close','知道了','知道了','primary')),
 profile:()=>modal((window.orchidShop?.avatarHTML()||cover(6))+'<h2>我的舞台</h2><p>完成歌曲　'+totalRecordSongs()+' / '+songs.length+'</p><p>最佳連擊　'+Math.max(0,...Object.values(records).concat(Object.values(perDifficulty)).map(r=>r.combo))+'</p><p>收藏歌曲　'+fav.length+'</p>'),
 camera:()=>{cinematic=!cinematic;localStorage.orchidonCamera=cinematic?'cinematic':'fixed';const control=dialog.querySelector('[data-a=camera]');if(control){control.textContent='音樂運鏡：'+(cinematic?'開啟':'關閉');control.setAttribute('aria-pressed',String(cinematic))}},
 lights:()=>{dynamicLights=!dynamicLights;localStorage.orchidonLights=dynamicLights?'on':'off';const control=dialog.querySelector('[data-a=lights]');if(control){control.textContent='節拍燈效：'+(dynamicLights?'開啟':'關閉');control.setAttribute('aria-pressed',String(dynamicLights))}},
 shareResult:shareResult,saveResult:saveResult,ranks:openRanks,close:()=>{stopRank();dialog.close()},start:()=>start(false,false,window.orchidStartTransition?.capture(e.target.closest('[data-a]'))),pause,resume,exit:leave
 }
 actions[a]?.()
})
tools();render()
function makeChart(id,difficulty){
 const motifs=['03122013','32010312','10230231','13203201','23012031','03120321','21303210','30123102','01321032','12031230'];
 const extra=['20313021','31202103','02311320','13020231','23131020','10232013','32101320','21030132','03210213','12303102','30120231','23013012','01232130','31023021','20132310','13203120','32102031','10323102','21301230','30213120'];
 const songMotif=motifs[id]||extra[id-10]||motifs[id%motifs.length];
 const out=[];
 for(let p=0;p<16;p++){
  const base=p*8, chorus=(p>=4&&p<8)||p>=12,pattern=songMotif;
  const seed=(id+p*3+Number(pattern[p%8]))%4;
  const perm=[0,1,2,3].map((_,i)=>(seed+(p%2?3-i:i))%4);
  const add=(offset,lane,length=0)=>{
   const beat=base+offset,dir=perm[lane];
   if(beat<4||beat+length>126)return;
   if(out.some(n=>n.dir===dir&&Math.max(n.beat,beat)<Math.min(n.beat+(n.length||.24),beat+(length||.24))-.0001))throw Error('overlap');
   out.push({beat,dir,length,end:beat+length});
  };
  const motif=j=>+pattern[(j+2*Math.floor(p/2))%8];
  if(difficulty===1){
   (chorus?[0,2,3,4,6]:[0,2,4,6]).forEach((v,j)=>add(v,motif(j)));
  }else if(difficulty===2){
   if(p%4===2){add(0,0,2);add(1,2);add(2.5,1);add(4,0);add(5,2);add(6,1);add(6,3)}
   else{(chorus?[0,1,2,3,4,5,6,7]:[0,1,2,4,5,6]).forEach((v,j)=>add(v,motif(j)));if(chorus)add(4,(motif(4)+2)%4)}
  }else{
   // Keep HARD challenging but readable, especially at faster tempos.
   const bpm=Number(songs[id]?.[2])||130,fast=bpm>=150;
   const k=(p+id)%4;
   if(k===0){
    add(0,0,2);add(1,2);add(2,1);add(3,3);
    add(4,0);add(4,2);add(5,1);add(6,3);add(7,0);
    if(!fast){add(5.5,2);add(6.5,1)}
   }else if(k===1){
    add(0,1);add(0,3);add(1,0);add(2,2,2);
    add(3,1);add(4,0);add(5,3);add(6,1);add(6,2);add(7,0);
    if(!fast)add(5.5,2);
   }else if(k===2){
    add(0,0);add(1,3);add(2,1,2);add(3,2);
    add(4,0);add(4,3);add(5,2);add(6,0);add(7,1);
    if(chorus&&!fast&&p<8){add(6,2);add(6,3)}
    if(!fast)add(5.5,3);
   }else{
    add(0,0);add(1,1);add(2,2);add(2,3);
    add(3,0);add(4,1,1.5);add(5,3);add(6,0);add(6,2);add(7,1);
    if(!fast)add(6.5,3);
   }
   // At most one triple chord per slow chart; all other rows use one or two keys.
  }
 }
 return out.sort((a,b)=>a.beat-b.beat||a.dir-b.dir);
}
function chart(id){return makeChart(id,difficulty)}
const arrows=[ArrowLeft,ArrowDown,ArrowUp,ArrowRight],labels=['左伸','下蹲','抬膝','右伸']
let notes,score,combo,maxCombo,excellent,good,hitTime,hitDir,frame,draw,beatLength,scrollPos
let activeBeatGrid=null
// Interpolate a measured beat grid, rather than accumulating a single BPM.
function beatTime(beat){
 const g=activeBeatGrid
 if(!g||!Number.isFinite(beat)||beat<0||beat>128)return beat*beatLength
 const i=Math.min(127,Math.floor(beat))
 return g[i]+(g[i+1]-g[i])*(beat-i)
}
function timeBeat(time){
 const g=activeBeatGrid
 if(!g)return time/beatLength
 if(time<=g[0])return (time-g[0])/(g[1]-g[0])
 if(time>=g[128])return 128+(time-g[128])/(g[128]-g[127])
 let lo=0,hi=128
 while(hi-lo>1){const mid=(lo+hi)>>1;if(g[mid]<=time)lo=mid;else hi=mid}
 return lo+(time-g[lo])/(g[hi]-g[lo])
}
let laneReference,elapsedReference,liveRankReference,feedbackAnimation
let countdownDeadline=0,countdownRemaining=3000,pausedFrom='playing',launchToken=0,preludeShown=false
let slipAt,slipSide,downAt,errors,chain,zone,peakZone,falls,skipped
const downSeconds=3
const pressed=new Map()
function held(i){return [...pressed.values()].includes(i)}
function resetInputs(){pressed.clear();for(const el of all('.lane'))el.classList.remove('pressed')}
function press(i,key){if(mode!=='playing'||inPrelude(audio.currentTime)||pressed.has(key)||game.classList.contains('down'))return;const already=held(i);pressed.set(key,i);all('.lane')[i]?.classList.add('pressed');if(!already)hit(i)}
function release(key,cancel=false){if(!pressed.has(key))return;const i=pressed.get(key);pressed.delete(key);if(held(i))return;all('.lane')[i]?.classList.remove('pressed');if(mode!=='playing')return;const note=notes.find(n=>n.active&&!n.done&&n.dir===i);if(!note)return;const now=audio.currentTime;if(!cancel&&now>=beatTime(note.end)-.075){finish(note,note.precise,now)}else{note.done=true;note.active=false;note.el.hidden=true;miss(i,now,'HOLD BREAK')}}
function finish(note,precise,time){if(note.done)return;note.done=true;note.active=false;note.el.hidden=true;errors=0;setChain(precise?chain+1:0);if(precise)excellent++;else good++;combo++;maxCombo=Math.max(combo,maxCombo);score+=(precise?1000:600)+Math.min(combo,40)*5;hitTime=timeBeat(time);hitDir=note.dir;feedback(precise?'EXCELLENT!':'GOOD!',precise?'var(--accent,var(--red))':'#318987')}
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
  // Stage lighting is driven by the audio clock, not a sudden full-screen flash.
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
 window.orchidWardrobe?.onFall?.()
 errors=0
 downAt=now
 slipAt=now
 slipSide=dir<2?-1:1
 hitTime=-10
 resetInputs();lockSteps(true)
 $('#countdown b').textContent=downSeconds
 $('#countdown').style.setProperty('--remaining','360deg')
 feedback('摔倒了！舞步暫停','#ba352c')
 for(const note of notes){
  if(!note.done && (note.active||beatTime(note.beat)<now+downSeconds)){
   note.done=true;note.active=false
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
 if(game.classList.contains('down')){lockSteps(false);feedback('站穩了，繼續！','var(--red)')}
 for(const note of notes){
  if(note.done)continue
  if(note.active){
   if(note.regrabUntil!==undefined){
    if(held(note.dir))delete note.regrabUntil
    else if(now<=note.regrabUntil)continue
    else{note.done=true;note.active=false;note.el.hidden=true;miss(note.dir,now,'HOLD BREAK');if(now<downAt+downSeconds)return false;continue}
   }
   if(now>=beatTime(note.end)){finish(note,note.precise,now)}
   continue
  }
  if(now-beatTime(note.beat)<=windows()[1])continue
  note.done=true;note.el.hidden=true;miss(note.dir,now)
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
function inPrelude(now){return !!notes?.length&&now<Math.max(0,beatTime(notes[0].beat)-windows()[1])}
function countdownNumber(remaining){return Math.max(1,Math.min(3,Math.ceil(remaining/1000)))}
function readyText(text,subtitle){
 const el=$('#ready-count')
 if(!el)return
 el.hidden=false
 const number=el.querySelector('strong'),label=el.querySelector('small')
 if(number.textContent!==text){number.textContent=text;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)number.animate?.([{transform:'scale(1.18)',opacity:.5},{transform:'scale(1)',opacity:1}],{duration:220,easing:'ease-out'})}
 label.textContent=subtitle
}
function countdownTick(){
 if(mode!=='countdown')return
 countdownRemaining=Math.max(0,countdownDeadline-performance.now())
 if(countdownRemaining<=0){beginSong();return}
 readyText(String(countdownNumber(countdownRemaining)),'GET READY')
 frame=requestAnimationFrame(countdownTick)
}
function beginCountdown(remaining=3000){
 mode='countdown';countdownRemaining=remaining;countdownDeadline=performance.now()+remaining
 $('#feedback').textContent='準備開始'
 countdownTick()
}
function beginSong(){
 const token=++launchToken
 mode='starting';countdownRemaining=0
 readyText('GO','前奏即將開始')
 const onReady=()=>{
  if(token!==launchToken||mode!=='starting')return
  mode='playing';preludeShown=false;$('#ready-count').hidden=true
  $('#feedback').textContent='前奏 · 準備跟上節拍'
  tick()
 }
 const onBlocked=()=>{
  if(token!==launchToken||mode!=='starting')return
  window.orchidSponsors?.clearPause();mode='paused';pausedFrom='starting';audio.pause()
  modal('<h2>準備完成</h2><p>瀏覽器需要一次觸控才能開始音樂。</p>'+btn('resume','開始音樂','開始音樂','primary')+otherActions(),false)
 }
 try{const playing=audio.play();if(playing?.then)playing.then(onReady,onBlocked);else onReady()}catch(error){onBlocked()}
}
let orchidExpressionPerfect=0,orchidRewardRun=null
function start(orchidApproved=false,animated=false,origin=null){
 if(window.orchidWelcome?.ready===false)return
 if(!animated&&window.orchidStartTransition?.busy())return
 if(!orchidApproved&&window.orchidSponsors?.beforeStart(()=>start(true,false,origin),()=>{if(mode==='menu'){dialog.close();home()}else leave()})){if(mode==='menu')stopPreview();return}
 if(!animated&&window.orchidStartTransition?.play(origin,()=>start(true,true,origin)))return
 orchidRewardRun=window.orchidProgress?.begin();orchidExpressionPerfect=0;window.orchidWardrobe?.resetExpression?.()
 clearScoreCard();++launchToken;stopRank();rankSession=Date.now();lastRankBeat=-10;countdownRemaining=3000;pausedFrom='playing';preludeShown=false
 if(mode==='menu')scrollPos=scrollY
 dialog.close();cancelAnimationFrame(frame)
 stopPreview();load();audio.currentTime=0
 const [name,genre,bpm]=songs[idx]
 resetInputs();mode='countdown';notes=chart(idx);score=combo=maxCombo=excellent=good=0;hitTime=-10;hitDir=0;beatLength=60/bpm;activeBeatGrid=window.orchidAudio?.grids?.[idx]||null
 slipAt=downAt=-10;slipSide=1;errors=zone=peakZone=falls=skipped=0;game.classList.remove("down")
 $('main').hidden=true;game.hidden=false
 game.innerHTML='<div id="hud">'+cover(idx)+'<div><strong>'+name+'</strong><small>'+bpm+' BPM · '+level[difficulty]+'</small></div><div class="score-stack"><div id="score">000000</div><small id="live-rank" aria-label="挑戰榜，含 AI 對手">挑戰榜 · AI</small></div>'+btn('pause','暫停',icon(Pause,20,true))+'</div><div id="elapsed"></div><div id="stage"><div id="sun"></div><div id="halo"></div><div id="beams"></div><div id="meter"><strong id="level"></strong><span id="streak"></span><i><b id="charge"></b></i></div><div id="skyline"></div><div id="floor"></div><div class="star">✦</div><div class="star right">✦</div><div id="combo"></div><div id="ready-count" role="status" aria-live="polite" hidden><strong>3</strong><small>GET READY</small></div></div><div id="feedback">箭頭到達圓圈時點擊・金色長條按住至尾端</div><div id="lanes">'+labels.map((n,i)=>'<div class="lane"><button aria-label="'+n+'">'+icon(arrows[i],36)+'<small>'+n+' <b>'+('DFJK'[i])+'</b></small></button></div>').join('')+'</div>'
 $('#lanes').insertAdjacentHTML('beforeend','<div id="countdown" hidden><b>3</b><small>秒後站起</small></div>')
 setChain(0)
 $('#skyline').innerHTML=Array.from({length:45},(_,j)=>'<i style="height:'+(10+Math.abs(Math.sin(j*232.1))*90)+'%"></i>').join('')
 const lanes=all('.lane')
 // Read lane geometry once per frame, rather than once for every hold.
 laneReference=lanes[0];elapsedReference=$('#elapsed');liveRankReference=$('#live-rank')
 lanes.forEach((lane,i)=>lane.onpointerdown=e=>{e.preventDefault();if(e.pointerType==='mouse'&&e.button!==0)return;try{lane.setPointerCapture(e.pointerId)}catch{}press(i,'p'+e.pointerId)})
 game.onpointerup=e=>release('p'+e.pointerId)
 game.onpointercancel=e=>release('p'+e.pointerId,true)
 game.onlostpointercapture=e=>release('p'+e.pointerId,true)
 for(const note of notes){
  let el=note.el=document.createElement('div')
  el.className='note'+(note.length?' hold-note':'');el.hidden=true
  el.innerHTML=(note.length?'<span class="hold-tail"></span><span class="hold-tag">HOLD</span>':'')+icon(arrows[note.dir],33)
  lanes[note.dir].append(el)
 }
 try{draw=stage($('#stage'),{song:idx,bpm,wave:waves[idx],originalAudio:!!activeBeatGrid,enabled:()=>cinematic,lights:()=>dynamicLights});draw(0,[0,0],[0,0])}catch(error){
  console.error(error);leave();modal('<h2>無法載入 3D 舞台</h2><p>請使用支援 WebGL 2 的瀏覽器，並開啟硬體加速。</p>');return
 }
 window.orchidSponsors?.recordStart()
 beginCountdown(3000)
}
function feedback(text,color){
 if(text==='UNPRECEDENTED!')window.orchidWardrobe?.onPerfect?.(++orchidExpressionPerfect)
 const el=$('#feedback');el.textContent=text;el.style.color=color
 feedbackAnimation?.cancel?.();feedbackAnimation=el.animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:160})
 $('#combo').innerHTML=combo>1?combo+'<small>COMBO</small>':''
 $('#score').textContent=String(score).padStart(6,'0')
}
function hit(i){
 if(mode!=='playing')return
 const time=audio.currentTime
 if(inPrelude(time))return
 if(!advance(time))return
 const ongoing=notes.find(n=>n.active&&!n.done&&n.dir===i)
 if(ongoing){delete ongoing.regrabUntil;return}
 const pad=all('.lane button')[i]
 pad._pulse?.cancel?.();pad._pulse=pad.animate([{scale:'.88'},{scale:'1'}],{duration:140})
 const candidate=notes.filter(n=>!n.done&&!n.active&&n.dir===i&&Math.abs(time-beatTime(n.beat))<=windows()[1]).sort((a,b)=>Math.abs(time-beatTime(a.beat))-Math.abs(time-beatTime(b.beat)))[0]
 if(!candidate){miss(i,time,'再對準節拍');return}
 const precise=Math.abs(time-beatTime(candidate.beat))<=windows()[0]
 if(candidate.length){candidate.active=true;candidate.precise=precise;errors=0;hitTime=timeBeat(time);hitDir=i;feedback('HOLD ↓','#ad7b23');return}
 finish(candidate,precise,time)
}
function tick(){
 if(mode!=='playing')return
 const now=audio.currentTime, laneHeight=laneReference?.clientHeight||0
 const travel=travelSeconds()
 advance(now)
 const t=timeBeat(now)
 if(!preludeShown&&!inPrelude(now)){preludeShown=true;const message=$('#feedback');if(message.textContent==='前奏 · 準備跟上節拍')message.textContent='跟上節拍！'}
 let backup=[0,0]
 for(const n of notes){
  const d=n.beat-t,seconds=beatTime(n.beat)-now
  if(d<=.08&&d> -1)backup=[n.dir,Math.min(1,(1+d)*1.7)]
  if(n.done||(!n.active&&seconds>travel)){if(!n.el.hidden)n.el.hidden=true;continue}
  if(n.el.hidden)n.el.hidden=false
  const pos=n.active?0:Math.max(-.025,seconds)
  // Translate on the compositor instead of changing layout on every note.
  n.el.style.transform='translate3d(-50%,-50%,0) translateY('+(-pos*laneHeight/travel).toFixed(2)+'px)'
  if(n.length){
   const full=beatTime(n.end)-beatTime(n.beat),remaining=Math.max(0,n.active?beatTime(n.end)-now:full)
   if(n.tailLaneHeight!==laneHeight){n.tailLaneHeight=laneHeight;n.el.style.setProperty('--hold-height',(full/travel*laneHeight)+'px')}
   n.el.style.setProperty('--hold-progress',String(Math.min(1,remaining/full)))
   if(n.wasHolding!==!!n.active){n.wasHolding=!!n.active;n.el.classList.toggle('holding',n.wasHolding)}
  }
 }
 if(elapsedReference)elapsedReference.style.transform='scaleX('+Math.max(0,Math.min(1,t/128))+')'
 if(liveRankReference&&t-lastRankBeat>=2){lastRankBeat=t;const place=rankRows(idx,difficulty,notes,rankSession,score,t).find(r=>r.id==='you');liveRankReference.textContent='挑戰榜 #'+place.rank+' · AI'}
 const recovery=beatTime(hitTime)>slipAt?Math.max(0,1-(now-beatTime(hitTime))/.12):1
 draw(t,[hitDir,Math.max(0,Math.min(1,(1.1-t+hitTime)*1.8))],backup,
      {age:now-slipAt,side:slipSide,recovery,downAge:now-downAt,zone})
 frame=requestAnimationFrame(tick)
}
function pause(){
 if(!['playing','countdown','starting'].includes(mode))return
 window.orchidSponsors?.markPaused()
 pausedFrom=mode;if(mode==='countdown')countdownRemaining=Math.max(0,countdownDeadline-performance.now());++launchToken
 mode='paused';audio.pause();cancelAnimationFrame(frame);resetInputs()
 modal('<h2>已暫停</h2>'+btn('resume','繼續跳舞',icon(Play,18,true)+'繼續跳舞','primary')+'<p>'+btn('camera','切換音樂運鏡','音樂運鏡：'+(cinematic?'開啟':'關閉'))+'</p><p>'+btn('lights','切換節拍燈效','節拍燈效：'+(dynamicLights?'開啟':'關閉'))+'</p>'+otherActions(),false)
 dialog.querySelector('[data-a=camera]')?.setAttribute('aria-pressed',String(cinematic))
 dialog.querySelector('[data-a=lights]')?.setAttribute('aria-pressed',String(dynamicLights))
}
function otherActions(){return '<div class="other">'+btn('start','重新挑戰',icon(RotateCcw,18)+'重新挑戰')+btn('exit','回到主畫面',icon(House,18)+'回到主畫面')+'</div>'}
function resume(orchidApproved=false){if(!orchidApproved&&window.orchidSponsors?.beforeResume(()=>resume(true),leave))return;window.orchidSponsors?.clearPause();dialog.close();if(pausedFrom==='countdown'){beginCountdown(countdownRemaining);return}if(pausedFrom==='starting'){beginSong();return}mode='playing';for(const n of notes)if(n.active&&!n.done)n.regrabUntil=audio.currentTime+.25;audio.play()?.catch?.(()=>pause());tick()}
function leave(){
 if(mode==='returning')return
 if(dialog.open&&window.orchidResultIntro?.returnHome(dialog,finishLeave)){mode='returning';audio.pause();cancelAnimationFrame(frame);resetInputs();return}
 finishLeave()
}
function finishLeave(){
 orchidRewardRun=null;window.orchidProgress?.refresh()
 window.orchidWardrobe?.resetExpression?.()
 window.orchidSponsors?.clearPause()
 clearScoreCard();++launchToken;cancelAnimationFrame(frame);stopRank();resetInputs();mode='menu';audio.pause();audio.currentTime=0;dialog.close();game.hidden=true;$('main').hidden=false;render();scrollTo(0,scrollPos||0)
}
let scoreCardURL=null,scoreCardFile=null,scoreCardVersion=0,scoreShareData=null
function clearScoreCard(){
 window.orchidResultIntro?.cancel()
 ++scoreCardVersion
 if(scoreCardURL)URL.revokeObjectURL(scoreCardURL)
 scoreCardURL=null;scoreCardFile=null;scoreShareData=null
}
function scoreCardMessage(message){const el=dialog.querySelector('#score-card-message');if(el)el.textContent=message}
function prepareScoreCard(result){
 clearScoreCard()
 const version=scoreCardVersion
 scoreShareData=result
 window.orchidSocial?.mount(dialog.querySelector('.score-card-share'),result,{getFile:()=>scoreCardFile,save:saveResult,message:scoreCardMessage})
 try{
  const canvas=window.orchidScoreCard.create(result)
  canvas.toBlob(blob=>{
   if(version!==scoreCardVersion||mode!=='end')return
   if(!blob){scoreCardMessage('無法產生成績圖片');return}
   scoreCardURL=URL.createObjectURL(blob)
   scoreCardFile=new File([blob],'ORCHID-'+result.song.replace(/[^a-zA-Z0-9_-]+/g,'-')+'-'+result.score+'.png',{type:'image/png'})
   const preview=dialog.querySelector('#score-card-preview')
   if(preview){preview.src=scoreCardURL;preview.hidden=false}
   dialog.querySelectorAll('[data-a=shareResult],[data-a=saveResult]').forEach(b=>b.disabled=false)
   scoreCardMessage('1080 × 1350 · PNG')
  },'image/png')
 }catch(error){scoreCardMessage('此瀏覽器無法產生成績圖片');console.error(error)}
}
function saveResult(){
 if(!scoreCardURL||!scoreCardFile)return
 const a=document.createElement('a');a.href=scoreCardURL;a.download=scoreCardFile.name;document.body.append(a);a.click();a.remove()
 scoreCardMessage('如未出現下載，長按上方成績圖即可儲存。')
}
async function shareResult(){
 if(scoreShareData&&window.orchidSocial)return window.orchidSocial.share(scoreShareData,scoreCardFile,saveResult,scoreCardMessage)
 if(!scoreCardFile)return
 try{
  if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[scoreCardFile]})){
   await navigator.share({files:[scoreCardFile],title:'ORトウオン · 分享成績'});return
  }
 }catch(error){if(error?.name==='AbortError')return}
 saveResult()
}
audio.onended=()=>{
 if(mode==='menu'){previewPending=false;updatePlay();progress();return}
 if(mode!=='playing')return
 advance(audio.currentTime);resetInputs();mode='end';cancelAnimationFrame(frame)
 const judged=Math.max(1,notes.length-skipped)
 const accuracy=(excellent+.6*good)/judged
 const key=recordKey(idx,difficulty),best=perDifficulty[key]||{score:0,combo:0}
 perDifficulty[key]={score:Math.max(score,best.score),combo:Math.max(maxCombo,best.combo)}
 localStorage.orchidonRecordsV1=JSON.stringify(perDifficulty)
 const placement=rankRows(idx,difficulty,notes,rankSession,score).find(r=>r.id==='you')
 const grade=accuracy>=.95?'S':accuracy>=.85?'A':accuracy>=.7?'B':accuracy>=.5?'C':'D'
 const result={song:songs[idx][0],genre:songs[idx][1],bpm:songs[idx][2],difficulty:['','EASY','NORMAL','HARD'][difficulty],score,grade,placement:placement.rank,total:201,combo:maxCombo,excellent,good,miss:Math.max(0,judged-excellent-good),hitRate:Math.round(100*(excellent+good)/judged),zone:peakZone,falls,date:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}).replace(/-/g,'.')}
 const reward=window.orchidProgress?.complete(orchidRewardRun,result);orchidRewardRun=null
 modal('<h2>'+songs[idx][0]+' · '+level[difficulty]+'</h2><div class="rank">'+grade+'</div><h2>'+score.toLocaleString()+' 分</h2><div class="stats">Excellent　'+excellent+'　 Good　'+good+'　 Miss　'+(judged-excellent-good)+'<br>最大連擊　'+maxCombo+'　 命中率　'+Math.round(100*(excellent+good)/judged)+'%<br>最高階段　'+(peakZone?'Zone '+peakZone:'—')+'　 摔倒　'+falls+' 次</div><p class="result-placement">挑戰榜　第 '+placement.rank+' 名 / 201 · AI</p>'+(window.orchidProgress?.resultHTML(reward)||'')+'<section class="score-card-share"><img id="score-card-preview" alt="本次遊戲成績分享卡" hidden><div class="share-actions"><button data-a="shareResult" class="primary" disabled>分享成績</button><button data-a="saveResult" class="save-score" disabled>儲存圖片</button></div><small id="score-card-message" role="status">正在產生成績卡…</small></section>'+otherActions(),false)
 prepareScoreCard(result)
 window.orchidResultIntro?.reveal(dialog)
}
dialog.oncancel=e=>{if(mode!=='menu'){e.preventDefault();mode==='paused'?resume():leave()}}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
document.onkeydown=e=>{
 if(window.orchidWelcome?.ready===false||dialog.open||e.repeat)return
 if(['playing','countdown','starting'].includes(mode)){
  if(e.key==='Escape'||e.code==='Space'){e.preventDefault();pause();return}
  let i=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight','KeyD','KeyF','KeyJ','KeyK'].indexOf(e.code)
  if(i>=0){e.preventDefault();press(i%4,'k'+e.code)}
 }else if(mode==='menu'&&pool.length&&e.target.tagName!=='INPUT'){
  if(e.key==='ArrowLeft')shift(-1)
  if(e.key==='ArrowRight')shift(1)
 }
}

document.addEventListener('keyup',e=>release('k'+e.code))
window.addEventListener('blur',()=>{if(['playing','countdown','starting'].includes(mode))pause()})

dialog.addEventListener?.('close',stopRank)
