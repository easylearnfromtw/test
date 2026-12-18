// OR-SPORT / original short-track arcade simulation. No third-party game code copied.
import * as T from 'three';
import {previewEnabled,previewRender,previewError} from './scene-preview-v11.js?v=12';
import {getSelected,opponents} from './character-registry.js?v=pedestrian-1';
import {createDanceAvatar} from '../ball/dance-avatars.js?v=pedestrian-2';
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mod=(v,n)=>(v%n+n)%n;
const R=8.25,LAP=111.12,L=(LAP-2*Math.PI*R)/2,DIST=500,OFFSET=mod(-DIST,LAP),STEP=1/120;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const TRICKS={
 twizzle:{name:'旋轉步',label:'旋轉步',base:180,duration:1.35,min:5.5,max:12.8,zone:'straight',cam:'orbit',boost:.8},
 jump:{name:'旋轉跳躍',label:'跳躍',base:220,duration:1.10,min:7,max:12.8,zone:'straight',cam:'side',boost:1.35},
 spread:{name:'大一字滑行',label:'大一字',base:150,duration:1.65,min:4.5,max:11.5,zone:'any',cam:'front',boost:.35},
 hydro:{name:'低姿滑行',label:'壓低滑行',base:260,duration:1.45,min:6,max:12.6,zone:'turn',cam:'low',boost:.75},
 crossover:{name:'交叉步衝刺',label:'交叉步',base:120,duration:1.20,min:4.5,max:14.5,zone:'turn',cam:'rear',boost:1.8}
};
function path(d,lane=0){let u=mod(d,LAP),x,z,dx,dz,turn=false,r=R+lane;
 if(u<L){x=r;z=L/2-u;dx=0;dz=-1}
 else if((u-=L)<Math.PI*R){let a=u/R;x=r*Math.cos(a);z=-L/2-r*Math.sin(a);dx=-Math.sin(a);dz=-Math.cos(a);turn=true}
 else if((u-=Math.PI*R)<L){x=-r;z=-L/2+u;dx=0;dz=1}
 else {u-=L;let a=u/R;x=-r*Math.cos(a);z=L/2+r*Math.sin(a);dx=Math.sin(a);dz=Math.cos(a);turn=true}
 return {x,z,dx,dz,turn,yaw:Math.atan2(dx,dz)};
}
function fresh(){return {phase:'count',count:3.3,t:0,goAge:0,d:0,v:0,lane:0,stamina:1,lean:false,lastFoot:0,lastStroke:-10,stroke:0,combo:0,style:0,trickCombo:0,bestTrickCombo:0,comboTime:0,trick:null,cooldown:0,lastTrick:'',trickCounts:{},bestTrick:null,quality:0,power:0,fall:0,falseStarts:0,notice:'準備起跑，向下拉住',noticeAge:0,finish:null,ai:[0,1,2].map((i)=>({d:0,v:0,lane:[.95,1.85,2.75][i],finish:null,pace:[10.1,10.8,11.4][i]}))}}
let s=fresh(),running=false,paused=false,drag=null,scene,camera,renderer,skaters=[],acc=0,last=0,clock=0,audio,finishSaved=false;
const world=$('world'), controls=$('controls'),meter=$('meter'),prompt=$('prompt');
$('name').textContent='直排輪競速';$('en').textContent='INLINE RACE & STYLE / 500 M';$('title').textContent='500 公尺・直排輪競速技巧';
const help='四人同場500公尺競速。向下拉住起跑鍵，聽到訊號再放手。左右腳交替蹬地，彎道壓彎。直道可旋轉、跳躍；彎道可壓低滑行或交叉步；大一字不限路段。技巧完成可獲得分數、連段與加速，施展時鏡頭自動跟拍。';
$('description').textContent=help;
const style=document.createElement('style');style.textContent='#controls{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));max-width:570px;margin:auto;gap:5px;align-items:end}#controls.skateStart{display:flex}#controls button[data-trick]{font-size:12px;background:linear-gradient(160deg,#245776,#183346);border-color:#8dd8ef88}#controls button[data-trick][aria-disabled=true]{opacity:.55}#controls button[data-trick].active{background:#d2f3ef;color:#183346}#controls button[data-key=lean]{grid-column:span 2}#controls button[data-key=right]{grid-column:span 1}#controls button[data-key=start]{flex:1}#stats{white-space:normal;min-width:min(310px,90vw)}#controls.skateStart{bottom:calc(env(safe-area-inset-bottom) + 22vh)}#controls button{min-width:0;max-width:none;min-height:40px;width:100%;padding:9px 3px;font-size:12px}#controls button[data-key=start]{max-width:240px;min-height:80px;background:linear-gradient(180deg,#285b82,#142b38);border-color:#8bddfa}#controls button[hidden]{display:none}#stats{max-width:96vw;font-size:12px;padding:9px 10px}#prompt{padding:0 10px;font-size:15px}#meter{height:11px;top:calc(env(safe-area-inset-top) + 155px)}#skateTether{position:absolute;z-index:3;pointer-events:none;height:3px;transform-origin:0 50%;background:#b7f1ff;box-shadow:0 0 10px #4adaff;border-radius:9px}#skateTether[hidden]{display:none}';document.head.append(style);
const tether=document.createElement('div');tether.id='skateTether';tether.hidden=true;world.append(tether);
function beep(freq=620,dur=.12,vol=.055){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch{}}
function note(msg,time=1.5){s.notice=msg;s.noticeAge=time}
function startPower(p){if(s.phase==='count'){s.falseStarts++;s.power=0;s.count=3.3;note('搶跑！重新準備',2);beep(180,.3);if(s.falseStarts>=2)finish('第二次搶跑 · 取消資格');return}
 if(s.phase!=='go')return;s.phase='race';s.v=1.5+5.8*clamp(p,0,1)*Math.exp(-s.goAge*.6);s.power=0;note(p>.65?'漂亮起跑！':'出發！');beep(850,.15);}
