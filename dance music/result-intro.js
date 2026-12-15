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
 window.orchidResultIntro={reveal,cancel};
})();
