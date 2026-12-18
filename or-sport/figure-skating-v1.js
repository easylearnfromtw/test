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
const held=new Set(),buttons={},world=$('world'),controls=$('controls'),meter=$('meter'),prompt=$('prompt');
function fresh(){return {t:0,x:0,z:8,yaw:Math.PI,v:0,move:null,fall:0,cool:0,tes:0,deductions:0,counts:{},groups:new Set(),visited:new Set(),flow:0,good:0,attempts:0,records:[],msg:'滑行並選擇技巧',notice:0,chain:0,bestChain:0,lastGroup:'',lastFinish:-10,done:false}}
s=fresh();
$('name').textContent='花式滑冰';$('en').textContent='FIGURE SKATING / FREE PROGRAM';$('title').textContent='單人自由滑';
const help='90秒自由滑。按住滑行加速、左右轉向，選擇跳躍、旋轉或步法。動作中等待指示條進入金色區，再點「完成」判定落地或收勢。多樣性、流暢度與冰場覆蓋影響演出分數。';
$('description').textContent=help;
const css=document.createElement('style');css.textContent='#controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;max-width:570px;margin:auto}#controls button{min-width:0;max-width:none;min-height:38px;font-size:12px;padding:7px 3px}#controls button[data-move]{background:#24485f;border-color:#8fbbdc88}#controls button[aria-disabled=true]{opacity:.50}#controls button.active{background:#bdebf4;color:#143747}#controls button[data-key=confirm]{background:#876737;border-color:#ffd88a;grid-column:span 3}#controls button[data-key=brake]{background:#314151}#controls button[hidden]{display:none}#stats{white-space:normal;width:min(94vw,480px);font-size:12px}#prompt{font-size:14px;padding:0 10px;top:calc(env(safe-area-inset-top) + 121px)}#meter{height:12px;top:calc(env(safe-area-inset-top) + 152px)}#meter.timing:after{content:"";position:absolute;left:76%;width:16%;top:0;bottom:0;background:#ffd97688;border-left:1px solid #fff5;border-right:1px solid #fff5}#meter i{background:#89dff5}#figLog{position:absolute;top:calc(env(safe-area-inset-top) + 172px);left:12px;z-index:2;font-size:11px;color:#e4f6ff;text-shadow:0 2px 4px #000;pointer-events:none}';document.head.append(css);
const log=document.createElement('div');log.id='figLog';world.append(log);
function tone(f,d=.13,gain=.04){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(gain,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
function note(m,d=1.2){s.msg=m;s.notice=d}
function available(k){const d=moves[k];return running&&!s.move&&!s.fall&&!s.cool&&s.v>=d.min&&s.v<=d.max}
function startMove(k){if(!running||s.move||s.fall||s.cool)return;const d=moves[k];if(s.v<d.min)return note('速度不足');if(s.v>d.max)return note('請先減速');if(s.t+d.duration>DURATION)return note('演出即將結束');s.move={key:k,age:0,heading:s.yaw,speed:s.v};s.attempts++;note(d.name,d.duration);tone(550,.15)}
function pcs(){const variety=s.groups.size/3,coverage=clamp(s.visited.size/35,0,1),flow=clamp(s.flow/Math.max(1,s.t),0,1),execution=s.good/Math.max(1,s.attempts);return {composition:10*(.40*variety+.60*coverage),presentation:10*(.50*variety+.50*execution),skills:10*(.55*flow+.45*execution)}}
function total(){const p=pcs();return s.tes+(p.composition+p.presentation+p.skills)*.8-s.deductions}
function resolve(okTiming,confirmedProgress){const m=s.move;if(!m)return;const d=moves[m.key],p=confirmedProgress??m.age/d.duration;const quality=okTiming?clamp(1-Math.abs(p-.84)*3.5,0,1):0,fail=!okTiming||quality<.35;
 const n=s.counts[m.key]||0,base=d.base*Math.max(.25,1-n*.25),goe=fail?-3:Math.round(quality*5)-1,pts=Math.max(0,base*(1+goe*.10));
 s.tes+=pts;s.counts[m.key]=n+1;s.groups.add(d.group);s.records.push({name:d.name,goe,pts,fail});s.move=null;s.cool=.45;
 if(fail){s.fall=1.25;s.deductions+=1;s.v*=.30;s.chain=0;note('失誤／跌倒 −1.0',1.25);tone(155,.3)}
 else{s.good++;s.chain=s.t-s.lastFinish<6&&s.lastGroup!==d.group?s.chain+1:1;s.lastFinish=s.t;s.lastGroup=d.group;s.bestChain=Math.max(s.bestChain,s.chain);s.v*=d.group==='spin'?.55:.88;note(d.name+' · GOE +'+goe+' · '+pts.toFixed(2)+' 分',1.4);tone(880,.18);try{navigator.vibrate?.(25)}catch{}}
}
function finish(){if(s.done)return;if(s.move)resolve(false);s.done=true;running=false;held.clear();const p=pcs(),score=Math.max(0,total());$('title').textContent='演出結束 · '+score.toFixed(2)+' 分';$('description').textContent='技術分 TES '+s.tes.toFixed(2)+'｜編排 '+p.composition.toFixed(2)+'｜呈現 '+p.presentation.toFixed(2)+'｜滑行技巧 '+p.skills.toFixed(2)+'｜扣分 '+s.deductions.toFixed(1)+'｜最佳連段 ×'+s.bestChain;$('start').textContent='再演出一次';$('overlay').hidden=false;try{let h=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');if(!Array.isArray(h))h=[];h.unshift({name:'花式滑冰',score:score.toFixed(2),note:$('description').textContent,date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(h.slice(0,100)))}catch{}}
function press(k){if(!running)return;if(moves[k])startMove(k);else if(k==='confirm'){if(s.move){const p=s.move.age/moves[s.move.key].duration;if(s.move.confirmed!==undefined)return;s.move.confirmed=p;if(p<.76||p>.92)note('時機偏差，等待動作結束',.7);else tone(760,.10)}}else held.add(k)}
for(const [k,label] of [['left','左轉'],['glide','滑行'],['right','右轉'],['brake','減速'],...Object.entries(moves).map(([k,d])=>[k,d.name]),['confirm','完成動作・抓準時機']]){
 const b=document.createElement('button');b.textContent=label;b.dataset.key=k;if(moves[k])b.dataset.move='1';controls.append(b);buttons[k]=b;
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(!running)return;b.setPointerCapture(e.pointerId);press(k);b.classList.add('active')});const up=()=>{held.delete(k);b.classList.remove('active')};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
}
const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'glide',ArrowDown:'brake',Space:'confirm',...Object.fromEntries(Object.keys(moves).map((k,i)=>['Digit'+(i+1),k]))};
addEventListener('keydown',e=>{if(keys[e.code]&&running){e.preventDefault();if(!e.repeat)press(keys[e.code])}});addEventListener('keyup',e=>held.delete(keys[e.code]));
for(const k of ['gesturestart','gesturechange','gestureend','contextmenu','dragstart','selectstart'])world.addEventListener(k,e=>e.preventDefault(),{passive:false});
function tick(dt){s.t+=dt;s.notice=Math.max(0,s.notice-dt);s.cool=Math.max(0,s.cool-dt);s.fall=Math.max(0,s.fall-dt);
 if(s.move){const m=s.move,d=moves[m.key];m.age+=dt;if(d.group==='spin')s.v*=Math.exp(-dt*2.5);else s.v=Math.max(0,s.v-dt*.24);if(m.age>=d.duration)resolve(m.confirmed!==undefined&&m.confirmed>=.76&&m.confirmed<=.92,m.confirmed)}
 else if(!s.fall){const turn=(held.has('left')?1:0)-(held.has('right')?1:0);s.yaw+=turn*dt*(.8+.12*s.v);s.v=clamp(s.v+dt*((held.has('glide')?2.4:0)-(held.has('brake')?4.5:0)-.15-.05*s.v*s.v),0,7.5)}
 else s.v*=Math.exp(-dt*3);
 s.x+=Math.sin(s.yaw)*s.v*dt;s.z+=Math.cos(s.yaw)*s.v*dt;
 if(Math.abs(s.x)>13.1||Math.abs(s.z)>27.1){if(s.move)resolve(false);s.x=clamp(s.x,-13.1,13.1);s.z=clamp(s.z,-27.1,27.1);if(Math.abs(s.x)>13)s.yaw=-s.yaw;if(Math.abs(s.z)>27)s.yaw=Math.PI-s.yaw;s.v*=.3;note('接近護欄，已減速')}
 if(s.v>1.2&&!s.fall){s.flow+=dt;s.visited.add(Math.floor((s.x+14)/4)+':'+Math.floor((s.z+28)/4))}
 if(s.t>=beatNext){beatNext+=.6;tone([262,330,392,440,392,330,294,349][Math.floor(s.t/.6)%8],.28,.018)}
 if(s.t>=DURATION){s.t=DURATION;finish()}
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
function pose(){const m=s.move,d=m?moves[m.key]:null,p=m?clamp(m.age/d.duration,0,1):0,w=m?Math.min(1,p/.14,(1-p)/.12):0,b=w*w*(3-2*w),stride=clamp(s.v/5,0,1),sw=Math.sin(clock*10)*stride,turn=(held.has('left')?1:0)-(held.has('right')?1:0);
 let legs=[-1,1].map(a=>({knee:V(a*(.14+.13*Math.max(0,a*sw)),.50,.08),ankle:V(a*(.16+.23*Math.max(0,a*sw)),.15,-.08-.24*Math.max(0,a*sw)),pitch:0}));
 let arms=[-1,1].map(a=>({elbow:V(a*.30,1.10,.03),wrist:V(a*.43,.90,.10)})),rot=new T.Euler(.19*stride,0,turn*.20),down=.10,face=0,lift=0,by=[-.10,.10];
 if(m){let K,A,E,W,r=new T.Euler(.04,0,0),dy=.04;
  switch(m.key){
   case 'waltz':case 'axel':case 'lutz':{const air=clamp((p-.12)/.66,0,1);lift=(m.key==='waltz'?.42:.70)*Math.sin(Math.PI*air);face=TAU*d.rot*air;K=[[-.09,.55,.12],[.10,.54,-.06]];A=[[-.08,.15,.03],[.06,.23,-.13]];E=[[-.23,1.2,.12],[.23,1.2,.12]];W=[[-.08,1.08,.25],[.08,1.08,.25]];dy=.09;break}
   case 'upright':face=TAU*d.rot*p;K=[[-.09,.52,.02],[.09,.65,-.10]];A=[[-.07,.15,0],[.04,.37,-.13]];E=[[-.24,1.23,.12],[.24,1.23,.12]];W=[[-.06,1.12,.24],[.06,1.12,.24]];break;
   case 'sit':face=TAU*d.rot*p;dy=.45;K=[[-.12,.30,.10],[.14,.41,.24]];A=[[-.10,.15,-.02],[.12,.31,.56]];E=[[-.22,.78,.17],[.22,.78,.17]];W=[[-.13,.65,.40],[.13,.65,.40]];r=new T.Euler(.35,0,0);break;
   case 'camel':case 'spiral':face=m.key==='camel'?TAU*d.rot*p:0;dy=.12;K=[[-.13,.51,.04],[.16,.85,-.37]];A=[[-.13,.15,.01],[.16,.84,-.69]];E=[[-.36,1.02,.15],[.36,1.02,.15]];W=[[-.64,.97,.22],[.64,.97,.22]];r=new T.Euler(.70,0,0);break;
   case 'spread':K=[[-.30,.47,.02],[.30,.47,.02]];A=[[-.46,.15,0],[.46,.15,0]];E=[[-.38,1.1,.05],[.38,1.1,.05]];W=[[-.68,1.1,.02],[.68,1.1,.02]];by=[-1.2,1.2];break;
   default:{const a=Math.sin(p*TAU*3);K=[[.10*a-.08,.48,.10],[-.10*a+.08,.49,-.04]];A=[[.20*a-.10,.15,.04],[-.20*a+.10,.18,-.12]];E=[[-.34,1.09,.12],[.34,1.09,-.12]];W=[[-.50,.91,.18],[.50,.91,-.18]];r=new T.Euler(.13,0,.20*a);face=.28*a;break}
  }
  legs.forEach((l,i)=>{l.knee.lerp(V(...K[i]),b);l.ankle.lerp(V(...A[i]),b)});arms.forEach((a,i)=>{a.elbow.lerp(V(...E[i]),b);a.wrist.lerp(V(...W[i]),b)});down+=(dy-down)*b;rot=new T.Euler(rot.x+(r.x-rot.x)*b,0,rot.z+(r.z-rot.z)*b);
 }
 if(s.fall){down=.40;rot=new T.Euler(.50,0,.65);lift=0;legs=[{knee:V(-.25,.25,.20),ankle:V(-.3,.15,.4),pitch:0},{knee:V(.25,.23,-.10),ankle:V(.38,.15,-.34),pitch:0}];arms=[{elbow:V(-.35,.55,.18),wrist:V(-.5,.20,.22)},{elbow:V(.35,.55,.18),wrist:V(.5,.20,.22)}]}
 root.position.set(s.x,lift,s.z);root.rotation.y=s.yaw+face;avatar.driveJoints({bodyDelta:V(0,-down,0),bodyRotation:new T.Quaternion().setFromEuler(rot),legs,arms,motion:{motionZ:s.v,act:0,jump:lift}},clock);
 legs.forEach((l,i)=>{blades[i].position.set(l.ankle.x,Math.max(0,l.ankle.y-.15),l.ankle.z);blades[i].rotation.y=by[i]});shadow.position.set(s.x,.007,s.z);shadow.material.opacity=.18*(1-lift*.7)
}
function draw(dt){pose();if(previewEnabled){previewRender(renderer,scene,camera,'skating');return}const forward=V(Math.sin(s.yaw),0,Math.cos(s.yaw)),right=V(forward.z,0,-forward.x),origin=root.position.clone();let angle=0,dist=6.8,height=4.4;
 if(s.move){const d=moves[s.move.key],p=s.move.age/d.duration;angle=d.cam==='orbit'?.4+2.1*p:({side:1.48,front:2.3,low:1.1,rear:.45}[d.cam]||0);dist=4.8;height=d.cam==='low'?1.05:2.5}
 const target=origin.clone().addScaledVector(forward,-dist*Math.cos(angle)).addScaledVector(right,dist*Math.sin(angle)).add(V(0,height,0));target.x=clamp(target.x,-14,14);target.z=clamp(target.z,-29,29);const look=origin.clone().add(V(0,1,0)).addScaledVector(forward,s.move?.15:1.5),k=1-Math.exp(-Math.max(dt,.001)*8);if(!camReady){camera.position.copy(target);camLook.copy(look);camReady=true}else{camera.position.lerp(target,k);camLook.lerp(look,k)}camera.lookAt(camLook);renderer.render(scene,camera)}
function hud(){const m=s.move,d=m?moves[m.key]:null,p=m?m.age/d.duration:0;for(const k of Object.keys(moves)){buttons[k].setAttribute('aria-disabled',String(!available(k)));buttons[k].classList.toggle('active',m?.key===k)}
 buttons.confirm.hidden=!m||m.confirmed!==undefined;meter.hidden=false;meter.classList.toggle('timing',!!m);meter.firstElementChild.style.width=Math.round((m?p:s.v/7.5)*100)+'%';$('stats').textContent='剩餘 '+Math.ceil(DURATION-s.t)+' 秒 · 技術 '+s.tes.toFixed(2)+' · 總分 '+Math.max(0,total()).toFixed(2)+' · '+(s.v*3.6).toFixed(1)+' km/h';prompt.textContent=m?(m.confirmed!==undefined?'收勢／落冰中':p>=.76&&p<=.92?'現在！點擊完成':d.name+' · 等待金色區'):s.notice?s.msg:'滑行／旋轉／跳躍 · 自由編排';log.textContent=s.records.slice(-3).map(r=>r.name+' '+r.pts.toFixed(2)+' ('+(r.goe>0?'+':'')+r.goe+')').join('　｜　')}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.fov=innerWidth<innerHeight?70:53;camera.updateProjectionMatrix()}
function frame(now){const dt=last?Math.min(.1,(now-last)/1000):0;last=now;clock+=dt;if(running&&!previewEnabled){acc+=dt;while(acc>=DT&&running){tick(DT);acc-=DT}}if(!previewEnabled)hud();draw(dt);requestAnimationFrame(frame)}
function pause(){if(!running)return;running=false;paused=true;held.clear();$('title').textContent='暫停';$('description').textContent=help;$('start').textContent='繼續';$('overlay').hidden=false}
$('pause').onclick=pause;addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('start').onclick=()=>{if(previewEnabled)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}if(!paused){s=fresh();acc=0;beatNext=0;camReady=false}paused=false;running=true;held.clear();$('overlay').hidden=true;last=0};
try{scene=new T.Scene();scene.background=new T.Color(0x263b56);scene.fog=new T.Fog(0x263b56,50,110);camera=new T.PerspectiveCamera(60,1,.1,160);renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;scene.add(new T.HemisphereLight(0xf0f8ff,0x8194bb,2.4));const sun=new T.DirectionalLight(0xfff5ed,2.3);sun.position.set(-9,20,12);scene.add(sun);world.prepend(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;previewError('圖形載入中斷');$('title').textContent='圖形載入中斷';$('start').disabled=true;$('overlay').hidden=false});rink();makePlayer();resize();addEventListener('resize',resize);$('start').disabled=false;$('start').textContent='開始演出';requestAnimationFrame(frame)}catch(e){console.error(e);previewError(e.message);$('title').textContent='花式滑冰載入失敗';$('description').textContent='請重新整理或返回大廳。'}
