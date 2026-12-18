// OR-SPORT / original short-track arcade simulation. No third-party game code copied.
import * as T from 'three';
import {getSelected,opponents} from './character-registry.js?v=pedestrian-1';
import {createDanceAvatar} from '../ball/dance-avatars.js?v=pedestrian-2';
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mod=(v,n)=>(v%n+n)%n;
const R=8.25,LAP=111.12,L=(LAP-2*Math.PI*R)/2,DIST=500,OFFSET=mod(-DIST,LAP),STEP=1/120;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function path(d,lane=0){let u=mod(d,LAP),x,z,dx,dz,turn=false,r=R+lane;
 if(u<L){x=r;z=L/2-u;dx=0;dz=-1}
 else if((u-=L)<Math.PI*R){let a=u/R;x=r*Math.cos(a);z=-L/2-r*Math.sin(a);dx=-Math.sin(a);dz=-Math.cos(a);turn=true}
 else if((u-=Math.PI*R)<L){x=-r;z=-L/2+u;dx=0;dz=1}
 else {u-=L;let a=u/R;x=-r*Math.cos(a);z=L/2+r*Math.sin(a);dx=Math.sin(a);dz=Math.cos(a);turn=true}
 return {x,z,dx,dz,turn,yaw:Math.atan2(dx,dz)};
}
function fresh(){return {phase:'count',count:3.3,t:0,goAge:0,d:0,v:0,lane:0,stamina:1,lean:false,lastFoot:0,lastStroke:-10,stroke:0,combo:0,quality:0,power:0,fall:0,falseStarts:0,notice:'準備起跑，向下拉住',noticeAge:0,finish:null,ai:[0,1,2].map((i)=>({d:0,v:0,lane:[.95,1.85,2.75][i],finish:null,pace:[10.1,10.8,11.4][i]}))}}
let s=fresh(),running=false,paused=false,drag=null,scene,camera,renderer,skaters=[],acc=0,last=0,clock=0,audio,finishSaved=false;
const world=$('world'), controls=$('controls'),meter=$('meter'),prompt=$('prompt');
$('name').textContent='短道競速滑冰';$('en').textContent='SHORT TRACK / 500 M';$('title').textContent='500 公尺競速';
const help='四人同場競速。準備時向下拖曳起跑鍵，聽到出發訊號才放手；左右腳交替蹬冰，掌握節奏。彎道按住壓彎，避免高速失衡。先抵達終點者獲勝。';
$('description').textContent=help;
const style=document.createElement('style');style.textContent='#controls{gap:6px;align-items:flex-end}#controls.skateStart{bottom:calc(env(safe-area-inset-bottom) + 22vh)}#controls button{min-width:0;max-width:105px;padding:10px 4px;font-size:13px}#controls button[data-key=start]{max-width:240px;min-height:80px;background:linear-gradient(180deg,#285b82,#142b38);border-color:#8bddfa}#controls button[hidden]{display:none}#stats{max-width:96vw;font-size:12px;padding:9px 10px}#prompt{padding:0 10px;font-size:15px}#meter{height:11px;top:calc(env(safe-area-inset-top) + 155px)}#skateTether{position:absolute;z-index:3;pointer-events:none;height:3px;transform-origin:0 50%;background:#b7f1ff;box-shadow:0 0 10px #4adaff;border-radius:9px}#skateTether[hidden]{display:none}';document.head.append(style);
const tether=document.createElement('div');tether.id='skateTether';tether.hidden=true;world.append(tether);
function beep(freq=620,dur=.12,vol=.055){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch{}}
function note(msg,time=1.5){s.notice=msg;s.noticeAge=time}
function startPower(p){if(s.phase==='count'){s.falseStarts++;s.power=0;s.count=3.3;note('搶跑！重新準備',2);beep(180,.3);if(s.falseStarts>=2)finish('第二次搶跑 · 取消資格');return}
 if(s.phase!=='go')return;s.phase='race';s.v=1.5+5.8*clamp(p,0,1)*Math.exp(-s.goAge*.6);s.power=0;note(p>.65?'漂亮起跑！':'出發！');beep(850,.15);}
