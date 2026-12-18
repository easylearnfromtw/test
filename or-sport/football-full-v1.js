import * as T from 'three';
import {getSelected,roster,opponents} from './character-registry.js?v=pedestrian-1';
import {createDanceAvatar} from '../ball/dance-avatars.js?v=pedestrian-2';
import {previewEnabled,previewRender,previewError} from './scene-preview-v11.js?v=11';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const L=52.5,W=34,G=3.66,R=.32,HALF=150,teams=[0x1678d9,0xd83d44],scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,350);
scene.background=new T.Color(0xa4c9e2);scene.fog=new T.Fog(0xa4c9e2,125,260);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;$('world').prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xe4f4ff,0x61754b,2.1));const sun=new T.DirectionalLight(0xfff5e4,2.2);sun.position.set(-30,65,28);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-65,right:65,top:55,bottom:-55,far:150});sun.shadow.bias=-.0004;scene.add(sun);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.82}),white=mat(0xf7f6ed),black=mat(0x20272c),concrete=mat(0x94a5b0),grass=[mat(0x54894a),mat(0x5d954f)],skin=[mat(0xd7a17c),mat(0xb77e59),mat(0xf0c3a2)],kits=teams.map(mat),shorts=teams.map(c=>mat(new T.Color(c).multiplyScalar(.55))),shoe=mat(0x1c2530),boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,16,12),cylGeo=new T.CylinderGeometry(1,1,1,10);
function mesh(g,m,p,x,y,z,sx=1,sy=1,sz=1,shadow=false){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
const box=(p,m,x,y,z,w,h,d,shadow=false)=>mesh(boxGeo,m,p,x,y,z,w,h,d,shadow);
function line(x,z,w,d){box(scene,white,x,.025,z,w,.026,d)}
function rect(x,z,w,d){line(x-w/2,z,.12,d);line(x+w/2,z,.12,d);line(x,z-d/2,w,.12);line(x,z+d/2,w,.12)}
function ring(x,z,r){const o=new T.Mesh(new T.TorusGeometry(r,.055,5,64),white);o.rotation.x=-Math.PI/2;o.position.set(x,.035,z);scene.add(o)}
box(scene,concrete,0,-.28,0,130,.5,90);for(let i=0;i<14;i++)box(scene,grass[i%2],-L+(i+.5)*105/14,-.06,0,105/14,.12,68);rect(0,0,105,68);line(0,0,.12,68);ring(0,0,9.15);line(0,0,.25,.25);
const netMat=new T.LineBasicMaterial({color:0xeaf3f5,transparent:true,opacity:.55});
function net(s){let v=[];const seg=(a,b)=>v.push(...a,...b);const x=s*L,back=x+s*2.1;
for(let z=-G;z<=G+.01;z+=G/8){seg([x,2.44,z],[back,2.44,z]);seg([back,2.44,z],[back,0,z]);}
for(let y=0;y<=2.45;y+=.24){seg([back,y,-G],[back,y,G]);for(const z of [-G,G])seg([x,y,z],[back,y,z]);}
for(const z of [-G,G])box(scene,white,x,1.22,z,.15,2.44,.15,true);box(scene,white,x,2.44,0,.15,.15,2*G,true);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));scene.add(new T.LineSegments(g,netMat));}
for(const s of [-1,1]){rect(s*(L-8.25),0,16.5,40.32);rect(s*(L-2.75),0,5.5,18.32);line(s*(L-11),0,.25,.25);net(s)}
const stands=[mat(0x637f96),mat(0xb7c4c9),mat(0x314d65)];
for(const s of [-1,1]){for(let i=0;i<7;i++){box(scene,stands[i%3],0,.35+i*.54,s*(38+i*1.6),122,.68,1.57);box(scene,stands[(i+1)%3],s*(57+i*1.6),.35+i*.54,0,1.55,.68,71)}}
const adCanvas=document.createElement('canvas');adCanvas.width=1024;adCanvas.height=128;const ac=adCanvas.getContext('2d');ac.fillStyle='#11191e';ac.fillRect(0,0,1024,128);ac.fillStyle='#ffffff';ac.font='bold 76px system-ui';ac.textAlign='center';ac.fillText('ORCHID  /  OR-SPORT',512,88);const tex=new T.CanvasTexture(adCanvas);tex.colorSpace=T.SRGBColorSpace;const adMat=new T.MeshBasicMaterial({map:tex});for(let i=0;i<6;i++){box(scene,adMat,-50+i*20,1,-36.5,19.5,1.7,.25);box(scene,adMat,-50+i*20,1,36.5,19.5,1.7,.25)}
const crowdGeo=new T.SphereGeometry(.23,6,4),dummy=new T.Object3D();for(let s of [-1,1])for(let c=0;c<3;c++){const crowd=new T.InstancedMesh(crowdGeo,stands[c],350);for(let i=0;i<350;i++){let row=i%7;dummy.position.set(-59+((i*17+c*5)%119),.95+row*.54,s*(38+row*1.6));dummy.scale.set(1,1.4,1);dummy.updateMatrix();crowd.setMatrixAt(i,dummy.matrix)}scene.add(crowd)}
const selectedId=getSelected(),ids=opponents(selectedId),formation=[[-49,0],[-31,-23],[-34,-8],[-34,8],[-31,23],[-13,-22],[-16,0],[-13,22],[7,-21],[12,0],[7,21]],players=[];
// All 22 footballers use the same ORCHID character factory as the character center.
const familyIds=new Set(roster.filter(x=>x.family==='ORCHID 路人甲家族').map(x=>x.id));
const kitMain=teams.map(x=>new T.Color(x)),kitDark=teams.map(x=>new T.Color(x).multiplyScalar(.46)),kitTrim=new T.Color(0xf3f7ff);
const kitMaterials=new Map();
function familyKit(avatar,team){avatar.visual.traverse(n=>{
 if(!n.isMesh)return;
 const name=n.name||'';
 const shirt=/continuous shirt/i.test(name),bottom=/shorts waistband|individual shorts leg|a-line skirt|skirt hem/i.test(name),sock=/sock cuff/i.test(name),collar=/collar|placket/i.test(name);
 if(!shirt&&!bottom&&!sock&&!collar)return;
 const color=shirt||sock?kitMain[team]:bottom?kitDark[team]:kitTrim;
 if(shirt&&n.geometry.attributes.color){n.geometry=n.geometry.clone();const a=n.geometry.attributes.color;for(let i=0;i<a.count;i++)a.setXYZ(i,color.r,color.g,color.b);a.needsUpdate=true}
 else {const key=team+':'+(bottom?'bottom':sock?'sock':'trim');if(!kitMaterials.has(key)){const m=n.material.clone();m.color.copy(color);kitMaterials.set(key,m)}n.material=kitMaterials.get(key)}
})}
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;const gc=glowCanvas.getContext('2d'),gg=gc.createRadialGradient(64,64,6,64,64,63);gg.addColorStop(0,'rgba(255,255,255,.70)');gg.addColorStop(.38,'rgba(255,255,255,.44)');gg.addColorStop(.70,'rgba(255,255,255,.17)');gg.addColorStop(1,'rgba(255,255,255,0)');gc.fillStyle=gg;gc.fillRect(0,0,128,128);
const glowTex=new T.CanvasTexture(glowCanvas),glowGeo=new T.PlaneGeometry(2.15,2.15),ringGeo=new T.RingGeometry(.53,.67,36),lightColors=[0x42b4ff,0xff454f];
const ringMats=lightColors.map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.89,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide}));
function person(team,i,id){const root=new T.Group();scene.add(root);
 let avatar;
 try{avatar=createDanceAvatar(id,{baseballTeam:team,number:i+1});if(familyIds.has(id))familyKit(avatar,team)}catch(e){console.error('ORCHID football avatar fallback',id,e);avatar=createDanceAvatar('default',{baseballTeam:team,number:i+1});id='default'}
 root.add(avatar.visual);
 avatar.visual.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=false}});
 // Soft emissive ground decal and solid team ring; no expensive point lights.
 const glow=new T.Mesh(glowGeo,new T.MeshBasicMaterial({map:glowTex,color:lightColors[team],transparent:true,opacity:.80,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}));glow.rotation.x=-Math.PI/2;glow.position.y=.042;root.add(glow);
 const marker=new T.Mesh(ringGeo,ringMats[team]);marker.rotation.x=-Math.PI/2;marker.position.y=.048;root.add(marker);
 const p={team,i,id,root,avatar,glow,marker,x:0,z:0,vx:0,vz:0,facing:team?-Math.PI/2:Math.PI/2,phase:i*.7,kick:0,lastPose:-10,wasKicking:false};players.push(p);return p}
