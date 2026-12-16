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
 const root=torso.parent.parent;
 torso.clear();head.clear();torso.scale.x=1;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 // A single continuous pear-shaped fabric shell, including the hood.
 const shell=egg(torso,yellow,0,0,0,1,1,1);
 const Sphere=shell.geometry.constructor;
 shell.geometry=new Sphere(1,64,48);
 const pos=shell.geometry.attributes.position;
 const colors=new Float32Array(pos.count*3);
 const material=shell.material.clone(),base=material.color.clone().setHex(yellow),belly=base.clone().setHex(cream);
 for(let i=0;i<pos.count;i++){
  const u=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
  const y=.43+1.20*u;
  const r=(.75-.28*u)*(1-.08*Math.exp(-((u-.48)**2)/.035));
  pos.setXYZ(i,x*r,y,z*r*.82);
  const angle=Math.atan2(x,z);
  const d=(angle/1.12)**2+((y-.045)/.72)**2;
  const k=1-smooth((d-.91)/.15);
  colors[i*3]=base.r+(belly.r-base.r)*k;
  colors[i*3+1]=base.g+(belly.g-base.g)*k;
  colors[i*3+2]=base.b+(belly.b-base.b)*k;
 }
 pos.needsUpdate=true;
 shell.geometry.setAttribute('color',new pos.constructor(colors,3));
 shell.geometry.computeVertexNormals();shell.geometry.computeBoundingSphere();
 material.color.setHex(0xffffff);material.vertexColors=true;material.roughness=.96;shell.material=material;
 // Small soft facial features mounted directly on the hood, without a neck seam.
 for(const s of [-1,1]){
  const eye=egg(torso,green,s*.221,1.265,.300,.126,.133,.067);eye.rotation.y=s*.35;
  const pupil=egg(torso,black,s*.235,1.265,.355,.076,.082,.031);pupil.rotation.y=s*.35;
  egg(torso,0xffffff,s*.235-.019,1.294,.383,.015,.015,.009);
 }
 egg(torso,mouth,0,1.055,.415,.126,.011,.017);
 // A deformable fabric tube spans each entire limb. The hidden rig still
 // controls its pose, but there are no visible separate joint meshes.
 const updates=[];
 function limb(first,second,tip,radius,kind){
  first.clear();second.clear();tip.clear();
  const skin=egg(root,yellow,0,0,0,1,1,1);
  skin.geometry=new Sphere(1,24,24);
  skin.frustumCulled=false;
  const p=skin.geometry.attributes.position, rest=Float32Array.from(p.array);
  const v=()=>first.position.clone().set(0,0,0);
  const a=v(),b=v(),c=v(),before=v(),after=v(),center=v(),tangent=v(),axisX=v(),axisZ=v(),ref=v().set(0,0,1);
  const rings=new Map();
  for(let i=0;i<p.count;i++){
   const t=clamp((rest[i*3+1]+1)/2),key=Math.round(t*100000);
   if(!rings.has(key))rings.set(key,{t,ids:[]});
   rings.get(key).ids.push(i);
  }
  function path(t){
   if(t<.38){center.copy(a).lerp(before,t/.38);tangent.copy(before).sub(a)}
   else if(t>.62){center.copy(after).lerp(c,(t-.62)/.38);tangent.copy(c).sub(after)}
   else{
    const u=(t-.38)/.24,k=1-u;
    center.copy(before).multiplyScalar(k*k).addScaledVector(b,2*k*u).addScaledVector(after,u*u);
    tangent.copy(b).sub(before).multiplyScalar(k).addScaledVector(after,u).addScaledVector(b,-u);
   }
  }
  updates.push(()=>{
   b.copy(second.position);
   a.copy(first.position).lerp(b,kind==='leg'?-.32:-.23);
   c.copy(tip.position).lerp(b,kind==='leg'?-.11:-.10);
   before.copy(a).lerp(b,.77);after.copy(b).lerp(c,.23);
   for(const {t,ids} of rings.values()){
    path(t);if(tangent.lengthSq()<1e-8)tangent.copy(c).sub(a);
    if(tangent.lengthSq()<1e-8)tangent.set(0,-1,0);
    tangent.normalize();
    ref.set(0,0,1);if(Math.abs(tangent.z)>.94)ref.set(1,0,0);
    axisX.crossVectors(tangent,ref).normalize();axisZ.crossVectors(axisX,tangent).normalize();
    const taper=kind==='leg'?1.13-.47*t:1.02-.25*t;
    const cap=Math.sqrt(Math.max(0,1-Math.pow(2*t-1,8)));
    const rad=radius*taper*cap;
    const denom=Math.sqrt(Math.max(0,1-(2*t-1)**2));
    for(const i of ids){
     const x=denom>1e-6?rest[i*3]/denom*rad:0,z=denom>1e-6?rest[i*3+2]/denom*rad:0;
     p.setXYZ(i,center.x+axisX.x*x+axisZ.x*z,center.y+axisX.y*x+axisZ.y*z,center.z+axisX.z*x+axisZ.z*z);
    }
   }
   p.needsUpdate=true;skin.geometry.computeVertexNormals();
  });
 }
 for(const {thigh,calf,shoe} of legs){
  limb(thigh,calf,shoe,.29,'leg');
  // Rounded slippers, no separate toes or hard edges.
  egg(shoe,olive,0,-.018,.105,.205,.117,.293);
 }
 for(const {sleeve,fore,hand} of arms){
  limb(sleeve,fore,hand,.255,'arm');
  egg(hand,olive,0,.075,.012,.119,.157,.085);
  egg(hand,olive,-.078,.045,.025,.062,.079,.067);
 }
 // Three updates the scene's world matrices before uploading vertex buffers.
 // Update only this costume's fabric, retaining every existing dance pose.
 const updateWorld=root.updateMatrixWorld;
 root.updateMatrixWorld=function(force){
  for(const update of updates)update();
  return updateWorld.call(this,force);
 };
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