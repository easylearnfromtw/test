(()=>{
'use strict';
const KEY='orchidonWardrobeV1';
const preview='<svg viewBox="0 0 110 132" aria-hidden="true"><defs><radialGradient id="milkfrog-g" cx=".32" cy=".22" r=".85"><stop stop-color="#fff0a2"/><stop offset=".65" stop-color="#edbd45"/><stop offset="1" stop-color="#ce932a"/></radialGradient><linearGradient id="milkfrog-b" x2=".4" y2="1"><stop stop-color="#fff1c0"/><stop offset="1" stop-color="#edcf85"/></linearGradient></defs><ellipse cx="55" cy="124" rx="34" ry="4" fill="#a89a7e" opacity=".2"/><g fill="url(#milkfrog-g)"><path d="M31 94Q26 109 39 120L46 120Q51 105 49 94Z"/><path d="M61 94Q59 112 70 121L77 119Q83 107 79 92Z"/><path d="M55 7C75 7 84 25 85 48C101 69 100 91 86 101C74 112 35 112 23 97C9 81 18 61 31 44C28 25 35 7 55 7Z"/></g><ellipse cx="55" cy="75" rx="29" ry="32" fill="url(#milkfrog-b)"/><g fill="#778255"><ellipse cx="36" cy="120" rx="12" ry="5"/><ellipse cx="76" cy="120" rx="12" ry="5"/></g><g stroke="#ddb040" stroke-width="13" stroke-linecap="round" fill="none"><path d="M30 53Q17 71 38 79"/><path d="M80 53Q94 70 72 79"/></g><g fill="#898044"><ellipse cx="38" cy="79" rx="9" ry="6" transform="rotate(20 38 79)"/><ellipse cx="72" cy="79" rx="9" ry="6" transform="rotate(-20 72 79)"/></g><g fill="#a9bd83"><circle cx="40" cy="25" r="9"/><circle cx="69" cy="25" r="9"/></g><g fill="#161a16"><circle cx="41" cy="26" r="5.8"/><circle cx="68" cy="26" r="5.8"/></g><g fill="#fff" opacity=".8"><circle cx="39" cy="23" r="1.5"/><circle cx="66" cy="23" r="1.5"/></g><path d="M47 40Q55 42 63 40" fill="none" stroke="#765c35" stroke-width="1.8" stroke-linecap="round"/></svg>';
const original='<svg viewBox="0 0 110 132" aria-hidden="true"><circle cx="55" cy="23" r="12" fill="#83777b"/><path d="M43 20Q42 7 55 8Q69 8 68 22L61 17L48 22Z" fill="#252330"/><path d="M42 42L23 71M68 42L87 71" stroke="#252330" stroke-width="13" stroke-linecap="round"/><path d="M42 36Q55 32 68 36L74 76Q55 85 36 76Z" fill="#252330"/><path d="M44 76L35 114M65 76L76 114" stroke="#252330" stroke-width="16" stroke-linecap="round"/><path d="M39 58H71" stroke="#f35d50" stroke-width="4"/><path d="M26 120H41M69 120H84" stroke="#55505b" stroke-width="10" stroke-linecap="round"/></svg>';
const catalog={default:{name:'經典套裝',art:original},milkfrog:{name:'奶蛙套裝',art:preview,model:milkfrog}};
const valid=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(catalog,id);
let state={main:'default',backup:'default'},role='main',revision=0;
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['main','backup'])if(valid(saved?.[k]))state[k]=saved[k]}catch{}
function selected(side){return state[side===0?'main':'backup']}
function choose(who,id){
 if((who!=='main'&&who!=='backup')||!valid(id))return false;
 if(state[who]!==id){state={...state,[who]:id};revision++}
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
 return true;
}
function snapshot(){return {main:state.main,backup:state.backup,revision}}
function applyModel(side,rig,egg){
 const id=selected(side),outfit=catalog[id],actor=rig.torso.parent.parent;
 if(outfit?.model)outfit.model(rig,egg);
 actor.userData.orchidOutfit=id;
 return id;
}
function milkfrog({torso,head,legs,arms},egg){
 const yellow=0xf1c84d,cream=0xffe6a1,olive=0x91834a,green=0xb3c887,black=0x171c17,mouth=0x79613e;
 const body=torso.parent,root=body.parent;
 torso.clear();head.clear();torso.scale.x=1;
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mid=.37,height=1.08,depth=.88;
 // Full, gently domed hood: widen the upper cap instead of tapering it to a cone.
 function radius(u){const lower=(.81-.15*u)*Math.sqrt(Math.max(0,1-u*u));const dome=.625*Math.sqrt(Math.max(0,1-(Math.max(0,u-.43)/.57)**2));const k=smooth((u-.12)/.31);return lower*(1-k)+dome*k}
 function radiusY(y){return radius(clamp((y-mid)/height,-1,1))}
 function front(y,x){const r=radiusY(y);return depth*Math.sqrt(Math.max(0,r*r-x*x))}
 const shell=egg(torso,yellow,0,0,0,1,1,1),Sphere=shell.geometry.constructor;
 shell.geometry=new Sphere(1,64,48);
 const pos=shell.geometry.attributes.position,colors=new Float32Array(pos.count*3);
 const material=shell.material.clone(),base=material.color.clone().setHex(yellow),belly=base.clone().setHex(cream);
 for(let i=0;i<pos.count;i++){
  const u=pos.getY(i),x=pos.getX(i),z=pos.getZ(i),y=mid+height*u;
  const radial=Math.sqrt(Math.max(0,1-u*u)),scale=radial>1e-7?radius(u)/radial:0;
  pos.setXYZ(i,x*scale,y,z*scale*depth);
  const d=(Math.atan2(x,z)/1.12)**2+((y-.045)/.72)**2,k=1-smooth((d-.91)/.15);
  colors[i*3]=base.r+(belly.r-base.r)*k;colors[i*3+1]=base.g+(belly.g-base.g)*k;colors[i*3+2]=base.b+(belly.b-base.b)*k;
 }
 pos.needsUpdate=true;shell.geometry.setAttribute('color',new pos.constructor(colors,3));shell.geometry.computeVertexNormals();shell.geometry.computeBoundingSphere();
 material.color.setHex(0xffffff);material.vertexColors=true;material.roughness=.96;shell.material=material;
 for(const s of [-1,1]){
  const x=s*.246,y=1.12,z=front(y,x);
  const eye=egg(torso,green,x,y,z+.025,.122,.127,.064);eye.rotation.y=s*.39;
  const pupil=egg(torso,black,x+s*.020,y,z+.078,.074,.080,.031);pupil.rotation.y=s*.39;
  egg(torso,0xffffff,x+s*.020-.019,y+.029,z+.108,.015,.015,.009);
 }
 egg(torso,mouth,0,.91,front(.91,0)+.014,.126,.010,.019);
 const updates=[],owned=[shell.geometry,material];
 root.userData.orchidDispose=()=>owned.forEach(resource=>resource.dispose());
 function limb(first,second,tip,radius,kind,s){
  first.clear();second.clear();tip.clear();
  const skin=egg(root,yellow,0,0,0,1,1,1);skin.geometry=new Sphere(1,20,24);owned.push(skin.geometry);skin.frustumCulled=false;
  const end=new tip.constructor();root.add(end);
  if(kind==='leg')egg(end,olive,0,-.018,.105,.205,.117,.293);
  else{egg(end,olive,0,.070,.012,.119,.146,.085);egg(end,olive,-s*.076,.045,.025,.062,.079,.067)}
  const p=skin.geometry.attributes.position,rest=Float32Array.from(p.array);
  const v=()=>first.position.clone().set(0,0,0);
  const a=v(),b=v(),c=v(),before=v(),after=v(),tangent=v(),axisX=v(),axisZ=v(),ref=v(),local=v(),anchor=v(),inverse=body.quaternion.clone();
  const armPose=p=>{toLocal(p);return {angle:clamp(Math.atan2(local.z/depth,Math.max(.18,s*local.x)),-.32,.91),y:clamp(local.y,-.38,.89)}};
  const smoothRadius=(y,pad)=>Math.max(radiusY(y-pad),radiusY(y-pad*.5),radiusY(y),radiusY(y+pad*.5),radiusY(y+pad)) + pad/depth;
  const ringsMap=new Map();
  for(let i=0;i<p.count;i++){
   const t=clamp((rest[i*3+1]+1)/2),key=Math.round(t*100000);
   if(!ringsMap.has(key))ringsMap.set(key,{t,ids:[],center:v()});ringsMap.get(key).ids.push(i);
  }
  const rings=[...ringsMap.values()].sort((a,b)=>a.t-b.t);
  function toLocal(point){return local.copy(point).sub(body.position).applyQuaternion(inverse)}
  function toRoot(point){return point.applyQuaternion(body.quaternion).add(body.position)}
  function clearBody(point,padding,t){
   toLocal(point);
   // Each sleeve leaves its own side of the shell, never crosses through it.
   const sideMin=kind==='arm'?.21:.24;
   local.x=s*Math.max(sideMin,s*local.x);
   if(kind==='leg'&&t>.20)local.y=Math.min(local.y,-.33-.10*t);
   // Inflate the shell by the sleeve radius, including its rounded top/bottom.
   const y=local.y,u=(y-mid)/height;
   if(Math.abs(u)<1+padding/height){
    const closest=clamp(u,-.999,.999);
    const edge=radiusY(mid+height*closest);
    const verticalGap=Math.max(0,Math.abs(y-mid)-height);
    const extra=Math.sqrt(Math.max(0,padding*padding-verticalGap*verticalGap));
    const required=edge+extra,rad=Math.hypot(local.x,local.z/depth);
    if(rad<required&&rad>1e-6){
     const scale=required/rad;local.x*=scale;local.z*=scale;
    }
   }
   point.copy(local);toRoot(point);
   // The standing stage is at y=0 in actor-local coordinates.
   if(t>.1)point.y=Math.max(point.y,kind==='leg'?.105:.11+padding*.6);
   return point;
  }
  function path(t,out){
   if(t<.32)out.copy(a).lerp(before,t/.32);
   else if(t>.68)out.copy(after).lerp(c,(t-.68)/.32);
   else{const u=(t-.32)/.36,k=1-u;out.copy(before).multiplyScalar(k*k).addScaledVector(b,2*k*u).addScaledVector(after,u*u)}
  }
  updates.push(()=>{
   inverse.copy(body.quaternion).invert();
   // Anchor arms to the side of the actual costume and legs to its lower edge.
   const ay=kind==='arm'?.68:-.44,ax=kind==='arm'?radiusY(ay)*.92:.34;
   anchor.set(s*ax,ay,.025);a.copy(anchor);toRoot(a);
   b.copy(second.position);c.copy(tip.position);
   clearBody(b,radius*.90,.5);clearBody(c,kind==='arm'?.20:.19,1);
   if(kind==='leg'){
    c.y=Math.max(.14,c.y);
    c.x=s*Math.max(.29,s*c.x);
   }
   before.copy(a).lerp(b,.68);after.copy(b).lerp(c,.32);
   const elbowPose=kind==='arm'?armPose(second.position):null,handPose=kind==='arm'?armPose(tip.position):null;
   for(const ring of rings){
    const {t,center}=ring;path(t,center);
    const taper=kind==='leg'?1.05-.43*t:1.03-.28*t;
    const cap=Math.sqrt(Math.max(0,1-Math.pow(2*t-1,8)));
    ring.rad=radius*taper*cap;
    if(kind==='arm'){
     // Surface-following sleeves: keep the entire tube and mitten outside the torso.
     const k=smooth(t),midBend=4*t*(1-t),angle=handPose.angle*k+(.55*elbowPose.angle-.275*handPose.angle)*midBend;
     const y=.68+(handPose.y-.68)*k+(.50*elbowPose.y-.25*(.68+handPose.y))*midBend;
     const pad=(ring.rad+.07)*smooth(t/.16)+.27*smooth((t-.67)/.33);
     const rr=t===0?radiusY(y)*.92:smoothRadius(y,pad);
     center.set(s*rr*Math.cos(angle),y,depth*rr*Math.sin(angle)+.025);toRoot(center);
    }else if(t>0)clearBody(center,(ring.rad+.028)*smooth(t/.24),t);
   }
   end.position.copy(rings[rings.length-1].center);
   if(kind==='leg')end.quaternion.copy(tip.quaternion);
   else{
    tangent.copy(end.position).sub(rings[rings.length-3].center);
    if(tangent.lengthSq()>1e-8){ref.set(0,1,0);end.quaternion.setFromUnitVectors(ref,tangent.normalize())}else end.quaternion.copy(tip.quaternion);
   }
   for(let j=0;j<rings.length;j++){
    const {center,ids,t,rad}=rings[j];
    tangent.copy(rings[Math.min(j+1,rings.length-1)].center).sub(rings[Math.max(j-1,0)].center);
    if(tangent.lengthSq()<1e-8)tangent.set(0,-1,0);tangent.normalize();
    ref.set(0,0,1);if(Math.abs(tangent.z)>.94)ref.set(1,0,0);
    axisX.crossVectors(tangent,ref).normalize();axisZ.crossVectors(axisX,tangent).normalize();
    const denom=Math.sqrt(Math.max(0,1-(2*t-1)**2));
    for(const i of ids){
     const x=denom>1e-6?rest[i*3]/denom*rad:0,z=denom>1e-6?rest[i*3+2]/denom*rad:0;
     p.setXYZ(i,center.x+axisX.x*x+axisZ.x*z,center.y+axisX.y*x+axisZ.y*z,center.z+axisX.z*x+axisZ.z*z);
    }
   }
   p.needsUpdate=true;skin.geometry.computeVertexNormals();
  });
 }
 for(const {s,thigh,calf,shoe} of legs)limb(thigh,calf,shoe,.275,'leg',s);
 for(const {s,sleeve,fore,hand} of arms)limb(sleeve,fore,hand,.215,'arm',s);
 const updateWorld=root.updateMatrixWorld;
 const bound=body.position.clone();
 root.updateMatrixWorld=function(force){
  // During a stumble or fall the larger suit must stay above the floor.
  let bottom=Infinity;
  for(let j=0;j<pos.count;j+=3){bound.set(pos.getX(j),pos.getY(j),pos.getZ(j)).applyQuaternion(body.quaternion);bottom=Math.min(bottom,bound.y)}
  body.position.y=Math.max(body.position.y,.04-bottom);
  for(const update of updates)update();return updateWorld.call(this,force);
 };
}
const root=document.getElementById('orchid-wardrobe');
if(root){
 const shirt='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 3 6 1 11l5 2 2-3v11h8V10l2 3 5-2-2-5-5-3a4 4 0 0 1-8 0Z"/></svg>';
 root.innerHTML='<button type="button" class="wardrobe-fab" aria-label="開啟衣櫥" aria-expanded="false" aria-controls="wardrobe-panel">'+shirt+'</button><div class="wardrobe-backdrop" hidden></div><section id="wardrobe-panel" role="dialog" aria-modal="true" aria-label="衣櫥" hidden><div class="wardrobe-heading"><h2>衣櫥</h2><button type="button" class="wardrobe-close" aria-label="關閉衣櫥">×</button></div><div class="wardrobe-tabs" role="group" aria-label="選擇舞者"><button type="button" data-role="main">主舞者</button><button type="button" data-role="backup">副舞者</button></div><div class="wardrobe-items" role="group" aria-label="選擇服裝"></div><p class="wardrobe-summary" role="status" aria-live="polite"></p><button type="button" class="wardrobe-done">完成</button></section>';
 const fab=root.querySelector('.wardrobe-fab'),panel=root.querySelector('#wardrobe-panel'),backdrop=root.querySelector('.wardrobe-backdrop'),items=root.querySelector('.wardrobe-items');
 items.innerHTML=Object.entries(catalog).map(([id,o])=>'<button type="button" data-outfit="'+id+'"><span class="wardrobe-art">'+o.art+'</span><strong>'+o.name+'</strong><small class="wardrobe-check"></small></button>').join('');
 function paint(){
  root.querySelector('.wardrobe-summary').textContent='主舞者：'+catalog[state.main].name+'　副舞者：'+catalog[state.backup].name;
  root.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===role)));
  items.querySelectorAll('[data-outfit]').forEach(b=>{const on=state[role]===b.dataset.outfit;b.setAttribute('aria-pressed',String(on));b.querySelector('.wardrobe-check').textContent=on?'✓ 已穿戴':'穿戴'});
 }
 function setOpen(open,restore=true){
  panel.hidden=!open;backdrop.hidden=!open;fab.setAttribute('aria-expanded',String(open));
  if(open){paint();root.querySelector('[data-role="'+role+'"]')?.focus({preventScroll:true})}else if(restore)fab.focus({preventScroll:true});
 }
 fab.onclick=()=>setOpen(panel.hidden);
 backdrop.onclick=()=>setOpen(false);
 root.querySelector('.wardrobe-close').onclick=()=>setOpen(false);
 root.querySelector('.wardrobe-done').onclick=()=>setOpen(false);
 root.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;paint()});
 items.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{if(choose(role,b.dataset.outfit))paint()});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();setOpen(false)}else if(e.key==='Tab'&&!panel.hidden){const buttons=[...panel.querySelectorAll('button')],first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 const main=root.closest('main');
 if(main&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(main.hidden)setOpen(false,false)}).observe(main,{attributes:true,attributeFilter:['hidden']});
 paint();
}
function frameShot(shot,aspect,spread){
 if(state.main==='default'&&state.backup==='default')return shot;
 // Keep the full stage in frame in every pose, including slide close-ups.
 const a=Math.max(.15,aspect),wide=(2*spread+3.35)/a;
 return {...shot,height:Math.max(shot.height,4.85,wide),target:1.70,elevation:Math.max(-.15,Math.min(1.55,shot.elevation))};
}
window.orchidWardrobe={selected,choose,snapshot,applyModel,frameShot};
})();