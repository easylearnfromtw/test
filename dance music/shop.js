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
const items=[['rename','改名卡','更換本次遊玩暱稱'],['avatar','改頭像卡','選擇專屬預設頭像'],['frame','頭像框','替頭像加上收藏外框']];
function render(){
 if(!dialog?.open)return;
 const p=window.orchidProgress?.snapshot(),w=window.orchidWardrobe,selected=w?.selected(role==='main'?0:1);
 dialog.innerHTML='<div class="shop-heading"><h2>商城</h2><button type="button" data-shop="close" aria-label="關閉商城">×</button></div><div class="shop-balance"><span>嗨幣餘額</span><b><span class="hi-coin" aria-hidden="true">H</span> '+(p?.coins||0).toLocaleString('zh-TW')+'</b></div><div class="shop-tabs"><button data-shop="outfits" aria-pressed="'+(tab==='outfits')+'">玩偶服</button><button data-shop="items" aria-pressed="'+(tab!=='outfits')+'">道具</button></div>'+
 (tab==='outfits'?'<div class="shop-roles"><button data-role-shop="main" aria-pressed="'+(role==='main')+'">主舞者</button><button data-role-shop="backup" aria-pressed="'+(role==='backup')+'">副舞者</button></div><div class="shop-grid">'+(w?.items()||[]).map(o=>'<button class="shop-product" data-outfit-shop="'+o.id+'" aria-pressed="'+(selected===o.id)+'"><span class="shop-art">'+artMarkup(o.art,o.id)+'</span><strong>'+o.name+'</strong><small class="shop-free">'+(window.orchidProgress?.betaFree?FREE:o.owned?'已擁有':o.price+' 嗨幣')+'</small><span class="shop-action">'+(selected===o.id?'✓ 已穿戴':o.owned?'穿戴':'購買')+'</span></button>').join('')+'</div>':
 tab==='items'?'<div class="shop-items">'+items.map(([id,name,desc])=>'<button class="shop-item" data-shop="'+id+'"><span class="shop-item-icon">'+icon(id)+'</span><span><strong>'+name+'</strong><small>'+desc+'</small><small class="shop-free">'+FREE+'</small></span><span class="shop-chevron">›</span></button>').join('')+'</div>':
 tab==='rename'?'<button data-shop="items" class="shop-back">‹ 返回道具</button><form class="shop-form"><h3>改名卡</h3><label for="shop-name">新的暱稱（最多 7 字）</label><input id="shop-name" autocomplete="off" required placeholder="輸入新的暱稱"><small>暱稱僅在本次遊玩期間使用。</small><button type="submit" class="shop-use">'+FREE+' · 使用</button></form>':
 '<button data-shop="items" class="shop-back">‹ 返回道具</button><h3>'+(tab==='avatar'?'選擇頭像':'選擇頭像框')+'</h3><div class="shop-grid shop-options">'+(tab==='avatar'?avatars:frames).map(o=>'<button class="shop-product" data-choice="'+o.id+'" aria-pressed="'+(cosmetic[tab]===o.id)+'">'+(tab==='avatar'?avatarHTML(o.id,cosmetic.frame):avatarHTML(cosmetic.avatar,o.id))+'<strong>'+o.name+'</strong><small class="shop-free">'+FREE+'</small><span class="shop-action">'+(cosmetic[tab]===o.id?'✓ 使用中':'使用')+'</span></button>').join('')+'</div>')+'<p class="shop-message" role="status" aria-live="polite"></p>';
 dialog.querySelector('.shop-message').textContent=message;
 const input=dialog.querySelector('#shop-name');if(input)input.value=window.orchidWelcome?.profile?.nickname||'';
}
function open(){
 if(window.orchidWelcome?.ready===false)return false;
 load();message='';tab='outfits';
 if(!dialog){dialog=document.createElement('dialog');dialog.id='orchid-shop-dialog';dialog.setAttribute('aria-label','商城');document.body.append(dialog);
 dialog.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.dataset.roleShop){role=button.dataset.roleShop;message='';render();return}
  if(button.dataset.outfitShop){message=chooseOutfit(button.dataset.outfitShop)?'已穿戴玩偶服':'未完成購買或穿戴。';render();return}
  if(button.dataset.choice){const ok=tab==='avatar'?changeAvatar(button.dataset.choice):changeFrame(button.dataset.choice);message=ok?'已套用':'已套用於本次遊玩，無法保存本機設定。';render();return}
  const key=button.dataset.shop;if(key==='close'){dialog.close();return}
  if(['outfits','items','rename','avatar','frame'].includes(key)){tab=key;message='';render()}
 });
 dialog.addEventListener('submit',e=>{e.preventDefault();if(tab!=='rename')return;const input=dialog.querySelector('#shop-name'),checked=window.orchidWelcome?.validateName(input.value);if(!checked?.valid){dialog.querySelector('.shop-message').textContent=checked?.reason==='long'?'暱稱最多 7 字。':'請輸入暱稱。';return}if(rename(checked.name)){tab='items';message='改名卡使用成功！';render()}});
 }
 if(!dialog.open)dialog.showModal();render();return true;
}
load();
const entry=document.getElementById('orchid-shop-entry');
if(entry){entry.innerHTML='<button type="button" class="shop-entry-button"><span class="shop-bag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="14" rx="4"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg></span><span><strong>商城</strong><small>玩偶服 · 道具 · 頭像</small></span><span class="shop-entry-tag">'+FREE+'</span><span aria-hidden="true">›</span></button>';entry.querySelector('button').onclick=open}
window.orchidShop={open,avatarHTML,rename,changeAvatar,changeFrame,chooseOutfit,snapshot:()=>({...cosmetic})};
})();