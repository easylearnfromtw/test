import {mountBowlingDisc as mountDisc} from '../bowling-disc.js?v=19';
import {createAmbience} from './realism.js?v=191';

// Existing Citymus recordings. Credits and CC0 sources in dance music/sources.json.
const tracks=[
  [70,'Waves','HoliznaCC0','Rock',99.38],
  [42,'Umbrella','SUPERARE','Sport',97.51],
  [61,'Gloria Morning','HoliznaCC0','Rock',114.84],
  [74,'Exploring Tomorrow Part 1','HoliznaCC0','Rock',89.1],
  [98,'Garden Eyes','HoliznaCC0','Crooner',74.9],
  [58,'Tunez','HoliznaCC0','Rock',90.67],
  [44,'Hey Friends','SUPERARE','Sport',120.19],
  [66,"Swingin' Richards",'HoliznaCC0','Rock',95.7],
  [99,'soirée.','oji','Crooner',101.33],
  [57,'Make Funk','HoliznaCC0','Sport',99.38]
].map(([id,title,artist,genre,bpm])=>({id,title,artist,genre,bpm}));
const opening={maldives:70,central:61,alps:98,heping:44,ginza:99,taipei:57,taroko:74,penghu:42,hongkong:66};
const get=(key,defaultValue)=>{try{return localStorage.getItem(key)??defaultValue}catch{return defaultValue}};
const save=(key,value)=>{try{localStorage.setItem(key,String(value))}catch{}};
const byId=id=>document.getElementById(id);

export function createGolfAudio(preview){
  const song=new Audio(),button=byId('musicDisc'),slider=byId('musicVolume');
  song.preload='none';
  let context,fx,ambience,birdVoice,channel,disc,active=false,playingCourse=null,unlocked=false;
  let index=0,loaded=-1,errors=0,pending=false;
  let music=get('orGolfMusic','1')!=='0',effects=get('orGolfEffects','1')!=='0';
  let natural=get('orGolfAmbience','1')!=='0';
  slider.value=get('orGolfMusicVolume','20');
  const track=()=>tracks[index];
  const volume=()=>Number(slider.value)/100;
  function level(duck=false){
    if(!channel){song.volume=volume();return}
    const g=channel.gain,t=context.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(volume()*(duck?.28:1),t,.036);
    if(duck)g.setTargetAtTime(volume(),t+.36,.24);
  }
  function updateUI(){
    for(const [id,on] of [['musicToggle',music],['effectsToggle',effects],['ambientToggle',natural]]){
      const el=byId(id);
      el.textContent=on?'開啟':'關閉';el.setAttribute('aria-pressed',String(on));
    }
    const title=track().title+' · '+track().artist;
    const label=errors>=tracks.length?'音樂暫時無法播放':title;
    button.title='Citymus · '+label;
    button.setAttribute('aria-label','Citymus 音樂播放器 · '+label);
    button.classList.toggle('playing',!song.paused);
    byId('musicTitle').textContent=label;
    byId('musicLevel').textContent=slider.value+'%';
    disc?.sync();
  }
  function sync(){
    const running=active&&!document.hidden&&!preview&&!!playingCourse;
    fx?.enable(running&&effects);
    ambience?.setEnabled(running&&natural);
    birdVoice?.enable(running&&natural);
    if(!running||!music||!unlocked||errors>=tracks.length){
      if(!song.paused||pending)song.pause();
      pending=false;
      return;
    }
    if(loaded!==index){
      loaded=index;
      song.src=new URL('../../dance%20music/'+track().id+'.mp3',import.meta.url).href;
      pending=false;
    }
    if(!pending&&song.paused){
      pending=true;
      const source=song.src;
      song.play().catch(()=>{}).finally(()=>{
        if(song.src===source){pending=false;updateUI()}
      });
    }
  }
  function unlock(){
    if(preview||!playingCourse)return;
    unlocked=true;
    try{
      if(!context){
        context=new (window.AudioContext||window.webkitAudioContext)();
        fx=makeEffects(context);
        ambience=createAmbience(context);
        birdVoice=makeBirdVoice(context);
        const gain=context.createGain(),node=context.createMediaElementSource(song);
        node.connect(gain).connect(context.destination);
        channel=gain;song.volume=1;
      }
      if(context.state==='suspended'||context.state==='interrupted')context.resume().catch(()=>{});
    }catch{/* HTML audio remains usable without the Web Audio mixer. */}
    level();sync();
  }
  function setActive(next){
    if(active===next)return;
    active=next;sync();
  }
  function begin(id){
    if(preview)return;
    playingCourse=id;
    index=Math.max(0,tracks.findIndex(t=>t.id===opening[id]));
    loaded=-1;errors=0;pending=false;active=true;
    updateUI();
    if(navigator.userActivation?.isActive||unlocked)unlock();
  }
  function end(){
    playingCourse=null;active=false;sync();disc?.close();
    if(song.hasAttribute('src')){song.removeAttribute('src');song.load()}
    loaded=-1;
  }
  function select(id){
    const next=tracks.findIndex(t=>t.id===id);
    if(next<0)return;
    index=next;errors=0;
    if(!music){music=true;save('orGolfMusic',1)}
    unlock();updateUI();
  }
  function advance(){
    index=(index+1)%tracks.length;
    sync();updateUI();
  }
  song.onended=advance;
  song.onplaying=()=>{errors=0;updateUI()};
  song.onpause=updateUI;
  song.onerror=()=>{
    if(!playingCourse||!song.hasAttribute('src')||preview)return;
    if(++errors<tracks.length)advance();
    else {loaded=-1;updateUI()}
  };
  function toggle(){
    music=!music;errors=0;save('orGolfMusic',+music);
    if(music)unlock();else sync();
    updateUI();
  }
  byId('musicToggle').onclick=toggle;
  byId('effectsToggle').onclick=()=>{effects=!effects;save('orGolfEffects',+effects);sync();updateUI()};
  byId('ambientToggle').onclick=()=>{natural=!natural;save('orGolfAmbience',+natural);sync();updateUI()};
  slider.oninput=()=>{save('orGolfMusicVolume',slider.value);level();updateUI()};
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{song.pause();fx?.enable(false);ambience?.setEnabled(false);birdVoice?.enable(false)});
  window.addEventListener('pageshow',sync);
  function open(onClose){
    unlock();
    disc??=mountDisc({
      audio:song,tracks:()=>tracks,current:track,enabled:()=>music,
      toggle:()=>{if(music&&song.paused){errors=0;unlock()}else toggle()},
      step:d=>select(tracks[(index+d+tracks.length)%tracks.length].id),select,
      onClose:()=>{button.setAttribute('aria-expanded','false');onClose()}
    });
    button.setAttribute('aria-expanded','true');disc.open();
  }
  updateUI();
  return {begin,end,unlock,open,setActive,
    update(info,shot,kind){
      ambience?.update({...info,active:active&&natural&&!document.hidden});
      fx?.roll(shot,kind);
    },
    birdCall(info){if(active&&natural&&!document.hidden&&!preview)birdVoice?.call(info)},
    blast(distance){if(active&&effects&&!document.hidden&&!preview)fx?.blast(distance)},
    swing(power){fx?.swing(power)},
    hit(club,power){if(effects)level(true);fx?.hit(club,power)},
    impact(kind,speed){
      if(speed>5&&effects)level(true);
      fx?.impact(kind,speed);
    }
  };
}

