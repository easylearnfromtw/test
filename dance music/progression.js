(()=>{
'use strict';
const KEY='orchidonProgressV1',cap=Number.MAX_SAFE_INTEGER;
const n=(x,m=cap)=>Math.max(0,Math.min(m,Math.floor(Number(x)||0)));
const add=(a,b)=>Math.min(cap,a+b);
const date=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});
const daily=()=>({date:date(),plays:0,perfect:0,hit:0,claimed:[],adViews:0});
const checkin=()=>({last:'',streak:0});
const trial=()=>({plays:0,hit:0,combo:0});
const betaFree=true,renamePrice=100;
const regularPrices=Object.freeze({bunny:100,bear:150,cat:180,penguin:220,panda:280,space:360,banana:400,xuweini:450,dailuwei:480,ace:500,lebronbron:500,duduman:500});
const prices=Object.freeze(Object.fromEntries(Object.entries(regularPrices).map(([id,price])=>[id,betaFree?0:price])));
const fresh=()=>({coins:0,xp:0,level:1,plays:0,daily:daily(),checkin:checkin(),trial:trial(),runs:[],owned:[],renameCards:0});
let s=fresh(),stored=true;
function load(){try{let v=localStorage.getItem(KEY);if(v!==null){const a=JSON.parse(v),b=fresh();for(const k of ['coins','xp','plays'])b[k]=n(a[k]);b.level=Math.max(1,n(a.level,100));b.renameCards=n(a.renameCards);if(a.daily?.date===b.daily.date){for(const k of ['plays','perfect','hit'])b.daily[k]=n(a.daily[k],k==='hit'?100:cap);b.daily.claimed=Array.isArray(a.daily.claimed)?a.daily.claimed.slice(0,4):[];b.daily.adViews=n(a.daily.adViews,2)}if(typeof a.checkin?.last==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(a.checkin.last)){b.checkin.last=a.checkin.last;b.checkin.streak=n(a.checkin.streak,cap)}for(const k of ['plays','hit','combo'])b.trial[k]=n(a.trial?.[k],k==='hit'?100:cap);b.runs=Array.isArray(a.runs)?a.runs.slice(-128):[];b.owned=Array.isArray(a.owned)?[...new Set(a.owned.filter(id=>Object.prototype.hasOwnProperty.call(prices,id)))]:[];s=b}else if(stored)s=fresh();stored=true}catch{stored=false}if(s.daily.date!==date())s.daily=daily();return s}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));stored=true}catch{stored=false}}
const req=l=>100+50*(l-1);
const target=l=>({plays:Math.min(6,1+Math.floor((l-1)/3)),hit:Math.min(90,65+5*Math.floor((l-1)/2)),combo:Math.min(50,8+3*(l-1))});
const tasks=[['one','今日首舞','完成 1 首歌曲','plays',1,20,15],['three','舞台常客','完成 3 首歌曲','plays',3,45,30],['perfect','節奏高手','累積 30 次 UNPRECEDENTED','perfect',30,40,25],['accuracy','精準舞步','單曲命中率達 85%','hit',85,35,25]];
const toastQueue=[];let toastBusy=false,toastTimer=null;
function notify(title,detail,kind='coin'){
 if(!document.body||typeof document.createElement!=='function')return;
 toastQueue.push({title,detail,kind});if(!toastBusy){toastBusy=true;setTimeout(showNextToast,120)}
}
function showNextToast(){
 if(!toastQueue.length){toastBusy=false;return}
 const dialogs=Array.from(document.querySelectorAll('dialog[open]'));
 const dialog=dialogs.at(-1);
 if(dialog?.getAttribute('aria-busy')==='true'||document.hidden){toastTimer=setTimeout(showNextToast,180);return}
 const item=toastQueue.shift(),el=document.createElement('div');
 el.className='hi-toast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
 el.innerHTML='<span class="hi-toast-symbol" aria-hidden="true">'+(item.kind==='coin'?'H':'✓')+'</span><span class="hi-toast-copy"><strong></strong><small></small></span>';
 el.querySelector('strong').textContent=item.title;el.querySelector('small').textContent=item.detail;
 let pop=false;
 if(typeof el.showPopover==='function'){
  el.setAttribute('popover','manual');document.body.append(el);
  try{el.showPopover();pop=true}catch{el.removeAttribute('popover')}
 }
 if(!pop)(dialog||document.body).append(el);
 const done=()=>{if(pop)try{el.hidePopover()}catch{}el.remove();setTimeout(showNextToast,150)};
 setTimeout(()=>{el.classList.add('hi-toast-out');setTimeout(done,220)},2600);
}
function completedTasks(){return tasks.filter(t=>s.daily[t[3]]>=t[4]).map(t=>t[0])}
function announceMilestones(before,wasReady){
 const names=tasks.filter(t=>!before.includes(t[0])&&s.daily[t[3]]>=t[4]).map(t=>t[1]);
 if(names.length)notify(names.length===1?'每日任務完成':'完成 '+names.length+' 項每日任務',names.join('、')+' · 可領取獎勵','task');
 if(!wasReady&&ready())notify('升等任務完成','可以升至 Lv. '+(s.level+1),'task');
}
function begin(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function complete(id,r){
 load();if(!id||s.runs.includes(id))return {coins:0,xp:0,eligible:false};
 const hit=n(r?.hitRate,100),perfect=n(r?.unprecedented),combo=n(r?.combo),d=r?.difficulty==='HARD'?3:r?.difficulty==='NORMAL'?2:1;
 if(hit<20||!n(r?.score))return {coins:0,xp:0,eligible:false};
 const before=completedTasks(),wasReady=ready();
 const coins=12+d*4+Math.floor(hit/10)+Math.min(20,Math.floor(perfect/3)),xp=20+d*5+Math.floor(hit/5)+Math.min(25,Math.floor(perfect/2));
 s.coins=add(s.coins,coins);s.xp=add(s.xp,xp);s.plays=add(s.plays,1);s.daily.plays++;s.daily.perfect=add(s.daily.perfect,perfect);s.daily.hit=Math.max(s.daily.hit,hit);s.trial.plays++;s.trial.hit=Math.max(s.trial.hit,hit);s.trial.combo=Math.max(s.trial.combo,combo);
 s.runs.push(id);s.runs=s.runs.slice(-128);save();refreshUI();notify('獲得 '+fmt(coins)+' 嗨幣','完成歌曲 · +'+fmt(xp)+' XP');announceMilestones(before,wasReady);return {coins,xp,eligible:true};
}
function claim(id){load();const t=tasks.find(t=>t[0]===id);if(!t||s.daily.claimed.includes(id)||s.daily[t[3]]<t[4])return false;const wasReady=ready(),before=completedTasks();s.daily.claimed.push(id);s.coins=add(s.coins,t[5]);s.xp=add(s.xp,t[6]);save();refreshUI();notify('獲得 '+fmt(t[5])+' 嗨幣',t[1]+' · +'+t[6]+' XP');announceMilestones(before,wasReady);return true}
function renameCardTransaction(use){
 load();if(use?s.renameCards<1:s.coins<renamePrice)return {ok:false,reason:use?'card':'balance'};
 const before=JSON.stringify(s);
 if(use)s.renameCards--;else{s.coins-=renamePrice;s.renameCards=add(s.renameCards,1)}
 save();if(!stored){s=JSON.parse(before);return {ok:false,reason:'storage'}}
 refreshUI();return {ok:true,coins:s.coins,cards:s.renameCards};
}
function owns(id){return id==='default'||id==='milkfrog'||(betaFree&&Object.prototype.hasOwnProperty.call(prices,id))||load().owned.includes(id)}
function purchase(id){
 load();if(!Object.prototype.hasOwnProperty.call(prices,id))return {ok:false,reason:'unknown'};
 if(betaFree||s.owned.includes(id))return {ok:true,already:true};
 if(s.coins<prices[id])return {ok:false,reason:'balance'};
 const before=JSON.parse(JSON.stringify(s));s.coins-=prices[id];s.owned.push(id);save();
 if(!stored){s=before;return {ok:false,reason:'storage'}}
 refreshUI();return {ok:true,coins:s.coins};
}
const AD_CAP=2,AD_REWARD=100,AD_DURATION=5000;
let rewardAd=null,rewardBusy=false;
function yesterday(today){const d=new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
function nextStreak(){return s.checkin.last===date()?s.checkin.streak:s.checkin.last===yesterday(date())?s.checkin.streak+1:1}
function signAmount(streak){return streak%7===0?150:50}
function mutateReward(update){
 const execute=()=>{load();const before=JSON.stringify(s),result=update();if(!result.ok)return result;save();if(!stored){s=JSON.parse(before);return {ok:false,reason:'storage'}}refreshUI();return result};
 const locks=globalThis.navigator?.locks;
 return locks?.request?locks.request(KEY+'-reward',execute):Promise.resolve(execute());
}
async function signToday(){
 if(rewardBusy)return;rewardBusy=true;
 try{
  const r=await mutateReward(()=>{
   if(s.checkin.last>=date())return {ok:false,reason:'already'};
   const streak=nextStreak(),coins=signAmount(streak);s.checkin={last:date(),streak};s.coins=add(s.coins,coins);return {ok:true,coins,streak}
  });
  notice=r.ok?'簽到成功 · 第 '+r.streak+' 天':r.reason==='storage'?'本機儲存不可用，未發放獎勵。':'今日已簽到。';
  if(r.ok){notify('獲得 '+fmt(r.coins)+' 嗨幣','每日簽到 · 連續 '+r.streak+' 天');window.orchidSound?.sfx('confirm')}
 }catch{notice='暫時無法領取，請再試一次。'}finally{rewardBusy=false;render()}
}
function rewardHTML(){
 const done=s.checkin.last===date(),blocked=s.checkin.last>date(),streak=nextStreak(),amount=signAmount(streak),views=s.daily.adViews;
 const cycle=done?(Math.max(1,s.checkin.streak)-1)%7+1:s.checkin.last===yesterday(date())?Math.max(0,(s.checkin.streak)%7):0;
 return '<p class="hi-sub">每日 00:00 更新 · 台灣時間</p><article class="hi-mission hi-sign"><div class="hi-mission-top"><div><strong>每日簽到</strong><small>連續簽到第 7 天可獲得 150 嗨幣</small></div><button type="button" data-hi="sign" '+(done||blocked||rewardBusy?'disabled':'')+'>'+(done?'已簽到':blocked?'日期異常':'立即簽到')+'</button></div><div class="hi-calendar">'+Array.from({length:7},(_,i)=>'<div class="'+(i<cycle?'signed':'')+'"><small>DAY '+(i+1)+'</small><span class="hi-day-icon">'+(i<cycle?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>':coin)+'</span><b>'+(i===6?150:50)+'</b></div>').join('')+'</div><div class="hi-reward">'+coin+' '+(done?signAmount(s.checkin.streak):amount)+' <span>'+(done?'今日已領取':'今日可領取')+'</span></div></article><article class="hi-mission hi-ad-card"><div class="hi-mission-top"><div><strong>觀看獎勵廣告</strong><small>贊助連結可自願開啟 · 亦可觀看站內宣傳</small></div><button type="button" data-hi="reward-ad" '+(views>=AD_CAP||rewardAd||rewardBusy?'disabled':'')+'>'+(views>=AD_CAP?'今日已達上限':'開啟廣告')+'</button></div>'+row('今日觀看',views,AD_CAP)+'<div class="hi-reward">'+coin+' 100 <span>每次獎勵 · 完整觀看 5 秒</span></div></article>';
}
function openRewardAd(){
 load();if(rewardAd||rewardBusy||s.daily.adViews>=AD_CAP)return;
 const el=document.createElement('dialog');if(typeof el.showModal!=='function'){notice='此瀏覽器不支援獎勵廣告。';render();return}
 el.id='hi-reward-ad';el.setAttribute('aria-label','贊助與獎勵廣告');
 el.innerHTML='<div class="hi-ad-top"><span>ORCHID · 贊助廣告</span><button type="button" data-ad-close aria-label="關閉廣告">×</button></div><div class="hi-ad-visual"><div class="hi-ad-orb"><i></i><i></i></div><div class="hi-ad-creative"><small>ORCHID GAME CLUB</small><h2>ORトウオン</h2><p>跟上節奏，跳出自己的舞台。</p><div class="hi-ad-features"><span>101 首舞曲</span><span>收藏角色</span><span>挑戰高分</span></div></div></div><div class="hi-ad-progress"><span data-ad-status role="status">開始觀看後倒數 5 秒</span><div class="hi-bar"><i data-ad-bar style="width:0%"></i></div></div><div data-ad-options style="display:grid;gap:8px;margin:12px 0"><a data-ad-offer class="hi-ad-claim" style="text-align:center;text-decoration:none;display:block" target="_blank" rel="sponsored noopener">開啟分潤連結 ↗</a><button class="hi-ad-claim" type="button" data-ad-start>只觀看站內宣傳</button></div><button class="hi-ad-claim" type="button" data-ad-claim disabled hidden>觀看中 · 5 秒</button><p class="hi-ad-note">分潤連結會開啟外部購物網站，製作方可能獲得佣金。開啟或購買皆非獎勵條件；可隨時關閉。</p>';
 const startDay=date(),state={el,elapsed:0,last:0,frame:0,done:false,claiming:false,started:false};
 const close=()=>{if(rewardAd!==state||state.claiming)return;rewardAd=null;cancelAnimationFrame(state.frame);try{el.close()}catch{}el.remove();render()};
 const tick=now=>{
  if(rewardAd!==state||state.done||!state.started)return;
  if(date()!==startDay){notice='日期已更新，請重新觀看。';close();return}
  if(document.hidden||!document.hasFocus()){state.last=0}else{
   if(state.last)state.elapsed+=Math.min(250,now-state.last);
   state.last=now
  }
  const seconds=Math.max(0,Math.ceil((AD_DURATION-state.elapsed)/1000));
  el.querySelector('[data-ad-bar]').style.width=Math.min(100,state.elapsed/AD_DURATION*100)+'%';
  const btn=el.querySelector('[data-ad-claim]');btn.textContent='觀看中 · '+seconds+' 秒';
  if(state.elapsed>=AD_DURATION){state.done=true;btn.disabled=false;btn.textContent='領取 100 嗨幣';el.querySelector('[data-ad-status]').textContent='觀看完成';window.orchidSound?.sfx('confirm');return}
  state.frame=requestAnimationFrame(tick);
 };
 const offer=window.orchidSponsors?.nextRewardOffer?.();
 const offerLink=el.querySelector('[data-ad-offer]'),startButton=el.querySelector('[data-ad-start]'),claimButton=el.querySelector('[data-ad-claim]');
 function startCountdown(){if(rewardAd!==state||state.started)return;state.started=true;state.last=0;el.querySelector('[data-ad-options]').hidden=true;el.querySelector('[data-ad-options]').style.display='none';claimButton.hidden=false;el.querySelector('[data-ad-status]').textContent='返回遊戲後倒數 5 秒';state.frame=requestAnimationFrame(tick)}
 if(offer){offerLink.href=offer.url;offerLink.textContent='前往 '+offer.name+'（分潤連結） ↗';offerLink.addEventListener('click',e=>{if(!e.isTrusted||state.started){e.preventDefault();return}offer.recordClick();setTimeout(startCountdown,0)})}else{offerLink.hidden=true;offerLink.style.display='none'}
 startButton.addEventListener('click',startCountdown);
 el.querySelector('[data-ad-close]').onclick=close;
 el.addEventListener('cancel',e=>{e.preventDefault();close()});
 el.addEventListener('close',()=>{if(rewardAd===state){rewardAd=null;cancelAnimationFrame(state.frame);el.remove();render()}});
 el.querySelector('[data-ad-claim]').onclick=async()=>{
  if(rewardAd!==state||!state.done||state.claiming||rewardBusy)return;
  state.claiming=true;rewardBusy=true;el.querySelector('[data-ad-claim]').disabled=true;
  try{
   const r=await mutateReward(()=>{
    if(date()!==startDay)return {ok:false,reason:'day'};
    if(s.daily.adViews>=AD_CAP)return {ok:false,reason:'limit'};
    s.daily.adViews++;s.coins=add(s.coins,AD_REWARD);return {ok:true,coins:AD_REWARD};
   });
   notice=r.ok?'廣告獎勵已領取。':r.reason==='storage'?'本機儲存不可用，未發放獎勵。':r.reason==='day'?'日期已更新，請重新觀看。':'今日觀看次數已達上限。';
   if(r.ok){notify('獲得 100 嗨幣','完成獎勵廣告');window.orchidSound?.sfx('confirm')}
  }catch{notice='暫時無法領取，請再試一次。'}finally{rewardBusy=false;state.claiming=false;close()}
 };
 try{document.body.append(el);rewardAd=state;el.showModal();render()}catch{rewardAd=null;el.remove();notice='無法開啟廣告。';render()}
}
function ready(){const q=target(s.level);return s.level<100&&s.xp>=req(s.level)&&s.trial.plays>=q.plays&&s.trial.hit>=q.hit&&s.trial.combo>=q.combo}
function promote(){load();if(!ready())return false;const gift=30+5*s.level;s.coins=add(s.coins,gift);s.xp-=req(s.level);s.level++;s.trial=trial();save();refreshUI();notify('恭喜升至 Lv. '+s.level,'升等獎勵 · +'+fmt(gift)+' 嗨幣','task');return true}
const fmt=x=>x.toLocaleString('zh-TW'),coin='<span class="hi-coin" aria-hidden="true">H</span>',bar=(v,m)=>'<span class="hi-bar"><i style="width:'+Math.min(100,v/m*100)+'%"></i></span>';
const row=(title,v,m,u='')=>'<div class="hi-row"><span>'+title+'</span><b>'+Math.min(v,m)+u+' / '+m+u+'</b>'+bar(v,m)+'</div>';
let panel=null,tab='rewards',notice='';
function strip(){const host=document.getElementById('orchid-progression');if(!host)return;const pending=tasks.filter(t=>s.daily[t[3]]>=t[4]&&!s.daily.claimed.includes(t[0])).length+(s.checkin.last<date()?1:0);host.innerHTML='<button type="button" class="hi-overview" aria-label="開啟嗨幣與任務"><span class="hi-wallet">'+coin+'<span><small>嗨幣</small><strong>'+fmt(s.coins)+'</strong></span></span><span class="hi-level"><small>LV. '+s.level+'</small>'+bar(s.xp,req(s.level))+'</span><span class="hi-task">獎勵'+(pending?'<i>'+pending+'</i>':'')+' ›</span></button>';host.querySelector('button').onclick=open}
function render(){
 if(!panel?.open)return;const q=target(s.level);
 panel.innerHTML='<div class="hi-heading"><h2>我的舞台</h2><button type="button" data-hi="close" aria-label="關閉">×</button></div><div class="hi-hero"><div><small>嗨幣餘額</small><strong>'+coin+' '+fmt(s.coins)+'</strong></div><div><small>舞者等級</small><strong>Lv. '+s.level+'</strong></div></div>'+row('經驗值',s.xp,req(s.level),' XP')+'<div class="hi-tabs"><button type="button" data-hi="rewards" aria-pressed="'+(tab==='rewards')+'">每日獎勵</button><button type="button" data-hi="daily" aria-pressed="'+(tab==='daily')+'">每日任務</button><button type="button" data-hi="level" aria-pressed="'+(tab==='level')+'">升等任務</button></div>'+
 (tab==='rewards'?rewardHTML():tab==='daily'?'<p class="hi-sub">每日 00:00 更新 · 台灣時間</p>'+tasks.map(t=>{const v=s.daily[t[3]],done=s.daily.claimed.includes(t[0]),ok=v>=t[4];return '<article class="hi-mission"><div class="hi-mission-top"><div><strong>'+t[1]+'</strong><small>'+t[2]+'</small></div><button type="button" data-hi="claim" data-id="'+t[0]+'" '+(done||!ok?'disabled':'')+'>'+(done?'已領取':ok?'領取':'未完成')+'</button></div>'+row('進度',v,t[4],t[3]==='hit'?'%':'')+'<div class="hi-reward">'+coin+' '+t[5]+' <span>+ '+t[6]+' XP</span></div></article>'}).join(''):'<p class="hi-sub">'+(s.level===100?'最高等級':'Lv. '+s.level+' → Lv. '+(s.level+1))+'</p><article class="hi-mission">'+row('累積經驗值',s.xp,req(s.level),' XP')+row('完成歌曲',s.trial.plays,q.plays)+row('單曲最高命中率',s.trial.hit,q.hit,'%')+row('單曲最大連擊',s.trial.combo,q.combo)+'<div class="hi-reward">'+coin+' '+(30+5*s.level)+' <span>升等獎勵</span></div><button type="button" class="hi-promote" data-hi="promote" '+(!ready()?'disabled':'')+'>'+(s.level===100?'最高等級':ready()?'升至 Lv. '+(s.level+1):'尚未達成升等條件')+'</button></article><p class="hi-sub">升等後更新任務，剩餘 XP 保留。</p>')+'<p class="hi-status" role="status" aria-live="polite">'+(notice||(!stored?'本機儲存不可用，關閉頁面後進度可能遺失。':''))+'</p>';
}
function refreshUI(){strip();render()}
function refresh(){load();refreshUI()}
function open(){load();notice='';if(!panel){panel=document.createElement('dialog');panel.id='hi-progression-dialog';panel.setAttribute('aria-label','我的舞台');document.body.append(panel);panel.addEventListener('click',e=>{const a=e.target.closest('[data-hi]');if(!a)return;const k=a.dataset.hi;if(k==='close'){panel.close();return}if(k==='rewards'||k==='daily'||k==='level'){tab=k;notice='';render();return}if(k==='sign'){signToday();return}if(k==='reward-ad'){openRewardAd();return}if(k==='claim'&&claim(a.dataset.id)){notice='已領取獎勵';render()}if(k==='promote'&&promote()){notice='恭喜升至 Lv. '+s.level+'！';render()}})}if(!panel.open)panel.showModal();render()}
function resultHTML(r){if(!r)return '';return '<section class="hi-result"><small>本場獎勵</small>'+(r.eligible?'<div>'+coin+' <strong>+'+fmt(r.coins)+'</strong> 嗨幣 <strong>+'+fmt(r.xp)+'</strong> XP</div>':'<div>本場未獲得獎勵</div>')+'</section>'}
refresh();window.addEventListener?.('storage',e=>{if(e.key===KEY||e.key===null)refresh()});window.addEventListener?.('pageshow',refresh);document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)refresh()});if(typeof setInterval==='function')setInterval(()=>{if(s.daily.date!==date())refresh()},30000);
window.orchidProgress={begin,complete,claim,promote,resultHTML,open,refresh,prices,betaFree,renamePrice,buyRenameCard:()=>renameCardTransaction(false),consumeRenameCard:()=>renameCardTransaction(true),owns,purchase,snapshot:()=>JSON.parse(JSON.stringify(load()))};
})();