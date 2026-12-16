(()=>{
'use strict';
let active=false;
function capture(el){
 if(!el||typeof el.getBoundingClientRect!=='function')return null;
 const r=el.getBoundingClientRect();if(r.width<=0||r.height<=0)return null;
 const css=getComputedStyle(el);
 return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,radius:css.borderTopLeftRadius,fill:css.backgroundColor,font:css.font,letterSpacing:css.letterSpacing,gap:css.gap,html:el.innerHTML,el};
}
function play(origin,proceed){
 if(active)return true;
 if(typeof proceed!=='function'||!document.body||typeof Element.prototype.animate!=='function')return false;
 let layer,previous,oldVisibility='',finished=false,cleaned=false,watchdog,fadeWatchdog;
 function cleanup(){
  if(cleaned)return;cleaned=true;clearTimeout(watchdog);clearTimeout(fadeWatchdog);
  if(previous)previous.style.visibility=oldVisibility;
  layer?.remove();active=false;
 }
 try{
  const r=origin||capture(document.querySelector('#deck [data-a="start"]'));
  layer=document.createElement('div');layer.id='orchid-start-transition';layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="start-pill"><div class="start-orb-label"></div></div><div class="start-orb"><div class="start-orb-sheen"></div><div class="start-orb-white"></div><span class="start-orb-face"><i></i><i></i><b></b></span></div><div class="start-white-cover"></div>';
  if(typeof layer.showPopover==='function')layer.setAttribute('popover','manual');
  document.body.append(layer);
  if(layer.hasAttribute('popover')){try{layer.showPopover()}catch{layer.removeAttribute('popover')}}
  const pill=layer.querySelector('.start-pill'),orb=layer.querySelector('.start-orb'),label=layer.querySelector('.start-orb-label'),face=layer.querySelector('.start-orb-face'),white=layer.querySelector('.start-orb-white'),cover=layer.querySelector('.start-white-cover');
  if(r?.html){label.innerHTML=r.html;Object.assign(label.style,{font:r.font,letterSpacing:r.letterSpacing,gap:r.gap})}
  const W=layer.clientWidth||innerWidth,H=layer.clientHeight||innerHeight;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const x=clamp(r?.x??W/2,0,W),y=clamp(r?.y??H*.65,0,H),w=clamp(r?.w??160,44,W),h=clamp(r?.h??58,44,H),ball=clamp(h*1.16,64,96);
  const red=r?.fill&&r.fill!=='rgba(0, 0, 0, 0)'?r.fill:(getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#fa493b');
  const finalScale=(2*Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+24)/ball;
  Object.assign(pill.style,{left:(x-w/2)+'px',top:(y-h/2)+'px',width:w+'px',height:h+'px',borderRadius:r?.radius||'18px',backgroundColor:red});
  Object.assign(orb.style,{left:(x-ball/2)+'px',top:(y-ball/2)+'px',width:ball+'px',height:ball+'px',backgroundColor:red});
  previous=r?.el;if(previous?.isConnected){oldVisibility=previous.style.visibility;previous.style.visibility='hidden'}else previous=null;
  active=true;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=reduced?100:720,opts={duration,easing:'linear',fill:'forwards'};
  const animate=(el,frames)=>el.animate(frames,opts);
  const scale=(sx,sy=sx)=>'translateZ(0) scale('+sx+','+sy+')';
  animate(pill,[{transform:scale(1),opacity:1,offset:0,easing:'cubic-bezier(.35,.1,.25,1)'},{transform:scale(ball/w,ball/h),opacity:1,offset:.22},{transform:scale(ball/w,ball/h),opacity:0,offset:.32},{transform:scale(ball/w,ball/h),opacity:0,offset:1}]);
  animate(label,[{opacity:1,offset:0},{opacity:0,offset:.16},{opacity:0,offset:1}]);
  const s1=Math.max(1.12,finalScale*.13),s2=Math.max(s1,finalScale*.42);
  const anim=animate(orb,[{transform:scale(1),opacity:0,offset:0},{transform:scale(1),opacity:0,offset:.17},{transform:scale(1),opacity:1,offset:.29,easing:'cubic-bezier(.28,.05,.45,1)'},{transform:scale(s1),opacity:1,offset:.48,easing:'cubic-bezier(.30,.10,.45,1)'},{transform:scale(s2),opacity:1,offset:.72,easing:'cubic-bezier(.35,.12,.2,1)'},{transform:scale(finalScale),opacity:1,offset:1}]);
  animate(white,[{opacity:0,offset:0},{opacity:0,offset:.34},{opacity:.45,offset:.60},{opacity:.92,offset:.84},{opacity:1,offset:1}]);
  if(!reduced)animate(face,[{opacity:0,offset:0},{opacity:0,offset:.19},{opacity:1,offset:.30},{opacity:1,offset:.51},{opacity:0,offset:.73},{opacity:0,offset:1}]);
  if(reduced){pill.style.display='none';orb.style.display='none';cover.style.opacity='1'}
  function reveal(){
   if(finished||cleaned)return;finished=true;clearTimeout(watchdog);
   cover.style.opacity='1';orb.style.visibility=pill.style.visibility='hidden';
   const enter=()=>{
    if(cleaned)return;
    try{proceed()}catch(err){console.error(err)}finally{
     try{const fade=layer.animate([{opacity:1},{opacity:0}],{duration:reduced?80:150,easing:'ease-out',fill:'forwards'});fade.finished.then(cleanup,cleanup);fadeWatchdog=setTimeout(cleanup,300)}catch{cleanup()}
    }
   };
   if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(enter));else enter();
  }
  anim.finished.then(reveal,reveal);watchdog=setTimeout(reveal,duration+200);return true;
 }catch(err){console.warn('Start transition unavailable',err);cleanup();return false}
}
window.orchidStartTransition={capture,play,busy:()=>active};
})();