// A short noise transient for material texture, plus pitched resonances.
// The rolling noise uses a single loop with continuous gain and filter changes.
function makeEffects(ctx){
  const master=ctx.createGain(),noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  master.gain.value=0;master.connect(ctx.destination);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  let enabled=false,lastHit=-1;
  const rolling=ctx.createBufferSource(),timbre=ctx.createBiquadFilter(),rumble=ctx.createGain();
  rolling.buffer=noise;rolling.loop=true;
  rumble.gain.value=0;timbre.type='lowpass';
  rolling.connect(timbre).connect(rumble).connect(master);rolling.start();
  function sound(type,from,to,gain,duration,delay=0,attack=.003){
    if(!enabled||ctx.state!=='running')return;
    const t=ctx.currentTime+delay,volume=ctx.createGain();
    let src,pitch;
    if(type==='noise'){
      const filter=ctx.createBiquadFilter();
      filter.type='bandpass';filter.Q.value=.72;
      src=ctx.createBufferSource();src.buffer=noise;
      src.connect(filter).connect(volume);pitch=filter.frequency;
    }else{
      src=ctx.createOscillator();src.type=type;src.connect(volume);pitch=src.frequency;
    }
    pitch.setValueAtTime(from,t);pitch.exponentialRampToValueAtTime(to,t+duration);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(gain,t+attack);
    volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
    volume.connect(master);src.start(t);src.stop(t+duration+.005);
  }
  return {
    enable(v){
      if(enabled===v)return;
      enabled=v;
      master.gain.setTargetAtTime(v?1:0,ctx.currentTime,.012);
      if(!v)rumble.gain.setTargetAtTime(0,ctx.currentTime,.015);
    },
    blast(distance){
      const gain=.32/(1+distance/95);
      sound('noise',510,73,gain,1.12);
      sound('sine',104,29,gain*.68,.89,.023,.015);
      sound('noise',155,70,gain*.56,1.44,.19,.063);
      for(let i=0;i<7;i++)sound('noise',3300-i*190,660,gain*.26,.19,.29+i*.086);
    },
    swing(power){sound('noise',340,2800,.075+.17*power,.26,0,.125)},
    hit(club,power){
      const putt=club==='putter',wood=club==='driver'||club==='wood';
      const gain=.06+.19*power;
      sound('noise',putt?1550:4200,680,gain*1.5,.069);
      sound('triangle',putt?660:wood?370:1160,putt?240:175,gain,.109);
      if(!putt)sound('sine',wood?2440:3430,1680,gain*.36,.17);
    },
    roll(s,kind){
      if(!enabled)return;
      const speed=s?.phase==='roll'?Math.hypot(s.vx,s.vz):0;
      const soft=['rough','deepRough','sand','jungle'].includes(kind);
      const t=ctx.currentTime;
      if(speed)timbre.frequency.setTargetAtTime((soft?450:200)+Math.min(16,speed)*55,t,.04);
      rumble.gain.setTargetAtTime(Math.min(1,speed/5)*(soft?.12:.075),t,.04);
    },
    impact(kind,speed){
      if(!enabled||speed<.65)return;
      const g=Math.min(.39,.08+speed*.014);
      if(kind==='hole'){
        for(const [i,n] of [870,654,425].entries())sound('triangle',n,n*.75,.14,.124,i*.067);
        sound('noise',1250,320,.2,.18);
        return;
      }
      if(kind==='water'){
        sound('noise',550,4500,.42,.56,0,.038);
        sound('noise',1850,340,.25,.72,.119,.06);
        sound('sine',248,60,.2,.21);return;
      }
      if(kind==='ob'){sound('sine',196,97,.12,.26);return}
      if(ctx.currentTime-lastHit<.044)return;
      lastHit=ctx.currentTime;
      const hard=['wall','rock','street','deck','roof','wood'].includes(kind);
      const sand=kind==='sand',grass=['rough','jungle','deepRough','leaves'].includes(kind);
      sound('noise',sand?4800:grass?3300:hard?2450:980,grass?1160:460,g,sand?.38:grass?.27:.11);
      if(kind!=='leaves')sound('sine',hard?570:165,hard?128:53,g*(hard?.52:.43),.14);
      if(hard)sound('triangle',kind==='wood'?370:1440,280,g*.25,.084);
    }
  };
}

