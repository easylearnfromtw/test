(()=>{
'use strict';
const KEY='orchidonWardrobeV1';
const preview='<img class="milkfrog-photo" src="milkfrog-preview.webp" width="632" height="1264" alt="奶蛙套裝" decoding="async">';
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
 function limb(first,second,tip,size,kind,s){
  first.clear();second.clear();tip.clear();
  // A single continuous fabric mesh runs from the hidden attachment to the
  // rounded fingertip or toe. No individual elbow, knee, glove or shoe meshes.
  const skin=egg(root,yellow,0,0,0,1,1,1);
  skin.geometry=new Sphere(1,28,40);owned.push(skin.geometry);skin.frustumCulled=false;
  const fabric=skin.material.clone();fabric.color.setHex(0xffffff);fabric.vertexColors=true;fabric.roughness=1;skin.material=fabric;owned.push(fabric);
  const p=skin.geometry.attributes.position,rest=Float32Array.from(p.array),col=new Float32Array(p.count*3),gold=base.clone().setHex(yellow),glove=base.clone().setHex(olive);
  const v=()=>first.position.clone().set(0,0,0);
  const a=v(),b=v(),c=v(),d=v(),tangent=v(),axisX=v(),axisZ=v(),prevAxis=v(),local=v(),toe=v(),ankle=v(),inverse=body.quaternion.clone();
  const ringsMap=new Map();
  for(let i=0;i<p.count;i++){
   const t=clamp((rest[i*3+1]+1)/2),key=Math.round(t*100000);
   if(!ringsMap.has(key))ringsMap.set(key,{t,ids:[],center:v()});ringsMap.get(key).ids.push(i);
   const k=smooth((t-(kind==='arm'?.76:.78))/.15);
   col[3*i]=gold.r+(glove.r-gold.r)*k;col[3*i+1]=gold.g+(glove.g-gold.g)*k;col[3*i+2]=gold.b+(glove.b-gold.b)*k;
  }
  skin.geometry.setAttribute('color',new p.constructor(col,3));
  const rings=[...ringsMap.values()].sort((a,b)=>a.t-b.t);
  function toLocal(point){return local.copy(point).sub(body.position).applyQuaternion(inverse)}
  function toRoot(point){return point.applyQuaternion(body.quaternion).add(body.position)}
  function safeRadius(y,pad){return Math.max(radiusY(y-pad),radiusY(y-pad*.5),radiusY(y),radiusY(y+pad*.5),radiusY(y+pad))+pad/depth}
  function armPose(point){toLocal(point);return {angle:clamp(Math.atan2(local.z/depth,Math.max(.18,s*local.x)),-.15,.96),y:clamp(local.y,-.40,.31)}}
  function cubic(t,out){const k=1-t;out.copy(a).multiplyScalar(k*k*k).addScaledVector(b,3*k*k*t).addScaledVector(c,3*k*t*t).addScaledVector(d,t*t*t)}
  function profile(t){
   // Broad sleeves with gradual taper: no abrupt joint bulges, cuffs or separate hands.
   const cap=Math.sqrt(Math.max(0,1-Math.pow(2*t-1,10)));
   return size*cap*(kind==='arm'?1.04-.31*t:1.04-.46*t+.16*Math.exp(-((t-.87)**2)/.012));
  }
  updates.push(()=>{
   inverse.copy(body.quaternion).invert();
   if(kind==='arm'){
    const hand=armPose(tip.position),elbow=armPose(second.position);
    const angleEnd=clamp(hand.angle*.75+elbow.angle*.25,-.15,.96),yEnd=clamp(hand.y*.78+elbow.y*.22-.08,-.46,.24);
    for(const ring of rings){
     const {t,center}=ring;ring.rad=profile(t);
     const angle=angleEnd*smooth(t),y=.72+(yEnd-.72)*t;
     const pad=ring.rad+.045;
     const surface=safeRadius(y,pad);
     // The upper sleeve is sewn into the suit; the remaining fabric follows
     // the inflated outer surface, never taking a chord through the belly.
     const join=smooth(t/.23),rr=radiusY(y)*.77*(1-join)+surface*join;
     center.set(s*rr*Math.cos(angle),y,depth*rr*Math.sin(angle)+.025);toRoot(center);
    }
   }else{
    a.set(s*.335,-.32,.025);toRoot(a);
    ankle.copy(tip.position);ankle.x=s*Math.max(.30,s*ankle.x);ankle.y=Math.max(.17,ankle.y);
    toe.set(0,0,.28).applyQuaternion(tip.quaternion);d.copy(ankle).add(toe);d.x=s*Math.max(.30,s*d.x);d.y=Math.max(.17,d.y);
    b.copy(a).lerp(second.position,.60);b.x=s*Math.max(.31,s*b.x);b.y=Math.max(.21,b.y);
    c.copy(ankle);c.y=Math.max(.17,c.y+.04);
    for(const ring of rings){const {t,center}=ring;ring.rad=profile(t);cubic(t,center);center.y=Math.max(ring.rad+.025,center.y)}
   }
   // Parallel transport the cross-section so it cannot flip at the elbow or knee.
   prevAxis.set(0,0,0);
   for(let j=0;j<rings.length;j++){
    const {center,ids,t,rad}=rings[j];
    tangent.copy(rings[Math.min(j+1,rings.length-1)].center).sub(rings[Math.max(j-1,0)].center);
    if(tangent.lengthSq()<1e-10)tangent.set(0,-1,0);tangent.normalize();
    if(j===0){axisX.set(1,0,0);if(Math.abs(tangent.x)>.90)axisX.set(0,0,1)}else axisX.copy(prevAxis);
    axisX.addScaledVector(tangent,-axisX.dot(tangent));
    if(axisX.lengthSq()<1e-10){axisX.set(0,0,1);axisX.addScaledVector(tangent,-axisX.dot(tangent))}
    axisX.normalize();prevAxis.copy(axisX);axisZ.crossVectors(axisX,tangent).normalize();
    const denom=Math.sqrt(Math.max(0,1-(2*t-1)**2));
    for(const i of ids){
     const x=denom>1e-6?rest[i*3]/denom*rad:0,z=denom>1e-6?rest[i*3+2]/denom*rad:0;
     p.setXYZ(i,center.x+axisX.x*x+axisZ.x*z,center.y+axisX.y*x+axisZ.y*z,center.z+axisX.z*x+axisZ.z*z);
    }
   }
   p.needsUpdate=true;skin.geometry.computeVertexNormals();
   // Sphere UVs duplicate the seam. Average their normals to remove the
   // artificial seam highlight, including the rounded tips.
   const normal=skin.geometry.attributes.normal;
   for(const {ids} of rings){
    const firstId=ids[0],lastId=ids[ids.length-1];
    if(ids.length<2)continue;
    if(firstId===lastId)continue;
    const nx=normal.getX(firstId)+normal.getX(lastId),ny=normal.getY(firstId)+normal.getY(lastId),nz=normal.getZ(firstId)+normal.getZ(lastId),len=Math.hypot(nx,ny,nz)||1;
    normal.setXYZ(firstId,nx/len,ny/len,nz/len);normal.setXYZ(lastId,nx/len,ny/len,nz/len);
   }
   normal.needsUpdate=true;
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