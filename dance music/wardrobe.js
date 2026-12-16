(()=>{
'use strict';
const KEY='orchidonWardrobeV1';
const preview='<svg viewBox="0 0 110 132" aria-hidden="true"><defs><radialGradient id="milkfrog-g" cx=".32" cy=".22" r=".85"><stop stop-color="#fff0a2"/><stop offset=".65" stop-color="#edbd45"/><stop offset="1" stop-color="#ce932a"/></radialGradient><linearGradient id="milkfrog-b" x2=".4" y2="1"><stop stop-color="#fff1c0"/><stop offset="1" stop-color="#edcf85"/></linearGradient></defs><ellipse cx="55" cy="124" rx="34" ry="4" fill="#a89a7e" opacity=".2"/><g fill="url(#milkfrog-g)"><path d="M31 94Q26 109 39 120L46 120Q51 105 49 94Z"/><path d="M61 94Q59 112 70 121L77 119Q83 107 79 92Z"/><path d="M55 7C75 7 84 25 85 48C101 69 100 91 86 101C74 112 35 112 23 97C9 81 18 61 31 44C28 25 35 7 55 7Z"/></g><ellipse cx="55" cy="75" rx="29" ry="32" fill="url(#milkfrog-b)"/><g fill="#778255"><ellipse cx="36" cy="120" rx="12" ry="5"/><ellipse cx="76" cy="120" rx="12" ry="5"/></g><g stroke="#ddb040" stroke-width="13" stroke-linecap="round" fill="none"><path d="M30 53Q17 71 38 79"/><path d="M80 53Q94 70 72 79"/></g><g fill="#898044"><ellipse cx="38" cy="79" rx="9" ry="6" transform="rotate(20 38 79)"/><ellipse cx="72" cy="79" rx="9" ry="6" transform="rotate(-20 72 79)"/></g><g fill="#a9bd83"><circle cx="40" cy="25" r="9"/><circle cx="69" cy="25" r="9"/></g><g fill="#161a16"><circle cx="41" cy="26" r="5.8"/><circle cx="68" cy="26" r="5.8"/></g><g fill="#fff" opacity=".8"><circle cx="39" cy="23" r="1.5"/><circle cx="66" cy="23" r="1.5"/></g><path d="M47 40Q55 42 63 40" fill="none" stroke="#765c35" stroke-width="1.8" stroke-linecap="round"/></svg>';
const original='<svg viewBox="0 0 110 132" aria-hidden="true"><circle cx="55" cy="23" r="12" fill="#83777b"/><path d="M43 20Q42 7 55 8Q69 8 68 22L61 17L48 22Z" fill="#252330"/><path d="M42 42L23 71M68 42L87 71" stroke="#252330" stroke-width="13" stroke-linecap="round"/><path d="M42 36Q55 32 68 36L74 76Q55 85 36 76Z" fill="#252330"/><path d="M44 76L35 114M65 76L76 114" stroke="#252330" stroke-width="16" stroke-linecap="round"/><path d="M39 58H71" stroke="#f35d50" stroke-width="4"/><path d="M26 120H41M69 120H84" stroke="#55505b" stroke-width="10" stroke-linecap="round"/></svg>';
const catalog={default:{name:'經典套裝',art:original},milkfrog:{name:'奶蛙套裝',art:preview,model:milkfrog}};
let state={main:'default',backup:'default'},role='main';
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['main','backup'])if(Object.hasOwn(catalog,saved[k]))state[k]=saved[k]}catch{}
function selected(side){return state[side===0?'main':'backup']}
function applyModel(side,rig,egg){const outfit=catalog[selected(side)];if(outfit?.model)outfit.model(rig,egg)}
function milkfrog({torso,head,legs,arms},egg){
 const yellow=0xf1c84d,cream=0xffe6a1,olive=0x91834a,green=0xb3c887,black=0x171c17,mouth=0x79613e;
 torso.clear();head.clear();torso.scale.x=1;
 // Pear-shaped padded body, cream belly and a seamless rounded hood.
 egg(torso,yellow,0,.11,0,.77,.95,.56);
 egg(torso,yellow,0,.75,-.015,.51,.72,.46);
 egg(torso,cream,0,.08,.38,.56,.70,.22);
 egg(head,yellow,0,-.02,.025,.44,.48,.42);
 for(const s of [-1,1]){
  egg(head,green,s*.235,.12,.345,.127,.137,.079);
  egg(head,black,s*.235,.12,.411,.079,.083,.034);
  egg(head,0xffffff,s*.235-.024,.151,.44,.019,.019,.009);
 }
 egg(head,yellow,0,-.12,.35,.22,.12,.13);
 egg(head,mouth,0,-.184,.448,.141,.013,.025);
 // Replace meshes without replacing the skeleton or timing.
 for(const {thigh,calf,shoe} of legs){
  thigh.clear();calf.clear();shoe.clear();
  egg(thigh,yellow,0,.44,0,.26,.64,.255);
  egg(calf,yellow,0,.35,0,.207,.58,.205);
  egg(shoe,olive,0,-.025,.10,.18,.13,.28);
  for(let j=-1;j<=1;j++)egg(shoe,olive,j*.102,-.029,.29,.078,.068,.10);
 }
 for(const {sleeve,fore,hand} of arms){
  sleeve.clear();fore.clear();hand.clear();
  egg(sleeve,yellow,0,.43,0,.23,.63,.22);
  egg(fore,yellow,0,.40,0,.19,.59,.19);
  egg(hand,olive,0,.07,0,.104,.14,.07);
  for(let j=-1;j<=1;j++)egg(hand,olive,j*.065,.16,0,.041,.075,.044);
 }
}
const root=document.getElementById('orchid-wardrobe');
if(root){
 root.innerHTML='<details><summary><span class="wardrobe-title"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 3 6 1 11l5 2 2-3v11h8V10l2 3 5-2-2-5-5-3a4 4 0 0 1-8 0Z"/></svg>衣櫥</span><span class="wardrobe-summary"></span><span class="wardrobe-chevron" aria-hidden="true">⌄</span></summary><div class="wardrobe-body"><div class="wardrobe-tabs" role="group" aria-label="選擇舞者"><button type="button" data-role="main">主舞者</button><button type="button" data-role="backup">副舞者</button></div><div class="wardrobe-items" role="group" aria-label="選擇服裝"></div></div></details>';
 function paint(){
  root.querySelector('.wardrobe-summary').textContent='主 '+catalog[state.main].name+' · 副 '+catalog[state.backup].name;
  root.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===role)));
  const items=root.querySelector('.wardrobe-items');
  if(!items.children.length)items.innerHTML=Object.entries(catalog).map(([id,o])=>'<button type="button" data-outfit="'+id+'"><span class="wardrobe-art">'+o.art+'</span><strong>'+o.name+'</strong><small class="wardrobe-check"></small></button>').join('');
  items.querySelectorAll('[data-outfit]').forEach(b=>{const on=state[role]===b.dataset.outfit;b.setAttribute('aria-pressed',String(on));b.querySelector('.wardrobe-check').textContent=on?'✓ 已穿戴':'穿戴'});
 }
 root.addEventListener('click',e=>{
  const tab=e.target.closest('[data-role]'),item=e.target.closest('[data-outfit]');
  if(tab){role=tab.dataset.role;paint()}
  if(item&&Object.hasOwn(catalog,item.dataset.outfit)){state[role]=item.dataset.outfit;try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}paint()}
 });
 paint();
}
window.orchidWardrobe={selected,applyModel};
})();