/* Sponsor links: viewing the notice and clicking an affiliate link are independent. */
(function(){
 'use strict';
 const merchants=[
  {id:'coupang',name:'酷澎 Coupang',color:'#526d88',offers:['https://coupa.ng/crVuPH','https://coupa.ng/crVuWP','https://coupa.ng/crVuHT','https://coupa.ng/crVuL1']},
  {id:'momo',name:'momo 購物網',color:'#a65c83',offers:['https://s.momoshop.com.tw/s/Cd53dzVZ','https://s.momoshop.com.tw/s/D57lagCC','https://s.momoshop.com.tw/s/LHCwH80a']}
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
  function recordClick(offer){const id=offer.id+':'+offer.slot;state.clickAttempts[id]=(Number(state.clickAttempts[id])||0)+1;persist()}
  return {count,recordStart,next,recordClick,needsStart:()=>count()>=5};
 }
 let storage;try{storage=window.localStorage}catch{}
 const controller=createController(storage);
 let active=null,needsResume=false;
 function closeActive(){
  if(!active)return;
  const el=active;active=null;
  try{if(el.open)el.close()}catch{}
  el.remove();
 }
 function show(proceed){
  if(active)return true;
  const offer=controller.next();if(!offer)return false;
  const el=document.createElement('dialog');if(typeof el.showModal!=='function')return false;
  el.id='orchid-sponsor';el.setAttribute('aria-labelledby','orchid-sponsor-title');
  el.style.setProperty('--sponsor-accent',offer.color);
  el.innerHTML='<div class="sponsor-inner"><div class="sponsor-kicker"><span class="sponsor-dot"></span> ORCHID · 贊助資訊</div><div class="sponsor-symbol" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="11" y="15" width="26" height="23" rx="6" stroke="currentColor" stroke-width="2.2"/><path d="M18 17v-5a6 6 0 0 1 12 0v5M17 28l5 5 10-11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2 id="orchid-sponsor-title"></h2><p>探索購物優惠，或直接繼續你的舞台。</p><div class="sponsor-disclosure">廣告 · 分潤連結，購買可能為遊戲帶來收益。</div><a class="sponsor-offer" target="_blank" rel="sponsored noopener" aria-label="查看購物優惠（開啟新分頁）">查看優惠 <span aria-hidden="true">↗</span></a><button class="sponsor-continue" type="button" autofocus>繼續遊戲</button></div>';
  el.querySelector('h2').textContent=offer.name;
  const link=el.querySelector('.sponsor-offer');link.href=offer.url;
  link.addEventListener('click',event=>{if(event.isTrusted)controller.recordClick(offer)});
  el.querySelector('.sponsor-continue').onclick=()=>{if(active!==el)return;closeActive();proceed()};
  el.addEventListener('cancel',event=>{event.preventDefault();closeActive()});
  el.addEventListener('close',()=>{if(active===el){active=null;el.remove()}});
  try{document.body.append(el);active=el;el.showModal();return true}catch{closeActive();return false}
 }
 window.orchidSponsors={
  beforeStart:proceed=>controller.needsStart()?show(proceed):false,
  beforeResume:proceed=>needsResume?show(proceed):false,
  markPaused:()=>{needsResume=true},
  clearPause:()=>{needsResume=false},
  recordStart:()=>{needsResume=false;controller.recordStart()},
  createController
 };
})();
