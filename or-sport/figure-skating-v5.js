// OR-SPORT / Figure skating: original arcade free program, independent of inline racing.
import * as T from 'three';
import {getSelected} from './character-registry.js?v=pedestrian-1';
import {createDanceAvatar} from '../ball/dance-avatars.js?v=pedestrian-2';
import {previewEnabled,previewRender,previewError} from './scene-preview-v11.js?v=12';
const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,DT=1/120,DURATION=90;
const moves={
 waltz:{name:'華爾滋跳',group:'jump',base:1.1,duration:1.1,rot:.5,min:2.2,max:6.4,cam:'side'},
 axel:{name:'Axel 一周半跳',group:'jump',base:3.3,duration:1.45,rot:1.5,min:3.5,max:7.0,cam:'side'},
 lutz:{name:'Lutz 兩周跳',group:'jump',base:4.2,duration:1.55,rot:2,min:4,max:7.5,cam:'side'},
 upright:{name:'直立旋轉',group:'spin',base:2.0,duration:2.7,rot:4,min:.2,max:5.6,cam:'orbit'},
 sit:{name:'蹲轉',group:'spin',base:2.5,duration:2.9,rot:4,min:.2,max:5.5,cam:'low'},
 camel:{name:'燕式旋轉',group:'spin',base:3.0,duration:3.0,rot:3,min:.4,max:5.6,cam:'orbit'},
 spiral:{name:'燕式滑行',group:'step',base:2.1,duration:2.8,rot:0,min:2,max:6.8,cam:'front'},
 spread:{name:'大一字',group:'step',base:1.8,duration:2.4,rot:0,min:1.5,max:6.5,cam:'front'},
 step:{name:'步法組合',group:'step',base:3.0,duration:2.5,rot:0,min:1.5,max:7,cam:'rear'}
};
let s,scene,camera,renderer,avatar,root,blades=[],shadow,clock=0,last=0,acc=0,running=false,paused=false,audio,beatNext=0,camLook=V(),camReady=false;
const held=new Set(),world=$('world'),controls=$('controls'),meter=$('meter'),prompt=$('prompt');
// Rhythm chart and touch gestures are original; no competitor assets or code.
const programs=[
 {name:'晨光圓舞曲',difficulty:'入門',beat:.60,keys:['waltz','upright','spiral','step','spread','waltz','sit','step','camel'],threshold:1.2,window:.24},
 {name:'冰上夜曲',difficulty:'進階',beat:.52,keys:['axel','sit','step','spiral','lutz','camel','step','spread','axel'],threshold:1.65,window:.19},
 {name:'極光幻想',difficulty:'專家',beat:.46,keys:['lutz','camel','axel','step','sit','spiral','lutz','spread','step','axel','upright'],threshold:2.0,window:.15}
];
let simple=true,selection=0,program=programs[0],chart=[],pointer=null,route,guideDots=[],guideMarker,cueRing,finishSaved=false;
const smooth=(a,b,t)=>a+(b-a)*t;
function makeChart(p){return p.keys.map((key,i)=>({key,time:p.beat*Math.round((7+i*(75/(p.keys.length-1)))/p.beat),started:false,done:false})).concat([{key:'finale',time:88.2,started:false,done:false}])}
function fresh(){return {t:0,x:0,z:8,yaw:Math.PI,v:0,move:null,fall:0,cool:0,tes:0,deductions:0,counts:{},groups:new Set(),visited:new Set(),flow:0,good:0,attempts:0,records:[],msg:'跟隨冰面引導線',notice:0,chain:0,bestChain:0,lastGroup:'',lastFinish:-10,done:false,routeU:0,trackTime:0,trackHit:0,finale:0,finalePose:0,comboJump:0}}
s=fresh();chart=makeChart(program);
$('name').textContent='花式滑冰';$('en').textContent='FIGURE SKATING · V5 / ONE BUTTON';$('title').textContent='一鍵花式滑冰';
const help='右下角只有一個大按鈕：亮起「跳躍」時點一下，顯示「旋轉」或「保持」時長按，節拍時等「現在點」再點。其他時間自動滑行。';
$('description').textContent=help;
const css=document.createElement('style');css.textContent=`
#controls{display:block;max-width:430px;margin:auto;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);pointer-events:none}
#figPad{pointer-events:auto;position:relative;width:100%;height:clamp(106px,21dvh,166px);border-radius:24px;background:linear-gradient(150deg,#18354ce8,#10243be6);border:1px solid #b8e7fc88;overflow:hidden;touch-action:none;box-shadow:0 10px 24px #101e3544}
#figPad canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#figPadText{position:absolute;left:0;right:0;top:8px;text-align:center;font-size:12px;font-weight:800;pointer-events:none;color:#e5f4ff;text-shadow:0 2px 5px #000}
#stats{white-space:normal;width:min(94vw,480px);font-size:12px}#prompt{font-size:15px;padding:0 10px;top:calc(env(safe-area-inset-top) + 120px)}#meter{height:9px;top:calc(env(safe-area-inset-top) + 153px)}#meter i{background:linear-gradient(90deg,#86d9ff,#f6d68a)}
#figLog{position:absolute;top:calc(env(safe-area-inset-top) + 170px);left:12px;right:12px;z-index:2;font-size:11px;color:#e4f6ff;text-shadow:0 2px 4px #000;pointer-events:none;text-align:center}
#figPrograms{display:grid;gap:5px;margin:8px 0 0}#figPrograms button{margin:0!important;text-align:left;padding:9px 12px;background:#234155!important;color:white!important;border:1px solid #c5e4ff45!important;font-size:13px}#figPrograms button.active{border-color:#b3e8ff!important;background:#35627c!important}#figPrograms[hidden]{display:none}
#figMode{display:flex;gap:6px;margin:8px 0;color:#e5f4ff}#figMode button{flex:1;margin:0!important;padding:8px!important;font-size:12px!important;background:#274357!important;color:#fff!important;border:1px solid #b4d9ef55!important}#figMode button.active{background:#42708b!important;border-color:#d0eeff!important}#figMode[hidden]{display:none}
#figPad{height:clamp(130px,24dvh,186px);border-radius:21px}#figPadText{font-size:15px;top:9px}#figPad[data-state=ready]{border-color:#e5be73;box-shadow:0 0 18px #f0c06a44}#figPad[data-state=hit]{border-color:#7ce5b1}#figPad[data-state=miss]{border-color:#fca8a1}#figPad[data-state=hold]{border-color:#9bdcff}
#figCue{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + clamp(130px,24dvh,186px) + 23px);z-index:3;text-align:center;width:min(91vw,360px);padding:9px 12px;border-radius:16px;background:#152c43e8;color:#fff;border:1px solid #c2e8ff66;pointer-events:none;box-shadow:0 4px 18px #0003}#figCue[hidden]{display:none}#figCue strong{display:block;font:800 20px system-ui;letter-spacing:.03em}#figCue span{font:600 12px system-ui;color:#d0e6f4}#figCue[data-state=ready]{background:#75551fdc;border-color:#f7d18c}#figCue[data-state=hit]{background:#215d49e8;border-color:#9aebc4}#figCue[data-state=miss]{background:#793c45e8;border-color:#ffd0cc}
#figLog{display:none}#prompt{display:none}#stats{font-size:13px;line-height:1.5}#meter{top:calc(env(safe-area-inset-top) + 125px)}

`;
css.textContent+=`
#world #controls{left:auto;right:calc(env(safe-area-inset-right) + 18px);bottom:calc(env(safe-area-inset-bottom) + 16px);width:132px;max-width:none;margin:0;z-index:4}
#world #figPad{height:132px;width:132px;border-radius:50%;background:none;border:0;box-shadow:none;overflow:visible;touch-action:none}
#world #figPad[hidden],#world #controls[hidden]{display:none!important}
#world #figPad canvas,#world #figPadText{display:none}
#world #figAction{position:absolute;inset:0;width:100%;height:100%;max-width:none;min-width:0;min-height:0;border:3px solid #e5f4fcaa;border-radius:50%;padding:8px;background:#214865ed;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;box-shadow:0 5px 22px #07182766;touch-action:none;font-weight:800;overflow:hidden}
#figAction strong{font-size:23px;line-height:1.08;pointer-events:none}#figAction small{font-size:13px;letter-spacing:0;color:inherit;pointer-events:none}#figAction .figSymbol{font-size:26px;line-height:1;pointer-events:none}#figAction .figFill{position:absolute;left:0;bottom:0;height:6px;width:0;background:#d7ffe5;pointer-events:none;transition:width .06s linear}
#world #figPad[data-state=ready] #figAction{background:#e8c278;color:#2a261f;border-color:#fff0b6}#world #figPad[data-state=hit] #figAction{background:#3d9a74;border-color:#b3ffde}#world #figPad[data-state=hold] #figAction{background:#326c99;border-color:#bfe7ff}#world #figPad[data-state=miss] #figAction{background:#9b414c;border-color:#ffd0cc}
#world #figCue{left:calc(env(safe-area-inset-left) + 16px);right:calc(env(safe-area-inset-right) + 162px);bottom:calc(env(safe-area-inset-bottom) + 26px);transform:none;width:auto;max-width:320px;text-align:left;padding:13px 15px;background:#132a40db}#world #figCue strong{font-size:21px}#world #figCue span{display:block;margin-top:4px;font-size:12px}#world #figCue[data-state=ready]{background:#72541edb}#world #figCue[data-state=hit]{background:#215d49e8}#world #figCue[data-state=miss]{background:#793c45e8}
#world #stats{font-size:15px;padding:8px 14px;width:auto;min-width:250px;white-space:nowrap}#world #meter{top:calc(env(safe-area-inset-top) + 119px)}#figMode{display:none!important}#overlay h2{letter-spacing:-.03em}#figPrograms button{border-radius:10px!important}#overlay section{max-height:90dvh;overflow:auto}
@media(max-width:380px){#world #controls,#world #figPad{width:112px}#world #figPad{height:112px}#world #figCue{right:142px}#figAction strong{font-size:20px}}
@media(max-height:480px) and (orientation:landscape){#world #controls{right:24px;bottom:14px}#world #figCue{left:22px;right:auto;width:240px;bottom:18px}#world #stats{top:calc(env(safe-area-inset-top) + 66px)}#world #meter{top:calc(env(safe-area-inset-top) + 106px)}}
`;document.head.append(css);
const log=document.createElement('div');log.id='figLog';world.append(log);
const pad=document.createElement('div');pad.id='figPad';const padCanvas=document.createElement('canvas');pad.append(padCanvas);const padText=document.createElement('div');padText.id='figPadText';pad.append(padText);controls.append(pad);const pc=padCanvas.getContext('2d');const action=document.createElement('button');action.type='button';action.id='figAction';action.setAttribute('aria-label','滑冰操作');const symbol=document.createElement('span');symbol.className='figSymbol';const actionName=document.createElement('strong'),actionHint=document.createElement('small'),actionFill=document.createElement('span');actionFill.className='figFill';action.append(symbol,actionName,actionHint,actionFill);pad.append(action);
const cue=document.createElement('div');cue.id='figCue';cue.hidden=true;const cueTitle=document.createElement('strong'),cueSub=document.createElement('span');cue.append(cueTitle,cueSub);world.append(cue);
const picker=document.createElement('div');picker.id='figPrograms';$('description').after(picker);
const mode=document.createElement('div');mode.id='figMode';picker.before(mode);for(const [label,value] of [['直覺操作',true],['完整手勢',false]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.classList.toggle('active',simple===value);b.onclick=()=>{simple=value;[...mode.children].forEach((el,i)=>el.classList.toggle('active',i===(simple?0:1)));$('description').textContent=simple?help:'跟著光點滑行、向上滑跳躍、畫圈旋轉、節奏點擊與長按姿勢。'};mode.append(b)}
programs.forEach((p,k)=>{const b=document.createElement('button');b.type='button';b.textContent=p.name+'　·　'+p.difficulty;b.classList.toggle('active',k===selection);b.onclick=()=>{selection=k;program=p;[...picker.children].forEach((el,n)=>el.classList.toggle('active',n===k))};picker.append(b)});
function tone(f,d=.13,gain=.04,type='sine'){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(gain,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
function note(m,d=1.2){s.msg=m;s.notice=d}
function actionLabel(key){const d=moves[key];return key==='finale'?'點一下謝幕':d?.group==='jump'?(simple?'點一下跳躍':'向上滑跳躍'):d?.group==='spin'?(simple?'按住旋轉':'沿圓環畫圈'):key==='step'?'光圈對準時點擊':'按住保持姿勢'}
function flash(kind){s.feedback=kind;s.feedbackUntil=s.t+.65;try{navigator.vibrate?.(kind==='hit'?15:8)}catch{}}
function pcs(){const accuracy=s.trackHit/Math.max(.01,s.trackTime),variety=s.groups.size/3,coverage=clamp(s.visited.size/35,0,1),execution=s.good/Math.max(1,s.attempts);return {composition:10*(.5*variety+.5*coverage),presentation:10*(.65*accuracy+.25*execution+.10*s.finale),skills:10*(.45*accuracy+.55*execution)}}
function total(){const p=pcs();return s.tes+(p.composition+p.presentation+p.skills)*.8-s.deductions}
function upcoming(){return chart.find(e=>!e.started)}
function begin(e){e.started=true;const d=e.key==='finale'?{group:'finale',duration:1.35,name:'結尾定格'}:moves[e.key];s.move={key:e.key,age:0,heading:s.yaw,speed:s.v,quality:0,swipe:false,spinAngle:0,spinDirection:0,taps:[],hold:0,combo:false,entry:e,duration:e.key==='step'?Math.max(d.duration,4*program.beat+.22):d.duration};if(e.key!=='finale')s.attempts++;note(d.name,d.duration);tone(660,.14,.04)}
function resolve(){const m=s.move;if(!m)return;const d=m.key==='finale'?null:moves[m.key];let quality=0;
 if(m.key==='finale'){s.finale=m.quality;s.finalePose=1;s.move=null;m.entry.done=true;note(m.quality>.5?'完美謝幕！':'演出結束',2);return}
 if(d.group==='jump')quality=m.quality;
 else if(d.group==='spin')quality=clamp(m.spinAngle/(TAU*program.threshold),0,1);
 else if(m.key==='step')quality=m.taps.reduce((a,b)=>a+b,0)/4;
 else quality=clamp(m.hold/(d.duration*.76),0,1);
 const fail=quality<.24,n=s.counts[m.key]||0,base=d.base*Math.max(.50,1-n*.16),goe=fail?-3:Math.round(quality*6)-1,pts=fail?0:Math.max(0,base*(1+goe*.10))+(m.combo?.55*quality:0);
 s.tes+=pts;s.counts[m.key]=n+1;s.groups.add(d.group);s.records.push({name:d.name+(m.combo?' + 接續跳':''),goe,pts,fail});s.move=null;m.entry.done=true;
 if(fail){flash('miss');s.fall=d.group==='jump'?.85:.28;s.deductions+=d.group==='jump'?1:.25;s.chain=0;note(d.name+' · MISS',1.2);tone(170,.22)}
 else{flash('hit');s.good++;s.chain=s.t-s.lastFinish<13?s.chain+1:1;s.lastFinish=s.t;s.bestChain=Math.max(s.bestChain,s.chain);if(m.combo)s.comboJump++;note((quality>.82?'PERFECT ':quality>.52?'GREAT ':'GOOD ')+d.name+' · '+pts.toFixed(2),1.4);tone(quality>.82?960:800,.17);try{navigator.vibrate?.(20)}catch{}}
}
function finish(){if(s.done)return;if(s.move)resolve();s.done=true;running=false;held.clear();pointer=null;const p=pcs(),score=Math.max(0,total());$('title').textContent='演出結束 · '+score.toFixed(2)+' 分';$('description').textContent='技術 TES '+s.tes.toFixed(2)+'｜演出 PCS '+((p.composition+p.presentation+p.skills)*.8).toFixed(2)+'｜扣分 '+s.deductions.toFixed(2)+'｜路線命中 '+Math.round(100*s.trackHit/Math.max(.01,s.trackTime))+'%｜最佳連段 ×'+s.bestChain+'｜接續跳 '+s.comboJump;$('start').textContent='再演出一次';picker.hidden=false;mode.hidden=false;cue.hidden=true;$('overlay').hidden=false;if(!finishSaved){finishSaved=true;try{let h=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');if(!Array.isArray(h))h=[];h.unshift({name:'花式滑冰',score:score.toFixed(2),note:$('description').textContent,date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(h.slice(0,100)))}catch{}}}
function padPoint(e){const r=pad.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}
function trackTarget(){return {x:.5+.27*Math.sin(s.routeU*TAU*2.0),y:.62+.15*Math.cos(s.routeU*TAU*3.0)}}
function stepTimes(d){return [1,2,3,4].map(i=>i*program.beat)}
function tap(){const m=s.move;if(!m)return;if(simple&&moves[m.key]?.group==='jump'){const p=m.age/m.duration;if(!m.swipe&&p<=.62){m.swipe=true;m.quality=clamp(1-Math.abs(p-.25)*1.65,.35,1);flash('hit');tone(880,.11)}else if(m.swipe&&p>=.67&&p<=.96&&!m.combo){m.combo=true;m.quality=Math.min(1,m.quality+.08);flash('hit');tone(1050,.09)}return}if(m.key==='finale'){m.quality=Math.max(m.quality,clamp(1-Math.abs(m.age-.70)*(simple?1.45:2),0,1));s.finalePose=1;flash('hit');return}
 if(m.key==='step'){const times=stepTimes(moves.step);let idx=-1,best=Infinity;times.forEach((t,i)=>{if(m.taps[i]===undefined&&Math.abs(t-m.age)<best){idx=i;best=Math.abs(t-m.age)}});const win=program.window*(simple?1.85:1.5);if(idx>=0&&best<=win){m.taps[idx]=clamp(1-best/(win*1.12),.15,1);flash('hit');tone(740,.08,.03)}}
}
pad.addEventListener('pointerdown',e=>{if(!running||pointer)return;e.preventDefault();pad.setPointerCapture(e.pointerId);const p=padPoint(e);pointer={id:e.pointerId,x:p.x,y:p.y,startX:p.x,startY:p.y,angle:null,move:s.move,swiped:false};tap()});
pad.addEventListener('pointermove',e=>{if(!running||pointer?.id!==e.pointerId)return;const p=padPoint(e),m=s.move;if(pointer.move!==m){pointer.move=m;pointer.startX=p.x;pointer.startY=p.y;pointer.angle=null;pointer.swiped=false}
 if(!simple&&m&&moves[m.key]?.group==='jump'){const dy=pointer.startY-p.y,dx=Math.abs(p.x-pointer.startX);if(!pointer.swiped&&dy>.23&&dx<.40){pointer.swiped=true;const phase=m.age/m.duration;if(phase<.50&&!m.swipe){m.swipe=true;m.quality=clamp(1-Math.abs(phase-.20)*2.25,.30,1);tone(880,.11)}else if(m.swipe&&phase>.65&&phase<.95&&!m.combo){m.combo=true;m.quality=Math.min(1,m.quality+.08);tone(1050,.09)}}}
 if(!simple&&m&&moves[m.key]?.group==='spin'){const r=pad.getBoundingClientRect(),x=(p.x-.5)*r.width/r.height,y=p.y-.57,rad=Math.hypot(x,y),ang=Math.atan2(y,x);if(rad>.12&&rad<1.2){if(pointer.angle!==null){let delta=ang-pointer.angle;while(delta>Math.PI)delta-=TAU;while(delta< -Math.PI)delta+=TAU;if(Math.abs(delta)<1.25&&Math.abs(delta)>.008){if(!m.spinDirection)m.spinDirection=Math.sign(delta);m.spinAngle=Math.max(0,m.spinAngle+delta*m.spinDirection)}}pointer.angle=ang}else pointer.angle=null}
 pointer.x=p.x;pointer.y=p.y});
function releasePointer(e){if(pointer?.id===e.pointerId)pointer=null}
pad.addEventListener('pointerup',releasePointer);pad.addEventListener('pointercancel',releasePointer);pad.addEventListener('lostpointercapture',releasePointer);
addEventListener('keydown',e=>{if(!running||!['Space','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))return;e.preventDefault();if(e.repeat)return;held.add(e.code);const m=s.move;if(e.code==='Space')tap();if(e.code==='ArrowUp'&&m&&moves[m.key]?.group==='jump'&&m.age/m.duration<.5){m.swipe=true;m.quality=clamp(1-Math.abs(m.age/m.duration-.20)*2.25,.30,1)}});
addEventListener('keyup',e=>held.delete(e.code));
for(const k of ['gesturestart','gesturechange','gestureend','contextmenu','dragstart','selectstart','dblclick'])world.addEventListener(k,e=>e.preventDefault(),{passive:false});
function tick(dt){s.t+=dt;s.notice=Math.max(0,s.notice-dt);s.fall=Math.max(0,s.fall-dt);
 const e=upcoming();if(e&&s.t>=e.time&&!s.move)begin(e);
 const m=s.move,d=m?moves[m.key]:null;let speed=3.9;
 if(m){m.age+=dt;if(m.key==='finale')speed=.2;
 else if(d.group==='spin'){speed=.30;if(simple&&(pointer||held.has('Space')))m.spinAngle+=dt*TAU*program.threshold/(m.duration*.76);else if(held.has('ArrowLeft')||held.has('ArrowRight'))m.spinAngle+=dt*TAU*.8}
 else if(d.group==='jump')speed=4.2;
 else if(m.key!=='step'&&(pointer||held.has('Space')))m.hold+=dt;
 if(m.age>=m.duration)resolve()}
 else if(!s.fall){const target=trackTarget();s.trackTime+=dt;if(pointer||held.has('Space')||simple){const accuracy=simple?(pointer||held.has('Space')?1:.72):held.has('Space')?.8:clamp(1-Math.hypot(pointer.x-target.x,pointer.y-target.y)*3.7,0,1);s.trackHit+=accuracy*dt;speed=3.2+accuracy*.9}else speed=2.9}
 if(s.fall)speed*=.35;
 if(s.finalePose&&s.t>89.1)speed=0;
 s.v=speed;s.routeU=(s.routeU+speed*dt/route.getLength())%1;
 const q=route.getPointAt(s.routeU),t=route.getTangentAt(s.routeU);s.x=q.x;s.z=q.z;s.yaw=Math.atan2(t.x,t.z);if(s.move||pointer||held.has('Space')||simple)s.visited.add(Math.floor((s.x+14)/4)+':'+Math.floor((s.z+28)/4));
 if(s.v>1.2&&!s.fall)s.flow+=dt;
 if(s.t>=beatNext){beatNext+=program.beat;const idx=Math.floor((beatNext+.001)/program.beat)%8,notes=selection===0?[262,330,392,440,392,330,294,349]:selection===1?[294,349,440,523,440,392,349,330]:[330,392,494,587,494,440,392,349];tone(notes[idx],program.beat*.72,.024,'triangle');if(idx%4===0)tone(notes[idx]/2,program.beat*.92,.015)}
 if(s.t>=DURATION){s.t=DURATION;finish()}
}
function createRoute(){route=new T.CatmullRomCurve3([V(0,0,19),V(-9,0,12),V(-10,0,-8),V(-4,0,-21),V(7,0,-18),V(10,0,-2),V(3,0,9),V(-4,0,0),V(2,0,-9),V(9,0,9),V(5,0,21)],true,'centripetal');
 const g=new T.BufferGeometry().setFromPoints(route.getSpacedPoints(180).map(q=>V(q.x,.016,q.z)));scene.add(new T.LineLoop(g,new T.LineBasicMaterial({color:0x57abc9,transparent:true,opacity:.5})));
 const geo=new T.CircleGeometry(.13,10),material=new T.MeshBasicMaterial({color:0x80c7e3,side:T.DoubleSide,transparent:true,opacity:.72});for(let i=0;i<64;i++){const q=route.getPointAt(i/64),dot=new T.Mesh(geo,material);dot.rotation.x=-Math.PI/2;dot.position.set(q.x,.020,q.z);scene.add(dot);guideDots.push(dot)}
 guideMarker=new T.Mesh(new T.RingGeometry(.37,.49,40),new T.MeshBasicMaterial({color:0x51e7ff,side:T.DoubleSide}));guideMarker.rotation.x=-Math.PI/2;scene.add(guideMarker);
 cueRing=new T.Mesh(new T.RingGeometry(.72,.88,48),new T.MeshBasicMaterial({color:0xffd06c,side:T.DoubleSide,transparent:true,opacity:.85}));cueRing.rotation.x=-Math.PI/2;scene.add(cueRing);
}
function drawPad(){const r=pad.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),W=Math.max(1,r.width),H=Math.max(1,r.height);if(padCanvas.width!==Math.round(W*dpr)||padCanvas.height!==Math.round(H*dpr)){padCanvas.width=Math.round(W*dpr);padCanvas.height=Math.round(H*dpr)}pc.setTransform(dpr,0,0,dpr,0,0);pc.clearRect(0,0,W,H);const m=s.move,d=m?moves[m.key]:null,centerX=W*.5,centerY=H*.57;
 const circle=(x,y,r,color,fill=false)=>{pc.beginPath();pc.arc(x,y,r,0,TAU);pc.strokeStyle=color;pc.fillStyle=color;pc.lineWidth=2;fill?pc.fill():pc.stroke()};
 const text=(t,x,y,size=16)=>{pc.font='700 '+size+'px system-ui';pc.textAlign='center';pc.fillStyle='#eafaff';pc.fillText(t,x,y)};
 if(simple){const active=m?.key,phase=m?clamp(m.age/m.duration,0,1):0,next=upcoming(),holding=!!pointer||held.has('Space');let label='滑行',hint='按住加分',glyph='▶',state='idle',progress=0;
 if(!m){if(holding){hint='加分中';state='hit';progress=1}if(next&&next.time-s.t<=3){label='準備';hint=Math.ceil(Math.max(0,next.time-s.t))+' 秒';glyph='…';state='ready'}}
 else if(active==='finale'){label=m.quality>.5?'完成':'謝幕';hint=m.quality>.5?'成功':'點一下';glyph='✦';state=m.quality>.5?'hit':'ready';progress=phase}
 else if(d.group==='jump'){label=m.combo?'完成':m.swipe?(phase>=.67?'再跳':'落冰'):'跳躍';hint=m.combo?'連跳成功':m.swipe&&phase<.67?'已起跳':'點一下';glyph='↑';state=m.combo||m.swipe&&phase<.67?'hit':'ready';progress=phase}
 else if(d.group==='spin'||active!=='step'){progress=d.group==='spin'?clamp(m.spinAngle/(TAU*program.threshold),0,1):clamp(m.hold/(m.duration*.76),0,1);label=progress>=1?'完成':d.group==='spin'?'旋轉':'保持';hint=progress>=1?'繼續按住':holding?'保持按住':'長按';glyph=d.group==='spin'?'↻':'◇';state=progress>=1?'hit':'hold'}
 else{const times=stepTimes(d),unhit=times.filter((t,i)=>m.taps[i]===undefined&&t>=m.age-program.window*1.85),t=unhit[0],gap=t===undefined?1:t-m.age,hit=Math.abs(gap)<=program.window*.95;progress=m.taps.filter(x=>x!==undefined).length/4;label=hit?'現在點':'等節拍';hint=Math.round(progress*4)+' / 4';glyph='♪';state=hit?'ready':'idle'}
 if(s.feedbackUntil>s.t&&s.feedback==='hit')state='hit';if(!m&&s.feedbackUntil>s.t&&s.feedback==='miss')state='miss';
 pad.dataset.state=state;symbol.textContent=glyph;actionName.textContent=label;actionHint.textContent=hint;actionFill.style.width=Math.round(progress*100)+'%';action.setAttribute('aria-label',label+' '+hint);return}
 pad.dataset.state='idle';
 if(!m){const q=trackTarget(),x=q.x*W,y=q.y*H;padText.textContent='按住並跟隨光點';circle(x,y,20,'#95e8ff');circle(x,y,7,'#c4f5ff',true);if(pointer)circle(pointer.x*W,pointer.y*H,15,'#f7d28b');return}
 if(m.key==='finale'){padText.textContent='謝幕 · 看準時機點擊';circle(centerX,centerY,25,'#f9d591');circle(centerX,centerY,25+Math.abs(m.age-.70)*40,'#9be5ff');text('♪',centerX,centerY+6,23);return}
 if(d.group==='jump'){const p=m.age/m.duration;padText.textContent=m.swipe?(p>.65?'再上滑：接續跳':'準備落冰'):'向上滑動起跳';pc.strokeStyle=m.swipe?'#75dfb7':'#fed592';pc.lineWidth=5;pc.lineCap='round';pc.beginPath();pc.moveTo(centerX,H*.84);pc.lineTo(centerX,H*.29);pc.lineTo(centerX-15,H*.43);pc.moveTo(centerX,H*.29);pc.lineTo(centerX+15,H*.43);pc.stroke();return}
 if(d.group==='spin'){padText.textContent='沿圓環快速畫圈';const rad=H*.30;circle(centerX,centerY,rad,'#9ad4ef');pc.beginPath();pc.arc(centerX,centerY,rad,-Math.PI/2,-Math.PI/2+TAU*clamp(m.spinAngle/(TAU*program.threshold),0,1));pc.strokeStyle='#ffdb88';pc.lineWidth=6;pc.stroke();text((m.spinAngle/TAU).toFixed(1)+' 圈',centerX,centerY+5,15);return}
 if(m.key==='step'){padText.textContent='音符到達中央時點擊';pc.strokeStyle='#ffe1a0';pc.lineWidth=2;pc.beginPath();pc.moveTo(centerX,H*.33);pc.lineTo(centerX,H*.88);pc.stroke();stepTimes(d).forEach((t,i)=>{if(m.taps[i]!==undefined)return;const x=centerX+(t-m.age)*W*.52;if(x>0&&x<W){circle(x,centerY,14,'#b4eaff');text('♪',x,centerY+6,17)}});return}
 padText.textContent='長按保持姿勢';circle(centerX,centerY,H*.25,pointer?'#a4e6ba':'#9ad4ef');text(Math.round(clamp(m.hold/(d.duration*.76),0,1)*100)+'%',centerX,centerY+6,21);
}
const mat=(color,roughness=.6,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const ice=mat(0xe1f3fc,.22,.08),board=mat(0xf7faff),blue=mat(0x3e77ac),navy=mat(0x16334e),steel=mat(0xb2c7d6,.22,.65),pink=mat(0xd9b6cf);
function box(p,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o}
function rink(){box(scene,0,-.16,0,30,.3,60,ice);box(scene,0,-.4,0,58,.3,85,navy);
 for(const i of [-1,1]){box(scene,i*15,.6,0,.38,1.2,60,board);box(scene,i*15,1.23,0,.42,.11,60,blue);box(scene,0,.6,i*30,30,1.2,.38,board);box(scene,0,1.23,i*30,30,.11,.42,blue);for(let j=0;j<6;j++)box(scene,i*(16+j*.92),.34+j*.62,0,.88,.60,60,j%2?navy:blue)}
 for(let i=0;i<6;i++){box(scene,-12+i*4.8,3.4,-31,4.5,1.8,.25,i%2?pink:blue);box(scene,-12+i*4.8,3.4,31,4.5,1.8,.25,i%2?blue:pink)}
 const center=new T.Mesh(new T.RingGeometry(3.8,3.85,80),new T.MeshBasicMaterial({color:0x8daec6,side:T.DoubleSide}));center.rotation.x=-Math.PI/2;center.position.y=.008;scene.add(center);
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle='#203b57';ctx.fillRect(0,0,512,256);ctx.textAlign='center';ctx.fillStyle='#dbefff';ctx.font='bold 36px system-ui';ctx.fillText('OR-SPORT',256,85);ctx.font='bold 25px system-ui';ctx.fillText('FIGURE SKATING',256,132);ctx.font='18px system-ui';ctx.fillText('FREE PROGRAM',256,177);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const screen=new T.Mesh(new T.PlaneGeometry(8,4),new T.MeshBasicMaterial({map:tex}));screen.position.set(0,6,-30.5);scene.add(screen);
}
function makePlayer(){root=new T.Group();scene.add(root);avatar=createDanceAvatar(getSelected());root.add(avatar.visual);for(let i=0;i<2;i++){const b=new T.Group();box(b,0,.035,0,.035,.065,.39,steel);box(b,0,.095,.11,.045,.065,.045,steel);box(b,0,.095,-.11,.045,.065,.045,steel);root.add(b);blades.push(b)}
 shadow=new T.Mesh(new T.CircleGeometry(.58,32),new T.MeshBasicMaterial({color:0x4c718a,transparent:true,opacity:.18,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.65,1);scene.add(shadow)}
function pose(){const m=s.move?.key==='finale'?null:s.move,d=m?moves[m.key]:null,p=m?clamp(m.age/m.duration,0,1):0,w=m?Math.min(1,p/.14,(1-p)/.12):0,b=w*w*(3-2*w),stride=clamp(s.v/5,0,1),sw=Math.sin(clock*10)*stride,turn=(held.has('left')?1:0)-(held.has('right')?1:0);
 let legs=[-1,1].map(a=>({knee:V(a*(.14+.13*Math.max(0,a*sw)),.50,.08),ankle:V(a*(.16+.23*Math.max(0,a*sw)),.15,-.08-.24*Math.max(0,a*sw)),pitch:0}));
 let arms=[-1,1].map(a=>({elbow:V(a*.30,1.10,.03),wrist:V(a*.43,.90,.10)})),rot=new T.Euler(.19*stride,0,turn*.20),down=.10,face=0,lift=0,by=[-.10,.10];
 if(m){let K,A,E,W,r=new T.Euler(.04,0,0),dy=.04;
  switch(m.key){
   case 'waltz':case 'axel':case 'lutz':{const air=clamp((p-.12)/.66,0,1);lift=(m.swipe?1:.25)*(m.key==='waltz'?.42:.70)*Math.sin(Math.PI*air);face=TAU*d.rot*air*(m.swipe?1:.35);if(m.combo){const second=clamp((p-.70)/.25,0,1);lift+=.30*Math.sin(Math.PI*second);face+=Math.PI*second;}K=[[-.09,.55,.12],[.10,.54,-.06]];A=[[-.08,.15,.03],[.06,.23,-.13]];E=[[-.23,1.2,.12],[.23,1.2,.12]];W=[[-.08,1.08,.25],[.08,1.08,.25]];dy=.09;break}
   case 'upright':face=TAU*d.rot*p;K=[[-.09,.52,.02],[.09,.65,-.10]];A=[[-.07,.15,0],[.04,.37,-.13]];E=[[-.24,1.23,.12],[.24,1.23,.12]];W=[[-.06,1.12,.24],[.06,1.12,.24]];break;
   case 'sit':face=TAU*d.rot*p;dy=.45;K=[[-.12,.30,.10],[.14,.41,.24]];A=[[-.10,.15,-.02],[.12,.31,.56]];E=[[-.22,.78,.17],[.22,.78,.17]];W=[[-.13,.65,.40],[.13,.65,.40]];r=new T.Euler(.35,0,0);break;
   case 'camel':case 'spiral':face=m.key==='camel'?TAU*d.rot*p:0;dy=.12;K=[[-.13,.51,.04],[.16,.85,-.37]];A=[[-.13,.15,.01],[.16,.84,-.69]];E=[[-.36,1.02,.15],[.36,1.02,.15]];W=[[-.64,.97,.22],[.64,.97,.22]];r=new T.Euler(.70,0,0);break;
   case 'spread':K=[[-.30,.47,.02],[.30,.47,.02]];A=[[-.46,.15,0],[.46,.15,0]];E=[[-.38,1.1,.05],[.38,1.1,.05]];W=[[-.68,1.1,.02],[.68,1.1,.02]];by=[-1.2,1.2];break;
   default:{const a=Math.sin(p*TAU*3);K=[[.10*a-.08,.48,.10],[-.10*a+.08,.49,-.04]];A=[[.20*a-.10,.15,.04],[-.20*a+.10,.18,-.12]];E=[[-.34,1.09,.12],[.34,1.09,-.12]];W=[[-.50,.91,.18],[.50,.91,-.18]];r=new T.Euler(.13,0,.20*a);face=.28*a;break}
  }
  legs.forEach((l,i)=>{l.knee.lerp(V(...K[i]),b);l.ankle.lerp(V(...A[i]),b)});arms.forEach((a,i)=>{a.elbow.lerp(V(...E[i]),b);a.wrist.lerp(V(...W[i]),b)});down+=(dy-down)*b;rot=new T.Euler(rot.x+(r.x-rot.x)*b,0,rot.z+(r.z-rot.z)*b);
 }
 if(s.finalePose){down=.03;rot=new T.Euler(0,0,0);arms=[{elbow:V(-.36,1.28,.02),wrist:V(-.67,1.53,.05)},{elbow:V(.36,1.28,.02),wrist:V(.67,1.53,.05)}];legs=[{knee:V(-.15,.5,.04),ankle:V(-.18,.15,.04),pitch:0},{knee:V(.15,.5,.04),ankle:V(.18,.15,.04),pitch:0}]}
 if(s.fall){down=.40;rot=new T.Euler(.50,0,.65);lift=0;legs=[{knee:V(-.25,.25,.20),ankle:V(-.3,.15,.4),pitch:0},{knee:V(.25,.23,-.10),ankle:V(.38,.15,-.34),pitch:0}];arms=[{elbow:V(-.35,.55,.18),wrist:V(-.5,.20,.22)},{elbow:V(.35,.55,.18),wrist:V(.5,.20,.22)}]}
 root.position.set(s.x,lift,s.z);root.rotation.y=s.yaw+face;avatar.driveJoints({bodyDelta:V(0,-down,0),bodyRotation:new T.Quaternion().setFromEuler(rot),legs,arms,motion:{motionZ:s.v,act:0,jump:lift}},clock);
 legs.forEach((l,i)=>{blades[i].position.set(l.ankle.x,Math.max(0,l.ankle.y-.15),l.ankle.z);blades[i].rotation.y=by[i]});shadow.position.set(s.x,.007,s.z);shadow.material.opacity=.18*(1-lift*.7)
}
function draw(dt){const next=upcoming();if(guideMarker){const q=route.getPointAt((s.routeU+.018)%1);guideMarker.position.set(q.x,.028,q.z);const n=route.getPointAt((s.routeU+Math.max(0,(next?.time??s.t)-s.t)*3.8/route.getLength())%1);cueRing.position.set(n.x,.030,n.z);cueRing.visible=!!next&&!s.move&&(next.time-s.t)<5;cueRing.scale.setScalar(1+.12*Math.sin(clock*5));}pose();if(previewEnabled){previewRender(renderer,scene,camera,'skating');return}const forward=V(Math.sin(s.yaw),0,Math.cos(s.yaw)),right=V(forward.z,0,-forward.x),origin=root.position.clone();let angle=0,dist=6.8,height=4.4;
 if(s.move?.key==='finale'||s.finalePose){angle=2.35;dist=5.0;height=2.4}else if(s.move){const d=moves[s.move.key],p=s.move.age/s.move.duration;angle=d.cam==='orbit'?.4+2.1*p:({side:1.48,front:2.3,low:1.1,rear:.45}[d.cam]||0);dist=4.8;height=d.cam==='low'?1.05:2.5}
 const target=origin.clone().addScaledVector(forward,-dist*Math.cos(angle)).addScaledVector(right,dist*Math.sin(angle)).add(V(0,height,0));target.x=clamp(target.x,-14,14);target.z=clamp(target.z,-29,29);const look=origin.clone().add(V(0,1,0)).addScaledVector(forward,s.move?.15:1.5),k=1-Math.exp(-Math.max(dt,.001)*8);if(!camReady){camera.position.copy(target);camLook.copy(look);camReady=true}else{camera.position.lerp(target,k);camLook.lerp(look,k)}camera.lookAt(camLook);renderer.render(scene,camera)}
function hud(){const m=s.move,d=m?moves[m.key]:null,next=upcoming();meter.hidden=!running;meter.firstElementChild.style.width=Math.round(clamp(s.t/DURATION,0,1)*100)+'%';$('stats').textContent='剩餘 '+Math.ceil(DURATION-s.t)+' 秒　｜　'+Math.max(0,total()).toFixed(1)+' 分　｜　連段 ×'+s.chain;
 cue.hidden=!running;pad.hidden=!running;controls.hidden=!running;if(running){let title='自由滑行',sub='自動沿冰面滑行 · 按住加分',state='idle';
 if(m){title=actionLabel(m.key);sub=(d?.name||'結尾定格')+'　'+Math.max(0,m.duration-m.age).toFixed(1)+' 秒';state='ready';if(s.feedbackUntil>s.t&&s.feedback==='hit'){state='hit';sub='命中！　'+(d?.name||'謝幕')}}
 else if(s.notice&&(/PERFECT|GREAT|GOOD|MISS|完美謝幕/.test(s.msg))){title=s.msg;sub='連段 ×'+s.chain;state=s.msg.includes('MISS')?'miss':'hit'}
 else if(next){const delay=Math.max(0,next.time-s.t);title=delay<=3?'準備：'+actionLabel(next.key):'滑行中';sub='下一個 '+(moves[next.key]?.name||'結尾定格')+'　'+delay.toFixed(1)+' 秒';state=delay<=3?'ready':'idle'}
 if(!simple&&!m&&state==='idle')sub='按住並跟隨光點';cueTitle.textContent=title;cueSub.textContent=sub;cue.dataset.state=state;drawPad()}}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=innerWidth<innerHeight?70:53;camera.updateProjectionMatrix()}
function frame(now){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;clock+=dt;if(running&&!previewEnabled){acc+=dt;while(acc>=DT&&running){tick(DT);acc-=DT}}if(!previewEnabled)hud();draw(dt);requestAnimationFrame(frame)}
function pause(){if(!running)return;running=false;paused=true;held.clear();pointer=null;picker.hidden=true;mode.hidden=true;cue.hidden=true;$('title').textContent='暫停';$('description').textContent=help;$('start').textContent='繼續';$('overlay').hidden=false}
$('pause').onclick=pause;addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('start').onclick=()=>{if(previewEnabled)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}if(!paused){program=programs[selection];s=fresh();chart=makeChart(program);finishSaved=false;acc=0;beatNext=0;camReady=false;const q=route.getPointAt(0),t=route.getTangentAt(0);s.x=q.x;s.z=q.z;s.yaw=Math.atan2(t.x,t.z)}paused=false;running=true;held.clear();pointer=null;picker.hidden=true;mode.hidden=true;$('overlay').hidden=true;last=0};
try{scene=new T.Scene();scene.background=new T.Color(0x263b56);scene.fog=new T.Fog(0x263b56,50,110);camera=new T.PerspectiveCamera(60,1,.1,160);renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;scene.add(new T.HemisphereLight(0xf0f8ff,0x8194bb,2.4));const sun=new T.DirectionalLight(0xfff5ed,2.3);sun.position.set(-9,20,12);scene.add(sun);world.prepend(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;previewError('圖形載入中斷');$('title').textContent='圖形載入中斷';$('start').disabled=true;$('overlay').hidden=false});rink();createRoute();makePlayer();resize();addEventListener('resize',resize);$('start').disabled=false;$('start').textContent='開始演出';requestAnimationFrame(frame)}catch(e){console.error(e);previewError(e.message);$('title').textContent='花式滑冰載入失敗';$('description').textContent='請重新整理或返回大廳。'}
