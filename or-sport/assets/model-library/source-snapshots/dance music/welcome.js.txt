/* One-time playful welcome: only a completion bit is stored. */
(function(){
'use strict';
const KEY='orchidWelcomeDoneV1',regions=[
['tw','中華民國 台灣','歡迎來到 ORトウオン！祝你每一拍都精彩，玩得開心！'],
['hk','香港','歡迎你！祝你玩得開心，場場都攞高分！'],
['my','馬來西亞','Selamat datang! Semoga seronok bermain dan terus berirama!'],
['sg','新加坡','Welcome! Have fun and enjoy every beat!'],
['jp','日本','ようこそ！リズムに乗って、素敵な時間を楽しんでね！'],
['kr','韓國','환영합니다! 신나는 리듬과 함께 즐거운 시간 보내세요!'],
['other','其他國家及地區','Welcome! May every beat bring you joy!']];
function ageAt(value,now=new Date()){
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value||'');if(!m)return null;
 const y=+m[1],mo=+m[2],d=+m[3];if(y<1||mo<1||mo>12||d<1||d>31)return null;
 const dt=new Date(0);dt.setFullYear(y,mo-1,d);dt.setHours(0,0,0,0);
 if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
 let n=now.getFullYear()-y;if(now.getMonth()+1<mo||(now.getMonth()+1===mo&&now.getDate()<d))n--;
 return n>=0?n:null;
}
let storage,ready=false;try{storage=window.localStorage;ready=storage?.getItem(KEY)==='1'}catch{}
const nameSegmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-Hant',{granularity:'grapheme'}):null;
function validateName(value){
 const name=String(value??'').normalize('NFC').trim();
 const parts=nameSegmenter?Array.from(nameSegmenter.segment(name),p=>p.segment):Array.from(name);
 // Latin phonetic letters (including accented pinyin), Bopomofo and their tone marks are exempt.
 const phonetic=/^(?:\p{Script=Latin}|\p{Script=Bopomofo})\p{Mark}*$/u;
 const tone=/^[\u02d9\u02ca\u02c7\u02cb\u02c9]$/u;
 const count=parts.filter(p=>!phonetic.test(p)&&!tone.test(p)&&!/^\s+$/u.test(p)).length;
 return {name,count,valid:!!name&&count<=7,reason:!name?'empty':count>7?'long':''};
}
// Player details are held only in this page's memory, never in storage.
let player={nickname:'',region:''};
function setProfile(name,code){
 if(!ready)return false;
 const checked=validateName(name),valid=regions.some(r=>r[0]===code);
 if(!checked.valid||!valid)return false;
 if(player.nickname&&checked.name!==player.nickname)return false;
 player={nickname:checked.name,region:code};return true;
}
function rename(name){if(!ready)return false;const checked=validateName(name);if(!checked.valid||checked.name===player.nickname)return false;const card=window.orchidProgress?.consumeRenameCard();if(!card?.ok)return false;player={...player,nickname:checked.name};return true}
window.orchidWelcome={get ready(){return ready},ageAt,validateName,setProfile,rename,get profile(){return {...player,regionLabel:regions.find(r=>r[0]===player.region)?.[1]||'',ageVerified:ready}},get regions(){return regions.map(r=>({value:r[0],label:r[1]}))}};
const main=document.querySelector('main'),gate=document.getElementById('orchid-welcome');
if(!main||!gate||ready)return;
main.inert=true;
let page=0,eligible=false,region='',nickname='',privacy=false,cookies=false;
const panel=gate.querySelector('.welcome-content'),steps=gate.querySelector('.welcome-steps'),error=gate.querySelector('.welcome-error');
const shell=gate.querySelector('.welcome-shell'),orb=gate.querySelector('.welcome-orb');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function cubicPoint(p0,p1,p2,p3,t){
 const u=1-t;
 return [u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]];
}
orb.innerHTML='<div class="welcome-face"><i></i><i></i></div>';
const face=orb.querySelector('.welcome-face');
let launching=false,gazeTimer,frame=null,lastFrame=null,reaction=null,resting=false;
let baseX=0,baseY=0,targetX=0,targetY=0,shownX=0,shownY=0;
// Exact exponential easing, normalized at both endpoints.
function expo(t){
 if(t<=0)return 0;if(t>=1)return 1;
 return t<.5?Math.pow(2,20*t-10)/2:(2-Math.pow(2,-20*t+10))/2;
}
function paint(x,y){
 shownX=x;shownY=y;
 face.style.setProperty('--eye-x',x.toFixed(3)+'px');
 face.style.setProperty('--eye-y',y.toFixed(3)+'px');
}
function animateEyes(){
 if(frame===null){lastFrame=performance.now();frame=requestAnimationFrame(tickEyes)}
}
function tickEyes(now){
 frame=null;
 if(gate.hidden){reaction=null;return}
 const dt=Math.max(0,now-lastFrame);lastFrame=now;
 // Exponential convergence: frame-rate independent, quicker tracking and gentler idle return.
 const alpha=1-Math.exp(-dt/(resting?416:145));
 baseX+=(targetX-baseX)*alpha;baseY+=(targetY-baseY)*alpha;
 if(Math.hypot(targetX-baseX,targetY-baseY)<.08){baseX=targetX;baseY=targetY}
 let x=baseX,y=baseY;
 if(reaction){
  const points=reaction.points,p=Math.max(0,Math.min(1,(now-reaction.start)/reaction.duration));
  if(p>=1){reaction=null}
  else{
   const pos=p*(points.length-1),i=Math.floor(pos),t=expo(pos-i);
   const from=points[i],to=points[i+1]||[baseX,baseY];
   const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy)||1;
   const bend=Math.min(2.2,length*.12)*(i%2===0?1:-1);
   const nx=-dy/length*bend,ny=dx/length*bend;
   [x,y]=cubicPoint(from,[from[0]+dx/3+nx,from[1]+dy/3+ny],[from[0]+dx*2/3+nx,from[1]+dy*2/3+ny],to,t);
  }
 }
 paint(x,y);
 if(reaction||baseX!==targetX||baseY!==targetY)frame=requestAnimationFrame(tickEyes);
}
function mood(kind='happy'){
 if(reduce||gate.hidden)return;
 // The orb never moves or scales: both eyes travel together inside it.
 const start=[shownX,shownY];
 reaction={start:performance.now(),duration:2040,points:kind==='sad'
  ?[start,[-12,0],[12,0],[-10,0],[8,0],null]
  :[start,[0,5],[0,-3],[0,4],[0,-2],null]};
 animateEyes();
}
function holdGaze(){
 clearTimeout(gazeTimer);
 gazeTimer=setTimeout(()=>{
  if(gate.hidden)return;
  resting=true;targetX=0;targetY=0;
  if(reduce){baseX=baseY=0;paint(0,0)}else animateEyes();
 },3000);
}
function gaze(x,y){
 resting=false;
 const r=orb.getBoundingClientRect(),dx=x-r.left-r.width/2,dy=y-r.top-r.height/2,d=Math.max(48,Math.hypot(dx,dy));
 targetX=Math.max(-10,Math.min(10,dx/d*10));targetY=Math.max(-8,Math.min(8,dy/d*8));
 if(reduce){baseX=targetX;baseY=targetY;paint(baseX,baseY)}else animateEyes();
 holdGaze();
}
gate.addEventListener('pointermove',e=>gaze(e.clientX,e.clientY),{passive:true});
gate.addEventListener('pointerdown',e=>gaze(e.clientX,e.clientY),{passive:true});
gate.addEventListener('pointerup',holdGaze,{passive:true});
gate.addEventListener('pointercancel',holdGaze,{passive:true});
gate.addEventListener('input',holdGaze);
gate.addEventListener('change',holdGaze);
gate.addEventListener('keydown',holdGaze);
gate.addEventListener('change',e=>{const el=e.target;if(el.id==='welcome-birth'){const age=ageAt(el.value);if(age!==null)mood(age>=7?'happy':'sad')}else if(el.id==='welcome-region'&&el.value||el.type==='checkbox'&&el.checked)mood()});
const say=s=>{error.textContent=s||'';if(s)mood('sad')},q=s=>panel.querySelector(s);
function completeWelcome(){
 if(ready)return;
 clearTimeout(gazeTimer);
 if(frame!==null){cancelAnimationFrame(frame);frame=null}
 reaction=null;
 try{storage?.setItem(KEY,'1')}catch{}
 player={nickname,region};ready=true;region=nickname='';eligible=privacy=cookies=false;
 gate.hidden=true;gate.classList.remove('welcome-departing');
 gate.querySelectorAll('.welcome-exit-ball,.welcome-exit-backdrop').forEach(el=>el.remove());
 panel.replaceChildren();main.inert=false;
 document.documentElement.classList.remove('orchid-welcome-lock');
 main.querySelector('#brand')?.focus({preventScroll:true});
}
function departWelcome(){
 if(reduce||!Element.prototype.animate){completeWelcome();return}
 const r=shell.getBoundingClientRect(),g=gate.getBoundingClientRect(),o=orb.getBoundingClientRect();
 const x=r.left-g.left+r.width/2,y=r.top-g.top+r.height/2,size=o.width||108;
 const eyesRect=face.getBoundingClientRect();
 const eyeX=eyesRect.left+eyesRect.width/2-(r.left+r.width/2);
 const eyeY=eyesRect.top+eyesRect.height/2-(r.top+r.height/2);
 const ball=document.createElement('div'),backdrop=document.createElement('div');
 ball.className='welcome-exit-ball';ball.setAttribute('aria-hidden','true');
 ball.innerHTML='<div class="welcome-exit-eyes"><i></i><i></i></div>';
 backdrop.className='welcome-exit-backdrop';backdrop.setAttribute('aria-hidden','true');
 ball.style.left=x+'px';ball.style.top=y+'px';ball.style.width=r.width+'px';ball.style.height=r.height+'px';
 const eyes=ball.firstElementChild;
 gate.append(backdrop,ball);
 gate.classList.add('welcome-departing');
 const center='translate(-50%,-50%)';
 let watchdog=setTimeout(completeWelcome,3050);
 try{
  const morph=ball.animate([
   {width:r.width+'px',height:r.height+'px',borderRadius:'30px',backgroundColor:'rgba(255,255,255,.73)'},
   {width:size+'px',height:size+'px',borderRadius:'50%',backgroundColor:'#fff'}
  ],{duration:1020,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
  eyes.animate([
   {transform:center+' translate('+eyeX+'px,'+eyeY+'px)'},
   {transform:center}
  ],{duration:1020,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
  backdrop.animate([{opacity:1},{opacity:0}],{duration:1105,easing:'ease-out',fill:'forwards'});
  morph.finished.then(()=>{
   if(ready)return;
   // Sample a continuous spatial cubic curve rather than connecting straight segments.
   const arc=Math.min(68,Math.max(24,g.width*.10)),top=-(y+size+100);
   const frames=Array.from({length:121},(_,i)=>{
    const t=i/120;
    const p=cubicPoint([0,0],[arc*.38,Math.min(85,y*.20+36)],[-arc*.10,top*.46],[-arc,top],t);
    return {transform:center+' translate('+p[0].toFixed(3)+'px,'+p[1].toFixed(3)+'px)',offset:t};
   });
   const fly=ball.animate(frames,{duration:1190,easing:'cubic-bezier(.42,0,.38,1)',fill:'forwards'});
   return fly.finished;
  }).then(()=>{clearTimeout(watchdog);completeWelcome()},()=>{clearTimeout(watchdog);completeWelcome()});
 }catch{clearTimeout(watchdog);completeWelcome()}
}
function finishWelcome(){
 if(launching)return;launching=true;mood();
 const button=q('.welcome-primary');if(button)button.disabled=true;
 shell.classList.add('welcome-launching');steps.hidden=true;panel.replaceChildren();
 const copy=document.createElement('div');copy.className='welcome-launch-copy';copy.setAttribute('role','status');
 const h=document.createElement('h1');h.className='welcome-launch-word';h.textContent=nickname||'玩家';
 const sub=document.createElement('p');sub.className='welcome-launch-sub';sub.textContent='啟動';
 copy.append(h,sub);panel.append(copy);say('');
 setTimeout(departWelcome,1000);
}
function render(){
 steps.innerHTML=[0,1,2].map(i=>'<i class="'+(i===page?'active':i<page?'done':'')+'"></i>').join('')+'<span>'+(page+1)+' / 3</span>';say('');
 if(page===0){
  panel.innerHTML='<h1>你好呀！</h1><p>先認識一下今天的舞伴。生日只用於年齡驗證，暱稱與地區只在本次遊玩期間使用。<br><a class="welcome-policy-link" href="privacy.html" target="_blank" rel="noopener noreferrer">查看完整隱私權與 Cookie 政策 ↗</a></p><label for="welcome-birth">出生日期</label><input id="welcome-birth" type="date" autocomplete="off"><label for="welcome-region">國家／地區</label><select id="welcome-region"><option value="">請選擇</option>'+regions.map(r=>'<option value="'+r[0]+'">'+r[1]+'</option>').join('')+'</select><small>未滿 7 歲不得遊玩。</small><button type="button" class="welcome-primary">下一步</button>';
  const birth=q('#welcome-birth'),select=q('#welcome-region'),now=new Date();
  birth.max=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');select.value=region;
  q('button').onclick=()=>{const age=ageAt(birth.value);if(age===null){say('請填寫有效的出生日期。');return}if(age<7){eligible=false;say('未滿 7 歲目前不能遊玩，期待你長大後再來！');return}if(!regions.some(r=>r[0]===select.value)){say('請選擇國家／地區。');return}eligible=true;region=select.value;birth.value='';page=1;render();mood()};
 }else if(page===1){
  panel.innerHTML='<h1>在開始之前</h1><p>請閱讀以下隱私權與 Cookie 政策。</p><div class="welcome-policy"><h2>隱私權政策</h2><p>ORCHID 遊戲聯盟提供本遊戲。生日僅在裝置上驗證年齡，驗證成功後清除；暱稱與地區只在本次頁面記憶體使用，不上傳。遊戲使用 ORCH-ID 登入；登入憑證與玩家身分保存在本機，原有成績仍在本機，沒有雲端成績同步。</p><h2>本機儲存與贊助</h2><p>瀏覽器會保留入場完成標記、遊戲成績、收藏、運鏡、燈光偏好及贊助流程紀錄，直到清除。顯示贊助提示時，可選擇開啟購物分潤連結後繼續遊戲，或拒絕並返回主畫面；不必購物。</p><h2>外部服務與資料權利</h2><p>GitHub Pages 可能處理連線資訊；自願使用外部購物與社群分享時，適用各平台政策。可在個人資訊修改當次資料、在完整政策頁清除本機紀錄。未滿七歲不得遊玩；未成年人應由家長或法定代理人協助閱讀，必要時取得同意。</p><p><a class="welcome-policy-link" href="privacy.html" target="_blank" rel="noopener noreferrer">完整隱私權政策 ↗</a>　<a class="welcome-policy-link" href="privacy.html#cookies" target="_blank" rel="noopener noreferrer">Cookie 政策 ↗</a></p></div><label class="welcome-check"><input id="welcome-privacy" type="checkbox">我已閱讀並同意隱私權政策</label><label class="welcome-check"><input id="welcome-cookies" type="checkbox">我已閱讀並同意 Cookie 與本機儲存政策</label><div class="welcome-actions"><button type="button" class="welcome-back">上一步</button><button type="button" class="welcome-primary">下一步</button></div>';
  const p=q('#welcome-privacy'),c=q('#welcome-cookies');p.checked=privacy;c.checked=cookies;
  function capture(){privacy=p.checked;cookies=c.checked}
  q('.welcome-back').onclick=()=>{capture();eligible=false;page=0;render()};
  q('.welcome-primary').onclick=()=>{capture();if(!privacy||!cookies){say('請先閱讀並同意兩項政策。');return}page=2;render();mood()};
 }else{
  panel.innerHTML='<h1>歡迎加入舞台</h1><div class="welcome-blessing"></div><label for="welcome-name">請取一個暱稱</label><input id="welcome-name" type="text" autocomplete="off" placeholder="今天想叫什麼名字？"><small class="welcome-name-hint">最多 7 字</small><p id="welcome-greeting" aria-live="polite"></p><small>暱稱只在本次遊玩期間顯示，不會被保存。</small><div class="welcome-actions"><button type="button" class="welcome-back">上一步</button><button type="button" class="welcome-primary">啟動！</button></div>';
  q('.welcome-blessing').textContent=regions.find(r=>r[0]===region)?.[2]||regions[6][2];
  const input=q('#welcome-name');input.value=nickname;
  let composing=false;
  function greet(){
   if(composing)return;
   nickname=input.value;
   q('#welcome-greeting').textContent=nickname?'Hi, '+nickname+'！準備好跟上節拍了嗎？':'為你的舞台取一個名字吧。';
  }
  input.addEventListener('compositionstart',()=>{composing=true});
  input.addEventListener('compositionend',()=>{composing=false;greet()});
  input.addEventListener('input',e=>{if(!e.isComposing&&!composing)greet()});
  input.addEventListener('change',()=>{if(!composing){greet();if(nickname)mood()}});greet();
  q('.welcome-back').onclick=()=>{page=1;render()};
  q('.welcome-primary').onclick=()=>{if(composing)return;const checked=validateName(input.value);if(!checked.valid){say(checked.reason==='long'?'暱稱最多 7 字，請重新輸入。':'請先輸入暱稱。');return}if(!eligible||!privacy||!cookies){page=0;render();return}nickname=checked.name;
   finishWelcome();
  };
 }
 const heading=q('h1');heading.setAttribute('tabindex','-1');if(!gate.classList.contains('welcome-arriving'))heading.focus({preventScroll:true});
}
function open(){
 if(ready)return;
 document.documentElement.classList.add('orchid-welcome-lock');
 gate.classList.add('welcome-arriving');gate.hidden=false;render();
 if(reduce||!Element.prototype.animate){gate.classList.remove('welcome-arriving');q('h1')?.focus({preventScroll:true});return}
 const r=shell.getBoundingClientRect(),g=gate.getBoundingClientRect(),ball=document.createElement('div');
 ball.className='welcome-drop-ball';ball.setAttribute('aria-hidden','true');ball.innerHTML='<div class="welcome-drop-eyes"><i></i><i></i></div>';gate.append(ball);
 const x=r.left-g.left+r.width/2,y=r.top-g.top+r.height/2;
 ball.style.left=x+'px';ball.style.top=y+'px';
 const size=108,from=-y-size;
 const animation=ball.animate([
  {transform:'translate(-50%,-50%) translateY('+from+'px)',width:size+'px',height:size+'px',borderRadius:'50%',offset:0,easing:'cubic-bezier(.55,.02,.9,.55)'},
  {transform:'translate(-50%,-50%) scale(1.13,.84)',width:size+'px',height:size+'px',borderRadius:'50%',offset:.40,easing:'ease-out'},
  {transform:'translate(-50%,-50%) translateY(-25px) scale(.97,1.04)',width:size+'px',height:size+'px',borderRadius:'50%',offset:.53,easing:'ease-in'},
  {transform:'translate(-50%,-50%)',width:size+'px',height:size+'px',borderRadius:'50%',offset:.68,easing:'cubic-bezier(.2,.75,.25,1)'},
  {transform:'translate(-50%,-50%)',width:r.width+'px',height:r.height+'px',borderRadius:'30px',offset:1}
 ],{duration:1350,fill:'both'});
 let settled=false;function reveal(){if(settled)return;settled=true;gate.classList.remove('welcome-arriving');ball.remove();q('h1')?.focus({preventScroll:true})}
 animation.finished.then(reveal,reveal);setTimeout(reveal,1550);
}
function afterIntro(){Promise.resolve(window.orchidAuthReady).then(()=>setTimeout(open,3000))}
const active=window.orchidIntro?.active;if(active&&typeof active.then==='function')active.then(afterIntro,afterIntro);else afterIntro();
gate.addEventListener('keydown',e=>{if(e.key==='Escape')e.preventDefault();if(e.key==='Tab'){const items=[...gate.querySelectorAll('button,input,select')];if(!items.length){e.preventDefault();return}if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items[items.length-1].focus()}else if(!e.shiftKey&&document.activeElement===items[items.length-1]){e.preventDefault();items[0].focus()}}});
})();