function stroke(side){if(s.phase!=='race'||s.fall>0||s.trick)return;const gap=s.t-s.lastStroke;if(gap<.16)return;
 const alternating=s.lastFoot!==side,quality=s.lastFoot===0?.8:alternating?clamp(1-Math.abs(gap-.52)/.55,.12,1):.12;
 s.quality=quality;s.lastFoot=side;s.lastStroke=s.t;s.stroke=1;s.combo=quality>.65?s.combo+1:0;
 s.v=clamp(s.v+(0.35+quality*1.35)*(.65+.35*s.stamina)*(1-s.v/18),0,15.4);
 s.stamina=clamp(s.stamina-(quality<.4?.014:.005),.15,1);
 note(quality>.78?'完美節奏 ×'+s.combo:alternating?'保持交替節奏':'換另一隻腳！',.75);beep(quality>.78?540:310,.065,.025);
}
function available(key){
 const def=TRICKS[key],q=path(OFFSET+s.d,s.lane);
 if(s.phase!=='race'||s.fall>0||s.trick||s.cooldown>0)return false;
 if(s.v<def.min||s.v>def.max||s.stamina<.15)return false;
 return def.zone==='any'||(def.zone==='turn')===q.turn;
}
function triggerTrick(key){
 if(s.phase!=='race'||s.trick||s.fall>0)return;
 const def=TRICKS[key],q=path(OFFSET+s.d,s.lane);
 if(s.cooldown>0)return note('技巧冷卻中',.65);
 if(s.v<def.min)return note('速度不足，先蹬地',.9);
 if(s.v>def.max)return note('速度過快，先減速',.9);
 if(s.stamina<.15)return note('體力不足',.9);
 if(def.zone!=='any'&&(def.zone==='turn')!==q.turn)return note(def.zone==='turn'?'請在彎道施展':'請在直道施展',.9);
 s.trick={key,age:0,quality:1,startV:s.v};s.stamina=Math.max(.15,s.stamina-.025);note(def.name,def.duration);beep(690,.10,.045);
}
function failTrick(){
 s.trick=null;s.cooldown=1.1;s.trickCombo=0;s.comboTime=0;s.combo=0;s.fall=1.35;s.v*=.48;s.style=Math.max(0,s.style-50);note('技巧失衡 · -50 分',1.35);beep(165,.25);
}
function completeTrick(){
 const t=s.trick,def=TRICKS[t.key];
 if(t.quality<.35){failTrick();return}
 s.trickCombo=s.comboTime>0?s.trickCombo+1:1;s.comboTime=5.0;s.bestTrickCombo=Math.max(s.bestTrickCombo,s.trickCombo);
 const count=s.trickCounts[t.key]||0;
 const quality=clamp(t.quality,.35,1),variety=s.lastTrick!==t.key?1.12:.88;
 const pts=Math.round(def.base*(.60+.4*quality)*variety*Math.max(.45,1-count*.10)*(1+Math.min(5,s.trickCombo-1)*.15));
 s.style+=pts;s.trickCounts[t.key]=count+1;s.lastTrick=t.key;
 if(!s.bestTrick||pts>s.bestTrick.pts)s.bestTrick={name:def.name,pts};
 s.v=clamp(s.v+def.boost*quality,0,16);if(t.key==='spread')s.stamina=clamp(s.stamina+.12,.15,1);
 s.trick=null;s.cooldown=.65;note(def.name+' +'+pts+' · Combo ×'+s.trickCombo,1.25);beep(920,.12,.05);
 try{navigator.vibrate?.(30)}catch{}
}
function tickTrick(dt,q){
 s.cooldown=Math.max(0,s.cooldown-dt);s.comboTime=Math.max(0,s.comboTime-dt);if(s.comboTime===0)s.trickCombo=0;
 if(!s.trick)return;
 const t=s.trick,def=TRICKS[t.key];t.age+=dt;
 if(t.key==='jump'&&q.turn)t.quality-=dt*(s.v>9?2.0:1.15);
 if(t.key==='twizzle'&&q.turn)t.quality-=dt*.75;
 if(t.key==='hydro'&&q.turn&&!s.lean)t.quality-=dt*1.3;
 if(t.key==='crossover'&&!q.turn)t.quality-=dt*.45;
 if(t.key==='spread'&&q.turn&&s.v>9&&!s.lean)t.quality-=dt*.75;
 if(s.brake)t.quality-=dt*.8;
 if(t.quality<.2){failTrick();return}
 if(t.age>=def.duration)completeTrick();
}
const buttons={};for(const [key,label] of [['start','↓ 向下拉・放手起跑'],['left','左腳蹬地'],['lean','壓彎'],['right','右腳蹬地'],['brake','減速'],...Object.entries(TRICKS).map(([key,t])=>[key,t.label])]){
 const b=document.createElement('button');b.dataset.key=key;if(TRICKS[key])b.dataset.trick='1';b.textContent=label;controls.append(b);buttons[key]=b;
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(!running)return;b.setPointerCapture(e.pointerId);b.classList.add('active');if(key==='start'&&(s.phase==='count'||s.phase==='go')){drag={id:e.pointerId,x:e.clientX,y:e.clientY};s.power=0;tether.hidden=false;tether.style.width='0px';}else if(key==='left'||key==='right')stroke(key==='left'?-1:1);else if(key==='lean')s.lean=true;else if(key==='brake')s.brake=true;else if(TRICKS[key])triggerTrick(key)});
 b.addEventListener('pointermove',e=>{if(key!=='start'||drag?.id!==e.pointerId)return;const dy=Math.max(0,e.clientY-drag.y),range=Math.max(55,Math.min(140,innerHeight*.18));s.power=clamp(dy/range,0,1);const dx=e.clientX-drag.x;tether.style.left=drag.x+'px';tether.style.top=drag.y+'px';tether.style.width=Math.hypot(dx,dy)+'px';tether.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'});
 const clear=(e,commit)=>{b.classList.remove('active');if(key==='lean')s.lean=false;if(key==='brake')s.brake=false;if(key==='start'&&drag?.id===e.pointerId){const p=s.power;drag=null;tether.hidden=true;s.power=0;if(commit&&running&&p>.035)startPower(p)}};
 b.addEventListener('pointerup',e=>clear(e,true));b.addEventListener('pointercancel',e=>clear(e,false));b.addEventListener('lostpointercapture',e=>clear(e,false));
}
for(const type of ['gesturestart','gesturechange','gestureend','contextmenu','dragstart','selectstart','dblclick'])world.addEventListener(type,e=>e.preventDefault(),{passive:false});
window.addEventListener('keydown',e=>{if(!running||!['ArrowLeft','ArrowRight','ArrowDown','ShiftLeft','ShiftRight','Space','Digit1','Digit2','Digit3','Digit4','Digit5'].includes(e.code))return;e.preventDefault();if(e.repeat)return;if(e.code==='ArrowLeft')stroke(-1);if(e.code==='ArrowRight')stroke(1);if(e.code.startsWith('Shift'))s.lean=true;if(e.code==='ArrowDown')s.brake=true;if(/^Digit[1-5]$/.test(e.code))triggerTrick(Object.keys(TRICKS)[Number(e.code.slice(-1))-1]);if(e.code==='Space'&&['count','go'].includes(s.phase)){s.keyboard=true;s.power=.05}});
window.addEventListener('keyup',e=>{if(e.code.startsWith('Shift'))s.lean=false;if(e.code==='ArrowDown')s.brake=false;if(e.code==='Space'&&s.keyboard){s.keyboard=false;if(running)startPower(s.power)}});
function clearInput(){drag=null;tether.hidden=true;s.lean=false;s.brake=false;s.keyboard=false;s.power=0;Object.values(buttons).forEach(b=>b.classList.remove('active'))}
function finish(reason){if(s.phase==='done')return;s.phase='done';s.trick=null;running=false;clearInput();const rank=1+s.ai.filter(a=>a.finish!==null&&a.finish<=s.t).length;$('title').textContent=reason||('第 '+rank+' 名');$('description').textContent=(reason?'本次用時 '+s.t.toFixed(2)+' 秒':'500 m · '+s.t.toFixed(2)+' 秒 · 第 '+rank+' 名 / 4 人')+'｜技巧 '+s.style+' 分｜最佳連段 ×'+s.bestTrickCombo+(s.bestTrick?'｜最佳動作 '+s.bestTrick.name+' +'+s.bestTrick.pts:'');$('start').textContent='再比一次';$('overlay').hidden=false;beep(800,.35);if(!finishSaved){finishSaved=true;try{let r=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');if(!Array.isArray(r))r=[];r.unshift({name:'直排輪',score:reason?'DQ':String(rank),note:$('description').textContent,date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(r.slice(0,100)))}catch{}}}
function tick(dt){s.noticeAge=Math.max(0,s.noticeAge-dt);if(s.keyboard)s.power=clamp(s.power+dt*1.25,0,1);
 if(s.phase==='count'){const before=Math.ceil(s.count);s.count-=dt;if(Math.ceil(s.count)!==before&&s.count>0)beep(410);if(s.count<=0){s.phase='go';s.goAge=0;s.noticeAge=0;beep(1050,.23)}return}
 if(s.phase==='go'||s.phase==='race'){s.t+=dt;s.goAge+=dt;
 for(let i=0;i<3;i++){const a=s.ai[i];if(a.finish!==null)continue;const delay=.15+i*.07;if(s.t<delay)continue;const q=path(OFFSET+a.d,a.lane),target=a.pace*(q.turn?.92:1)*(1+.035*Math.sin(s.t*.9+i));a.v+=(target-a.v)*Math.min(1,dt*.65);const old=a.d;a.d+=a.v*dt;if(a.d>=DIST){a.finish=s.t-dt+dt*(DIST-old)/(a.d-old);a.d=DIST}}
 if(s.phase==='go'){if(s.goAge>2.2){s.phase='race';s.v=1;note('起跑過慢，開始追趕！')}return}
 const q=path(OFFSET+s.d,s.lane);tickTrick(dt,q);s.stroke=Math.max(0,s.stroke-dt*2);s.stamina=clamp(s.stamina+dt*(s.t-s.lastStroke>.8?.014:.004),.15,1);
 if(s.fall>0){s.fall=Math.max(0,s.fall-dt);s.v*=Math.exp(-dt*2.4);if(s.fall===0)note('重新加速！')}
 else {const turnRisk=q.turn&&!s.lean&&s.v>11.8&&(!s.trick||s.trick.key!=='crossover');s.v=Math.max(0,s.v-dt*(.24+.0046*s.v*s.v+(s.brake?5.5:0)+(q.turn&&!s.lean?.48:0)));if(turnRisk){s.lane+=dt*1.7;if(s.lane>1.7){s.fall=1.7;s.v*=.48;s.trick=null;s.trickCombo=0;s.comboTime=0;note('過彎失衡！',1.7);beep(170,.25)}}else{s.lane*=Math.exp(-dt*(s.lean?2:1.1))}}
 s.lane=clamp(s.lane,0,2.1);
 const prev=s.d;s.d+=s.v*dt;if(s.d>=DIST){s.finish=s.t-dt+dt*(DIST-prev)/(s.d-prev);s.t=s.finish;s.d=DIST;finish();return}
 if(s.t>180)finish('時間到 · 未完賽');
 }}
function makeMat(c,r=.6,m=0){return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m})}
const ice=makeMat(0x727b85,.87,0),navy=makeMat(0x17354c),white=makeMat(0xf6f9fc),red=makeMat(0xe45e59),blue=makeMat(0x3877ae),steel=makeMat(0x91a9bd,.25,.65);
function box(p,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o}
function stripe(lane,color){const pts=[];for(let d=0;d<=LAP+.4;d+=.4){const q=path(d,lane);pts.push(V(q.x,.012,q.z))}scene.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color})))}
function mark(d,color){const a=path(d,-1),b=path(d,3.8),o=box(scene,(a.x+b.x)/2,.015,(a.z+b.z)/2,4.8,.018,.12,color);o.rotation.y=path(d).yaw;}
const trackMat=makeMat(0x376777,.81);const wheelMat=makeMat(0x232c36,.77),hubMat=makeMat(0xe1aa54,.40,.2);
function makeRink(){box(scene,0,-.16,0,30,.3,60,ice);{const vertices=[],indices=[],n=280;for(let i=0;i<=n;i++){for(const lane of [-1.2,3.7]){const q=path(i*LAP/n,lane);vertices.push(q.x,.005,q.z)}}for(let i=0;i<n;i++){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const m=trackMat.clone();m.side=T.DoubleSide;scene.add(new T.Mesh(g,m));}box(scene,0,-.4,0,55,.35,84,navy);
 for(const side of [-1,1]){box(scene,side*15,.6,0,.4,1.2,60,white);box(scene,side*15,1.24,0,.44,.10,60,blue);for(let k=0;k<4;k++)box(scene,side*(16+k*.95),.3+k*.65,0,.9,.6,61,k%2?blue:navy)}
 for(const side of [-1,1]){box(scene,0,.6,side*30,30,1.2,.4,white);box(scene,0,1.24,side*30,30,.10,.44,blue)}
 stripe(-1,0x527d9b);stripe(3.75,0x9dbbd0);mark(0,red);mark(OFFSET,blue);
 for(let d=0;d<LAP;d+=2.65){let q=path(d,-.85);if(q.turn)box(scene,q.x,.055,q.z,.18,.11,.18,navy)}
 for(let i=-4;i<=4;i++){box(scene,i*5,8,-32,3.6,.20,.7,white);box(scene,i*5,8,32,3.6,.20,.7,white)}
}
function makeSkater(id,i){const g=new T.Group(),rig=createDanceAvatar(id,{baseballTeam:i===0?0:1,number:i+1});g.add(rig.visual);scene.add(g);
 const blades=[-1,1].map(()=>{const b=new T.Group();box(b,0,.115,0,.09,.045,.37,steel);for(let k=0;k<4;k++){const z=(k-1.5)*.091;const wheel=new T.Mesh(new T.CylinderGeometry(.045,.045,.034,16),wheelMat);wheel.rotation.z=Math.PI/2;wheel.position.set(0,.049,z);b.add(wheel);const hub=new T.Mesh(new T.CylinderGeometry(.019,.019,.036,12),hubMat);hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);b.add(hub)}g.add(b);return b});
 const marker=new T.Mesh(new T.ConeGeometry(.14,.30,16),new T.MeshBasicMaterial({color:i===0?0x4feaff:0xe6a54c}));marker.rotation.z=Math.PI;marker.position.y=2.02;g.add(marker);
 return {g,rig,blades,marker};}
