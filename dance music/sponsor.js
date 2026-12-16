/* Sponsor links: viewing the notice and clicking an affiliate link are independent. */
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
 let active=null,needsResume=false,timer=null;
 function closeActive(){
  if(timer!==null){clearInterval(timer);timer=null}
  if(!active)return;
  const el=active;active=null;
  try{if(el.open)el.close()}catch{}
  el.remove();
 }
 function show(proceed,goHome){
  if(active)return true;
  const offer=controller.next();if(!offer)return false;
  const el=document.createElement('dialog');if(typeof el.showModal!=='function')return false;
  el.id='orchid-sponsor';el.setAttribute('aria-labelledby','orchid-sponsor-title');
  el.style.setProperty('--sponsor-accent',offer.color);
  el.innerHTML='<div class="sponsor-inner"><div class="sponsor-kicker"><span class="sponsor-dot"></span> ORCHID</div><div class="sponsor-symbol" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="9" y="12" width="30" height="24" rx="7" stroke="currentColor" stroke-width="2.2"/><path d="M21 19l9 5-9 5z" fill="currentColor"/></svg></div><h2 id="orchid-sponsor-title">觀看廣告後繼續</h2><div class="sponsor-ad-content"><a class="sponsor-offer" target="_blank" rel="sponsored noopener">開啟廣告連結並繼續 ↗</a><div class="sponsor-disclosure">外部購物網站 · 分潤連結（自願點選）</div><small class="sponsor-click-status" role="status" aria-live="polite" hidden></small><div class="sponsor-progress" aria-hidden="true" hidden><i></i></div></div><button class="sponsor-continue" type="button" style="display:none" hidden disabled>繼續遊戲</button><button class="sponsor-home" type="button">回到主畫面</button><small class="sponsor-status" role="status" aria-live="polite"></small></div>';
  const link=el.querySelector('.sponsor-offer');link.href=offer.url;
  link.setAttribute('aria-label','查看'+offer.name+'商品（新分頁，非必要）');
  // Register the real anchor activation synchronously before the browser
  // navigates to an external site. Do not infer a successful page load.
  const clickStatus=el.querySelector('.sponsor-click-status');
  let clicked=false;
  function handleOfferClick(event){
   if(active!==el||!event.isTrusted||event.defaultPrevented||clicked)return;
   if(event.type==='auxclick'&&event.button!==1)return;
   clicked=true;
   controller.recordClick(offer);
   clickStatus.textContent='✓ 已記錄點擊';
   clickStatus.hidden=false;
   link.classList?.add('offer-clicked');
   beginViewing();
  }
  link.addEventListener('click',handleOfferClick,true);
  link.addEventListener('auxclick',handleOfferClick,true);
  const watch=el.querySelector('.sponsor-continue'),progress=el.querySelector('.sponsor-progress'),bar=el.querySelector('.sponsor-progress i'),status=el.querySelector('.sponsor-status');
  let phase='ready',elapsed=0,last=0;
  function exit(){if(active!==el)return;closeActive();goHome?.()}
  function beginViewing(){
   if(active!==el||phase!=='ready')return;
   phase='viewing';progress.hidden=false;status.textContent='3 秒後可繼續';
   last=performance.now();
   timer=setInterval(()=>{
    if(active!==el)return;
    const now=performance.now(),delta=Math.min(250,Math.max(0,now-last));last=now;
    if(!document.hidden&&document.hasFocus?.()!==false)elapsed+=delta;
    bar.style.width=Math.min(100,elapsed/30)+'%';
    const remaining=Math.max(0,3000-elapsed);
    status.textContent=remaining>0?Math.ceil(remaining/1000)+' 秒後可繼續':'';
    if(remaining<=0){clearInterval(timer);timer=null;phase='done';watch.hidden=false;watch.style.removeProperty('display');watch.disabled=false}
   },100);
  }
  watch.onclick=()=>{
   if(active!==el)return;
   if(phase==='done'){closeActive();proceed();return}
  };
  el.querySelector('.sponsor-home').onclick=exit;
  el.addEventListener('cancel',event=>{event.preventDefault();exit()});
  el.addEventListener('close',()=>{if(active===el){closeActive();goHome?.()}});
  try{document.body.append(el);active=el;el.showModal();beginViewing();return true}catch{closeActive();return false}
 }
 window.orchidSponsors={
  beforeStart:(proceed,goHome)=>controller.needsStart()?show(proceed,goHome):false,
  beforeResume:(proceed,goHome)=>needsResume?show(proceed,goHome):false,
  markPaused:()=>{needsResume=true},
  clearPause:()=>{needsResume=false},
  recordStart:()=>{needsResume=false;controller.recordStart()},
  clickStats:()=>controller.clickStats(),
  createController
 };
})();