function stroke(side){if(s.phase!=='race'||s.fall>0)return;const gap=s.t-s.lastStroke;if(gap<.16)return;
 const alternating=s.lastFoot!==side,quality=s.lastFoot===0?.8:alternating?clamp(1-Math.abs(gap-.52)/.55,.12,1):.12;
 s.quality=quality;s.lastFoot=side;s.lastStroke=s.t;s.stroke=1;s.combo=quality>.65?s.combo+1:0;
 s.v=clamp(s.v+(0.35+quality*1.35)*(.65+.35*s.stamina)*(1-s.v/18),0,15.4);
 s.stamina=clamp(s.stamina-(quality<.4?.014:.005),.15,1);
 note(quality>.78?'完美節奏 ×'+s.combo:alternating?'保持交替節奏':'換另一隻腳！',.75);beep(quality>.78?540:310,.065,.025);
}
const buttons={};for(const [key,label] of [['start','↓ 向下拉・放手起跑'],['left','左腳蹬冰'],['lean','壓彎'],['right','右腳蹬冰'],['brake','減速']]){
 const b=document.createElement('button');b.dataset.key=key;b.textContent=label;controls.append(b);buttons[key]=b;
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(!running)return;b.setPointerCapture(e.pointerId);b.classList.add('active');if(key==='start'&&(s.phase==='count'||s.phase==='go')){drag={id:e.pointerId,x:e.clientX,y:e.clientY};s.power=0;tether.hidden=false;tether.style.width='0px';}else if(key==='left'||key==='right')stroke(key==='left'?-1:1);else if(key==='lean')s.lean=true;else if(key==='brake')s.brake=true});
 b.addEventListener('pointermove',e=>{if(key!=='start'||drag?.id!==e.pointerId)return;const dy=Math.max(0,e.clientY-drag.y),range=Math.max(55,Math.min(140,innerHeight*.18));s.power=clamp(dy/range,0,1);const dx=e.clientX-drag.x;tether.style.left=drag.x+'px';tether.style.top=drag.y+'px';tether.style.width=Math.hypot(dx,dy)+'px';tether.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'});
 const clear=(e,commit)=>{b.classList.remove('active');if(key==='lean')s.lean=false;if(key==='brake')s.brake=false;if(key==='start'&&drag?.id===e.pointerId){const p=s.power;drag=null;tether.hidden=true;s.power=0;if(commit&&running&&p>.035)startPower(p)}};
 b.addEventListener('pointerup',e=>clear(e,true));b.addEventListener('pointercancel',e=>clear(e,false));b.addEventListener('lostpointercapture',e=>clear(e,false));
}
for(const type of ['gesturestart','gesturechange','gestureend','contextmenu','dragstart','selectstart','dblclick'])world.addEventListener(type,e=>e.preventDefault(),{passive:false});
window.addEventListener('keydown',e=>{if(!running||!['ArrowLeft','ArrowRight','ArrowDown','ShiftLeft','ShiftRight','Space'].includes(e.code))return;e.preventDefault();if(e.repeat)return;if(e.code==='ArrowLeft')stroke(-1);if(e.code==='ArrowRight')stroke(1);if(e.code.startsWith('Shift'))s.lean=true;if(e.code==='ArrowDown')s.brake=true;if(e.code==='Space'&&['count','go'].includes(s.phase)){s.keyboard=true;s.power=.05}});
window.addEventListener('keyup',e=>{if(e.code.startsWith('Shift'))s.lean=false;if(e.code==='ArrowDown')s.brake=false;if(e.code==='Space'&&s.keyboard){s.keyboard=false;if(running)startPower(s.power)}});
function clearInput(){drag=null;tether.hidden=true;s.lean=false;s.brake=false;s.keyboard=false;s.power=0;Object.values(buttons).forEach(b=>b.classList.remove('active'))}
function finish(reason){if(s.phase==='done')return;s.phase='done';running=false;clearInput();const rank=1+s.ai.filter(a=>a.finish!==null&&a.finish<=s.t).length;$('title').textContent=reason||('第 '+rank+' 名');$('description').textContent=reason?('本次用時 '+s.t.toFixed(2)+' 秒'):('500 m · '+s.t.toFixed(2)+' 秒 · 第 '+rank+' 名 / 4 人');$('start').textContent='再比一次';$('overlay').hidden=false;beep(800,.35);if(!finishSaved){finishSaved=true;try{let r=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');if(!Array.isArray(r))r=[];r.unshift({name:'滑冰',score:reason?'DQ':String(rank),note:$('description').textContent,date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(r.slice(0,100)))}catch{}}}
function tick(dt){s.noticeAge=Math.max(0,s.noticeAge-dt);if(s.keyboard)s.power=clamp(s.power+dt*1.25,0,1);
 if(s.phase==='count'){const before=Math.ceil(s.count);s.count-=dt;if(Math.ceil(s.count)!==before&&s.count>0)beep(410);if(s.count<=0){s.phase='go';s.goAge=0;s.noticeAge=0;beep(1050,.23)}return}
 if(s.phase==='go'||s.phase==='race'){s.t+=dt;s.goAge+=dt;
 for(let i=0;i<3;i++){const a=s.ai[i];if(a.finish!==null)continue;const delay=.15+i*.07;if(s.t<delay)continue;const q=path(OFFSET+a.d,a.lane),target=a.pace*(q.turn?.92:1)*(1+.035*Math.sin(s.t*.9+i));a.v+=(target-a.v)*Math.min(1,dt*.65);const old=a.d;a.d+=a.v*dt;if(a.d>=DIST){a.finish=s.t-dt+dt*(DIST-old)/(a.d-old);a.d=DIST}}
 if(s.phase==='go'){if(s.goAge>2.2){s.phase='race';s.v=1;note('起跑過慢，開始追趕！')}return}
 const q=path(OFFSET+s.d,s.lane);s.stroke=Math.max(0,s.stroke-dt*2);s.stamina=clamp(s.stamina+dt*(s.t-s.lastStroke>.8?.014:.004),.15,1);
 if(s.fall>0){s.fall=Math.max(0,s.fall-dt);s.v*=Math.exp(-dt*2.4);if(s.fall===0)note('重新加速！')}
 else {const turnRisk=q.turn&&!s.lean&&s.v>11.8;s.v=Math.max(0,s.v-dt*(.13+.0038*s.v*s.v+(s.brake?5.5:0)+(q.turn&&!s.lean?.48:0)));if(turnRisk){s.lane+=dt*1.7;if(s.lane>1.7){s.fall=1.7;s.v*=.48;note('過彎失衡！',1.7);beep(170,.25)}}else{s.lane*=Math.exp(-dt*(s.lean?2:1.1))}}
 s.lane=clamp(s.lane,0,2.1);
 const prev=s.d;s.d+=s.v*dt;if(s.d>=DIST){s.finish=s.t-dt+dt*(DIST-prev)/(s.d-prev);s.t=s.finish;s.d=DIST;finish();return}
 if(s.t>180)finish('時間到 · 未完賽');
 }}
function makeMat(c,r=.6,m=0){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m})}
const ice=makeMat(0xc5e4ef,.24,.12),navy=makeMat(0x17354c),white=makeMat(0xf6f9fc),red=makeMat(0xe45e59),blue=makeMat(0x3877ae),steel=makeMat(0x91a9bd,.25,.65);
function box(p,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o}
function stripe(lane,color){const pts=[];for(let d=0;d<=LAP+.4;d+=.4){const q=path(d,lane);pts.push(V(q.x,.012,q.z))}scene.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color})))}
function mark(d,color){const a=path(d,-1),b=path(d,3.8),o=box(scene,(a.x+b.x)/2,.015,(a.z+b.z)/2,4.8,.018,.12,color);o.rotation.y=path(d).yaw;}
function makeRink(){box(scene,0,-.16,0,30,.3,60,ice);box(scene,0,-.4,0,55,.35,84,navy);
 for(const side of [-1,1]){box(scene,side*15,.6,0,.4,1.2,60,white);box(scene,side*15,1.24,0,.44,.10,60,blue);for(let k=0;k<4;k++)box(scene,side*(16+k*.95),.3+k*.65,0,.9,.6,61,k%2?blue:navy)}
 for(const side of [-1,1]){box(scene,0,.6,side*30,30,1.2,.4,white);box(scene,0,1.24,side*30,30,.10,.44,blue)}
 stripe(-1,0x527d9b);stripe(3.75,0x9dbbd0);mark(0,red);mark(OFFSET,blue);
 for(let d=0;d<LAP;d+=2.65){let q=path(d,-.85);if(q.turn)box(scene,q.x,.055,q.z,.18,.11,.18,navy)}
 for(let i=-4;i<=4;i++){box(scene,i*5,8,-32,3.6,.20,.7,white);box(scene,i*5,8,32,3.6,.20,.7,white)}
}
function makeSkater(id,i){const g=new T.Group(),rig=createDanceAvatar(id,{baseballTeam:i===0?0:1,number:i+1});g.add(rig.visual);scene.add(g);
 const blades=[-1,1].map(()=>{const b=new T.Group();box(b,0,.045,0,.10,.07,.36,steel);box(b,0,.11,0,.065,.075,.14,navy);g.add(b);return b});
 const marker=new T.Mesh(new T.ConeGeometry(.14,.30,16),new T.MeshBasicMaterial({color:i===0?0x4feaff:0xe6a54c}));marker.rotation.z=Math.PI;marker.position.y=2.02;g.add(marker);
 return {g,rig,blades,marker};}
