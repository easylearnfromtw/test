// CITYMUS SPORT: tracks and CC0 recording license from musictown/verified_audio_manifest.json and remote-audio-map.js.
export const CITYMUS_KENDO=[
  {
    "title": "Bravery Demon",
    "artist": "MintoDog",
    "id": "sport-006",
    "url": "https://nullrights.com/audio/aud8c99prl"
  },
  {
    "title": "Bravery Vampire",
    "artist": "MintoDog",
    "id": "sport-007",
    "url": "https://nullrights.com/audio/6hdglern2k"
  },
  {
    "title": "The End - Day 30",
    "artist": "Zane Little Music",
    "id": "sport-008",
    "url": "https://nullrights.com/audio/4vtiesno4u"
  },
  {
    "title": "brute force loop",
    "artist": "vitalezzz",
    "id": "sport-009",
    "url": "https://nullrights.com/audio/9wpskpn722"
  },
  {
    "title": "Wicked beast",
    "artist": "tricksntraps",
    "id": "sport-010",
    "url": "https://nullrights.com/audio/qllv8kwa3p"
  },
  {
    "title": "Action Figure",
    "artist": "SUPERARE",
    "id": "sport-015",
    "url": "https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/nTqkoxx7JWb0fdv59JAX7FcRRjmn4e9FFdnpgZS0.mp3"
  }
];
export function createKendoAudio(report=()=>{}){
 let ctx,master,sfx,ambience,noise,room,game=false,serial=0,queue=[],current=null,beatTimer=null,lastId=null,failures=0,loadTimer=null,duckTimer=null;
 const music=new Audio();music.preload='none';music.volume=.25;music.playsInline=true;
 let musicRate=1,rateTarget=1,rateFrame=0,beatPhase=0,beatLast=0,beatIndex=0;
 // Cinematic time stretch with lower pitch. Effects and referee whistles stay on the independent SFX bus.
 function applyMusicRate(rate){musicRate=rate;try{music.preservesPitch=false;music.webkitPreservesPitch=false;music.mozPreservesPitch=false;music.playbackRate=rate;}catch{}}
 function setMusicRate(rate=1,instant=false){
   rateTarget=Number.isFinite(rate)?Math.max(.5,Math.min(1,rate)):1;
   if(rateFrame){cancelAnimationFrame(rateFrame);rateFrame=0;}
   if(instant){applyMusicRate(rateTarget);return;}
   const from=musicRate,to=rateTarget,start=performance.now(),duration=to<from?110:240;
   if(Math.abs(to-from)<.002){applyMusicRate(to);return;}
   const tick=now=>{const u=Math.min(1,Math.max(0,(now-start)/duration)),ease=u*u*(3-2*u);applyMusicRate(from+(to-from)*ease);rateFrame=u<1?requestAnimationFrame(tick):0;};rateFrame=requestAnimationFrame(tick);
 }
 applyMusicRate(1);
 function unlock(){try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=.66;master.connect(ctx.destination);sfx=ctx.createGain();sfx.gain.value=.78;sfx.connect(master);room=ctx.createConvolver();const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.52),ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2)*.36;}room.buffer=ir;const wet=ctx.createGain();wet.gain.value=.18;room.connect(wet);wet.connect(master);noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
 function tone(f,to,d,v,delay=0,type='sine',dest=sfx){if(!ctx||!dest)return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.015);}
 function burst(d,v,lo,hi,delay=0,dest=sfx,sweep=false){if(!ctx||!noise||!dest)return;const t=ctx.currentTime+delay,n=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noise;hp.type='highpass';hp.frequency.value=lo;lp.type='lowpass';lp.frequency.setValueAtTime(hi,t);if(sweep)lp.frequency.exponentialRampToValueAtTime(Math.max(lo+50,hi*.26),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.018,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(hp);hp.connect(lp);lp.connect(g);g.connect(dest);if(dest===sfx&&room)g.connect(room);n.start(t,Math.random()*.7,d+.02);}
 // Original procedural audio: hollow bamboo resonance, brief surface slap and
 // the tiny second click of the bundled slats. No metallic ringing.
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
 function bamboo(power=1,delay=0){
   const p=limit(power,.35,1.4),t=ctx.currentTime+delay;
   const pitch=.92+Math.random()*.16;
   const modes=[[480,.13,.078],[1060,.10,.052],[1930,.067,.032],[3260,.042,.018],[4870,.018,.012]];
   for(const [hz,amp,d] of modes){
     const o=ctx.createOscillator(),g=ctx.createGain();
     o.type='sine';o.frequency.value=hz*pitch;
     g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp*p,t+.0012);
     g.gain.exponentialRampToValueAtTime(.0001,t+d);
     o.connect(g);g.connect(sfx);if(room)g.connect(room);
     o.start(t);o.stop(t+d+.006);
   }
   burst(.019,.40*p,1100,9400,delay);
   burst(.047,.16*p,280,1800,delay+.002);
   burst(.015,.085*p,1700,6500,delay+.012+Math.random()*.007);
 }
 // A short aerodynamic hiss whose envelope swells through maximum blade
 // velocity, then falls quickly as the swing ends.
 function whoosh(power=1,remote=false){
   const p=limit(power,.35,1.4),t=ctx.currentTime,d=limit(.25-.075*p,.12,.24);
   const n=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),bp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),g=ctx.createGain();
   n.buffer=noise;
   hp.type='highpass';hp.frequency.value=remote?160:210;
   bp.type='peaking';bp.Q.value=.75;bp.gain.value=5;
   bp.frequency.setValueAtTime(420,t);bp.frequency.exponentialRampToValueAtTime(1150+950*p,t+d*.46);bp.frequency.exponentialRampToValueAtTime(540,t+d);
   lp.type='lowpass';lp.frequency.setValueAtTime(1600,t);lp.frequency.exponentialRampToValueAtTime(3500+2100*p,t+d*.43);lp.frequency.exponentialRampToValueAtTime(1100,t+d);
   const vol=(remote?.15:.23)*(.48+.52*p);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*.28,t+d*.20);g.gain.linearRampToValueAtTime(vol,t+d*.46);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   n.connect(hp);hp.connect(bp);bp.connect(lp);lp.connect(g);g.connect(sfx);
   n.start(t,Math.random()*.7,d+.01);
 }
 function crowd(win){burst(win?.84:.48,win?.09:.045,260,2200,.06);for(let i=0;i<(win?7:3);i++){burst(.045,.055,700,3900,.09+i*.073+Math.random()*.035);if(win)tone(480+Math.random()*220,300+Math.random()*180,.15,.012,.13+i*.065,'triangle')}}
 function duck(){if(music.paused)return;music.volume=.16;clearTimeout(duckTimer);duckTimer=setTimeout(()=>{if(game)music.volume=.25},350);}
 function play(kind,power=1){unlock();if(!ctx)return;const p=Number.isFinite(power)?limit(power,.35,1.4):1;switch(kind){
 case 'swing':whoosh(p,false);break;
 case 'enemySwing':whoosh(p,true);break;
 case 'block':bamboo(p);duck();break;
 case 'blocked':bamboo(p*.80);duck();break;
 case 'replayHit':bamboo(p*.92);break;
 case 'point':bamboo(p);crowd(true);duck();break;
 case 'lost':bamboo(p*.88);crowd(false);duck();break;
 case 'whistle':{
   // Referee whistle: narrow high pitched air jet, short attack and flutter.
   const t=ctx.currentTime,o=ctx.createOscillator(),harm=ctx.createOscillator(),g=ctx.createGain(),lfo=ctx.createOscillator(),mod=ctx.createGain(),hg=ctx.createGain();
   o.type='sine';o.frequency.setValueAtTime(2360,t);o.frequency.linearRampToValueAtTime(2580,t+.035);o.frequency.linearRampToValueAtTime(2380,t+.39);
   harm.type='sine';harm.frequency.value=4780;hg.gain.value=.17;lfo.frequency.value=23;mod.gain.value=29;lfo.connect(mod);mod.connect(o.frequency);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.19,t+.025);g.gain.setValueAtTime(.17,t+.29);g.gain.exponentialRampToValueAtTime(.0001,t+.42);
   o.connect(g);harm.connect(hg);hg.connect(g);g.connect(sfx);o.start(t);harm.start(t);lfo.start(t);o.stop(t+.43);harm.stop(t+.43);lfo.stop(t+.43);burst(.32,.035,1900,5000);duck();break;
 }
 case 'ready':tone(440,440,.32,.075,0,'triangle');tone(660,660,.24,.05,.14,'triangle');break;
 case 'windup':burst(.14,.055,100,850);break;
 case 'step':burst(.09,.046,80,650);tone(86,47,.085,.025);break;
 case 'win':crowd(true);[392,523,659,784].forEach((f,i)=>tone(f,f,.32,.055,i*.12,'triangle'));break;
 case 'lose':crowd(false);[330,262,196].forEach((f,i)=>tone(f,f,.38,.045,i*.16,'triangle'));break;
 }}
 function startAmbience(){if(!ctx||ambience)return;const n=ctx.createBufferSource(),lp=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noise;n.loop=true;hp.type='highpass';hp.frequency.value=180;lp.type='lowpass';lp.frequency.value=950;g.gain.value=.017;n.connect(hp);hp.connect(lp);lp.connect(g);g.connect(master);n.start();ambience={n,g}}
 function stopAmbience(){if(ambience){try{ambience.n.stop()}catch{}ambience=null}}
 function stopFallback(){if(beatTimer){clearInterval(beatTimer);beatTimer=null}beatPhase=0;beatLast=0;beatIndex=0;}
 function fallback(){
   if(!game||document.hidden||beatTimer||!ctx)return;
   report({title:'Dojo rhythm',artist:'OR-SPORT · original fallback',id:null});
   beatPhase=0;beatLast=performance.now();beatIndex=0;
   const note=()=>{
     const k=beatIndex++%8,r=musicRate,stretch=1/r;
     if(k===0||k===3||k===4)tone((k===0?105:84)*r,45*r,.24*stretch,.075,0,'sine',master);
     if(k===2||k===6)burst(.075*stretch,.024,800*r,2700*r,0,master);
     if(k%2===0)tone([220,196,165,196][Math.floor(k/2)]*r,110*r,.20*stretch,.018,0,'triangle',master);
     burst(.035*stretch,.012,1800*r,5100*r,0,master);
   };
   note();
   beatTimer=setInterval(()=>{
     const now=performance.now(),dt=Math.min(100,now-beatLast);beatLast=now;
     if(!game||document.hidden)return;
     beatPhase+=dt*musicRate;
     if(beatPhase>=260){beatPhase%=260;note();}
   },25);
 }
 function shuffled(){const a=[...CITYMUS_KENDO];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a[0]?.id===lastId&&a.length>1)[a[0],a[1]]=[a[1],a[0]];return a}
 function advance(){if(!game||document.hidden)return;clearTimeout(loadTimer);if(failures>=CITYMUS_KENDO.length){music.pause();current=null;fallback();return}if(!queue.length)queue=shuffled();current=queue.shift();lastId=current.id;const token=++serial;music.src=current.url;applyMusicRate(musicRate);music.volume=.25;report({...current,loading:true});loadTimer=setTimeout(()=>{if(token===serial&&game&&music.readyState<2){failures++;advance()}},6500);music.play().catch(()=>{if(token!==serial||!game||document.hidden)return;failures++;advance()})}
 music.addEventListener('playing',()=>{if(!game||document.hidden){music.pause();return}clearTimeout(loadTimer);applyMusicRate(musicRate);failures=0;stopFallback();if(current)report(current)});
 music.addEventListener('ended',()=>{if(game){failures=0;advance()}});
 music.addEventListener('error',()=>{if(!game||document.hidden||!current)return;const token=serial;setTimeout(()=>{if(token===serial&&game){failures++;advance()}},0)});
 function start(){unlock();setMusicRate(1,true);game=true;failures=0;queue=shuffled();stopFallback();startAmbience();advance()}
 function stop(){setMusicRate(1,true);game=false;serial++;clearTimeout(loadTimer);clearTimeout(duckTimer);music.pause();music.removeAttribute('src');music.load();current=null;stopFallback();stopAmbience();report(null)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(loadTimer);music.pause();stopFallback();stopAmbience();ctx?.suspend().catch(()=>{});}else if(game){unlock();startAmbience();if(current){const token=serial;music.play().catch(()=>{if(token===serial){failures++;advance()}})}else fallback()}});
 window.addEventListener('pagehide',stop);
 return {unlock,play,start,stop,setMusicRate};
}
