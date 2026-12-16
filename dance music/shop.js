(()=>{
'use strict';
const KEY='orchidonShopCosmeticV1',FREE='DETA 版本免費';
const avatars=[{id:'classic',name:'經典',color:'#d9d4df'},{id:'cream',name:'奶油白',color:'#f0e7d5'},{id:'pink',name:'玫瑰粉',color:'#e3b8bf'},{id:'blue',name:'霧藍',color:'#a9c2d3'},{id:'green',name:'鼠尾草',color:'#b5c7b3'},{id:'purple',name:'薰衣草',color:'#c4b5d7'}];
const frames=[{id:'none',name:'無外框',color:'transparent'},{id:'pearl',name:'珍珠白',color:'#eee9df'},{id:'gold',name:'香檳金',color:'#d5b16f'},{id:'violet',name:'幻紫',color:'#b1a0ce'}];
let cosmetic={avatar:'classic',frame:'none'},dialog=null,tab='outfits',role='main',message='';
function load(){try{const a=JSON.parse(localStorage.getItem(KEY)||'{}');if(avatars.some(x=>x.id===a.avatar))cosmetic.avatar=a.avatar;if(frames.some(x=>x.id===a.frame))cosmetic.frame=a.frame}catch{}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cosmetic));return true}catch{return false}}
function avatarHTML(id=cosmetic.avatar,frame=cosmetic.frame){
 const a=avatars.find(x=>x.id===id)||avatars[0],f=frames.find(x=>x.id===frame)||frames[0];
 return '<span class="shop-avatar" aria-hidden="true" style="--avatar-color:'+a.color+';--avatar-frame:'+f.color+'"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="25" r="18" fill="var(--avatar-color)"/><ellipse cx="18" cy="24" rx="2" ry="3.7" fill="#34303c"/><ellipse cx="30" cy="24" rx="2" ry="3.7" fill="#34303c"/><path d="M21 31q3 2 6 0" stroke="#625767" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="19" cy="13" rx="9" ry="4" fill="white" opacity=".27"/></svg></span>';
}
function refreshAvatar(){document.querySelectorAll?.('#tools [data-a="profile"] .shop-avatar,.orchid-profile > .shop-avatar').forEach(el=>{el.outerHTML=avatarHTML()})}
function refreshName(){const name=window.orchidWelcome?.profile?.nickname;for(const id of ['orchid-profile-name','orchid-profile-nick','orchid-profile-input']){const el=document.getElementById(id);if(el){if(id.endsWith('input'))el.value=name||'';else el.textContent=name||'訪客玩家'}}}
function changeAvatar(id){if(!avatars.some(a=>a.id===id))return false;cosmetic.avatar=id;const ok=save();refreshAvatar();return ok}
function changeFrame(id){if(!frames.some(a=>a.id===id))return false;cosmetic.frame=id;const ok=save();refreshAvatar();return ok}
function rename(value){const result=window.orchidWelcome?.rename(value);if(result)refreshName();return !!result}
function chooseOutfit(id){
 const w=window.orchidWardrobe,p=window.orchidProgress,item=w?.items().find(x=>x.id===id);
 if(!item)return false;
 if(!item.owned&&!p?.betaFree){if((p?.snapshot().coins||0)<item.price||!confirm('使用 '+item.price+' 嗨幣購買？'))return false;const r=p?.purchase(id);if(!r?.ok)return false}
 return !!w.choose(role,id);
}
function artMarkup(art,id){const prefix='shop-'+id+'-';return art.replace(/id="([^"]+)"/g,(_,v)=>'id="'+prefix+v+'"').replace(/url\(#([^)]+)\)/g,(_,v)=>'url(#'+prefix+v+')').replace(/href="#([^"]+)"/g,(_,v)=>'href="#'+prefix+v+'"')}
const icon=type=>type==='rename'?'<svg viewBox="0 0 48 48" fill="none"><rect x="6" y="10" width="36" height="28" rx="7" fill="#e8dcee" stroke="#b9a1c6"/><path d="M13 19h15M13 25h12M28 31l9-9 3 3-9 9-4 1z" stroke="#826d98" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>':type==='avatar'?avatarHTML('pink','none'):avatarHTML('blue','gold');
const items=[['rename','改名卡','每次改名消耗一張'],['avatar','改頭像卡','選擇專屬預設頭像'],['frame','頭像框','替頭像加上收藏外框']];

