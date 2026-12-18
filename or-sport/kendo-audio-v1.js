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
 function unlock(){try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=.66;master.connect(ctx.destination);sfx=ctx.createGain();sfx.gain.value=.78;sfx.connect(master);room=ctx.createConvolver();const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.52),ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2)*.36;}room.buffer=ir;const wet=ctx.createGain();wet.gain.value=.18;room.connect(wet);wet.connect(master);noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
 function tone(f,to,d,v,delay=0,type='sine',dest=sfx){if(!ctx||!dest)return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.015);}
 function burst(d,v,lo,hi,delay=0,dest=sfx,sweep=false){if(!ctx||!noise||!dest)return;const t=ctx.currentTime+delay,n=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noise;hp.type='highpass';hp.frequency.value=lo;lp.type='lowpass';lp.frequency.setValueAtTime(hi,t);if(sweep)lp.frequency.exponentialRampToValueAtTime(Math.max(lo+50,hi*.26),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.018,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(hp);hp.connect(lp);lp.connect(g);g.connect(dest);if(dest===sfx&&room)g.connect(room);n.start(t,Math.random()*.7,d+.02);}
 function wood(power=1){burst(.075,.28*power,850,7900);burst(.12,.12*power,220,1700,.009);for(const [f,v] of [[370,.12],[840,.075],[1760,.048],[2890,.023]])tone(f,f*.7,.09,v*power,0,'triangle');}
 function crowd(win){burst(win?.84:.48,win?.09:.045,260,2200,.06);for(let i=0;i<(win?7:3);i++){burst(.045,.055,700,3900,.09+i*.073+Math.random()*.035);if(win)tone(480+Math.random()*220,300+Math.random()*180,.15,.012,.13+i*.065,'triangle')}}
 function duck(){if(music.paused)return;music.volume=.16;clearTimeout(duckTimer);duckTimer=setTimeout(()=>{if(game)music.volume=.25},350);}
 function play(kind){unlock();if(!ctx)return;switch(kind){
 case 'swing':burst(.16,.17,300,4600,0,sfx,true);burst(.075,.06,180,1100,.035);break;
 case 'enemySwing':burst(.15,.10,450,3800,0,sfx,true);break;
 case 'block':wood(1);burst(.045,.08,2000,9500,.02);duck();break;
 case 'blocked':wood(.65);break;
 case 'point':wood(1.12);tone(138,69,.19,.14);tone(587,587,.14,.045,.12,'triangle');tone(784,784,.20,.045,.23,'triangle');crowd(true);duck();break;
 case 'lost':wood(.85);tone(165,78,.23,.16);crowd(false);duck();break;
 case 'ready':tone(440,440,.32,.075,0,'triangle');tone(660,660,.24,.05,.14,'triangle');break;
 case 'windup':burst(.14,.055,100,850);break;
 case 'step':burst(.09,.046,80,650);tone(86,47,.085,.025);break;
 case 'win':crowd(true);[392,523,659,784].forEach((f,i)=>tone(f,f,.32,.055,i*.12,'triangle'));break;
 case 'lose':crowd(false);[330,262,196].forEach((f,i)=>tone(f,f,.38,.045,i*.16,'triangle'));break;
 }}
 function startAmbience(){if(!ctx||ambience)return;const n=ctx.createBufferSource(),lp=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noise;n.loop=true;hp.type='highpass';hp.frequency.value=180;lp.type='lowpass';lp.frequency.value=950;g.gain.value=.017;n.connect(hp);hp.connect(lp);lp.connect(g);g.connect(master);n.start();ambience={n,g}}
 function stopAmbience(){if(ambience){try{ambience.n.stop()}catch{}ambience=null}}
 function stopFallback(){if(beatTimer){clearInterval(beatTimer);beatTimer=null}}
 function fallback(){if(!game||document.hidden||beatTimer||!ctx)return;report({title:'Dojo rhythm',artist:'OR-SPORT · original fallback',id:null});let n=0;const tick=()=>{if(!game||document.hidden)return;const k=n++%8;if(k===0||k===3||k===4)tone(k===0?105:84,45,.24,.075,0,'sine',master);if(k===2||k===6)burst(.075,.024,800,2700,0,master);if(k%2===0)tone([220,196,165,196][Math.floor(k/2)],110,.20,.018,0,'triangle',master);burst(.035,.012,1800,5100,0,master)};tick();beatTimer=setInterval(tick,260)}
 function shuffled(){const a=[...CITYMUS_KENDO];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a[0]?.id===lastId&&a.length>1)[a[0],a[1]]=[a[1],a[0]];return a}
 function advance(){if(!game||document.hidden)return;clearTimeout(loadTimer);if(failures>=CITYMUS_KENDO.length){music.pause();current=null;fallback();return}if(!queue.length)queue=shuffled();current=queue.shift();lastId=current.id;const token=++serial;music.src=current.url;music.volume=.25;report({...current,loading:true});loadTimer=setTimeout(()=>{if(token===serial&&game&&music.readyState<2){failures++;advance()}},6500);music.play().catch(()=>{if(token!==serial||!game||document.hidden)return;failures++;advance()})}
 music.addEventListener('playing',()=>{if(!game||document.hidden){music.pause();return}clearTimeout(loadTimer);failures=0;stopFallback();if(current)report(current)});
 music.addEventListener('ended',()=>{if(game){failures=0;advance()}});
 music.addEventListener('error',()=>{if(!game||document.hidden||!current)return;const token=serial;setTimeout(()=>{if(token===serial&&game){failures++;advance()}},0)});
 function start(){unlock();game=true;failures=0;queue=shuffled();stopFallback();startAmbience();advance()}
 function stop(){game=false;serial++;clearTimeout(loadTimer);clearTimeout(duckTimer);music.pause();music.removeAttribute('src');music.load();current=null;stopFallback();stopAmbience();report(null)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(loadTimer);music.pause();stopFallback();stopAmbience();ctx?.suspend().catch(()=>{});}else if(game){unlock();startAmbience();if(current){const token=serial;music.play().catch(()=>{if(token===serial){failures++;advance()}})}else fallback()}});
 window.addEventListener('pagehide',stop);
 return {unlock,play,start,stop};
}
