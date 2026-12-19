// OR-SPORT Figure skating V7 / trace the dashed target route.
import * as T from 'three';
import {getSelected} from './character-registry.js?v=pedestrian-1';
import {createDanceAvatar} from '../ball/dance-avatars.js?v=pedestrian-2';
import {previewEnabled,previewRender,previewError} from './scene-preview-v11.js?v=12';
const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,DT=1/120,DURATION=90;
const world=$('world'),controls=$('controls'),meter=$('meter'),prompt=$('prompt');
let scene,camera,renderer,avatar,root,blades=[],shadow,clock=0,last=0,acc=0,running=false,paused=false,audio,camReady=false,camLook=V(),saved=false,beatNext=0;
let joyPointer=null,drawPointer=null,joy={x:0,z:0},draft=[],plan=null,zoneLine,zoneMesh,zonePositions,trail,trailBuffer,trailCount=0,target=null,targetSerial=0,guide,guideBuffer,guideStart,guideEnd;
const keyboard=new Set(),COOLDOWN=3,FALL_PENALTY=3,MAX_POINTS=96,MAX_LENGTH=42;
function fresh(){return {t:0,x:0,z:0,vx:0,vz:0,v:0,yaw:0,stamina:100,score:0,cool:0,fall:0,fallYaw:0,action:null,outside:false,outsideTime:0,outsideDebt:0,outsidePenalty:0,falls:0,jumps:0,best:0,earned:0,msg:'左手滑行，右手描摹虛線',notice:3,lastCost:0,similaritySum:0,similarityCount:0,lastSimilarity:null,done:false}}
let s=fresh();
function radii(t=s.t){const u=clamp(t/DURATION,0,1);return {x:13.2-10.5*u,z:26.5-21.1*u}}
function inside(x,z,t=s.t){const q=radii(t);return (x/q.x)**2+(z/q.z)**2<=1}
$('name').textContent='花式滑冰';$('en').textContent='FIGURE SKATING · V7 / TRACE CHALLENGE';$('title').textContent='虛線路徑挑戰';
const help='左手搖桿滑行，右手沿白金色虛線從起點描到終點，放開自動跳躍。越相似得分越高；亂畫不會加分。每次冷卻結束換一條新路線。體力不足跌倒扣3分，越界每秒扣1分，90秒內安全區持續縮小。';
$('description').textContent=help;
const css=document.createElement('style');css.textContent=`
html,body{overscroll-behavior:none!important;overflow:hidden;touch-action:none;-webkit-text-size-adjust:100%;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}#world,#world canvas,#joy,#joy *,#routePad,#routePad *{touch-action:none!important;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#world canvas{-webkit-user-drag:none}#overlay section{touch-action:pan-y!important;overscroll-behavior:contain} 

#world #controls{position:absolute;left:0;right:0;bottom:0;max-width:none;height:0;display:block;pointer-events:none;z-index:4}#world #controls[hidden]{display:none!important}
#joy,#routePad{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 21px);pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none}
#joy{left:calc(env(safe-area-inset-left) + 23px);width:132px;height:132px;border:2px solid #d7f1ff9c;border-radius:50%;background:#17384c9c;box-shadow:0 5px 18px #06182744}
#joyKnob{position:absolute;left:50%;top:50%;width:49px;height:49px;border-radius:50%;background:#d0edf4d9;border:2px solid white;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 3px 10px #0003}
#joy:after{content:'方向';position:absolute;left:0;right:0;bottom:8px;text-align:center;color:#d7eef9;font-size:11px;pointer-events:none}
#routePad{right:calc(env(safe-area-inset-right) + 23px);width:172px;height:172px;background:#18374deb;border:2px solid #c7f2ffae;border-radius:24px;overflow:hidden;box-shadow:0 5px 18px #06182755}
#routePad[data-state=ready]{border-color:#a9efd1}#routePad[data-state=risk]{border-color:#ffb18d}#routePad[data-state=cool]{border-color:#abc1d2;opacity:.83}
#routePad canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#routeLabel{position:absolute;top:5px;left:0;right:0;text-align:center;font-size:12px;font-weight:800;pointer-events:none;color:#eafaff}
#routeEstimate{position:absolute;bottom:5px;left:2px;right:2px;text-align:center;font-size:11px;font-weight:750;pointer-events:none;color:#d8efff;white-space:normal}
#world #stats{top:calc(env(safe-area-inset-top) + 66px);width:min(94vw,390px);white-space:normal;padding:8px 12px;font-size:14px;line-height:1.5}
#world #meter{top:calc(env(safe-area-inset-top) + 125px);width:min(260px,65vw);height:10px}#world #meter i{background:#89e2b3}
#world #prompt{top:calc(env(safe-area-inset-top) + 143px);left:4%;width:92%;font-size:14px;z-index:3}
#zoneStatus{position:absolute;top:calc(env(safe-area-inset-top) + 172px);left:50%;transform:translateX(-50%);font:800 12px system-ui;color:#e5f8ff;background:#17354bd9;border-radius:10px;padding:5px 10px;pointer-events:none;z-index:3;white-space:nowrap}#zoneStatus[data-out=true]{background:#9c353de8;color:#fff}
#world #zoneStatus[hidden]{display:none}#overlay section{max-height:90dvh;overflow:auto}
@media(max-width:380px){#joy{width:110px;height:110px}#routePad{width:148px;height:148px}}@media(max-height:480px) and (orientation:landscape){#joy{width:128px;height:128px}#routePad{width:156px;height:156px}#world #stats{top:calc(env(safe-area-inset-top) + 48px);font-size:12px}#world #meter{top:calc(env(safe-area-inset-top) + 104px)}#world #prompt{top:calc(env(safe-area-inset-top) + 119px)}#zoneStatus{top:calc(env(safe-area-inset-top) + 142px)}}
`;document.head.append(css);
const joyEl=document.createElement('div');joyEl.id='joy';joyEl.setAttribute('aria-label','方向搖桿');const knob=document.createElement('div');knob.id='joyKnob';joyEl.append(knob);controls.append(joyEl);
const pad=document.createElement('div');pad.id='routePad';pad.setAttribute('aria-label','繪製跳躍路徑');const pcv=document.createElement('canvas'),label=document.createElement('div'),estimate=document.createElement('div');label.id='routeLabel';estimate.id='routeEstimate';pad.append(pcv,label,estimate);controls.append(pad);const pc=pcv.getContext('2d');
const zoneStatus=document.createElement('div');zoneStatus.id='zoneStatus';zoneStatus.hidden=true;world.append(zoneStatus);
function note(m,d=1.6){s.msg=m;s.notice=d}
function tone(f,d=.12,gain=.04){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(gain,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
function vibrate(ms){try{navigator.vibrate?.(ms)}catch{}}
function setJoy(e){const r=joyEl.getBoundingClientRect(),radius=r.width*.32,x=(e.clientX-r.left-r.width/2)/radius,z=(e.clientY-r.top-r.height/2)/radius,l=Math.max(1,Math.hypot(x,z));joy.x=x/l;joy.z=z/l;knob.style.transform='translate(-50%,-50%) translate('+joy.x*radius+'px,'+joy.z*radius+'px)'}
joyEl.addEventListener('pointerdown',e=>{if(!running||joyPointer!==null)return;e.preventDefault();joyPointer=e.pointerId;joyEl.setPointerCapture(e.pointerId);setJoy(e)});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)setJoy(e)});
function stopJoy(e){if(e&&e.pointerId!==joyPointer)return;joyPointer=null;joy={x:0,z:0};knob.style.transform='translate(-50%,-50%)'}
for(const type of ['pointerup','pointercancel','lostpointercapture'])joyEl.addEventListener(type,stopJoy);
function mapScale(r){return Math.min(r.width,r.height)/24}
function localPoint(e){const r=pad.getBoundingClientRect(),k=mapScale(r);return {x:(e.clientX-r.left-r.width/2)/k,z:(e.clientY-r.top-r.height/2)/k}}
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
function analyse(points){if(points.length<2)return null;let length=0,turn=0,sharp=0;for(let i=1;i<points.length;i++){length+=distance(points[i-1],points[i]);if(i>1){const a=points[i-2],b=points[i-1],c=points[i],ax=b.x-a.x,az=b.z-a.z,bx=c.x-b.x,bz=c.z-b.z;const angle=Math.acos(clamp((ax*bx+az*bz)/Math.max(.0001,Math.hypot(ax,az)*Math.hypot(bx,bz)),-1,1));if(angle>.12)turn+=angle;if(angle>1.05)sharp++}}if(length<1.5)return null;
 const complexity=turn/Math.PI,rotations=clamp(Math.floor(complexity+.45),0,3),hops=clamp(Math.ceil(length/7)+Math.floor(complexity*.45),1,6);
 const score=Math.round((length*.53+complexity*2.6+hops*.75)*10)/10,cost=Math.round((8+length*1.05+complexity*6+sharp*1.1)*10)/10;
 return {length,turn,sharp,complexity,rotations,hops,score,cost,duration:clamp(length/5.3,1.15,5.8)};
}
function routeLength(points){let n=0;for(let i=1;i<points.length;i++)n+=distance(points[i-1],points[i]);return n}
// Target shapes use actual world metres, no size or rotation normalization that could reward shortcuts.
const SHAPES=[
 {name:'直線',base:7,points:[[0,0],[0,-7]]},
 {name:'弧線',base:10,points:Array.from({length:25},(_,i)=>{const u=i/24*Math.PI;return [3.5*(1-Math.cos(u)),-3.5*Math.sin(u)]})},
 {name:'S 型',base:13,points:Array.from({length:33},(_,i)=>{const u=i/32;return [2.5*Math.sin(u*TAU),-7*u]})},
 {name:'小迴圈',base:16,points:Array.from({length:41},(_,i)=>{const u=i/40*TAU;return [3.0*(1-Math.cos(u)),-3.0*Math.sin(u)]})},
 {name:'8 字',base:20,points:Array.from({length:65},(_,i)=>{const u=i/64*TAU;return [4.1*Math.sin(u),2.9*Math.sin(2*u)]})},
 {name:'折線',base:12,points:[[0,0],[-3,-3],[2,-5],[0,-7]]}
];
function resample(points,n=64){const len=routeLength(points);if(len<.0001)return Array.from({length:n},()=>({...points[0]}));const out=[],cum=[0];for(let i=1;i<points.length;i++)cum.push(cum[i-1]+distance(points[i-1],points[i]));let j=1;for(let i=0;i<n;i++){const d=len*i/(n-1);while(j<points.length-1&&cum[j]<d)j++;const f=clamp((d-cum[j-1])/Math.max(1e-8,cum[j]-cum[j-1]),0,1),a=points[j-1],b=points[j];out.push({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f})}return out}
function curveError(a,b){let err=0,n=0;for(let i=4;i<a.length-4;i+=4){const angle=p=>{const u=p[i-4],v=p[i],w=p[i+4],ax=v.x-u.x,az=v.z-u.z,bx=w.x-v.x,bz=w.z-v.z;return Math.atan2(ax*bz-az*bx,ax*bx+az*bz)};const diff=angle(a)-angle(b);err+=Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))/Math.PI;n++}return err/Math.max(1,n)}
function comparePath(points,goal){if(!goal||points.length<2)return 0;const len=routeLength(points),ref=goal.length;if(len<.3)return 0;const a=resample(points),b=resample(goal.points),extent=Math.max(1.2,...goal.points.map(p=>Math.hypot(p.x,p.z))),pos=a.reduce((sum,p,i)=>sum+distance(p,b[i]),0)/a.length/extent;
 const lengthError=Math.abs(len-ref)/ref,endpoint=distance(a[a.length-1],b[b.length-1])/extent,curve=curveError(a,b);
 const error=.55*pos+.20*lengthError+.15*curve+.10*endpoint;const coverage=clamp(len/ref,0,1);
 return clamp(1-error*1.8,0,1)*Math.min(1,coverage/.86);
}
function evaluate(points,goal){const actual=analyse(points);if(!actual||!goal)return null;const similarity=comparePath(points,goal),completion=clamp(actual.length/goal.length,0,1),score=Math.round(goal.base*similarity*similarity*Math.min(1,completion/.90)*10)/10;
 return {...actual,similarity,score,cost:Math.round((actual.cost+Math.max(0,actual.length-goal.length)*.35)*10)/10,grade:similarity>=.90?'PERFECT':similarity>=.75?'GREAT':similarity>=.55?'GOOD':similarity>=.35?'OK':'MISS'}
}
function nextTarget(){const order=[0,1,2,5,3,4],shape=SHAPES[order[targetSerial++%order.length]],q=radii(),scale=clamp(q.x/7,.46,1),angle=Math.hypot(s.x,s.z)>1.2?Math.atan2(-s.x,-s.z):0;
 // Base shapes point up (-z); rotate toward the centre, fitting both the pad and remaining rink.
 const co=Math.cos(-angle+Math.PI),si=Math.sin(-angle+Math.PI);
 const raw=shape.points.map(([x,z])=>({x:(x*co-z*si)*scale,z:(x*si+z*co)*scale}));
 const m=Math.max(1,...raw.map(p=>Math.max(Math.abs(p.x)/8,Math.abs(p.z)/7.7))),points=raw.map(p=>({x:p.x/m,z:p.z/m})),length=routeLength(points),metrics=analyse(points);
 target={name:shape.name,base:shape.base,points,length,cost:metrics?.cost||8};s.lastSimilarity=null;
}
function addPoint(e){if(draft.length>=MAX_POINTS)return;const p=localPoint(e),prev=draft[draft.length-1],q={x:clamp(p.x-drawPointer.origin.x,-11,11),z:clamp(p.z-drawPointer.origin.z,-11,11)};if(distance(prev,q)<.48)return;const remain=MAX_LENGTH-routeLength(draft);if(remain<=.001)return;if(distance(prev,q)>remain){const f=remain/distance(prev,q);q.x=prev.x+(q.x-prev.x)*f;q.z=prev.z+(q.z-prev.z)*f}draft.push(q);plan=evaluate(draft,target)}
function canPlan(){return running&&!s.action&&!s.fall&&s.cool<=0&&s.t<DURATION-.8}
pad.addEventListener('pointerdown',e=>{if(!canPlan()||drawPointer)return;e.preventDefault();const p=localPoint(e);if(Math.hypot(p.x,p.z)>1.65){note('從右側圓心開始畫線');return}drawPointer={id:e.pointerId,origin:{x:0,z:0}};pad.setPointerCapture(e.pointerId);draft=[{x:0,z:0}];plan=null;note('畫出路徑，放開執行',2)});
pad.addEventListener('pointermove',e=>{if(drawPointer?.id!==e.pointerId)return;const events=e.getCoalescedEvents?.();for(const p of events?.length?events:[e])addPoint(p)});
function cancelDraw(e){if(e&&drawPointer?.id!==e.pointerId)return;drawPointer=null;draft=[];plan=null}
function launch(e){if(drawPointer?.id!==e.pointerId)return;addPoint(e);const p=evaluate(draft,target);if(!p||!canPlan()){cancelDraw();note('路徑太短，請重新畫');return}
 const points=draft.map(q=>V(s.x+q.x,0,s.z+q.z));
 // Arc-length interpolation on the actual drawn polyline: preserve sharp turns and loops.
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+points[i].distanceTo(points[i-1]));
 s.action={...p,points,lengths,age:0,spent:0,startStamina:s.stamina,targetWorld:target.points.map(q=>V(s.x+q.x,0,s.z+q.z))};s.lastSimilarity=p.similarity;s.similaritySum+=p.similarity;s.similarityCount++;s.lastCost=p.cost;s.vx=s.vz=0;cancelDraw();note('相似度 '+Math.round(p.similarity*100)+'% · '+p.grade+' · 預估 +'+p.score.toFixed(1),p.duration);tone(690,.16);vibrate(20)}