let cursor=0,opening=false,originButton=null,openSerial=0,joy=null,joystickSuppressUntil=0;
const reduce=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function entries(){
 if(tab==='outfits')return window.orchidWardrobe?.items()||[];
 if(tab==='items')return items.map(([id,name,desc])=>({id,name,desc}));
 if(tab==='avatar')return avatars;
 if(tab==='frame')return frames;
 return [];
}
function syncOutfitCursor(){
 const list=entries(),w=window.orchidWardrobe;
 const id=w?.selected(role==='main'?0:1);
 const index=list.findIndex(o=>o.id===id);
 cursor=index>=0?index:0;
}
function setTab(next){window.orchidSound?.sfx('select');tab=next;cursor=0;if(tab==='outfits')syncOutfitCursor();message='';render()}
function navigate(dir){
 const list=entries();if(!list.length)return;
 cursor=(cursor+dir+list.length)%list.length;window.orchidSound?.sfx('select');message='';render();
}
function switchCategory(dir){
 if(tab==='outfits'||tab==='items')setTab(tab==='outfits'?'items':'outfits');
 else setTab('items');
}
function toggleRole(){if(tab!=='outfits')return;role=role==='main'?'backup':'main';window.orchidSound?.sfx('select');syncOutfitCursor();message='';render()}
function activate(){
 const o=entries()[cursor];if(!o)return;
 if(tab==='outfits'){const ok=chooseOutfit(o.id);window.orchidSound?.sfx(ok?'confirm':'back');message=ok?'已穿戴 '+o.name:'未完成購買或穿戴。';render(true)}
 else if(tab==='items')setTab(o.id);
 else if(tab==='avatar'||tab==='frame'){
  const ok=tab==='avatar'?changeAvatar(o.id):changeFrame(o.id);window.orchidSound?.sfx(ok?'confirm':'back');
  message=ok?'已套用 '+o.name:'已套用，無法保存本機設定。';render(true)
 }
}
function buildCabinet(){
 dialog.innerHTML='<div class="arcade-stage"><div class="arcade-floor" aria-hidden="true"></div><section class="arcade-cabinet" aria-label="街機商城"><div class="arcade-marquee"><span class="arcade-stars" aria-hidden="true">✦</span><div><small>ORCHID · ORトウオン</small><h2>ORCADE SHOP</h2></div><button class="arcade-close" data-shop="close" aria-label="關閉商城">×</button></div><div class="arcade-brow" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="arcade-bezel"><div class="arcade-crt"><div class="arcade-hud"><span class="arcade-live"><i></i> <span data-arcade-mode></span></span><span class="arcade-credit"><b>H</b> <span data-arcade-coins>0</span></span></div><div class="arcade-tabs"><button data-shop="outfits">玩偶服</button><button data-shop="items">道具</button></div><div class="arcade-overview" aria-live="polite"></div><div class="arcade-index"><button data-arcade-nav="-1" aria-label="上一個"><svg class="arcade-direction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button><span data-arcade-count></span><button data-arcade-nav="1" aria-label="下一個"><svg class="arcade-direction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="arcade-status" role="status" aria-live="polite"></div></div></div><div class="arcade-deck"><div class="arcade-joystick-area"><div class="arcade-joystick" role="group" aria-label="街機方向滑桿"><button class="joy-dir joy-left" data-arcade-nav="-1" aria-label="向左選擇"><svg class="arcade-direction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button><button class="joy-dir joy-right" data-arcade-nav="1" aria-label="向右選擇"><svg class="arcade-direction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button><button class="joy-dir joy-up" data-arcade-category="1" aria-label="切換商品類別"><svg class="arcade-direction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 15l7-7 7 7"/></svg></button><button class="joy-dir joy-down" data-arcade-category="-1" aria-label="切換商品類別"><svg class="arcade-direction-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 9l7 7 7-7"/></svg></button><div class="joy-well" aria-hidden="true"><i></i></div><button class="joy-stick" aria-label="拖曳搖桿選擇商品" title="上下左右拖曳"><span class="joy-stem-shadow"></span><span class="joy-shaft"></span><span class="joy-pivot"></span><span class="joy-knob"></span></button></div><small>SELECT</small></div><div class="arcade-buttons"><div class="arcade-mini-buttons"><button data-arcade-role aria-label="切換主舞者及副舞者">P1</button><button data-shop="back" aria-label="返回">↶</button></div><button class="arcade-action" data-arcade-action><span>確認</span></button><small>CONFIRM</small></div></div><div class="arcade-footer"><div class="arcade-speaker"></div><div class="arcade-coin-slot"><i></i></div><span>ORCHID<br>GAME CLUB</span><div class="arcade-speaker"></div></div></section></div>';
}
function render(keepArtwork=false){
 if(!dialog?.open)return;
 const w=window.orchidWardrobe,p=window.orchidProgress?.snapshot(),list=entries();
 cursor=Math.max(0,Math.min(cursor,list.length-1));
 const o=list[cursor],selected=w?.selected(role==='main'?0:1);
 dialog.querySelector('[data-arcade-coins]').textContent=(p?.coins||0).toLocaleString('zh-TW');
 dialog.querySelector('[data-arcade-mode]').textContent=tab==='outfits'?'COSTUMES':tab==='items'?'ITEMS':tab==='rename'?'RENAME':tab==='avatar'?'AVATAR':'FRAME';
 dialog.querySelectorAll('.arcade-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shop===(tab==='outfits'?'outfits':'items'))));
 const overview=dialog.querySelector('.arcade-overview');
 let title='',art='',desc='',price='',action='',key=tab+':'+(tab==='outfits'?role+':':'')+(o?.id||'');
 if(tab==='outfits'&&o){
  title=o.name;art='<span class="shop-art" data-outfit-shop="'+esc(o.id)+'">'+artMarkup(o.art,o.id)+'</span>';
  desc=(role==='main'?'主舞者':'副舞者')+(selected===o.id?' · 已穿戴':'');
  price=window.orchidProgress?.betaFree?FREE:o.owned?'已擁有':o.price+' 嗨幣';
  action=selected===o.id?'已穿戴':o.owned?'穿戴':'購買';
 }else if(tab==='items'&&o){title=o.name;art='<span class="arcade-item-art">'+icon(o.id)+'</span>';desc=o.desc;price=o.id==='rename'?'持有 '+(p?.renameCards||0)+' 張 · 100 嗨幣 / 張':FREE;action=o.id==='rename'?'查看':'使用'}
 else if(tab==='avatar'&&o){title=o.name;art='<span class="arcade-item-art">'+avatarHTML(o.id,cosmetic.frame)+'</span>';desc='頭像預覽';price=FREE;action=cosmetic.avatar===o.id?'使用中':'套用'}
 else if(tab==='frame'&&o){title=o.name;art='<span class="arcade-item-art">'+avatarHTML(cosmetic.avatar,o.id)+'</span>';desc='頭像框預覽';price=FREE;action=cosmetic.frame===o.id?'使用中':'套用'}
 if(tab==='rename'){
  if(overview.dataset.key!==key){overview.innerHTML='<form class="shop-form arcade-name-form"><h3>改名卡</h3><label for="shop-name">新的暱稱（最多 7 字）</label><input id="shop-name" autocomplete="off" required placeholder="輸入新的暱稱"><small data-rename-balance></small><button type="button" data-rename-buy class="shop-use">購買改名卡 · 100 嗨幣</button><button type="submit" class="shop-use" data-rename-use>使用一張改名卡</button></form>';const input=overview.querySelector('input');input.value=window.orchidWelcome?.profile?.nickname||''}
  overview.querySelector('[data-rename-balance]').textContent='持有 '+(p?.renameCards||0)+' 張 · 暱稱僅於本次遊玩使用';
  overview.querySelector('[data-rename-use]').disabled=!(p?.renameCards>0);
  overview.querySelector('[data-rename-buy]').disabled=(p?.coins||0)<100;
  action='使用';
 }else if(o){
  if(!((keepArtwork||tab==='outfits')&&overview.dataset.key===key)){
   const dance=tab==='outfits'?' arcade-product-art--dance':'';
   overview.innerHTML='<div class="arcade-product-art'+dance+'">'+art+'</div><div class="arcade-product-info"><small class="arcade-role-label"></small><h3></h3><span class="arcade-price"></span></div>';
  }
  overview.querySelector('.arcade-role-label').textContent=desc;
  overview.querySelector('h3').textContent=title;
  overview.querySelector('.arcade-price').textContent=price;
 }else{overview.innerHTML='<p>目前沒有商品</p>';action='確認'}
 overview.dataset.key=key;
 dialog.querySelector('[data-arcade-count]').textContent=list.length?String(cursor+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0'):'—';
 dialog.querySelectorAll('[data-arcade-nav]').forEach(b=>b.disabled=list.length<2);
 const roleBtn=dialog.querySelector('[data-arcade-role]');roleBtn.disabled=tab!=='outfits';roleBtn.textContent=role==='main'?'P1':'P2';roleBtn.setAttribute('aria-label',role==='main'?'目前主舞者，切換副舞者':'目前副舞者，切換主舞者');roleBtn.dataset.role=role;
 const confirmBtn=dialog.querySelector('[data-arcade-action]');confirmBtn.querySelector('span').textContent=action;confirmBtn.disabled=tab==='rename'?!(p?.renameCards>0):!o;
 dialog.querySelector('.arcade-status').textContent=message|| (tab==='outfits'?'左右選角 · P1/P2 切換舞者':tab==='rename'?'輸入暱稱後確認':'左右選擇 · 上下切換類別');
}
function finishOpening(token){
 if(token!==openSerial||!dialog?.open)return;
 dialog.classList.remove('arcade-opening');dialog.querySelector('.arcade-morph')?.remove();originButton?.classList.remove('arcade-origin-hidden');opening=false;
 window.orchidSound?.sfx('shopReady');dialog.querySelector('.arcade-cabinet').inert=false;dialog.querySelector('[data-arcade-action]')?.focus({preventScroll:true})
}
function transition(from){
 const token=++openSerial;
 const cabinet=dialog.querySelector('.arcade-cabinet');
 if(reduce()){cabinet.inert=false;return}
 opening=true;cabinet.inert=true;dialog.classList.add('arcade-opening');originButton?.classList.add('arcade-origin-hidden');
 const r=from||{left:innerWidth/2-36,top:innerHeight/2-36,width:72,height:72};
 const size=Math.max(36,Math.min(96,r.height)),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=cx-innerWidth/2,dy=cy-innerHeight/2;
 const fill=2*Math.hypot(innerWidth/2+Math.abs(dx),innerHeight/2+Math.abs(dy))/size+1;
 const orb=document.createElement('div');orb.className='arcade-morph';orb.setAttribute('aria-hidden','true');
 orb.style.setProperty('--orb-size',size+'px');orb.style.setProperty('--orb-start-x',String(Math.max(1,r.width/size)));orb.style.setProperty('--orb-start-y',String(Math.max(.8,r.height/size)));orb.style.setProperty('--orb-dx',dx+'px');orb.style.setProperty('--orb-dy',dy+'px');orb.style.setProperty('--orb-cover',String(fill));
 orb.style.setProperty('--orb-end',String(Math.min(innerWidth*.75,400)/size));
 orb.innerHTML='<span class="arcade-morph-face"><i></i><i></i></span>';
 dialog.append(orb);orb.addEventListener('animationend',e=>{if(e.target===orb)finishOpening(token)});setTimeout(()=>finishOpening(token),2400);
}
let closing=false;
function closeAnimated(){
 if(!dialog?.open||closing)return;
 window.orchidSound?.sfx('shopClose');
 if(reduce()){dialog.close();return}
 const cabinet=dialog.querySelector('.arcade-cabinet');
 const target=originButton?.isConnected?originButton:document.querySelector('#orchid-shop-entry button');
 if(!cabinet||!target){dialog.close();return}
 const token=++openSerial;
 opening=false;closing=true;if(joy){joy.stick.classList.remove('joy-dragging');returnStick(joy.stick)}joy=null;
 dialog.classList.remove('arcade-opening');
 dialog.querySelector('.arcade-morph')?.remove();
 target.classList.add('arcade-origin-hidden');
 const from=cabinet.getBoundingClientRect(),to=target.getBoundingClientRect();
 if(!from.width||!from.height||!to.width||!to.height||to.bottom<0||to.top>innerHeight){dialog.close();return}
 cabinet.style.setProperty('--close-x',(to.left+to.width/2-from.left-from.width/2)+'px');
 cabinet.style.setProperty('--close-y',(to.top+to.height/2-from.top-from.height/2)+'px');
 cabinet.style.setProperty('--close-sx',String(to.width/from.width));
 cabinet.style.setProperty('--close-sy',String(to.height/from.height));
 // A temporary copy of the original button fades in precisely at the endpoint.
 const ghost=document.createElement('div');ghost.className='arcade-return-button';ghost.setAttribute('aria-hidden','true');
 Object.assign(ghost.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});
 const copy=target.cloneNode(true);copy.classList.remove('arcade-origin-hidden');copy.removeAttribute('id');copy.tabIndex=-1;copy.disabled=true;
 ghost.append(copy);dialog.append(ghost);
 cabinet.inert=true;dialog.classList.add('arcade-closing');
 const finish=()=>{if(token===openSerial&&dialog.open&&closing)dialog.close()};
 cabinet.addEventListener('animationend',e=>{if(e.target===cabinet&&e.animationName==='arcade-cabinet-return')finish()});
 setTimeout(finish,950);
}
// The shaft is projected from one fixed pivot; only its free end moves.
const stickMotion=new WeakMap();
function poseStick(stick,x=0,y=0){
 const state=stickMotion.get(stick)||{frame:0,x:0,y:0};
 state.x=x;state.y=y;stickMotion.set(stick,state);
 const dy=40-y,angle=Math.atan2(x,dy)*180/Math.PI,length=Math.hypot(x,dy);
 stick.style.setProperty('--joy-x',x+'px');stick.style.setProperty('--joy-y',y+'px');
 stick.style.setProperty('--joy-angle',angle+'deg');stick.style.setProperty('--joy-length',length+'px');
}
function stopStick(stick){const state=stickMotion.get(stick);if(state?.frame){cancelAnimationFrame(state.frame);state.frame=0}}
function returnStick(stick){
 stopStick(stick);const state=stickMotion.get(stick);if(!state)return;
 if(reduce()){poseStick(stick,0,0);return}
 const x=state.x,y=state.y,start=performance.now();
 const tick=now=>{
  if(!stick.isConnected){state.frame=0;return}
  const t=Math.min(1,(now-start)/240);
  // Critically damped spring approximation, clamped to an exact rest position.
  const k=t===1?0:Math.exp(-7.5*t)*(1+7.5*t);
  poseStick(stick,x*k,y*k);
  state.frame=t<1?requestAnimationFrame(tick):0;
 };
 state.frame=requestAnimationFrame(tick);
}
function open(event){
 if(window.orchidWelcome?.ready===false)return false;
 if(dialog?.open||opening||closing)return true;
 originButton=event?.currentTarget?.closest?.('button')||document.activeElement?.closest?.('button')||document.querySelector('#orchid-shop-entry button');
 const from=originButton?.getBoundingClientRect();
 load();message='';tab='outfits';syncOutfitCursor();
 if(!dialog){dialog=document.createElement('dialog');dialog.id='orchid-shop-dialog';dialog.setAttribute('aria-label','街機商城');document.body.append(dialog);
 dialog.addEventListener('click',e=>{
  if(opening||closing)return;const button=e.target.closest('button');if(!button)return;
  if(button.dataset.arcadeNav){if(performance.now()>=joystickSuppressUntil)navigate(Number(button.dataset.arcadeNav));return}
  if(button.dataset.arcadeCategory){switchCategory(Number(button.dataset.arcadeCategory));return}
  if(button.hasAttribute('data-arcade-role')){toggleRole();return}
  if(button.hasAttribute('data-rename-buy')){if(!confirm('花費 100 嗨幣購買一張改名卡？'))return;const r=window.orchidProgress?.buyRenameCard();message=r?.ok?'已購買改名卡。':'嗨幣不足或無法儲存。';if(r?.ok)window.orchidSound?.sfx('confirm');render(true);return}
  if(button.hasAttribute('data-arcade-action')){if(tab==='rename')dialog.querySelector('.arcade-name-form')?.requestSubmit();else activate();return}
  if(button.dataset.shop==='close'){closeAnimated();return}
  if(button.dataset.shop==='back'){if(tab==='outfits')closeAnimated();else if(tab==='items')setTab('outfits');else setTab('items');return}
  if(['outfits','items'].includes(button.dataset.shop))setTab(button.dataset.shop);
 });
 dialog.addEventListener('submit',e=>{e.preventDefault();if(tab!=='rename')return;const input=dialog.querySelector('#shop-name'),checked=window.orchidWelcome?.validateName(input.value);if(!checked?.valid){dialog.querySelector('.arcade-status').textContent=checked?.reason==='long'?'暱稱最多 7 字。':'請輸入暱稱。';return}if(checked.name===window.orchidWelcome?.profile?.nickname){message='請輸入不同的暱稱。';render(true);return}if(!window.orchidProgress?.snapshot().renameCards){message='請先購買改名卡。';render(true);return}if(rename(checked.name)){setTab('items');message='改名卡使用成功！';window.orchidSound?.sfx('confirm');render(true)}else{message='改名失敗，請確認卡片及本機儲存。';render(true)}});
 dialog.addEventListener('keydown',e=>{
  if(opening||closing||e.target.matches('input,textarea'))return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')navigate(e.key==='ArrowLeft'?-1:1);else switchCategory(e.key==='ArrowUp'?1:-1)}
 });
 dialog.addEventListener('pointerdown',e=>{
  const stick=e.target.closest('.joy-stick');if(!stick||opening||closing||e.button>0)return;
  e.preventDefault();window.orchidSound?.sfx('joyDown');stopStick(stick);poseStick(stick,0,0);stick.setPointerCapture?.(e.pointerId);stick.classList.add('joy-dragging');joy={id:e.pointerId,x:e.clientX,y:e.clientY,stick,dx:0,dy:0};
 });
 dialog.addEventListener('pointermove',e=>{
  if(!joy||joy.id!==e.pointerId)return;
  joy.dx=e.clientX-joy.x;joy.dy=e.clientY-joy.y;
  const d=Math.hypot(joy.dx,joy.dy)||1,k=Math.min(1,30/d);
  poseStick(joy.stick,joy.dx*k*.68,joy.dy*k*.42);
 });
 const release=(e,cancel)=>{if(!joy||joy.id!==e.pointerId)return;const j=joy;joy=null;j.stick.classList.remove('joy-dragging');returnStick(j.stick);if(cancel)return;window.orchidSound?.sfx('joyReturn');
  if(Math.max(Math.abs(j.dx),Math.abs(j.dy))>=12){joystickSuppressUntil=performance.now()+250;if(Math.abs(j.dx)>=Math.abs(j.dy))navigate(j.dx<0?-1:1);else switchCategory(j.dy<0?1:-1)}
 };
 dialog.addEventListener('pointerup',e=>release(e,false));dialog.addEventListener('pointercancel',e=>release(e,true));dialog.addEventListener('lostpointercapture',e=>release(e,true));
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeAnimated()});
 dialog.addEventListener('close',()=>{openSerial++;opening=false;closing=false;joy=null;dialog.classList.remove('arcade-opening','arcade-closing');dialog.querySelector('.arcade-morph')?.remove();dialog.querySelector('.arcade-return-button')?.remove();document.documentElement.classList.remove('arcade-active');window.orchidSound?.sync();originButton?.classList.remove('arcade-origin-hidden');if(originButton?.isConnected)originButton.focus({preventScroll:true})});
 }
 buildCabinet();document.documentElement.classList.add('arcade-active');dialog.showModal();window.orchidSound?.sync();window.orchidSound?.sfx('shopOpen');render();transition(from);return true;
}

load();
const entry=document.getElementById('orchid-shop-entry');
if(entry){entry.innerHTML='<button type="button" class="shop-entry-button"><span class="shop-bag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="14" rx="4"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg></span><span><strong>商城</strong><small>玩偶服 · 道具 · 頭像</small></span><span class="shop-entry-tag">'+FREE+'</span><span aria-hidden="true">›</span></button>';entry.querySelector('button').onclick=open}
window.orchidShop={open,avatarHTML,rename,changeAvatar,changeFrame,chooseOutfit,snapshot:()=>({...cosmetic})};
})();