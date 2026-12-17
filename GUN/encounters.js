// @ts-check
// Transient encounter states are not serialized. Reloads never deliver a queued hit.
const encounters=(()=>{
 let pending=new WeakMap(),swings=new WeakMap(),impacts=[],noiseBuffer=null;
 const reset=()=>{pending=new WeakMap();swings=new WeakMap();impacts=[]};
 const world={x:0,z:0,a:0};
 const feedback=()=>/** @type {HTMLSelectElement} */($('combatFeedback')).value!=='off';
 const motion=()=>/** @type {HTMLSelectElement} */($('motion')).value!=='off';

 // Shared noise source with short, spatialized envelopes. No continuous audio loop.
 function burst(x,z,hz,length,volume,delay=0){
  if(!audio||!soundOn||audio.state==='closed')return;
  const ctx=audio;
  if(!noiseBuffer||noiseBuffer.sampleRate!==ctx.sampleRate){
   noiseBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.5),ctx.sampleRate);
   const samples=noiseBuffer.getChannelData(0);
   let seed=1729;
   for(let i=0;i<samples.length;i++){
    seed=Math.imul(1664525,seed)+1013904223|0;
    samples[i]=seed/2147483648;
   }
  }
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  const t=ctx.currentTime+delay;
  src.buffer=noiseBuffer;
  f.type='bandpass';f.frequency.setValueAtTime(hz,t);
  f.frequency.exponentialRampToValueAtTime(hz*.28,t+length);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.004);
  g.gain.exponentialRampToValueAtTime(.0001,t+length);
  src.connect(f).connect(g);
  if(ctx.createStereoPanner){
   const pan=ctx.createStereoPanner();
   pan.pan.value=clamp(((x-player.x)*Math.cos(player.yaw)-(z-player.z)*Math.sin(player.yaw))*.52,-1,1);
   g.connect(pan).connect(ctx.destination);
  }else g.connect(ctx.destination);
  src.start(t);src.stop(t+length);
 }
 function shot(){
  burst(player.x,player.z,4700,.12,.55);
  burst(player.x,player.z,640,.36,.65,.013);
  burst(player.x,player.z,2800,.18,.13,.083);
 }
 function step(){
  burst(player.x,player.z,nature.wet>.45?3800:1250,.16,.095);
 }
 function impact(e,interrupt=false){
  const metal=e.type==='robot'||e.type==='husk';
  burst(e.x,e.z,metal?5900:930,.19,.25);
  if(interrupt&&pending.delete(e)){
   e.attack=elapsed+.85;
   notify('破招　攻擊已中斷');
  }
  if(!feedback()||!motion())return;
  if(impacts.length>=10)impacts.shift();
  impacts.push({x:e.x,z:e.z,start:elapsed,metal,kill:e.hp<=0});
 }
 function attack(e,range,cooldown){
  if(e.dead||state!=='play'||player.realm.shadowUntil>elapsed||expedition?.under||expedition?.trip){
   pending.delete(e);return false;
  }
  const dx=player.x-e.x,dz=player.z-e.z;
  const d=hypot(dx,dz),action=pending.get(e);
  if(!action&&elapsed<=e.attack)return false;
  if(d>range||!clearLine(e.x,e.z,player.x,player.z)){
   if(action){pending.delete(e);e.attack=elapsed+.42}
   return false;
  }
  if(!action){
   const delay=e.type==='runner'?.34:e.type==='husk'?.68:.5;
   pending.set(e,{start:elapsed,end:elapsed+delay,bearing:Math.atan2(dx,dz)});
   burst(e.x,e.z,2400,.29,.21);
   return false;
  }
  if(elapsed<action.end)return false;
  pending.delete(e);e.attack=elapsed+cooldown;
  if(elapsed-action.end>.18||Math.cos(Math.atan2(dx,dz)-action.bearing)<.5)return false;
  swings.set(e,elapsed);
  return true;
 }
 function swing(e){
  const age=elapsed-(swings.get(e)??-10);
  return clamp(1-age/.32,0,1);
 }
 function tension(e){
  const a=pending.get(e);
  return a?clamp((elapsed-a.start)/(a.end-a.start),0,1):swing(e);
 }
 function draw(){
  if(state!=='play'&&state!=='field'&&state!=='pause')return;
  const visible=feedback();
  for(const e of enemies){
   const a=pending.get(e);
   if(!a||e.dead||!visible||a.end<elapsed)continue;
   const p=tension(e),r=.59+.16*(1-p);
   const point=t=>[e.x+Math.sin(t)*r,.082,e.z+Math.cos(t)*r];
   const hot=color(p>.7?'ff4b27':'ffb542');
   for(let j=0;j<24;j++){
    const t=a.bearing+(j-12)*.26;
    jointSegment(world,point(t),point(t+.21),.017,.017,Math.abs(j-12)<=1+11*p?hot:color('763823'),5);
   }
  }
  impacts=impacts.filter(v=>elapsed-v.start<.56);
  if(!visible||!motion())return;
  for(const v of impacts){
   const t=elapsed-v.start;
   const n=renderTier===2?5:v.kill?19:11;
   for(let j=0;j<n;j++){
    const life=.22+.33*(j%5)/4;
    if(t>life)continue;
    const a=j*2.4, speed=1+(j%4)*.58;
    const at=u=>[v.x+Math.sin(a)*speed*u,1.27+u*(j%6-1.2)-6*u*u,v.z+Math.cos(a)*speed*u];
    jointSegment(world,at(t),at(t+.033),.022*(1-t/life),.002,color(v.metal?(j%2?'ff993c':'fff3b7'):'86f4db'),5);
   }
  }
 }
 function warning(){
  if(!feedback()||state!=='play')return;
  const c=weatherCtx,w=c.canvas.width,h=c.canvas.height;
  c.save();c.translate(w*.5,h*.5);
  for(const e of enemies){
   const a=pending.get(e);
   if(!a||e.dead||a.end<elapsed)continue;
   const t=tension(e),bearing=Math.atan2(e.x-player.x,e.z-player.z)-player.yaw;
   c.save();c.rotate(bearing);c.translate(0,-Math.min(w,h)*.185);
   c.fillStyle=t>.7?'#ff603b':'#ffca68';c.strokeStyle='#401b11';c.lineWidth=2;
   c.beginPath();c.moveTo(0,-10);c.lineTo(11,2);c.lineTo(0,-2);c.lineTo(-11,2);c.closePath();
   c.stroke();c.fill();c.fillRect(-18,6,36*t,3);c.restore();
  }
  c.restore();
 }
 return {attack,tension,swing,impact,step,shot,draw,warning,reset,locked:e=>pending.has(e),cancel:e=>pending.delete(e)};
})();
Object.assign(window,{encounters});
