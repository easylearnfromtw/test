import * as T from 'three';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const sports=[{"id":"volley","name":"排球","en":"VALLEY-VOLLEY","desc":"完整3D對戰・九大球場","color":"#426878","icon":"volley"},{"id":"golf","name":"高爾夫球","en":"GOLF","desc":"三洞挑戰・方向與力度","color":"#456a49","icon":"golf"},{"id":"bowling","name":"保齡球","en":"BOWLING","desc":"十局計分・旋球","color":"#705448","icon":"bowling"},{"id":"badminton","name":"羽球","en":"BADMINTON","desc":"單打AI・高遠球","color":"#47747c","icon":"badminton"},{"id":"pickleball","name":"匹克球","en":"PICKLEBALL","desc":"單打AI・落地與回擊","color":"#5e764e","icon":"pickleball"},{"id":"tabletennis","name":"桌球","en":"TABLE TENNIS","desc":"單打AI・反彈與旋球","color":"#3a5a87","icon":"tabletennis"},{"id":"basketball","name":"籃球","en":"BASKETBALL","desc":"十球挑戰・兩分與三分","color":"#865b3d","icon":"basketball"}],id=new URLSearchParams(location.search).get('sport')||'golf',sport=sports.find(s=>s.id===id);
let renderer,scene,camera,stage,M,game,finished=false,elapsed=0,last=0;
const mat=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
function mesh(geo,m,x=0,y=0,z=0,parent=stage){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,m,x=0,y=0,z=0,parent=stage){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent)}
function rod(a,b,r,m,parent=stage){const d=b.clone().sub(a),o=mesh(new T.CylinderGeometry(r,r,d.length(),12),m,0,0,0,parent);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function ring(r,t,m,x,y,z,parent=stage){const o=mesh(new T.TorusGeometry(r,t,10,48),m,x,y,z,parent);o.rotation.x=-Math.PI/2;return o}
function sphere(r,m,x,y,z,parent=stage){return mesh(new T.SphereGeometry(r,24,16),m,x,y,z,parent)}
function line(x,z,w,d,y=.06,m=M.white){return box(w,.015,d,m,x,y,z)}
function rect(w,l,x=0,z=0,y=.06){line(x-w/2,z,.035,l,y);line(x+w/2,z,.035,l,y);line(x,z-l/2,w,.035,y);line(x,z+l/2,w,.035,y)}
function cameraAt(x,y,z,tx=0,ty=0,tz=0){camera.position.set(x,y,z);camera.lookAt(tx,ty,tz)}
function initScene(outdoor){scene=new T.Scene();scene.background=new T.Color(outdoor?0xb7d2de:0x253c4d);scene.fog=new T.Fog(outdoor?0xb7d2de:0x253c4d,35,100);stage=new T.Group();scene.add(stage);camera=new T.PerspectiveCamera(47,innerWidth/innerHeight,.1,160);scene.add(new T.HemisphereLight(0xe8f4ff,0x6d7669,2.1));const sun=new T.DirectionalLight(0xffedd4,2.5);sun.position.set(-8,18,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-16,right:16,top:18,bottom:-18,near:.5,far:65});scene.add(sun);M={white:mat(0xf1eee0),dark:mat(0x22303b),metal:mat(0x929fa6,.36,.5),blue:mat(0x315d8a),red:mat(0xb45c4c),grass:mat(0x719a60,.95),wood:mat(0xb99a72,.54),orange:mat(0xd68a43,.66)};box(160,.1,160,mat(outdoor?0x789767:0x465865),0,-.12,0);if(!outdoor){for(const z of [-14,14]){box(30,5,.3,mat(0x273f4f),0,2.5,z);for(let i=-6;i<=6;i++)box(1.55,.18,.25,M.metal,i*2,4.3,z*.99)}for(const x of [-15,15])box(.3,5,28,mat(0x293f4d),x,2.5,0)}}
function hud(score,round,event='READY',msg=''){$('score').textContent=score;$('round').textContent=round;$('event').textContent=event;$('message').textContent=msg}
function controls(aimLabel,power,spin,timing,action,help){$('aimLabel').textContent=aimLabel;$('powerControl').hidden=!power;$('spinControl').hidden=!spin;$('timing').hidden=!timing;$('action').textContent=action;$('action').disabled=false;$('help').textContent=help}
const aim=()=>Number($('aim').value)/100,power=()=>Number($('power').value)/100,spin=()=>Number($('spin').value)/100,timingValue=()=>(Math.sin(elapsed*5.5)+1)/2;
for(const k of ['aim','power','spin'])$(k).oninput=()=>{$(k+'Value').textContent=$(k).value+(k==='power'?'%':'')};
function finish(score,note,win=true){if(finished)return;finished=true;$('resultTitle').textContent=win?'GAME OVER':'MATCH COMPLETE';$('resultScore').textContent=score;$('resultNote').textContent=note;$('result').hidden=false;try{const r=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');localStorage.setItem('orSportHistoryV1',JSON.stringify([{name:sport.name,score,note,date:new Date().toLocaleDateString('zh-TW')},...(Array.isArray(r)?r:[])].slice(0,100)))}catch{}}
function path(o,from,to,dur,arc,done,curve=0){let age=0;return dt=>{age+=dt;const t=clamp(age/dur,0,1);o.position.copy(from).lerp(to,t);o.position.y+=4*arc*t*(1-t);o.position.x+=curve*Math.sin(Math.PI*t);o.rotation.x+=dt*9;if(t===1)done()}}
function resize(){if(!renderer||!camera)return;renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function loop(t){const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;elapsed+=dt;try{if(!finished)game.update(dt);renderer.render(scene,camera);requestAnimationFrame(loop)}catch(e){console.error(e);$('message').textContent='遊戲運算中斷，請重新開始。'}}

function bowlScore(rolls){let score=0,i=0;for(let f=0;f<10;f++){if(i>=rolls.length)break;const a=rolls[i],b=rolls[i+1];if(a===10){if(i+2>=rolls.length)break;score+=10+b+rolls[i+2];i++}else if(b===undefined)break;else if(a+b===10){if(i+2>=rolls.length)break;score+=10+rolls[i+2];i+=2}else{score+=a+b;i+=2}}return score}
/* CC0 alpine backdrop, version-pinned source. Native local mesh fallback
   keeps the course playable even before or without remote asset decoding. */
const ALPINE_SOURCE='https://tevy.dev/models/mountain-peak/v1/';
function golfMountainBackdrop(){
 const group=new T.Group();group.name='ALPINE RIDGELINE';stage.add(group);
 camera.far=420;camera.updateProjectionMatrix();scene.fog.near=62;scene.fog.far=300;
 const mobile=matchMedia('(any-pointer:coarse)').matches,segments=mobile?42:64;
 const placements=[{x:-72,z:-121,w:118,y:1,turn:.38},{x:12,z:-152,w:150,y:0,turn:-.17},{x:90,z:-113,w:120,y:0,turn:1.02},{x:-124,z:-44,w:112,y:0,turn:-.76},{x:125,z:-40,w:116,y:0,turn:.61}];
 const fallback=new T.Group();group.add(fallback);fallback.name='Original local terrain fallback';
 // A varied, continuous heightfield with erosion-like radial gullies and rocky ridges.
 function ridge(q,i){const g=new T.PlaneGeometry(q.w,q.w*.87,segments,segments);g.rotateX(-Math.PI/2);const p=g.attributes.position,colors=[],c=new T.Color();for(let k=0;k<p.count;k++){const x=p.getX(k)/(q.w*.5),z=p.getZ(k)/(q.w*.435),r=Math.hypot(x*.91,z),a=Math.atan2(z,x);const envelope=Math.pow(Math.max(0,1-r),.76),crest=.77+.15*Math.cos(a*5+i)+.08*Math.cos(a*11+z*5),noise=.038*Math.sin(x*38+z*27+i)+.024*Math.sin(x*73-z*42);const y=Math.max(0,q.w*.32*(envelope*crest+envelope*noise));p.setY(k,y);const high=y/(q.w*.32),rock=.48+.20*Math.sin(a*7+z*13);c.setHex(high>.66?0xc9d1ce:high>.42?0x7c8581:high>.19?0x536e58:0x698768);c.multiplyScalar(.86+.20*rock);colors.push(c.r,c.g,c.b)}p.needsUpdate=true;g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});const o=new T.Mesh(g,m);o.position.set(q.x,-.08,q.z);o.rotation.y=q.turn;o.receiveShadow=false;o.castShadow=false;fallback.add(o)}
 placements.forEach(ridge);
 // Extend natural ground to the distant horizon; no effect on ball collision.
 const base=box(430,.08,430,mat(0x81976f,.98),0,-.19,-68,group);base.castShadow=false;
 const assets=new T.Group();assets.name='Tevy CC0 alpine mountain v1';group.add(assets);
 async function load(){let ktx;try{
 const [{GLTFLoader},{KTX2Loader},{MeshoptDecoder}]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/loaders/KTX2Loader.js'),import('three/addons/libs/meshopt_decoder.module.js')]);
 ktx=new KTX2Loader().setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/basis/').detectSupport(renderer);const loader=new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
 const level=mobile?2:1;let gltf;try{gltf=await loader.loadAsync('./assets/mountain-peak-lod'+level+'.glb')}catch{gltf=await loader.loadAsync(ALPINE_SOURCE+'lod'+level+'.glb')}
 const model=gltf.scene;model.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(V()),center=bounds.getCenter(V());if(!Number.isFinite(size.x)||Math.max(size.x,size.z)<.001)throw Error('Invalid mountain bounds');
 for(const q of placements){const wrap=new T.Group(),obj=model.clone(true),scale=q.w/Math.max(size.x,size.z);obj.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);obj.scale.setScalar(scale);obj.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=false}});wrap.add(obj);wrap.position.set(q.x,-.35+q.y,q.z);wrap.rotation.y=q.turn;assets.add(wrap)}
 fallback.visible=false;group.userData.source='Tevy CC0 / pinned v1 / LOD'+level;document.getElementById('gameKicker')?.setAttribute('title',group.userData.source);
 }catch(e){console.warn('CC0 mountain unavailable; local terrain retained',e);group.userData.source='Original local terrain fallback'}finally{ktx?.dispose()}}
 // Do not await asset loading; gameplay is independent of external downloads.
 load();
 return group;
}
function golf(){
 initScene(true);golfMountainBackdrop();const holes=[{x:0,z:-24,par:3},{x:6,z:-32,par:4},{x:-7,z:-39,par:4}];let hole=0,strokes=0,total=0,wind=.6,anim=null;const ball=sphere(.15,M.white,0,.15,8),flag=new T.Group();stage.add(flag);
 const green=mesh(new T.CircleGeometry(4.1,64),mat(0x9cbe79),0,.002,0);green.rotation.x=-Math.PI/2;const cup=mesh(new T.CircleGeometry(.25,32),M.dark,0,.011,0);cup.rotation.x=-Math.PI/2;rod(V(),V(0,2.8,0),.035,M.white,flag);box(.82,.52,.035,M.red,.41,2.45,0,flag);
 for(let i=0;i<12;i++){const x=(i%2?1:-1)*(10+(i%3)*2.2),z=7-i*4.4;rod(V(x,0,z),V(x,2,z),.18,mat(0x79654a));sphere(1.45,mat(0x426b4c),x,2.65,z)}box(8,.025,4,mat(0x99b77b),0,.001,8);const guide=rod(V(0,0,0),V(0,0,-5),.026,M.white);
 function ready(){const q=holes[hole];ball.position.set(0,.15,8);green.position.set(q.x,.002,q.z);cup.position.set(q.x,.011,q.z);flag.position.set(q.x,0,q.z);wind=hole===1?-.9:.6+hole*.25;strokes=0;hud(total,(hole+1)+'/3','PAR '+q.par,'風向 '+(wind>0?'→':'←')+' '+Math.abs(wind).toFixed(1));controls('揮桿方向',true,false,false,'揮桿','靠近球洞自動切換推桿；三洞桿數越少越好。');cameraAt(5,6.8,21,0,1,-7)}
 ready();$('scoreLabel').textContent='總桿數';$('roundLabel').textContent='HOLE';
 return {action(){if(anim)return;const q=holes[hole],from=ball.position.clone(),d=Math.hypot(q.x-from.x,q.z-from.z),putt=d<6,angle=Math.atan2(q.x-from.x,from.z-q.z)+aim()*.8,dist=power()*(putt?7:36),to=V(clamp(from.x+Math.sin(angle)*dist+(putt?0:wind*dist*.07),-19,19),.15,clamp(from.z-Math.cos(angle)*dist,-52,14));strokes++;total++;$('action').disabled=true;anim=path(ball,from,to,putt?.75:1.45,putt?0:3.3,()=>{anim=null;if(Math.hypot(to.x-q.x,to.z-q.z)<.43){ball.position.set(q.x,.03,q.z);if(hole===2){finish(String(total),'三洞完成 · Par 11 · '+(total-11));return}hole++;ready()}else{hud(total,(hole+1)+'/3','STROKE '+strokes,'距球洞 '+Math.hypot(to.x-q.x,to.z-q.z).toFixed(1)+' m');$('action').disabled=false;$('action').textContent=Math.hypot(to.x-q.x,to.z-q.z)<6?'推桿':'揮桿'}})},update(dt){if(anim)anim(dt);const q=holes[hole],p=ball.position,ang=Math.atan2(q.x-p.x,p.z-q.z)+aim()*.8;guide.position.copy(p).add(V(Math.sin(ang)*2.5,-p.y+.025,-Math.cos(ang)*2.5));guide.quaternion.setFromUnitVectors(V(0,1,0),V(Math.sin(ang),0,-Math.cos(ang)));guide.visible=!anim&&!finished;camera.position.lerp(V(p.x+5,6.8,p.z+13),Math.min(1,dt*3));camera.lookAt(p.x,1.1,p.z-9)}};
}
function bowling(){
 initScene(false);
 const R=.24,PR=.15,DECK=-11.2,LANE=1.65,STEP=1/120;
 const wood=[0xc39a62,0xd1ad76,0xd8b781,0xc9a370,0xe0bd87].map(c=>mat(c,.39));
 const lacquer=mat(0xf2d9a6,.24),gutter=mat(0x29323d,.31,.35),trim=mat(0x71818b,.36,.55),back=mat(0x283746,.48);
 for(let k=0;k<39;k++){const x=(k-19)*3.3/39;const o=box(3.3/39-.001,.10,24,wood[k%5],x,0,-3);o.castShadow=false;}
 for(const s of [-1,1]){
  box(.40,.08,24,gutter,s*1.85,-.035,-3);box(.09,.13,24,trim,s*2.10,.02,-3);
  box(.09,.04,24,lacquer,s*1.65,.065,-3);
  for(let i=0;i<4;i++){box(.12,.12,5.8,back,s*2.18,.10,5.8-i*6);}
 }
 line(0,6.95,3.3,.075,.065,M.dark);
 for(let i=-3;i<=3;i++){const x=i*.37;line(x,1,.035,.34,.063,M.dark);sphere(.037,M.dark,x,.055,5.9).scale.y=.12;}
 box(4.7,.28,2.0,back,0,2.08,-13.3);box(3.9,.13,.12,trim,0,1.96,-12.32);
 box(4.5,1.9,.22,back,0,1,-14.1);
 const ball=sphere(R,mat(0x3655a6,.22,.14),0,R+.055,8);
 const stripe=mesh(new T.TorusGeometry(R-.006,.006,6,40),mat(0x8cb1ff,.3),0,0,0,ball);stripe.rotation.y=.6;
 const hole=mat(0x172237,.8);for(const [x,y,z] of [[-.065,.228,.04],[.065,.228,.04],[0,.211,-.108]]){const h=sphere(.035,hole,x,y,z,ball);h.scale.set(1,.34,1);h.quaternion.setFromUnitVectors(V(0,1,0),V(x,y,z).normalize());}
 const pins=[],pinGeo=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.095,0),new T.Vector2(.139,.12),new T.Vector2(.15,.21),new T.Vector2(.105,.36),new T.Vector2(.06,.50),new T.Vector2(.085,.60),new T.Vector2(.064,.68),new T.Vector2(0,.72)],24);
 for(let row=0;row<4;row++)for(let k=0;k<=row;k++){
  const p=new T.Group();stage.add(p);const x=(k-row/2)*.46,z=DECK-row*.40;
  mesh(pinGeo,M.white,0,0,0,p);
  for(const y of [.48,.55])mesh(new T.CylinderGeometry(.073,.078,.032,20),M.red,0,y,0,p);
  pins.push({p,x,z,vx:0,vz:0,fallen:false,removed:false,tilt:0,axis:V(1,0,0)});
 }
 const guide=new T.Group();stage.add(guide);
 for(let i=0;i<13;i++){const dot=sphere(.035,i%3===0?M.white:mat(0x9dc5f0),0,0,0,guide);dot.scale.y=.20;}
 const avatar=new T.Group();stage.add(avatar);
 const jersey=mat(0x79a8cb),skin=mat(0xe4b58d),pants=mat(0x354553);
 mesh(new T.CapsuleGeometry(.23,.44,5,12),jersey,0,1.18,0,avatar);
 sphere(.19,skin,0,1.77,0,avatar);const hair=sphere(.193,mat(0x392c25),0,1.83,.025,avatar);hair.scale.y=.65;
 for(const s of [-1,1]){rod(V(s*.12,.87,0),V(s*.17,.43,s*.12),.09,pants,avatar);rod(V(s*.17,.43,s*.12),V(s*.17,.12,s*.19),.075,pants,avatar);box(.18,.13,.31,M.white,s*.17,.08,s*.19-.05,avatar);}
 rod(V(-.23,1.38,0),V(-.36,.91,.09),.065,skin,avatar);
 const arm=rod(V(),V(0,1,0),.075,skin,avatar);
 function pose(a){const shoulder=V(.23,1.38,0),hand=V(.36,1.38-.88*Math.cos(a),.88*Math.sin(a));const d=hand.clone().sub(shoulder);arm.position.copy(shoulder).add(hand).multiplyScalar(.5);arm.scale.y=d.length();arm.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return hand;}
 let rolls=[],frames=Array.from({length:10},()=>[]),frame=1,inFrame=[],phase='ready',gesture=null,station=0,angle=0,aimMode='station',vx=0,vz=0,hook=0,age=0,acc=0,guttered=false,knocked=0,follow=0,releaseHeight=0,vertical=0,feedback='',audio=null;
 const canvas=renderer.domElement;canvas.style.touchAction='none';
 const ui=$('controls');controls('站位',false,false,false,'輔助投球','按住球向後拉，再向球瓶方向滑動並放手；斜向揮動可製造旋球。');
 $('scoreLabel').textContent='TOTAL';$('roundLabel').textContent='FRAME';$('gameKicker').textContent='OR-SPORT / MOTION BOWLING';
 const mode=document.createElement('button');mode.type='button';mode.textContent='切換：瞄準角度';Object.assign(mode.style,{fontSize:'12px',padding:'7px',borderRadius:'9px',background:'#ffffff18',color:'#fff',border:'1px solid #ffffff35'});ui.insertBefore(mode,$('action'));
 const aimEl=$('aim');aimEl.oninput=()=>{if(aimMode==='station')station=Number(aimEl.value)/100;else angle=Number(aimEl.value)/100;$('aimValue').textContent=aimMode==='station'?Math.round(station*15)+' 板':(angle*5).toFixed(1)+'°';};
 mode.onclick=()=>{if(phase!=='ready')return;aimMode=aimMode==='station'?'angle':'station';$('aimLabel').textContent=aimMode==='station'?'站位':'瞄準角度';mode.textContent=aimMode==='station'?'切換：瞄準角度':'切換：站位';aimEl.value=Math.round((aimMode==='station'?station:angle)*100);aimEl.oninput();};
 const strip=document.createElement('div');Object.assign(strip.style,{position:'absolute',top:'max(116px, calc(env(safe-area-inset-top) + 110px))',left:'50%',transform:'translateX(-50%)',display:'flex',gap:'3px',width:'min(430px,94vw)',pointerEvents:'none'});$('game').append(strip);
 const cells=frames.map((_,i)=>{const el=document.createElement('div');Object.assign(el.style,{flex:'1',minWidth:'0',textAlign:'center',padding:'4px 0',border:'1px solid #ffffff30',borderRadius:'5px',background:'#102032c9',color:'#fff',fontSize:'10px',fontVariantNumeric:'tabular-nums'});strip.append(el);return el;});
 function scorecard(){frames.forEach((f,i)=>{const marks=f.map((v,j)=>v===10?'X':j>0&&f[j-1]!==10&&f[j-1]+v===10&&(j===1||f[0]===10)?'/':v===0?'–':String(v));cells[i].textContent=(i+1)+'  '+(marks.join(' ')||'·');cells[i].style.borderColor=i===frame-1?'#e5d293':'#ffffff30';});}
 function sound(freq,vol=.06){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.40,t+.09);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.13);}catch{}}
 function unlock(){try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
 function lock(b){aimEl.disabled=b;mode.disabled=b;$('action').disabled=b;}
 function rack(){for(const q of pins){q.fallen=false;q.removed=false;q.tilt=0;q.vx=q.vz=0;q.p.rotation.set(0,0,0);q.p.position.set(q.x,.055,q.z);q.p.visible=true;}}
 function ready(){phase='ready';gesture=null;age=0;follow=0;ball.visible=true;lock(false);scorecard();hud(bowlScore(rolls),frame+'/10','READY','按住 → 後拉 → 向前揮 → 放手 · '+pins.filter(q=>!q.fallen).length+' 瓶');}
 function advance(){rolls.push(knocked);inFrame.push(knocked);frames[frame-1].push(knocked);scorecard();const a=inFrame[0],b=inFrame[1];
 if(frame<10){if(a===10||inFrame.length===2){frame++;inFrame=[];rack();}}
 else{if(inFrame.length===3||(inFrame.length===2&&a!==10&&a+b<10)){finish(String(bowlScore(rolls)),'十局完成 · '+rolls.join(' / '));return;}if((inFrame.length===1&&a===10)||(inFrame.length===2&&((a!==10&&a+b===10)||(a===10&&b===10))))rack();}
 ready();}
 function launch(strength,spinValue,release,drift=0){
  if(phase!=='ready'&&phase!=='hold')return;
  strength=clamp(strength,.20,1);hook=clamp(spinValue,-1,1);releaseHeight=clamp(release,0,.8);
  ball.position.set(station*1.24,R+.055+releaseHeight,6.82);ball.visible=true;ball.rotation.set(0,0,0);
  const heading=angle*.0873+clamp(drift,-1,1)*.045;const speed=6.8+strength*11.6;
  vx=Math.sin(heading)*speed;vz=-Math.cos(heading)*speed;vertical=releaseHeight>0?.35:0;
  phase='roll';age=0;guttered=false;knocked=0;follow=.65;lock(true);guide.visible=false;
  feedback=(strength*100|0)+'% · '+(hook>.18?'右旋':hook<-.18?'左旋':'直球')+(releaseHeight>.25?' · 放手偏早':'');
  hud(bowlScore(rolls),frame+'/10','ROLL',feedback);sound(160,.055);
 }
 canvas.addEventListener('pointerdown',e=>{if(phase!=='ready'||gesture||!e.isPrimary)return;e.preventDefault();unlock();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,low:e.clientY,lastX:e.clientX,lastY:e.clientY,lastT:performance.now(),backX:e.clientX,peak:0,forward:false};phase='hold';lock(true);try{canvas.setPointerCapture(e.pointerId)}catch{}hud(bowlScore(rolls),frame+'/10','HOLD','向後拉，再向前揮');});
 function sample(e){if(!gesture||gesture.id!==e.pointerId)return;const g=gesture,now=performance.now(),h=Math.max(200,canvas.clientHeight),dy=e.clientY-g.y;
 if(e.clientY>g.low){g.low=e.clientY;g.backX=e.clientX;}
 const travel=g.low-e.clientY,dt=Math.max(8,now-g.lastT),step=g.lastY-e.clientY;
 if(travel>h*.045){g.forward=true;if(step>0)g.peak=Math.max(g.peak,Math.min(3.5,step/dt));}
 g.lastX=e.clientX;g.lastY=e.clientY;g.lastT=now;
 $('event').textContent=g.forward?'RELEASE':dy>h*.04?'BACKSWING':'HOLD';
 $('message').textContent=g.forward?'放手投球 · '+Math.round(clamp(g.peak/1.7,0,1)*100)+'%':'向後拉，再往球瓶方向揮動';
 }
 canvas.addEventListener('pointermove',sample);
 canvas.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;sample(e);const g=gesture,h=Math.max(200,canvas.clientHeight),w=Math.max(200,canvas.clientWidth),travel=g.low-e.clientY,dx=e.clientX-g.backX;gesture=null;
 if(!g.forward||travel<h*.055){ready();return;}
 const strength=clamp(.18+g.peak/2.6+travel/h*.72,.2,1),spinValue=clamp(dx/(w*.21),-1,1),release=clamp((travel/h-.33)*1.8,0,.8);
 launch(strength,spinValue,release,dx/(w*.45));});
 function cancel(e){if(gesture&&gesture.id===e.pointerId){gesture=null;ready();}}canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);
 function topple(q,ix,iz){if(q.fallen)return;q.fallen=true;knocked++;q.axis.set(-iz,0,ix);if(q.axis.lengthSq()<.001)q.axis.set(1,0,0);q.axis.normalize();sound(410+knocked*13,.045);}
 function step(dt){
  age+=dt;
  if(phase==='roll'){
   const p=ball.position,dist=Math.max(0,6.82-p.z);if(!guttered){
    if(p.y>R+.055||vertical>0){vertical-=10.5*dt;p.y+=vertical*dt;if(p.y<=R+.055){p.y=R+.055;vertical=0;sound(115,.035);}}
    if(p.y<=R+.057)vx+=hook*(.14+1.42*Math.pow(clamp((dist-4)/14,0,1),2))*dt;
    const drag=1-(.09+.10*clamp((dist-10)/8,0,1))*dt;vx*=drag;vz*=drag;
    p.x+=vx*dt;p.z+=vz*dt;
    if(Math.abs(p.x)>LANE-R*.55){guttered=true;p.x=Math.sign(p.x)*1.86;vx=0;p.y=R-.045;vertical=0;feedback='GUTTER · 洗溝';}
   }else p.z+=vz*dt;
   ball.rotation.x+=vz*dt/R;ball.rotation.z-=vx*dt/R;
   if(!guttered&&p.y<R+.28)for(const q of pins){if(q.removed)continue;const dx=q.p.position.x-p.x,dz=q.p.position.z-p.z,d=Math.hypot(dx,dz),min=R+PR;if(d>=min||d<.0001)continue;
    const nx=dx/d,nz=dz/d,approach=(vx-q.vx)*nx+(vz-q.vz)*nz;if(approach<=0)continue;
    const impulse=approach*1.20;q.vx+=nx*impulse;q.vz+=nz*impulse;vx-=nx*impulse*.16;vz-=nz*impulse*.16;p.x-=nx*(min-d+.002);p.z-=nz*(min-d+.002);if(impulse>.55)topple(q,nx,nz);
   }
   if(p.z<-13.65||age>6.4||Math.abs(vz)<.45){phase='settle';age=0;ball.visible=false;}
  }
  if(phase!=='roll'&&phase!=='settle')return;
  for(const q of pins){if(q.removed)continue;q.p.position.x+=q.vx*dt;q.p.position.z+=q.vz*dt;const damp=Math.exp(-(q.fallen?2.1:4.2)*dt);q.vx*=damp;q.vz*=damp;if(q.fallen){q.tilt=Math.min(Math.PI*.49,q.tilt+dt*(3.2+Math.hypot(q.vx,q.vz)*.18));q.p.quaternion.setFromAxisAngle(q.axis,q.tilt);}}
  for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){
   const a=pins[i],b=pins[j];if(a.removed||b.removed)continue;const dx=b.p.position.x-a.p.position.x,dz=b.p.position.z-a.p.position.z,d=Math.hypot(dx,dz),limit=(a.fallen||b.fallen)?.44:.30;if(d>=limit||d<.00001)continue;const nx=dx/d,nz=dz/d,approach=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(approach<=.08)continue;const impulse=approach*.76;a.vx-=nx*impulse;a.vz-=nz*impulse;b.vx+=nx*impulse;b.vz+=nz*impulse;const sep=(limit-d)*.5;a.p.position.x-=nx*sep;a.p.position.z-=nz*sep;b.p.position.x+=nx*sep;b.p.position.z+=nz*sep;if(impulse>.48){topple(a,-nx,-nz);topple(b,nx,nz);}
  }
  for(const q of pins){if(q.removed)continue;if(Math.abs(q.p.position.x)>1.7||q.p.position.z<-13.85){topple(q,q.vx,q.vz);q.p.position.x=clamp(q.p.position.x,-2.25,2.25);q.p.position.z=Math.max(-14,q.p.position.z);q.vx=q.vz=0;}}
  if(phase==='settle'&&age>1.35){phase='result';age=0;const result=knocked===10&&inFrame.length===0?'STRIKE!':pins.every(q=>q.fallen)?'SPARE!':guttered?'GUTTER':knocked+' PINS';hud(bowlScore(rolls),frame+'/10',result,feedback);if(result==='STRIKE!'||result==='SPARE!')sound(760,.06);}
 }
 rack();ready();cameraAt(0,4.6,13.8,0,.5,-5);
 return {action(){if(phase==='ready'){unlock();launch(.68,0,0);}},update(dt){
  if(phase==='ready'||phase==='hold'){
   avatar.visible=true;avatar.position.set(station*1.24-.36,0,8);let swing=0;
   if(gesture){const h=Math.max(200,canvas.clientHeight);swing=gesture.forward?clamp((gesture.lastY-gesture.low)/h*6,-1.3,0):clamp((gesture.low-gesture.y)/h*7,0,1.4);}
   const hand=pose(swing);ball.position.copy(avatar.position).add(hand);ball.visible=true;guide.visible=phase==='ready';guide.children.forEach((o,i)=>{const d=1+i*.7;o.position.set(station*1.24+Math.tan(angle*.0873)*d,.073,6.82-d);});
  }else{follow=Math.max(0,follow-dt);pose(-1.5*(follow/.65));avatar.visible=follow>0;guide.visible=false;acc+=dt;while(acc>=STEP){if(phase==='roll'||phase==='settle')step(STEP);else if(phase==='result'){age+=STEP;if(age>.85){for(const q of pins)if(q.fallen){q.removed=true;q.p.visible=false;}advance();}}acc-=STEP;}}
  const moving=phase==='roll'||phase==='settle'||phase==='result',z=moving?clamp(ball.position.z+7.8,-4,13.8):13.8;
  const portrait=innerHeight>innerWidth;camera.position.lerp(V(moving?clamp(ball.position.x*.28,-.6,.6):station*.25,portrait?5.8:4.3,z),Math.min(1,dt*4));camera.lookAt(moving?clamp(ball.position.x*.22,-.4,.4):0,.35,moving?Math.min(-8,ball.position.z-3):-5);
 }};
}
function basketball(){
 initScene(false);box(14,.08,22,M.wood,0,0,0);rect(13,21);rect(4.9,5.8,0,-7.5);ring(1.8,.018,M.white,0,.06,-4.6);ring(6.4,.018,M.white,0,.06,-8.5);const hoopY=3.05,hoopZ=-8.8;rod(V(0,0,-10.4),V(0,3.7,-10.4),.12,M.metal);box(1.8,1.05,.09,M.white,0,3.55,-9.45);box(.57,.45,.015,M.red,0,3.49,-9.39);ring(.46,.045,M.orange,0,hoopY,hoopZ);for(let i=0;i<16;i++){const a=i*Math.PI/8,b=a+.18;rod(V(Math.cos(a)*.43,hoopY,hoopZ+Math.sin(a)*.43),V(Math.cos(b)*.25,hoopY-.48,hoopZ+Math.sin(b)*.25),.013,M.white)}
 const ball=sphere(.24,M.orange,0,1.5,0);for(const rot of [0,Math.PI/2]){const o=mesh(new T.TorusGeometry(.241,.009,6,48),M.dark,0,0,0,ball);o.rotation.y=rot}
 let attempt=0,score=0,anim=null,delay=0;const spots=[V(0,1.5,-3.5),V(-4.3,1.5,-2.5),V(4.6,1.5,-1.7),V(0,1.5,0)];
 function ready(){ball.position.copy(spots[attempt%4]);hud(score,(attempt+1)+'/10','READY','瞄準球框，將力度與時機配合');$('action').disabled=false}
 controls('左右瞄準',true,false,true,'投籃','力度約65–72%，指針在綠區按下投籃，遠投得3分。');$('scoreLabel').textContent='POINTS';$('roundLabel').textContent='SHOT';ready();cameraAt(7,7,9,0,1,-5);
 return {action(){if(anim||delay>0)return;const from=ball.position.clone(),range=Math.hypot(from.x,from.z-hoopZ),ideal=.52+range*.022,timingError=Math.abs(timingValue()-.5),x=aim()*1.1+timingError*.72*(attempt%2?1:-1),z=hoopZ+(power()-ideal)*4.1,made=Math.hypot(x,z-hoopZ)<.30&&timingError<.22,points=range>=6.75?3:2;$('action').disabled=true;anim=path(ball,from,V(x,hoopY-.3,z),.94+range*.035,2.0+range*.07,()=>{anim=null;if(made)score+=points;attempt++;hud(score,attempt+'/10',made?'+'+points+' SWISH!':'MISS',made?'投籃命中':'調整方向與力度');if(attempt>=10){finish(String(score),'十球投籃挑戰完成');return}delay=.8})},update(dt){$('timingNeedle').style.left=timingValue()*100+'%';if(anim)anim(dt);if(delay>0){delay-=dt;if(delay<=0)ready()}}};
}
function racket(kind){
 const table=kind==='tabletennis',bad=kind==='badminton',pick=kind==='pickleball';initScene(!table);const W=table?3.05:bad?5.18:6.1,L=table?5.48:bad?13.4:13.41,Y=table?.77:0,net=table?.305:bad?1.55:.91,half=L/2;
 box(W,.12,L,mat(table?0x315c84:bad?0x527f83:0x648e6d),0,Y-.06,0);if(table)for(const x of [-1.1,1.1])for(const z of [-2,2])rod(V(x,0,z),V(x,Y-.06,z),.065,M.metal);rect(W-.06,L-.06,0,0,Y+.012);line(0,0,W,.035,Y+.015);if(!table)for(const s of [-1,1])line(0,s*(pick?2.13:1.98),W,.035,Y+.015);line(0,0,.03,L,Y+.015);for(const x of [-W/2-.08,W/2+.08])rod(V(x,Y,0),V(x,Y+net,0),.04,M.metal);rod(V(-W/2,Y+net,0),V(W/2,Y+net,0),.025,M.white);mesh(new T.PlaneGeometry(W,net,Math.ceil(W*9),Math.ceil(net*8)),new T.MeshBasicMaterial({color:0xd9e5de,transparent:true,opacity:.24,wireframe:true}),0,Y+net/2,0);
 const radius=table?.065:bad?.11:.105,ball=sphere(radius,mat(bad?0xf2eee0:pick?0xe8d070:0xfff4d2),0,Y+.9,half*.7);
 if(bad){const skirt=mesh(new T.ConeGeometry(.16,.27,12,1,true),M.white,0,.17,0,ball);skirt.rotation.z=Math.PI}
 function player(side,color){const g=new T.Group();stage.add(g);if(!table){sphere(.16,mat(0xdcb294),0,1.65,0,g);box(.45,.68,.27,mat(color),0,1.18,0,g);for(const s of [-1,1]){rod(V(s*.13,.85,0),V(s*.17,.16,.03),.095,M.dark,g);box(.20,.14,.32,M.white,s*.17,.08,.09,g)}rod(V(.20,1.4,0),V(.43,1.1,-side*.22),.075,mat(0xdcb294),g)}const paddle=new T.Group();paddle.position.set(table?0:.43,table?Y+.28:1.1,table?-side*.26:-side*.22);g.add(paddle);const face=mesh(bad?new T.TorusGeometry(.25,.026,8,24):new T.CylinderGeometry(table?.21:.23,table?.21:.23,.035,24),mat(color),0,.2,0,paddle);if(!bad)face.rotation.x=Math.PI/2;rod(V(0,-.1,0),V(0,.12,0),.034,M.dark,paddle);g.position.z=side*half*.83;return {g,paddle}}
 const human=player(1,0x376f9a),ai=player(-1,0xb65d4e);let points=[0,0],serving=1,wait=0,rallies=0,leg=null,swing=0,aiSwing=0,canHit=false;const goal=bad?21:11,reach=table?.58:bad?1.13:1,limit=W/2-.25;
 function ready(){leg=null;rallies=0;canHit=false;wait=serving===-1?.85:0;ball.position.set(serving===1?human.g.position.x:ai.g.position.x,Y+(table?.32:.95),serving*half*.78);$('action').disabled=false;$('action').classList.remove('ready');$('action').textContent=serving===1?'發球':'準備接球';hud(points.join(' : '),goal,'SERVICE',serving===1?'你發球':'AI 發球，移動接球')}
 function scorePoint(side){points[side===1?0:1]++;serving=table?((points[0]+points[1])%(Math.min(...points)>=10?1:2)===0?-serving:serving):side;leg=null;if(Math.max(...points)>=goal&&Math.abs(points[0]-points[1])>=2||bad&&Math.max(...points)>=30){finish(points.join(' : '),'單打完成 · '+(points[0]>points[1]?'WIN':'LOSS'),points[0]>points[1]);return}ready();$('event').textContent=side===1?'POINT!':'AI POINT'}
 function hit(side,serve=false){const from=ball.position.clone(),toX=clamp(side===1?-aim()*limit*.88:(Math.random()-.5)*W*.85,-limit,limit),to=V(toX,Y+(table?.29:bad?.92:.48),-side*half*.78),dur=bad?.84+(1-power())*.65:table?.80:1.04,arc=bad?2.1+power()*.8:table?.53:.85;leg={side,from,to,dur,age:0,arc,serve,curve:table?spin()*.22:pick?spin()*.16:0};rallies++;if(side===1)swing=.28;else aiSwing=.28;$('action').textContent=bad?'揮拍':table?'擊球':'回擊';$('event').textContent=serve?'SERVE':'RALLY'}
 function position(f,u){const p=f.from.clone().lerp(f.to,u);p.x+=f.curve*Math.sin(Math.PI*u);p.y+=4*f.arc*u*(1-u);if(table||pick){const b=table&&f.serve?.28:.72;let blend=Math.max(0,1-Math.abs(u-b)/.19);p.y=T.MathUtils.lerp(p.y,Y+radius,blend);if(table&&f.serve){blend=Math.max(0,1-Math.abs(u-.77)/.17);p.y=T.MathUtils.lerp(p.y,Y+radius,blend)}}return p}
 controls('左右站位',bad,!bad,false,'發球',bad?'移動到球旁，來球接近時揮拍。':pick?'簡化 rally 計分，發球和接發後需落地再回擊。':'來球在己方桌面反彈後，靠近球拍擊球。');$('scoreLabel').textContent='YOU : AI';$('roundLabel').textContent='TO';ready();cameraAt(table?3:6,table?3.8:7,table?6:12,0,Y+.4,0);
 return {action(){if(!leg){if(serving===1)hit(1,true);return}if(leg.side===-1&&canHit){hit(1);canHit=false}else if(leg.side===-1){$('message').textContent='太早或離球太遠 · 移動到落點';swing=.18}},update(dt){human.g.position.x=T.MathUtils.lerp(human.g.position.x,aim()*limit,Math.min(1,dt*12));swing=Math.max(0,swing-dt);human.paddle.rotation.x=-Math.sin(swing/.28*Math.PI)*1.8;aiSwing=Math.max(0,aiSwing-dt);ai.paddle.rotation.x=Math.sin(aiSwing/.28*Math.PI)*1.8;if(finished)return;if(!leg){if(wait>0){wait-=dt;if(wait<=0)hit(-1,true)}return}const f=leg;f.age+=dt;const u=clamp(f.age/f.dur,0,1);ball.position.copy(position(f,u));ball.rotation.x+=dt*(table?16:bad?2:8);if(f.side===1){ai.g.position.x+=clamp(f.to.x-ai.g.position.x,-dt*(table?2.5:3.5),dt*(table?2.5:3.5));if(u>=.89){if(Math.abs(ai.g.position.x-ball.position.x)<reach&&Math.random()>.12)hit(-1);else scorePoint(1)}}else{const needsBounce=table||pick&&(f.serve||rallies<=2);canHit=u>(needsBounce?.80:.68)&&Math.abs(human.g.position.x-ball.position.x)<reach;$('message').textContent=canHit?'現在揮拍！':'移動到來球 · '+rallies+' 拍';$('action').classList.toggle('ready',canHit);if(u>=1){scorePoint(-1);canHit=false}}}};
}