pad.addEventListener('pointerup',launch);for(const type of ['pointercancel','lostpointercapture'])pad.addEventListener(type,cancelDraw);
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.preventDefault();keyboard.add(e.code)}});addEventListener('keyup',e=>keyboard.delete(e.code));
// Safari gesture guard. Independent pointer IDs preserve simultaneous joystick and path drawing.
const cancelNative=e=>{if(!previewEnabled&&e.cancelable)e.preventDefault()};
for(const k of ['gesturestart','gesturechange','gestureend','contextmenu','dragstart','selectstart','dblclick'])document.addEventListener(k,cancelNative,{capture:true,passive:false});
for(const k of ['touchstart','touchmove','touchend'])document.addEventListener(k,e=>{if(!previewEnabled&&running&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
document.addEventListener('wheel',e=>{if(!previewEnabled&&running&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
window.addEventListener('pointercancel',e=>{if(e.pointerId===joyPointer)stopJoy(e);if(e.pointerId===drawPointer?.id)cancelDraw(e)},{capture:true});
window.addEventListener('pagehide',()=>clearInput());
function sample(a,p){const d=clamp(p,0,1)*a.length;let j=1;while(j<a.lengths.length-1&&a.lengths[j]<d)j++;const lo=a.lengths[j-1],hi=a.lengths[j],v=a.points[j].clone().sub(a.points[j-1]);return {pos:a.points[j-1].clone().lerp(a.points[j],clamp((d-lo)/Math.max(.001,hi-lo),0,1)),yaw:Math.atan2(v.x,v.z)}}
function fall(reason){s.action=null;target=null;s.fall=1.6;s.fallYaw=s.yaw;s.falls++;s.score-=FALL_PENALTY;s.cool=COOLDOWN;s.vx=s.vz=0;s.v=0;note(reason+' · −'+FALL_PENALTY+' 分',2);tone(160,.3);vibrate(90)}
function complete(a){s.action=null;target=null;s.cool=COOLDOWN;s.jumps++;s.earned+=a.score;s.score+=a.score;s.best=Math.max(s.best,a.score);note(a.grade+' · 相似度 '+Math.round(a.similarity*100)+'% · +'+a.score.toFixed(1)+' 分',2);tone(930,.18);vibrate(30)}
function tick(dt){s.t=Math.min(DURATION,s.t+dt);s.notice=Math.max(0,s.notice-dt);if(!s.fall)s.cool=Math.max(0,s.cool-dt);
 if(s.action){const a=s.action;a.age=Math.min(a.duration,a.age+dt);const required=a.cost*a.age/a.duration,charge=required-a.spent;a.spent=required;s.stamina=Math.max(0,s.stamina-charge);const q=sample(a,a.age/a.duration);s.x=q.pos.x;s.z=q.pos.z;s.yaw=q.yaw;s.v=a.length/a.duration;
  if(Math.abs(s.x)>14.1||Math.abs(s.z)>28.6){s.x=clamp(s.x,-14.1,14.1);s.z=clamp(s.z,-28.6,28.6);fall('撞到護欄')}
  else if(s.stamina<=.001&&a.age<a.duration-.0001)fall('體力不足，跳躍失衡');
  else if(a.age>=a.duration){if(a.similarity<.35&&a.complexity>1.3)fall('路徑偏差過大，落冰失衡');else complete(a)}
 }else if(s.fall>0){s.fall=Math.max(0,s.fall-dt);s.stamina=clamp(s.stamina+dt*3,0,100)}
 else{let x=joy.x,z=joy.z;if(keyboard.has('ArrowLeft')||keyboard.has('KeyA'))x-=1;if(keyboard.has('ArrowRight')||keyboard.has('KeyD'))x+=1;if(keyboard.has('ArrowUp')||keyboard.has('KeyW'))z-=1;if(keyboard.has('ArrowDown')||keyboard.has('KeyS'))z+=1;const l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;const strength=Math.hypot(x,z),max=4.0+1.8*s.stamina/100,k=1-Math.exp(-dt*5);s.vx+=(x*max-s.vx)*k;s.vz+=(z*max-s.vz)*k;s.x=clamp(s.x+s.vx*dt,-14.1,14.1);s.z=clamp(s.z+s.vz*dt,-28.6,28.6);s.v=Math.hypot(s.vx,s.vz);if(s.v>.12){const y=Math.atan2(s.vx,s.vz),diff=Math.atan2(Math.sin(y-s.yaw),Math.cos(y-s.yaw));s.yaw+=diff*Math.min(1,dt*9)}s.stamina=clamp(s.stamina+dt*(strength>.75?1.1:strength>.2?3.2:7.2),0,100)}
 if(!target&&!s.action&&!s.fall&&s.cool<=0)nextTarget();
 s.outside=!inside(s.x,s.z);if(s.outside){s.outsideTime+=dt;s.outsideDebt+=dt;while(s.outsideDebt>=1-1e-9){s.outsideDebt-=1;s.outsidePenalty++;s.score-=1;tone(235,.08,.025)}}
 if(s.t>=beatNext){beatNext+=.55;tone([262,330,392,440,392,330,294,349][Math.floor(beatNext/.55)%8],.24,.012)}
 if(s.t>=DURATION)finish();
}
function clearInput(){const j=joyPointer,d=drawPointer?.id;stopJoy();cancelDraw();keyboard.clear();try{if(j!==null&&joyEl.hasPointerCapture(j))joyEl.releasePointerCapture(j);if(d!==undefined&&pad.hasPointerCapture(d))pad.releasePointerCapture(d)}catch{}}
function finish(){if(s.done)return;s.done=true;running=false;s.action=null;clearInput();$('title').textContent='演出結束 · '+s.score.toFixed(1)+' 分';$('description').textContent='跳躍得分 '+s.earned.toFixed(1)+'｜成功 '+s.jumps+' 次｜最高單次 '+s.best.toFixed(1)+'｜平均相似度 '+Math.round(100*s.similaritySum/Math.max(1,s.similarityCount))+'%｜跌倒 '+s.falls+' 次（−'+s.falls*FALL_PENALTY+'）｜越界 '+s.outsideTime.toFixed(1)+' 秒（−'+s.outsidePenalty+'）';$('start').textContent='再挑戰一次';$('overlay').hidden=false;controls.hidden=true;zoneStatus.hidden=true;if(!saved){saved=true;try{let h=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');if(!Array.isArray(h))h=[];h.unshift({name:'花式滑冰',score:s.score.toFixed(1),note:$('description').textContent,date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(h.slice(0,100)))}catch{}}}
const mat=(color,roughness=.6,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const ice=mat(0xe1f3fc,.22,.08),board=mat(0xf7faff),blue=mat(0x3e77ac),navy=mat(0x16334e),steel=mat(0xb2c7d6,.22,.65),pink=mat(0xd9b6cf);
function box(p,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o}
function rink(){box(scene,0,-.16,0,30,.3,60,ice);box(scene,0,-.4,0,58,.3,85,navy);
 for(const i of [-1,1]){box(scene,i*15,.6,0,.38,1.2,60,board);box(scene,i*15,1.23,0,.42,.11,60,blue);box(scene,0,.6,i*30,30,1.2,.38,board);box(scene,0,1.23,i*30,30,.11,.42,blue);for(let j=0;j<6;j++)box(scene,i*(16+j*.92),.34+j*.62,0,.88,.60,60,j%2?navy:blue)}
 for(let i=0;i<6;i++){box(scene,-12+i*4.8,3.4,-31,4.5,1.8,.25,i%2?pink:blue);box(scene,-12+i*4.8,3.4,31,4.5,1.8,.25,i%2?blue:pink)}
 const center=new T.Mesh(new T.RingGeometry(3.8,3.85,80),new T.MeshBasicMaterial({color:0x8daec6,side:T.DoubleSide}));center.rotation.x=-Math.PI/2;center.position.y=.008;scene.add(center);
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle='#203b57';ctx.fillRect(0,0,512,256);ctx.textAlign='center';ctx.fillStyle='#dbefff';ctx.font='bold 36px system-ui';ctx.fillText('OR-SPORT',256,85);ctx.font='bold 25px system-ui';ctx.fillText('FIGURE SKATING',256,132);ctx.font='18px system-ui';ctx.fillText('PATH CHALLENGE',256,177);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const screen=new T.Mesh(new T.PlaneGeometry(8,4),new T.MeshBasicMaterial({map:tex}));screen.position.set(0,6,-30.5);scene.add(screen);
}
function makePlayer(){root=new T.Group();scene.add(root);avatar=createDanceAvatar(getSelected());root.add(avatar.visual);for(let i=0;i<2;i++){const b=new T.Group();box(b,0,.035,0,.035,.065,.39,steel);box(b,0,.095,.11,.045,.065,.045,steel);box(b,0,.095,-.11,.045,.065,.045,steel);root.add(b);blades.push(b)}
 shadow=new T.Mesh(new T.CircleGeometry(.58,32),new T.MeshBasicMaterial({color:0x4c718a,transparent:true,opacity:.18,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.65,1);scene.add(shadow)}

function makeZone(){const n=96,vertices=new Float32Array(n*2*3),idx=[];for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i*2,j*2,i*2+1,i*2+1,j*2,j*2+1)}const g=new T.BufferGeometry();zonePositions=new T.BufferAttribute(vertices,3);zonePositions.setUsage(T.DynamicDrawUsage);g.setAttribute('position',zonePositions);g.setIndex(idx);zoneMesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0xcf334c,transparent:true,opacity:.20,side:T.DoubleSide,depthWrite:false}));zoneMesh.frustumCulled=false;scene.add(zoneMesh);
 const pts=Array.from({length:n},(_,i)=>V(Math.cos(i/n*TAU),.026,Math.sin(i/n*TAU)));zoneLine=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xe94e68}));scene.add(zoneLine);
 const tg=new T.BufferGeometry();trailBuffer=new T.BufferAttribute(new Float32Array(MAX_POINTS*3),3);trailBuffer.setUsage(T.DynamicDrawUsage);tg.setAttribute('position',trailBuffer);tg.setDrawRange(0,0);trail=new T.Line(tg,new T.LineBasicMaterial({color:0x2de7cc,depthTest:false}));trail.frustumCulled=false;trail.renderOrder=6;scene.add(trail);
 const gg=new T.BufferGeometry();guideBuffer=new T.BufferAttribute(new Float32Array(512*3),3);guideBuffer.setUsage(T.DynamicDrawUsage);gg.setAttribute('position',guideBuffer);gg.setDrawRange(0,0);guide=new T.LineSegments(gg,new T.LineBasicMaterial({color:0xffd16c,depthTest:false}));guide.renderOrder=5;guide.frustumCulled=false;scene.add(guide);
 const marker=(color,r)=>{const o=new T.Mesh(new T.RingGeometry(r*.63,r,32),new T.MeshBasicMaterial({color,side:T.DoubleSide,depthTest:false}));o.rotation.x=-Math.PI/2;o.renderOrder=7;scene.add(o);return o};guideStart=marker(0xffffff,.28);guideEnd=marker(0xffbf4d,.34)
}
function updateZone(){const q=radii(),n=96;zoneLine.scale.set(q.x,1,q.z);for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a),z=Math.sin(a),outer=Math.min(14.95/Math.max(.0001,Math.abs(x)),29.95/Math.max(.0001,Math.abs(z)));zonePositions.setXYZ(i*2,x*outer,.013,z*outer);zonePositions.setXYZ(i*2+1,x*q.x,.013,z*q.z)}zonePositions.needsUpdate=true;
 const pts=s.action?s.action.points:draft.map(p=>V(s.x+p.x,0,s.z+p.z));const risk=plan&&plan.cost>s.stamina;trail.material.color.setHex(risk?0xff6b55:0x16cda8);for(let i=0;i<pts.length;i++)trailBuffer.setXYZ(i,pts[i].x,.055,pts[i].z);trailBuffer.needsUpdate=true;trail.geometry.setDrawRange(0,pts.length);
 const gp=s.action?.targetWorld||(!s.cool&&!s.fall&&target?target.points.map(p=>V(s.x+p.x,0,s.z+p.z)):[]);let count=0;
 if(gp.length>1){const local=gp.map(p=>({x:p.x,z:p.z})),len=routeLength(local),n=Math.min(240,Math.max(2,Math.ceil(len/.24))),samples=resample(local,n+1);for(let i=0;i<n;i+=2){guideBuffer.setXYZ(count++,samples[i].x,.048,samples[i].z);guideBuffer.setXYZ(count++,samples[i+1].x,.048,samples[i+1].z)}guideStart.position.set(gp[0].x,.052,gp[0].z);guideEnd.position.set(gp[gp.length-1].x,.052,gp[gp.length-1].z)}
 guideBuffer.needsUpdate=true;guide.geometry.setDrawRange(0,count);guideStart.visible=guideEnd.visible=count>0
}
function pose(){const a=s.action,stride=clamp(s.v/5,0,1),sw=Math.sin(clock*9)*stride;
 let legs=[-1,1].map(k=>({knee:V(k*(.14+.13*Math.max(0,k*sw)),.50,.08),ankle:V(k*(.15+.22*Math.max(0,k*sw)),.15,-.07-.25*Math.max(0,k*sw)),pitch:0})),arms=[-1,1].map(k=>({elbow:V(k*.29,1.09,-k*sw*.10),wrist:V(k*.43,.90,-k*sw*.17)})),rot=new T.Euler(.18*stride,0,0),down=.10,lift=0,face=0,tilt=0;
 if(a){const p=clamp(a.age/a.duration,0,1),h=p*a.hops,phase=h-Math.floor(h),air=Math.sin(Math.PI*phase),bend=Math.min(1,air*1.8);lift=(.43+.09*a.rotations)*air;face=TAU*(Math.floor(a.rotations/a.hops)+(Math.floor(h)<a.rotations%a.hops?1:0))*phase;down=.07+.10*(1-air);legs.forEach((l,i)=>{const sign=i?1:-1;l.knee.lerp(V(sign*.10,.56,.09),bend);l.ankle.lerp(V(sign*.075,.17+(i?.06:0),-.06),bend)});arms.forEach((l,i)=>{const sign=i?1:-1;l.elbow.lerp(V(sign*.24,1.18,.13),bend);l.wrist.lerp(V(sign*.10,1.10,.24),bend)});rot=new T.Euler(.12,0,.08*Math.sin(p*TAU))}
 if(s.fall){const p=1-s.fall/1.6,falling=clamp(p/.22,0,1),rise=clamp((p-.64)/.36,0,1),w=falling*(1-rise);tilt=-1.35*w;down=.10+.15*w;lift=.05*w;legs=[{knee:V(-.18,.40,.24),ankle:V(-.24,.15,.44),pitch:0},{knee:V(.16,.43,-.15),ankle:V(.23,.15,-.32),pitch:0}];arms=[{elbow:V(-.33,1.03,.18),wrist:V(-.53,.80,.24)},{elbow:V(.33,1.03,.18),wrist:V(.53,.80,.24)}]}
 root.position.set(s.x,lift+.32*Math.abs(Math.sin(tilt)),s.z);root.rotation.set(tilt,s.yaw+face,0,'YXZ');avatar.driveJoints({bodyDelta:V(0,-down,0),bodyRotation:new T.Quaternion().setFromEuler(rot),legs,arms,motion:{motionZ:s.v,act:0,jump:lift}},clock);legs.forEach((l,i)=>{blades[i].position.set(l.ankle.x,Math.max(0,l.ankle.y-.15),l.ankle.z);blades[i].rotation.y=(i?1:-1)*.1*stride});shadow.position.set(s.x,.007,s.z);shadow.material.opacity=.18*(1-lift*.7)}
function draw(dt){updateZone();pose();if(previewEnabled){previewRender(renderer,scene,camera,'skating');return}const o=root.position.clone(),a=s.action;let target=o.clone().add(V(0,13,10)),look=o.clone().add(V(0,.4,0));if(a){const p=a.age/a.duration,angle=.6+1.15*p;target=o.clone().add(V(6*Math.sin(angle),4.1,6*Math.cos(angle)));look=o.clone().add(V(0,.9,0))}target.x=clamp(target.x,-14.2,14.2);target.z=clamp(target.z,-29,29);const k=1-Math.exp(-Math.max(dt,.001)*7);if(!camReady){camera.position.copy(target);camLook.copy(look);camReady=true}else{camera.position.lerp(target,k);camLook.lerp(look,k)}camera.lookAt(camLook);renderer.render(scene,camera)}
function drawPad(){const r=pad.getBoundingClientRect(),W=Math.max(1,r.width),H=Math.max(1,r.height),dpr=Math.min(devicePixelRatio||1,2);if(pcv.width!==Math.round(W*dpr)||pcv.height!==Math.round(H*dpr)){pcv.width=Math.round(W*dpr);pcv.height=Math.round(H*dpr)}pc.setTransform(dpr,0,0,dpr,0,0);pc.clearRect(0,0,W,H);const k=mapScale(r),cx=W/2,cy=H/2,q=radii();
 pc.save();pc.beginPath();pc.rect(0,22,W,H-42);pc.clip();pc.fillStyle='#91394745';pc.fillRect(0,0,W,H);pc.beginPath();pc.ellipse(cx-s.x*k,cy-s.z*k,q.x*k,q.z*k,0,0,TAU);pc.fillStyle='#327087';pc.fill();pc.strokeStyle='#f28996';pc.lineWidth=1.4;pc.stroke();
 pc.strokeStyle='#c7e6f42e';pc.lineWidth=1;pc.beginPath();pc.moveTo(cx,22);pc.lineTo(cx,H-20);pc.moveTo(0,cy);pc.lineTo(W,cy);pc.stroke();
 if(target&&!s.action&&!s.cool&&!s.fall){pc.beginPath();target.points.forEach((p,i)=>i?pc.lineTo(cx+p.x*k,cy+p.z*k):pc.moveTo(cx+p.x*k,cy+p.z*k));pc.setLineDash([5,4]);pc.strokeStyle='#ffe29a';pc.lineWidth=3;pc.lineJoin='round';pc.lineCap='round';pc.stroke();pc.setLineDash([]);const arrow=resample(target.points,12);for(const i of [2,5,8]){const a=arrow[i-1],b=arrow[i],dx=b.x-a.x,dz=b.z-a.z,ang=Math.atan2(dz,dx),x=cx+b.x*k,y=cy+b.z*k;pc.beginPath();pc.moveTo(x-5*Math.cos(ang-.55),y-5*Math.sin(ang-.55));pc.lineTo(x,y);pc.lineTo(x-5*Math.cos(ang+.55),y-5*Math.sin(ang+.55));pc.strokeStyle='#fff0c8';pc.lineWidth=1.6;pc.stroke()}const end=target.points[target.points.length-1];pc.beginPath();pc.arc(cx+end.x*k,cy+end.z*k,6,0,TAU);pc.strokeStyle='#ffcc69';pc.lineWidth=2;pc.stroke()}
 if(draft.length){pc.beginPath();pc.moveTo(cx,cy);draft.forEach(p=>pc.lineTo(cx+p.x*k,cy+p.z*k));pc.strokeStyle=plan&&plan.cost>s.stamina?'#ffad91':'#a4ffe4';pc.lineWidth=3.5;pc.lineJoin='round';pc.lineCap='round';pc.stroke()}
 pc.beginPath();pc.arc(cx,cy,drawPointer?4:6,0,TAU);pc.fillStyle='#d8fff5';pc.fill();pc.strokeStyle='#fff';pc.stroke();pc.restore();
 if(s.action){pad.dataset.state='cool';label.textContent='正在跳躍 · '+s.action.grade;estimate.textContent='相似 '+Math.round(s.action.similarity*100)+'% · +'+s.action.score.toFixed(1)+' 分'}
 else if(s.fall||s.cool>0){pad.dataset.state='cool';label.textContent='冷卻中';estimate.textContent=(s.fall+s.cool).toFixed(1)+' 秒'}
 else if(drawPointer){const risk=plan&&plan.cost>s.stamina;pad.dataset.state=risk?'risk':'ready';label.textContent=risk?'體力不足，可能跌倒':plan?'相似度 '+Math.round(plan.similarity*100)+'% · '+plan.grade:'沿虛線描摹';estimate.textContent=plan?'+'+plan.score.toFixed(1)+' 分 · 體力 −'+plan.cost.toFixed(0):'繼續畫線'}
 else{pad.dataset.state='ready';label.textContent=target?'描摹 '+target.name:'準備路線';estimate.textContent=target?'滿分 '+target.base+' · 體力約 −'+Math.round(target.cost):'從起點開始'}
}
function hud(){controls.hidden=!running;zoneStatus.hidden=!running;meter.hidden=!running;if(!running)return;$('stats').textContent='剩餘 '+Math.ceil(DURATION-s.t)+' 秒　｜　'+s.score.toFixed(1)+' 分　｜　體力 '+Math.round(s.stamina)+'%';meter.firstElementChild.style.width=s.stamina+'%';meter.firstElementChild.style.background=s.stamina<25?'#f08f83':'#89e2b3';prompt.textContent=s.outside?'越界！回到安全區 · 每秒 −1 分':s.notice?s.msg:s.cool>0?'冷卻中 · 滑行或休息恢復體力':'左手滑行 · 右手沿虛線描摹';zoneStatus.dataset.out=String(s.outside);zoneStatus.textContent=s.outside?'越界累計 '+s.outsideTime.toFixed(1)+'s　−'+s.outsidePenalty+' 分':'安全區剩餘 '+Math.round(radii().x/13.2*100)+'%';drawPad()}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=innerWidth<innerHeight?68:54;camera.updateProjectionMatrix()}
function frame(now){const dt=last?Math.min(.10,(now-last)/1000):0;last=now;clock+=dt;if(running&&!previewEnabled){acc+=dt;while(acc>=DT&&running){tick(DT);acc-=DT}}if(!previewEnabled)hud();draw(dt);requestAnimationFrame(frame)}
function pause(){if(!running)return;running=false;paused=true;clearInput();$('title').textContent='暫停';$('description').textContent=help;$('start').textContent='繼續';$('overlay').hidden=false;controls.hidden=true;zoneStatus.hidden=true}
$('pause').onclick=pause;addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('start').onclick=()=>{if(previewEnabled)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}if(!paused){s=fresh();targetSerial=0;target=null;nextTarget();saved=false;acc=0;beatNext=0;camReady=false}paused=false;running=true;clearInput();$('overlay').hidden=true;last=0};
try{scene=new T.Scene();scene.background=new T.Color(0x263b56);scene.fog=new T.Fog(0x263b56,50,110);camera=new T.PerspectiveCamera(60,1,.1,160);renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;scene.add(new T.HemisphereLight(0xf0f8ff,0x8194bb,2.4));const sun=new T.DirectionalLight(0xfff5ed,2.3);sun.position.set(-9,20,12);scene.add(sun);world.prepend(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;clearInput();previewError('圖形載入中斷');$('title').textContent='圖形載入中斷';$('start').disabled=true;$('overlay').hidden=false});rink();makeZone();makePlayer();resize();addEventListener('resize',resize);$('start').disabled=false;$('start').textContent='開始挑戰';requestAnimationFrame(frame)}catch(e){console.error(e);previewError(e.message);$('title').textContent='花式滑冰載入失敗';$('description').textContent='請重新整理或返回大廳。'}
