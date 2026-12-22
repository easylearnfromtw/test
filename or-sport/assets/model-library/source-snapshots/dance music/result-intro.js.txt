/* Result reveal: GAME OVER, rise, blink, morph into the actual result dialog. */
(function(){
 'use strict';
 let active=null;
 function cancel(){
  if(!active)return;
  const {dialog,overlay,timer,onClose,onEnd}=active;active=null;
  clearTimeout(timer);
  dialog.removeEventListener('close',onClose);overlay.removeEventListener('animationend',onEnd);
  overlay.remove();dialog.classList.remove('orchid-result-reveal');dialog.classList.remove('orchid-reduced-reveal');dialog.removeAttribute('aria-busy');
 }
 function reveal(dialog){
  cancel();
  if(!dialog?.open)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay=document.createElement('div');overlay.className='orchid-result-intro';overlay.setAttribute('role','status');overlay.setAttribute('aria-label','GAME OVER，正在顯示成績');
  overlay.innerHTML='<div class="result-over-word" aria-hidden="true">GAME<br>OVER</div><div class="result-ball" aria-hidden="true"><div class="result-eyes"><i></i><i></i></div></div>';
  const onClose=()=>cancel(),onEnd=e=>{if(e.animationName==='orchid-ball-reveal')cancel()};
  dialog.classList.add('orchid-result-reveal');if(reduced)dialog.classList.add('orchid-reduced-reveal');dialog.setAttribute('aria-busy','true');
  dialog.append(overlay);
  active={dialog,overlay,onClose,onEnd,timer:setTimeout(cancel,reduced?1150:2850)};
  dialog.addEventListener('close',onClose);overlay.addEventListener('animationend',onEnd);
 }
 // Overlapping, two-size mascot packing with guaranteed viewport coverage.
 const palette=['#b8a9bf','#a8b9b2','#d8b6ad','#c9c0a5','#9daec2','#c9b7c8','#e0d0bd','#aeb9a1','#b9a7a3','#bdc7ce'];
 const FILL=1040,HOLD=70,DROP=800,TOTAL=FILL+HOLD+DROP;
 const clamp=x=>Math.max(0,Math.min(1,x));
 function random(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
 function layout(w,h,seed=2026){
  const rnd=random(seed),r=Math.max(36,Math.min(118,Math.min(w,h)*.22)),step=r*1.18,balls=[];
  for(let row=0;row<=Math.ceil(h/step);row++){
   for(let col=0;col<=Math.ceil(w/step);col++){
    const x=col*step+(rnd()-.5)*step*.12,y=row*step+(rnd()-.5)*step*.12;
    const large=rnd()<.42,rad=r*(large?1.35:1);
    balls.push({x,y,r:rad,large,color:palette[(row*3+col+Math.floor(rnd()*palette.length))%palette.length],delay:Math.max(0,1-clamp(y/h))*370+rnd()*20,drift:(rnd()-.5)*rad*.85,roll:(rnd()<.5?-1:1)*(1.3+rnd()*1.5),tilt:(rnd()-.5)*.15});
   }
  }
  // Larger balls behind; medium faces stay visible among them.
  return balls.sort((a,b)=>Number(b.large)-Number(a.large)||b.y-a.y);
 }
 function drawMascot(ctx,b,x,y,angle,blink){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.beginPath();ctx.arc(0,0,b.r,0,Math.PI*2);ctx.fillStyle=b.color;ctx.fill();
  // A soft inner highlight, never a glossy or high-saturation plastic effect.
  ctx.beginPath();ctx.arc(0,0,b.r*.965,0,Math.PI*2);ctx.strokeStyle='rgba(255,255,255,.17)';ctx.lineWidth=1.5;ctx.stroke();
  const eyeX=b.r*.19,eyeY=-b.r*.025,eyeW=Math.max(2.4,b.r*.047),eyeH=Math.max(1,b.r*.105*(blink?.12:1));
  ctx.fillStyle='#000';
  for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(side*eyeX,eyeY,eyeW,eyeH,0,0,Math.PI*2);ctx.fill()}
  ctx.restore();
 }
 let returning=null;
 function returnHome(source,commit){
  if(returning)return true;
  if(!source?.open)return false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  cancel();
  const cover=document.createElement('dialog');
  if(typeof cover.showModal!=='function')return false;
  cover.className='orchid-return-cover';cover.setAttribute('aria-label','返回主畫面');cover.setAttribute('aria-busy','true');
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');cover.append(canvas);
  const ctx=canvas.getContext?.('2d');if(!ctx)return false;
  const fillTime=reduced?440:FILL,holdTime=reduced?150:HOLD,dropTime=reduced?420:DROP,totalTime=fillTime+holdTime+dropTime;
  let phase='filling',frame=null,watchdog=null,start=null,w=0,h=0,balls=[];
  function size(){
   const rect=cover.getBoundingClientRect();
   w=Math.max(1,rect.width||window.innerWidth||1);h=Math.max(1,rect.height||window.innerHeight||1);
   const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
   canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
   balls=layout(w,h);
  }
  function cleanup(){
   if(phase==='closed')return;
   phase='closed';if(frame!==null)cancelAnimationFrame(frame);clearTimeout(watchdog);
   cover.removeEventListener('cancel',onCancel);cover.removeEventListener('close',onClose);
   if(returning===cover)returning=null;
   try{if(cover.open)cover.close()}catch{}
   cover.remove();
  }
  function swap(){
   if(phase!=='filling')return;
   phase='dropping';commit();
  }
  function finish(){try{swap()}finally{cleanup()}}
  function draw(t){
   ctx.clearRect(0,0,w,h);
   const drop=clamp((t-fillTime-holdTime)/dropTime);
   for(const b of balls){
    const progress=clamp((t-b.delay)/650),ease=1-Math.pow(1-progress,3);
    const origin=h+b.r*1.3+30;
    let x=b.x,y=origin+(b.y-origin)*ease,angle=b.tilt;
    if(t>=fillTime||reduced){y=b.y;x=b.x}
    if(reduced){ctx.globalAlpha=clamp(t/fillTime)*(1-drop)}
    if(drop>0&&!reduced){
     const fall=Math.pow(drop,1.72);
     y+=fall*(h+b.r*2+100);x+=b.drift*drop;angle+=b.roll*drop;
    }
    if(y-b.r>h||y+b.r<0)continue;
    const blink=t>fillTime-135&&t<fillTime-65&&b.large;
    drawMascot(ctx,b,x,y,angle,blink);
   }
  }
  function tick(now){
   if(phase==='closed')return;
   if(start===null)start=now;
   const t=Math.max(0,now-start);
   // Render the completely covered frame BEFORE swapping the actual page,
   // even if the browser skips a frame.
   if(phase==='filling'&&t>=fillTime){
    draw(fillTime);
    try{swap()}catch(error){cleanup();throw error}
    frame=requestAnimationFrame(tick);return;
   }
   if(t>=totalTime){cleanup();return}
   draw(t);frame=requestAnimationFrame(tick);
  }
  function onCancel(e){e.preventDefault();finish()}
  function onClose(){finish()}
  cover.addEventListener('cancel',onCancel);cover.addEventListener('close',onClose);
  try{document.body.append(cover);cover.showModal();size()}catch{cover.removeEventListener('close',onClose);cover.removeEventListener('cancel',onCancel);try{if(cover.open)cover.close()}catch{}cover.remove();return false}
  returning=cover;
  // No dark/white background: the actual balls provide the opaque coverage.
  frame=requestAnimationFrame(tick);
  watchdog=setTimeout(finish,totalTime+900);
  return true;
 }
 function preview(kind){
  const d=document.querySelector('body > dialog:not(.orchid-return-cover):not(#orchid-sponsor)');
  if(!d||d.open||returning)return;
  d.innerHTML='<h2>動畫預覽</h2><div class="rank">S</div><h2>128,560 分</h2><p>ORCHID · 轉場效果測試</p><button type="button" class="primary">回到主畫面</button>';
  d.querySelector('button').onclick=()=>{if(!returnHome(d,()=>d.close()))d.close()};
  d.showModal();
  if(kind==='return'){if(!returnHome(d,()=>d.close()))d.close()}else reveal(d);
 }
 window.orchidResultIntro={reveal,cancel,returnHome,layout,preview};
})();