function pose(o,state,i){const q=path(OFFSET+state.d,state.lane),speed=state.v,phase=i===0?(s.t-s.lastStroke)*3.1:clock*(2.0+i*.14),swing=Math.sin(phase*Math.PI),stride=clamp(speed/8,0,1),lean=q.turn?(i===0?(s.lean?.30:.12):.26):0;
 o.g.position.set(q.x,0,q.z);o.g.rotation.y=q.yaw;
 let down=i===0&&s.fall>0?.50:.16+stride*.08,bodyRot=new T.Quaternion().setFromEuler(new T.Euler(.20+stride*.20,0,-lean));
 let legs=[-1,1].map((side,j)=>{const w=Math.max(0,swing*side)*stride;return {knee:V(side*(.15+.16*w),.49,.11+.08*w),ankle:V(side*(.14+.33*w),.15+.05*w,-.05-.30*w),pitch:-.08*w}});
 let arms=[-1,1].map(side=>({elbow:V(side*.25,1.08,-side*swing*.12),wrist:V(side*.16,.87,.10-side*swing*.19)}));
 let lift=0,bladeYaw=[-.14*stride,.14*stride];
 if(i===0&&s.trick){
  const t=s.trick,def=TRICKS[t.key],p=clamp(t.age/def.duration,0,1);
  const w=Math.min(1,p/.16,(1-p)/.18),smooth=w*w*(3-2*w);
  let K,A,rot=new T.Euler(.08,0,0),low=.10,face=0,by=[0,0];
  switch(t.key){
   case 'twizzle':face=4*Math.PI*(p*p*(3-2*p));K=[[-.08,.52,.08],[.12,.64,-.13]];A=[[-.08,.15,-.02],[.04,.32,-.20]];rot=new T.Euler(.05,0,0);break;
   case 'jump':lift=.65*Math.sin(Math.PI*p);face=Math.PI*2*p*p*(3-2*p);K=[[-.11,.56,.15],[.13,.58,.02]];A=[[-.12,.15,.05],[.08,.20,-.04]];rot=new T.Euler(.12,0,0);break;
   case 'spread':K=[[-.34,.48,.03],[.34,.48,.03]];A=[[-.52,.15,0],[.52,.15,0]];by=[-Math.PI*.42,Math.PI*.42];rot=new T.Euler(.02,0,-(q.turn?.16:0));break;
   case 'hydro':low=.48;K=[[-.29,.29,.17],[.31,.30,-.20]];A=[[-.24,.15,.30],[.53,.15,-.46]];rot=new T.Euler(.53,0,-.72);break;
   case 'crossover':{const a=Math.sin(p*Math.PI*4);low=.26;K=[[.08+.15*a,.45,.18],[-.08+.15*a,.48,-.07]];A=[[.10+.22*a,.15,.12],[-.10+.22*a,.15,-.24]];rot=new T.Euler(.31,0,-.42);break}
  }
  const armSets={
   twizzle:[[-.28,1.18,.12,-.10,1.02,.26],[.28,1.18,.12,.10,1.02,.26]],
   jump:[[-.24,1.25,.10,-.10,1.37,.26],[.24,1.25,.10,.10,1.37,.26]],
   spread:[[-.42,1.11,.03,-.70,1.08,.02],[.42,1.11,.03,.70,1.08,.02]],
   hydro:[[-.39,.54,.10,-.48,.18,.15],[.31,.70,-.15,.45,.53,-.28]],
   crossover:[[-.22,1.00,.18,-.12,.82,.30],[.30,1.00,-.15,.43,.82,-.26]]
  };
  legs.forEach((j,k)=>{j.knee.lerp(V(...K[k]),smooth);j.ankle.lerp(V(...A[k]),smooth);j.pitch*=1-smooth;bladeYaw[k]+=(by[k]-bladeYaw[k])*smooth});
  arms.forEach((j,k)=>{const a=armSets[t.key][k];j.elbow.lerp(V(...a.slice(0,3)),smooth);j.wrist.lerp(V(...a.slice(3,6)),smooth)});
  down+=(low-down)*smooth;bodyRot.slerp(new T.Quaternion().setFromEuler(rot),smooth);
  o.g.rotation.y=q.yaw+face;o.g.position.y=lift;
 }
 o.rig.driveJoints({bodyDelta:V(0,-down,0),bodyRotation:bodyRot,legs,arms,motion:{motionZ:speed,act:0,jump:0}},clock);
 legs.forEach((leg,j)=>{o.blades[j].position.set(leg.ankle.x,Math.max(0,leg.ankle.y-.15),leg.ankle.z);o.blades[j].rotation.y=bladeYaw[j]});
 o.marker.visible=i===0;
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=innerWidth<innerHeight?72:53;camera.updateProjectionMatrix()}
const camLook=V();let camInit=false;
function draw(){
 pose(skaters[0],s,0);s.ai.forEach((a,i)=>pose(skaters[i+1],a,i+1));
 const q=path(OFFSET+s.d,s.lane),origin=V(q.x,skaters[0].g.position.y,q.z),forward=V(q.dx,0,q.dz),right=V(q.dz,0,-q.dx);
 let target=origin.clone().addScaledVector(forward,-6.5).add(V(0,4.5,0)),look=origin.clone().addScaledVector(forward,2.6).add(V(0,.8,0));
 if(s.trick){
  const t=s.trick,def=TRICKS[t.key],p=clamp(t.age/def.duration,0,1);
  const a=def.cam==='orbit'?-.9+2.6*p:({side:1.42,front:2.34,low:1.25,rear:.60}[def.cam]||0);
  const dist=def.cam==='rear'?5.4:4.4,height=def.cam==='low'?.95:def.cam==='side'?2.1:2.35;
  target=origin.clone().addScaledVector(forward,-dist*Math.cos(a)).addScaledVector(right,dist*Math.sin(a)).add(V(0,height,0));
  look=origin.clone().add(V(0,def.cam==='low'?.60:1.0,0)).addScaledVector(forward,.25);
 }
 target.x=clamp(target.x,-14.1,14.1);target.z=clamp(target.z,-29,29);target.y=Math.max(.8,target.y);
 const dt=clamp(clock-lastCamera,.001,.10),k=1-Math.exp(-dt*(s.trick?10:8));lastCamera=clock;
 camera.position.lerp(target,k);if(!camInit){camLook.copy(look);camInit=true}else camLook.lerp(look,k);camera.lookAt(camLook);renderer.render(scene,camera);
}
let lastCamera=0;
function hud(){const starting=['count','go'].includes(s.phase),rank=1+s.ai.filter(a=>a.d>s.d||a.finish!==null).length;controls.classList.toggle('skateStart',starting);buttons.start.hidden=!starting;for(const k of ['left','right','lean','brake',...Object.keys(TRICKS)])buttons[k].hidden=starting;for(const k of Object.keys(TRICKS)){buttons[k].setAttribute('aria-disabled',String(!available(k)));buttons[k].classList.toggle('active',s.trick?.key===k)}
 meter.hidden=!(starting||s.phase==='race');meter.firstElementChild.style.width=Math.round((starting?s.power:s.stamina)*100)+'%';$('stats').textContent=rank+' / 4 名 · '+Math.floor(s.d)+' / 500 m · '+(s.v*3.6).toFixed(1)+' km/h · '+s.t.toFixed(1)+' s｜技巧 '+s.style+' · ×'+s.trickCombo;
 prompt.textContent=s.phase==='count'?(s.noticeAge>0?s.notice:'準備 '+Math.max(1,Math.ceil(s.count))+' · 拉住勿放'):s.phase==='go'?'GO！現在放手':s.phase==='race'?(s.trick?TRICKS[s.trick.key].name+' · '+Math.round(100*s.trick.age/TRICKS[s.trick.key].duration)+'%':s.noticeAge>0?s.notice:path(OFFSET+s.d).turn?'彎道 · 壓彎／交叉步':'直道 · 交替蹬地／技巧'):'';
}
function frame(now){if(previewEnabled){pose(skaters[0],s,0);s.ai.forEach((a,i)=>pose(skaters[i+1],a,i+1));previewRender(renderer,scene,camera,'inline');requestAnimationFrame(frame);return;}const dt=last?Math.min(.10,(now-last)/1000):0;last=now;clock+=dt;if(running){acc+=dt;while(acc>=STEP&&running){tick(STEP);acc-=STEP}}hud();draw();requestAnimationFrame(frame)}
function pause(){if(!running)return;running=false;paused=true;clearInput();$('title').textContent='暫停';$('description').textContent=help;$('start').textContent='繼續';$('overlay').hidden=false}
$('pause').onclick=pause;window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('start').onclick=()=>{if(previewEnabled)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}if(!paused){s=fresh();finishSaved=false;acc=0;camInit=false;const q=path(OFFSET);camera.position.set(q.x-q.dx*6.5,4.5,q.z-q.dz*6.5)}paused=false;running=true;last=0;clearInput();$('overlay').hidden=true};
try{scene=new T.Scene();scene.background=new T.Color(0x223c50);scene.fog=new T.Fog(0x223c50,40,90);camera=new T.PerspectiveCamera(60,1,.1,130);renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;scene.add(new T.HemisphereLight(0xf0f9ff,0x829cb0,2.1));const light=new T.DirectionalLight(0xe9f7ff,2.3);light.position.set(-8,16,7);scene.add(light);world.prepend(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;clearInput();$('title').textContent='圖形載入中斷';$('description').textContent='請重新整理';$('start').disabled=true;$('overlay').hidden=false});makeRink();const ids=opponents();skaters=[getSelected(),...Array.from({length:3},(_,i)=>ids[i%ids.length])].map(makeSkater);resize();window.addEventListener('resize',resize);const q=path(OFFSET);camera.position.set(q.x-q.dx*6.5,4.5,q.z-q.dz*6.5);$('start').disabled=false;$('start').textContent='開始競賽';requestAnimationFrame(frame)}catch(e){console.error(e);previewError(e.message);$('title').textContent='直排輪場載入失敗';$('description').textContent='請重新整理或返回大廳。'}
