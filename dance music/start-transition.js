
(()=>{
'use strict';
let active=false;
function capture(el){
 if(!el||typeof el.getBoundingClientRect!=='function')return null;
 const r=el.getBoundingClientRect();
 if(r.width<=0||r.height<=0)return null;
 return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,radius:getComputedStyle(el).borderTopLeftRadius,el};
}
function play(origin,proceed){
 if(active)return true;
 if(typeof proceed!=='function'||!document.body||typeof Element.prototype.animate!=='function')return false;
 let layer,orb,face,previous,finished=false,watchdog;
 try{
  const r=origin||capture(document.querySelector('#deck [data-a="start"]'));
  layer=document.createElement('div');layer.id='orchid-start-transition';layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="start-orb"><span class="start-orb-face"><i></i><i></i></span></div>';
  if(typeof layer.showPopover==='function')layer.setAttribute('popover','manual');
  document.body.append(layer);
  if(layer.hasAttribute('popover')){try{layer.showPopover()}catch{layer.removeAttribute('popover')}}
  orb=layer.firstElementChild;face=orb.firstElementChild;
  const W=layer.clientWidth||innerWidth,H=layer.clientHeight||innerHeight;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const x=clamp(r?.x??W/2,0,W),y=clamp(r?.y??H*.65,0,H);
  const w=clamp(r?.w??160,44,W),h=clamp(r?.h??58,44,H),ball=Math.max(68,Math.min(108,h*1.23));
  const radius=r?.radius||'18px',red=getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#fa493b';
  const big=Math.ceil(Math.hypot(W,H)*1.25);
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shape=(left,top,width,height,borderRadius,backgroundColor,boxShadow,offset)=>({left:left+'px',top:top+'px',width:width+'px',height:height+'px',borderRadius,backgroundColor,boxShadow,offset});
  previous=r?.el;
  if(previous?.isConnected){previous.dataset.orchidStartOldVisibility=previous.style.visibility;previous.style.visibility='hidden'}
  active=true;
  function cleanup(){
   clearTimeout(watchdog);
   if(previous){previous.style.visibility=previous.dataset.orchidStartOldVisibility||'';delete previous.dataset.orchidStartOldVisibility}
   layer?.remove();active=false;
  }
  function reveal(){
   if(finished)return;finished=true;clearTimeout(watchdog);
   // Keep the game hidden beneath an opaque white cover until its initial
   // stage and countdown have been created by the original start function.
   Object.assign(orb.style,{left:'50%',top:'50%',width:big+'px',height:big+'px',borderRadius:'50%',backgroundColor:'#fff',boxShadow:'none'});
   face.style.display='none';
   try{proceed()}catch(err){console.error(err)}finally{
    const fade=layer.animate([{opacity:1},{opacity:0}],{duration:reduced?90:220,easing:'ease-out',fill:'forwards'});
    fade.finished.then(cleanup,cleanup);setTimeout(cleanup,400);
   }
  }
  const t=reduced?130:890;
  const shadow='0 8px 22px #fa493b33';
  const frames=reduced?[shape(x,y,w,h,radius,red,shadow,0),shape(W/2,H/2,big,big,'50%','#fff','none',1)]:[
   shape(x,y,w,h,radius,red,shadow,0),
   shape(x,y,ball*.91,ball*1.12,'49% 51% 53% 47% / 51% 49% 51% 49%',red,shadow,.24),
   shape(x,y-7,ball*1.24,ball*.88,'48% 52% 45% 55% / 53% 47% 53% 47%',red,shadow,.39),
   shape(x+(W/2-x)*.27,y+(H/2-y)*.27,ball*2.8,ball*1.9,'48% 52% 48% 52% / 51% 49% 51% 49%','#ff8b80','0 8px 24px #fa493b18',.57),
   shape(W/2,H/2,big*.72,big*.57,'47% 53% 50% 50% / 49% 51% 49% 51%','#ffe8e3','none',.79),
   shape(W/2,H/2,big,big,'50%','#fff','none',1)
  ];
  Object.assign(orb.style,frames[0]); 
  const anim=orb.animate(frames,{duration:t,easing:'cubic-bezier(.24,.72,.23,1)',fill:'forwards'});
  if(!reduced)face.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.4)',offset:0},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.24},{opacity:1,transform:'translate(-50%,-50%) scale(1.18,.85)',offset:.39},{opacity:1,transform:'translate(-50%,-50%) scale(1.65,1.2)',offset:.57},{opacity:0,transform:'translate(-50%,-50%) scale(2.8)',offset:.8},{opacity:0,offset:1}],{duration:t,fill:'forwards'});
  anim.finished.then(reveal,reveal);watchdog=setTimeout(reveal,t+300);return true;
 }catch(err){
  console.warn('Start transition unavailable',err);clearTimeout(watchdog);
  if(previous){previous.style.visibility=previous.dataset.orchidStartOldVisibility||'';delete previous.dataset.orchidStartOldVisibility}
  layer?.remove();active=false;return false;
 }
}
window.orchidStartTransition={capture,play,busy:()=>active};
})();