/* Original gesture-controlled table tennis. No dependencies beyond existing Three.js. */
function tableTennisMotion(){
 initScene(false);
 const W=1.525,L=2.74,H=.76,N=.1525,R=.029,G=9.81,half=L/2,limit=W/2;
 const edge=mat(0x1c2a33,.43,.38),skin=mat(0xe3b092);
 const aluminum=mat(0xa6b1b9,.28,.78),steel=mat(0x34434b,.34,.64),tire=mat(0x191d21,.88),ivory=mat(0xf3f5f2,.68),rubber=mat(0xb9212e,.84),black=mat(0x171b20,.87);
 function tex(w,h,draw,srgb=true){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
 let seed=8231;const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const tableMap=tex(512,512,(g,w,h)=>{const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=(noise()-.5)*8;im.data.set([34+v,68+v,105+v,255],i*4)}g.putImageData(im,0,0)});
 const tableBump=tex(256,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=105+noise()*42;im.data.set([v,v,v,255],i*4)}g.putImageData(im,0,0)},false);
 const navy=new T.MeshStandardMaterial({map:tableMap,bumpMap:tableBump,bumpScale:.0006,roughness:.72,metalness:.02});
 const floor=box(7,.045,8.8,mat(0x647c85),0,.003,0);rect(6.7,8.5,0,0,.03);
 // Two independent tournament panels; preserve the exact collision plane.
 for(const s of [-1,1]){
  box(W,.025,L/2-.001,navy,0,H-.0125,s*L/4);
  box(W+.002,.022,L/2-.002,edge,0,H-.036,s*L/4);
  for(const x of [-limit+.016,limit-.016]){
   box(.028,.060,L/2-.038,steel,x,H-.070,s*L/4);
   box(.009,.004,L/2-.06,aluminum,x+s*.003,H-.043,s*L/4);
  }
  box(W-.034,.060,.028,steel,0,H-.070,s*(half-.020));
  box(W-.04,.038,.025,steel,0,H-.064,s*.024);
 }
 const whiteWidth=.020;
 for(const x of [-limit+whiteWidth/2,limit-whiteWidth/2])decal(whiteWidth,L,x,0);
 for(const z of [-half+whiteWidth/2,half-whiteWidth/2])decal(W,whiteWidth,0,z);
 // Use a thin decal plane, not a raised collider.
 function decal(w,d,x,z){const o=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0xf3f5f2}),x,H+.0007,z);o.rotation.x=-Math.PI/2;return o}
 decal(.003,L,0,0);
 // Powder-coated rectangular folding frame, cross-members and hinge plates.
 function beam(a,b,w,d,m){const delta=b.clone().sub(a),o=box(w,delta.length(),d,m,0,0,0);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o}
 function bolt(x,y,z,axis='x'){const o=mesh(new T.CylinderGeometry(.009,.009,.005,6),aluminum,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;else if(axis==='z')o.rotation.x=Math.PI/2;return o}
 for(const s of [-1,1]){
  const z=s*.94;
  for(const x of [-.54,.54]){
   beam(V(x,.085,z),V(x,H-.10,z),.047,.047,steel);
   beam(V(x,.25,z),V(x,H-.10,s*.30),.028,.032,steel);
   box(.066,.085,.012,edge,x,H-.14,z+s*.028);
   bolt(x,H-.115,z+s*.036,'z');bolt(x,H-.167,z+s*.036,'z');
   box(.085,.028,.105,aluminum,x,.080,z);
   const wheel=mesh(new T.CylinderGeometry(.046,.046,.035,24),tire,x,.051,z);wheel.rotation.z=Math.PI/2;
   for(const a of [-1,1]){const hub=mesh(new T.CylinderGeometry(.024,.024,.005,18),aluminum,x+a*.020,.051,z);hub.rotation.z=Math.PI/2;bolt(x+a*.025,.051,z)}
   box(.014,.061,.072,steel,x-.029,.066,z);box(.014,.061,.072,steel,x+.029,.066,z);
   box(.045,.012,.056,rubber,x,.104,z+s*.037);
  }
  beam(V(-.54,.22,z),V(.54,.22,z),.038,.038,steel);
  beam(V(-.54,H-.106,s*.30),V(.54,H-.106,s*.30),.027,.030,steel);
  for(const x of [-.54,.54]){box(.073,.052,.067,edge,x,H-.105,s*.30);bolt(x+(x>0?.039:-.039),H-.105,s*.30)}
 }
 const branding=tex(512,80,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#dbe4e9';g.font='italic 700 38px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('OR-SPORT  /  COMPETITION',w/2,h/2)});
 const brandmat=new T.MeshBasicMaterial({map:branding,transparent:true,depthWrite:false});
 for(const s of [-1,1]){const b=mesh(new T.PlaneGeometry(.59,.044),brandmat,0,H-.068,s*(half-.004));b.rotation.y=s===1?0:Math.PI;}
 // Woven net with transparent apertures, reinforced top/bottom tape and clamp screws.
 const netW=W+.070;
 const netTexture=tex(1024,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#273947';g.lineWidth=1.6;for(let x=0;x<=w;x+=9){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=9){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.strokeStyle='#6c8190';g.lineWidth=.65;for(let x=1;x<=w;x+=9){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}});
 const netMat=new T.MeshStandardMaterial({map:netTexture,transparent:true,alphaTest:.30,side:T.DoubleSide,roughness:.92,depthWrite:true});
 const netMesh=mesh(new T.PlaneGeometry(netW,N),netMat,0,H+N/2,0);netMesh.castShadow=false;
 box(netW,.012,.006,ivory,0,H+N-.006,0);box(netW,.007,.004,edge,0,H+.0035,0);
 for(const s of [-1,1]){
  const x=s*(limit+.035);
  rod(V(x,H-.034,0),V(x,H+N+.009,0),.009,steel);sphere(.010,aluminum,x,H+N+.009,0);
  box(.075,.012,.074,edge,s*(limit-.008),H-.012,0);
  box(.013,.085,.054,steel,s*(limit+.024),H-.045,0);
  box(.074,.013,.054,steel,s*(limit-.003),H-.085,0);
  rod(V(s*(limit-.025),H-.113,0),V(s*(limit-.025),H-.068,0),.006,aluminum);
  box(.035,.009,.010,black,s*(limit-.025),H-.111,0);
  rod(V(x,H+N-.012,0),V(s*limit,H+N-.012,0),.003,ivory);
 }
 const ball=sphere(R,mat(0xfff6de,.37),0,1.12,1.55);
 const shadow=mesh(new T.CircleGeometry(.053,24),new T.MeshBasicMaterial({color:0x101c26,transparent:true,opacity:.28,depthWrite:false}),0,H+.014,0);shadow.rotation.x=-Math.PI/2;
 const gripWood=tex(128,256,(g,w,h)=>{g.fillStyle='#bd8e58';g.fillRect(0,0,w,h);for(let i=0;i<100;i++){const x=noise()*w;g.strokeStyle=i%3?'rgba(91,50,25,.13)':'rgba(255,224,171,.22)';g.lineWidth=.5+noise()*1.6;g.beginPath();g.moveTo(x,-10);g.bezierCurveTo(x+noise()*9,70,x-5,160,x+noise()*5,h+10);g.stroke()}});
 const sponge=mat(0xe5ad5d,.92),plyLight=mat(0xe0ba85,.66),plyDark=mat(0x99704c,.72),handleMat=new T.MeshStandardMaterial({map:gripWood,roughness:.63});
 const rubberBump=tex(128,128,(g,w,h)=>{g.fillStyle='#929292';g.fillRect(0,0,w,h);g.fillStyle='#acacac';for(let y=2;y<h;y+=5)for(let x=2;x<w;x+=5){g.beginPath();g.arc(x+(y%2),y,.85,0,Math.PI*2);g.fill()}},false);
 for(const m of [rubber,black]){m.bumpMap=rubberBump;m.bumpScale=.00022;m.roughness=.87}
 const blade=new T.Shape();blade.moveTo(-.025,-.087);blade.bezierCurveTo(-.054,-.078,-.086,-.051,-.087,-.008);blade.bezierCurveTo(-.093,.056,-.050,.101,0,.103);blade.bezierCurveTo(.050,.101,.093,.056,.087,-.008);blade.bezierCurveTo(.086,-.051,.054,-.078,.025,-.087);blade.quadraticCurveTo(0,-.092,-.025,-.087);
 const gripShape=new T.Shape();gripShape.moveTo(-.017,-.075);gripShape.quadraticCurveTo(-.017,-.111,-.023,-.163);gripShape.quadraticCurveTo(-.024,-.173,-.014,-.175);gripShape.lineTo(.014,-.175);gripShape.quadraticCurveTo(.024,-.173,.023,-.163);gripShape.quadraticCurveTo(.017,-.111,.017,-.075);gripShape.quadraticCurveTo(0,-.071,-.017,-.075);
 function extruded(shape,depth,bevel){const g=new T.ExtrudeGeometry(shape,{depth,steps:1,curveSegments:24,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});g.computeBoundingBox();const p=g.attributes.position,uv=g.attributes.uv,b=g.boundingBox,w=Math.max(.001,b.max.x-b.min.x),h=Math.max(.001,b.max.y-b.min.y);for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-b.min.x)/w,(p.getY(i)-b.min.y)/h);uv.needsUpdate=true;return g}
 const layers=[];for(let i=0;i<5;i++)layers.push({g:extruded(blade,.00115,.00016),m:i%2===0?plyLight:plyDark,z:-.003+i*.0012});
 const spongeGeo=extruded(blade,.0017,.00012),rubberGeo=extruded(blade,.00165,.00045),handleGeo=extruded(gripShape,.022,.003),handleInlay=mat(0x253b54,.50);
 const badgeTex=tex(256,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#ede7d8';g.font='italic 700 26px Arial';g.textAlign='center';g.fillText('OR / 01',w/2,39);g.font='11px Arial';g.fillText('CARBON SERIES',w/2,57)});
 const badgeMat=new T.MeshBasicMaterial({map:badgeTex,transparent:true,depthWrite:false});
 function paddle(parent){const p=new T.Group();parent.add(p);
  for(const l of layers)mesh(l.g,l.m,0,0,l.z,p);
  for(const s of [-1,1]){
   const sp=mesh(spongeGeo,sponge,0,0,s*.0033,p);const face=mesh(rubberGeo,s===1?rubber:black,0,0,s*.0051,p);
   if(s===-1){sp.rotation.y=Math.PI;face.rotation.y=Math.PI}
   const label=mesh(new T.PlaneGeometry(.047,.0176),badgeMat,0,-.057,s*.0074,p);if(s<0)label.rotation.y=Math.PI;label.castShadow=false;
  }
  const handle=mesh(handleGeo,handleMat,0,0,-.011,p);
  for(const s of [-1,1]){const stripe=box(.005,.077,.0015,handleInlay,0,-.126,s*.0148,p);stripe.castShadow=false;const rim=box(.022,.009,.0016,plyDark,0,-.163,s*.0148,p);rim.castShadow=false;}
  return p;
 }
 const bat=paddle(stage),op=paddle(stage);bat.scale.setScalar(1.5);op.scale.setScalar(1.5);
 const opponent=new T.Group();stage.add(opponent);opponent.position.z=-1.97;
 const jersey=mat(0x527d90),shorts=mat(0x25384a);
 const torso=mesh(new T.CapsuleGeometry(.19,.30,5,12),jersey,0,1.25,0,opponent);
 sphere(.145,skin,0,1.69,0,opponent);const hair=sphere(.147,mat(0x332d28),0,1.74,-.025,opponent);hair.scale.set(1,.72,1);
 for(const s of [-1,1]){rod(V(s*.11,.98,0),V(s*.18,.65,.04),.087,shorts,opponent);rod(V(s*.18,.65,.04),V(s*.22,.14,.08),.058,skin,opponent);box(.16,.11,.26,M.white,s*.22,.075,.12,opponent)}
 rod(V(-.19,1.42,0),V(-.31,1.12,.10),.055,skin,opponent);
 const arm=rod(V(),V(0,1,0),.055,skin,opponent);
 function setArm(x,y,z){const a=V(.19,1.42,0),b=V(x-opponent.position.x,y-.12,z-opponent.position.z),d=b.clone().sub(a);arm.position.copy(a).add(b).multiplyScalar(.5);arm.scale.y=d.length();arm.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 $('controls').hidden=true;$('action').disabled=false;
 $('gameKicker').textContent='OR-SPORT / MOTION PLAY';$('scoreLabel').textContent='YOU : AI';$('roundLabel').textContent='TO';
 const hint=document.createElement('div');hint.textContent='滑動揮拍 · 左右控制落點 · 上滑上旋 / 下滑削球 · 空白鍵輔助';Object.assign(hint.style,{position:'absolute',bottom:'max(14px, env(safe-area-inset-bottom))',left:'50%',transform:'translateX(-50%)',maxWidth:'92%',width:'max-content',padding:'8px 12px',background:'#102032ba',border:'1px solid #ffffff25',borderRadius:'18px',color:'#e8f1ee',fontSize:'11px',textAlign:'center',pointerEvents:'none'});$('game').append(hint);
 Object.assign($('message').style,{top:'auto',bottom:'max(48px, calc(env(safe-area-inset-bottom) + 36px))',fontSize:'12px'});
 const canvas=renderer.domElement;canvas.style.touchAction='none';
 let points=[0,0],server=1,phase='loading',delay=0,tossAge=0,lastHit=0,bounces=[0,0],crossed=false,isServe=false,rally=0,vel=V(),curve=0,spinRate=0,playerX=0,aiX=0,aimX=0,gesture=null,pending=null,swingAge=0,aiSwing=0,sim=0,acc=0,feedback='',audio=null;
 const sideIndex=s=>s===1?0:1,rand=(a,b)=>a+Math.random()*(b-a);
 function sound(freq,vol=.045){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.55,t+.055);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.075);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.08)}catch{}}
 function unlock(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
 function status(event,msg){hud(points.join(' : '),11,event,msg)}
 function prep(){phase='ready';delay=server===-1?1.05:0;tossAge=0;pending=null;lastHit=0;curve=0;spinRate=0;rally=0;feedback='';ball.position.set(server===1?playerX:aiX,H+.26,server*1.55);ball.visible=true;status('SERVICE',server===1?'點一下拋球，再滑動發球':'對手發球 · 準備接球')}
 function point(winner,why){if(phase==='point'||finished)return;points[sideIndex(winner)]++;phase='point';delay=1.1;pending=null;feedback='';status(winner===1?'POINT!':'AI POINT',why);sound(winner===1?720:180,.035);
 if(Math.max(...points)>=11&&Math.abs(points[0]-points[1])>=2){finish(points.join(' : '),points[0]>points[1]?'桌球單打 · 勝利':'桌球單打 · 落敗',points[0]>points[1]);return}
 const total=points[0]+points[1];server=total>=20?(total-20)%2===0?1:-1:Math.floor(total/2)%2===0?1:-1}
 function toss(){phase='toss';tossAge=0;ball.position.set(server===1?playerX:aiX,H+.24,server*1.55);status('TOSS',server===1?'現在滑動揮拍發球':'對手拋球')}
 function strike(side,serve,shot){
 const p=ball.position, speed=clamp(shot.speed,.2,1),top=clamp(shot.top,-1,1);
 let tx=clamp(shot.x,-1,1)*(limit-.075),tz=serve?side*.68:-side*(.70+.18*speed);
 const time=serve?.24:clamp(.63-.17*speed+.045*(-top),.43,.68);
 if(serve)tx=p.x*.40+tx*.22;
 vel.set((tx-p.x)/time,(H+R-p.y+.5*G*time*time)/time,(tz-p.z)/time);
 curve=shot.x*.24;spinRate=top;lastHit=side;bounces=[0,0];crossed=false;isServe=serve;phase='flight';rally++;pending=null;
 if(side===1)swingAge=.26;else aiSwing=.26;
 status(serve?'SERVE':top>.35?'TOPSPIN':top<-.35?'SLICE':speed>.77?'DRIVE':'RALLY',side===1?'第 '+rally+' 拍 · 看球準備下一拍':'來球 · 等球落桌後揮拍');sound(530+speed*220,.06);
 }
 function shotFrom(dx,dy,dt){const w=Math.max(260,canvas.clientWidth),h=Math.max(240,canvas.clientHeight);const x=dx/(w*.25),top=-dy/(h*.20);return {x:clamp(x,-1,1),top:clamp(top,-1,1),speed:clamp(Math.hypot(dx,dy)/Math.max(35,dt)/1.05,.28,1)}}
 function request(shot){if(finished)return;if(phase==='ready'&&server===1){toss();return}if(phase==='toss'&&server===1){if(tossAge<.10){pending={shot,until:sim+.28};return}strike(1,true,shot);return}if(phase==='flight'&&lastHit===-1){pending={shot,until:sim+.21};swingAge=.23}}
 function coord(e){const r=canvas.getBoundingClientRect();aimX=clamp((e.clientX-r.left-r.width*.5)/(r.width*.38),-1,1)*.83}
 canvas.addEventListener('pointerdown',e=>{if(finished||gesture)return;e.preventDefault();unlock();coord(e);gesture={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),used:false};try{canvas.setPointerCapture(e.pointerId)}catch{}if(phase==='ready'&&server===1)toss()});
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||gesture?.id===e.pointerId)coord(e);if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,dt=performance.now()-gesture.t;if(Math.hypot(dx,dy)>Math.max(17,canvas.clientWidth*.035)&&!gesture.used){gesture.used=true;request(shotFrom(dx,dy,dt))}else if(gesture.used&&dt>180){gesture.x=e.clientX;gesture.y=e.clientY;gesture.t=performance.now();gesture.used=false}});
 function end(e){if(gesture?.id!==e.pointerId)return;gesture=null}
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
 function canReturn(side){const p=ball.position;return lastHit===-side&&bounces[sideIndex(side)]===1&&side*p.z>.88&&side*p.z<1.92&&p.y>H-.04&&p.y<H+.67}
 function step(dt){sim+=dt;const p=ball.position;
 if(phase==='point'){delay-=dt;if(delay<=0)prep();return}
 if(phase==='ready'){p.x=server===1?playerX:aiX;if(server===-1&&(delay-=dt)<=0)toss();return}
 if(phase==='toss'){tossAge+=dt;p.y=H+.24+1.95*tossAge-.5*G*tossAge*tossAge;if(server===-1&&tossAge>=.27){strike(-1,true,{x:rand(-.8,.8),top:0,speed:.5});return}if(server===1&&pending&&sim<=pending.until&&tossAge>=.10){strike(1,true,pending.shot);return}if(tossAge>.40){point(-server,'發球失誤 · 未擊中拋球');return}return}
 if(phase!=='flight')return;
 const old=p.clone();vel.x+=curve*dt;vel.y-=(G+spinRate*.6)*dt;p.addScaledVector(vel,dt);
 if(old.z*p.z<=0&&!crossed){const t=old.z/(old.z-p.z||1),y=T.MathUtils.lerp(old.y,p.y,t),x=T.MathUtils.lerp(old.x,p.x,t);if(Math.abs(x)<limit+.05&&y-R<H+N){point(-lastHit,'掛網');return}crossed=true}
 if(old.y>=H+R&&p.y<=H+R&&vel.y<0){const t=clamp((old.y-H-R)/(old.y-p.y||1),0,1),x=T.MathUtils.lerp(old.x,p.x,t),z=T.MathUtils.lerp(old.z,p.z,t);if(Math.abs(x)<=limit&&Math.abs(z)<=half){const s=z>=0?1:-1,i=sideIndex(s);p.y=H+R+.0005;bounces[i]++;if(s===lastHit&&(!isServe||crossed||bounces[i]>1)||s!==lastHit&&isServe&&bounces[sideIndex(lastHit)]!==1){point(-lastHit,'發球／回球落點無效');return}if(s!==lastHit&&bounces[i]>1){point(lastHit,'二次落桌');return}vel.y=-vel.y*.88;vel.x*=.97;vel.z*=.97+spinRate*.045;sound(340,.035)}else if(!bounces[sideIndex(-lastHit)]){point(-lastHit,'出界');return}}
 if(canReturn(1)){if(pending&&sim<=pending.until&&Math.abs(playerX-p.x)<.43){strike(1,false,pending.shot);return}$('message').textContent='揮拍！';}else if(lastHit===-1)$('message').textContent='來球 · 等待落桌';
 if(canReturn(-1)&&-p.z>1.12&&Math.abs(aiX-p.x)<.32&&Math.random()<dt*15){strike(-1,false,{x:rand(-.95,.95),top:rand(-.45,.6),speed:rand(.38,.85)});return}
 if(p.y<.12||Math.abs(p.z)>2.25||Math.abs(p.x)>1.75){point(bounces[sideIndex(-lastHit)]?lastHit:-lastHit,bounces[sideIndex(-lastHit)]?'未能回擊':'出界');return}
 }
 let danceAvatar=null,avatarName='',previousAI=0,avatarClock=0;
 status('MATCH UP','正在抽選 ORCHID 舞者…');
 async function loadOpponent(){try{const mod=await import('../ball/dance-avatars.js?v=tt-grip1');let prior='';try{prior=localStorage.getItem('orSportTTLastOpponent')||''}catch{}const options=mod.danceRoster.filter(x=>x.id!==prior);const pool=options.length?options:mod.danceRoster;const shuffled=[...pool];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}for(const entry of shuffled){try{const candidate=mod.createDanceAvatar(entry.id);danceAvatar=candidate;avatarName=entry.name;stage.add(candidate.visual);candidate.visual.position.set(0,0,-2.03);opponent.visible=false;try{localStorage.setItem('orSportTTLastOpponent',entry.id)}catch{}break}catch(err){console.warn('Dance opponent unavailable',entry.id,err)}}if(!danceAvatar)throw Error('No dance opponent could be constructed');$('gameKicker').textContent='ORCHID × OR-SPORT / VS '+avatarName;}catch(e){console.warn('Dance crossover unavailable',e);$('gameKicker').textContent='OR-SPORT / AI OPPONENT';}finally{prep()}}
 loadOpponent();
 return {action(){unlock();request({x:aimX/.83,top:0,speed:.55})},update(dt){
 const p=ball.position;const incoming=phase==='flight'&&lastHit===-1;
 const predicted=clamp(p.x+vel.x*.13,-.88,.88);
 const target=incoming?clamp(predicted*.83+aimX*.17,-.88,.88):aimX*.60;
 playerX+=clamp(target-playerX,-dt*4.1,dt*4.1);
 const aiTarget=phase==='flight'&&lastHit===1?clamp(p.x+vel.x*.15,-.83,.83):0;aiX+=clamp(aiTarget-aiX,-dt*2.0,dt*2.0);
 swingAge=Math.max(0,swingAge-dt);aiSwing=Math.max(0,aiSwing-dt);
 const sw=Math.sin(swingAge/.26*Math.PI),as=Math.sin(aiSwing/.26*Math.PI);
 bat.position.set(playerX+.07*sw,clamp(incoming?p.y:H+.23,H+.10,H+.47),1.51-.15*sw);bat.rotation.set(-.13-sw*.65,.15+sw*.90,-.18+sw*.42);
 op.position.set(aiX+.08,clamp(p.y,H+.16,H+.45),-1.53+.12*as);op.rotation.set(.12+as*.65,Math.PI-as*.85,.20-as*.35);
 opponent.position.x=aiX*.93;torso.rotation.z=-aiX*.14;setArm(op.position.x,op.position.y,op.position.z);
 if(danceAvatar){avatarClock+=dt;const speed=(aiX-previousAI)/Math.max(dt,.001);danceAvatar.visual.position.x=aiX*.93;danceAvatar.update({motionX:speed,motionZ:0,act:0,jump:0,tableTennis:{swing:aiSwing>0?1-aiSwing/.26:0,serve:server===-1&&(phase==='ready'||phase==='toss')}},avatarClock);danceAvatar.grip(op.position);op.position.add(V(.015,.12,.025));op.rotation.set(.10+as*.48,Math.PI-as*.85,.20-as*.35);}
 previousAI=aiX;
 acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}
 shadow.visible=Math.abs(p.x)<limit&&Math.abs(p.z)<half;shadow.position.set(p.x,H+.014,p.z);shadow.scale.setScalar(1+Math.max(0,p.y-H)*.9);ball.rotation.x+=dt*(9+spinRate*18);
 const portrait=innerHeight>innerWidth;cameraAt(0,portrait?2.5:2.05,portrait?4.65:3.55,0,H+.20,-.15);
 }};
}

$('restart').onclick=$('again').onclick=()=>location.reload();$('action').onclick=()=>{if(!finished&&!$('action').disabled)game?.action()};addEventListener('resize',resize);addEventListener('keydown',e=>{if(finished||!game||e.target.tagName==='INPUT')return;if(e.code==='Space'){e.preventDefault();if(!e.repeat&&!$('action').disabled)game.action()}if(id!=='tabletennis'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();$('aim').value=clamp(Number($('aim').value)+(e.key==='ArrowLeft'?-12:12),-100,100);$('aim').oninput()}});try{if(!sport||id==='volley')throw Error('unknown sport');$('gameName').textContent=sport.en;renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;$('world').append(renderer.domElement);game=id==='golf'?golf():id==='bowling'?bowling():id==='basketball'?basketball():id==='tabletennis'?tableTennisMotion():racket(id);resize();requestAnimationFrame(loop)}catch(e){console.error(e);$('message').textContent='3D 場地無法載入，請確認瀏覽器支援 WebGL 與網路。';$('action').disabled=true}