// Original procedural bird calls, mixed into the existing natural-ambience
// bus. No additional AudioContext, downloads or autoplay requirements.
function makeBirdVoice(ctx){
 const bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
 let enabled=false,last=-Infinity;
 const patterns={
  tern:[[.00,2900,4200,2600,.12],[.19,3200,3900,2400,.10],[.38,2800,3600,2100,.16]],
  gull:[[0,1050,1760,920,.30],[.39,1200,1880,1050,.25]],
  raptor:[[0,1700,2750,1250,.36],[.51,1850,2600,1350,.27]],
  alpine:[[0,2400,3500,2100,.12],[.17,2800,4000,2600,.10],[.33,2450,3400,1900,.17]],
  urban:[[0,560,790,460,.20],[.26,620,860,480,.22],[.57,570,740,430,.17]]
 };
 return {enable(v){if(v===enabled)return;enabled=v;bus.gain.setTargetAtTime(v?1:0,ctx.currentTime,.04)},call({kind,distance,pan=0,variation=0}){
  if(!enabled||ctx.state!=='running'||!Number.isFinite(distance)||distance>180||ctx.currentTime-last<1.4)return;
  last=ctx.currentTime;
  const output=ctx.createGain(),filter=ctx.createBiquadFilter(),spatial=typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;
  const vol=.12/(1+(distance/46)**1.45),pitch=1+Math.max(-.09,Math.min(.09,variation));
  output.gain.value=vol;filter.type='lowpass';filter.frequency.value=Math.max(1700,7500-distance*29);
  output.connect(filter);if(spatial){spatial.pan.value=Math.max(-.9,Math.min(.9,pan));filter.connect(spatial);spatial.connect(bus)}else filter.connect(bus);
  const notes=patterns[kind]||patterns.tern;let remaining=notes.length*2;
  for(const [delay,start,peak,end,duration] of notes){
   const t=ctx.currentTime+.015+delay;
   for(const harmonic of [1,2]){
    const osc=ctx.createOscillator(),env=ctx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(start*pitch*harmonic,t);osc.frequency.exponentialRampToValueAtTime(peak*pitch*harmonic,t+duration*.32);osc.frequency.exponentialRampToValueAtTime(end*pitch*harmonic,t+duration);
    env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(harmonic===1?.66:.13,t+.018);env.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(env);env.connect(output);osc.start(t);osc.stop(t+duration+.015);
    osc.onended=()=>{osc.disconnect();env.disconnect();if(--remaining===0){output.disconnect();filter.disconnect();spatial?.disconnect()}};
   }
  }
 }};
}
