/* Result reveal: GAME OVER, rise, blink, morph into the actual result dialog. */
(function(){
 'use strict';
 let active=null;
 function cancel(){
  if(!active)return;
  const {dialog,overlay,timer,onClose,onEnd}=active;active=null;
  clearTimeout(timer);
  dialog.removeEventListener('close',onClose);overlay.removeEventListener('animationend',onEnd);
  overlay.remove();dialog.classList.remove('orchid-result-reveal');dialog.removeAttribute('aria-busy');
 }
 function reveal(dialog){
  cancel();
  if(!dialog?.open||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const overlay=document.createElement('div');overlay.className='orchid-result-intro';overlay.setAttribute('role','status');overlay.setAttribute('aria-label','GAME OVER，正在顯示成績');
  overlay.innerHTML='<div class="result-over-word" aria-hidden="true">GAME<br>OVER</div><div class="result-ball" aria-hidden="true"><div class="result-eyes"><i></i><i></i></div></div>';
  const onClose=()=>cancel(),onEnd=e=>{if(e.animationName==='orchid-ball-reveal')cancel()};
  dialog.classList.add('orchid-result-reveal');dialog.setAttribute('aria-busy','true');
  dialog.append(overlay);
  active={dialog,overlay,onClose,onEnd,timer:setTimeout(cancel,2700)};
  dialog.addEventListener('close',onClose);overlay.addEventListener('animationend',onEnd);
 }
 // A separate top-layer dialog keeps the transition above both the game
 // and the real menu. The menu is committed only once, under the white cover.
 let returning=null;
 function returnHome(source,commit){
  if(returning)return true;
  if(!source?.open||typeof source.getBoundingClientRect!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  cancel();
  const rect=source.getBoundingClientRect();
  if(!rect.width||!rect.height)return false;
  const cover=document.createElement('dialog');
  if(typeof cover.showModal!=='function')return false;
  cover.className='orchid-return-cover';cover.setAttribute('aria-label','返回主畫面');
  cover.innerHTML='<div class="return-mascot" aria-hidden="true"><div class="return-eyes"><i></i><i></i></div></div>';
  const shape=cover.querySelector('.return-mascot');
  for(const [name,value] of Object.entries({'--return-x':rect.left,'--return-y':rect.top,'--return-w':rect.width,'--return-h':rect.height,'--return-cx':rect.left+rect.width/2,'--return-cy':rect.top+rect.height/2}))cover.style.setProperty(name,value+'px');
  let phase='moving',timer=null,fadeTimer=null;
  function cleanup(){
   if(phase==='closed')return;
   phase='closed';clearTimeout(timer);clearTimeout(fadeTimer);
   cover.removeEventListener('animationend',onAnimation);
   cover.removeEventListener('cancel',onCancel);
   cover.removeEventListener('close',onClose);
   source.classList.remove('orchid-return-source');
   if(returning===cover)returning=null;
   try{if(cover.open)cover.close()}catch{}
   cover.remove();
  }
  function finishMotion(){
   if(phase!=='moving')return;
   phase='revealing';clearTimeout(timer);
   // Freeze the fully expanded white shape before changing the page.
   cover.classList.add('return-expanded');
   try{commit()}finally{
    cover.classList.add('return-revealing');
    fadeTimer=setTimeout(cleanup,300);
   }
  }
  function onAnimation(e){
   if(e.target===shape&&e.animationName==='orchid-return-morph')finishMotion();
   else if(e.target===cover&&e.animationName==='orchid-return-fade')cleanup();
  }
  function onCancel(e){e.preventDefault();finishMotion()}
  function onClose(){if(phase==='moving')finishMotion();cleanup()}
  cover.addEventListener('animationend',onAnimation);cover.addEventListener('cancel',onCancel);cover.addEventListener('close',onClose);
  try{document.body.append(cover);cover.showModal()}catch{cover.remove();return false}
  returning=cover;
  source.classList.add('orchid-return-source');
  timer=setTimeout(finishMotion,1650);
  return true;
 }
 window.orchidResultIntro={reveal,cancel,returnHome};
})();
