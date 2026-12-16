(()=>{
'use strict';
let active=false;
function capture(el){
 if(!el||typeof el.getBoundingClientRect!=='function')return null;
 const r=el.getBoundingClientRect();if(r.width<=0||r.height<=0)return null;
 const css=getComputedStyle(el);
 return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,radius:css.borderTopLeftRadius,fill:css.backgroundColor,shadow:css.boxShadow,font:css.font,letterSpacing:css.letterSpacing,gap:css.gap,html:el.innerHTML,el};
}
function play(origin,proceed){
 if(active)return true;
 if(typeof proceed!=='function'||!document.body||typeof Element.prototype.animate!=='function')return false;
 let layer,orb,face,previous,oldVisibility='',finished=false,cleaned=false,watchdog,fadeWatchdog,anim;
 function cleanup(){
  if(cleaned)return;cleaned=true;
  clearTimeout(watchdog);clearTimeout(fadeWatchdog);
  if(previous)previous.style.visibility=oldVisibility;
  layer?.remove();active=false;
 }
 try{
  const r=origin||capture(document.querySelector('#deck [data-a="start"]'));
  layer=document.createElement('div');layer.id='orchid-start-transition';layer.setAttribute('aria-hidden','true');
  layer.innerHTML='<div class="start-orb"><div class="start-orb-sheen"></div><div class="start-orb-label"></div><span class="start-orb-face"><i></i><i></i><b></b></span></div>';
  if(typeof layer.showPopover==='function')layer.setAttribute('popover','manual');
  document.body.append(layer);
  if(layer.hasAttribute('popover')){try{layer.showPopover()}catch{layer.removeAttribute('popover')}}
  orb=layer.firstElementChild;face=orb.querySelector('.start-orb-face');
  const label=orb.querySelector('.start-orb-label'),sheen=orb.querySelector('.start-orb-sheen');
  if(r?.html){label.innerHTML=r.html;Object.assign(label.style,{font:r.font,letterSpacing:r.letterSpacing,gap:r.gap})}
  const W=layer.clientWidth||innerWidth,H=layer.clientHeight||innerHeight;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const x=clamp(r?.x??W/2,0,W),y=clamp(r?.y??H*.65,0,H);
  const w=clamp(r?.w??160,44,W),h=clamp(r?.h??58,44,H),ball=clamp(h*1.28,70,104);
  const red=r?.fill&&r.fill!=='rgba(0, 0, 0, 0)'?r.fill:(getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#fa493b');
  const shadow=r?.shadow||'0 9px 22px #fa493b33';
  const big=Math.ceil(Math.hypot(W,H)*1.20),cx=W/2,cy=H/2;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shape=(offset,left,top,width,height,radius,color,boxShadow,rotate=0,easing='cubic-bezier(.32,0,.30,1)')=>({offset,left:left+'px',top:top+'px',width:width+'px',height:height+'px',borderRadius:radius,backgroundColor:color,boxShadow,transform:'translate(-50%, -50%) rotate('+rotate+'deg)',easing});
  previous=r?.el;
  if(previous?.isConnected){oldVisibility=previous.style.visibility;previous.style.visibility='hidden'}else previous=null;
  active=true;
  function reveal(){
   if(finished||cleaned)return;finished=true;clearTimeout(watchdog);
   Object.assign(orb.style,{left:'50%',top:'50%',width:big+'px',height:big+'px',borderRadius:'50%',backgroundColor:'#fff',boxShadow:'none',transform:'translate(-50%,-50%)'});
   face.style.display=label.style.display=sheen.style.display='none';
   anim?.cancel?.();
   // Hold the opaque surface for a paint before creating the 3D stage.
   const enter=()=>{
    if(cleaned)return;
    try{proceed()}catch(err){console.error(err)}finally{
     try{const fade=layer.animate([{opacity:1},{opacity:1,offset:.12},{opacity:0}],{duration:reduced?90:240,easing:'cubic-bezier(.2,.65,.25,1)',fill:'forwards'});fade.finished.then(cleanup,cleanup);fadeWatchdog=setTimeout(cleanup,420)}catch{cleanup()}
    }
   };
   if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(enter));else enter();
  }
  const t=reduced?150:1080;
  const mold='inset 0 2px 5px #ffffff52, inset 0 -5px 10px #a9232218, 0 11px 27px #ba312a24';
  const frames=reduced?[shape(0,x,y,w,h,r?.radius||'18px',red,shadow),shape(1,cx,cy,big,big,'50%','#fff','none')]:[
   shape(0,x,y,w,h,r?.radius||'18px',red,shadow),
   shape(.10,x,y,w*.96,h*.86,'24px',red,shadow,0,'cubic-bezier(.4,0,.2,1)'),
   shape(.26,x,y-3,ball*.99,ball*1.10,'48% 52% 49% 51% / 53% 49% 51% 47%', '#f65349',mold,-2,'cubic-bezier(.2,.65,.3,1)'),
   shape(.38,x,y-9,ball*1.13,ball*.91,'51% 49% 53% 47% / 48% 52% 48% 52%','#f85d52',mold,2),
   shape(.49,x+(cx-x)*.11,y+(cy-y)*.12,ball*.99,ball*1.23,'47% 53% 48% 52% / 49% 48% 52% 51%','#f76b61',mold,-1,'cubic-bezier(.45,.02,.42,.86)'),
   shape(.65,x+(cx-x)*.60,y+(cy-y)*.58,Math.max(ball*3.1,W*.60),Math.max(ball*3,H*.38),'46% 54% 50% 50% / 53% 46% 54% 47%','#fda99f','0 16px 45px #e9766c20',1,'cubic-bezier(.20,.64,.22,1)'),
   shape(.83,cx,cy,big*.88,big*.76,'49% 51% 48% 52% / 50% 49% 51% 50%','#fff1ee','none',0),
   shape(1,cx,cy,big,big,'50%','#ffffff','none')
  ];
  const {offset,easing,...initial}=frames[0];Object.assign(orb.style,initial);
  anim=orb.animate(frames,{duration:t,easing:'linear',fill:'forwards'});
  if(!reduced){
   label.animate([{opacity:1,transform:'scale(1)'},{opacity:.65,transform:'scale(.92)',offset:.075},{opacity:0,transform:'scale(.65)',offset:.17},{opacity:0,offset:1}],{duration:t,fill:'forwards'});
   sheen.animate([{opacity:0},{opacity:0,offset:.10},{opacity:1,offset:.30},{opacity:.85,offset:.49},{opacity:.30,offset:.72},{opacity:0,offset:.88},{opacity:0,offset:1}],{duration:t,fill:'forwards'});
   face.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.55)'},{opacity:0,offset:.16},{opacity:1,transform:'translate(-50%,-50%) scale(1,1.08)',offset:.29},{opacity:1,transform:'translate(-50%,-50%) scale(1.12,.90)',offset:.38},{opacity:1,transform:'translate(-50%,-50%) scale(.98,1.12)',offset:.49},{opacity:.94,transform:'translate(-50%,-50%) scale(1.9,2.1)',offset:.64},{opacity:0,transform:'translate(-50%,-50%) scale(3.2)',offset:.81},{opacity:0,offset:1}],{duration:t,fill:'forwards'});
   for(const eye of face.querySelectorAll('i'))eye.animate([{scale:'1 1'},{scale:'1 1',offset:.32},{scale:'1 .12',offset:.37},{scale:'1 1',offset:.43},{scale:'1 1',offset:1}],{duration:t,fill:'forwards'});
  }else label.style.display='none';
  anim.finished.then(reveal,reveal);watchdog=setTimeout(reveal,t+350);return true;
 }catch(err){console.warn('Start transition unavailable',err);cleanup();return false}
}
window.orchidStartTransition={capture,play,busy:()=>active};
})();
