(()=>{
'use strict';
// ORCHID original instrumental compositions. No recordings or external assets.
const Audio=window.AudioContext||window.webkitAudioContext,KEY='orchidSoundMutedV1';
const MASTER=.95,LOBBY_GAIN=.78,SHOP_GAIN=.85,SONG_GAIN=1.65,FX_GAIN=.55;
let ctx,master,music,fx,noise,mediaSource=null,mediaGain=null,track=null,getGame=()=> 'menu',muted=false,step=0,next=0,scene='off',voices=new Set(),last=new Map(),timer=0;
try{muted=localStorage.getItem(KEY)==='1'}catch{}
const pieces={
 lobby:{bpm:112, chords:[[57,60,64,67,71],[53,57,60,64,67],[60,64,67,71,74],[55,59,62,65,69],[57,60,64,67,71],[53,57,60,64,67],[62,65,69,72,76],[55,59,62,65,69]],
 melody:[[76,0,79,81,0,79,76,72],[74,0,76,79,0,76,72,69],[76,79,0,83,81,0,79,74],[74,0,71,74,77,0,76,74],[72,0,76,79,81,0,79,76],[77,0,76,72,0,69,72,76],[77,81,0,84,81,79,0,77],[74,0,79,77,74,0,71,0]]},
 shop:{bpm:126,chords:[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65],[64,67,71,74],[57,60,64,67],[62,65,69,72],[55,59,62,65]],
 melody:[[72,76,79,0,76,79,84,0],[81,79,76,0,72,76,79,0],[77,81,84,81,77,0,76,72],[74,77,79,0,83,79,74,0],[76,79,83,0,86,83,79,76],[81,0,79,76,72,0,76,79],[77,81,84,0,81,77,74,0],[79,77,74,71,74,0,79,0]]}
};
function init(){
 if(ctx||!Audio)return !!ctx;
 try{
  ctx=new Audio();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-5;limiter.knee.value=3;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.16;
  master.gain.value=muted?0:MASTER;music.gain.value=0;fx.gain.value=FX_GAIN;
  music.connect(master);fx.connect(master);master.connect(limiter);limiter.connect(ctx.destination);
  noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.24),ctx.sampleRate);
  let seed=9281;const data=noise.getChannelData(0);for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1}
  return true;
 }catch{ctx=null;return false}
}
function freq(note){return 440*2**((note-69)/12)}
function env(g,t,amp,d,attack=.009){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,attack+.015))}
function node(source,g,bus,t,end,filter){source.connect(filter||g);if(filter)filter.connect(g);g.connect(bus);const v={source,g,bus,filter};voices.add(v);source.onended=()=>{voices.delete(v);try{source.disconnect();filter?.disconnect();g.disconnect()}catch{}};source.start(t);source.stop(end)}
function tone(t,n,d,amp,type='sine',bus=music,glide=0,attack=.009){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq(n),t);if(glide)o.frequency.exponentialRampToValueAtTime(freq(n+glide),t+d*.8);
 env(g,t,amp,d,attack);node(o,g,bus,t,t+d+.015)
}
function drum(t,kind,bus=music,amp=1){
 if(kind==='kick'){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(108,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);env(g,t,.11*amp,.19,.003);node(o,g,bus,t,t+.21);return}
 const o=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();o.buffer=noise;filter.type=kind==='hat'?'highpass':'bandpass';filter.frequency.value=kind==='hat'?7300:1750;filter.Q.value=.55;
 const d=kind==='hat'?.035:.12;env(g,t,(kind==='hat'?.022:.045)*amp,d,.002);node(o,g,bus,t,t+d+.01,filter)
}
function stopMusic(){
 if(!ctx)return;const t=ctx.currentTime;
 for(const v of voices)if(v.bus===music){try{v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(.0001,t,.012);v.source.stop(t+.07)}catch{}}
}
function wanted(){
 if(muted||document.hidden||document.getElementById('orchid-intro')||document.getElementById('orchid-start-transition'))return 'off';
 if(track&&!track.paused&&!track.ended)return 'off';
 if(getGame()!=='menu')return 'off';
 if(document.querySelector('#orchid-shop-dialog[open]'))return 'shop';
 if(document.querySelector('#orchid-welcome:not([hidden])'))return 'off';
 return 'lobby';
}
function sync(){
 if(!ctx||ctx.state!=='running')return;
 const mode=wanted();if(mode===scene)return;
 stopMusic();scene=mode;step=0;next=ctx.currentTime+.075;
 music.gain.cancelScheduledValues(ctx.currentTime);music.gain.setTargetAtTime(mode==='off'?0:mode==='shop'?SHOP_GAIN:LOBBY_GAIN,ctx.currentTime,.065)
}
function schedule(){
 if(!ctx||ctx.state!=='running')return;sync();if(scene==='off')return;
 const song=pieces[scene],dt=60/song.bpm/2,t0=ctx.currentTime;
 if(next<t0-.15)next=t0+.045;
 while(next<t0+.12){
  const t=next,bar=Math.floor(step/8)%song.chords.length,k=step%8,c=song.chords[bar],m=song.melody[bar][k],shop=scene==='shop';
  if(k===0||k===4){tone(t,c[0]-24,dt*1.6,.085,'sine');drum(t,'kick')}
  if(k===2||k===6){tone(t,c[k===2?2:0]-12,dt*.85,.049,'triangle');drum(t,'snare',music,.58)}
  drum(t,'hat',music,k%2?.8:.36);
  if(k===0||k===4)for(const n of c)tone(t,n,dt*3.2,shop?.015:.018,'sine',music,0,.045);
  if(shop&&k%2===1)tone(t,c[(k+bar)%c.length],dt*.65,.035,'triangle');
  if(m){tone(t,m,dt*(shop?.73:1.35),shop?.047:.055,shop?'triangle':'sine');if(!shop)tone(t+.012,m+12,dt*.74,.009,'sine')}
  step=(step+1)%(song.chords.length*8);next+=dt
 }
}
// Amplify same-origin song audio without altering the recording or beat timing.
// If the browser does not support media routing, retain native playback at full volume.
function attachTrack(){
 if(!track||!ctx||ctx.state!=='running'||mediaSource||typeof ctx.createMediaElementSource!=='function')return;
 try{
  const g=ctx.createGain();g.gain.value=SONG_GAIN;g.connect(master);
  const source=ctx.createMediaElementSource(track);
  source.connect(g);mediaSource=source;mediaGain=g;
 }catch(err){console.warn('Native music playback retained',err)}
}
function unlock(){
 if(muted||!init())return;
 if(ctx.state!=='running'){ctx.resume().then(()=>{attachTrack();sync();schedule()}).catch(()=>{})}else{attachTrack();sync()}
 if(!timer)timer=setInterval(schedule,45)
}
function setMuted(value){
 muted=!!value;if(track&&track.muted!==muted)track.muted=muted;try{localStorage.setItem(KEY,muted?'1':'0')}catch{}
 if(ctx){master.gain.setTargetAtTime(muted?0:MASTER,ctx.currentTime,.012);if(muted){stopMusic();scene='off'}else{unlock();sync()}}
 else if(!muted)unlock();
 return muted
}
function sfx(name){
 if(muted||document.hidden||!ctx||ctx.state!=='running')return;
 const now=ctx.currentTime,t=now+.006,prev=last.get(name)??-10,interval=['hit','good','perfect','miss'].includes(name)?.038:.07;
 if(now-prev<interval)return;last.set(name,now);
 const play=(n,d=.085,g=.10,delay=0,type='sine',glide=0)=>tone(t+delay,n,d,g,type,fx,glide);
 switch(name){
  case 'click':play(81,.065,.075,0,'sine',-3);break;
  case 'select':play(76,.055,.08,0,'triangle');play(83,.07,.035,.028);break;
  case 'confirm':play(72,.10,.10);play(79,.12,.085,.05);play(84,.17,.075,.11);break;
  case 'back':play(76,.09,.08,0,'triangle',-5);break;
  case 'shopOpen':play(72,.17,.08);play(76,.19,.07,.15);play(79,.24,.065,.29);play(84,.28,.07,.44);break;
  case 'shopReady':play(84,.13,.075);play(88,.2,.045,.07);break;
  case 'shopClose':play(84,.13,.08,0,'sine',-5);play(67,.22,.07,.09,'triangle',-3);break;
  case 'joyDown':play(65,.045,.055,0,'triangle');break;
  case 'joyReturn':play(69,.045,.045,0,'triangle');break;
  case 'reveal':play(84,.10,.037);play(88,.16,.028,.05);break;
  case 'start':play(60,.20,.08,0,'triangle',19);play(79,.32,.065,.12);break;
  case 'count':play(72,.115,.10,0,'triangle');break;
  case 'go':play(79,.12,.12,0,'triangle');play(84,.23,.10,.06);break;
  case 'hit':play(82,.045,.042);break;
  case 'good':play(76,.045,.036);break;
  case 'perfect':play(88,.055,.045);play(95,.07,.025,.024);break;
  case 'miss':play(49,.085,.047,0,'triangle',-3);break;
  case 'fall':play(59,.26,.105,0,'triangle',-15);drum(t,'kick',fx,.65);break;
  case 'zone':play(72,.14,.055);play(79,.14,.055,.07);play(84,.20,.055,.14);break;
  case 'result':for(const [i,n] of [72,76,79,84,88].entries())play(n,.3,.085,i*.12,'triangle');break;
  case 'return':play(79,.15,.065,0,'sine',-5);play(72,.18,.06,.11);break;
 }
}
function bind(media,state){
 track=media;getGame=typeof state==='function'?state:getGame;try{track.volume=1}catch{}track.muted=muted;attachTrack();
 for(const e of ['play','playing','pause','ended','emptied'])track.addEventListener(e,sync);
 track.addEventListener('volumechange',()=>{if(track.muted!==muted)setMuted(track.muted)});
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,{capture:true});
document.addEventListener('click',e=>{
 const b=e.target.closest?.('button,[role=button]');if(!b||b.disabled||b.closest('.lane')||b.closest('.joy-stick'))return;
 if(b.matches('[data-a="volume"]'))return;
 if(b.closest('#orchid-shop-dialog')){
  // Explicit shop actions emit their own feedback after the action is accepted.
  if(b.matches('[data-arcade-nav],[data-arcade-category],[data-arcade-role],[data-arcade-action],[data-shop="close"],[data-shop="back"],[data-shop="outfits"],[data-shop="items"]'))return;
 }
 if(b.matches('.shop-entry-button,[data-a="start"],[data-a="exit"]'))return;
 sfx('click')
},true);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopMusic();scene='off';ctx?.suspend().catch(()=>{})}
 else if(ctx&&!muted){ctx.resume().then(()=>{attachTrack();sync()}).catch(()=>{})}
});
window.addEventListener('pagehide',()=>{stopMusic();scene='off';ctx?.suspend().catch(()=>{})});
window.addEventListener('pageshow',()=>{if(ctx&&!muted)ctx.resume().then(()=>{attachTrack();sync()}).catch(()=>{})});
window.orchidSound={bind,sync,unlock,sfx,setMuted,isMuted:()=>muted};
})();