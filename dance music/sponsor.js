/* Explicit sponsor choice: open a disclosed affiliate link, or return to the lobby. */
(function(){
 'use strict';
 const merchants=[
  {id:'momo',name:'momo 購物網',color:'#a65c83',offers:['https://s.momoshop.com.tw/s/Cd53dzVZ','https://s.momoshop.com.tw/s/D57lagCC','https://s.momoshop.com.tw/s/LHCwH80a']},
  {id:'shopee',name:'蝦皮購物',color:'#d26342',offers:["https://s.shopee.tw/3VmccpnlG8","https://s.shopee.tw/9pggAW2AKG","https://s.shopee.tw/1Li82ugzLz","https://s.shopee.tw/5AuqbzHpEg","https://s.shopee.tw/2gDVdPauI3"]}
 ];
 const KEY='orchidonSponsorV1';
 const dayKey=now=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
 function createController(storage,now=()=>Date.now()){
  let state={day:'',starts:0,lastMerchant:'',cursor:{},clickAttempts:{}};
  try{const saved=JSON.parse(storage?.getItem(KEY)||'null');if(saved&&typeof saved==='object')state={...state,...saved,cursor:{...(saved.cursor||{})},clickAttempts:{...(saved.clickAttempts||{})}}}catch{}
  const persist=()=>{try{storage?.setItem(KEY,JSON.stringify(state))}catch{}};
  const day=()=>{const key=dayKey(now());if(state.day!==key){state.day=key;state.starts=0;persist()}return key};
  function count(){day();return Math.max(0,Number(state.starts)||0)}
  function recordStart(){state.starts=count()+1;persist()}
  function next(){
   day();const available=merchants.filter(m=>m.offers.length);if(!available.length)return null;
   const alternatives=available.filter(m=>m.id!==state.lastMerchant);
   const m=(alternatives.length?alternatives:available)[0];
   const slot=((Number(state.cursor[m.id])||0)%m.offers.length+m.offers.length)%m.offers.length;
   state.cursor[m.id]=(slot+1)%m.offers.length;state.lastMerchant=m.id;persist();
   return {...m,slot,url:m.offers[slot]};
  }
  function recordClick(offer){
   const id=offer.id+':'+offer.slot;
   state.clickAttempts[id]=(Number(state.clickAttempts[id])||0)+1;
   state.lastClick={merchant:offer.id,slot:offer.slot,at:new Date(now()).toISOString()};
   persist();
   return state.clickAttempts[id];
  }
  function clickStats(){return {counts:{...state.clickAttempts},lastClick:state.lastClick?{...state.lastClick}:null}}
  return {count,recordStart,next,recordClick,clickStats,needsStart:()=>count()>=5};
 }
 let storage;try{storage=window.localStorage}catch{}
 const controller=createController(storage);
 let active=null,needsResume=false,timer=null,returnListener=null;
 function closeActive(){
  if(timer!==null){clearTimeout(timer);timer=null}
  if(returnListener){document.removeEventListener('visibilitychange',returnListener);window.removeEventListener('focus',returnListener);returnListener=null}
  if(!active)return;
  const el=active;active=null;
  try{if(el.open)el.close()}catch{}
  el.remove();
 }
 function show(proceed,goHome,resuming=false){
  if(active)return true;
  const offer=controller.next();if(!offer)return false;
  const el=document.createElement('dialog');if(typeof el.showModal!=='function')return false;
  el.id='orchid-sponsor';el.setAttribute('aria-labelledby','orchid-sponsor-title');
  el.style.setProperty('--sponsor-accent',offer.color);
  el.innerHTML='<div class="sponsor-inner"><div class="sponsor-kicker"><span class="sponsor-dot"></span> ORCHID</div><div class="sponsor-symbol" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="9" y="12" width="30" height="24" rx="7" stroke="currentColor" stroke-width="2.2"/><path d="M21 19l9 5-9 5z" fill="currentColor"/></svg></div><h2 id="orchid-sponsor-title">贊助廣告</h2><div class="sponsor-ad-content"><a class="sponsor-offer sponsor-glass-action" target="_blank" rel="sponsored noopener"><span class="sponsor-action-label">開啟廣告連結並繼續 ↗</span></a><div class="sponsor-disclosure">外部購物網站 · 分潤連結<br>開啟後可繼續遊戲，無須購買；若不接受，請返回主畫面。</div><small class="sponsor-click-status" role="status" aria-live="polite" hidden></small></div><button class="sponsor-home" type="button">回到主畫面</button></div>';
  const link=el.querySelector('.sponsor-offer');link.href=offer.url;
  link.setAttribute('aria-label','開啟'+offer.name+'分潤廣告連結（新分頁），並繼續遊戲');
  const status=el.querySelector('.sponsor-click-status');
  const label=link.querySelector('.sponsor-action-label'),readyLabel=resuming?'繼續遊戲':'開始遊戲';
  let clicked=false,elapsed=0,last=null,armed=false,ready=false;
  function finish(){
   if(active!==el||!ready||document.hidden)return;
   ready=false;closeActive();proceed();
  }
  function exit(){if(active!==el)return;closeActive();goHome?.()}
  function pauseClock(){
   last=null;
   if(timer!==null){clearTimeout(timer);timer=null}
  }
  function tick(){
   timer=null;
   if(active!==el||!clicked||!armed||ready)return;
   if(document.hidden||!document.hasFocus()){last=null;timer=setTimeout(tick,80);return}
   const now=performance.now();
   if(last!==null)elapsed+=Math.min(250,Math.max(0,now-last));
   last=now;
   const remain=Math.max(0,5000-elapsed),digit=Math.max(1,Math.ceil(remain/1000));
   link.style.setProperty('--sponsor-fill',Math.min(100,elapsed/50)+'%');
   const text=digit+' 秒後可繼續';
   if(label.textContent!==text)label.textContent=text;
   if(remain<=0){
    ready=true;link.dataset.phase='ready';link.setAttribute('aria-disabled','false');link.setAttribute('aria-label',readyLabel);
    label.textContent=readyLabel+' ›';status.textContent='倒數完成，請按下'+readyLabel+'。';return;
   }
   timer=setTimeout(tick,80);
  }
  function resumeWhenVisible(){
   if(active!==el||!clicked||!armed||ready)return;
   if(document.hidden||!document.hasFocus()){pauseClock();return}
   if(timer===null){last=null;link.dataset.phase='counting';status.textContent='';tick()}
  }
  function handleOfferClick(event){
   if(active!==el||event.defaultPrevented)return;
   if(clicked){
    event.preventDefault();
    if(ready&&event.type==='click')finish();
    return;
   }
   if(!event.isTrusted)return;
   if(event.type==='auxclick'&&event.button!==1)return;
   clicked=true;
   controller.recordClick(offer);
   status.textContent='返回遊戲分頁後開始倒數。';status.hidden=false;
   link.dataset.phase='waiting';label.textContent='等待返回遊戲';link.setAttribute('aria-disabled','true');
   // Remove the external destination after the original native activation has completed.
   setTimeout(()=>{if(active===el){link.removeAttribute('href');link.removeAttribute('target');link.setAttribute('role','button');link.setAttribute('tabindex','0')}},0);
   // Let the actual anchor activate before closing its dialog. No synthetic
   // clicks, automatic redirects, or affiliate cookies are created by the game.
   returnListener=()=>{if(armed)resumeWhenVisible()};
   document.addEventListener('visibilitychange',returnListener);
   window.addEventListener('focus',returnListener);
   timer=setTimeout(()=>{timer=null;armed=true;resumeWhenVisible()},350);
  }
  link.addEventListener('click',handleOfferClick);
  link.addEventListener('auxclick',handleOfferClick);
  link.addEventListener('keydown',event=>{if(clicked&&(event.key==='Enter'||event.key===' ')){event.preventDefault();if(ready)finish()}});
  el.querySelector('.sponsor-home').onclick=exit;
  el.addEventListener('cancel',event=>{event.preventDefault();exit()});
  el.addEventListener('close',()=>{if(active===el){closeActive();goHome?.()}});
  try{document.body.append(el);active=el;el.showModal();return true}catch{closeActive();return false}
 }
 window.orchidSponsors={
  beforeStart:(proceed,goHome)=>controller.needsStart()?show(proceed,goHome):false,
  beforeResume:(proceed,goHome)=>needsResume?show(proceed,goHome,true):false,
  markPaused:()=>{needsResume=true},
  clearPause:()=>{needsResume=false},
  recordStart:()=>{needsResume=false;controller.recordStart()},
  clickStats:()=>controller.clickStats(),
  nextRewardOffer:()=>{const offer=controller.next();return offer?{name:offer.name,url:offer.url,recordClick:()=>controller.recordClick(offer)}:null},
  createController
 };
})();