let nextId=0;
for(let team=0;team<2;team++)for(let i=0;i<11;i++)person(team,i,team===0&&i===9?selectedId:ids[nextId++%ids.length]);
const ballMesh=new T.Group();scene.add(ballMesh);mesh(sphereGeo,white,ballMesh,0,0,0,R,R,R,true);for(let i=0;i<12;i++){let a=i*2.39996,y=1-2*(i+.5)/12,q=Math.sqrt(1-y*y),patch=new T.Mesh(new T.CircleGeometry(.105,5),black);patch.position.set(Math.cos(a)*q*(R-.006),y*(R-.006),Math.sin(a)*q*(R-.006));patch.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),patch.position.clone().normalize());ballMesh.add(patch)}
const arrow=new T.Mesh(new T.ConeGeometry(.26,.52,8),new T.MeshBasicMaterial({color:0xffe06c}));arrow.rotation.z=Math.PI;scene.add(arrow);
let ball={x:0,z:0,y:R,vx:0,vz:0,vy:0,owner:null,lastTeam:0,lock:0},active=players[9],score=[0,0],half=0,elapsed=0,state='menu',wait=0,clock=0,phase='kickoff',restart=null,shotStart=null,joy={x:0,z:0},sprint=false,pressing=false,last=performance.now(),message='',messageTime=0,aiTime=0,recorded=false,pausedFrom='play';
const attack=t=>(t===0?1:-1)*(half===0?1:-1),own=t=>players.filter(p=>p.team===t),near=(t,b,skip=null,keep=false)=>own(t).filter(p=>p!==skip&&(keep||p.i!==0)).sort((p,q)=>dist(p,b)-dist(q,b))[0];
function home(p){const [x,z]=formation[p.i],s=attack(p.team);return {x:x*s,z:z*s}}
function notify(s,t=2){message=s;messageTime=t}
function resetPositions(){for(const p of players){const h=home(p);p.x=h.x;p.z=h.z;p.vx=p.vz=0;p.facing=attack(p.team)*Math.PI/2}}
function take(p){ball.owner=p;ball.lastTeam=p.team;ball.vx=ball.vz=ball.vy=0;ball.y=R;if(p.team===0)active=p}
function kickoff(t){resetPositions();for(const q of players)q.x=attack(q.team)*Math.min(q.x*attack(q.team),-1);const p=own(t)[9];p.x=-attack(t)*.7;p.z=0;const q=own(1-t)[9];q.x=attack(t)*9.6;q.z=0;ball.x=ball.z=0;ball.y=R;ball.lock=0;take(p);phase='play';if(t===1)active=near(0,ball);notify('開球')}
function setRestart(t,x,z,kind){ball.owner=null;ball.vx=ball.vz=ball.vy=0;ball.x=x;ball.z=z;ball.y=R;restart={t,x,z,kind};phase='restart';wait=1.3;notify(kind+' · '+(t===0?'藍隊':'紅隊'),2);const p=kind==='球門球'?own(t)[0]:near(t,ball);p.x=clamp(x-attack(t)*.7,-L+.4,L-.4);p.z=clamp(z,-W+.4,W-.4);p.facing=Math.atan2(-Math.sign(x)*.4,-Math.sign(z)||.01);if(kind==='球門球')p.facing=attack(t)*Math.PI/2;take(p);if(t===1)active=near(0,ball);for(const q of players){if(q.team!==t&&dist(q,ball)<4){q.x=clamp(q.x-attack(t)*5,-L+.5,L-.5)}}}
function kick(p,target,speed,lift=0){if(ball.owner!==p)return false;const dx=target.x-ball.x,dz=target.z-ball.z,d=Math.hypot(dx,dz)||1;ball.owner=null;ball.lastTeam=p.team;ball.vx=dx/d*speed;ball.vz=dz/d*speed;ball.vy=lift;ball.lock=.23;p.kick=.28;p.facing=Math.atan2(dx,dz);return true}
function passTarget(p){const len=Math.hypot(joy.x,joy.z);let dx=len>.2?joy.x:attack(p.team),dz=len>.2?joy.z:0;return own(p.team).filter(q=>q!==p&&q.i!==0).sort((a,b)=>{const rank=q=>{let d=dist(p,q);return ((q.x-p.x)*dx+(q.z-p.z)*dz)/Math.max(1,d)*11-Math.abs(d-13)*.22};return rank(b)-rank(a)})[0]}
function pass(through=false){if(state!=='play'||phase!=='play'||ball.owner!==active)return;const p=active,q=passTarget(p);if(!q)return;let target={x:q.x+(through?attack(0)*5:q.vx*.3),z:q.z+q.vz*.3};kick(p,target,clamp(dist(p,target)*1.5,12,25),through?2:0);active=q;notify(through?'直塞':'傳球',.8);buzz(12)}
function shoot(power){if(state!=='play'||phase!=='play'||ball.owner!==active)return;let p=active,s=attack(0),aim=clamp(joy.z*G*.9+(Math.random()-.5)*(1-power)*2,-G+ .2,G-.2);kick(p,{x:s*(L+2),z:aim},18+power*17,2+power*3);notify('射門',.8);buzz(25)}
function tackle(){if(state!=='play'||phase!=='play')return;const p=active,q=ball.owner;if(q&&q.team!==p.team&&dist(p,q)<1.8){if(Math.random()<.77){take(p);ball.lock=.3;notify('成功搶斷');buzz(18)}else{setRestart(q.team,q.x,q.z,'自由球');notify('犯規 · 自由球')}}else if(!q&&dist(p,ball)<1.5&&ball.y<1.1)take(p)}
function switchPlayer(){if(ball.owner?.team===0){active=ball.owner;return}let list=own(0).filter(p=>p.i!==0&&p!==active).sort((p,q)=>dist(p,ball)-dist(q,ball));if(list[0])active=list[0]}
function buzz(n){try{navigator.vibrate?.(n)}catch{}}
function move(p,tx,tz,speed,dt){const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz),m=Math.min(d,speed*dt),vx=d>.001?dx/d*m:0,vz=d>.001?dz/d*m:0;p.x=clamp(p.x+vx,-L+.35,L-.35);p.z=clamp(p.z+vz,-W+.35,W-.35);p.vx=vx/dt;p.vz=vz/dt;if(d>.12)p.facing=Math.atan2(dx,dz)}
function sim(dt){if(state!=='play')return;clock+=dt;if(phase==='goal'||phase==='restart'){wait-=dt;if(wait<=0){if(phase==='goal')kickoff(restart.t);else{phase='play';notify('恢復比賽',1)}}return}
elapsed+=dt;messageTime=Math.max(0,messageTime-dt);ball.lock=Math.max(0,ball.lock-dt);
if(elapsed>=HALF){if(half===0){state='half';showOverlay('上半場結束','雙方交換場地 · '+score.join(' : '),'開始下半場')}else finish();return}
let o=ball.owner;if(o?.team===0)active=o;const len=Math.hypot(joy.x,joy.z);if(len>.06)move(active,active.x+joy.x*10,active.z+joy.z*10,(sprint?8.6:5.8)*(shotStart!==null?.55:1)*Math.min(1,len),dt);else if(pressing&&o?.team===1)move(active,o.x,o.z,7.3,dt);else{active.vx=active.vz=0}
let chasers=[near(0,ball,active),near(1,ball)];aiTime+=dt;let decide=aiTime>.38;if(decide)aiTime=0;
for(const p of players){p.kick=Math.max(0,p.kick-dt);if(p===active)continue;const s=attack(p.team),h=home(p),has=o?.team===p.team;let tx=h.x+clamp(ball.x*s*.28,-12,12)*s,tz=h.z+ball.z*.23,spd=4.9;
if(p.i===0&&p===o){if(decide){const q=own(p.team).filter(q=>q.i!==0).sort((a,b)=>dist(p,a)-dist(p,b))[0];kick(p,q,22,2);continue}tx=p.x;tz=p.z;spd=0}
else if(p.i===0){tx=-s*(L-1.7);tz=clamp(ball.z*.65,-G+.3,G-.3);if(!o&&Math.abs(ball.x-tx)<7&&Math.abs(ball.z)<11){tx=ball.x;tz=ball.z;spd=7}}
else if(p===o){tx=clamp(p.x+s*13,-L+1,L-1);tz=p.z*.87;spd=5.3;if(decide){const gd=L-p.x*s,opp=near(1-p.team,p,null,true);if(gd<24&&Math.abs(p.z)<19){kick(p,{x:s*(L+2),z:(Math.random()-.5)*G*1.7},26+Math.random()*6,2.2+Math.random()*1.8);continue}else if(dist(p,opp)<3.2||Math.random()<.2){const q=own(p.team).filter(q=>q!==p&&q.i!==0).sort((a,b)=>((b.x-p.x)*s-dist(p,b)*.55)-((a.x-p.x)*s-dist(p,a)*.55))[0];if(q){kick(p,q,clamp(dist(p,q)*1.6,13,25),0);continue}}}}
else if(!has&&p===chasers[p.team]){tx=ball.x;tz=ball.z;spd=7.1}
else if(has){tx+=s*4;if(p.i>=8)tx+=s*4;}
move(p,clamp(tx,-L+.4,L-.4),clamp(tz,-W+.4,W-.4),spd,dt)}
// Prevent players from occupying the same physical location.
for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){const p=players[i],q=players[j],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<.72&&d>.001){const k=(.72-d)*.5/d;p.x=clamp(p.x-dx*k,-L+.35,L-.35);p.z=clamp(p.z-dz*k,-W+.35,W-.35);q.x=clamp(q.x+dx*k,-L+.35,L-.35);q.z=clamp(q.z+dz*k,-W+.35,W-.35)}}
if(ball.owner){const p=ball.owner;ball.x=p.x+Math.sin(p.facing)*.67;ball.z=p.z+Math.cos(p.facing)*.67;ball.y=R;if(ball.lock===0&&decide){const q=near(1-p.team,p,null,true);if(q!==active&&dist(p,q)<1.12&&Math.random()<(p.team===0?.24:.3)){take(q);ball.lock=.8;notify('球權轉換',.8)}}}
else{let oldX=ball.x,oldZ=ball.z;ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;ball.y+=ball.vy*dt;ball.vy-=9.8*dt;if(ball.y<R){ball.y=R;ball.vy=Math.abs(ball.vy)>1?Math.abs(ball.vy)*.34:0;let drag=Math.exp(-1.05*dt);ball.vx*=drag;ball.vz*=drag}
if(Math.abs(ball.x)>L){const k=clamp((Math.sign(ball.x)*L-oldX)/(ball.x-oldX||1),0,1),crossZ=oldZ+(ball.z-oldZ)*k;if(Math.abs(crossZ)<G-R&&ball.y<2.44-R){const t=attack(0)===Math.sign(ball.x)?0:1;goal(t);return}}
if(ball.lock===0&&ball.y<1.2){const candidates=players.filter(p=>dist(p,ball)<(p.i===0?1.35:.88)).sort((a,b)=>dist(a,ball)-dist(b,ball));if(candidates.length){take(candidates[0]);ball.lock=.35}}
}
if(Math.abs(ball.z)>W){setRestart(1-ball.lastTeam,clamp(ball.x,-L+1,L-1),Math.sign(ball.z)*(W-.4),'界外球')}
else if(Math.abs(ball.x)>L){const s=Math.sign(ball.x),def=attack(0)===-s?0:1;if(ball.lastTeam===def)setRestart(1-def,s*(L-.5),Math.sign(ball.z||1)*(W-.5),'角球');else setRestart(def,s*(L-5.5),0,'球門球')}
}
function goal(t){score[t]++;phase='goal';wait=3;restart={t:1-t};ball.owner=null;ball.vx=ball.vz=ball.vy=0;notify('GOAL! '+(t===0?'藍隊':'紅隊')+' 進球',3);buzz(90)}
function showOverlay(title,desc,button){$('title').textContent=title;$('description').textContent=desc;$('start').textContent=button;$('start').disabled=false;$('overlay').hidden=false;clearInput()}
function finish(){state='done';if(!recorded){recorded=true;try{let h=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');if(!Array.isArray(h))h=[];h.unshift({name:'足球',score:score.join(' : '),note:score[0]===score[1]?'和局':score[0]>score[1]?'勝利':'落敗',date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(h.slice(0,100)))}catch{}}showOverlay(score[0]===score[1]?'和局':score[0]>score[1]?'藍隊勝利！':'紅隊勝利',score.join(' : ')+' · 全場結束','再踢一場')}
$('name').textContent='足球';$('en').textContent='ORCHID FOOTBALL / 11 VS 11';
const css=document.createElement('style');css.textContent='#controls{display:block;pointer-events:none;bottom:max(16px,env(safe-area-inset-bottom));height:116px}#footballJoy{position:absolute;left:20px;bottom:0;width:106px;height:106px;border:2px solid #fff7;border-radius:50%;background:#11283888;pointer-events:auto;touch-action:none}#footballKnob{position:absolute;left:30px;top:30px;width:44px;height:44px;background:#dce9edba;border:1px solid white;border-radius:50%;pointer-events:none}#footballActions{position:absolute;right:12px;bottom:0;display:grid;grid-template-columns:repeat(2,70px);gap:7px;pointer-events:auto}#footballActions button{border-radius:50%;height:53px;min-height:0;min-width:0;padding:4px;font-size:12px;background:#143246da}#footballActions button.primary{background:#1975b5e8}#footballActions button.active{background:#e9f8f3;color:#143246}#stats{top:calc(env(safe-area-inset-top) + 62px);font-size:15px}#prompt{top:calc(env(safe-area-inset-top) + 103px);font-size:14px}#meter{top:calc(env(safe-area-inset-top) + 134px)}#footballRadar{position:absolute;z-index:2;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:130px;height:76px;border-radius:8px;background:#16382abc;border:1px solid #ffffff55;pointer-events:none}@media(max-width:500px){#footballRadar{width:90px;height:55px;bottom:140px}#footballJoy{left:4px}#footballActions{right:0}}';document.head.append(css);
$('controls').innerHTML='<div id="footballJoy" aria-label="方向搖桿"><div id="footballKnob"></div></div><div id="footballActions"><button id="fbPass">傳球</button><button id="fbShoot" class="primary">射門</button><button id="fbSwitch">直塞</button><button id="fbSprint">衝刺</button></div>';
const radar=document.createElement('canvas');radar.id='footballRadar';radar.width=260;radar.height=152;$('world').append(radar);const rc=radar.getContext('2d');
let joyId=null;const pad=$('footballJoy'),knob=$('footballKnob');
function updateJoy(e){let b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,d=Math.hypot(x,z),r=b.width*.33;joy.x=x/Math.max(r,d);joy.z=z/Math.max(r,d);knob.style.transform='translate('+joy.x*r+'px,'+joy.z*r+'px)'}
pad.onpointerdown=e=>{if(joyId!==null)return;joyId=e.pointerId;pad.setPointerCapture(e.pointerId);updateJoy(e)};pad.onpointermove=e=>{if(e.pointerId===joyId)updateJoy(e)};function resetJoy(){joyId=null;joy.x=joy.z=0;knob.style.transform=''}pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===joyId)resetJoy()};
function bind(id,down,up=()=>{}){const b=$(id);let pointer=null;b.onpointerdown=e=>{if(pointer!==null)return;pointer=e.pointerId;b.setPointerCapture(pointer);b.classList.add('active');down()};b.onpointerup=e=>{if(pointer!==e.pointerId)return;pointer=null;b.classList.remove('active');up(false)};b.onpointercancel=b.onlostpointercapture=e=>{if(pointer!==e.pointerId)return;pointer=null;b.classList.remove('active');up(true)}}
bind('fbPass',()=>{if(ball.owner?.team===0)pass();else pressing=true},()=>pressing=false);
bind('fbShoot',()=>{if(ball.owner===active)shotStart=performance.now();else tackle()},cancel=>{if(shotStart!==null){let power=clamp((performance.now()-shotStart)/950,.22,1);shotStart=null;if(!cancel)shoot(power)}});
bind('fbSwitch',()=>{if(ball.owner?.team===0)pass(true);else switchPlayer()});bind('fbSprint',()=>sprint=true,()=>sprint=false);
function clearInput(){resetJoy();sprint=pressing=false;shotStart=null;for(const b of $('footballActions').children)b.classList.remove('active')}
addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(state==='play')pause()}});
function pause(){if(state==='play'){pausedFrom=state;state='pause';showOverlay('比賽暫停','目前比分 '+score.join(' : '),'繼續比賽')}}$('pause').onclick=pause;
$('start').onclick=()=>{if(state==='pause')state=pausedFrom;else if(state==='half'){half=1;elapsed=0;kickoff(1);state='play'}else{half=0;elapsed=0;score=[0,0];recorded=false;kickoff(0);state='play'}$('overlay').hidden=true;last=performance.now()};
const kickV=(x,y,z)=>new T.Vector3(x,y,z);
function render(dt){for(const p of players){p.root.position.set(p.x,0,p.z);p.root.rotation.y=p.facing;const speed=Math.hypot(p.vx,p.vz);p.phase+=dt*(speed>.2?8+speed*.8:0);
 const selected=p===active,close=dist(p,ball)<14,kicking=p.kick>0,now=performance.now()/1000,interval=selected||kicking?0:close?1/24:1/12;
 p.glow.material.opacity=selected?.98:.73;p.glow.scale.setScalar(selected?1.22:1);p.marker.scale.setScalar(selected?1.16:1);
 if(now-p.lastPose>=interval||p.wasKicking!==kicking){p.lastPose=now;p.wasKicking=kicking;
  const motion={motionX:0,motionZ:speed,act:0,jump:0};p.avatar.update(motion,p.phase/1.8);
  if(kicking&&p.avatar.driveJoints){const u=clamp(1-p.kick/.28,0,1),s=Math.sin(u*Math.PI),z=-.26*Math.cos(u*Math.PI)+.28*s;p.avatar.driveJoints({motion,legs:[{knee:kickV(-.13,.50,.07),ankle:kickV(-.17,.09,-.06)},{knee:kickV(.15,.54,.13+.17*s),ankle:kickV(.18,.10+.27*s,z),pitch:-.35*s}]},p.phase/1.8)}
 }
}
ballMesh.position.set(ball.x,ball.y,ball.z);ballMesh.rotation.z-=ball.vx*dt/R;ballMesh.rotation.x+=ball.vz*dt/R;arrow.position.set(active.x,2.75+Math.sin(clock*5)*.12,active.z);let cx=clamp((active.x*.35+ball.x*.65),-34,34),cz=clamp(ball.z*.25,-8,8);const aspect=innerWidth/Math.max(1,innerHeight),height=aspect<1?54:29;const desired=new T.Vector3(cx,height,cz+(aspect<1?51:38));camera.position.lerp(desired,Math.min(1,dt*4));camera.lookAt(camera.position.x,0,cz-3);
const gameMin=Math.min(90,half*45+elapsed/HALF*45),mm=Math.floor(gameMin),ss=Math.floor((gameMin-mm)*60);$('stats').textContent='藍 '+score[0]+'  :  '+score[1]+' 紅  |  '+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')+'  '+(half?'下半場':'上半場');$('prompt').textContent=messageTime>0?message:ball.owner?.team===0?'藍隊控球':ball.owner?'防守 · 逼搶或切人':'爭搶球權';let attackMode=ball.owner?.team===0;$('fbPass').textContent=attackMode?'傳球':'逼搶';$('fbShoot').textContent=attackMode?'射門':'搶斷';$('fbSwitch').textContent=attackMode?'直塞':'切人';$('meter').hidden=shotStart===null;$('meter').firstElementChild.style.width=(shotStart===null?0:clamp((performance.now()-shotStart)/950*100,0,100))+'%';
rc.clearRect(0,0,260,152);rc.strokeStyle='#ffffff90';rc.strokeRect(5,5,250,142);rc.beginPath();rc.moveTo(130,5);rc.lineTo(130,147);rc.stroke();rc.beginPath();rc.arc(130,76,21,0,Math.PI*2);rc.stroke();for(const p of players){rc.fillStyle=p.team?'#ff636b':'#54a9ff';rc.beginPath();rc.arc(130+p.x/L*124,76+p.z/W*70,p===active?5:3,0,Math.PI*2);rc.fill();if(p===active){rc.strokeStyle='#ffe06a';rc.stroke()}}rc.fillStyle='#fff';rc.beginPath();rc.arc(130+ball.x/L*124,76+ball.z/W*70,3.5,0,Math.PI*2);rc.fill();
previewRender(renderer,scene,camera,'football',{layout:{target:[0,0,0],wide:[0,72,86],close:[-10,29,39],fov:50}})}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();camera.position.set(0,35,44);kickoff(0);state='menu';showOverlay('ORCHID 足球','11 對 11 · 上下半場各 2 分 30 秒。左搖桿移動，右側按鍵依攻守自動切換；長按射門蓄力、傳球後切換接球員。全場 ORCHID 角色 AI 對抗，紅藍隊服及同色腳下光圈。','開始比賽');
function frame(now){let dt=Math.min(.045,Math.max(.001,(now-last)/1000));last=now;if(!previewEnabled)sim(dt);render(dt);requestAnimationFrame(frame)}requestAnimationFrame(frame);