function pose(o,state,i){const q=path(OFFSET+state.d,state.lane),speed=state.v,phase=i===0?(s.t-s.lastStroke)*3.1:clock*(2.0+i*.14),swing=Math.sin(phase*Math.PI),stride=clamp(speed/8,0,1),lean=q.turn?(i===0?(s.lean?.30:.12):.26):0;
 o.g.position.set(q.x,0,q.z);o.g.rotation.y=q.yaw;
 const down=i===0&&s.fall>0?.50:.16+stride*.08,bodyRot=new T.Quaternion().setFromEuler(new T.Euler(.20+stride*.20,0,-lean));
 const legs=[-1,1].map((side,j)=>{const w=Math.max(0,swing*side)*stride;return {knee:V(side*(.15+.16*w),.49,.11+.08*w),ankle:V(side*(.14+.33*w),.15+.05*w,-.05-.30*w),pitch:-.08*w}});
 const arms=[-1,1].map(side=>({elbow:V(side*.25,1.08,-side*swing*.12),wrist:V(side*.16,.87,.10-side*swing*.19)}));
 o.rig.driveJoints({bodyDelta:V(0,-down,0),bodyRotation:bodyRot,legs,arms,motion:{motionZ:speed,act:0,jump:0}},clock);
 legs.forEach((leg,j)=>{o.blades[j].position.set(leg.ankle.x,Math.max(0,leg.ankle.y-.15),leg.ankle.z);o.blades[j].rotation.y=(j?1:-1)*.14*stride});
 o.marker.visible=i===0;
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=innerWidth<innerHeight?72:53;camera.updateProjectionMatrix()}
function draw(){pose(skaters[0],s,0);s.ai.forEach((a,i)=>pose(skaters[i+1],a,i+1));const q=path(OFFSET+s.d,s.lane),target=V(q.x-q.dx*6.5,4.5,q.z-q.dz*6.5);camera.position.lerp(target,1-Math.exp(-Math.max(.016,clock-lastCamera)*6));lastCamera=clock;camera.lookAt(q.x+q.dx*7,.6,q.z+q.dz*7);renderer.render(scene,camera)}
let lastCamera=0;
function hud(){const starting=['count','go'].includes(s.phase),rank=1+s.ai.filter(a=>a.d>s.d||a.finish!==null).length;controls.classList.toggle('skateStart',starting);buttons.start.hidden=!starting;for(const k of ['left','right','lean','brake'])buttons[k].hidden=starting;
 meter.hidden=!(starting||s.phase==='race');meter.firstElementChild.style.width=Math.round((starting?s.power:s.stamina)*100)+'%';$('stats').textContent=rank+' / 4 名 · '+Math.floor(s.d)+' / 500 m · '+(s.v*3.6).toFixed(1)+' km/h · '+s.t.toFixed(1)+' s';
 prompt.textContent=s.phase==='count'?(s.noticeAge>0?s.notice:'準備 '+Math.max(1,Math.ceil(s.count))+' · 拉住勿放'):s.phase==='go'?'GO！現在放手':s.phase==='race'?(s.noticeAge>0?s.notice:path(OFFSET+s.d).turn?'彎道 · 按住壓彎':'直道 · 左右交替蹬冰'):'';
}
function frame(now){const dt=last?Math.min(.10,(now-last)/1000):0;last=now;clock+=dt;if(running){acc+=dt;while(acc>=STEP&&running){tick(STEP);acc-=STEP}}hud();draw();requestAnimationFrame(frame)}
function pause(){if(!running)return;running=false;paused=true;clearInput();$('title').textContent='暫停';$('description').textContent=help;$('start').textContent='繼續';$('overlay').hidden=false}
$('pause').onclick=pause;window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('start').onclick=()=>{try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}if(!paused){s=fresh();finishSaved=false;acc=0;const q=path(OFFSET);camera.position.set(q.x-q.dx*6.5,4.5,q.z-q.dz*6.5)}paused=false;running=true;last=0;clearInput();$('overlay').hidden=true};
try{scene=new T.Scene();scene.background=new T.Color(0x223c50);scene.fog=new T.Fog(0x223c50,40,90);camera=new T.PerspectiveCamera(60,1,.1,130);renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;scene.add(new T.HemisphereLight(0xf0f9ff,0x829cb0,2.1));const light=new T.DirectionalLight(0xe9f7ff,2.3);light.position.set(-8,16,7);scene.add(light);world.prepend(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;clearInput();$('title').textContent='圖形載入中斷';$('description').textContent='請重新整理';$('start').disabled=true;$('overlay').hidden=false});makeRink();const ids=opponents();skaters=[getSelected(),...Array.from({length:3},(_,i)=>ids[i%ids.length])].map(makeSkater);resize();window.addEventListener('resize',resize);const q=path(OFFSET);camera.position.set(q.x-q.dx*6.5,4.5,q.z-q.dz*6.5);$('start').disabled=false;$('start').textContent='開始競賽';requestAnimationFrame(frame)}catch(e){console.error(e);$('title').textContent='冰場載入失敗';$('description').textContent='請重新整理或返回大廳。'}
