import {getSelected,setSelected,portrait as sharedPortrait,opponents} from './character-registry.js?v=pedestrian-4&sheepV5=1';
import {createDanceAvatar} from '../ball/dance-avatars.js?v=pedestrian-4&sheepV5=1';
import {syncArenaAds} from './arena-ads-v13.js?v=13';
import {previewEnabled,previewRender,previewError} from './scene-preview-v14.js?v=14';
import * as T from 'three';
import {BOWL_RETURN,gutterSurface,returnSurface,ballSupport,buildChannelSurface} from './bowling-return-detail.js?v=1';
import {makeBowlingBallModel,createBowlingRollAudio} from './bowling-ball-detail.js?v=1';
import {buildTableTennisArena} from './tt-arena.js?v=47';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const sports=[{"id":"volley","name":"排球","en":"VALLEY-VOLLEY","desc":"完整3D對戰・九大球場","color":"#426878","icon":"volley"},{"id":"golf","name":"高爾夫球","en":"GOLF","desc":"三洞挑戰・方向與力度","color":"#456a49","icon":"golf"},{"id":"bowling","name":"保齡球","en":"BOWLING","desc":"十局計分・旋球","color":"#705448","icon":"bowling"},{"id":"badminton","name":"羽球","en":"BADMINTON","desc":"單打AI・高遠球","color":"#47747c","icon":"badminton"},{"id":"pickleball","name":"匹克球","en":"PICKLEBALL","desc":"單打AI・落地與回擊","color":"#5e764e","icon":"pickleball"},{"id":"tabletennis","name":"桌球","en":"TABLE TENNIS","desc":"單打AI・反彈與旋球","color":"#3a5a87","icon":"tabletennis"},{"id":"basketball","name":"籃球","en":"BASKETBALL","desc":"十球挑戰・兩分與三分","color":"#865b3d","icon":"basketball"}],id=new URLSearchParams(location.search).get('sport')||'bowling',sport=sports.find(s=>s.id===id);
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
function finish(score,note,win=true){if(previewEnabled||finished)return;finished=true;$('resultTitle').textContent=win?'GAME OVER':'MATCH COMPLETE';$('resultScore').textContent=score;$('resultNote').textContent=note;$('result').hidden=false;try{const r=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');localStorage.setItem('orSportHistoryV1',JSON.stringify([{name:sport.name,score,note,date:new Date().toLocaleDateString('zh-TW')},...(Array.isArray(r)?r:[])].slice(0,100)))}catch{}}
function path(o,from,to,dur,arc,done,curve=0){let age=0;return dt=>{age+=dt;const t=clamp(age/dur,0,1);o.position.copy(from).lerp(to,t);o.position.y+=4*arc*t*(1-t);o.position.x+=curve*Math.sin(Math.PI*t);o.rotation.x+=dt*9;if(t===1)done()}}
function resize(){if(!renderer||!camera)return;renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function loop(t){const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;elapsed+=dt;try{if(id!=='tabletennis'&&id!=='bowling')syncArenaAds(scene,id,t/1000,{villa:new URLSearchParams(location.search).get('venue')!=='championship'});if(previewEnabled){game.preview?.(dt);previewRender(renderer,scene,camera,id)}else{if(!finished)game.update(dt);renderer.render(scene,camera)}requestAnimationFrame(loop)}catch(e){console.error(e);$('message').textContent='遊戲運算中斷，請重新開始。'}}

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
function buildBowlingChampionshipArena(){
 // Original international finals venue. Only the bowling stage is replaced.
 for(const child of [...stage.children]){stage.remove(child);child.geometry?.dispose();}
 scene.background.setHex(0x152239);scene.fog=new T.Fog(0x152239,49,105);
 const arena=new T.Group();arena.name='OR-SPORT International Bowling Arena';stage.add(arena);
 const navy=mat(0x17283d,.76),blue=mat(0x26496e,.63),floor=mat(0x26384b,.74),concrete=mat(0x424d5b,.85),metal=mat(0x75869a,.35,.55),black=mat(0x101c2a,.6),gold=mat(0xd6b37a,.42,.28),maple=mat(0xd5b382,.35);
 const glow=new T.MeshBasicMaterial({color:0xdceaff}),cyan=new T.MeshBasicMaterial({color:0x5ac5f3});
 function block(w,h,d,m,x,y,z){const o=box(w,h,d,m,x,y,z,arena);o.castShadow=false;return o;}
 function batched(g,m,items){const im=new T.InstancedMesh(g,m,items.length),dummy=new T.Object3D();items.forEach((p,i)=>{dummy.position.set(p[0],p[1],p[2]);dummy.scale.set(p[3]??1,p[4]??1,p[5]??1);dummy.rotation.set(0,p[6]??0,0);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);if(p[7]!==undefined)im.setColorAt(i,new T.Color(p[7]));});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=false;im.receiveShadow=false;arena.add(im);return im;}
 // Split the foundation around the real below-floor pin pit: no hidden flat slab across its opening.
 for(const side of [-1,1])block(21.54,.15,48,floor,side*13.21,-.17,-3);
 block(3.30,.15,34.65,floor,0,-.17,3.675);
 block(4.88,.15,7,floor,0,-.17,-23.5);
 block(28,13,.40,navy,0,6.5,-20);
 block(28,13,.40,navy,0,6.5,18);
 for(const side of [-1,1]){block(.4,13,38,navy,side*14,6.5,-1);block(.12,.08,27,cyan,side*13.73,5.5,-2);}
 block(28,.25,38,black,0,12.75,-1);
 // Procedural maple veneer, full-length grain and soft baked ceiling highlights.
 const grain=document.createElement('canvas');grain.width=512;grain.height=1024;const gc=grain.getContext('2d');
 let seed=27193;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let p=0;p<39;p++){const x=p*512/39,w=512/39;const c=171+rand()*41;gc.fillStyle='rgb('+Math.round(c+22)+','+Math.round(c-2)+','+Math.round(c-35)+')';gc.fillRect(x,0,w+1,1024);gc.fillStyle='rgba(82,47,22,.26)';gc.fillRect(x,0,.7,1024);for(let f=0;f<13;f++){gc.strokeStyle='rgba(95,55,28,'+(.025+rand()*.10)+')';gc.lineWidth=.4+rand()*.55;const xx=x+rand()*w;gc.beginPath();gc.moveTo(xx,0);for(let yy=32;yy<=1024;yy+=32)gc.lineTo(xx+Math.sin(yy*.009+f)*1.2,yy);gc.stroke();}for(let yy=100+rand()*170;yy<1024;yy+=180+rand()*210){gc.fillStyle='rgba(104,65,35,.22)';gc.fillRect(x,yy,w,.65);}}
 const tex=new T.CanvasTexture(grain);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const polished=new T.MeshPhysicalMaterial({map:tex,roughness:.31,metalness:0,clearcoat:.9,clearcoatRoughness:.19});
 const shine=document.createElement('canvas');shine.width=256;shine.height=768;const sh=shine.getContext('2d');
 for(let n=0;n<12;n++){const y=40+n*61;sh.lineCap='round';sh.lineJoin='round';for(const [wid,alpha] of [[18,.025],[8,.075],[2,.21]]){sh.strokeStyle='rgba(230,245,255,'+alpha+')';sh.lineWidth=wid;sh.beginPath();sh.moveTo(11,y);sh.lineTo(128,y+13);sh.lineTo(245,y);sh.stroke();}}
 const sheen=new T.CanvasTexture(shine);sheen.colorSpace=T.SRGBColorSpace;const reflection=new T.MeshBasicMaterial({map:sheen,transparent:true,depthWrite:false,opacity:.70,toneMapped:false});
 function laneSurface(x,backZ=-15){const frontZ=9,length=frontZ-backZ,centerZ=(frontZ+backZ)/2;const base=block(3.3,.10,length,maple,x,0,centerZ);const surf=new T.Mesh(new T.PlaneGeometry(3.3,length),polished);surf.rotation.x=-Math.PI/2;surf.position.set(x,.051,centerZ);surf.receiveShadow=true;arena.add(surf);const shineMesh=new T.Mesh(new T.PlaneGeometry(3.3,length),reflection);shineMesh.rotation.x=-Math.PI/2;shineMesh.position.set(x,.053,centerZ);arena.add(shineMesh);return {base,surf,shineMesh};}
 const centralLane=laneSurface(0,-13.65);
 // Continuous polished approach floor extends behind the foul line.
 block(13.3,.10,6.4,maple,0,0,12.05);const approach=new T.Mesh(new T.PlaneGeometry(13.3,6.4),polished);approach.rotation.x=-Math.PI/2;approach.position.set(0,.051,12.05);approach.receiveShadow=true;arena.add(approach);
 // Two exhibition lanes beside the playable center lane, separated by gutters.
 for(const side of [-1,1]){
  const x=side*4.55;laneSurface(x);
  for(const k of [-1,1]){block(.40,.08,24,black,x+k*1.85,-.035,-3);block(.055,.04,24,metal,x+k*1.65,.065,-3);}
  for(let i=-3;i<=3;i++){block(.035,.012,.34,black,x+i*.37,.063,1);}
  block(3.9,1.84,.32,black,x,.94,-13.68);block(4.02,.16,.50,navy,x,1.95,-13.55);
 }
 // Open pinsetter throat: real recessed geometry, behind the playable pin deck.
 const pitRubber=mat(0x10151a,.94),pitSteel=mat(0x435567,.42,.55),pitFrame=mat(0x273a4b,.48,.4),pitBlack=mat(0x070e16,.94),pitLight=new T.MeshBasicMaterial({color:0xcde9ff,toneMapped:false});
 // Open front from z=-12.35 to the back curtain at z=-16.35. No panel in front of the pins.
 block(4.88,.27,3.85,pitFrame,0,2.04,-14.29);
 block(4.84,.12,.29,pitSteel,0,1.87,-12.40);
 for(const side of [-1,1]){
  block(.18,1.86,3.87,pitFrame,side*2.47,.93,-14.29);
  block(.06,1.71,3.60,pitBlack,side*2.39,.86,-14.43);
  block(.045,1.71,.12,pitSteel,side*2.39,.86,-12.40);
  block(.055,.045,2.75,pitLight,side*2.38,1.75,-13.85);
  for(let i=0;i<5;i++){block(.045,.07,.035,pitSteel,side*2.39,.26+i*.27,-12.48);}
 }
 // Open, continuous three-channel drop: center deck and both gutters share the return geometry.
 const pitEntry=BOWL_RETURN.entry,pitRampEnd=BOWL_RETURN.rampEnd,pitDepth=BOWL_RETURN.floor;
 const dropGroup=new T.Group();dropGroup.name='Open central and gutter ball-return drop';arena.add(dropGroup);
 for(const [lo,hi,m,n] of [[-2.33,-1.65,pitSteel,24],[-1.65,1.65,pitRubber,32],[1.65,2.33,pitSteel,24]]){
  const chute=buildChannelSurface(T,lo,hi,pitEntry,pitRampEnd,returnSurface,m,n,16);dropGroup.add(chute);
 }
 block(4.66,.12,4.30,pitRubber,0,pitDepth-.06,-17.60);
 // Thin flush nose of the open deck; no bar or wall across a gutter.
 block(3.28,.018,.045,pitSteel,0,.043,pitEntry+.0225);
 for(const side of [-1,1]){
  block(.11,1.40,6.25,pitFrame,side*2.40,-.57,-16.70);
  block(.045,1.28,6.15,pitBlack,side*2.36,-.57,-16.70);
  block(.055,.05,6.15,pitSteel,side*2.38,.115,-16.70);
  for(let j=0;j<7;j++)block(.035,.68,.08,pitSteel,side*2.39,-.64,-14.0-j*.82);
  // Return entrance markers outside the ball's swept volume.
  block(.05,.045,.32,pitLight,side*2.38,.17,pitEntry+.16);
 }
 // Recessed tunnel roof conceals the whole ball only after it has descended.
 block(4.68,.18,3.35,pitFrame,0,-.18,-18.15);
 block(4.68,1.72,.18,pitBlack,0,.77,-16.55);
 block(4.60,.07,.14,pitSteel,0,-.30,-16.52);
 for(let i=0;i<19;i++)block(.22,1.42,.07,pitRubber,-2.16+i*.24,.80,-16.43);
 block(4.60,.10,.14,pitSteel,0,1.59,-16.40);
 block(4.68,1.15,.15,pitBlack,0,-.48,-19.84);
 // Pinsetter sweep bar parked overhead, clear of ball and pin motion.
 block(3.34,.105,.14,pitSteel,0,1.48,-13.02);
 block(3.28,.06,.04,pitRubber,0,1.435,-12.93);
 for(const side of [-1,1]){rod(V(side*1.57,1.50,-13.02),V(side*1.72,1.89,-13.53),.044,pitSteel,arena);block(.16,.15,.25,pitFrame,side*1.68,1.72,-13.57);}
 block(2.95,.027,.065,pitLight,0,1.80,-13.18);
 // Tiered grandstands, aisles, seat backs and spectators in batched geometry.
 const seats=[],backs=[],heads=[],bodies=[],rails=[],stairs=[],lights=[],people=[],chairLegs=[],chairArms=[],aisleLights=[];let detailedCrowd=null,pendingCheer=0;
 const palette=[0x37495f,0x6386ac,0x986a51,0x7f8b96,0xb2a181,0x466c70,0x546278,0x8795b0];
 const skins=[0xd5a17d,0x9c6a4b,0xe7bda0,0x704a38];
 function person(x,y,z,i,rot,row,team){const c=palette[(i*7+3)%palette.length],skin=skins[(i*3+1)%skins.length];bodies.push([x,y+.56,z,.27,.45,.24,rot,c]);heads.push([x,y+.85,z,.15,.18,.15,rot,skin]);people.push({x,y,z,yaw:rot,row,team,scale:.92+(i%7)*.015});}
 function chair(x,y,z,yaw,team){const c=team<0?0x365783:0x75505b,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);seats.push([x,y+.30,z,.48,.095,.46,yaw,c]);backs.push([x-fx*.24,y+.50,z-fz*.24,.49,.37,.075,yaw,c]);for(const k of [-1,1]){chairLegs.push([x+rx*k*.18,y+.14,z+rz*k*.18,.045,.28,.045,yaw]);chairArms.push([x+rx*k*.265,y+.45,z+rz*k*.265,.035,.035,.38,yaw]);}}
 for(const side of [-1,1]){
  for(let row=0;row<6;row++){
   const x=side*(7.05+row*.94),y=.33+row*.56;
   block(.96,.50,28,concrete,x,y-.25,-1.7);
   block(.94,.045,28,blue,x,y+.015,-1.7);
   for(let col=0;col<39;col++){
    if(col%13===0)continue;const z=11.5-col*.70;
    chair(x,y,z,-side*Math.PI/2,side);
    const i=row*39+col+(side>0?117:0);if((i*17+row*3)%11<8)person(x,y,z,i,-side*Math.PI/2,row,side);
   }
   for(const z of [11.5,2.4,-6.7,-15.1]){stairs.push([x,y+.045,z,.93,.07,.56,0]);aisleLights.push([x-side*.40,y+.085,z,.045,.023,.41,0]);}
  }
  for(let j=0;j<14;j++)rails.push([side*6.50,.56,11-j*2,.045,1,.045,0]);
  block(.075,.075,27,metal,side*6.50,1.05,-2);
  block(.13,.14,28,cyan,side*6.60,.22,-1.8);
 }
 // Back stands frame the scoreboard without obstructing the pin deck.
 for(let row=0;row<4;row++)for(const side of [-1,1]){
  const z=-16.45-row*.81,y=.42+row*.50,x=side*8.6;
  block(6.6,.45,.82,concrete,x,y-.21,z);
  for(let col=0;col<10;col++){const px=side*(5.55+col*.63);chair(px,y,z,0,side);if((col+row)%4!==0)person(px,y,z,row*11+col,0,row,side);}
 }
 batched(new T.BoxGeometry(1,1,1),mat(0xffffff,.8),seats.concat(backs));
 batched(new T.BoxGeometry(1,1,1),metal,chairLegs.concat(chairArms));batched(new T.BoxGeometry(1,1,1),glow,aisleLights);
 const crowdBodies=batched(new T.BoxGeometry(1,1,1),mat(0xffffff,.87),bodies);
 const crowdHeads=batched(new T.SphereGeometry(1,8,6),mat(0xffffff,.82),heads);
 // All spectators share three instanced meshes, including waving arms.
 const crowdArms=new T.InstancedMesh(new T.CapsuleGeometry(.5,1,3,7),mat(0xffffff,.85),bodies.length*2);crowdArms.castShadow=false;crowdArms.receiveShadow=false;arena.add(crowdArms);
 const crowdDummy=new T.Object3D(),up=V(0,1,0),armFrom=V(),armTo=V(),armDir=V();
 for(let n=0;n<bodies.length;n++)for(let side=0;side<2;side++)crowdArms.setColorAt(n*2+side,new T.Color(heads[n][7]));crowdArms.instanceColor.needsUpdate=true;
 let crowdLast=-1,crowdLevel=0,crowdTarget=0,crowdSettled=false;
 function cheerCrowd(level){crowdTarget=Math.max(crowdTarget,level);pendingCheer=Math.max(pendingCheer,level);detailedCrowd?.cheer(level);}
 function updateCrowd(dt,active=false){if(detailedCrowd){detailedCrowd.update(dt,active);return;}pendingCheer=Math.max(0,pendingCheer-dt*.25);crowdTarget=Math.max(0,crowdTarget-dt*(active?.10:.40));crowdLevel+=(crowdTarget-crowdLevel)*Math.min(1,dt*6);const t=performance.now()/1000;if(t-crowdLast<.066)return;crowdLast=t;if(crowdLevel<.005&&crowdTarget===0){crowdLevel=0;if(crowdSettled)return;crowdSettled=true;}else crowdSettled=false;
  for(let n=0;n<bodies.length;n++){const p=bodies[n],h=heads[n],a=(n*1.618)%6.28,amp=crowdLevel*(.55+.45*Math.sin(a+2)**2),jump=amp*(.18+.15*Math.max(0,Math.sin(t*8+a))),yaw=p[6]||0;crowdDummy.rotation.set(0,yaw,0);crowdDummy.position.set(p[0],p[1]+jump,p[2]);crowdDummy.scale.set(p[3],p[4]*(1+amp*.12),p[5]);crowdDummy.updateMatrix();crowdBodies.setMatrixAt(n,crowdDummy.matrix);crowdDummy.position.set(h[0],h[1]+jump+amp*.06,h[2]);crowdDummy.scale.set(h[3],h[4],h[5]);crowdDummy.updateMatrix();crowdHeads.setMatrixAt(n,crowdDummy.matrix);
   for(let side=0;side<2;side++){const sign=side?1:-1,ox=Math.cos(yaw)*sign*.17,oz=-Math.sin(yaw)*sign*.17;armFrom.set(p[0]+ox,p[1]+jump+.12,p[2]+oz);const raise=amp*(.75+.25*Math.sin(t*9+a+side));armTo.set(armFrom.x+ox*(.35+raise*.62),armFrom.y-.21+raise*.62,armFrom.z+oz*(.35+raise*.62));armDir.copy(armTo).sub(armFrom);crowdDummy.position.copy(armFrom).lerp(armTo,.5);const armLength=armDir.length();crowdDummy.quaternion.setFromUnitVectors(up,armDir.normalize());crowdDummy.scale.set(.065,armLength*.53,.065);crowdDummy.updateMatrix();crowdArms.setMatrixAt(n*2+side,crowdDummy.matrix);}
  }crowdBodies.instanceMatrix.needsUpdate=true;crowdHeads.instanceMatrix.needsUpdate=true;crowdArms.instanceMatrix.needsUpdate=true;
 }
 updateCrowd(0);
 import('./bowling-audience.js?v=20').then(m=>m.buildBowlingAudience(arena,people)).then(result=>{detailedCrowd=result;crowdBodies.visible=crowdHeads.visible=crowdArms.visible=false;if(pendingCheer>.1)result.cheer(pendingCheer);}).catch(err=>console.warn('Bowling detailed audience fallback',err));
 batched(new T.BoxGeometry(1,1,1),metal,rails);
 batched(new T.BoxGeometry(1,1,1),gold,stairs);
 // Roof steelwork and continuous broadcast luminaires, all instanced.
 for(let i=0;i<8;i++){const z=15-i*4.7;block(27,.22,.24,metal,0,10.8,z);
  for(const side of [-1,1]){block(.22,.22,4.7,metal,side*5.7,10.8,z-2.35);lights.push([side*3.0,10.53,z,2.5,.12,.36,0]);lights.push([side*9.0,10.53,z,2.7,.12,.36,0]);}
 }
 batched(new T.BoxGeometry(1,1,1),glow,lights);
 // Low floating acoustic fins and chevron LED strips above each lane.
 const fins=[],strips=[],blueStrips=[];
 function diagonal(items,x1,z1,x2,z2,y,w,h){const dx=x2-x1,dz=z2-z1;items.push([(x1+x2)/2,y,(z1+z2)/2,Math.hypot(dx,dz),h,w,-Math.atan2(dz,dx)]);}
 for(const x of [-4.55,0,4.55]){
  block(.22,.30,27,black,x-2.04,6.36,-1.0);
  for(let n=0;n<16;n++){const z=11.4-n*1.58;
   diagonal(fins,x-1.92,z,x,z-.48,6.20,.33,.18);diagonal(fins,x,z-.48,x+1.92,z,6.20,.33,.18);
   diagonal(n%4===0?blueStrips:strips,x-1.88,z,x,z-.48,6.075,.07,.045);diagonal(n%4===0?blueStrips:strips,x,z-.48,x+1.88,z,6.075,.07,.045);
  }
 }
 batched(new T.BoxGeometry(1,1,1),black,fins);batched(new T.BoxGeometry(1,1,1),glow,strips);batched(new T.BoxGeometry(1,1,1),cyan,blueStrips);
 // Blue gutter accent rails outside playable collision boundaries.
 for(const x of [-4.55,4.55])for(const side of [-1,1])block(.025,.025,23.8,cyan,x+side*2.04,.094,-3);

 const fill=new T.HemisphereLight(0xd9eaff,0x74675b,.75);scene.add(fill);
 for(const side of [-1,1]){const key=new T.SpotLight(0xe4edff,95,33,.64,.7,1.4);key.position.set(side*4.2,9.4,-4.8);key.target.position.set(0,.15,-9);scene.add(key,key.target);}
 // GPU-friendly signage: original identity, not official Olympic insignia.
 function sign(w,h,x,y,z,draw,rotation=0,res=512){const c=document.createElement('canvas');c.width=res;c.height=Math.max(64,Math.round(res*h/w));const ctx=c.getContext('2d');const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));o.position.set(x,y,z);o.rotation.y=rotation;arena.add(o);function redraw(data){draw(ctx,c.width,c.height,data);tex.needsUpdate=true;}redraw({});return redraw;}
 function label(ctx,txt,x,y,size,color='#edf5ff',weight='700'){ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x,y);}
 block(10.4,3.15,.28,black,0,4.0,-15.35);
 block(10.6,.075,.31,gold,0,5.62,-15.30);
 block(10.6,.075,.31,cyan,0,2.39,-15.30);
 const board=sign(10.1,2.92,0,4.0,-15.19,(ctx,w,h,d)=>{
  const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#142e53');g.addColorStop(1,'#071526');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle='#b9d8ff';ctx.fillRect(0,0,w,h*.035);
  label(ctx,'OR-SPORT  /  INTERNATIONAL FINALS',w*.5,h*.22,h*.15);
  label(ctx,'TEN-PIN BOWLING',w*.5,h*.41,h*.095,'#9fbdda','500');
  ctx.fillStyle='#355577';ctx.fillRect(w*.08,h*.53,w*.84,2);
  label(ctx,'LANE 01',w*.18,h*.72,h*.12,'#d6b37a');label(ctx,'FRAME '+(d.frame??'1/10'),w*.5,h*.72,h*.13);label(ctx,'TOTAL '+(d.score??'0'),w*.82,h*.72,h*.13);
  label(ctx,d.event??'READY',w*.5,h*.90,h*.09,'#8ddbf4');
 },0,1024);
 for(const side of [-1,1]){
  sign(3.65,.64,side*4.55,1.9,-13.78,(ctx,w,h)=>{ctx.fillStyle='#193451';ctx.fillRect(0,0,w,h);label(ctx,'LANE 0'+(side<0?2:3),w/2,h/2,h*.47);});
 }
 // Integrated live score and frame displays below the main arena scoreboard.
 function deckDisplay(x,draw){
  block(3.78,1.60,.13,metal,x,.90,-13.47);
  block(3.66,1.50,.10,black,x,.90,-13.39);
  block(3.59,.025,.04,cyan,x,1.68,-13.31);
  block(3.59,.025,.04,cyan,x,.12,-13.31);
  return sign(3.52,1.38,x,.90,-13.325,draw,0,1536);
 }
 function deckBackground(ctx,w,h,kicker){
  const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#132e43');g.addColorStop(.56,'#081825');g.addColorStop(1,'#0d2335');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#75cbe5';ctx.fillRect(w*.045,h*.09,w*.012,h*.12);
  ctx.fillStyle='#94bdd2';ctx.font='700 '+h*.078+'px Arial,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(kicker,w*.075,h*.15);
  ctx.fillStyle='#36546a';ctx.fillRect(w*.045,h*.235,w*.91,2);
 }
 const deckScore=deckDisplay(-4.55,(ctx,w,h,d)=>{
  deckBackground(ctx,w,h,'OR-SPORT  /  LIVE SCORE');
  const fr=d.frames||[],n=Math.max(1,Math.min(10,Number(String(d.frame||'1').split('/')[0])||1));
  label(ctx,'TOTAL SCORE',w*.73,h*.32,h*.087,'#9fc6da');
  label(ctx,String(d.score??0),w*.73,h*.58,h*.43,'#f0f9ff','800');
  const a=fr[n-1]||[];label(ctx,'CURRENT FRAME',w*.26,h*.32,h*.065,'#a5c8d9');
  const marks=a.map((v,k)=>k>0&&a[k-1]!==10&&a[k-1]+v===10&&(k===1||a[0]===10)?'/':v===10?'X':v===0?'–':String(v));
  label(ctx,marks.length?marks.join('  '):'–',w*.26,h*.53,h*.24,'#81deed','800');
  ctx.fillStyle='#345268';ctx.fillRect(w*.49,h*.31,2,h*.39);
  for(let i=0;i<10;i++){const x=w*.05+i*w*.09,active=i===n-1;ctx.fillStyle=active?'#73cce4':i<n-1?'#315c71':'#1a3548';ctx.fillRect(x,h*.83,w*.079,h*.085);label(ctx,String(i+1),x+w*.0395,h*.872,h*.055,active?'#092332':'#d5e9f3');}
 });
 const deckFrame=deckDisplay(4.55,(ctx,w,h,d)=>{
  deckBackground(ctx,w,h,'OR-SPORT  /  MATCH PROGRESS');
  const n=Math.max(1,Math.min(10,Number(String(d.frame||'1').split('/')[0])||1));
  label(ctx,'CURRENT FRAME',w*.29,h*.32,h*.085,'#9fc6da');
  label(ctx,String(n).padStart(2,'0'),w*.24,h*.58,h*.42,'#f0f9ff','800');
  label(ctx,'/ 10',w*.43,h*.65,h*.14,'#80d5ed');
  const a=(d.frames||[])[n-1]||[];label(ctx,'TEN-PIN',w*.76,h*.40,h*.12,'#c3dae6');label(ctx,a.length?'BALL '+Math.min(a.length+1,n===10?3:2):'BALL 1',w*.76,h*.61,h*.12,'#7fd3e4');
  for(let i=0;i<10;i++){const x=w*.05+i*w*.09,active=i===n-1;ctx.fillStyle=active?'#73cce4':i<n-1?'#315c71':'#1a3548';ctx.fillRect(x,h*.83,w*.079,h*.085);label(ctx,String(i+1),x+w*.0395,h*.872,h*.055,active?'#092332':'#d5e9f3');}
 });
 // Volleyball perimeter architecture: exact original ORCHID artwork, 45-degree upward-facing LED panels.
 const adGroup=new T.Group();adGroup.name='ORCHID / BOWLING LED PERIMETER';arena.add(adGroup);
 const adFrame=new T.MeshPhysicalMaterial({color:0x111a23,roughness:.32,metalness:.62,clearcoat:.45,clearcoatRoughness:.25}),adFoot=mat(0x29343f,.57,.35),adSteel=mat(0x8297ab,.28,.72),adBezel=mat(0x080d15,.29,.45);
 const adTextures=[],adSlots=[],adLoader=new T.TextureLoader(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const adThemes=[{image:'../ball/assets/orchid-led-white.webp',bg:'#080808',fg:'#fafafa'},{image:'../ball/assets/orchid-led-black.webp',bg:'#fcfcfc',fg:'#090909'}];
 function creative(theme){const c=document.createElement('canvas');c.width=768;c.height=192;const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());const item={c,ctx,tex,theme,img:null,m:new T.MeshBasicMaterial({map:tex,toneMapped:false})};adTextures.push(item);const img=new Image();img.onload=()=>{item.img=img;paintAd(item,0);};img.src=theme.image;paintAd(item,0);return item;}
 function paintAd(e,t){const {ctx,c,theme,img,tex}=e,w=c.width,h=c.height;ctx.fillStyle=theme.bg;ctx.fillRect(0,0,w,h);if(img?.naturalWidth){const k=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k;ctx.drawImage(img,(w-iw)/2+(reduced?0:Math.sin(t*.7)*4),(h-ih)/2,iw,ih);}else label(ctx,'ORCHID',w/2,h/2,h*.45,theme.fg);ctx.fillStyle='rgba(0,0,0,.055)';for(let y=2;y<h;y+=4)ctx.fillRect(0,y,w,1);if(!reduced){const x=((t*.14)%1.4-.2)*w,g=ctx.createLinearGradient(x-110,0,x+110,0);g.addColorStop(0,'rgba(150,175,190,0)');g.addColorStop(.5,'rgba(150,175,190,.10)');g.addColorStop(1,'rgba(150,175,190,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}tex.needsUpdate=true;}
 const adMats=adThemes.map(creative);
 function adBox(parent,w,h,d,m,x,y,z){const o=box(w,h,d,m,x,y,z,parent);o.castShadow=false;return o;}
 function adFace(parent,w,h,m,x,y,z){const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);parent.add(o);return o;}
 function angledBoard(side,z,n){const g=new T.Group();g.name='LED '+(side<0?'WEST':'EAST')+' '+n;g.position.set(side*6.58,.07,z);g.rotation.y=-side*Math.PI/2;adGroup.add(g);
  const t=new T.Group();t.rotation.x=-Math.PI/4;t.position.y=.47;g.add(t);const w=3.02,h=.84;
  adBox(t,w+.10,h+.09,.13,adFrame,0,0,0);adBox(t,w+.035,h+.034,.024,adBezel,0,0,.068);adFace(t,w,h,adMats[(n+(side>0?1:0))%2].m,0,0,.083);adBox(t,w+.06,.012,.018,adSteel,0,h/2+.029,.080);
  for(const sx of [-1,1]){adBox(t,.04,h+.06,.035,adSteel,sx*(w/2+.02),0,.065);adBox(g,.15,.075,.66,adFoot,sx*(w/2-.25),.045,-.15);const support=rod(V(sx*(w/2-.25),.07,-.43),V(sx*(w/2-.25),.60,-.17),.027,adFoot,g);support.castShadow=false;}
  adBox(g,w+.08,.065,.33,adFrame,0,.04,-.08);adSlots.push(g);
 }
 for(const side of [-1,1])for(let n=0;n<8;n++)angledBoard(side,10.2-n*3.27,n);
 // Flat, authentic project-owned campaign artwork on upper walls and rear flanks.
 const staticMats=adThemes.map(theme=>{const m=new T.MeshBasicMaterial({color:new T.Color(theme.bg),toneMapped:false});adLoader.load(theme.image,tex=>{tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());m.color.setHex(0xffffff);m.map=tex;m.needsUpdate=true;},undefined,()=>{});return m;});
 function wallPanel(name,x,y,z,w,h,yaw,material){const g=new T.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=yaw;adGroup.add(g);adBox(g,w+.31,h+.31,.24,adFrame,0,0,0);adBox(g,w+.13,h+.13,.04,adBezel,0,0,.126);adFace(g,w,h,material,0,0,.151);for(const sx of [-1,1])adBox(g,.035,h+.22,.035,adSteel,sx*(w/2+.105),0,.135);for(const sy of [-1,1])adBox(g,w+.22,.035,.035,adSteel,0,sy*(h/2+.105),.135);return g;}
 for(const side of [-1,1]){
  for(let n=0;n<3;n++)wallPanel('ORCHID ORIGINAL CREATIVE',side*13.48,9.05,9-n*8,6.35,1.58,-side*Math.PI/2,staticMats[(n+(side>0?1:0))%2]);
  wallPanel('ORCHID ORIGINAL CREATIVE',side*8.55,6.75,-19.48,5.6,1.40,0,staticMats[side>0?1:0]);
 }
 // Premium campaign wall: three art-directed layouts using the existing ORCHID brand assets.
 // Static master artworks are cached, then cross-faded in two shared output textures.
 const W=1280,H=720,masters=[],campaigns=[];
 const assets={white:adMats[0],black:adMats[1]},portraitAssets=[];
 let artworkDirty=true;
 for(const [file,name] of [['milkfrog-preview.webp','MILK FROG'],['bunny-portrait.webp','CLOUD BUNNY'],['space-portrait.webp','SPACE DOLL']]){
  const img=new Image(),entry={img:null,name};portraitAssets.push(entry);img.onload=()=>{entry.img=img;artworkDirty=true;};img.src='../dance%20music/'+file;
 }
 function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
 function typography(ctx,txt,x,y,size,color,weight='700',align='left'){ctx.font=weight+' '+size+'px system-ui,Arial,sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(txt,x,y);}
 function tracking(ctx,txt,x,y,size,color,spacing=5){ctx.font='650 '+size+'px Arial,sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=color;let xx=x;for(const ch of txt){ctx.fillText(ch,xx,y);xx+=ctx.measureText(ch).width+spacing;}}
 function fitImage(ctx,img,x,y,w,h){if(!img?.naturalWidth)return false;const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);return true;}
 function mark(ctx,dark,x,y,w,h){const src=dark?assets.white.img:assets.black.img;if(!fitImage(ctx,src,x,y,w,h))typography(ctx,'ORCHID',x+w/2,y+h/2,h*.53,dark?'#fff':'#121820','900','center');}
 function paintMaster(n){let c=masters[n];if(!c){c=document.createElement('canvas');c.width=W;c.height=H;masters[n]=c;}const ctx=c.getContext('2d');ctx.clearRect(0,0,W,H);
  if(n===0){
   const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#07121e');g.addColorStop(.55,'#19364e');g.addColorStop(1,'#07111d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   const halo=ctx.createRadialGradient(970,335,15,970,335,540);halo.addColorStop(0,'#789fb84a');halo.addColorStop(1,'#789fb800');ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
   ctx.save();ctx.translate(970,350);ctx.rotate(-.28);for(let k=0;k<6;k++){ctx.strokeStyle='rgba(167,215,244,'+(.13-k*.012)+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,180+k*45,70+k*25,0,0,Math.PI*2);ctx.stroke();}ctx.restore();
   tracking(ctx,'OR-SPORT  /  WORLD SERIES',62,72,17,'#a1cbe0',3);
   typography(ctx,'THE ART',62,222,108,'#f4f9fb','850');typography(ctx,'OF PLAY.',62,335,108,'#f4f9fb','850');
   ctx.fillStyle='#b8d8e8';ctx.fillRect(65,414,94,3);typography(ctx,'A new arena. A new game.',65,458,29,'#bdd6e4','450');
   // A stylized bowling ball with material highlights, not an additional 3D render.
   const bx=1000,by=345,br=188,ballG=ctx.createRadialGradient(bx-65,by-85,12,bx,by,br);ballG.addColorStop(0,'#bedbeb');ballG.addColorStop(.18,'#678caa');ballG.addColorStop(.48,'#254e73');ballG.addColorStop(.83,'#101c35');ballG.addColorStop(1,'#47647e');ctx.fillStyle=ballG;ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fill();ctx.save();ctx.clip();
   ctx.strokeStyle='#85b5d56b';ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(bx+8,by+21,br*.84,br*.42,-.56,0,Math.PI*2);ctx.stroke();ctx.restore();
   for(const [dx,dy,rx,ry] of [[-42,-90,19,15],[13,-109,18,14],[-5,-48,20,16]]){ctx.fillStyle='#080e1b';ctx.beginPath();ctx.ellipse(bx+dx,by+dy,rx,ry,-.32,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#92b5cf55';ctx.lineWidth=2;ctx.stroke();}
   mark(ctx,true,65,560,270,80);tracking(ctx,'BOWLING  /  01',982,638,15,'#b0c8d9',2);
  }else if(n===1){
   const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f8f6ef');g.addColorStop(1,'#dce8ee');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   ctx.strokeStyle='#22374a30';ctx.lineWidth=1;ctx.strokeRect(36,36,W-72,H-72);
   tracking(ctx,'ORCHID  /  ORIGINAL COLLECTION',65,76,17,'#354b5d',3);
   typography(ctx,'MUSIC',65,218,108,'#172b3c','850');typography(ctx,'DANCE.',65,324,108,'#172b3c','850');typography(ctx,'Choose your own rhythm.',67,412,30,'#435d71','500');
   for(let k=0;k<3;k++){const e=portraitAssets[k],x=692+k*176,y=154+(k===1?38:0);roundRect(ctx,x,y,166,338,23);ctx.fillStyle=['#e2d8e9','#d9e9f0','#e2ddf0'][k];ctx.fill();ctx.save();roundRect(ctx,x+5,y+5,156,268,19);ctx.clip();fitImage(ctx,e.img,x+8,y+12,150,250);ctx.restore();typography(ctx,e.name,x+83,y+300,13,'#34475b','700','center');}
   mark(ctx,false,64,549,275,83);typography(ctx,'01  —  03',1185,635,19,'#445769','600','right');
  }else{
   ctx.fillStyle='#101920';ctx.fillRect(0,0,W,H);const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#294b63');g.addColorStop(1,'#101920');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   ctx.strokeStyle='#b9d2df38';ctx.lineWidth=1;for(let k=0;k<12;k++){ctx.beginPath();ctx.moveTo(690+k*45,0);ctx.lineTo(410+k*45,H);ctx.stroke();}
   tracking(ctx,'DESIGNED FOR THE GAME',66,75,17,'#b0cddd',4);
   mark(ctx,true,160,220,960,250);
   ctx.fillStyle='#aec7d7';ctx.fillRect(65,538,W-130,1);
   tracking(ctx,'OR-SPORT  /  BOWLING',66,583,16,'#e7f2f6',3);typography(ctx,'PLAY WITHOUT LIMITS',W-66,583,20,'#d2e4ee','650','right');
  }
  // Low-contrast LED module grid baked once; avoids dense 3D geometry and flicker.
  ctx.fillStyle='rgba(0,0,0,.025)';for(let yy=3;yy<H;yy+=5)ctx.fillRect(0,yy,W,1);
  ctx.strokeStyle='rgba(14,22,30,.055)';ctx.lineWidth=1;for(let xx=160;xx<W;xx+=160){ctx.beginPath();ctx.moveTo(xx,0);ctx.lineTo(xx,H);ctx.stroke();}for(let yy=120;yy<H;yy+=120){ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(W,yy);ctx.stroke();}
 }
 function rebuildArt(){for(let n=0;n<3;n++)paintMaster(n);artworkDirty=false;}
 for(let n=0;n<2;n++){const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());campaigns.push({c,ctx,tex,n,m:new T.MeshBasicMaterial({map:tex,toneMapped:false})});}
 function paintCampaign(e,time){const {ctx,tex,n}=e;const p=reduced?n:(time+n*6)/13,idx=Math.floor(p)%3,f=p-Math.floor(p),blend=reduced?0:Math.max(0,Math.min(1,(f-.90)/.10));const key=idx+'|'+blend.toFixed(3);if(e.lastKey===key)return;e.lastKey=key;ctx.globalAlpha=1;ctx.drawImage(masters[idx],0,0);if(blend>0){ctx.globalAlpha=blend*blend*(3-2*blend);ctx.drawImage(masters[(idx+1)%3],0,0);ctx.globalAlpha=1;}tex.needsUpdate=true;}
 for(let n=0;n<2;n++){const side=n===0?-1:1,m=campaigns[n].m;
  const rear=wallPanel('ORCHID / SIGNATURE LED',side*8.15,4.65,-14.6,5.1,2.87,-side*Math.PI*.12,m);
  const wall=wallPanel('ORCHID / ARCHITECTURAL LED',side*13.42,5.85,1.4,7.1,3.99,-side*Math.PI/2,m);
  for(const p of [rear,wall]){const width=p===rear?5.1:7.1,height=p===rear?2.87:3.99;adBox(p,width+.18,.027,.035,cyan,0,-height/2-.17,.12);for(const sx of [-1,1])adBox(p,.022,height*.70,.028,adSteel,sx*(width/2+.17),0,.095);for(const sx of [-1,1])adBox(p,.30,.12,.38,adFoot,sx*(width*.35),-height/2-.25,-.12);}
 }
 // Architectural side-wall panels and pilasters, above and behind the stands.
 const wallRibs=[],wallInlays=[],wallLights=[],wallSkin=mat(0x263749,.79),ribMat=mat(0x142130,.62,.2);
 for(const side of [-1,1]){for(let n=0;n<9;n++){const z=15-n*4.1;wallRibs.push([side*13.70,7.5,z,.26,9.2,.16]);wallInlays.push([side*13.78,6.8,z-1.95,.13,7.7,3.75]);wallLights.push([side*13.54,10.1,z,.025,1.25,.045]);}block(.12,.035,36,adSteel,side*13.56,8.30,-1);block(.08,.035,36,cyan,side*13.50,3.37,-1);}
 batched(new T.BoxGeometry(1,1,1),ribMat,wallRibs);batched(new T.BoxGeometry(1,1,1),wallSkin,wallInlays);batched(new T.BoxGeometry(1,1,1),glow,wallLights);
 rebuildArt();campaigns.forEach(e=>paintCampaign(e,0));
 let lastAd=-1,lastCampaign=-1,assetCount=-1;const campaignStart=performance.now()/1000;
 function updateMedia(){if(document.hidden)return;const t=performance.now()/1000-campaignStart;const count=adMats.filter(e=>e.img).length;if(count!==assetCount){assetCount=count;artworkDirty=true;}if(artworkDirty){rebuildArt();lastCampaign=-1;for(const e of campaigns)e.lastKey='';}if(!reduced&&t-lastAd>.125){lastAd=t;for(const e of adTextures)paintAd(e,t);}if(t-lastCampaign>(reduced?3:.125)){lastCampaign=t;for(const e of campaigns)paintCampaign(e,t);}}
 // Abstract international-team pennants; no external images or logos.
 const flagColors=['#315b9a','#b84a54','#dfb86b','#3b897e','#7774ae','#e1e7ef'];
 for(let i=0;i<10;i++){const x=-10.8+i*2.4,z=-17.45;block(.035,1.45,.035,metal,x,9.72,z);sign(.86,1.48,x,8.26,z,(ctx,w,h)=>{ctx.fillStyle=flagColors[i%6];ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(0,h*.70,w,h*.10);ctx.fillRect(0,h*.84,w,h*.035);label(ctx,String(i+1).padStart(2,'0'),w/2,h*.38,h*.22,'#f5f7ff');});}
 // Suspended pair of real score monitors, independently updated from gameplay.
 function monitor(x,y,z,w,h,draw){block(w+.13,h+.13,.18,black,x,y,z);block(.045,2.15,.045,metal,x-w*.33,y+h/2+1.05,z);block(.045,2.15,.045,metal,x+w*.33,y+h/2+1.05,z);return sign(w,h,x,y,z+.096,draw,0,1024);}
 function frameTotals(fr){let total=0;const out=[];for(let f=0;f<10;f++){const a=fr[f]||[],rest=fr.slice(f+1).flat();if(f===9){if(a.length>=2&&(a[0]!==10&&a[0]+a[1]<10||a.length===3))total+=a.reduce((n,v)=>n+v,0);else{out.push('');break;}}else if(a[0]===10){if(rest.length<2){out.push('');break;}total+=10+rest[0]+rest[1];}else if(a.length<2){out.push('');break;}else if(a[0]+a[1]===10){if(!rest.length){out.push('');break;}total+=10+rest[0];}else total+=a[0]+a[1];out.push(total);}return out;}
 const scoreMonitor=monitor(-1.53,4.35,4.55,2.90,1.62,(ctx,w,h,d)=>{
  ctx.fillStyle='#09172a';ctx.fillRect(0,0,w,h);ctx.fillStyle='#143d68';ctx.fillRect(0,0,w,h*.18);label(ctx,'OR-SPORT   |   LANE 01',w*.5,h*.09,h*.105);
  const fr=d.frames||[],totals=frameTotals(fr),left=w*.13,right=w*.91,cw=(right-left)/10;
  label(ctx,'PLAYER',w*.065,h*.245,h*.055);label(ctx,'TOTAL',w*.955,h*.245,h*.05);
  for(let n=0;n<10;n++){const x=left+n*cw,f=fr[n]||[];ctx.fillStyle=n===Number(String(d.frame||'1').split('/')[0])-1?'#187ba4':'#23415f';ctx.fillRect(x+1,h*.19,cw-2,h*.11);label(ctx,String(n+1),x+cw/2,h*.245,h*.06);
   ctx.strokeStyle='#718fa5';ctx.lineWidth=2;ctx.strokeRect(x+1,h*.31,cw-2,h*.42);ctx.beginPath();ctx.moveTo(x+cw/2,h*.31);ctx.lineTo(x+cw/2,h*.47);ctx.moveTo(x+1,h*.47);ctx.lineTo(x+cw-1,h*.47);ctx.stroke();
   const marks=f.map((v,k)=>k>0&&f[k-1]!==10&&f[k-1]+v===10&&(k===1||f[0]===10)?'/':v===10?'X':v===0?'–':String(v));
   marks.forEach((v,k)=>label(ctx,v,x+cw*(k+.5)/(n===9?3:2),h*.39,h*.083,v==='X'?'#ffda86':'#eaf9ff'));label(ctx,String(totals[n]??''),x+cw/2,h*.60,h*.11);}
  ctx.fillStyle='#126e79';ctx.fillRect(0,h*.78,w,h*.22);label(ctx,'YOU',w*.065,h*.53,h*.08);label(ctx,String(d.score??0),w*.955,h*.54,h*.10);label(ctx,d.event??'READY',w*.27,h*.89,h*.095);label(ctx,(d.speed||'0.0')+' km/h',w*.79,h*.89,h*.095);
 });
 const pinMonitor=monitor(1.53,4.35,4.55,2.90,1.62,(ctx,w,h,d)=>{
  ctx.fillStyle='#0a1e34';ctx.fillRect(0,0,w,h);label(ctx,'PIN DECK  /  LANE 01',w*.5,h*.11,h*.10);
  const pts=d.pins||Array(10).fill(true);let ix=0;for(let row=0;row<4;row++)for(let col=0;col<=row;col++){const x=w*.30+(col-row/2)*w*.095,y=h*.29+row*h*.13;ctx.beginPath();ctx.arc(x,y,h*.048,0,Math.PI*2);ctx.fillStyle=pts[ix]?'#e5f7ff':'#29425a';ctx.fill();ctx.strokeStyle='#7192ab';ctx.stroke();label(ctx,String(++ix),x,y,h*.053,pts[ix-1]?'#17324e':'#7891a3');}
  const x0=w*.68,x1=w*.92;ctx.fillStyle='#ac8159';ctx.fillRect(x0,h*.22,x1-x0,h*.60);ctx.strokeStyle='#274d69';ctx.lineWidth=5;ctx.strokeRect(x0,h*.22,x1-x0,h*.60);
  const path=d.trace||[];if(path.length){ctx.beginPath();path.forEach((p,n)=>{const x=x0+(p[0]+1.65)/3.3*(x1-x0),y=h*.82-clamp((6.82-p[1])/20,0,1)*h*.60;n?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.strokeStyle='#6cf3ff';ctx.lineWidth=5;ctx.stroke();}
  label(ctx,'BALL PATH',w*.80,h*.90,h*.07,'#91cde8');label(ctx,pts.filter(Boolean).length+' STANDING',w*.30,h*.90,h*.08);
 });
 for(const side of [-1,1])monitor(side*4.55,4.35,4.55,2.6,1.47,(ctx,w,h)=>{ctx.fillStyle='#102e50';ctx.fillRect(0,0,w,h);for(let k=0;k<7;k++){ctx.strokeStyle='rgba(65,169,235,.25)';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,h*(k/7));ctx.lineTo(w,h*(k/7)-h*.45);ctx.stroke();}label(ctx,'OR-SPORT',w*.5,h*.37,h*.17);label(ctx,'LANE 0'+(side<0?2:3),w*.5,h*.66,h*.13,'#8bd5ff');});
 let prev='',lastTick=0;return {laneMaterial:polished,setCentralLaneVisible(visible){centralLane.base.visible=centralLane.surf.visible=centralLane.shineMesh.visible=visible;},updateMedia,cheerCrowd,updateCrowd,update(frame,score,event,frames,pins,speed,trace){const key=frame+'|'+score+'|'+event+'|'+JSON.stringify(frames);const now=performance.now();if(key!==prev||now-lastTick>150){if(key!==prev){board({frame,score,event});deckScore({frame,score,event,frames});deckFrame({frame,score,event,frames});}prev=key;lastTick=now;scoreMonitor({frame,score,event,frames,speed});pinMonitor({pins,trace});}}};
}
function bowling(){
 initScene(false);
 const championship=buildBowlingChampionshipArena();
 const R=.24,PR=.15,DECK=-11.2,LANE=BOWL_RETURN.lane,STEP=1/120,PIN_MASS=1.55,PIT_ENTRY=BOWL_RETURN.entry,PIT_RAMP_END=BOWL_RETURN.rampEnd,PIT_EXIT=BOWL_RETURN.exit,PIT_FLOOR=BOWL_RETURN.floor;
 let BALL_MASS=6.35,inPit=false,pitAge=0,gutterSide=0;
 function pitFloorAt(z){return returnSurface(0,z);}
 function supportAt(p){return ballSupport(p.x,p.z,R,laneHeightAt);}
 // Independent standard normal impulse: equal and opposite momentum exchange, restitution models energy loss.
 function impactSpeed(closing,m1,m2,e){return Math.max(0,closing)*(1+e)/(1/m1+1/m2);}
 const wood=[0xc39a62,0xd1ad76,0xd8b781,0xc9a370,0xe0bd87].map(c=>mat(c,.39));
 const lacquer=mat(0xf2d9a6,.24),gutter=mat(0x29323d,.31,.35),trim=mat(0x71818b,.36,.55),back=mat(0x283746,.48);
 // True U-profile gutters: 0.68 wide for a 0.48 diameter ball; no flat floor under the trough.
 const gutterRailMat=new T.MeshBasicMaterial({color:0x5ac5f3,toneMapped:false});
 for(const side of [-1,1]){
  const a=side*BOWL_RETURN.lane,b=side*BOWL_RETURN.outer,channel=buildChannelSurface(T,Math.min(a,b),Math.max(a,b),9,PIT_ENTRY,gutterSurface,gutter,40,1);
  channel.name=side<0?'Left recessed gutter':'Right recessed gutter';stage.add(channel);
  const length=9-PIT_ENTRY,z=(9+PIT_ENTRY)/2;
  box(.10,.25,length,back,side*2.39,-.015,z);box(.045,.035,length,trim,side*2.38,.125,z);
  box(.016,.012,length,gutterRailMat,side*2.38,.15,z);
 }
 line(0,6.95,3.3,.075,.065,M.dark);
 for(let i=-3;i<=3;i++){const x=i*.37;line(x,1,.035,.34,.063,M.dark);sphere(.037,M.dark,x,.055,5.9).scale.y=.12;}
 // The arena owns the open pinsetter pit; no solid blocking facade at the back of lane 01.
 const drilledBall=makeBowlingBallModel(R);
 const ball=mesh(drilledBall.shell,new T.MeshPhysicalMaterial({color:0x3655a6,roughness:.19,metalness:.12,clearcoat:1,clearcoatRoughness:.12}),0,R+.055,8);drilledBall.attach(ball);
 const choices=[{kg:5.44,lb:12,color:0x42a49b,spin:1.12},{kg:6.35,lb:14,color:0x3655a6,spin:1},{kg:7.26,lb:16,color:0xa35472,spin:.86}];
 let selected=1;
 const returnStand=new T.Group();stage.add(returnStand);returnStand.position.set(2.77,0,9.1);
 const rackShell=new T.MeshPhysicalMaterial({color:0x8b2039,roughness:.23,clearcoat:1,clearcoatRoughness:.15,metalness:.19}),rackRubber=mat(0x121b26,.82);
 // Rounded moulded return hood with actual open tunnel and raised twin rails.
 const hood=new T.Shape();hood.moveTo(-.46,0);hood.lineTo(-.46,.85);hood.quadraticCurveTo(-.43,1.36,0,1.42);hood.quadraticCurveTo(.43,1.36,.46,.85);hood.lineTo(.46,0);hood.lineTo(.34,0);hood.lineTo(.34,.76);hood.quadraticCurveTo(.34,1.19,0,1.19);hood.quadraticCurveTo(-.34,1.19,-.34,.76);hood.lineTo(-.34,0);hood.closePath();
 const casing=mesh(new T.ExtrudeGeometry(hood,{depth:.65,bevelEnabled:true,bevelThickness:.045,bevelSize:.04,bevelSegments:3,curveSegments:16,steps:1}),rackShell,0,0,-1.53,returnStand);
 box(.82,.12,.83,M.dark,0,.09,-1.17,returnStand);box(.72,.07,2.05,rackRubber,0,.78,.14,returnStand);
 for(const sx of [-.30,.30]){rod(V(sx,.88,-.87),V(sx,.88,1.12),.055,M.metal,returnStand);rod(V(sx,.91,-.85),V(sx,.91,1.10),.035,rackRubber,returnStand);}
 box(.22,.68,.30,M.dark,0,.37,.75,returnStand);box(.49,.10,.55,M.metal,0,.05,.75,returnStand);
 box(.76,.14,.13,rackShell,0,.86,1.15,returnStand);for(const sx of [-.31,.31])sphere(.064,M.metal,sx,.93,1.09,returnStand);
 const rackBalls=choices.map((q,k)=>{const o=mesh(drilledBall.shell,mat(q.color,.24,.14),0,1.06,-.60+k*.60,returnStand);drilledBall.attach(o);return o;});
 const startZ=10.45,releaseZ=6.82;
 let courseMode='challenge',obstacleClock=0,obstacleHits=0;
 // R6 / TERRAIN: deform the actual lane mesh and use the same height field for ball physics.
 const terrainGeo=new T.PlaneGeometry(3.3,22.65,32,176),terrainPos=terrainGeo.attributes.position;
 const terrainMesh=new T.Mesh(terrainGeo,championship.laneMaterial);terrainMesh.rotation.x=-Math.PI/2;terrainMesh.position.set(0,.051,-2.325);terrainMesh.name='R6 physical 3D challenge lane';terrainMesh.receiveShadow=true;stage.add(terrainMesh);
 const terrainSideMat=mat(0x243f53,.46,.43),terrainCyan=new T.MeshBasicMaterial({color:0x57bbeb,toneMapped:false});
 const terrainEdge=[];for(const sx of [-1,1]){const edge=new T.Group();edge.name='R6 contoured lane edge';stage.add(edge);for(let j=0;j<44;j++){const z=8.74-j*.515,seg=box(.047,.035,.52,terrainCyan,sx*1.635,.084,z,edge);terrainEdge.push({seg,z,sx});}}
 let terrainVariant=0,terrainSeed=1,terrainName='FLAT',terrainPeak=0;
 const terrainNames=['WAVE','CAMBER','VALLEY','RIDGE','DUNES','COMPOUND'];
 function terrainEnvelope(z){const lead=clamp((4.4-z)/1.3,0,1),tail=clamp((z+10.0)/1.5,0,1);return lead*lead*(3-2*lead)*tail*tail*(3-2*tail);}
 function laneHeightAt(x,z){
  if(courseMode!=='challenge'||z>5.5||z<-10.8)return 0;
  const e=terrainEnvelope(z),u=clamp(x/1.65,-1,1),s=terrainSeed,v=terrainVariant;
  const h=v===0?.085*(1+Math.cos((z+s*.17)*1.75))*.5:
   v===1?.14*(u+1)*.5:
   v===2?.17*Math.pow(Math.abs(u),1.35):
   v===3?.14*Math.exp(-(u*u)*8):
   v===4?.10*(.5+.5*Math.sin(z*2.3+s*.3))+.055*Math.exp(-((z+2.5)*(z+2.5))/1.2):
   .064*(1+Math.sin(z*1.65+s*.31))*.5+.095*Math.pow(Math.abs(u),1.3);
  const crossFade=clamp((1.65-Math.abs(x))/.16,0,1);
  return Math.max(0,h)*e*crossFade*[0,0,.22,.32,.48,.60,.75,.88,1.0,1.15,1.32][Math.max(1,Math.min(10,frame))];
 }
 function updateTerrain(){
  const active=courseMode==='challenge';terrainMesh.visible=active;championship.setCentralLaneVisible(!active);
  for(const {seg} of terrainEdge)seg.visible=active;
  if(!active)return;
  terrainPeak=0;for(let i=0;i<terrainPos.count;i++){
   const x=terrainPos.getX(i),z=-2.325-terrainPos.getY(i),h=laneHeightAt(x,z);terrainPos.setZ(i,h);terrainPeak=Math.max(terrainPeak,h);
  }
  terrainPos.needsUpdate=true;terrainGeo.computeVertexNormals();terrainGeo.computeBoundingSphere();
  for(const item of terrainEdge)item.seg.position.y=.079+laneHeightAt(item.sx*1.60,item.z);
 }
 function terrainForces(x,z){if(courseMode!=='challenge')return [0,0];const e=.07;return [(laneHeightAt(x+e,z)-laneHeightAt(x-e,z))/(2*e),(laneHeightAt(x,z+e)-laneHeightAt(x,z-e))/(2*e)];}

 const obstacles=new T.Group();obstacles.name='Challenge lane / physical obstacles';stage.add(obstacles);
 const obstacleShell=new T.MeshPhysicalMaterial({color:0x183e70,roughness:.28,metalness:.38,clearcoat:.65,clearcoatRoughness:.22});
 const obstacleTrim=new T.MeshStandardMaterial({color:0x8ab5d4,roughness:.34,metalness:.55});
 const obstacleDark=mat(0x102337,.75),obstacleRubber=mat(0x202a32,.89),obstacleBolt=mat(0x9aa9b5,.34,.8),obstacleGold=mat(0xd6a35b,.5,.3);
 const obstacleList=[];
 const obstacleUnitBox=new T.BoxGeometry(1,1,1),obstacleBoltGeo=new T.CylinderGeometry(.013,.013,.008,8);
 // OR-SPORT obstacle LED adverts: original images, fixed 3-second hold per image.
 const barrierAdPaths=['./assets/bowling-ad-patrick.png','./assets/bowling-ad-contact.png'];
 const barrierAdLoaded=[false,false];
 const barrierAdTextures=barrierAdPaths.map((src,index)=>{
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1152;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  const img=new Image();img.onload=()=>{const scale=Math.min(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight),W=img.naturalWidth*scale,H=img.naturalHeight*scale;ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,(canvas.width-W)/2,(canvas.height-H)/2,W,H);tex.needsUpdate=true;barrierAdLoaded[index]=true;};
  img.onerror=()=>{console.warn('Bowling obstacle advertisement unavailable',src);};
  img.src=new URL(src,import.meta.url).href;return tex;
 });
 const barrierAdMaterial=new T.MeshBasicMaterial({map:barrierAdTextures[0],color:0xffffff,toneMapped:false});
 let barrierAdStart=null,barrierAdIndex=0;
 function updateBarrierAds(){if(!barrierAdLoaded.every(Boolean))return;const now=performance.now();if(barrierAdStart===null)barrierAdStart=now;const i=Math.floor((now-barrierAdStart)/3000)%barrierAdTextures.length;if(i!==barrierAdIndex){barrierAdIndex=i;barrierAdMaterial.map=barrierAdTextures[i];}}

 function makeBarrier(w,z,moving=false){
  const index=obstacleList.length+1,g=new T.Group();g.name='Challenge / mechanical gate 0'+index;g.position.set(0,.055,z);obstacles.add(g);
  const h=.56,d=.39;
  const shell=obstacleShell.clone();shell.color.setHex([0x20436c,0x37576a,0x4c586a][index-1]);
  const signal=new T.MeshBasicMaterial({color:moving?0x79dff5:0xffc76a,toneMapped:false});
  const rad=.11,shape=new T.Shape();
  shape.moveTo(-w/2+rad,0);shape.lineTo(w/2-rad,0);shape.quadraticCurveTo(w/2,0,w/2,rad);shape.lineTo(w/2,h-rad);shape.quadraticCurveTo(w/2,h,w/2-rad,h);shape.lineTo(-w/2+rad,h);shape.quadraticCurveTo(-w/2,h,-w/2,h-rad);shape.lineTo(-w/2,rad);shape.quadraticCurveTo(-w/2,0,-w/2+rad,0);
  mesh(new T.ExtrudeGeometry(shape,{depth:d-.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:3,curveSegments:12}),shell,0,0,-d/2+.02,g);
  function detail(W,H,D,m,x,y,Z,root=g){const o=mesh(obstacleUnitBox,m,x,y,Z,root);o.scale.set(W,H,D);o.castShadow=false;return o}
  // Recessed impact shoes and metal casing, inside the existing physical contact envelope.
  detail(w*.86,.075,d+.014,obstacleRubber,0,.092,0);detail(w*.84,.024,d+.018,obstacleTrim,0,.142,0);
  detail(w*.96,.019,d*.98,obstacleDark,0,.552,0);
  // Up-facing display stays inside the original obstacle envelope.
  const topW=Math.min(w*.94,(d*.95)*4/3),topH=topW*3/4;
  const topAd=new T.Mesh(new T.PlaneGeometry(topW,topH),barrierAdMaterial);topAd.name='LED advertisement / top';topAd.rotation.x=-Math.PI/2;topAd.position.set(0,.583,0);g.add(topAd);
  for(const side of [-1,1]){
   const front=side*(d/2+.003);
   const screenW=Math.min(w*.94,.64),screenH=screenW*3/4;
   detail(w*.98,.50,.014,obstacleDark,0,.30,front);
   const face=new T.Mesh(new T.PlaneGeometry(screenW,screenH),barrierAdMaterial);face.name='LED advertisement / '+(side===1?'front':'back');face.position.set(0,.30,side*(d/2+.028));face.rotation.y=side===-1?Math.PI:0;g.add(face);
   // Small status LEDs below the display preserve the original hit/motion feedback.
   for(let i=0;i<5;i++)detail(w*.09,.013,.008,signal,(i-2)*w*.13,.042,side*(d/2+.021));
   for(const sx of [-1,1])for(const yy of [.025,.565]){const bolt=mesh(obstacleBoltGeo,obstacleBolt,sx*w*.393,yy,side*(d/2+.011),g);bolt.rotation.x=Math.PI/2;bolt.castShadow=false;}
   detail(.032,.26,d*.72,obstacleTrim,side*(w/2-.025),.30,0);
   for(let i=0;i<4;i++)detail(.009,.018,.15,obstacleDark,side*(w/2-.006),.25+i*.042,0);
   detail(.038,.024,d*.60,obstacleGold,side*w*.29,.566,0);
  }
  // Low-profile twin guide rails, scale ticks and sliding carriage. No raised track collision.
  const track=new T.Group();track.name='Linear drive bed';track.position.set(0,.060,z);obstacles.add(track);track.visible=false;
  detail(3.08,.012,.30,obstacleDark,0,.003,0,track);
  for(const dz of [-.102,.102])detail(3.02,.010,.033,obstacleTrim,0,.013,dz,track);
  for(let i=-7;i<=7;i++)detail(.012,.005,i%2===0?.115:.065,obstacleGold,i*.20,.017,0,track);
  for(const side of [-1,1]){detail(.11,.020,.27,obstacleTrim,side*1.48,.012,0,track);detail(.075,.008,.16,signal,side*1.48,.027,0,track)}
  const carriage=new T.Group();carriage.position.y=.025;g.add(carriage);carriage.visible=false;
  for(const dz of [-.098,.098])detail(w*.72,.030,.070,obstacleTrim,0,0,dz,carriage);
  const item={g,w,d,z,moving,base:0,amp:0,rate:0,offset:0,velocity:0,lastX:0,track,carriage,signal,flash:0,lastSignal:-1};obstacleList.push(item);return item;
 }
 
 const effectGlow=new T.MeshBasicMaterial({color:0x61dcff,toneMapped:false}),effectAmber=new T.MeshBasicMaterial({color:0xffb866,toneMapped:false});
 const effectMetal=mat(0x576e86,.36,.65),effectBlack=mat(0x15283b,.65);
 const effectGlass=new T.MeshPhysicalMaterial({color:0xa8e6fa,roughness:.08,metalness:.25,clearcoat:1,transparent:true,opacity:.48,depthWrite:false});
 function machineBox(g,w,h,d,m,x,y,z){const o=new T.Mesh(obstacleUnitBox,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o;}
 function machineCyl(g,rad,h,m,x,y,z){const o=new T.Mesh(new T.CylinderGeometry(rad,rad,h,14),m);o.position.set(x,y,z);g.add(o);return o;}
 function machine(type,z){
  const g=new T.Group();g.name='R6 / '+type;g.position.set(0,.055,z);obstacles.add(g);
  const q={g,type,z,w:.7,d:.4,base:0,amp:0,rate:0,offset:0,velocity:0,lastX:0,flash:0,lastSignal:-1,signal:new T.MeshBasicMaterial({color:0x69dfff}),angular:0};
  const p=(w,h,d,m,x,y,Z,root=g)=>machineBox(root,w,h,d,m,x,y,Z);
  if(type==='glass'){
   q.w=.84;q.d=.17;
   for(const side of [-1,1]){p(.095,.73,.29,effectMetal,side*.44,.38,0);p(.12,.07,.30,effectAmber,side*.44,.74,0);}
   p(.85,.59,.06,effectGlass,0,.4,0);p(.84,.035,.08,effectGlow,0,.69,0);
   for(let i=0;i<5;i++)p(.025,.25,.022,effectGlow,(i-2)*.15,.37,-.05);
  }else if(type==='rotor'){
   q.rotor=new T.Group();q.rotor.position.y=.33;g.add(q.rotor);
   p(1.45,.18,.18,effectMetal,0,0,0,q.rotor);p(.18,.18,1.45,effectMetal,0,0,0,q.rotor);
   p(1.42,.025,.19,effectGlow,0,.104,0,q.rotor);p(.19,.025,1.42,effectGlow,0,.104,0,q.rotor);
   machineCyl(g,.20,.65,effectBlack,0,.34,0);machineCyl(g,.15,.08,effectAmber,0,.72,0);
  }else if(type==='columns'){
   q.positions=[-1.18,0,1.18];
   for(const x of q.positions){machineCyl(g,.22,.67,effectMetal,x,.36,0);machineCyl(g,.25,.05,effectBlack,x,.055,0);machineCyl(g,.16,.035,effectAmber,x,.71,0);p(.33,.032,.07,effectGlow,x,.4,-.19);}
   for(const side of [-1,1])p(.045,.025,.58,effectGlow,side*1.41,.08,0);
  }else if(type==='pendulum'){
   q.swing=new T.Group();q.swing.position.y=1.94;g.add(q.swing);
   p(3.2,.17,.25,effectMetal,0,2.02,0);p(3.15,.034,.25,effectGlow,0,2.13,0);
   for(const side of [-1,1])p(.11,1.9,.11,effectMetal,side*1.53,.97,0);
   machineCyl(q.swing,.065,1.44,effectMetal,0,-.74,0);
   const weight=new T.Mesh(new T.SphereGeometry(.33,20,12),effectBlack);weight.position.y=-1.57;q.swing.add(weight);
   const halo=new T.Mesh(new T.TorusGeometry(.33,.024,8,28),effectAmber);halo.position.set(0,-1.57,.04);q.swing.add(halo);
  }else if(type==='doors'){
   p(3.3,.16,.36,effectMetal,0,1.02,0);p(3.24,.04,.35,effectGlow,0,1.13,0);
   for(const side of [-1,1])p(.16,.92,.33,effectMetal,side*1.56,.48,0);
   q.left=new T.Group();q.right=new T.Group();g.add(q.left,q.right);
   for(const door of [q.left,q.right]){p(.52,.7,.25,effectMetal,0,.39,0,door);p(.42,.57,.03,effectGlass,0,.40,.139,door);p(.41,.035,.04,effectAmber,0,.14,.155,door);p(.41,.031,.04,effectGlow,0,.68,.15,door);}
  }
  obstacleList.push(q);return q;
 }
 const gateA=makeBarrier(.76,.35),gateB=makeBarrier(.68,-5.0,true),gateC=makeBarrier(.52,-8.2);
 for(const q of [gateA,gateB,gateC])q.type='led';
 const glass=machine('glass',2.25),rotor=machine('rotor',-1.5),columns=machine('columns',-3.25),pendulum=machine('pendulum',-6.65),doors=machine('doors',-9.90);
 let obstacleCount=4;const challengeRunSeed=(Math.random()*0xFFFFFFFF)>>>0;
 const obstacleTag=document.createElement('div');obstacleTag.setAttribute('aria-live','polite');Object.assign(obstacleTag.style,{position:'absolute',zIndex:3,right:'max(12px,env(safe-area-inset-right))',top:'max(132px,calc(env(safe-area-inset-top) + 103px))',background:'#0b2337d9',color:'#ddf7ff',border:'1px solid #76dff377',borderRadius:'9px',padding:'5px 9px',font:'800 10px system-ui',letterSpacing:'.04em',pointerEvents:'none',display:'none'});$('game').append(obstacleTag);
 function paintObstacleSignal(q){const live=q.amp||['rotor','pendulum','doors'].includes(q.type),color=q.flash>0?0xff5757:live?0x79dff5:0xffc76a;if(color!==q.lastSignal){q.signal.color.setHex(color);q.lastSignal=color;}}
 function setupCourse(){
  const active=courseMode==='challenge';obstacles.visible=active;obstacleClock=0;
  terrainVariant=[0,0,0,0,1,3,2,0,4,5,5][Math.max(1,Math.min(10,frame))];terrainSeed=frame*91+17+(challengeRunSeed%901);terrainName=terrainNames[terrainVariant];
  let seed=(Math.imul(frame+11,2654435761)^challengeRunSeed)>>>0;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const level=Math.max(1,Math.min(10,frame));
  // Levels 6–10: remove only the marked glass panels, column bank and level-9 rear doors / second LED barrier.
   const layouts=[[],[gateA],[gateA,glass],[gateA,glass,gateB],[gateA,glass,gateB,gateC],[gateA,gateB,rotor],[gateA,gateB,rotor],[gateA,gateB,rotor,pendulum],[gateA,rotor,pendulum],[gateA,gateB,gateC,rotor,pendulum,doors]];
  const chosen=new Set(layouts[level-1]),side=(frame+(challengeRunSeed&1))%2===0?-1:1;
  obstacleCount=chosen.size;
  for(const q of obstacleList){
   q.g.visible=active&&chosen.has(q);q.flash=0;q.velocity=0;q.offset=rand()*Math.PI*2;q.rate=.48+frame*.135+rand()*.16;q.amp=0;q.base=0;q.angular=0;
   if(q.type==='led'){q.base=q===gateB?side*.42:(q===gateA?side*.98:-side*1.04);q.amp=q===gateB?.35+Math.min(.56,frame*.056):0;}
   else if(q.type==='glass')q.base=-side*1.02;
   else if(q.type==='columns'){q.base=side*.10;q.amp=frame>=5?.09:0;}
   q.g.position.x=q.base+(q.amp?Math.sin(q.offset)*q.amp:0);q.lastX=q.g.position.x;q.g.position.y=.055+laneHeightAt(q.g.position.x,q.z);
   if(q.track){q.track.visible=q.g.visible&&q.amp>0;q.track.position.y=.060+laneHeightAt(0,q.z);}
   if(q.carriage)q.carriage.visible=q.g.visible&&q.amp>0;
   if(q.rotor)q.rotor.rotation.y=q.offset;
   if(q.swing)q.swing.rotation.z=0;
   if(q.left){q.left.position.x=-.88;q.right.position.x=.88;}
   paintObstacleSignal(q);
  }
  updateTerrain();pathKey='';obstacleTag.style.display=active?'block':'none';obstacleTag.textContent='LEVEL '+frame+'/10 · '+(frame===1?'FLAT':terrainName)+' · '+obstacleCount+' OBSTACLES';
 }
 function updateObstacles(dt){
  if(courseMode!=='challenge')return;obstacleClock+=dt;
  for(const q of obstacleList){if(!q.g.visible)continue;
   const x=q.amp?q.base+Math.sin(obstacleClock*q.rate+q.offset)*q.amp:q.base;q.velocity=(x-q.lastX)/Math.max(dt,.0001);
   q.g.position.x=x;q.lastX=x;q.g.position.y=.055+laneHeightAt(x,q.z);
   const t=obstacleClock*q.rate+q.offset;
   if(q.rotor){q.rotor.rotation.y=t*.82;q.angular=q.rate*.82;}
   if(q.swing)q.swing.rotation.z=Math.sin(t)*(.25+frame*.027);
   if(q.left){const gap=1.02-frame*.025+.24*(.5+.5*Math.sin(t));q.left.position.x=-gap;q.right.position.x=gap;}
   q.flash=Math.max(0,q.flash-dt);paintObstacleSignal(q);
  }
 }
 function collideRect(p,q,cx,cz,hx,hz,angle=0,svx=q.velocity,svz=0){
  const dx=p.x-cx,dz=p.z-cz,co=Math.cos(angle),si=Math.sin(angle),lx=dx*co-dz*si,lz=dx*si+dz*co;
  let nx=lx-clamp(lx,-hx,hx),nz=lz-clamp(lz,-hz,hz),d=Math.hypot(nx,nz),penetration;
  if(d>=R)return false;
  if(d<1e-7){const ex=hx-Math.abs(lx),ez=hz-Math.abs(lz);if(ex<ez){nx=Math.sign(lx)||1;nz=0;penetration=R+ex;}else{nx=0;nz=Math.sign(lz)||1;penetration=R+ez;}}
  else{nx/=d;nz/=d;penetration=R-d;}
  const wx=nx*co+nz*si,wz=-nx*si+nz*co;p.x+=wx*(penetration+.002);p.z+=wz*(penetration+.002);
  const closing=(vx-svx)*wx+(vz-svz)*wz;
  if(closing>=0)return false;vx-=1.28*closing*wx;vz-=1.28*closing*wz;vx*=.85;vz*=.85;return true;
 }
 function collideSphere(p,q,x,y,z,r){
  const dx=p.x-x,dy=p.y-y,dz=p.z-z,d=Math.hypot(dx,dy,dz),push=R+r-d;if(push<=0)return false;
  const nx=d>.001?dx/d:1,nz=d>.001?dz/d:0;p.x+=nx*(push+.002);p.z+=nz*(push+.002);
  const closing=(vx-q.velocity)*nx+vz*nz;
  if(closing>=0)return false;vx-=1.30*closing*nx;vz-=1.30*closing*nz;vx*=.87;vz*=.87;return true;
 }
 function collideObstacle(p,q){
  if(!q.g.visible||Math.abs(p.z-q.z)>1.03)return;
  if(q.type!=='pendulum'&&p.y-R>q.g.position.y+({led:.59,glass:.76,rotor:.48,columns:.77,doors:.86}[q.type]??.7))return;
  const x=q.g.position.x,z=q.z,y=q.g.position.y;let hit=false;
  if(q.type==='led')hit=collideRect(p,q,x,z,q.w/2+.02,q.d/2+.02);
  else if(q.type==='glass')hit=collideRect(p,q,x,z,.44,.12,.22);
  else if(q.type==='columns')for(const xx of q.positions)hit=collideSphere(p,q,x+xx,y+.35,z,.23)||hit;
  else if(q.type==='rotor'){const theta=q.rotor.rotation.y,svx=-q.angular*(p.z-z),svz=q.angular*(p.x-x);
   hit=collideRect(p,q,x,z,.72,.12,theta,svx,svz)||hit;
   hit=collideRect(p,q,x,z,.12,.72,theta,svx,svz)||hit;
   hit=collideSphere(p,q,x,y+.34,z,.18)||hit;
  }else if(q.type==='pendulum'){const th=q.swing.rotation.z;hit=collideSphere(p,q,x+Math.sin(th)*1.57,y+1.94-Math.cos(th)*1.57,z,.34);}
  else if(q.type==='doors'){hit=collideRect(p,q,x+q.left.position.x,z,.27,.14)||hit;hit=collideRect(p,q,x+q.right.position.x,z,.27,.14)||hit;}
  if(hit&&q.flash<=0){q.flash=.32;obstacleHits++;feedback='R6 · '+q.type.toUpperCase()+' / '+obstacleHits;sound(210,.065);paintObstacleSignal(q);}
 }
 const stripe=mesh(new T.TorusGeometry(R-.003,.003,8,72),mat(0x8cb1ff,.3),0,0,0,ball);stripe.rotation.x=Math.PI/2;
 const pins=[],pinGeo=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.095,0),new T.Vector2(.139,.12),new T.Vector2(.15,.21),new T.Vector2(.105,.36),new T.Vector2(.06,.50),new T.Vector2(.085,.60),new T.Vector2(.064,.68),new T.Vector2(0,.72)],24);
 for(let row=0;row<4;row++)for(let k=0;k<=row;k++){
  const p=new T.Group();stage.add(p);const x=(k-row/2)*.46,z=DECK-row*.40;
  mesh(pinGeo,M.white,0,0,0,p);
  for(const y of [.48,.55])mesh(new T.CylinderGeometry(.073,.078,.032,20),M.red,0,y,0,p);
  pins.push({p,x,z,vx:0,vz:0,fallen:false,removed:false,tilt:0,axis:V(1,0,0)});
 }
 const guide=new T.Group();stage.add(guide);
 const aimBlue=new T.MeshBasicMaterial({color:0x123f88,toneMapped:false,transparent:true,opacity:1,depthWrite:false});
 const guideOutline=new T.MeshBasicMaterial({color:0xc5e9ff,toneMapped:false,transparent:true,opacity:.96,depthWrite:false});
 for(let i=0;i<25;i++){const dot=new T.Group();const edge=new T.Mesh(new T.BoxGeometry(.20,.009,.49),guideOutline),core=new T.Mesh(new T.BoxGeometry(.135,.012,.41),aimBlue);core.position.y=.009;edge.renderOrder=4;core.renderOrder=5;dot.add(edge,core);guide.add(dot);}
 const arrows=new T.Group();stage.add(arrows);
 function floorArrow(side){const sh=new T.Shape();sh.moveTo(0,-.115);sh.lineTo(.60,-.115);sh.lineTo(.60,-.25);sh.lineTo(1.0,0);sh.lineTo(.60,.25);sh.lineTo(.60,.115);sh.lineTo(0,.115);sh.closePath();const g=new T.Group();g.position.x=side*.42;g.rotation.x=-Math.PI/2;g.scale.x=side;const edge=new T.Mesh(new T.ShapeGeometry(sh),guideOutline);edge.scale.set(1.08,1.16,1);edge.renderOrder=4;const core=new T.Mesh(new T.ShapeGeometry(sh),aimBlue);core.position.z=.012;core.renderOrder=5;g.add(edge,core);arrows.add(g);}
 floorArrow(-1);floorArrow(1);arrows.position.y=.065;
 const avatar=new T.Group();stage.add(avatar);
 let dancePlayer=null,characterPicking=true,characterName='',danceGhostMaterials=[],danceGhost=-1;const danceGrip=V();
 let bodyHalfWidth=.29,bodyHalfDepth=.22;const gripLocal=V();
 const stanceX=()=>station*1.24-Math.max(.48,bodyHalfWidth+R+.07);
 const pickupX=()=>2.77-Math.max(.87,bodyHalfWidth+R+.34);
 const pickupZ=()=>pickupOrigin.z+.12;
 function heldCenter(hand,carry=false){gripLocal.copy(hand);avatar.worldToLocal(gripLocal);gripLocal.x=Math.max(gripLocal.x+.07,bodyHalfWidth+R+.035);gripLocal.y=Math.max(R+.063,gripLocal.y-(carry?.10:.17));return avatar.localToWorld(gripLocal);}
 const jersey=mat(0x79a8cb,.65),skin=mat(0xe4b58d),pants=mat(0x354553),shoe=mat(0xecebea,.75);
 const upper=new T.Group();avatar.add(upper);upper.position.y=.87;
 const torso=mesh(new T.CapsuleGeometry(.235,.42,5,16),jersey,0,.30,0,upper);
 const shoulders=box(.49,.14,.25,jersey,0,.51,0,upper);shoulders.geometry.translate(0,0,0);
 sphere(.19,skin,0,.89,0,upper);const hair=sphere(.196,mat(0x392c25),0,.96,.025,upper);hair.scale.set(1,.66,1.03);
 const backTag=box(.23,.13,.013,M.white,0,.32,.225,upper);
 const legs=[-1,1].map(side=>{const hip=new T.Group();hip.position.set(side*.13,.86,0);avatar.add(hip);
 const thigh=mesh(new T.CapsuleGeometry(.093,.25,4,12),pants,0,-.205,0,hip);
 const knee=new T.Group();knee.position.y=-.41;hip.add(knee);
 mesh(new T.CapsuleGeometry(.073,.23,4,12),pants,0,-.19,0,knee);box(.19,.12,.31,shoe,0,-.385,-.065,knee);return {hip,knee,side};});
 const right=new T.Group(),left=new T.Group();right.position.set(.25,.51,0);left.position.set(-.25,.51,0);upper.add(right,left);
 function armRig(g){mesh(new T.CapsuleGeometry(.073,.19,4,12),skin,0,-.16,0,g);const elbow=new T.Group();elbow.position.y=-.33;g.add(elbow);mesh(new T.CapsuleGeometry(.059,.18,4,12),skin,0,-.15,0,elbow);const hand=sphere(.076,skin,0,-.32,0,elbow);return {g,elbow,hand};}
 const ra=armRig(right),la=armRig(left);
 let shufflePhase=0,shuffleBlend=0,shuffleDir=1;
 function shuffle(dt){const dx=stanceX()-avatar.position.x,step=Math.sign(dx)*Math.min(Math.abs(dx),dt*1.65);avatar.position.x+=step;avatar.position.z=startZ;const moving=Math.abs(step)>.0002;if(moving){shuffleDir=Math.sign(step);shufflePhase+=Math.abs(step)*Math.PI*2/.24;}shuffleBlend=lerp(shuffleBlend,moving?1:0,Math.min(1,dt*18));return shuffleBlend;}
 function pose(swing=0,walk=0,crouch=0,carry=false,lean=0,reach=0,lateral=0){
  if(dancePlayer){dancePlayer.update({motionX:lateral*shuffleDir,motionZ:0,act:0,jump:0,bowling:{swing,walk,crouch,carry,lean,reach,lateral,lateralDir:shuffleDir,moving:Math.abs(walk)>.001||lateral>.02}},elapsed);avatar.updateMatrixWorld(true);dancePlayer.grip(danceGrip,-1);return danceGrip;}
  upper.rotation.x=lean;upper.position.y=.87-crouch*.24;
  ra.g.rotation.set(-swing,0,-.11);ra.elbow.rotation.x=carry?1.28:.12+Math.max(0,-swing)*.12;
  if(carry){ra.g.rotation.x=.32;ra.g.rotation.z=-.28;}
  la.g.rotation.set(carry?.58:-swing*.43,0,carry?.40:.25+Math.abs(swing)*.20);la.elbow.rotation.x=carry?1.05:.28;
  for(const q of legs){const p=Math.sin(walk+q.side*Math.PI*.5),lift=Math.max(0,p);q.hip.rotation.x=lateral>0?lift*.12*lateral: p*.39+crouch*.58;q.hip.rotation.z=lateral*shuffleDir*(.06+.13*p);q.knee.rotation.x=lateral>0?-lift*.24*lateral:-Math.abs(p)*.38-crouch*.92;}
  avatar.updateMatrixWorld(true);return ra.hand.getWorldPosition(V());
 }
 function carryBall(){const p=pose(0,0,0,true);ball.position.copy(heldCenter(p,true));}
 let rolls=[],frames=Array.from({length:10},()=>[]),frame=1,inFrame=[],shotRecorded=false,phase='ready',gesture=null,station=0,angle=0,vx=0,vz=0,hook=0,age=0,acc=0,guttered=false,knocked=0,follow=0,releaseHeight=0,vertical=0,feedback='',audio=null;
 function frameDone(f,n){return n<10?(f[0]===10||f.length===2):(f.length===3||(f.length===2&&f[0]!==10&&f[0]+f[1]<10))}
 function needsRack(f,n){return n===10&&((f.length===1&&f[0]===10)||(f.length===2&&((f[0]!==10&&f[0]+f[1]===10)||(f[0]===10&&f[1]===10))))}
 function nextTurn(index,count,frame){return index+1<count?{index:index+1,frame,done:false}:frame<10?{index:0,frame:frame+1,done:false}:{index,frame,done:true}}
 const matchModes=[['solo','單人','個人十局'],['duel','1v1','玩家對 AI'],['team','2v2','雙人隊伍'],['olympic','奧運錦標賽','四人獎牌戰']];
 let matchMode='solo',competitors=[],activeBowler=0;
 const isCPU=()=>!!competitors[activeBowler]?.cpu;
 const matchLabel=()=>matchModes.find(x=>x[0]===matchMode)?.[1]||'單人';
 const rollingAudio=createBowlingRollAudio();
 let shotTrace=[],shotSpeed='0.0',traceTime=0;
 let replayFrames=[],replayTime=0,replayNext=0,impactTime=-1,replayAge=0,replayPlayed=false,replayFinal=null,replayPart=-1;const REPLAY_DUR=[2.65,2.70,2.15];
 let flowAge=0,charge=0,chosenShot=null,pickupOrigin=V(),pickupStart=V(),lockedShot=null,pullHeading=0,pullSpin=0,spinMode=0; // auto, straight, left, right
 // Screen drag is a stretched spring: release points opposite the drag vector.
 // Compress lateral steering into a bowling-friendly +/- 18 degree correction.
 function elasticPull(dx,dy,range){const y=Math.max(0,dy),limit=Math.max(1,range),length=Math.hypot(dx,y),scale=length>limit?limit/length:1,x=dx*scale,back=y*scale;const strength=Math.hypot(x,back)/limit,heading=back>0?clamp(-Math.atan2(x,back)*.18,-Math.PI/12,Math.PI/12):0,spin=back>0?clamp(x/limit*2.3,-1,1):0;return {x,y:back,strength,heading,spin,valid:back>=limit*.035};}
 const previewHeading=()=>lockedShot?lockedShot.angle*Math.PI/36+pullHeading:angle*Math.PI/36;
 const spinModes=['自動旋球','直球','左旋','右旋'];
 function spinFor(mode,drag){return mode===1?0:mode===2?-1:mode===3?1:clamp(drag,-1,1);}
 const previewSpin=()=>spinFor(lockedShot?.mode??spinMode,pullSpin);
 const spinLabel=v=>Math.abs(v)<.04?'直球':(v<0?'左旋 ':'右旋 ')+Math.round(Math.abs(v)*100)+'%';
 // Oil-to-dry transition: rotate the velocity vector without adding kinetic energy.
 function hookTurn(spin,dist,v,dt){const u=clamp((dist-5.5)/10.5,0,1),dry=u*u*(3-2*u);return spin*(.0006+.039*dry)*v*dt;}
 function laneMotion(vx,vz,dist,spin,dt,x=0,z=0){const v=Math.hypot(vx,vz),a=hookTurn(spin,dist,v,dt),c=Math.cos(a),s=Math.sin(a),decel=.34+.15*clamp((dist-10)/8,0,1)+.035*v,drag=v>.0001?Math.max(0,1-decel*dt/v):0;let u=(vx*c-vz*s)*drag,w=(vx*s+vz*c)*drag;if(courseMode==='challenge'){const [gx,gz]=terrainForces(x,z);u-=gx*9.81*dt*.82;w-=gz*9.81*dt*.82;}return [u,w];}
 let pathKey='',pathPreview=[];
 function predictedPath(){const power=phase==='pull'?Math.max(.04,charge):.72,heading=previewHeading(),spin=previewSpin()*choices[selected].spin,key=[station.toFixed(3),heading.toFixed(4),spin.toFixed(3),power.toFixed(3),selected].join('|');if(key===pathKey)return pathPreview;pathKey=key;pathPreview=[];let x=station*1.24,z=releaseZ,v=shotVelocity(power,BALL_MASS),u=Math.sin(heading)*v,w=-Math.cos(heading)*v,dot=.45,elapsed=0;for(let i=0;i<2500&&dot<=16.6&&w<-.12;i++){const oldX=x,oldZ=z;[u,w]=laneMotion(u,w,Math.max(0,releaseZ-z),spin,1/120,x,z);x+=u/120;z+=w/120;elapsed+=1/120;if(Math.abs(x)>LANE-R*.55||elapsed>20)break;while(releaseZ-z>=dot){const k=clamp((releaseZ-dot-oldZ)/(z-oldZ),0,1);pathPreview.push({x:oldX+(x-oldX)*k,z:releaseZ-dot,heading:Math.atan2(u,-w)});dot+=.66;}}return pathPreview;}
 const degrees=rad=>(rad*180/Math.PI).toFixed(1);
 const MAX_ENERGY=365; // Joules: slingshot spring energy scales with squared pull distance.
 function shotVelocity(p,m){return Math.sqrt(2*MAX_ENERGY/m)*clamp(p,0,1);}
 const canvas=renderer.domElement;canvas.style.touchAction='none';
 const ui=$('controls'),action=$('action'),aimEl=$('aim'),powerEl=$('power'),spinEl=$('spin');
 let setupStep='position',setupDrag=null,zoomed=false,hasBall=false,pickupTaken=false,musicPanelOpen=false;
 function canBowlInput(kind,p,held,step){if(kind==='pickup')return p==='select'&&!held;if(kind==='adjust')return p==='ready'&&held;if(kind==='confirm')return p==='ready'&&held&&step==='angle';if(kind==='pull')return p==='armed'&&held;if(kind==='release')return p==='pull'&&held;if(kind==='launch')return p==='approach'&&held;return false;}
 const allowed=kind=>!characterPicking&&!finished&&!musicPanelOpen&&(!isCPU()||kind==='launch')&&canBowlInput(kind,phase,hasBall,setupStep);
 controls('左右站位',false,true,false,'取球','先取球，再調整站位與角度。');
 $('scoreLabel').textContent='TOTAL';$('roundLabel').textContent='FRAME';$('gameKicker').textContent='OR-SPORT / SLINGSHOT FINALS';
 Object.assign(ui.style,{width:'min(520px,94vw)',left:'50%',right:'auto',transform:'translateX(-50%)',gridTemplateColumns:'1fr 1fr',padding:'9px 12px',gap:'6px 12px',background:'#142638dd'});
 const angleControl=document.createElement('div');angleControl.className='control';angleControl.innerHTML='<label for="bowlAngle">出手角度<output id="bowlAngleValue">0.0°</output></label><input id="bowlAngle" type="range" min="-100" max="100" value="0" aria-label="出手角度">';
 ui.insertBefore(angleControl,$('powerControl'));const angleEl=$('bowlAngle');
 const selector=document.createElement('div');Object.assign(selector.style,{gridColumn:'1/-1',display:'flex',gap:'6px'});ui.insertBefore(selector,action);
 const pickBtns=choices.map((q,k)=>{const btn=document.createElement('button');btn.type='button';btn.textContent=q.lb+' lb';btn.setAttribute('aria-label','選擇 '+q.lb+' 磅保齡球');Object.assign(btn.style,{flex:'1',padding:'6px',borderRadius:'8px',border:'1px solid #ffffff40',color:'#fff',background:'#ffffff12',fontSize:'12px'});selector.append(btn);btn.onclick=()=>{if(phase!=='select')return;selected=k;applyBall();};return btn;});
 const meter=document.createElement('div');meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','投球蓄力');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','100');Object.assign(meter.style,{gridColumn:'1/-1',height:'8px',borderRadius:'6px',overflow:'hidden',background:'#ffffff25',position:'relative'});const fill=document.createElement('div');Object.assign(fill.style,{height:'100%',width:'0%',background:'linear-gradient(90deg,#73c4e9,#91e4ab,#ffd67f,#f39585)',borderRadius:'6px'});meter.append(fill);ui.insertBefore(meter,action);
 const meterText=document.createElement('div');Object.assign(meterText.style,{gridColumn:'1/-1',fontSize:'11px',color:'#dcecff',textAlign:'center',fontVariantNumeric:'tabular-nums'});ui.insertBefore(meterText,meter);
 const aimControl=aimEl.closest('.control');const spinControl=$('spinControl');
 const pullOverlay=document.createElement('div');Object.assign(pullOverlay.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'4',display:'none'});$('game').append(pullOverlay);
 const tether=document.createElement('div');Object.assign(tether.style,{position:'absolute',height:'4px',borderRadius:'4px',background:'linear-gradient(90deg,#123f88,#9be7ff)',boxShadow:'0 0 8px #66e3ff',transformOrigin:'0 50%'});pullOverlay.append(tether);
 const anchor=document.createElement('div'),handle=document.createElement('div');for(const el of [anchor,handle]){Object.assign(el.style,{position:'absolute',width:'27px',height:'27px',border:'2px solid #dcfaff',borderRadius:'50%',transform:'translate(-50%,-50%)',boxShadow:'0 0 13px #6dd9ed99'});pullOverlay.append(el);}handle.style.background='#62b8d866';
 const pullHint=document.createElement('div');Object.assign(pullHint.style,{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',color:'#fff',background:'#142638bd',border:'1px solid #a7dfed66',borderRadius:'18px',padding:'10px 15px',fontSize:'13px',textAlign:'center',pointerEvents:'none',display:'none'});pullHint.textContent='↓ 向後拉，再放開';$('game').append(pullHint);
 function setMeter(v){const p=clamp(v,0,1),n=Math.round(p*100),speed=shotVelocity(p,lockedShot?.mass??BALL_MASS);fill.style.width=n+'%';meter.setAttribute('aria-valuenow',String(n));meterText.textContent='力量 '+n+'%  ·  '+(speed*3.6).toFixed(1)+' km/h  ·  '+Math.round(MAX_ENERGY*p*p)+' J';}
 function applyBall(){const q=choices[selected];BALL_MASS=q.kg;ball.material.color.setHex(q.color);stripe.material.color.setHex(q.color).lerp(new T.Color(0xffffff),.54);pickBtns.forEach((p,k)=>{p.style.background=k===selected?'#426888':'#ffffff12';p.style.borderColor=k===selected?'#e3eec9':'#ffffff40';p.setAttribute('aria-pressed',String(k===selected));});}
 aimEl.oninput=()=>{if(allowed('adjust')){if(setupStep==='position')station=Number(aimEl.value)/100;else{angle=clamp(angle+(Number(aimEl.value)/100-station),-1,1);aimEl.value=Math.round(station*100);}}$('aimValue').textContent=Math.round(station*15)+' 板';};
 angleEl.oninput=()=>{if(allowed('adjust')&&setupStep==='angle')angle=Number(angleEl.value)/100;$('bowlAngleValue').textContent=(angle*5).toFixed(1)+'°';};
 powerEl.oninput=()=>{$('powerValue').textContent=powerEl.value+'%';};
 spinEl.oninput=()=>{$('spinValue').textContent=(Number(spinEl.value)>0?'+':'')+spinEl.value;};
 applyBall();aimEl.oninput();angleEl.oninput();powerEl.oninput();spinEl.oninput();
 // Remove the legacy panel from visual layout, including on mobile Safari.
 ui.style.setProperty('display','none','important');
 const gameRoot=$('game');gameRoot.classList.add('bowling-direct-v7');document.documentElement.classList.add('bowling-touch-lock');
 // Keep web gestures out of gameplay, but preserve the scrollable character chooser.
 const isPickerScroll=e=>characterPicking&&!!e.target?.closest?.('.bowl-roster-scroll');
 const prevent=e=>{if(e.cancelable)e.preventDefault();};
 for(const type of ['gesturestart','gesturechange','gestureend','contextmenu','dragstart','selectstart','dblclick'])gameRoot.addEventListener(type,prevent,{passive:false});
 gameRoot.addEventListener('touchstart',e=>{if(e.touches.length>1)prevent(e);},{passive:false});
 gameRoot.addEventListener('touchmove',e=>{if(e.touches.length>1||!isPickerScroll(e))prevent(e);},{passive:false});
 window.addEventListener('blur',cancelActiveInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelActiveInput();});
 function cancelActiveInput(){setupDrag=null;if(gesture&&phase==='pull')resetPull();}
 const style=document.createElement('style');style.textContent=`
 html.bowling-touch-lock,html.bowling-touch-lock body{width:100%;height:100%;overflow:hidden;overscroll-behavior:none;position:fixed;inset:0;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;}
 .bowling-direct-v7,.bowling-direct-v7 #world,.bowling-direct-v7 canvas{touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
 .bowling-direct-v7.bowl-choosing{touch-action:pan-y}.bowling-direct-v7 .bowl-roster-scroll{touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
 .bowling-direct-v7 #scoreboard{display:none!important}
 .bowling-direct-v7 #message{display:none!important}
 .bowling-direct-v7 .bowl-mini{position:absolute;z-index:6;pointer-events:none;font-family:system-ui,sans-serif}
 .bowling-direct-v7 .bowl-tools{position:absolute;z-index:8;bottom:max(13px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:7px;align-items:center;justify-content:center;width:max-content;max-width:96%;touch-action:none}
 .bowling-direct-v7 .bowl-tools button{background:#172a3bc4;border:1px solid #ffffff55;color:#fff;border-radius:23px;padding:8px 11px;min-height:38px;font-size:12px;font-weight:750;white-space:nowrap;backdrop-filter:blur(9px);touch-action:none}
 .bowling-direct-v7 .bowl-tools button.active{background:#dbeeea;color:#173945;border-color:#fff}
 .bowling-direct-v7 .bowl-tools button.primary{background:#76d9c0;color:#102b2c;border-color:#b5f5df}
 .bowling-direct-v7 .bowl-tools button:disabled{opacity:.5}
 .bowling-direct-v7 .bowl-celebrate{animation:bowl-pop .38s cubic-bezier(.16,1.4,.4,1) both}
 @keyframes bowl-pop{from{opacity:0;transform:translate(-50%,-50%) scale(.55)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
 .bowling-direct-v7 .bowl-tools{gap:8px;padding:3px 2px}
 .bowling-direct-v7 .bowl-tools button{min-height:44px;padding:10px 17px;border-radius:100px;background:linear-gradient(155deg,#f4fbffec,#c9dfedb8);color:#18334b;border:1px solid #fff9;box-shadow:0 5px 18px #07192c4a,inset 0 1px 1px #fff;letter-spacing:.025em;transition:transform .15s,filter .15s}
 .bowling-direct-v7 .bowl-tools button.primary{background:linear-gradient(155deg,#ecffff,#a4d9f3);color:#123958;border-color:#fff;box-shadow:0 5px 22px #143c6666,inset 0 1px 1px #fff;min-width:106px}
 .bowling-direct-v7 .bowl-tools button.active{background:linear-gradient(145deg,#17466f,#2d668f);color:#fff}
 .bowling-direct-v7 .bowl-tools button:active,.bowling-direct-v7 .bowl-mode:active{transform:scale(.96)}
 .bowling-direct-v7 .bowl-mode strong,.bowling-direct-v7 .bowl-mode small{display:block}
 .bowling-direct-v7 .bowl-mode strong{font-size:10px;letter-spacing:.11em}.bowling-direct-v7 .bowl-mode small{font-size:12px;margin-top:3px}
 .bowling-direct-v7 .bowl-mode.active{background:linear-gradient(135deg,#8dcde83b,#d6f4ff20)!important;border-color:#b3ecff!important}
 .bowling-direct-v7 .gameHeader button,.bowling-direct-v7 .gameHeader .button{border-radius:100px;background:#dfedfae0;color:#17354a;border:1px solid #fff8;box-shadow:0 3px 12px #10283e35;backdrop-filter:blur(10px)}
 @media(max-width:400px){.bowling-direct-v7 .bowl-tools{gap:5px}.bowling-direct-v7 .bowl-tools button{padding:9px 12px;font-size:12px}}
 `;document.head.append(style);
 const tools=document.createElement('div');tools.className='bowl-tools';gameRoot.append(tools);
 function miniButton(label,cb){const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=cb;tools.append(el);return el;}
 const backBtn=miniButton('‹ 返回',()=>{if(allowed('adjust')&&setupStep==='angle'){setupStep='position';setupDrag=null;syncDirect();}});
 const zoomBtn=miniButton('⌕ 放大',()=>{zoomed=!zoomed;syncDirect();});
 const spinBtn=miniButton('自動旋球',()=>{if(allowed('adjust')&&setupStep==='angle'){spinMode=(spinMode+1)%4;syncDirect();}});
 const weightBtn=miniButton('14 lb',()=>{if(phase==='select'){selected=(selected+1)%choices.length;applyBall();syncDirect();}});
 const confirmBtn=miniButton('下一步',()=>{if(!finished&&!action.disabled)action.click();});confirmBtn.className='primary';
 const directHint=document.createElement('div');directHint.className='bowl-mini';Object.assign(directHint.style,{left:'50%',transform:'translateX(-50%)',bottom:'max(62px,calc(env(safe-area-inset-bottom) + 51px))',width:'max-content',maxWidth:'90%',fontSize:'12px',fontWeight:'700',textShadow:'0 1px 4px #001522,0 0 7px #001522',color:'#fff',textAlign:'center',background:'#102944a6',border:'1px solid #e6f5ff33',borderRadius:'30px',padding:'7px 12px',backdropFilter:'blur(8px)'});gameRoot.append(directHint);
 const pinHUD=document.createElement('div');pinHUD.className='bowl-mini';Object.assign(pinHUD.style,{top:'max(66px,calc(env(safe-area-inset-top) + 58px))',left:'10px',width:'102px',color:'#fff',textShadow:'0 1px 3px #142638',background:'#112b4469',border:'1px solid #d6efff35',borderRadius:'15px',padding:'5px',backdropFilter:'blur(7px)'});gameRoot.append(pinHUD);
 const playerTag=document.createElement('div');playerTag.textContent='YOU  /  LANE 01';Object.assign(playerTag.style,{background:'linear-gradient(135deg,#e1f5ff,#92b9d6)',color:'#153750',borderRadius:'10px',padding:'3px 7px',fontSize:'10px',fontWeight:'800',textAlign:'center'});pinHUD.append(playerTag);
 const pinMap=document.createElement('div');Object.assign(pinMap.style,{position:'relative',width:'96px',height:'65px',marginTop:'4px'});pinHUD.append(pinMap);
 const pinIcons=[];for(let row=0;row<4;row++)for(let col=0;col<=row;col++){const el=document.createElement('span');el.textContent=String(pinIcons.length+1);Object.assign(el.style,{position:'absolute',left:(48+(col-row/2)*20)+'px',top:(48-row*15)+'px',transform:'translateX(-50%)',height:'14px',width:'14px',lineHeight:'14px',borderRadius:'50%',background:'#f6f7ee',color:'#163747',fontWeight:'800',fontSize:'9px',textAlign:'center',textShadow:'none'});pinMap.append(el);pinIcons.push(el);}
 const resultPop=document.createElement('div');resultPop.className='bowl-mini';Object.assign(resultPop.style,{display:'none',left:'50%',top:'43%',transform:'translate(-50%,-50%)',width:'max-content',maxWidth:'92%',textAlign:'center',fontWeight:'1000',fontSize:'clamp(32px,8vw,64px)',color:'#f3fffc',WebkitTextStroke:'1px #24ae99',textShadow:'0 3px #197e73,0 6px 15px #123b46bb'});gameRoot.append(resultPop);
 const resultMain=document.createElement('div'),resultSub=document.createElement('div');Object.assign(resultSub.style,{fontSize:'clamp(15px,3vw,25px)',color:'#ffe4a3',WebkitTextStroke:'0px',textShadow:'0 2px 4px #332308'});resultPop.append(resultMain,resultSub);
 const replayHUD=document.createElement('div');replayHUD.className='bowl-mini';Object.assign(replayHUD.style,{display:'none',top:'max(125px,calc(env(safe-area-inset-top) + 115px))',left:'50%',transform:'translateX(-50%)',background:'#10243ce8',color:'#f3faff',border:'1px solid #d5ebff55',borderRadius:'14px',padding:'9px 16px',fontSize:'12px',fontWeight:'800',whiteSpace:'nowrap',letterSpacing:'.07em'});gameRoot.append(replayHUD);
 const replaySkip=document.createElement('button');replaySkip.type='button';replaySkip.textContent='略過回顧  ›';Object.assign(replaySkip.style,{display:'none',position:'absolute',zIndex:'12',bottom:'max(18px,env(safe-area-inset-bottom))',right:'max(14px,env(safe-area-inset-right))',background:'#e3f4fbea',color:'#12314c',border:'1px solid #fff9',borderRadius:'24px',fontSize:'12px',fontWeight:'800',minHeight:'44px',padding:'8px 15px'});gameRoot.append(replaySkip);replaySkip.onclick=()=>{if(phase==='replay')endReplay();};
 const powerFloat=document.createElement('div');powerFloat.className='bowl-mini';Object.assign(powerFloat.style,{display:'none',padding:'6px 12px',borderRadius:'18px',background:'#123447df',color:'#fff',fontWeight:'800',fontSize:'14px',transform:'translate(-50%,-100%)',whiteSpace:'nowrap'});gameRoot.append(powerFloat);
 let lastDirect='',lastResult='',lastPinKey='';
 function syncDirect(){
  const setup=phase==='ready'&&hasBall,selecting=phase==='select'&&!hasBall,armed=phase==='armed'&&hasBall,pull=phase==='pull'&&hasBall,pickup=phase==='pickup';
  const key=[activeBowler,phase,setupStep,zoomed,selected,Math.round(station*15),(angle*5).toFixed(1),Math.round(charge*100),degrees(pullHeading),spinMode,Math.round(pullSpin*100),finished,action.disabled,characterPicking,hasBall].join('|');
  if(key!==lastDirect){lastDirect=key;
   tools.style.display=!characterPicking&&!isCPU()&&(selecting||setup||armed)?'flex':'none';
   backBtn.style.display=setup&&setupStep==='angle'?'':'none';zoomBtn.style.display='none';spinBtn.style.display=setup&&setupStep==='angle'?'':'none';spinBtn.textContent=spinModes[spinMode];spinBtn.classList.toggle('active',spinMode!==0);
   weightBtn.style.display=selecting?'':'none';weightBtn.textContent='●  '+choices[selected].lb+' lb';
   zoomBtn.classList.toggle('active',zoomed);
   confirmBtn.textContent=selecting?'取球  ›':armed?'‹ 返回角度':setupStep==='position'?'下一步  ›':'確認  ›';confirmBtn.disabled=finished||action.disabled||!(selecting||setup||armed);
   directHint.textContent=selecting?'01 / 04   選擇球重並取球':pickup?'取球中…':setup?(setupStep==='position'?'02 / 04   左右滑動 · '+Math.round(station*15)+' 板':'03 / 04   調整角度 · '+(angle*5).toFixed(1)+'°  ·  '+spinModes[spinMode]):armed?'04 / 04   向後斜拉，放手投球':pull?'04 / 04   '+Math.round(charge*100)+'%  ·  '+spinLabel(previewSpin()):'';
   if(isCPU()&&['aiReady','approach','roll'].includes(phase))directHint.textContent=(competitors[activeBowler]?.name||'AI')+' · 電腦投球中';
    directHint.style.display=!characterPicking&&(isCPU()?['aiReady','approach','roll'].includes(phase):(selecting||pickup||setup||armed||pull))?'block':'none';
  }
  const pinKey=pins.map(q=>q.fallen?'0':'1').join('');if(pinKey!==lastPinKey){lastPinKey=pinKey;pinIcons.forEach((el,k)=>{el.style.opacity=pins[k].fallen?'.22':'1';});}
  if(phase==='result'){const e=$('event').textContent,k=rolls.length+'|'+e;if(k!==lastResult){lastResult=k;resultMain.textContent=e==='STRIKE!'?'全倒！':e==='SPARE!'?'補中！':e==='GUTTER'?'洗溝':knocked+' 球瓶';resultSub.textContent='本球 '+knocked+' 瓶  ·  累計 '+frameLedger(frames).total+' 分';fullScore.style.display='block';resultPop.style.display='block';resultPop.classList.remove('bowl-celebrate');void resultPop.offsetWidth;resultPop.classList.add('bowl-celebrate');}}
  else{resultPop.style.display='none';fullScore.style.display='none';lastResult='';}
 }

 const strip=document.createElement('div');Object.assign(strip.style,{position:'absolute',top:'max(116px, calc(env(safe-area-inset-top) + 110px))',left:'50%',transform:'translateX(-50%)',display:'flex',gap:'3px',width:'min(430px,94vw)',pointerEvents:'none'});$('game').append(strip);
 const cells=frames.map((_,i)=>{const el=document.createElement('div');Object.assign(el.style,{flex:'1',minWidth:'0',textAlign:'center',padding:'4px 0',border:'1px solid #ffffff30',borderRadius:'8px',background:'linear-gradient(145deg,#294c6de8,#102942dc)',color:'#fff',fontSize:'10px',fontVariantNumeric:'tabular-nums'});strip.append(el);return el;});
 Object.assign(strip.style,{top:'max(66px,calc(env(safe-area-inset-top) + 58px))',left:'auto',right:'10px',transform:'none',width:'min(165px,44vw)',gap:'3px',zIndex:'6'});
 const miniTotal=document.createElement('div');miniTotal.className='bowl-mini';Object.assign(miniTotal.style,{top:'max(100px,calc(env(safe-area-inset-top) + 92px))',right:'10px',color:'#fff',fontSize:'12px',fontWeight:'800',textShadow:'0 1px 4px #001522'});gameRoot.append(miniTotal);
 // A settled delivery is committed once, before replay. Frame bonuses resolve from later deliveries.
 function frameLedger(fs){const entries=fs.flat(),out=[];let offset=0,total=0,pending=false;
  for(let i=0;i<10;i++){const f=fs[i]||[],a=f[0],v=f[1];let points=null;
   if(i===9){if(f.length===3||(f.length===2&&a!==10&&a+v<10))points=f.reduce((n,p)=>n+p,0);}
   else if(a===10){if(entries.length>=offset+3)points=10+entries[offset+1]+entries[offset+2];}
   else if(f.length===2){if(a+v===10){if(entries.length>=offset+3)points=10+entries[offset+2];}else points=a+v;}
   const marks=f.map((p,k)=>{if(k>0&&f[k-1]!==10&&f[k-1]+p===10&&(k===1||a===10))return '/';return p===10?'X':p===0?'–':String(p);});
   if(points===null)pending=true;else if(!pending)total+=points;out.push({marks,points,cumulative:pending?null:total,pending:f.length>0&&points===null});offset+=f.length;
  }return {out,total,pins:entries.reduce((n,p)=>n+p,0)};
 }
 const scoreStyle=document.createElement('style');scoreStyle.textContent=`
 .bowl-score-sheet{color:#f0f7ff;background:linear-gradient(145deg,#173c62f5,#091e36f5);border:1px solid #bedcfb88;border-radius:13px;padding:9px;box-shadow:0 6px 26px #071a2a77;font-variant-numeric:tabular-nums;box-sizing:border-box}
 .bowl-score-sheet .bs-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 2px 7px;font-size:10px;letter-spacing:.07em;font-weight:750}.bowl-score-sheet .bs-total{font-size:14px;color:#ffe098}
 .bowl-score-sheet .bs-grid{display:grid;grid-template-columns:repeat(9,minmax(0,1fr)) minmax(0,1.45fr);gap:2px}
 .bowl-score-sheet .bs-frame{min-width:0;border:1px solid #adc8e244;border-radius:5px;overflow:hidden;text-align:center;background:#0b2138}
 .bowl-score-sheet .bs-frame.current{border-color:#ffdc88;box-shadow:inset 0 0 0 1px #ffdc8870}
 .bowl-score-sheet .bs-number{background:linear-gradient(#3878bb,#215d99);font-size:10px;font-weight:800;padding:3px 0}
 .bowl-score-sheet .bs-marks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));font-size:clamp(9px,2.1vw,15px);line-height:1.6;min-height:18px}.bowl-score-sheet .bs-frame:last-child .bs-marks{grid-template-columns:repeat(3,minmax(0,1fr))}
 .bowl-score-sheet .bs-mark{border-right:1px solid #c1d7ed36;min-width:0}.bowl-score-sheet .bs-mark:last-child{border:0}.bowl-score-sheet .bs-mark.bonus{background:#427fb8;color:#fff;font-weight:850}
 .bowl-score-sheet .bs-score{border-top:1px solid #c1d7ed36;font-size:clamp(10px,2.3vw,17px);font-weight:850;min-height:22px;padding:3px 0;color:#ffedbe}
 .bowl-score-sheet .bs-note{font-size:9px;color:#c5d7e9;margin:6px 2px 0;letter-spacing:.01em}
 #bowlFullScore{position:absolute;z-index:11;left:50%;bottom:max(15px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(660px,96vw);pointer-events:none}
 @media(max-width:420px){.bowl-score-sheet{padding:6px}.bowl-score-sheet .bs-grid{gap:1px}.bowl-score-sheet .bs-head{font-size:9px}.bowl-score-sheet .bs-score{min-height:19px}.bowl-score-sheet .bs-note{font-size:8px}}
 `;document.head.append(scoreStyle);
 const fullScore=document.createElement('section');fullScore.id='bowlFullScore';fullScore.className='bowl-score-sheet';fullScore.style.display='none';fullScore.setAttribute('aria-label','十局得分紀錄');gameRoot.append(fullScore);
 const scoreHead=document.createElement('div');scoreHead.className='bs-head';const scorePlayer=document.createElement('span'),scoreTotal=document.createElement('span');scoreTotal.className='bs-total';scoreHead.append(scorePlayer,scoreTotal);fullScore.append(scoreHead);
 const scoreGrid=document.createElement('div');scoreGrid.className='bs-grid';fullScore.append(scoreGrid);const scoreNote=document.createElement('div');scoreNote.className='bs-note';fullScore.append(scoreNote);
 const fullCells=frames.map((_,n)=>{const cell=document.createElement('div');cell.className='bs-frame';const num=document.createElement('div');num.className='bs-number';num.textContent=n+1;const marks=document.createElement('div');marks.className='bs-marks';const slots=Array.from({length:n===9?3:2},()=>{const el=document.createElement('span');el.className='bs-mark';marks.append(el);return el;});const score=document.createElement('div');score.className='bs-score';cell.append(num,marks,score);scoreGrid.append(cell);return {cell,slots,score};});
 function scorecard(){const ledger=frameLedger(frames),from=clamp(frame-2,0,7);frames.forEach((f,i)=>{const row=ledger.out[i];cells[i].style.display=i>=from&&i<from+3?'block':'none';cells[i].textContent=(i+1)+'  '+(row.marks.join(' ')||'·')+(row.cumulative!==null?'  '+row.cumulative:'');cells[i].style.borderColor=i===frame-1?'#e5d293':'#ffffff30';const c=fullCells[i];c.cell.classList.toggle('current',i===frame-1);c.slots.forEach((slot,k)=>{slot.textContent=row.marks[k]||' ';slot.classList.toggle('bonus',row.marks[k]==='X'||row.marks[k]==='/');});c.score.textContent=row.cumulative===null?(row.pending?'…':' '):String(row.cumulative);});miniTotal.textContent='FRAME '+frame+'/10  ·  '+ledger.total+' PTS';scorePlayer.textContent=(competitors[activeBowler]?.name||characterName||'YOU')+'  /  SCORECARD';scoreTotal.textContent=ledger.total+' PTS';scoreNote.textContent='X 全倒  /  / 補中  /  – 0 瓶  /  … 等待加分球 · 已擊倒 '+ledger.pins+' 瓶';updateMatchBoard();return ledger;}
 const matchBoard=document.createElement('section');matchBoard.className='bowl-mini';matchBoard.setAttribute('aria-label','比賽即時排名');
 Object.assign(matchBoard.style,{display:'none',left:'10px',bottom:'max(125px,calc(env(safe-area-inset-bottom) + 115px))',width:'min(170px,43vw)',padding:'7px',borderRadius:'12px',background:'#102944db',border:'1px solid #b6def755',color:'#edf8ff',fontSize:'11px',fontWeight:'750',boxSizing:'border-box'});gameRoot.append(matchBoard);
 function standings(){return competitors.map((p,i)=>({i,name:p.name,team:p.team,score:frameLedger(p.frames).total,cpu:p.cpu})).sort((a,b)=>b.score-a.score||a.i-b.i);}
 function teamScores(rows){return [0,1].map(team=>rows.filter(r=>r.team===team).reduce((n,r)=>n+r.score,0));}
 let matchBoardKey='';
 function updateMatchBoard(){
  if(matchMode==='solo'||!competitors.length){matchBoard.style.display='none';return;}
  const rows=standings(),key=JSON.stringify([activeBowler,frame,rows]);if(key===matchBoardKey)return;matchBoardKey=key;matchBoard.replaceChildren();matchBoard.style.display='block';
  const title=document.createElement('div');title.textContent=matchLabel()+' · '+frame+'/10';title.style.color='#a9dfff';title.style.marginBottom='5px';matchBoard.append(title);
  if(matchMode==='team'){const [a,b]=teamScores(rows);const score=document.createElement('div');score.textContent='藍隊 '+a+'  :  '+b+' 紅隊';score.style.color='#ffe29e';score.style.marginBottom='4px';matchBoard.append(score);}
  rows.forEach((p,n)=>{const row=document.createElement('div');Object.assign(row.style,{display:'flex',justifyContent:'space-between',gap:'4px',padding:'3px 2px',borderRadius:'4px',background:p.i===activeBowler?'#89dfff30':'transparent',color:matchMode==='team'?(p.team===0?'#a7dbff':'#ffc2c2'):'#edf8ff'});const name=document.createElement('span');name.textContent=(p.i===activeBowler?'▶ ':'')+(matchMode==='team'?(p.team===0?'藍 ':'紅 '):n+1+'. ')+p.name+(p.cpu?' · AI':'');Object.assign(name.style,{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'});const points=document.createElement('span');points.textContent=String(p.score);row.append(name,points);matchBoard.append(row);});
 }
 function activateBowler(index){
  activeBowler=index;const p=competitors[index];frames=p.frames;rolls=p.rolls;inFrame=frames[frame-1].slice();station=0;angle=0;spinMode=0;selected=1;applyBall();
  if(!p.rig){try{p.rig=danceModule.createDanceAvatar(p.id);if(p.rig?.visual){p.rig.visual.rotation.y=Math.PI;avatar.add(p.rig.visual);}}catch(e){console.warn('AI avatar fallback',e);p.rig=null;}}
  for(const node of avatar.children)node.visible=false;
  dancePlayer=p.rig?.visual?p.rig:competitors[0].rig;
  if(dancePlayer?.visual) {dancePlayer.visual.visible=true;avatar.updateMatrixWorld(true);const dim=new T.Box3().setFromObject(dancePlayer.visual).getSize(V());bodyHalfWidth=clamp(dim.x*.36,.24,.64);bodyHalfDepth=clamp(dim.z*.36,.18,.52);}
  else for(const node of avatar.children)node.visible=true;
  playerTag.textContent=p.name+(p.cpu?' / AI':' / YOU');$('gameKicker').textContent='ORCHID × OR-SPORT / '+matchLabel();matchBoardKey='';updateMatchBoard();
 }
 function startCPU(){
  const target=pins.filter(q=>!q.fallen&&!q.removed);const first=inFrame.length===0||target.length===10;
  // Aim at an actual standing pin, with small skill-dependent errors. No scores are generated.
  const preferred=first?target.slice().sort((a,b)=>Math.abs(a.x-.18)-Math.abs(b.x-.18))[0]:target[Math.floor(Math.random()*target.length)];
  const targetX=(preferred?.x??0)+(first?.16:0)+(Math.random()-.5)*.20;
  // Search launch positions to avoid the currently visible obstacle footprints where possible.
  const power=.90+Math.random()*.095,vel=shotVelocity(power,BALL_MASS);
  let best=null;
  for(let k=0;k<=10;k++){const x=-1.18+k*.236;const heading=Math.atan2(targetX-x,releaseZ-(preferred?.z??DECK));let px=x,pz=releaseZ,ux=Math.sin(heading)*vel,uz=-Math.cos(heading)*vel,cost=0;const visited=new Set();
   for(let j=0;j<420&&pz>DECK+.15&&uz<-.1;j++){[ux,uz]=laneMotion(ux,uz,releaseZ-pz,0,1/100,px,pz);px+=ux/100;pz+=uz/100;if(Math.abs(px)>LANE-R*.30){cost+=12;break;}for(const q of obstacleList){if(!q.g.visible||visited.has(q)||Math.abs(pz-q.z)>.35)continue;const gap=Math.abs(px-q.g.position.x);if(gap<(q.type==='rotor'?.78:(q.w||.7)*.5)+R){cost+=q.type==='led'?2.1:1.4;visited.add(q);}}}
   cost+=Math.abs(px-targetX)*3+Math.random()*.10;if(!best||cost<best.cost)best={x,heading,cost};
  }
  station=clamp(best.x/1.24,-1,1);angle=clamp(best.heading/(Math.PI/36),-1,1);lockedShot={station,angle,mode:1,mass:BALL_MASS};chosenShot={strength:power,spinValue:0,release:0,drift:best.heading-angle*Math.PI/36+(Math.random()-.5)*.009};hasBall=true;pickupTaken=true;ball.visible=true;rackBalls[selected].visible=false;avatar.position.set(stanceX(),0,startZ);ball.position.copy(heldCenter(pose(0,0,0,true),true));phase='approach';flowAge=0;lock(true);syncDirect();
 }
 function endMatch(){
  const rows=standings(),mine=rows.find(r=>r.i===0);let result='',note='';
  if(matchMode==='team'){const [a,b]=teamScores(rows);result=a===b?'平手':a>b?'藍隊獲勝':'紅隊獲勝';note='藍隊 '+a+' / 紅隊 '+b;}
  else if(matchMode==='duel'){const top=rows[0];result=rows[0].score===rows[1].score?'平手':top.i===0?'你獲勝':'對手獲勝';note=rows.map(p=>p.name+' '+p.score).join(' / ');}
  else if(matchMode==='olympic'){const rank=1+rows.filter(r=>r.score>mine.score).length;result=['','金牌','銀牌','銅牌'][rank]||'第 '+rank+' 名';note='奧運錦標賽 · 四人十局總分';}
  else{result='十局完成';note=competitors[0].rolls.join(' / ');}
  const human=competitors[0];activeBowler=0;frames=human.frames;rolls=human.rolls;inFrame=frames[9].slice();frame=10;finish(String(mine.score),note,false);$('resultTitle').textContent=result;showFinalScorecard();
  if(matchMode!=='solo'){const board=document.createElement('div');Object.assign(board.style,{display:'grid',gap:'5px',padding:'8px',background:'#102944',color:'#eaf7ff',borderRadius:'10px',textAlign:'left',margin:'8px 0',fontSize:'12px'});rows.forEach((p,n)=>{const r=document.createElement('div'),rank=1+rows.filter(x=>x.score>p.score).length;r.textContent=(matchMode==='olympic'?(['','🥇','🥈','🥉'][rank]||rank+'.'):matchMode==='team'?(p.team===0?'藍隊':'紅隊'):(rank+'.'))+'  '+p.name+(p.cpu?' (AI)':'')+'  ·  '+p.score+' 分';r.style.color=p.i===0?'#ffe29e':'#edf8ff';board.append(r);});$('resultScore').after(board);}
 }
 function recordDelivery(){if(shotRecorded)return false;shotRecorded=true;rolls.push(knocked);inFrame.push(knocked);frames[frame-1].push(knocked);scorecard();return true;}
 function showFinalScorecard(){scorecard();const final=fullScore.cloneNode(true);final.removeAttribute('id');final.style.display='block';final.style.width='100%';final.style.margin='10px auto';const parent=$('resultScore').parentElement;parent.querySelector('.bowl-score-sheet')?.remove();$('resultScore').after(final);fullScore.style.display='none';}

 function sound(freq,vol=.06){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.40,t+.09);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.13);}catch{}}
 let crowdBuffer=null;
 function crowdCheer(level=1,duration=2.4){championship.cheerCrowd(level);try{if(!audio||audio.state!=='running')return;musicDuckUntil=Math.max(musicDuckUntil,audio.currentTime+duration+.2);musicLevel();
  const sr=audio.sampleRate;if(!crowdBuffer){crowdBuffer=audio.createBuffer(1,Math.floor(sr*3.4),sr);const d=crowdBuffer.getChannelData(0);let pink=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;pink=.94*pink+.06*w;d[i]=.5*w+.5*pink;}}
  const t=audio.currentTime,src=audio.createBufferSource(),band=audio.createBiquadFilter(),amp=audio.createGain();src.buffer=crowdBuffer;band.type='bandpass';band.frequency.value=1050;band.Q.value=.58;amp.gain.setValueAtTime(.001,t);amp.gain.linearRampToValueAtTime(.17*level,t+.13);amp.gain.setValueAtTime(.12*level,t+Math.max(.2,duration-.45));amp.gain.exponentialRampToValueAtTime(.001,t+duration);src.connect(band);band.connect(amp);amp.connect(audio.destination);src.start(t);src.stop(t+duration+.02);
  for(let n=0;n<9;n++){const start=t+.05+Math.random()*.55,life=.50+Math.random()*1.05,o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter(),hz=245+Math.random()*480;o.type='sawtooth';f.type='bandpass';f.frequency.value=900+Math.random()*1300;f.Q.value=1.2;o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(hz*(1.25+Math.random()*.38),start+life*.43);o.frequency.exponentialRampToValueAtTime(hz*.82,start+life);g.gain.setValueAtTime(.001,start);g.gain.linearRampToValueAtTime(.012*level,start+.12);g.gain.exponentialRampToValueAtTime(.001,start+life);o.connect(f);f.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+life+.02);}
  // Irregular crowd clapping layered over the cheering bed.
  for(let n=0;n<18;n++){const start=t+.12+Math.random()*Math.max(.25,duration-.25),clap=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();clap.buffer=crowdBuffer;filter.type='highpass';filter.frequency.value=1450;gain.gain.setValueAtTime(.033*level,start);gain.gain.exponentialRampToValueAtTime(.001,start+.065);clap.connect(filter);filter.connect(gain);gain.connect(audio.destination);clap.start(start,Math.random()*2.6,.075);}
 }catch{}}
 // Shared local Citymus expansion files. Provenance: dance music/sources.json (CC0).
 const musicTracks=[{"id":33,"title":"Just A Little Bit More","artist":"SUPERARE","genre":"Sport","bpm":136},{"id":34,"title":"Lie To Me","artist":"SUPERARE","genre":"Sport","bpm":152},{"id":36,"title":"Like Us","artist":"SUPERARE","genre":"Sport","bpm":161.5},{"id":38,"title":"Sunday","artist":"SUPERARE","genre":"Sport","bpm":143.55},{"id":40,"title":"Friends With Benz","artist":"SUPERARE","genre":"Sport","bpm":147.66},{"id":44,"title":"Hey Friends","artist":"SUPERARE","genre":"Sport","bpm":120.19},{"id":48,"title":"Breath","artist":"HoliznaCC0","genre":"Sport","bpm":139.67},{"id":51,"title":"Make Money","artist":"HoliznaCC0","genre":"Sport","bpm":129.2},{"id":57,"title":"Make Funk","artist":"HoliznaCC0","genre":"Sport","bpm":99.38},{"id":59,"title":"Golden Woman From A Dream V2","artist":"HoliznaCC0","genre":"Rock","bpm":120.19},{"id":66,"title":"Swingin' Richards","artist":"HoliznaCC0","genre":"Rock","bpm":95.7},{"id":75,"title":"Hard To Love","artist":"HoliznaCC0","genre":"Rock","bpm":126.05}];
 const musicOrder=musicTracks.slice();for(let n=musicOrder.length-1;n>0;n--){const k=Math.floor(Math.random()*(n+1));[musicOrder[n],musicOrder[k]]=[musicOrder[k],musicOrder[n]];}
 const music=new Audio();music.preload='auto';music.loop=false;music.volume=.20;
 let musicIndex=0,musicEnabled=true,musicStarted=false,musicNode=null,musicGain=null,musicDuckUntil=0,musicLastLevel=-1,musicErrors=0;
 try{musicEnabled=localStorage.getItem('orSportBowlingMusic')!=='off';}catch{}
 const musicEntry=$('restart');let musicPanel=null,musicPanelLoading=false;
 musicEntry.textContent='♫  音樂';musicEntry.setAttribute('aria-label','開啟音樂資訊');musicEntry.setAttribute('aria-haspopup','dialog');
 musicEntry.style.minWidth='76px';musicEntry.onclick=openMusicPanel;
 function musicUI(){musicEntry.textContent=musicEnabled?'♫  音樂':'♪  音樂';musicEntry.title=musicOrder[musicIndex]?.title||'CITYMUS';musicPanel?.sync();}
 function toggleMusic(){musicEnabled=!musicEnabled;try{localStorage.setItem('orSportBowlingMusic',musicEnabled?'on':'off');}catch{}if(musicEnabled){unlock();}else music.pause();musicLevel();musicUI();}
 function selectMusic(id){const index=musicOrder.findIndex(t=>t.id===id);if(index<0)return;if(index===musicIndex&&musicStarted){if(musicEnabled)startMusic();return;}musicIndex=index;musicStarted=false;music.pause();if(musicEnabled)startMusic();musicUI();}
 async function openMusicPanel(){if(characterPicking||musicPanelOpen||musicPanelLoading)return;cancelActiveInput();musicPanelLoading=true;musicPanelOpen=true;musicEntry.setAttribute('aria-expanded','true');try{if(!musicPanel){const module=await import('./bowling-disc.js?v=19');musicPanel=module.mountBowlingDisc({audio:music,tracks:()=>musicOrder,current:()=>musicOrder[musicIndex],enabled:()=>musicEnabled,toggle:toggleMusic,step:direction=>selectMusic(musicOrder[(musicIndex+direction+musicOrder.length)%musicOrder.length].id),select:selectMusic,onClose:()=>{musicPanelOpen=false;musicEntry.setAttribute('aria-expanded','false');}});}musicPanel.open();}catch(err){console.warn('Bowling music information',err);musicPanelOpen=false;musicEntry.setAttribute('aria-expanded','false');musicEntry.textContent='♫ 重試';}finally{musicPanelLoading=false;}}
 function musicLevel(){const low=audio&&audio.currentTime<musicDuckUntil,level=musicEnabled?(low?.15:.20):0;if(level===musicLastLevel)return;musicLastLevel=level;if(musicGain&&audio){musicGain.gain.setTargetAtTime(level,audio.currentTime,.14);}else{music.volume=level;}}
 function startMusic(){if(!musicEnabled||document.hidden)return;try{if(audio&&!musicNode){musicNode=audio.createMediaElementSource(music);musicGain=audio.createGain();musicGain.gain.value=.20;musicNode.connect(musicGain);musicGain.connect(audio.destination);music.volume=1;musicLastLevel=-1;}}catch{}if(!musicStarted){musicStarted=true;music.src='../dance%20music/'+musicOrder[musicIndex].id+'.mp3';}musicLevel();music.play().catch(()=>{});musicUI();}
 function nextMusic(){musicIndex=(musicIndex+1)%musicOrder.length;musicStarted=false;music.pause();if(musicEnabled)startMusic();musicUI();}
 music.addEventListener('ended',()=>{musicErrors=0;nextMusic();});music.addEventListener('playing',()=>{musicErrors=0;});music.addEventListener('error',()=>{if(musicEnabled&&++musicErrors<musicOrder.length)nextMusic();else{musicEnabled=false;musicUI();}});
 musicUI();
 const resumeBowlingMusic=()=>{if(musicEnabled&&(music.paused||audio?.state==='suspended'))unlock();};
 document.addEventListener('pointerdown',resumeBowlingMusic,{capture:true,passive:true});document.addEventListener('keydown',resumeBowlingMusic,{capture:true});music.addEventListener('pause',()=>{if(musicEnabled&&!document.hidden&&!music.ended&&musicStarted)setTimeout(()=>{if(musicEnabled&&!document.hidden&&music.paused)startMusic();},350);});
 startMusic();
 document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();rollingAudio.mute();}else if(musicEnabled)startMusic();});window.addEventListener('pagehide',()=>{music.pause();rollingAudio.mute();});
 function unlock(){try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}if(!characterPicking&&musicEnabled)startMusic();}
 function lock(b){const adjust=!b&&hasBall&&phase==='ready';aimEl.disabled=!adjust;angleEl.disabled=!adjust;spinEl.disabled=!adjust;action.disabled=b;pickBtns.forEach(p=>p.disabled=phase!=='select'||hasBall);}
 function showSetup(show){ui.style.setProperty('display','none','important');syncDirect();}
 function rack(){for(const q of pins){q.fallen=false;q.removed=false;q.tilt=0;q.vx=q.vz=0;q.p.rotation.set(0,0,0);q.p.position.set(q.x,.055,q.z);q.p.visible=true;}}
 function ready(){rollingAudio.mute();ball.rotation.set(0,0,0);phase='select';shotRecorded=false;fullScore.style.display='none';replayFrames=[];replayFinal=null;replayPlayed=false;replayHUD.style.display='none';replaySkip.style.display='none';hasBall=false;pickupTaken=false;setupCourse();obstacleHits=0;setupStep='position';setupDrag=null;zoomed=false;gesture=null;lockedShot=null;pullHeading=0;pullSpin=0;age=0;flowAge=0;follow=0;charge=0;ball.visible=false;avatar.visible=true;avatar.position.set(stanceX(),0,startZ);rackBalls.forEach(q=>q.visible=true);guide.visible=false;lock(false);showSetup(true);pullOverlay.style.display='none';pullHint.style.display='none';action.textContent='取球 · '+choices[selected].lb+' lb';$('help').textContent='選擇球重，先取球。';setMeter(0);scorecard();hud(bowlScore(rolls),frame+'/10','PREPARE','準備投球 · '+pins.filter(q=>!q.fallen).length+' 瓶');if(isCPU()){phase='aiReady';flowAge=0;lock(true);guide.visible=false;syncDirect();}}
 function pick(){if(!allowed('pickup'))return;pickupTaken=false;unlock();applyBall();pickupStart.copy(avatar.position);phase='pickup';flowAge=0;lock(true);selector.style.display='none';action.textContent='取球中…';pickupOrigin.copy(rackBalls[selected].getWorldPosition(V()));ball.visible=false;hud(bowlScore(rolls),frame+'/10','PICK UP','取球並走向起始站位');}
 function aiming(step='position'){if(!hasBall)return;phase='ready';setupStep=step;setupDrag=null;flowAge=0;avatar.position.set(stanceX(),0,startZ);lock(false);showSetup(true);action.textContent='確認站位與角度';$('help').textContent='確認後鎖定設定，進入彈弓發球。';pullHint.style.display='none';pullOverlay.style.display='none';hud(bowlScore(rolls),frame+'/10','AIM','取球完成 · '+(step==='position'?'左右移動':'調整角度'));}
 function armSlingshot(){if(!allowed('confirm'))return;lockedShot={station,angle,mode:spinMode,mass:BALL_MASS};phase='armed';gesture=null;charge=0;pullHeading=0;pullSpin=0;lock(true);action.disabled=false;action.textContent='返回調整';showSetup(false);setMeter(0);pullHint.style.display='none';$('help').textContent='向後斜拉，放手後往反方向發球。';hud(bowlScore(rolls),frame+'/10','SLINGSHOT','往後斜拉 · 拉左向右，拉右向左');}
 function throwShot(strength){if(!allowed('release')||!lockedShot)return;const drift=pullHeading;gesture=null;chosenShot={strength:clamp(strength,0,1),spinValue:previewSpin(),release:0,drift};phase='approach';flowAge=0;lock(true);action.textContent='投球中…';guide.visible=false;pullOverlay.style.display='none';pullHint.style.display='none';setMeter(chosenShot.strength);hud(bowlScore(rolls),frame+'/10','RELEASE','力量 '+Math.round(chosenShot.strength*100)+'% · '+(shotVelocity(chosenShot.strength,lockedShot.mass)*3.6).toFixed(1)+' km/h');}
 pickBtns.forEach(btn=>btn.addEventListener('click',()=>{if(phase==='select')action.textContent='取球 · '+choices[selected].lb+' lb';}));
 function advance(){recordDelivery();fullScore.style.display='none';
 if(frameDone(inFrame,frame)){
  const next=nextTurn(activeBowler,competitors.length,frame);if(next.done){endMatch();return;}
  frame=next.frame;activateBowler(next.index);rack();
 }else if(needsRack(inFrame,frame))rack();
 ready();}
 function launch(strength,spinValue,release,drift=0){
  if(!allowed('launch')||!lockedShot)return;
  hasBall=false;pickupTaken=false;
  strength=clamp(strength,0,1);hook=clamp(spinValue,-1,1)*choices[selected].spin;releaseHeight=clamp(release,0,.8);
  ball.position.set(lockedShot.station*1.24,R+.055+releaseHeight,6.82);ball.visible=true;ball.rotation.set(0,0,0);
  const heading=lockedShot.angle*Math.PI/36+clamp(drift,-Math.PI/10,Math.PI/10);const speed=shotVelocity(strength,lockedShot.mass);
  shotTrace=[[lockedShot.station*1.24,6.82]];traceTime=0;shotSpeed=(speed*3.6).toFixed(1);vx=Math.sin(heading)*speed;vz=-Math.cos(heading)*speed;vertical=releaseHeight>0?.35:0;
  phase='roll';age=0;guttered=false;gutterSide=0;inPit=false;pitAge=0;knocked=0;follow=.65;lock(true);guide.visible=false;replayFrames=[];replayTime=0;replayNext=0;impactTime=-1;replayPlayed=false;recordReplay(true);
  feedback=(strength*100|0)+'% · '+degrees(heading)+'° · '+(hook>.18?'右旋':hook<-.18?'左旋':'直球')+(releaseHeight>.25?' · 放手偏早':'');
  hud(bowlScore(rolls),frame+'/10','ROLL',feedback);sound(160,.055);
 }
 function renderPull(g){const rect=$('game').getBoundingClientRect(),x=g.x-rect.left,y=g.y-rect.top,dx=g.dx||0,dy=g.dy||0;powerFloat.style.display='block';powerFloat.style.left=clamp(x+dx*.5,95,Math.max(95,rect.width-95))+'px';powerFloat.style.top=Math.max(46,y-20)+'px';powerFloat.textContent=Math.round(charge*100)+'% · '+degrees(previewHeading())+'° · '+spinLabel(previewSpin());anchor.style.left=x+'px';anchor.style.top=y+'px';handle.style.left=(x+dx)+'px';handle.style.top=(y+dy)+'px';tether.style.left=x+'px';tether.style.top=(y-2)+'px';tether.style.width=Math.hypot(dx,dy)+'px';tether.style.height=(4-charge*1.5)+'px';tether.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';handle.style.borderColor=charge>.85?'#ffd08a':'#dcfaff';}
 canvas.addEventListener('pointerdown',e=>{if(characterPicking||!hasBall)return;if(allowed('adjust')&&!setupDrag&&e.isPrimary&&e.button===0){e.preventDefault();setupDrag={id:e.pointerId,x:e.clientX,station,angle};try{canvas.setPointerCapture(e.pointerId);}catch{}return;}if(!allowed('pull')||gesture||!e.isPrimary||e.button!==0)return;e.preventDefault();unlock();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,valid:false,range:Math.max(65,Math.min(190,canvas.clientHeight*.25,Math.max(65,canvas.clientHeight-e.clientY+canvas.getBoundingClientRect().top-20)))};phase='pull';charge=0;pullHeading=0;pullSpin=0;pullHint.style.display='none';pullOverlay.style.display='block';action.disabled=true;try{canvas.setPointerCapture(e.pointerId);}catch{}renderPull(gesture);hud(bowlScore(rolls),frame+'/10','PULL','向後斜拉 · 長度決定力量，偏移決定方向');});
 function sample(e){if(!hasBall)return;if(setupDrag?.id===e.pointerId&&allowed('adjust')){const dx=(e.clientX-setupDrag.x)/Math.max(80,canvas.clientWidth*.34);if(setupStep==='position'){station=clamp(setupDrag.station+dx,-1,1);aimEl.value=Math.round(station*100);}else{angle=clamp(setupDrag.angle+dx,-1,1);angleEl.value=Math.round(angle*100);}syncDirect();return;}if(!allowed('release')||!gesture||gesture.id!==e.pointerId)return;const pull=elasticPull(e.clientX-gesture.x,e.clientY-gesture.y,gesture.range);gesture.dx=pull.x;gesture.dy=pull.y;gesture.valid=pull.valid;charge=pull.strength;pullHeading=pull.heading;pullSpin=pull.spin;setMeter(charge);renderPull(gesture);$('message').textContent='力量 '+Math.round(charge*100)+'% · 角度 '+degrees(previewHeading())+'°';}
 canvas.addEventListener('pointermove',sample);
 canvas.addEventListener('pointerup',e=>{if(setupDrag?.id===e.pointerId){sample(e);setupDrag=null;return;}if(!gesture||gesture.id!==e.pointerId)return;sample(e);if(!gesture.valid||charge<.035){resetPull();return;}throwShot(charge);});
 function resetPull(){gesture=null;charge=0;pullHeading=0;pullSpin=0;if(!hasBall)return;phase='armed';setMeter(0);pullOverlay.style.display='none';pullHint.style.display='none';action.disabled=false;hud(bowlScore(rolls),frame+'/10','SLINGSHOT','向後拉，再放開');}
 function cancel(e){if(setupDrag?.id===e.pointerId)setupDrag=null;if(gesture&&gesture.id===e.pointerId)resetPull();}
 canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);
 function topple(q,ix,iz){if(q.fallen)return;q.fallen=true;knocked++;if(impactTime<0){impactTime=replayTime;crowdCheer(.38,1.35);}q.axis.set(-iz,0,ix);if(q.axis.lengthSq()<.001)q.axis.set(1,0,0);q.axis.normalize();sound(410+knocked*13,.045);}
 function enterPit(){if(inPit)return;inPit=true;pitAge=0;vertical=Math.min(0,vertical);vz=-Math.min(5.2,Math.max(2.1,Math.abs(vz)));hook=0;}
 function settleOnSurface(p,dt,impact){const ground=supportAt(p);vertical-=9.81*dt;p.y+=vertical*dt;if(p.y<=ground){const down=vertical;p.y=ground;vertical=down<-.8?-down*.12:0;if(down<-.8&&impact)sound(impact,.05);}}
 function step(dt){
  age+=dt;
  if(phase==='roll'){
   const p=ball.position,dist=Math.max(0,6.82-p.z);
   if(!inPit&&p.z<=PIT_ENTRY&&vz<0)enterPit();
   if(inPit){
    pitAge+=dt;vx*=Math.exp(-5*dt);vz=-Math.max(2.1,Math.abs(vz)*Math.exp(-.38*dt));
    p.x=clamp(p.x+vx*dt,-BOWL_RETURN.maxCenter,BOWL_RETURN.maxCenter);p.z+=vz*dt;
    settleOnSurface(p,dt,95);
   }else if(!guttered){
    const ground=supportAt(p);
    [vx,vz]=laneMotion(vx,vz,dist,p.y<=ground+.008?hook:0,dt,p.x,p.z);
    p.x+=vx*dt;p.z+=vz*dt;
    if(courseMode==='challenge')for(const q of obstacleList)collideObstacle(p,q);
    if(Math.abs(p.x)>LANE-R*.30){
     guttered=true;gutterSide=Math.sign(p.x)||1;hook=0;feedback='GUTTER · 洗溝';
     p.x=clamp(p.x,-BOWL_RETURN.maxCenter,BOWL_RETURN.maxCenter);vx=clamp(vx,-2.4,2.4);vz=-Math.max(1.2,Math.abs(vz));sound(115,.035);
    }
    settleOnSurface(p,dt,115);
   }else{
    // Damped lateral motion into the channel center. Keep the sphere within the outer wall.
    const targetX=gutterSide*BOWL_RETURN.channelX;
    vx+=(64*(targetX-p.x)-16*vx)*dt;
    const nextX=p.x+vx*dt;p.x=clamp(nextX,-BOWL_RETURN.maxCenter,BOWL_RETURN.maxCenter);
    if(nextX!==p.x)vx=0;
    vz=-Math.max(1.2,Math.abs(vz)*Math.exp(-.16*dt));p.z+=vz*dt;
    settleOnSurface(p,dt,105);
   }
   ball.rotation.x+=vz*dt/R;ball.rotation.z-=vx*dt/R;if(!guttered)ball.rotation.y+=hook*dt*2.3;
   if(!inPit&&!guttered&&p.y<R+.28)for(const q of pins){if(q.removed)continue;const dx=q.p.position.x-p.x,dz=q.p.position.z-p.z,d=Math.hypot(dx,dz),min=R+PR;if(d>=min||d<.0001)continue;
    const nx=dx/d,nz=dz/d,approach=(vx-q.vx)*nx+(vz-q.vz)*nz;if(approach<=0)continue;
    const impulse=impactSpeed(approach,BALL_MASS,PIN_MASS,.27),dv=impulse/PIN_MASS;q.vx+=nx*dv;q.vz+=nz*dv;vx-=nx*impulse/BALL_MASS;vz-=nz*impulse/BALL_MASS;const correction=Math.max(0,min-d-.002)*.85;p.x-=nx*correction*PIN_MASS/(BALL_MASS+PIN_MASS);p.z-=nz*correction*PIN_MASS/(BALL_MASS+PIN_MASS);q.p.position.x+=nx*correction*BALL_MASS/(BALL_MASS+PIN_MASS);q.p.position.z+=nz*correction*BALL_MASS/(BALL_MASS+PIN_MASS);if(dv>.58)topple(q,nx,nz);
   }
   p.x=clamp(p.x,-BOWL_RETURN.maxCenter,BOWL_RETURN.maxCenter);p.y=Math.max(p.y,supportAt(p));
   if(!inPit&&p.z<=PIT_ENTRY&&vz<0)enterPit();
   if((inPit&&p.z<=PIT_EXIT)||(!inPit&&(p.z>7.15||(!guttered&&(age>25||Math.hypot(vx,vz)<.12))))){if(p.z>DECK+.6&&!guttered)feedback=obstacleHits?'BLOCKED · 障礙阻擋':'SHORT · 力量不足，球未抵達球瓶';phase='settle';age=0;if(inPit)ball.visible=false;}
  }
  if(phase!=='roll'&&phase!=='settle')return;
  for(const q of pins){if(q.removed)continue;q.p.position.x+=q.vx*dt;q.p.position.z+=q.vz*dt;const damp=Math.exp(-(q.fallen?2.1:4.2)*dt);q.vx*=damp;q.vz*=damp;if(q.fallen){q.tilt=Math.min(Math.PI*.49,q.tilt+dt*(3.2+Math.hypot(q.vx,q.vz)*.18));q.p.quaternion.setFromAxisAngle(q.axis,q.tilt);}}
  for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){
   const a=pins[i],b=pins[j];if(a.removed||b.removed||Math.abs(a.p.position.y-b.p.position.y)>.32)continue;const dx=b.p.position.x-a.p.position.x,dz=b.p.position.z-a.p.position.z,d=Math.hypot(dx,dz),limit=.30+.13*Math.max(Math.sin(a.tilt),Math.sin(b.tilt));if(d>=limit||d<.00001)continue;const nx=dx/d,nz=dz/d,approach=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;const sep=Math.max(0,limit-d-.004)*.40;a.p.position.x-=nx*sep;a.p.position.z-=nz*sep;b.p.position.x+=nx*sep;b.p.position.z+=nz*sep;if(approach<=.04)continue;const impulse=impactSpeed(approach,PIN_MASS,PIN_MASS,(a.fallen||b.fallen)?.23:.43),dv=impulse/PIN_MASS;a.vx-=nx*dv;a.vz-=nz*dv;b.vx+=nx*dv;b.vz+=nz*dv;if(dv>.50){topple(a,-nx,-nz);topple(b,nx,nz);}
  }
  for(const q of pins){if(q.removed)continue;if(q.p.position.z<PIT_ENTRY){topple(q,q.vx,q.vz);q.p.position.y=Math.max(pitFloorAt(q.p.position.z)+.035,q.p.position.y-2.8*dt);q.p.position.x=clamp(q.p.position.x,-1.95,1.95);q.vz=Math.min(q.vz,-1.1);if(q.p.position.z<-17.15){q.removed=true;q.p.visible=false;}}else if(Math.abs(q.p.position.x)>1.7){topple(q,q.vx,q.vz);q.p.position.x=clamp(q.p.position.x,-2.25,2.25);q.vx=q.vz=0;}}
  if(phase==='settle'&&(age>3.0||(age>1.25&&pins.every(q=>q.removed||Math.hypot(q.vx,q.vz)<.13)))){phase='result';age=0;const result=knocked===10?'STRIKE!':pins.every(q=>q.fallen)?'SPARE!':guttered?'GUTTER':knocked+' PINS';recordDelivery();hud(frameLedger(frames).total,frame+'/10',result,feedback);if(result==='STRIKE!'||result==='SPARE!')sound(760,.06);if(knocked>0)crowdCheer(result==='STRIKE!'?1:result==='SPARE!'?.90:.35+knocked*.045,2.5);}
 }
 // Snapshot only transforms, never re-run scoring or physics during a replay.
 function snapshot(){const values=[ball.position.x,ball.position.y,ball.position.z,ball.quaternion.x,ball.quaternion.y,ball.quaternion.z,ball.quaternion.w,ball.visible?1:0];for(const q of pins)values.push(q.p.position.x,q.p.position.y,q.p.position.z,q.p.quaternion.x,q.p.quaternion.y,q.p.quaternion.z,q.p.quaternion.w,q.p.visible?1:0);for(const q of obstacleList)values.push(q.g.position.x,q.g.position.y,q.rotor?.rotation.y??0,q.swing?.rotation.z??0,q.left?.position.x??0,q.right?.position.x??0);return {t:replayTime,v:Float32Array.from(values)};}
 function recordReplay(force=false){if(force||replayTime+1e-6>=replayNext){replayFrames.push(snapshot());replayNext=replayTime+1/30;}}
 const replayQ0=new T.Quaternion(),replayQ1=new T.Quaternion();
 function applySnapshot(a,b,u){let k=0;function object(o){const v=a.v,w=b.v;o.position.set(v[k]+(w[k]-v[k])*u,v[k+1]+(w[k+1]-v[k+1])*u,v[k+2]+(w[k+2]-v[k+2])*u);replayQ0.set(v[k+3],v[k+4],v[k+5],v[k+6]);replayQ1.set(w[k+3],w[k+4],w[k+5],w[k+6]);o.quaternion.copy(replayQ0).slerp(replayQ1,u);o.visible=(u<.5?v[k+7]:w[k+7])>.5;k+=8;}object(ball);for(const q of pins)object(q.p);for(const q of obstacleList){const val=i=>a.v[k+i]+(b.v[k+i]-a.v[k+i])*u;q.g.position.x=val(0);q.g.position.y=val(1);if(q.rotor)q.rotor.rotation.y=val(2);if(q.swing)q.swing.rotation.z=val(3);if(q.left){q.left.position.x=val(4);q.right.position.x=val(5);}k+=6;}}
 function playbackAt(t){let lo=0,hi=replayFrames.length-1;t=clamp(t,replayFrames[0].t,replayFrames[hi].t);while(hi-lo>1){const m=(hi+lo)>>1;if(replayFrames[m].t<=t)lo=m;else hi=m;}const a=replayFrames[lo],b=replayFrames[hi];applySnapshot(a,b,clamp((t-a.t)/Math.max(.00001,b.t-a.t),0,1));}
 function beginReplay(){if(isCPU()||replayPlayed||knocked<=0||replayFrames.length<2)return false;replayPlayed=true;replayFinal=snapshot();replayAge=0;replayPart=-1;phase='replay';avatar.visible=false;guide.visible=false;arrows.visible=false;lastResult='';replayHUD.style.display='block';replaySkip.style.display='block';resultPop.style.display='none';fullScore.style.display='none';return true;}
 function endReplay(){if(replayFinal)applySnapshot(replayFinal,replayFinal,0);replayHUD.style.display='none';replaySkip.style.display='none';phase='result';age=.65;acc=0;replayFinal=null;scorecard();fullScore.style.display='block';}
 function updateReplay(dt){replayAge+=dt;const d0=REPLAY_DUR[0],d1=REPLAY_DUR[1],d2=REPLAY_DUR[2],hit=Math.max(0,impactTime),end=replayFrames[replayFrames.length-1].t;
  const part=replayAge<d0?0:replayAge<d0+d1?1:2;if(replayAge>=d0+d1+d2){endReplay();return;}
  const local=replayAge-(part===0?0:part===1?d0:d0+d1),u=clamp(local/REPLAY_DUR[part],0,1);
  if(part!==replayPart){replayPart=part;replayHUD.textContent='REPLAY';if(part===2)crowdCheer(knocked===10?1:.45+knocked*.045,2.1);}
  if(part===0){const from=Math.max(0,hit-3.2),to=Math.min(end,hit+.22);playbackAt(from+(to-from)*u);const p=ball.position;camera.position.set(3.05,1.85,clamp(p.z+1.05,-12,8));camera.lookAt(p.x,.35,p.z-.45);}
  else if(part===1){const from=Math.max(0,hit-.36),to=Math.min(end,hit+3.1);playbackAt(from+(to-from)*u);camera.position.set(2.6,1.75,-8.65-.55*u);camera.lookAt(0,.40,-11.75);}
  else{if(replayFinal)applySnapshot(replayFinal,replayFinal,0);camera.position.set(5.2+.30*u,2.45,-4.5+1.1*u);camera.lookAt(10.0,2.30,-4.1+1.1*u);}
  championship.updateCrowd(dt,true);championship.updateMedia();
 }
 const ghostMaterials=[];avatar.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;ghostMaterials.push(o.material);}});let lastGhost=null;
 rack();ready();cameraAt(0,3.05,15.15,0,1.05,4.5);
 // Responsive premium tournament lobby; same match configuration and roster as gameplay.
 gameRoot.classList.add('bowl-choosing');
 const picker=document.createElement('section');picker.className='bowl-lobby';picker.setAttribute('role','dialog');picker.setAttribute('aria-modal','true');picker.setAttribute('aria-label','保齡球賽事設定');gameRoot.append(picker);
 const lobbyStyle=document.createElement('style');lobbyStyle.textContent=`
 .bowling-direct-v7 .bowl-lobby{position:absolute;inset:0;z-index:25;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:max(9px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(9px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:radial-gradient(ellipse at 85% 0%,#315a7185 0%,transparent 52%),linear-gradient(125deg,#07121eed,#10263ce0 57%,#0b1929f5);color:#edf5fb;font-family:system-ui,-apple-system,BlinkMacSystemFont,sans-serif;touch-action:pan-y}
 .bowl-lobby *{box-sizing:border-box}
 .bowl-lobby .bl-panel{width:min(100%,940px);height:min(100%,720px);min-height:0;display:flex;flex-direction:column;overflow:hidden;border:1px solid #bad6ed35;border-radius:24px;background:linear-gradient(140deg,#102236f7,#0b192af5);box-shadow:0 25px 90px #0209128c}
 .bowl-lobby .bl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 19px 12px;border-bottom:1px solid #b8d7f019;flex:none}
 .bowl-lobby .bl-brand{font-size:10px;font-weight:900;letter-spacing:.19em;color:#bfe8ee}.bowl-lobby .bl-brand span{color:#8197ad;font-weight:650;letter-spacing:.12em;margin-left:8px}
 .bowl-lobby .bl-back{color:#ccdfed;text-decoration:none;font-size:11px;padding:7px 11px;border:1px solid #a5c4df35;border-radius:99px;white-space:nowrap;background:#ffffff06}
 .bowl-lobby .bl-body{flex:1;min-height:0;overflow:auto;padding:15px 19px 18px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;gap:20px;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#54768c transparent}
 .bowl-lobby .bl-side{display:grid;gap:14px;min-width:0}
 .bowl-lobby .bl-hero{display:flex;align-items:center;min-height:112px;position:relative;overflow:hidden;border-radius:17px;padding:15px 14px;background:radial-gradient(ellipse at 80% 15%,#3f687d 0%,#21415b 35%,#152e43 76%);border:1px solid #91bad248}
 .bowl-lobby .bl-hero-copy{position:relative;z-index:1}.bowl-lobby .bl-kicker{font-size:9px;color:#f3d898;font-weight:850;letter-spacing:.18em}
 .bowl-lobby .bl-title{font-size:clamp(27px,4vw,43px);font-weight:950;letter-spacing:-.045em;line-height:1;margin:6px 0 4px}.bowl-lobby .bl-subtitle{font-size:11px;color:#c2d8e8;line-height:1.4}
 .bowl-lobby .bl-hero svg{width:44%;height:100%;position:absolute;right:0;top:0;opacity:.9;pointer-events:none}
 .bowl-lobby .bl-section{min-width:0;display:grid;gap:8px}
 .bowl-lobby .bl-section-title{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:850;color:#dbeaf3;letter-spacing:.035em}
 .bowl-lobby .bl-section-title small{font-size:9px;font-weight:700;color:#819bb1;letter-spacing:.1em}
 .bowl-lobby .bl-num{color:#90baca;font-size:10px;font-weight:850;margin-right:6px}
 .bowl-lobby .bl-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 .bowl-lobby button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
 .bowl-lobby .bl-option{position:relative;text-align:left;display:flex;align-items:center;gap:9px;min-width:0;min-height:63px;padding:9px;background:linear-gradient(140deg,#233b52a6,#15283b);border:1px solid #9fbad52b;border-radius:12px;color:#eef6ff;touch-action:pan-y;transition:border-color .15s,background .15s,transform .15s}
 .bowl-lobby .bl-option:active,.bowl-lobby .bl-character:active{transform:scale(.98)}
 .bowl-lobby .bl-option[aria-pressed=true]{border-color:#94d1d9;background:linear-gradient(135deg,#244c5c,#193446);box-shadow:inset 0 0 0 1px #94d1d93b}
 .bowl-lobby .bl-option[aria-pressed=true]::after{content:'✓';position:absolute;right:7px;top:5px;font-size:10px;color:#a4f1dc;font-weight:900}
 .bowl-lobby .bl-icon{flex:none;width:31px;height:31px;display:grid;place-items:center;border-radius:9px;color:#a7d8e5;background:#95bfd218;border:1px solid #9ac3d129}.bowl-lobby .bl-icon svg{width:22px;height:22px}
 .bowl-lobby .bl-option strong{display:block;font-size:14px;font-weight:900;line-height:1.2}.bowl-lobby .bl-option small{display:block;font-size:10px;color:#9fb8ca;margin-top:4px;line-height:1.25}
 .bowl-lobby .bl-character-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:7px}
 .bowl-lobby .bl-character{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:5px;border-radius:11px;border:1px solid #96b3ce30;color:#dcebf6;background:#172d42;touch-action:pan-y}
 .bowl-lobby .bl-character[aria-pressed=true]{border-color:#98e1d3;background:#254c53;box-shadow:inset 0 0 0 1px #98e1d344}.bowl-lobby .bl-character[aria-pressed=true]::after{content:'✓';position:absolute;top:5px;right:5px;display:grid;place-items:center;background:#a3ebd6;color:#153c3b;width:16px;height:16px;border-radius:50%;font-size:10px;font-weight:900}
 .bowl-lobby .bl-portrait{display:grid;place-items:center;overflow:hidden;border-radius:8px;width:100%;aspect-ratio:1.1;background:radial-gradient(ellipse at 50% 25%,#37556c,#14263b);font-weight:900;font-size:21px;color:#a7c4d8}.bowl-lobby .bl-portrait img{width:100%;height:100%;object-fit:contain}
 .bowl-lobby .bl-character-name{font-size:10px;font-weight:750;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .bowl-lobby .bl-selected{display:flex;align-items:center;gap:11px;padding:10px;border:1px solid #83b8c244;background:linear-gradient(135deg,#213e4e,#162b3e);border-radius:14px;min-height:72px}
 .bowl-lobby .bl-selected .bl-portrait{width:56px;height:56px;flex:none;aspect-ratio:auto}.bowl-lobby .bl-selected-name{font-size:17px;font-weight:900;margin-top:3px;line-height:1.15}.bowl-lobby .bl-status{font-size:10px;color:#9bbacb;margin-top:4px;line-height:1.35}.bowl-lobby .bl-selected-tag{margin-left:auto;font-size:9px;font-weight:850;color:#a7e5d5;white-space:nowrap}
 .bowl-lobby .bl-foot{flex:none;display:flex;gap:14px;align-items:center;justify-content:space-between;padding:12px 19px;border-top:1px solid #b8d7f024;background:#0d1d2d}
 .bowl-lobby .bl-summary{font-size:11px;font-weight:700;color:#a9c1d2;min-width:0;line-height:1.55}.bowl-lobby .bl-summary strong{color:#edf8fc;font-size:13px}
 .bowl-lobby .bl-start{flex:none;min-height:46px;min-width:174px;padding:11px 20px;border-radius:12px;border:1px solid #c1ede5;background:linear-gradient(130deg,#d3f4e9,#92d0d1);color:#142f3c;font-size:15px;font-weight:950;box-shadow:0 5px 20px #69c7c233;touch-action:manipulation}.bowl-lobby .bl-start:disabled{opacity:.42;cursor:default;box-shadow:none}
 @media(max-width:620px){.bowl-lobby .bl-panel{height:100%;border-radius:19px}.bowl-lobby .bl-head{padding:10px 12px}.bowl-lobby .bl-body{grid-template-columns:1fr;gap:14px;padding:10px 12px 15px}.bowl-lobby .bl-side{gap:11px}.bowl-lobby .bl-hero{min-height:84px;padding:10px 12px}.bowl-lobby .bl-title{font-size:28px}.bowl-lobby .bl-option{min-height:52px;padding:7px;gap:7px}.bowl-lobby .bl-option strong{font-size:13px}.bowl-lobby .bl-option small{font-size:9px;margin-top:3px}.bowl-lobby .bl-icon{width:27px;height:27px}.bowl-lobby .bl-character-grid{grid-template-columns:repeat(auto-fill,minmax(61px,1fr));gap:5px}.bowl-lobby .bl-foot{padding:9px 12px;gap:8px}.bowl-lobby .bl-start{min-width:120px;min-height:44px;padding:8px 12px;font-size:14px}.bowl-lobby .bl-summary{font-size:10px}.bowl-lobby .bl-summary strong{font-size:12px}}
 @media(max-height:520px) and (min-width:621px){.bowl-lobby .bl-head{padding:8px 14px}.bowl-lobby .bl-body{padding:9px 14px;gap:14px}.bowl-lobby .bl-hero{min-height:76px}.bowl-lobby .bl-title{font-size:26px}.bowl-lobby .bl-side{gap:8px}.bowl-lobby .bl-option{min-height:50px}.bowl-lobby .bl-foot{padding:8px 14px}}
 `;document.head.append(lobbyStyle);
 const make=(tag,cls,parent,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;if(parent)parent.append(el);return el;};
 const panel=make('div','bl-panel',picker),head=make('div','bl-head',panel),brand=make('div','bl-brand',head,'OR SPORT');make('span','',brand,'/ ORCHID');
 const lobbyBack=make('a','bl-back',head,'‹ 運動大廳');lobbyBack.href='./';
 const body=make('div','bl-body bowl-roster-scroll',panel),lobbyLeft=make('div','bl-side',body),lobbyRight=make('div','bl-side',body);
 const hero=make('div','bl-hero',lobbyLeft);hero.innerHTML='<div class="bl-hero-copy"><div class="bl-kicker">INTERNATIONAL FINALS</div><div class="bl-title">BOWLING</div><div class="bl-subtitle">保齡球 · 賽事準備中心</div></div><svg viewBox="0 0 180 120" fill="none" aria-hidden="true"><defs><linearGradient id="blPin" x2="1" y2="1"><stop stop-color="#f1f7fb"/><stop offset="1" stop-color="#8199ad"/></linearGradient><radialGradient id="blBall" cx=".3" cy=".25" r=".8"><stop stop-color="#8ed6dc"/><stop offset=".55" stop-color="#366b81"/><stop offset="1" stop-color="#14344b"/></radialGradient></defs><path d="M2 117L83 13M44 120L115 13M87 120L147 13M130 120L177 34" stroke="#a6d7e5" stroke-opacity=".18" stroke-width="1.5"/><g transform="translate(117 9) rotate(13)"><path d="M12 3C1 3 0 17 6 25C12 36 0 45 0 61C0 75 24 75 24 61C24 45 12 36 18 25C24 17 23 3 12 3Z" fill="url(#blPin)"/><path d="M6 26H18M8 31H16" stroke="#a64a55" stroke-width="3"/></g><g transform="translate(148 30) rotate(27)"><path d="M12 3C1 3 0 17 6 25C12 36 0 45 0 61C0 75 24 75 24 61C24 45 12 36 18 25C24 17 23 3 12 3Z" fill="url(#blPin)"/><path d="M6 26H18M8 31H16" stroke="#a64a55" stroke-width="3"/></g><ellipse cx="97" cy="111" rx="48" ry="8" fill="#071526" opacity=".55"/><circle cx="96" cy="77" r="38" fill="url(#blBall)" stroke="#bce9ed" stroke-opacity=".5"/><g fill="#112d42"><ellipse cx="85" cy="56" rx="5" ry="4"/><ellipse cx="98" cy="53" rx="5" ry="4"/><ellipse cx="93" cy="68" rx="6" ry="5"/></g><path d="M63 87C76 107 111 117 128 87" stroke="#d5f5f2" stroke-opacity=".35" stroke-width="1.5"/></svg>';
 function section(parent,num,label,en){const root=make('section','bl-section',parent),h=make('div','bl-section-title',root),name=make('span','',h);make('span','bl-num',name,num);name.append(document.createTextNode(label));make('small','',h,en);return root;}
 const iconPaths={solo:'<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',duel:'<circle cx="6" cy="8" r="3"/><circle cx="18" cy="8" r="3"/><path d="M1 20v-2a5 5 0 0 1 10 0v2m2 0v-2a5 5 0 0 1 10 0v2M10 3l4 4m0-4-4 4"/>',team:'<circle cx="5" cy="6" r="2.5"/><circle cx="11" cy="6" r="2.5"/><circle cx="17" cy="6" r="2.5"/><path d="M1 17v-2a4 4 0 0 1 8 0v2m0 3v-3a4 4 0 0 1 8 0v3m0-3v-2a4 4 0 0 1 6 0v2"/>',olympic:'<path d="M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H3v2a5 5 0 0 0 5 5m8-7h5v2a5 5 0 0 1-5 5m-4 2v5m-5 2h10"/>',classic:'<path d="M4 21 10 3h4l6 18M8 16h8"/><circle cx="12" cy="19" r="2"/>',challenge:'<path d="m2 19 5-9 5 6 5-12 5 15M3 22h18"/>'};
 function option(root,id,label,desc){const btn=make('button','bl-option',root);btn.type='button';btn.setAttribute('aria-pressed','false');const icon=make('span','bl-icon',btn);icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[id]+'</svg>';const copy=make('span','',btn);make('strong','',copy,label);make('small','',copy,desc);return btn;}
 const matchGrid=make('div','bl-grid',section(lobbyLeft,'01','比賽模式','MATCH FORMAT')),matchButtons=new Map();
 const matchDescriptions={solo:'個人十局挑戰',duel:'與一名 AI 對戰',team:'藍隊 vs 紅隊 · AI',olympic:'四人獎牌爭奪戰'};
 for(const [id,label] of matchModes){const btn=option(matchGrid,id,label,matchDescriptions[id]);matchButtons.set(id,btn);btn.onclick=()=>{matchMode=id;refreshLobby();};}
 const modes=make('div','bl-grid',section(lobbyLeft,'02','球道類型','LANE TYPE')),modeButtons=new Map();
 for(const [id,label,desc] of [['classic','標準球道','經典十瓶'],['challenge','障礙球道','十級地形挑戰']]){const btn=option(modes,id,label,desc);modeButtons.set(id,btn);btn.onclick=()=>{courseMode=id;setupCourse();refreshLobby();};}
 try{const saved=localStorage.getItem('orSportBowlingMode');if(modeButtons.has(saved))courseMode=saved;const savedMatch=localStorage.getItem('orSportBowlingMatch');if(matchButtons.has(savedMatch))matchMode=savedMatch;}catch{}
 const query=new URLSearchParams(location.search),requestedMode=query.get('mode'),requestedMatch=query.get('match');if(modeButtons.has(requestedMode))courseMode=requestedMode;if(matchButtons.has(requestedMatch))matchMode=requestedMatch;
 const characters=section(lobbyRight,'03','選擇選手','ATHLETE SELECT'),selectedCard=make('div','bl-selected',characters),selectedPic=make('div','bl-portrait',selectedCard,'–'),selectedCopy=make('div','',selectedCard),selectedName=make('div','bl-selected-name',selectedCopy,'選擇你的角色'),sub=make('div','bl-status',selectedCopy,'載入 ORCHID 角色庫中…');make('span','bl-selected-tag',selectedCard,'PLAYER 01');
 const rosterGrid=make('div','bl-character-grid',characters);
 const footer=make('div','bl-foot',panel),summary=make('div','bl-summary',footer),summaryMain=make('strong','',summary),summarySub=make('div','',summary);
 const startBtn=make('button','bl-start',footer,'開始比賽  ›');startBtn.type='button';startBtn.disabled=true;
 let chosenCharacter='',danceModule=null;const buttons=new Map();
 function refreshLobby(){for(const [k,el] of modeButtons)el.setAttribute('aria-pressed',String(k===courseMode));for(const [k,el] of matchButtons)el.setAttribute('aria-pressed',String(k===matchMode));summaryMain.textContent=matchLabel()+' · '+(courseMode==='classic'?'標準球道':'障礙球道');summarySub.textContent='10 局 · '+(matchMode==='solo'?'1 位選手':matchMode==='duel'?'2 位選手':'4 位選手')+(chosenCharacter?' · '+characterName:'');}
 function portraitInto(pic,entry,lazy=false){pic.replaceChildren();pic.textContent=entry.name.slice(0,1);if(entry.portrait||entry.id==='xuweini'){const img=document.createElement('img');img.src=sharedPortrait(entry.id);img.alt='';if(lazy)img.loading='lazy';img.onerror=()=>{img.remove();pic.textContent=entry.name.slice(0,1);};pic.replaceChildren(img);}}
 function setChoice(entry){chosenCharacter=entry.id;characterName=entry.name;buttons.forEach((btn,id)=>btn.setAttribute('aria-pressed',String(id===entry.id)));selectedName.textContent=entry.name;portraitInto(selectedPic,entry);sub.textContent='已選擇 · ORCHID 角色庫';startBtn.disabled=false;refreshLobby();}
 async function loadCharacters(){try{
  danceModule=await import('../ball/dance-avatars.js?v=pedestrian-4&sheepV5=1');let remembered='';try{remembered=getSelected()||'';}catch{}
  for(const entry of danceModule.danceRoster){const btn=make('button','bl-character',rosterGrid);btn.type='button';btn.setAttribute('aria-label',entry.name);btn.setAttribute('aria-pressed','false');const pic=make('div','bl-portrait',btn);portraitInto(pic,entry,true);make('span','bl-character-name',btn,entry.name);btn.onclick=()=>setChoice(entry);buttons.set(entry.id,btn);}
  const entry=danceModule.danceRoster.find(e=>e.id===remembered)||danceModule.danceRoster[0];if(!entry)throw Error('角色名單為空');setChoice(entry);
 }catch(err){console.warn('Bowling character library',err);sub.textContent='角色載入失敗，請檢查網路後重新開始。';startBtn.disabled=true;}}
 setupCourse();refreshLobby();
 startBtn.onclick=()=>{if(!danceModule||!chosenCharacter)return;startBtn.disabled=true;try{
  const candidate=danceModule.createDanceAvatar(chosenCharacter);if(!candidate?.visual)throw Error('角色模型未建立');
  const old=[...avatar.children];for(const node of old)node.visible=false;
  candidate.visual.rotation.y=Math.PI;avatar.add(candidate.visual);dancePlayer=candidate;
   const roster=danceModule.danceRoster.filter(e=>e.id!==chosenCharacter).slice();for(let i=roster.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[roster[i],roster[j]]=[roster[j],roster[i]];}
   const count=matchMode==='solo'?1:matchMode==='duel'?2:4;const entries=[{id:chosenCharacter,name:characterName},...roster.slice(0,count-1)];if(entries.length!==count)throw Error('Not enough distinct competitors');competitors=entries.map((e,i)=>({id:e.id,name:e.name,cpu:i!==0,team:i<2?0:1,rig:i===0?candidate:null,frames:Array.from({length:10},()=>[]),rolls:[]}));frames=competitors[0].frames;rolls=competitors[0].rolls;inFrame=frames[0].slice();activeBowler=0;
  avatar.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(candidate.visual);const dimensions=bounds.getSize(V());bodyHalfWidth=clamp(dimensions.x*.36,.24,.64);bodyHalfDepth=clamp(dimensions.z*.36,.18,.52);
  const cloned=new Map();danceGhostMaterials=[];candidate.visual.traverse(o=>{if(!o.isMesh)return;const clone=m=>{if(!cloned.has(m)){const x=m.clone();cloned.set(m,x);danceGhostMaterials.push({m:x,opacity:x.opacity,transparent:x.transparent,depthWrite:x.depthWrite});}return cloned.get(m);};o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);});
  try{setSelected(chosenCharacter);localStorage.setItem('orSportBowlingMode',courseMode);localStorage.setItem('orSportBowlingMatch',matchMode);}catch{}
  characterPicking=false;gameRoot.classList.remove('bowl-choosing');picker.remove();unlock();activateBowler(0);playerTag.title=courseMode==='challenge'?'CHALLENGE · 障礙球道':'CLASSIC · 標準球道';ready();pose();syncDirect();
 }catch(err){console.error('Bowling avatar creation failed',err);sub.textContent='此角色暫時無法載入，請選擇其他角色。';startBtn.disabled=false;}};
 if(previewEnabled){picker.remove();gameRoot.classList.remove('bowl-choosing');avatar.visible=false;}else loadCharacters();

 let target=V(0,1.05,4.5),camPos=V();
 const smooth=x=>x*x*(3-2*x),lerp=T.MathUtils.lerp;
 return {preview(dt){updateBarrierAds();championship.updateCrowd(dt,false);championship.updateMedia();},action(){if(characterPicking||finished||isCPU())return;if(allowed('pickup')){pick();}else if(allowed('adjust')){setupDrag=null;if(setupStep==='position'){setupStep='angle';syncDirect();hud(bowlScore(rolls),frame+'/10','ANGLE','左右滑動調整出球角度');}else armSlingshot();}else if(allowed('pull')){lockedShot=null;pullHeading=0;pullSpin=0;aiming('angle');}},update(dt){
  updateBarrierAds();
  if(characterPicking){syncDirect();return;}
  if(musicPanelOpen){rollingAudio.mute();musicLevel();return;}
  musicLevel();if(phase==='replay'){rollingAudio.mute();updateReplay(dt);return;}
  flowAge+=dt;
  if(phase!=='roll')updateObstacles(dt);
  if(phase==='aiReady'){avatar.visible=true;pose();guide.visible=false;if(flowAge>.65)startCPU();
  }else if(phase==='select'){
   avatar.visible=true;const lateral=shuffle(dt);avatar.rotation.y=0;pose(0,lateral>.02?shufflePhase:0,0,false,0,0,lateral);guide.visible=true;
  }else if(phase==='pickup'){
   avatar.visible=true;const t=flowAge;
   if(t<.58){const f=smooth(clamp(t/.58,0,1));avatar.position.copy(pickupStart).lerp(V(pickupX(),0,pickupZ()),f);avatar.rotation.y=0;pose(0,f*Math.PI*4,0,false);}
   else if(t<1.14){avatar.rotation.y=0;const f=smooth(clamp((t-.58)/.56,0,1));const hand=pose(0,0,.16*f,false,.05*f,f);if(t>.84){pickupTaken=true;ball.visible=true;rackBalls[selected].visible=false;const lift=smooth(clamp((t-.84)/.30,0,1));ball.position.copy(pickupOrigin).lerp(heldCenter(hand,true),lift);ball.position.y=Math.max(ball.position.y,1.06+Math.sin(lift*Math.PI)*.10);}}
   else{const f=smooth(clamp((t-1.14)/.85,0,1));avatar.rotation.y=0;avatar.position.set(lerp(pickupX(),stanceX(),f),0,lerp(pickupZ(),startZ,f));const hand=pose(0,f*Math.PI*4,0,true);ball.position.copy(heldCenter(hand,true));if(f>=1){if(pickupTaken&&ball.visible&&!rackBalls[selected].visible){hasBall=true;aiming('position');}else{ready();}}}
  }else if(['ready','armed','pull'].includes(phase)){
   avatar.visible=true;avatar.rotation.y=0;const lateral=shuffle(dt);const pulling=phase==='pull';const hand=pose(pulling?charge*1.35:0,lateral>.02?shufflePhase:0,pulling?charge*.13:0,!pulling,0,0,lateral);ball.position.copy(heldCenter(hand,!pulling));ball.visible=true;guide.visible=true;
  }else if(phase==='approach'){
   const strength=chosenShot.strength,duration=lerp(1.1,.65,strength),f=clamp(flowAge/duration,0,1),travel=smooth(f);avatar.visible=true;avatar.rotation.y=0;avatar.position.set(stanceX(),0,lerp(startZ,7.16,travel));
   const swing=f<.36?lerp(strength*1.35,Math.max(.35,strength*1.35),f/.36):lerp(Math.max(.35,strength*1.35),-.42,(f-.36)/.64);
   const hand=pose(swing,f*Math.PI*4,smooth(clamp((f-.28)/.60,0,1))*(.82+strength*.18),false,Math.pow(f,3)*(.12+strength*.17));ball.position.copy(heldCenter(hand,false));if(f>.78){const releaseT=smooth(clamp((f-.78)/.22,0,1));const targetBall=V(station*1.24,R+.055,releaseZ);ball.position.lerp(targetBall,releaseT);if(ball.position.z>avatar.position.z-bodyHalfDepth-R-.03){ball.position.x=Math.max(ball.position.x,avatar.position.x+bodyHalfWidth+R+.035);}}
   if(f>=1){const shot=chosenShot;launch(shot.strength,shot.spinValue,shot.release,shot.drift);}
  }else{
   follow=Math.max(0,follow-dt);avatar.visible=follow>0;pose(lerp(-.50,-1.60,1-follow/.65),0,.94,false,.30);guide.visible=false;acc+=dt*(isCPU()?2.6:1);
   while(acc>=STEP){if(phase==='roll'||phase==='settle'){if(phase==='roll')updateObstacles(STEP);replayTime+=STEP;step(STEP);recordReplay(phase==='result');}else if(phase==='result'){age+=STEP;if(age>.45&&!replayPlayed&&knocked>0&&beginReplay()){acc=0;break;}if(age>(isCPU()?1.15:4.1)){for(const q of pins)if(q.fallen){q.removed=true;q.p.visible=false;}advance();acc=0;break;}}acc-=STEP;}if(phase==='replay'){rollingAudio.mute();updateReplay(0);return;}
  }
  if(phase==='roll'&&ball.visible){const p=ball.position,ground=supportAt(p);rollingAudio.update(audio,Math.hypot(vx,vz),p.y<=ground+.018&&Math.abs(vertical)<.6,inPit?'pit':guttered?'gutter':'lane',p.x);}else rollingAudio.mute();
  const positioning=!isCPU()&&hasBall&&phase==='ready'&&setupStep==='position';guide.visible=hasBall&&['ready','armed','pull'].includes(phase)&&!positioning;
  if(guide.visible){const path=predictedPath();guide.children.forEach((o,k)=>{const p=path[k];o.visible=!!p;if(p){o.position.set(p.x,.086+laneHeightAt(p.x,p.z),p.z);o.rotation.y=-p.heading;}});}
  arrows.visible=positioning;arrows.position.set(station*1.24,.085,10.0);
  if(phase!=='pull')powerFloat.style.display='none';
  const portrait=innerHeight>innerWidth;
  let tx,ty,tz,cx,cy,cz;
  // All views look down-lane from behind, never at the face or through the player.
  if(['aiReady','select','pickup','ready','armed','pull','approach'].includes(phase)||(phase==='roll'&&follow>0)){
   const aimingView=phase==='ready',offset=aimingView&&zoomed?3.55:4.65;
   cx=avatar.position.x;cy=portrait?3.22:2.72;cz=Math.min(16.65,avatar.position.z+offset);
   tx=avatar.position.x*.28;ty=.92;tz=avatar.position.z-5.9;
  }else if(phase==='roll'&&inPit){cx=ball.position.x*.58;cy=portrait?2.65:2.25;cz=-9.1;tx=ball.position.x*.65;ty=-.26;tz=-14.7;
  }else if(phase==='roll'||((phase==='settle'||phase==='result')&&ball.position.z>DECK+.6)){
   cx=ball.position.x*.45;cy=portrait?3.1:2.55;cz=clamp(ball.position.z+5.8,-5.7,13.4);tx=ball.position.x*.40;ty=.65;tz=Math.max(-13.2,ball.position.z-4.0);
  }else{cx=0;cy=portrait?3.25:2.8;cz=-5.9;tx=0;ty=.65;tz=-12;}
  camPos.set(cx,cy,cz);camera.position.lerp(camPos,Math.min(1,dt*5));if(avatar.visible)camera.position.z=Math.max(camera.position.z,avatar.position.z+2.9);target.lerp(V(tx,ty,tz),Math.min(1,dt*5));target.z=Math.min(target.z,camera.position.z-2);camera.lookAt(target);
  if(phase==='roll'){traceTime+=dt;if(traceTime>=.055){traceTime=0;shotTrace.push([ball.position.x,ball.position.z]);if(shotTrace.length>160)shotTrace.shift();}}
  const ghost=1;if(ghost!==lastGhost){lastGhost=ghost;for(const m of ghostMaterials){m.opacity=ghost;m.depthWrite=ghost===1;m.needsUpdate=true;}}
  if(dancePlayer&&ghost!==danceGhost){danceGhost=ghost;for(const a of danceGhostMaterials){a.m.opacity=a.opacity*ghost;a.m.transparent=a.transparent||ghost<1;a.m.depthWrite=a.depthWrite&&ghost===1;a.m.needsUpdate=true;}}
  syncDirect();
  championship.update(frame+'/10',$('score').textContent,$('event').textContent,frames,pins.map(q=>!q.fallen),shotSpeed,shotTrace);
  championship.updateCrowd(dt,phase==='result');championship.updateMedia();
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
 function player(side,color){const g=new T.Group();stage.add(g);let avatar=null;if(!table){try{avatar=createDanceAvatar(side===1?getSelected():opponents()[0]);g.add(avatar.visual);avatar.visual.rotation.y=side===1?Math.PI:0}catch(e){console.warn('Racket character fallback',e);sphere(.16,mat(0xdcb294),0,1.65,0,g);box(.45,.68,.27,mat(color),0,1.18,0,g)}}const paddle=new T.Group();paddle.position.set(table?0:.43,table?Y+.28:1.1,table?-side*.26:-side*.22);g.add(paddle);const face=mesh(bad?new T.TorusGeometry(.25,.026,8,24):new T.CylinderGeometry(table?.21:.23,table?.21:.23,.035,24),mat(color),0,.2,0,paddle);if(!bad)face.rotation.x=Math.PI/2;rod(V(0,-.1,0),V(0,.12,0),.034,M.dark,paddle);g.position.z=side*half*.83;return {g,paddle,avatar}}
 const human=player(1,0x376f9a),ai=player(-1,0xb65d4e);let points=[0,0],serving=1,wait=0,rallies=0,leg=null,swing=0,aiSwing=0,canHit=false;const goal=bad?21:11,reach=table?.58:bad?1.13:1,limit=W/2-.25;
 function ready(){leg=null;rallies=0;canHit=false;wait=serving===-1?.85:0;ball.position.set(serving===1?human.g.position.x:ai.g.position.x,Y+(table?.32:.95),serving*half*.78);$('action').disabled=false;$('action').classList.remove('ready');$('action').textContent=serving===1?'發球':'準備接球';hud(points.join(' : '),goal,'SERVICE',serving===1?'你發球':'AI 發球，移動接球')}
 function scorePoint(side){points[side===1?0:1]++;serving=table?((points[0]+points[1])%(Math.min(...points)>=10?1:2)===0?-serving:serving):side;leg=null;if(Math.max(...points)>=goal&&Math.abs(points[0]-points[1])>=2||bad&&Math.max(...points)>=30){finish(points.join(' : '),'單打完成 · '+(points[0]>points[1]?'WIN':'LOSS'),points[0]>points[1]);return}ready();$('event').textContent=side===1?'POINT!':'AI POINT'}
 function hit(side,serve=false){const from=ball.position.clone(),toX=clamp(side===1?-aim()*limit*.88:(Math.random()-.5)*W*.85,-limit,limit),to=V(toX,Y+(table?.29:bad?.92:.48),-side*half*.78),dur=bad?.84+(1-power())*.65:table?.80:1.04,arc=bad?2.1+power()*.8:table?.53:.85;leg={side,from,to,dur,age:0,arc,serve,curve:table?spin()*.22:pick?spin()*.16:0};rallies++;if(side===1)swing=.28;else aiSwing=.28;$('action').textContent=bad?'揮拍':table?'擊球':'回擊';$('event').textContent=serve?'SERVE':'RALLY'}
 function position(f,u){const p=f.from.clone().lerp(f.to,u);p.x+=f.curve*Math.sin(Math.PI*u);p.y+=4*f.arc*u*(1-u);if(table||pick){const b=table&&f.serve?.28:.72;let blend=Math.max(0,1-Math.abs(u-b)/.19);p.y=T.MathUtils.lerp(p.y,Y+radius,blend);if(table&&f.serve){blend=Math.max(0,1-Math.abs(u-.77)/.17);p.y=T.MathUtils.lerp(p.y,Y+radius,blend)}}return p}
 controls('左右站位',bad,!bad,false,'發球',bad?'移動到球旁，來球接近時揮拍。':pick?'簡化 rally 計分，發球和接發後需落地再回擊。':'來球在己方桌面反彈後，靠近球拍擊球。');$('scoreLabel').textContent='YOU : AI';$('roundLabel').textContent='TO';ready();cameraAt(table?3:6,table?3.8:7,table?6:12,0,Y+.4,0);
 return {action(){if(!leg){if(serving===1)hit(1,true);return}if(leg.side===-1&&canHit){hit(1);canHit=false}else if(leg.side===-1){$('message').textContent='太早或離球太遠 · 移動到落點';swing=.18}},update(dt){human.g.position.x=T.MathUtils.lerp(human.g.position.x,aim()*limit,Math.min(1,dt*12));swing=Math.max(0,swing-dt);human.paddle.rotation.x=-Math.sin(swing/.28*Math.PI)*1.8;aiSwing=Math.max(0,aiSwing-dt);ai.paddle.rotation.x=Math.sin(aiSwing/.28*Math.PI)*1.8;if(human.avatar)human.avatar.update({motionX:0,motionZ:0,act:swing,rallyAct:'return',jump:0},elapsed);if(ai.avatar)ai.avatar.update({motionX:0,motionZ:0,act:aiSwing,rallyAct:'return',jump:0},elapsed);if(finished)return;if(!leg){if(wait>0){wait-=dt;if(wait<=0)hit(-1,true)}return}const f=leg;f.age+=dt;const u=clamp(f.age/f.dur,0,1);ball.position.copy(position(f,u));ball.rotation.x+=dt*(table?16:bad?2:8);if(f.side===1){ai.g.position.x+=clamp(f.to.x-ai.g.position.x,-dt*(table?2.5:3.5),dt*(table?2.5:3.5));if(u>=.89){if(Math.abs(ai.g.position.x-ball.position.x)<reach&&Math.random()>.12)hit(-1);else scorePoint(1)}}else{const needsBounce=table||pick&&(f.serve||rallies<=2);canHit=u>(needsBounce?.80:.68)&&Math.abs(human.g.position.x-ball.position.x)<reach;$('message').textContent=canHit?'現在揮拍！':'移動到來球 · '+rallies+' 拍';$('action').classList.toggle('ready',canHit);if(u>=1){scorePoint(-1);canHit=false}}}};
}

/* Original gesture-controlled table tennis. No dependencies beyond existing Three.js. */
function tableTennisMotion(){
 initScene(false);const originalStage=[...stage.children],originalLights=[...scene.children],originalBackground=scene.background,originalFog=scene.fog;let arena;
 try{arena=buildTableTennisArena(scene,renderer,stage);for(const o of originalStage){stage.remove(o);o.geometry?.dispose()}}
 catch(e){console.warn('Detailed arena fallback',e);for(const o of [...stage.children])if(!originalStage.includes(o))stage.remove(o);for(const o of [...scene.children])if(!originalLights.includes(o))scene.remove(o);scene.background=originalBackground;scene.fog=originalFog;box(7,.025,14,mat(0x344c62),0,-.0125,0);arena={updateScore(){}};}
 const W=1.525,L=2.74,H=.76,N=.1525,R=.020,G=9.81,half=L/2,limit=W/2;
 const edge=mat(0x171717,.43,.38),skin=mat(0xe3b092);
 const aluminum=mat(0xa6b1b9,.28,.78),steel=mat(0x252525,.34,.64),tire=mat(0x191d21,.88),ivory=mat(0xf3f5f2,.68),rubber=mat(0xb9212e,.84),black=mat(0x171b20,.87);
 function tex(w,h,draw,srgb=true){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
 let seed=8231;const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const tableMap=tex(512,512,(g,w,h)=>{const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=(noise()-.5)*8;im.data.set([29+v,30+v,29+v,255],i*4)}g.putImageData(im,0,0)});
 const tableBump=tex(256,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=105+noise()*42;im.data.set([v,v,v,255],i*4)}g.putImageData(im,0,0)},false);
 const navy=new T.MeshStandardMaterial({map:tableMap,bumpMap:tableBump,bumpScale:.0006,roughness:.53,metalness:.02});
 const tableStart=stage.children.length;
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
  for(const x of [-.54,.54]){box(.042,.49,.042,edge,x,.30,s*1.18);box(.047,.025,.047,aluminum,x,.046,s*1.18);box(.041,.036,.34,aluminum,x,.095,s*.88);}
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
 const branding=tex(512,80,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#dbe4e9';g.font='italic 700 38px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('OR-SPORT  /  CARBON',w/2,h/2)});
 const brandmat=new T.MeshBasicMaterial({map:branding,transparent:true,depthWrite:false});
 for(const s of [-1,1]){const sideLabel=mesh(new T.PlaneGeometry(.67,.038),brandmat,s*(limit+.003),H-.047,.70);sideLabel.rotation.y=s*Math.PI/2;}
 for(const s of [-1,1]){const b=mesh(new T.PlaneGeometry(.59,.044),brandmat,0,H-.068,s*(half-.004));b.rotation.y=s===1?0:Math.PI;}
 // Woven net with transparent apertures, reinforced top/bottom tape and clamp screws.
 const netW=W+.070;
 const netTexture=tex(1024,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#202020';g.lineWidth=1.6;for(let x=0;x<=w;x+=9){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=9){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.strokeStyle='#50504b';g.lineWidth=.65;for(let x=1;x<=w;x+=9){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}});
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
 const tableAssembly=new T.Group();const tableParts=stage.children.slice(tableStart);stage.add(tableAssembly);for(const part of tableParts)tableAssembly.add(part);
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
 $('gameKicker').textContent='OR-SPORT / FULL CONTROL';$('scoreLabel').textContent='YOU : AI';$('roundLabel').textContent='GAME';
 const canvas=renderer.domElement;canvas.style.touchAction='none';
 const doubles=new URLSearchParams(location.search).get('mode')==='doubles';
 const moving=new T.Group();stage.add(moving);for(const obj of [ball,shadow,bat,op,opponent])moving.add(obj);

 let endAngle=0,endTarget=0;function changeEnds(){endTarget+=Math.PI}
 const humanBody=new T.Group();moving.add(humanBody);const humanTorso=mesh(new T.CapsuleGeometry(.16,.36,5,12),mat(0x9ebbd0),0,1.20,0,humanBody);const humanHead=sphere(.12,skin,0,1.62,0,humanBody);const humanHand=sphere(.047,skin,0,0,0,moving);
 const humanArm=rod(V(0,0,0),V(0,1,0),.043,skin,moving);
 const leftUpper=rod(V(0,0,0),V(0,1,0),.054,skin,moving),rightUpper=rod(V(0,0,0),V(0,1,0),.055,skin,moving),rightFore=rod(V(0,0,0),V(0,1,0),.044,skin,moving);
 const rightPalm=sphere(.047,skin,0,0,0,moving);rightPalm.scale.set(.77,1.10,.86);
 const leftFingers=new T.Group();moving.add(leftFingers);
 for(let i=0;i<4;i++){const finger=mesh(new T.CapsuleGeometry(.009,.035,3,8),skin,(i-1.5)*.017,.004,-.043,leftFingers);finger.rotation.x=-Math.PI/2}
 const thumb=mesh(new T.CapsuleGeometry(.011,.030,3,8),skin,-.045,.005,-.005,leftFingers);thumb.rotation.z=-.9;thumb.rotation.x=-.8;
 function limbPose(o,a,b){const d=b.clone().sub(a);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.y=Math.max(.001,d.length());o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}

 for(const s of [-1,1])rod(V(s*.10,.15,0),V(s*.11,.88,0),.065,steel,humanBody);
 // Collision proxies stay in court-local coordinates even when the ends rotate.
 let reserveHuman=null;const passive={1:null,'-1':null},passiveRacket={1:paddle(moving),'-1':paddle(moving)};
 for(const p of Object.values(passiveRacket)){p.scale.setScalar(1.5);p.visible=doubles}

 const css=document.createElement('style');css.textContent='#ttUI{position:absolute;inset:0;pointer-events:none;z-index:4;touch-action:none}#ttMatch{position:absolute;top:calc(max(64px,env(safe-area-inset-top) + 50px) + 55px);left:50%;transform:translateX(-50%);color:#fff;font:700 10px system-ui;letter-spacing:.05em;white-space:nowrap;background:#142633aa;border-radius:12px;padding:5px 10px}#ttServeDock{display:flex;flex-direction:column-reverse;gap:8px;position:absolute;bottom:max(22px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(76%,380px);text-align:center;pointer-events:none}#ttServeDock[hidden],#ttStart[hidden],#ttMeter[hidden]{display:none!important}#ttStart{pointer-events:auto;width:100%;border:1px solid #fff8;border-radius:18px;padding:13px 15px;background:#e8f0e7e8;color:#21372d;font:800 14px system-ui;backdrop-filter:blur(15px)}#ttMeter{pointer-events:none;padding:10px 15px 13px;background:#172c3ad9;border:1px solid #ffffff43;border-radius:17px;backdrop-filter:blur(12px)}#ttMeter.tap{pointer-events:auto;touch-action:none}#ttMeterLabel{color:#f2f5f3;font-size:12px;font-weight:700;margin-bottom:9px}#ttTrack{position:relative;height:9px;border-radius:9px;background:#dce6ee45;overflow:visible}#ttZone{position:absolute;top:0;height:100%;border-radius:7px;background:#b8e78b;box-shadow:0 0 9px #b8e78b80}#ttNeedle{position:absolute;top:-4px;height:17px;width:3px;border-radius:2px;background:white;box-shadow:0 0 5px white;transform:translateX(-50%)}#ttQuality{font:700 10px system-ui;color:#d7e9d0;margin-top:8px;min-height:12px}#ttHint{position:absolute;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);text-align:center;white-space:nowrap;font:10px system-ui;color:#eef3f6a0}#ttHint[hidden]{display:none}#ttShot{position:absolute;left:50%;bottom:30%;transform:translateX(-50%);color:#fff;background:#152b3e70;border-radius:14px;padding:4px 12px;font:700 10px system-ui;letter-spacing:.12em;opacity:0;transition:opacity .15s}';
 document.head.append(css);const ui=document.createElement('div');ui.id='ttUI';ui.innerHTML='<div id="ttMatch"></div><div id="ttShot"></div><div id="ttServeDock"><button id="ttStart">開始發球</button><div id="ttMeter" hidden><div id="ttMeterLabel"></div><div id="ttTrack"><div id="ttZone"></div><div id="ttNeedle"></div></div><div id="ttQuality"></div></div></div><div id="ttHint" hidden>滑動控拍 · 雙指上下滑動／縮放走位</div>'; $('game').append(ui);
 Object.assign($('message').style,{top:'auto',bottom:'max(96px, calc(env(safe-area-inset-bottom) + 75px))',maxWidth:'74%',fontSize:'11px',pointerEvents:'none'});
 const serveDock=$('ttServeDock'),startServe=$('ttStart'),meter=$('ttMeter'),meterLabel=$('ttMeterLabel'),zone=$('ttZone'),needle=$('ttNeedle'),quality=$('ttQuality'),hint=$('ttHint'),shotBadge=$('ttShot');
 const SERVICE_SLOW=.40;let serviceFollow=0,serviceHand=0,serviceBatAt=V(),serviceBatRot=V();let timingAge=0,timingTarget=.5,timingWidth=.1,timingDuration=2.9,tossQuality=1,hitTarget=.35,hitWidth=.065,hitEnd=.6,shotFlash=0,touchDepth=null,polarR=1.56,polarAngle=0;
 const touches=new Map();let touchMid=null;
 // Court-local polar coordinates centered on the middle of the net.
 const polarGuide=new T.Group();moving.add(polarGuide);const guideMat=new T.MeshBasicMaterial({color:0xd7edff,transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide});
 for(const r of [1.05,1.35,1.65,1.95,2.25,2.55]){const arc=mesh(new T.RingGeometry(r-.004,r+.004,72,1,0,Math.PI),guideMat,0,.006,0,polarGuide);arc.rotation.x=Math.PI/2}
 function syncPolar(){const x=clamp(playerX+padX,-1.45,1.45),z=playerZ-.16;polarR=Math.hypot(x,z);polarAngle=Math.atan2(x,z)}
 function placePolar(r,a,y){polarR=clamp(r,1.02,2.60);polarAngle=clamp(a,-1.02,1.02);const x=clamp(polarR*Math.sin(polarAngle),-1.45,1.45),z=clamp(polarR*Math.cos(polarAngle),.72,2.46);playerX=x;playerZ=z+.16;padX=0;padY=clamp(y,H-.09,H+.85)}
 function autoKind(){return padY>=H+N?'fore':'back'}
 function automaticShot(dx,dy,ms,path=0,peak=0){
 const w=Math.max(260,canvas.clientWidth),h=Math.max(240,canvas.clientHeight),span=Math.min(w,h);
 const distance=Math.max(Math.hypot(dx,dy),path)/span,seconds=Math.max(.035,ms/1000);
 const pace=.72*distance/seconds+.28*peak/span*1000;
 const speed=clamp((pace-.12)/3.1,.04,1),travel=clamp(distance/.30,.04,1);
 const spin=clamp(-dy/(span*.19),-1,1),kind=autoKind(),target=clamp(-Math.tan(polarAngle)*.74+dx/(w*.32)*.45,-1,1);
 return {...makeShot(kind,target,spin,speed),manual:true,force:clamp(.75*speed+.25*travel,.03,1),travel,swipeAngle:Math.atan2(-dy,Math.max(1,Math.abs(dx))),sideSwipe:clamp(dx/(span*.22),-1,1)}
 }
 function showShot(kind){shotBadge.textContent=(kind==='fore'?'FOREHAND · 正手':'BACKHAND · 反手');shotFlash=.75;shotBadge.style.opacity='1'}
 function startTiming(){if(phase!=='ready'||server!==1)return;unlock();phase='serveTiming';timingAge=0;timingDuration=rand(2.65,3.25);timingTarget=rand(.28,.80);timingWidth=.20;serviceFollow=0;serviceHand=0;tossQuality=1;sound(560,.025);status('SERVICE','第一階段 · 在綠色區域點擊拋球')}
 function lockToss(){if(phase!=='serveTiming')return;const pos=clamp(timingAge/timingDuration,0,1),error=Math.abs(pos-timingTarget);tossQuality=clamp(1-error*2.0,.40,1);toss();sound(error<=timingWidth/2?830:360,.045)}
 function timingUI(){const own=server===1&&!finished;serveDock.hidden=!(own&&['ready','serveTiming','toss'].includes(phase));startServe.hidden=!own||!['ready','serveTiming','toss'].includes(phase);startServe.textContent=phase==='serveTiming'?'拋球':phase==='toss'?'擊球發球':'開始發球';meter.hidden=!['serveTiming','toss'].includes(phase);meter.classList.remove('tap');hint.hidden=phase!=='flight';polarGuide.visible=phase==='flight';if(phase==='serveTiming'){meterLabel.textContent='01 / 拋球最佳時機 · 點擊';zone.style.left=(timingTarget-timingWidth/2)*100+'%';zone.style.width=timingWidth*100+'%';needle.style.left=clamp(timingAge/timingDuration,0,1)*100+'%';quality.textContent='在綠色區域點一下'}else if(phase==='toss'&&own){meterLabel.textContent='02 / 擊球最佳時機 · 點擊';zone.style.left=(hitTarget-hitWidth)/hitEnd*100+'%';zone.style.width=hitWidth*2/hitEnd*100+'%';needle.style.left=clamp(tossAge/hitEnd,0,1)*100+'%';quality.textContent='拋球 '+Math.round(tossQuality*100)+'% · 綠區按下擊球'}}
 startServe.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(finished||server!==1)return;if(phase==='ready')startTiming();else if(phase==='serveTiming')lockToss();else if(phase==='toss')buttonServe()});
 function buttonServe(){if(phase!=='toss'||server!==1)return;const accuracy=clamp(1-Math.abs(tossAge-hitTarget)/Math.max(.001,hitWidth),0,1);const strength=.48+.24*accuracy;const shot=makeShot(autoKind(),clamp(-Math.tan(polarAngle)*.74,-.8,.8),.12,strength);shot.manual=true;shot.force=strength;request(shot)}
 let points=[0,0],games=[0,0],gameNo=1,firstServer=Math.random()<.5?1:-1,server=firstServer,phase='loading',delay=0,tossAge=0,tossY=0,tossV=0,lastHit=0,bounces=[0,0],isServe=false,netTouch=false,rally=0,vel=V(),omega=V(),playerX=0,playerZ=1.72,padX=0,padY=1.03,aiX=0,aiZ=-1.72,aiY=1.03,gesture=null,pending=null,swingAge=0,aiSwing=0,sim=0,acc=0,audio=null,stroke='fore',aiStroke='fore',gameClock=0,expedite=false,receiverReturns=0,endChanged=false,pointWasGame=false;
 const sideIndex=s=>s===1?0:1,rand=(a,b)=>a+Math.random()*(b-a);
 const team=i=>i<2?1:-1,partner=i=>i^1,playerLabel=i=>['A','B','X','Y'][i];
 let order=firstServer===1?[0,2,1,3]:[2,0,3,1],serveIndex=0,hitIndex=0,active={1:order.find(i=>team(i)===1),'-1':order.find(i=>team(i)===-1)},freeReach=false,coverFault=false;
 function selectActive(i){const side=team(i);if(active[side]===i)return;active[side]=i;if(side===1){playerX=clamp(-playerX*.45,-.8,.8);padX=0;syncPolar();if(reserveHuman&&passive[1]){const prev=passive[1];passive[1]=reserveHuman;reserveHuman=prev;reserveHuman.visual.visible=false;passive[1].visual.visible=true}}else{aiX=clamp(-aiX*.45,-.8,.8);if(danceAvatar&&passive[-1]){const prev=danceAvatar;danceAvatar=passive[-1];passive[-1]=prev;danceAvatar.visual.rotation.y=0;passive[-1].visual.rotation.y=0}}}
 function setupOrder(){hitIndex=serveIndex;selectActive(order[serveIndex]);selectActive(order[(serveIndex+1)%4])}
 function advanceHitter(){if(!doubles)return;hitIndex=(hitIndex+1)%4;selectActive(order[hitIndex])}
 function rotateReceive(){const a=(serveIndex+1)%4,b=(serveIndex+3)%4;[order[a],order[b]]=[order[b],order[a]]}
 const PHYS={mass:.0027,airDensity:1.204,dragCoefficient:.47,magnus:.014,rest:.875,tableMu:.22,racketRest:.76,racketMu:.32,racketMass:.085,inertia:2/3*.0027*R*R};PHYS.drag=.5*PHYS.airDensity*PHYS.dragCoefficient*Math.PI*R*R/PHYS.mass;
 // SI units: ball 40 mm / 2.7 g; quadratic aerodynamic drag, Magnus lift and restitution.
 // The angular velocity is in radians/sec, and is damped by air and tabletop contact.
 function advance(p,v,w,dt){const drag=-PHYS.drag*v.length();const lift=V().crossVectors(w,v).multiplyScalar(PHYS.magnus);v.addScaledVector(v,drag*dt);v.addScaledVector(lift,dt);v.y-=G*dt;p.addScaledVector(v,dt);w.multiplyScalar(Math.exp(-.7*dt))}
 function rebound(v,w){
 // Friction impulse is limited by the normal impulse and the slip at contact.
 const normal=V(0,1,0),arm=V(0,-R,0),slip=v.clone().add(V().crossVectors(w,arm));slip.y=0;
 const jn=PHYS.mass*(1+PHYS.rest)*Math.max(0,-v.y);
 const effective=1/PHYS.mass+R*R/PHYS.inertia;
 const jt=slip.clone().multiplyScalar(-1/effective),cap=PHYS.tableMu*jn;if(jt.length()>cap)jt.setLength(cap);
 v.addScaledVector(normal,jn/PHYS.mass).addScaledVector(jt,1/PHYS.mass);
 w.addScaledVector(V().crossVectors(arm,jt),1/PHYS.inertia);
 }
 function sound(freq,vol=.045){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.55,t+.055);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.075);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.08)}catch{}}
 // Audio activation is independent of match phase and service ownership.
 let ambient=null,ambientGain=null,audioReady=false,audioResuming=false;
 function beginAmbience(){if(!audio||audio.state!=='running'||document.hidden)return;if(!ambient){const seconds=4,n=audio.sampleRate*seconds,buffer=audio.createBuffer(1,n,audio.sampleRate),samples=buffer.getChannelData(0);let slow=0;for(let i=0;i<n;i++){slow=.985*slow+.015*(Math.random()*2-1);const fade=Math.min(1,i/1200,(n-1-i)/1200);samples[i]=slow*fade;}const src=audio.createBufferSource(),filter=audio.createBiquadFilter();ambientGain=audio.createGain();src.buffer=buffer;src.loop=true;filter.type='bandpass';filter.frequency.value=420;filter.Q.value=.55;ambientGain.gain.value=0;src.connect(filter);filter.connect(ambientGain);ambientGain.connect(audio.destination);src.start();ambient=src}ambientGain.gain.setTargetAtTime(.105,audio.currentTime,.25);if(!audioReady){audioReady=true;sound(460,.018)}}
 function unlock(){try{if(document.hidden)return;const AudioCtor=window.AudioContext||window.webkitAudioContext;if(!AudioCtor)return;audio??=new AudioCtor();if(audio.state==='running'){beginAmbience();return}if(audioResuming)return;audioResuming=true;const resume=audio.resume();Promise.resolve(resume).then(()=>{audioResuming=false;beginAmbience()}).catch(()=>{audioResuming=false})}catch{audioResuming=false}}
 function activateAudio(){unlock();if(audio?.state==='running'){document.removeEventListener('pointerdown',activateAudio,true);document.removeEventListener('touchend',activateAudio,true);document.removeEventListener('keydown',activateAudio,true);document.removeEventListener('click',activateAudio,true)}}
 for(const e of ['pointerdown','touchend','keydown','click'])document.addEventListener(e,activateAudio,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(audio&&ambientGain)ambientGain.gain.setTargetAtTime(0,audio.currentTime,.08)}else unlock()});
 window.addEventListener('pagehide',()=>{if(audio&&ambientGain)ambientGain.gain.setTargetAtTime(0,audio.currentTime,.08)});
 window.addEventListener('pageshow',()=>unlock());
 // Attempt autoplay immediately; Safari may defer it until any user gesture.
 unlock();
 function status(event,msg){hud(points.join(' : '),gameNo,event,msg);arena.updateScore(points.join(' : '),gameNo,event);$('ttMatch').textContent='局數 '+games.join(' : ')+' · '+(server===1?'YOU SERVE':'AI SERVE')+(expedite?' · EXPEDITE':'')+(endChanged?' · 已換邊':'')+(doubles?' · '+playerLabel(order[serveIndex])+' 發 / '+playerLabel(order[(serveIndex+1)%4])+' 接 · '+playerLabel(active[1])+' 操作':'')}
 function chooseServer(){const total=points[0]+points[1];if(doubles){if(expedite||total>=20||total%2===0)serveIndex=(serveIndex+1)%4;server=team(order[serveIndex]);setupOrder()}else server=expedite?-server:firstServer*((total>=20?total-20:Math.floor(total/2))%2===0?1:-1)}
 function prep(){replayFrames.length=0;replayTime=0;sound(390,.018);serviceFollow=0;serviceHand=0;paddleHistory[1]=paddleHistory[-1]=null;paddleFrames[1]=paddleFrames[-1]=null;if(doubles){setupOrder();if(server===1){playerX=.34;playerZ=1.72;padX=0;padY=1.03}else{aiX=-.34;aiZ=-1.72}}coverFault=false;phase='ready';delay=server===-1?.95:0;tossAge=0;pending=null;lastHit=0;rally=0;netTouch=false;receiverReturns=0;vel.set(0,0,0);omega.set(0,0,0);ball.position.set(server===1?playerX:aiX,H+.24,server===1?Math.max(half+.08,playerZ-.10):Math.min(-half-.08,aiZ+.10));ball.visible=true;syncPolar();timingAge=0;status('SERVICE',server===1?'開始發球 · 兩階段時機':'對手發球 · 滑動接球')}
 function point(winner,why){if(phase==='point'||finished)return;replayQueued=true;replayOutcome={winner,why};points[sideIndex(winner)]++;phase='point';delay=1.05;pending=null;pointWasGame=false;sound(winner===1?720:180,.035);
 const switchNow=gameNo===3&&!endChanged&&Math.max(...points)>=5;if(switchNow){endChanged=true;changeEnds();why+=' · 決勝局換邊'}
 if(Math.max(...points)>=11&&Math.abs(points[0]-points[1])>=2){games[sideIndex(winner)]++;status(winner===1?'GAME WON':'GAME LOST',why+' · '+points.join(' : '));if(games[sideIndex(winner)]>=2){const resultArgs=[games.join(' : '),'三局兩勝 · 最後一局 '+points.join(' : ')+' · '+(winner===1?'勝利':'落敗'),winner===1];if(replayQueued)deferredFinish=resultArgs;else finish(...resultArgs);return}pointWasGame=true;delay=1.9;return}
 chooseServer();if(switchNow&&doubles){rotateReceive();setupOrder()}status(winner===1?'POINT!':'AI POINT',why)}
 function letServe(){phase='point';delay=.9;pending=null;pointWasGame=false;status('LET','發球擦網後合法落桌 · 原發球者重發');sound(430,.025)}
 function nextGame(){gameNo++;changeEnds();points=[0,0];firstServer=-firstServer;server=firstServer;if(doubles){order=[order[1],order[0],order[3],order[2]];if(team(order[0])!==firstServer)order=[order[1],order[0],order[3],order[2]];serveIndex=0;setupOrder()}gameClock=0;receiverReturns=0;endChanged=false;pointWasGame=false;playerX=aiX=padX=0;playerZ=1.72;aiZ=-1.72;padY=1.03;prep();status('CHANGE ENDS','交換場地與首發球者 · 第 '+gameNo+' 局')}
 function toss(){if(!['ready','serveTiming'].includes(phase))return;phase='toss';tossAge=0;pending=null;tossY=H+.24;tossV=server===1?2.45+rand(.0,.50)*tossQuality:2.35;hitEnd=2*tossV/G+.025;hitWidth=.082+.018*tossQuality;hitTarget=tossV/G+hitWidth+rand(.012,.055);serviceHand=0;if(server===1){padY=H+N+.18;syncPolar()}ball.position.set(server===1?playerX:aiX,tossY,server===1?Math.max(half+.08,playerZ-.10):Math.min(-half-.08,aiZ+.10));vel.set(0,tossV,0);omega.set(0,0,0);status('TOSS',server===1?'第二階段 · 綠區按下擊球':'對手拋球')}
 // Predict with the same force model used by the actual ball; prediction only
 // selects a launch impulse, never controls the position after contact.
 function predict(start,v0,w0,maxB=1){const p=start.clone(),v=v0.clone(),w=w0.clone(),hits=[];let net=Infinity;for(let k=0;k<350;k++){const o=p.clone();advance(p,v,w,1/240);if(o.z*p.z<=0){let t=o.z/(o.z-p.z||1);net=Math.min(net,T.MathUtils.lerp(o.y,p.y,t))}if(o.y>=H+R&&p.y<=H+R&&v.y<0){let t=(o.y-H-R)/(o.y-p.y||1);hits.push(V(T.MathUtils.lerp(o.x,p.x,t),H+R,T.MathUtils.lerp(o.z,p.z,t)));if(hits.length>=maxB)break;p.y=H+R+.0002;rebound(v,w)}if(p.y<.02||Math.abs(p.z)>8)break}return {hits,net}}
 function manualReturn(side,shot){
 // Ball/racket impact: normal restitution with finite effective racket mass;
 // tangential friction supplies angular impulse. No landing target solver.
 const p=ball.position,force=clamp(shot.force??shot.speed,.03,1),az=clamp(shot.x*.31,-.42,.42);
 const elevation=clamp(.19+(H+.28-p.y)*.40+.23*(shot.top||0)-.23*force,-.28,.52);
 const n=V(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),-side*Math.cos(az)*Math.cos(elevation)).normalize();
 const incoming=vel.clone(),w=omega.clone(),arm=n.clone().multiplyScalar(-R);
 const racketSpeed=.42+5.8*Math.pow(force,1.13);
 const tangent=V(0,1,0).addScaledVector(n,-n.y).normalize(),lateral=V().crossVectors(tangent,n).normalize();
 const racketV=n.clone().multiplyScalar(racketSpeed).addScaledVector(tangent,(shot.top||0)*(.4+3.0*force)).addScaledVector(lateral,(shot.sideSwipe||0)*(.15+1.4*force));
 const relative=incoming.clone().add(V().crossVectors(w,arm)).sub(racketV);
 const invMass=1/PHYS.mass+1/PHYS.racketMass;
 const jn=Math.max(0,-(1+PHYS.racketRest)*relative.dot(n)/invMass);
 if(jn<.000015)return null;
 const slip=relative.clone().addScaledVector(n,-relative.dot(n));
 const jt=slip.multiplyScalar(-1/(invMass+R*R/PHYS.inertia)),cap=PHYS.racketMu*jn;if(jt.length()>cap)jt.setLength(cap);
 const impulse=n.clone().multiplyScalar(jn).add(jt);
 const v=incoming.addScaledVector(impulse,1/PHYS.mass);
 w.addScaledVector(V().crossVectors(arm,jt),1/PHYS.inertia);
 return {v,w,impulse:impulse.length(),racketSpeed}
 }
 // Calibrate initial impulse only. The released ball is never steered.
 function landingOK(q,side,serve){const h=q.hits,a=h[0],b=h[1],inside=p=>p&&Math.abs(p.x)<=limit-.025&&Math.abs(p.z)<=half-.035;
 return inside(a)&&q.net>=H+N+R+.018&&(serve?side*a.z>.04&&inside(b)&&side*b.z<-.04&&(!doubles||side*a.x>=.015&&side*b.x<=-.015):side*a.z<-.04)}
 function launch(side,serve,shot){
 const p=ball.position,spin=clamp(shot.top||0,-1,1),speed=clamp(shot.force??shot.speed??.55,.03,1),x=clamp(shot.x||0,-1,1);
 const raw=shot.manual&&!serve?manualReturn(side,shot):null;
 const w=raw?raw.w:V(-side*spin*100,(shot.sidespin||0)*65,0);
 const targetX=doubles&&serve?-side*(.17+.33*(x+1)/2):x*(limit-.13);
 const targetZ=-side*(serve?.55+.42*speed:.50+.62*speed);
 const desiredSpeed=raw?raw.v.length():null;let best=null;
 function consider(v,q,cost){if(!landingOK(q,side,serve))return;if(!best||cost<best.cost)best={v:v.clone(),w,cost}}
 if(raw){
  // Prefer the actual impact; small corrections preserve direction and power.
  const q=predict(p,raw.v,w,1);consider(raw.v,q,0);
  if(best)return {...best,impulse:raw.impulse};
 }
 if(serve){
  for(let t=.18;t<=.43;t+=.025)for(let z=.34;z<=1.16;z+=.12)for(const fx of doubles?[.025,.07,.13,.20,.28]:[0]){
   const firstZ=side*z,firstX=doubles?side*fx:p.x*.32+targetX*.28;
   const v=V((firstX-p.x)/t,(H+R-p.y+.5*G*t*t)/t,(firstZ-p.z)/t);
   for(let j=0;j<3;j++){const h=predict(p,v,w,1).hits[0];if(!h)break;v.x+=(firstX-h.x)/t*.88;v.z+=(firstZ-h.z)/t*.88}
   const q=predict(p,v,w,2),b=q.hits[1];if(!b)continue;consider(v,q,Math.abs(b.x-targetX)*2+Math.abs(b.z-targetZ)+Math.abs(t-(.34-speed*.10))*.9);
  }
 }else{
  // Search a reachable return arc with enough net clearance. Time of flight
  // remains linked to power; short/long and left/right targets stay distinct.
  const base=.66-.23*speed;
  for(let j=0;j<11;j++){
   const t=clamp(base+(j-3)*.045,.24,.92),v=V((targetX-p.x)/t,(H+R-p.y+.5*G*t*t)/t,(targetZ-p.z)/t);
   for(let k=0;k<4;k++){const h=predict(p,v,w,1).hits[0];if(!h)break;v.x+=(targetX-h.x)/t*.90;v.z+=(targetZ-h.z)/t*.90}
   const q=predict(p,v,w,1),h=q.hits[0];if(!h)continue;consider(v,q,Math.hypot(h.x-targetX,h.z-targetZ)*2+Math.abs(t-base)*.8+(desiredSpeed?Math.abs(v.length()-desiredSpeed)*.09:0));
  }
 }
 if(best)return best;
 // Extreme spin may make all candidates invalid. Retry with reduced spin,
 // and a centered, higher-clearance trajectory before declaring a miss.
 if(!shot.safeRetry){return launch(side,serve,{...shot,manual:false,top:spin*.25,sidespin:0,x:x*.5,speed:.42,force:.42,safeRetry:true})}
 return raw||null
 }
 function strike(side,serve,shot){const p=ball.position;
 if(doubles&&team(order[hitIndex])!==side){point(-side,'雙打擊球順序錯誤');return}if(serve&&coverFault){point(-side,'發球遮蔽 · 球或自由手遮擋視線');return}if(serve&&(tossAge<tossV/G||side*p.z<=half||p.y<H||tossV*tossV/(2*G)<.16)){point(-side,'發球犯規 · 未在下降時於端線後擊球');return}
 const incomingV=vel.clone();const impulse=launch(side,serve,shot);if(!impulse){point(-side,'擊球失誤');return}
 // Service power is incorporated before trajectory validation; never rescale a validated serve.
 const hitImpulse=impulse.impulse??impulse.v.clone().sub(incomingV).length()*PHYS.mass;vel.copy(impulse.v);omega.copy(impulse.w);lastHit=side;bounces=[0,0];isServe=serve;netTouch=false;phase='flight';rally++;pending=null;advanceHitter();
 if(side===1){stroke=shot.kind||'fore';swingAge=.32;if(serve){serviceFollow=.58;serviceBatAt.copy(p);serviceBatRot.set(-.10,polarAngle,-.28)}}else{aiStroke=shot.kind||'fore';aiSwing=.32}
 if(expedite&&side!==server&&!serve)receiverReturns++;
 status(serve?'SERVE':shot.kind==='back'?'BACKHAND':shot.kind==='slice'?'SLICE':shot.kind==='top'?'TOPSPIN':'FOREHAND','第 '+rally+' 拍 · '+(vel.length()*3.6).toFixed(0)+' km/h · '+Math.round(omega.length()*60/(2*Math.PI))+' rpm');sound(340+Math.min(680,hitImpulse*26000),.025+Math.min(.075,hitImpulse*2.1));
 }
 function makeShot(kind,x=0,top=null,speed=.58){return {kind,x:clamp(x,-1,1),top:top??(kind==='top'?.82:kind==='slice'?-.78:kind==='back'?.10:.24),speed,sidespin:kind==='back'?-.2:.12}}
 function request(shot){if(finished||phase==='loading'||phase==='point')return;unlock();
 if(phase==='ready'&&server===1){startTiming();return}
 if(phase==='serveTiming')return;
 if(phase==='toss'&&server===1){if(tossAge<hitTarget-hitWidth||tossAge>hitTarget+hitWidth||tossAge<tossV/G){point(-1,'發球失誤 · 揮拍時機偏離綠區');return}// The service animation automatically brings the paddle to the ball; only timing is judged.
 shot.speed*=.72+.28*tossQuality;shot.force=(shot.force??shot.speed)*(.72+.28*tossQuality);strike(1,true,shot);showShot(shot.kind);return}
 if(phase==='flight'){if(lastHit===1){const p=ball.position;return}
  pending={shot,until:sim+.46};stroke=shot.kind;swingAge=.32;showShot(shot.kind);
 }
 }
 function contact(side){return side===1?V(clamp(playerX+padX,-1.38,1.38),padY,playerZ-.16):V(aiX,aiY,aiZ+.16)}
 // Use the rendered paddle transform, not the player's abstract reach box.
 // Sample a conservative outline of the blade and handle for solid equipment.
 const outline=[];for(let k=0;k<24;k++){const a=k*Math.PI/12;for(const z of [-.009,.009])outline.push(V(.089*Math.cos(a),.008+.095*Math.sin(a),z))}
 for(const x of [-.025,.025])for(const y of [-.176,-.071])for(const z of [-.016,.016])outline.push(V(x,y,z));
 function paddleBounds(o){const min=V(Infinity,Infinity,Infinity),max=V(-Infinity,-Infinity,-Infinity);for(const p of outline){const q=p.clone().multiply(o.scale).applyQuaternion(o.quaternion).add(o.position);min.min(q);max.max(q)}return {min,max}}
 function solidPaddle(o,side){let b=paddleBounds(o);
  if(b.max.x>-limit&&b.min.x<limit&&b.max.z>-half&&b.min.z<half&&b.min.y<H+.003){o.position.y+=H+.003-b.min.y;b=paddleBounds(o)}
  if(b.max.x>-limit-.05&&b.min.x<limit+.05&&b.min.y<H+N+.004&&b.max.y>H-.01){
   if(side===1&&b.min.z<.014&&b.max.z>-.02)o.position.z+=.014-b.min.z;
   if(side===-1&&b.max.z>-.014&&b.min.z<.02)o.position.z-=b.max.z+.014;
  }
 }
 const paddleHistory={1:null,'-1':null},paddleFrames={1:null,'-1':null};let frameFraction=1,frameFrom=0;
 function capturePaddle(side,o){const next={p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()};paddleFrames[side]={old:paddleHistory[side]||next,next};paddleHistory[side]=next}
 function poseAt(side,t){const f=paddleFrames[side];if(!f)return null;return {p:f.old.p.clone().lerp(f.next.p,t),q:f.old.q.clone().slerp(f.next.q,t),s:f.next.s}}
 // Swept segment versus expanded blade/handle OBB. Transform each end
 // into the corresponding moving racket pose to include relative motion.
 function segmentBox(a,b,lo,hi){let enter=0,exit=1;for(const k of ['x','y','z']){const d=b[k]-a[k];if(Math.abs(d)<1e-9){if(a[k]<lo[k]||a[k]>hi[k])return null;continue}let t1=(lo[k]-a[k])/d,t2=(hi[k]-a[k])/d;if(t1>t2)[t1,t2]=[t2,t1];enter=Math.max(enter,t1);exit=Math.min(exit,t2);if(enter>exit)return null}return enter}
 function paddleSweep(side,a,b,assist=0){const f=poseAt(side,frameFrom),g=poseAt(side,frameFraction);if(!f||!g)return null;
  const local=(p,o)=>p.clone().sub(o.p).applyQuaternion(o.q.clone().invert()).divide(o.s);
  const u=local(a,f),w=local(b,g),r=R/Math.min(g.s.x,g.s.y,g.s.z);let first=null;
  // Clip the entire segment to the ellipse and face thickness, not just
  // the first AABB entry (which can occur outside the rounded blade).
  const ax=.089+r+assist,ay=.095+r+assist,ux=u.x/ax,uy=(u.y-.008)/ay,dx=(w.x-u.x)/ax,dy=(w.y-u.y)/ay;
  const A=dx*dx+dy*dy,B=2*(ux*dx+uy*dy),C=ux*ux+uy*uy-1.08;
  let lo=0,hi=1;
  if(A<1e-12){if(C>0)lo=2}else{const disc=B*B-4*A*C;if(disc<0){lo=2}else{const root=Math.sqrt(disc);lo=Math.max(lo,(-B-root)/(2*A));hi=Math.min(hi,(-B+root)/(2*A))}}
  const dz=w.z-u.z,depth=.009+r+assist*.70;if(Math.abs(dz)<1e-12){if(Math.abs(u.z)>depth)lo=2}else{const a=(-depth-u.z)/dz,b=(depth-u.z)/dz;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))}
  if(lo<=hi&&lo<=1&&hi>=0)first=Math.max(0,lo);
  const h=segmentBox(u,w,V(-.025-r,-.176-r,-.016-r),V(.025+r,-.070+r,.016+r));if(h!==null&&(first===null||h<first))first=h;
  return first
 }
 function paddleImpact(side,old,p,dt,tableT,netT){const exact=paddleSweep(side,old,p),activeSwing=side===1&&pending&&sim<=pending.until&&bounces[0]===1;const t=exact??(activeSwing?paddleSweep(side,old,p,.075):side===-1&&bounces[1]===1?paddleSweep(side,old,p,.10):null);if(t===null||t>Math.min(tableT,netT)||lastHit===side)return false;if(side===-1&&!bounces[1])return false;
  p.copy(old.clone().lerp(p,t));const pose=poseAt(side,frameFrom+(frameFraction-frameFrom)*t),normal=V(0,0,side).applyQuaternion(pose.q);if(normal.z*side<0)normal.multiplyScalar(-1);
  // Move the sphere out of the blade at the impact instant; avoid repeat overlap.
  const rel=p.clone().sub(pose.p).applyQuaternion(pose.q.clone().invert());const faceNormal=V(0,0,rel.z>=0?1:-1).applyQuaternion(pose.q);const faceClear=.009*pose.s.z+R+.003;if(Math.abs(rel.z)<faceClear)p.addScaledVector(faceNormal,faceClear-Math.abs(rel.z));
  if(!bounces[sideIndex(side)]){if(isServe&&netTouch)letServe();else if(side*p.z>half+R&&side*vel.z>0)point(-lastHit,'出界');else point(-side,'阻擋球 · 未落桌先碰拍');return true}
  let shot;if(side===1){shot=pending&&sim<=pending.until?pending.shot:{...makeShot(autoKind(),clamp(-Math.tan(polarAngle)*.74,-1,1),0,.05),manual:true,force:.04,sideSwipe:0};}
  else shot=makeShot(p.x>aiX?'back':'fore',clamp(playerX*.48+rand(-.28,.28),-.65,.65),rand(-.18,.28),rand(.34,.58));
  strike(side,false,shot);return true
 }
 function within(side,extra=0){const p=ball.position,q=contact(side);return Math.abs(p.x-q.x)<.23+extra&&Math.abs(p.y-q.y)<.20+extra&&Math.abs(p.z-q.z)<.24+extra}
 function canReturn(side){return lastHit===-side&&bounces[sideIndex(side)]===1&&within(side,.075)}
 function touchDist(){const a=[...touches.values()];return a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}function touchMean(){const a=[...touches.values()];return a.length>1?(a[0].y+a[1].y)/2:0}
 canvas.addEventListener('pointerdown',e=>{if(finished||phase!=='flight')return;e.preventDefault();unlock();touches.set(e.pointerId,{x:e.clientX,y:e.clientY});try{canvas.setPointerCapture(e.pointerId)}catch{}if(touches.size>1){touchDepth=touchDist();touchMid=touchMean();gesture=null;return}syncPolar();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:performance.now(),lastT:performance.now(),path:0,peak:0,used:false}});
 canvas.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;const prev=touches.get(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});const w=Math.max(260,canvas.clientWidth),h=Math.max(240,canvas.clientHeight);
 if(touches.size>1){const dist=touchDist(),mid=touchMean();if(touchDepth!==null)placePolar(polarR+(dist-touchDepth)/Math.min(w,h)*1.8+(mid-touchMid)/h*2.0,polarAngle,padY);touchDepth=dist;touchMid=mid;return}
 if(!gesture||gesture.id!==e.pointerId)return;const g=gesture,now=performance.now(),dx=e.clientX-g.x,dy=e.clientY-g.y,ms=now-g.t,segment=Math.hypot(e.clientX-prev.x,e.clientY-prev.y);g.path+=segment;g.peak=Math.max(g.peak,segment/Math.max(8,now-g.lastT));g.lastT=now;
 // Tangential swipes follow an arc; radial pinches control distance from net.
 const controlGain=phase==='toss'?.45:1;placePolar(polarR,polarAngle+(e.clientX-prev.x)/w*2.1*controlGain,padY-(e.clientY-prev.y)/h*1.65*controlGain);
 if(!g.used&&Math.hypot(dx,dy)>Math.max(9,w*.022)&&ms<500){const speed=Math.hypot(dx,dy)/Math.max(25,ms);if(speed>.12){g.used=true;request(automaticShot(dx,dy,ms,g.path,g.peak))}}
 if(ms>520||g.used&&ms>180){g.x=e.clientX;g.y=e.clientY;g.t=performance.now();g.lastT=g.t;g.path=0;g.peak=0;g.used=false}
 });
 function end(e){touches.delete(e.pointerId);if(gesture?.id===e.pointerId)gesture=null;if(touches.size<2){touchDepth=null;touchMid=null}}
 for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,end);
 addEventListener('blur',()=>{touches.clear();gesture=null;touchDepth=null;touchMid=null});
 function bodyCenter(side){return side===1?V(playerX,1.18,playerZ+.36):V(aiX,1.18,aiZ-.36)}
 function freeHand(side){if(side===1){if(['ready','serveTiming'].includes(phase)&&server===1&&!freeReach)return ball.position.clone().add(V(0,-R-.025,0));if(phase==='toss'&&server===1){const f=ease(tossAge/.16);return V(ball.position.x-.30*f,tossY-R-.025+.16*Math.sin(Math.PI*f),ball.position.z+.16*f)}return V(playerX-.25+(freeReach?padX*.65:0),freeReach?H+.025:H+.30,playerZ+(freeReach?-.36:.17))}return V(aiX+.29,H+.33,aiZ-.20)}
 function passiveCenter(side){const x=side===1?playerX:aiX;return V(x>=0?-1.25:1.25,1.0,side*2.15)}
 function occludedServe(p,side){const eye=V(side===1?aiX:playerX,1.55,-side*1.90),d=eye.clone().sub(p);const dd=d.lengthSq();const centers=[bodyCenter(side)];if(doubles)centers.push(passiveCenter(side));return centers.some(o=>{const t=clamp(o.clone().sub(p).dot(d)/dd,0,1),q=p.clone().addScaledVector(d,t);return t>.04&&t<.96&&Math.abs(q.x-o.x)<.17&&Math.abs(q.z-o.z)<.15&&Math.abs(q.y-o.y)<.35})}
 function netContact(p,r){return Math.abs(p.z)<r+.008&&Math.abs(p.x)<limit+.04+r&&p.y+r>H&&p.y-r<H+N}
 function equipmentFault(){for(const side of [1,-1]){const hand=freeHand(side),b=bodyCenter(side),q=contact(side);
 if((side===-1||freeReach||phase==='toss'&&server===1)&&Math.abs(hand.x)<limit&&Math.abs(hand.z)<half&&Math.abs(hand.y-H)<.047){point(-side,'空手觸及桌面');return true}
 if((side===-1||freeReach||phase==='toss'&&server===1)&&netContact(hand,.05)||netContact(b,.17)){point(-side,'身體／球拍觸網');return true}
 // Body/table overlap is intentionally not a scoring fault in arcade mode.
 }return false}
 function bodyBallFault(p){for(const side of [1,-1]){if(side===lastHit)continue;const b=bodyCenter(side),h=freeHand(side);const touch=(side===-1&&bounces[1]===1&&p.z<aiZ-.42&&Math.abs(p.x-b.x)<.15&&Math.abs(p.y-b.y)<.28)||(doubles&&p.distanceTo(passiveCenter(side))<.22);if(!touch)continue;if(!bounces[sideIndex(side)]&&(Math.abs(p.z)>half||Math.abs(p.x)>limit)&&side*vel.z>0)continue;if(isServe&&netTouch&&!bounces[sideIndex(side)])letServe();else point(-side,'球碰身體／非持拍手或搭檔');return true}return false}
 function forecastAI(start,v0,w0,counts){const p=start.clone(),v=v0.clone(),w=w0.clone();let landed=counts[1]>0;let best=null;for(let i=0;i<116;i++){const old=p.clone();advance(p,v,w,1/120);if(old.y>=H+R&&p.y<=H+R&&v.y<0){const t=(old.y-H-R)/(old.y-p.y||1),x=T.MathUtils.lerp(old.x,p.x,t),z=T.MathUtils.lerp(old.z,p.z,t);if(Math.abs(x)>limit+R*.7||Math.abs(z)>half+R*.7)break;if(z<0){if(landed)break;landed=true}p.set(x,H+R+.0002,z);rebound(v,w)}if(landed&&p.z<-.38&&p.z>-2.62&&Math.abs(p.x)<1.65&&p.y>H+.065&&p.y<H+.95){best=p.clone();if(p.z<-1.03||i>55)return best}if(p.y<R||Math.abs(p.z)>3)break}return best}
 function faultForExit(){point(bounces[sideIndex(-lastHit)]?lastHit:-lastHit,bounces[sideIndex(-lastHit)]?'未能回擊':'出界／未落對方桌面')}
 function step(dt){sim+=dt;const p=ball.position;
 if(phase==='point'){delay-=dt;if(delay<=0){if(pointWasGame)nextGame();else prep()}return}
 if(phase==='serveTiming'){timingAge+=dt;if(timingAge>=timingDuration)timingAge=0;return}
 if(phase==='ready'){p.x=server===1?playerX:aiX;p.z=server===1?Math.max(half+.08,playerZ-.10):Math.min(-half-.08,aiZ+.10);if(server===-1&&(delay-=dt)<=0)toss();return}
 if(phase==='toss'||phase==='flight'){gameClock+=dt;if(!expedite&&gameClock>=600&&points[0]+points[1]<18){expedite=true;receiverReturns=0;phase='point';delay=.9;pointWasGame=false;pending=null;status('EXPEDITE','輪換發球制 · 中斷重發，每球換發，13次合法回擊');return}}
 if(phase==='toss'){if(equipmentFault())return;tossAge+=dt;p.y=tossY+tossV*tossAge-.5*G*tossAge*tossAge;vel.set(0,tossV-G*tossAge,0);
 if(server===1&&(freeReach||occludedServe(p,1))){coverFault=true;point(-1,'遮蔽發球 · 未移開自由手或球被身體遮擋');return}
 if(server===-1&&occludedServe(p,-1)){coverFault=true;point(1,'對手遮蔽發球');return}
 if(server===-1&&tossAge>=.32){strike(-1,true,makeShot(rand(0,1)<.5?'fore':'back',rand(-.65,.65),rand(-.25,.25),.53));return}
 
 if(tossAge>2*tossV/G+.035){point(-server,'發球失誤 · 拋球未擊中');return}return}
 if(phase!=='flight')return;if(equipmentFault())return;
 const old=p.clone();advance(p,vel,omega,dt);
 let tableT=old.y>=H+R&&p.y<=H+R?clamp((old.y-H-R)/(old.y-p.y||1),0,1):Infinity;if(Number.isFinite(tableT)){const x=T.MathUtils.lerp(old.x,p.x,tableT),z=T.MathUtils.lerp(old.z,p.z,tableT);if(Math.hypot(Math.max(0,Math.abs(x)-limit),Math.max(0,Math.abs(z)-half))>R*.70)tableT=Infinity}
 const netFace=Math.sign(old.z||1)*(R+.003);
 let netT=(old.z-netFace)*(p.z-netFace)<=0&&Math.abs(old.z)>R+.002&&(p.z-old.z)*Math.sign(old.z)<0?clamp((old.z-netFace)/(old.z-p.z||1),0,1):Infinity;if(Number.isFinite(netT)){const x=T.MathUtils.lerp(old.x,p.x,netT),y=T.MathUtils.lerp(old.y,p.y,netT);if(Math.abs(x)>limit+.035+R||y-R>=H+N||y+R<=H)netT=Infinity}
 if(paddleImpact(-lastHit,old,p,dt,tableT,netT))return;
 if(!Number.isFinite(tableT)&&!Number.isFinite(netT)&&lastHit===1&&bounces[1]===1&&p.z<-.45&&p.z>-2.8&&p.y>H+.065&&p.y<H+.95&&p.distanceTo(op.position)<.34&&vel.z<0){strike(-1,false,makeShot('fore',clamp(playerX*.48+rand(-.22,.22),-.65,.65),rand(-.12,.24),rand(.36,.55)));return}
 // Net plane collision: low hits rebound; grazing the tape can continue.
 if(Number.isFinite(netT)){const t=netT,y=T.MathUtils.lerp(old.y,p.y,t),x=T.MathUtils.lerp(old.x,p.x,t);if(Math.abs(x)<=limit+.035+R&&y-R<H+N&&y+R>H){p.copy(old.clone().lerp(p,t));netTouch=true;sound(150,.026);
  if(y>=H+N-R*.70){vel.z*=.63;vel.y=Math.max(.15,vel.y*.38+.30);p.y=Math.max(p.y,H+N+R+.001);p.z=Math.sign(vel.z)*(R+.004)}
  else{vel.z*=-.22;vel.y*=.50;p.z=Math.sign(old.z||1)*(R+.004)}
 return;
 }}
 // Swept collision against the top and rounded upper edge. The vertical side
 // of the tabletop is not a legal bounce.
 if(old.y>=H+R&&p.y<=H+R&&vel.y<0){const t=clamp((old.y-H-R)/(old.y-p.y||1),0,1),x=T.MathUtils.lerp(old.x,p.x,t),z=T.MathUtils.lerp(old.z,p.z,t);
  const ex=Math.max(0,Math.abs(x)-limit),ez=Math.max(0,Math.abs(z)-half);
  if(Math.hypot(ex,ez)<=R*.70){const s=z>=0?1:-1,i=sideIndex(s),edgeHit=ex>0||ez>0||Math.abs(x)>limit-.006||Math.abs(z)>half-.006;p.set(x,H+R+.0002,z);bounces[i]++;
   if(s===lastHit&&bounces[sideIndex(-lastHit)]>0){point(lastHit,'旋球回跳 · 對手未能回擊');return}if(s===lastHit&&(!isServe||bounces[i]>1)||s!==lastHit&&isServe&&bounces[sideIndex(lastHit)]!==1){point(-lastHit,'發球／回球落點無效');return}
   if(doubles&&isServe&&s*x<-.004){point(-lastHit,'雙打發球犯規 · 必須右半區對角');return}if(s!==lastHit&&bounces[i]>1){point(lastHit,'二跳 · 二次落桌');return}
   if(isServe&&s!==lastHit&&netTouch){letServe();return}
   if(expedite&&lastHit!==server&&receiverReturns>=13&&s===server){point(-server,'輪換發球制 · 13 次合法回擊');return}
   rebound(vel,omega);if(edgeHit){vel.x+=Math.sign(x)*ex/R*.7;vel.z+=Math.sign(z)*ez/R*.7;$('event').textContent='EDGE';$('message').textContent='擦上緣 · 合法球'}sound(340,.035);
  }else if(!bounces[sideIndex(-lastHit)]){point(-lastHit,'出界');return}
 }
 // Resolve a side-wall strike before the ball can enter the solid tabletop.
 const sideT=segmentBox(old,p,V(-limit-R,H-.057-R,-half-R),V(limit+R,H+R,half+R));
 if(sideT!==null&&p.y<H+R-.0003&&old.y<H+R){p.copy(old.clone().lerp(p,sideT));const sx=Math.abs(p.x)-(limit+R),sz=Math.abs(p.z)-(half+R);if(sx>sz)p.x=Math.sign(p.x||1)*(limit+R+.001);else p.z=Math.sign(p.z||1)*(half+R+.001);point(bounces[sideIndex(-lastHit)]?lastHit:-lastHit,'側邊球 · 非有效桌面');return}
 if(bodyBallFault(p))return;
 // Inform the player of legal contact; actual returns are handled by swept blade collision.
 if(lastHit===-1)$('message').textContent=bounces[0]?'滑動揮拍 · '+(autoKind()==='fore'?'正手':'反手'):'等待落桌';
 if(p.y<H-.012&&p.y>H-.065&&Math.abs(p.x)<limit+R&&Math.abs(p.z)<half+R&&!bounces[sideIndex(-lastHit)]){point(-lastHit,'側邊球 · 未觸及有效桌面');return}
 if(!bounces[sideIndex(-lastHit)]&&-lastHit*p.z>half+R&&-lastHit*vel.z>0){point(-lastHit,'出界 · 未觸及對方桌面即越過端線');return}if(p.y<R||Math.abs(p.z)>3.6||Math.abs(p.x)>2.75){if(p.y<R)p.y=R;faultForExit();return}
 }
 let danceAvatar=null,avatarName='',previousAI=0,previousAZ=-1.72,avatarClock=0,lastAvatarPose=null,playerName='經典舞者',playerPose=null,previousPlayerX=0,previousPlayerZ=1.72;
 // Record the actual simulation, never generate a fictitious highlight.
 const replayFrames=[];let replayTime=0,replayQueued=false,replay=null,deferredFinish=null,replayOutcome=null;
 const replayUI=document.createElement('div');replayUI.hidden=true;replayUI.style.cssText='position:absolute;inset:0;z-index:8;pointer-events:none;color:#f3f6f8;font-family:system-ui';
 replayUI.innerHTML='<button type="button" id="ttReplaySkip" aria-label="跳過精彩回顧" style="position:absolute;top:max(16px,calc(env(safe-area-inset-top) + 12px));right:max(12px,calc(env(safe-area-inset-right) + 10px));pointer-events:auto;touch-action:manipulation;min-width:82px;min-height:44px;padding:8px 15px;border-radius:999px;border:1px solid #ffffff65;background:#132a3def;color:#f4f8fb;font:750 12px system-ui;letter-spacing:1.4px;box-shadow:0 4px 18px #0003;cursor:pointer">SKIP &#187;</button><div style="position:absolute;top:max(105px,calc(env(safe-area-inset-top) + 95px));left:50%;transform:translateX(-50%);white-space:nowrap;background:#132a3de8;border:1px solid #ffffff36;border-radius:5px;padding:8px 15px;font-size:12px;font-weight:800;letter-spacing:1.6px"><span id="ttReplayOutcome">● BULLET TIME</span> <span style="color:#a7cce0;font-size:10px"> / SIDE CAM</span></div><div style="position:absolute;bottom:max(23px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(72%,350px);padding:10px 14px;border-radius:12px;background:#102333d9;border:1px solid #ffffff36;text-align:center"><div style="font-size:10px;letter-spacing:2px;margin-bottom:7px"><span id="ttReplaySpeed">子彈時間 · 0.18×</span><div id="ttReplayReason" style="font-size:10px;color:#cbdbe5;letter-spacing:0;margin-top:4px;white-space:normal"></div></div><div style="height:3px;background:#ffffff36;border-radius:5px"><div id="ttReplayProgress" style="height:100%;background:#e5f0f5;width:0;border-radius:5px"></div></div></div>';
 $('game').append(replayUI);
 replayUI.style.zIndex='30';$('ttReplaySkip').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(replay)finishReplay()});

 function snapshot(){return {t:replayTime,ball:ball.position.clone(),ballQ:ball.quaternion.clone(),bat:bat.position.clone(),batQ:bat.quaternion.clone(),op:op.position.clone(),opQ:op.quaternion.clone(),angle:endAngle,px:playerX,pz:playerZ,ax:aiX,az:aiZ,avatar:danceAvatar,avatarPosition:danceAvatar?.visual.position.clone(),avatarRotation:danceAvatar?.visual.quaternion.clone(),avatarPose:lastAvatarPose,avatarTime:avatarClock,opponentPos:opponent.position.clone(),swing:gesture?1.6:0,playerPose}}
 function recordFrame(dt){replayTime+=dt;replayFrames.push(snapshot());while(replayFrames.length>2&&replayFrames[1].t<replayTime-2.7)replayFrames.shift();while(replayFrames.length>220)replayFrames.shift()}
 function applyFrame(a,b,t){ball.position.copy(a.ball).lerp(b.ball,t);ball.quaternion.copy(a.ballQ).slerp(b.ballQ,t);bat.position.copy(a.bat).lerp(b.bat,t);bat.quaternion.copy(a.batQ).slerp(b.batQ,t);op.position.copy(a.op).lerp(b.op,t);op.quaternion.copy(a.opQ).slerp(b.opQ,t);moving.rotation.y=T.MathUtils.lerp(a.angle,b.angle,t);
  opponent.position.copy(a.opponentPos).lerp(b.opponentPos,t);setArm(op.position.x,op.position.y,op.position.z);
  const f=t<.5?a:b;if(f.avatar&&f.avatarPosition){f.avatar.visual.position.copy(f.avatarPosition);f.avatar.visual.quaternion.copy(f.avatarRotation);if(f.avatarPose)f.avatar.update(f.avatarPose,f.avatarTime)}
  humanHand.visible=leftFingers.visible=false;shadow.visible=Math.abs(ball.position.x)<limit&&Math.abs(ball.position.z)<half;shadow.position.set(ball.position.x,H+.014,ball.position.z);
  moving.updateMatrixWorld(true);const player=moving.localToWorld(V(T.MathUtils.lerp(a.px,b.px,t),0,T.MathUtils.lerp(a.pz,b.pz,t)+.35));const grip=moving.localToWorld(V(0,-.123*bat.scale.y,0).applyQuaternion(bat.quaternion).add(bat.position));
  return {player,grip,yaw:Math.PI+moving.rotation.y,time:T.MathUtils.lerp(a.t,b.t,t),playerSpeed:f.swing,pose:f.playerPose}
 }
 function startReplay(){replayQueued=false;
  if(!replayFrames.length)recordFrame(1/60);
  if(replayFrames.length===1)recordFrame(1/60);
  const frames=replayFrames.slice(),end=frames[frames.length-1].t,start=Math.max(frames[0].t,end-2.05),slowStart=Math.max(start,end-.40),lead=(slowStart-start)/.92,slow=(end-slowStart)/.18;
  replay={frames,start,end,slowStart,lead,slow,hold:.68,age:0,cursor:0,restore:snapshot(),fov:camera.fov,angle:endAngle};
  replayUI.hidden=false;serveDock.hidden=true;hint.hidden=true;polarGuide.visible=false;camera.layers.enable(2);camera.fov=innerHeight>innerWidth?86:46;camera.updateProjectionMatrix();
  const won=replayOutcome?.winner===1;const title=$('ttReplayOutcome');title.textContent=won?'● POINT / BULLET TIME':'● LOST POINT / BULLET TIME';title.style.color=won?'#b7e9d1':'#ffb9ae';$('ttReplayReason').textContent=replayOutcome?.why||'';sound(won?680:240,.03)
 }
 function finishReplay(){if(!replay)return;const saved=replay.restore,oldFov=replay.fov;applyFrame(saved,saved,0);moving.rotation.y=endAngle;arena.setReplayActor?.(null);camera.layers.disable(2);camera.fov=oldFov;camera.updateProjectionMatrix();replay=null;replayOutcome=null;replayUI.hidden=true;replayFrames.length=0;replayTime=0;delay=Math.min(delay,.30);if(deferredFinish){const args=deferredFinish;deferredFinish=null;finish(...args)}}
 function updateReplay(dt){const r=replay;r.age+=dt;
  const slowAge=Math.max(0,r.age-r.lead),holdAge=Math.max(0,slowAge-r.slow),playTime=r.age<r.lead?r.start+r.age*.92:Math.min(r.end,r.slowStart+slowAge*.18);
  while(r.cursor<r.frames.length-2&&r.frames[r.cursor+1].t<playTime)r.cursor++;const a=r.frames[r.cursor],b=r.frames[Math.min(r.cursor+1,r.frames.length-1)],mix=clamp((playTime-a.t)/Math.max(.0001,b.t-a.t),0,1),state=applyFrame(a,b,mix);
  arena.setReplayActor?.(state);const portrait=innerHeight>innerWidth,progress=clamp((playTime-r.start)/Math.max(.001,r.end-r.start),0,1),orbit=clamp((slowAge+holdAge*.3)/Math.max(.001,r.slow+r.hold*.3),0,1),smooth=orbit*orbit*(3-2*orbit);
  $('ttReplayProgress').style.width=progress*100+'%';$('ttReplaySpeed').textContent=holdAge>0?'定格 · FREEZE FRAME':r.age>=r.lead?'子彈時間 · 0.18×':'精彩回顧 · 0.92×';
  // Sweep an arc around the actual ball at the point-ending instant, without moving the table or simulating a second rally.
  const worldBall=moving.localToWorld(ball.position.clone()),dist=(portrait?4.40:4.35)-smooth*.30,az=.34-.72*smooth;
  const lookZ=clamp(worldBall.z*.30,-.95,.95),lookY=clamp(.94+worldBall.y*.09,.95,1.18);
  cameraAt(Math.cos(az)*dist,2.42-.30*smooth,Math.sin(az)*dist+lookZ*.28,0,lookY,lookZ);
  if(r.age>=r.lead+r.slow+r.hold)finishReplay()
 }

 // Select from the original shared Music Dance roster before starting the match.
 function choosePlayer(mod){let saved='default';try{saved=getSelected()||'default'}catch{}const roster=mod.danceRoster;let selected=roster.find(e=>e.id===saved)||roster[0];if(previewEnabled)return Promise.resolve(selected);
  return new Promise(resolve=>{const gameRoot=$('game'),oldTouch=gameRoot.style.touchAction;gameRoot.style.touchAction='pan-y';const overlay=document.createElement('div');overlay.id='ttCharacterPicker';overlay.style.cssText='position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:linear-gradient(145deg,#091724dc,#203b4cde);backdrop-filter:blur(9px);overflow:auto;touch-action:pan-y';
   const panel=document.createElement('section');panel.style.cssText='box-sizing:border-box;width:min(660px,100%);max-height:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;border:1px solid #c5e0e64a;border-radius:24px;background:linear-gradient(145deg,#264255e8,#102435ed);padding:clamp(12px,3vw,24px);box-shadow:0 22px 80px #0005;color:#f1f5f6;font-family:system-ui';overlay.append(panel);
   panel.innerHTML='<div style="font-size:10px;letter-spacing:2px;color:#a8cbd9;font-weight:800">ORCHID × OR-SPORT</div><div style="font-size:clamp(22px,5vw,32px);font-weight:850;margin:5px 0">選擇你的角色</div><div style="font-size:12px;color:#bfd0d9;margin-bottom:12px">SELECT PLAYER · TABLE TENNIS</div>';
   const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:7px;touch-action:pan-y';panel.append(grid);
   const confirm=document.createElement('button');confirm.type='button';confirm.style.cssText='position:sticky;bottom:0;width:100%;margin-top:12px;padding:12px 16px;min-height:46px;border-radius:15px;border:1px solid #c5e8ec70;background:#d8edf1;color:#183343;font:800 14px system-ui;touch-action:manipulation;box-shadow:0 4px 24px #0004';
   const buttons=[];function refresh(){for(const {btn,entry} of buttons){const on=entry.id===selected.id;btn.style.borderColor=on?'#c7ebef':'#d0e3ed22';btn.style.background=on?'#8bbacc38':'#ffffff09';btn.setAttribute('aria-pressed',String(on));}confirm.textContent='使用 '+selected.name+'　→'}
   for(const entry of roster){const btn=document.createElement('button');btn.type='button';btn.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;padding:5px;border:1px solid #d0e3ed22;border-radius:12px;color:#f1f6f8;background:#ffffff09;touch-action:pan-y;min-height:80px';const pic=document.createElement('div');pic.style.cssText='height:54px;width:100%;display:grid;place-items:center;overflow:hidden;border-radius:8px;background:#142c3e';
    if(entry.portrait||entry.id==='xuweini'){const img=document.createElement('img');img.src=sharedPortrait(entry.id);img.alt=entry.name;img.style.cssText='width:100%;height:100%;object-fit:contain';img.onerror=()=>{img.remove();pic.textContent=entry.name.slice(0,2)};pic.append(img)}else{pic.textContent=entry.name.slice(0,2);pic.style.fontWeight='800'}const label=document.createElement('span');label.textContent=entry.name;label.style.cssText='font-size:10px;line-height:1.3;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis';btn.append(pic,label);btn.onclick=()=>{selected=entry;refresh()};grid.append(btn);buttons.push({btn,entry})}
   panel.append(confirm);confirm.onclick=()=>{confirm.disabled=true;try{setSelected(selected.id)}catch{}unlock();overlay.remove();gameRoot.style.touchAction=oldTouch;resolve(selected)};refresh();$('game').append(overlay);
  })
 }
 status('MATCH UP','正在載入 ORCHID 角色庫…');
 async function loadOpponent(){try{const mod=await import('../ball/dance-avatars.js?v=pedestrian-4&sheepV5=1');const selected=await choosePlayer(mod);playerName=selected.name;
  try{const avatar=mod.createDanceAvatar(selected.id);if(!arena.setPlayerAvatar?.(avatar))avatar.dispose()}catch(err){console.warn('Selected player fallback',err)}
  let prior='';try{prior=localStorage.getItem('orSportTTLastOpponent')||''}catch{}const options=mod.danceRoster.filter(x=>x.id!==prior&&x.id!==selected.id);const pool=options.length?options:mod.danceRoster.filter(x=>x.id!==selected.id);const shuffled=[...pool];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
  for(const entry of shuffled){try{const candidate=mod.createDanceAvatar(entry.id);danceAvatar=candidate;avatarName=entry.name;moving.add(candidate.visual);candidate.visual.position.set(0,0,-2.03);opponent.visible=false;try{localStorage.setItem('orSportTTLastOpponent',entry.id)}catch{}break}catch(err){console.warn('Dance opponent unavailable',entry.id,err)}}if(!danceAvatar)throw Error('No dance opponent could be constructed');
  if(doubles){const available=shuffled.filter(e=>e.name!==avatarName);for(const side of [1,-1]){for(const entry of available){try{const candidate=mod.createDanceAvatar(entry.id);passive[side]=candidate;moving.add(candidate.visual);candidate.visual.rotation.y=side===1?Math.PI:0;available.splice(available.indexOf(entry),1);break}catch(e){console.warn('partner model',e)}}}}
  $('gameKicker').textContent=playerName+' / VS '+avatarName;}catch(e){console.warn('Dance crossover unavailable',e);$('gameKicker').textContent='OR-SPORT / AI OPPONENT';}finally{prep()}}
 loadOpponent();
 return {action(){if(phase==='ready'&&server===1)startTiming()},update(dt){
 if(replay){updateReplay(dt);return}const p=ball.position, incoming=phase==='flight'&&lastHit===-1;
 // Radial position and azimuth are controlled by the finger, not AI tracking.
 if(phase==='ready'||phase==='serveTiming'){freeReach=false}
 shotFlash=Math.max(0,shotFlash-dt);if(shotFlash===0)shotBadge.style.opacity='0';
 const aiIncoming=phase==='flight'&&lastHit===1;
 const forecast=aiIncoming?forecastAI(p,vel,omega,bounces):null;
 const ax=forecast?clamp(forecast.x,-1.55,1.55):aiIncoming?clamp(p.x+vel.x*.12,-1.45,1.45):(doubles&&server===-1&&['ready','toss'].includes(phase)?-.34:0);
 const az=forecast?clamp(forecast.z-.20,-2.80,-.72):aiIncoming?clamp(p.z+vel.z*.12-.20,-2.80,-.72):-1.72;
 aiX+=clamp(ax-aiX,-dt*5.2,dt*5.2);aiZ+=clamp(az-aiZ,-dt*4.8,dt*4.8);aiY+=clamp((forecast?clamp(forecast.y,H+.065,H+.95):aiIncoming?clamp(p.y,H+.065,H+.95):1.03)-aiY,-dt*5.8,dt*5.8);
 swingAge=Math.max(0,swingAge-dt);aiSwing=Math.max(0,aiSwing-dt);const sw=Math.sin(swingAge/.32*Math.PI),as=Math.sin(aiSwing/.32*Math.PI);
 const q=contact(1),aq=contact(-1),sg=(swingAge>0?stroke:autoKind())==='back'?-1:1,ag=aiStroke==='back'?-1:1;
 bat.position.copy(q).add(V(sg*.14*sw,stroke==='top'?.13*sw:stroke==='slice'?-.11*sw:0,-.17*sw));bat.rotation.set(-.14-sw*.66,polarAngle+sg*sw*.83,-.16+sg*sw*.42);
 const ownPrep=server===1&&['ready','serveTiming','toss'].includes(phase);
 playerPose={motionX:(playerX-previousPlayerX)/Math.max(.001,dt),motionZ:(playerZ-previousPlayerZ)/Math.max(.001,dt),act:0,jump:0,tableTennis:{swing:swingAge>0?1-swingAge/.32:serviceFollow>0?1-serviceFollow/.58:0,backhand:stroke==='back',serve:ownPrep,serveStage:ownPrep?(phase==='toss'?(tossAge<tossV/G?'rise':'fall'):'ready'):serviceFollow>0?'follow':null,serveProgress:phase==='toss'?clamp(tossAge/Math.max(.01,tossV/G),0,2):0}};previousPlayerX=playerX;previousPlayerZ=playerZ;
 if(ownPrep){const progress=phase==='serveTiming'?ease(timingAge/.65):phase==='toss'?ease(tossAge/Math.max(.01,hitTarget-hitWidth)):0;
  if(phase==='toss'){const approach=ease((tossAge-(hitTarget-hitWidth-.095))/.095);
   bat.position.set(q.x+.32*(1-approach),q.y+.06+.10*progress+.03*approach,q.z+.23*(1-approach));
   bat.position.lerp(p.clone().add(V(0,0,R+.022)),approach);bat.rotation.set(-.32+.22*approach,polarAngle+.78*(1-approach),-.48+.20*approach);
  }else{bat.position.set(q.x+.17+.16*progress,q.y+.06,q.z+.18+.14*progress);bat.rotation.set(-.30,polarAngle+.45+.38*progress,-.52)}
 }else if(serviceFollow>0){const t=1-serviceFollow/.58,u=ease(t);bat.position.copy(serviceBatAt).add(V(.27*u,.17*Math.sin(Math.PI*u*.8),-.26*u));bat.rotation.set(-.10-.72*u,serviceBatRot.y+.92*u,serviceBatRot.z+.38*u);serviceFollow=Math.max(0,serviceFollow-dt)}
 
 op.position.copy(aq).add(V(ag*.08*as,0,.12*as));op.rotation.set(.12+as*.55,Math.PI-ag*as*.85,.20-ag*as*.35);
 opponent.position.set(aiX*.93,0,aiZ-.44);torso.rotation.z=-aiX*.14;setArm(op.position.x,op.position.y,op.position.z);
 if(danceAvatar){avatarClock+=dt;const speed=(aiX-previousAI)/Math.max(dt,.001),speedZ=(aiZ-previousAZ)/Math.max(dt,.001);danceAvatar.visual.position.set(aiX*.93,0,aiZ-.36);lastAvatarPose={motionX:speed,motionZ:speedZ,act:0,jump:0,tableTennis:{swing:aiSwing>0?1-aiSwing/.32:0,backhand:aiStroke==='back',serve:server===-1&&(phase==='ready'||phase==='toss'),serveStage:server===-1?(phase==='ready'?'ready':phase==='toss'?(tossAge<tossV/G?'rise':'fall'):aiSwing>0&&isServe?'follow':null):null,serveProgress:phase==='ready'?1-clamp(delay/.95,0,1):clamp(tossAge/Math.max(.01,tossV/G),0,2)}};danceAvatar.update(lastAvatarPose,avatarClock);danceAvatar.grip(op.position);moving.worldToLocal(op.position);op.position.add(V(.015,.12,.025));}
 previousAI=aiX;previousAZ=aiZ;
 if(incoming&&bounces[0]===1&&pending&&sim<=pending.until){const near=p.clone().sub(bat.position);if(Math.abs(near.x)<.52&&Math.abs(near.y)<.43&&Math.abs(near.z)<.60&&p.z>0){const aim=p.clone().addScaledVector(V(0,0,1),R+.016);const delta=aim.sub(bat.position);bat.position.addScaledVector(delta,Math.min(1,dt*19,.32/Math.max(.001,delta.length())));bat.rotation.y*=.65}}
 if(aiIncoming&&bounces[1]===1&&p.z<-.32&&p.y>H+.065&&p.distanceTo(op.position)<.95){op.position.lerp(p.clone().add(V(0,0,-R-.017)),Math.min(1,dt*32));op.rotation.y=Math.PI;op.rotation.x=p.y<H+.22?1.05:.06;op.rotation.z=.02}
 solidPaddle(bat,1);solidPaddle(op,-1);capturePaddle(1,bat);capturePaddle(-1,op);
 const b=bodyCenter(1),h=freeHand(1);humanBody.position.set(b.x,0,b.z);humanHand.position.copy(h);humanHand.scale.set(1.05,.47,1.15);leftFingers.position.copy(h);
 const lShoulder=V(b.x-.23,1.29,b.z+.09),lElbow=V(b.x-.38,Math.min(1.04,h.y-.09),b.z-.10);
 limbPose(leftUpper,lShoulder,lElbow);limbPose(humanArm,lElbow,h);
 const grip=V(0,-.123*bat.scale.y,0).applyQuaternion(bat.quaternion).add(bat.position);
 const rShoulder=V(b.x+.25,1.32,b.z+.12),rElbow=V(b.x+.43,Math.min(1.11,grip.y-.04),b.z-.08);
 rightPalm.position.copy(grip);rightPalm.quaternion.copy(bat.quaternion);limbPose(rightUpper,rShoulder,rElbow);limbPose(rightFore,rElbow,grip);
 // Visible first-person arm chain follows the actual handle; the body stays behind camera.
 // First-person presentation: only the open tossing palm during own service.
 humanBody.visible=false;const showLeft=ownPrep;
 humanHand.visible=leftFingers.visible=showLeft;
 humanArm.visible=leftUpper.visible=rightPalm.visible=rightUpper.visible=rightFore.visible=false;for(const arm of [humanArm,leftUpper,rightPalm,rightUpper,rightFore])if(arm.parent)arm.removeFromParent();
 if(doubles){for(const side of [1,-1]){const partnerAvatar=passive[side],pos=passiveCenter(side);if(partnerAvatar){partnerAvatar.visual.position.set(pos.x,0,pos.z);partnerAvatar.update({motionX:0,motionZ:0,act:0,jump:0,tableTennis:{swing:0,serve:false}},avatarClock);partnerAvatar.grip(passiveRacket[side].position);moving.worldToLocal(passiveRacket[side].position);passiveRacket[side].position.y+=.12;passiveRacket[side].rotation.y=side===1?0:Math.PI;}else passiveRacket[side].visible=false}}
 endAngle+=(endTarget-endAngle)*Math.min(1,dt*5);moving.rotation.y=endAngle;

 
 const frameSim=dt*(phase==='toss'&&server===1?SERVICE_SLOW:1);acc+=frameSim;const nSteps=Math.floor(acc*240);for(let k=0;k<nSteps;k++){frameFrom=k/Math.max(1,nSteps);frameFraction=(k+1)/Math.max(1,nSteps);step(1/240);acc-=1/240;if(replayQueued){acc=0;break}}
 timingUI();
 if(arena.updateLive){moving.updateMatrixWorld(true);const worldBall=moving.localToWorld(p.clone()),worldPlayer=moving.localToWorld(V(playerX,0,playerZ+.35)),worldGrip=moving.localToWorld(V(0,-.123*bat.scale.y,0).applyQuaternion(bat.quaternion).add(bat.position));arena.updateLive(dt,{ball:worldBall,phase,player:worldPlayer,grip:worldGrip,yaw:Math.PI+endAngle,playerSpeed:gesture?1.6:0,pose:playerPose})}
 shadow.visible=Math.abs(p.x)<limit&&Math.abs(p.z)<half;shadow.position.set(p.x,H+.014,p.z);shadow.scale.setScalar(1+Math.max(0,p.y-H)*.9);ball.rotation.x+=omega.x*dt;ball.rotation.y+=omega.y*dt;ball.rotation.z+=omega.z*dt;
 if(['ready','serveTiming','toss','flight'].includes(phase)||replayQueued)recordFrame(dt);if(replayQueued){startReplay();if(replay){updateReplay(0);return}}
 const portrait=innerHeight>innerWidth;const pos=V(playerX*.16,portrait?2.5:2.05,(portrait?4.65:3.55)+(playerZ-1.72)*.52).applyAxisAngle(V(0,1,0),endAngle),look=V(0,H+.20,-.15).applyAxisAngle(V(0,1,0),endAngle);cameraAt(pos.x,pos.y,pos.z,look.x,look.y,look.z);
 }};
}

$('restart').onclick=$('again').onclick=()=>location.reload();$('action').onclick=()=>{if(!previewEnabled&&!finished&&!$('action').disabled)game?.action()};addEventListener('resize',resize);addEventListener('keydown',e=>{if(previewEnabled||finished||!game||e.target.tagName==='INPUT'||id==='bowling')return;if(e.code==='Space'&&id!=='tabletennis'){e.preventDefault();if(!e.repeat&&!$('action').disabled)game.action()}if(id!=='tabletennis'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();$('aim').value=clamp(Number($('aim').value)+(e.key==='ArrowLeft'?-12:12),-100,100);$('aim').oninput()}});try{if(!sport||id==='volley')throw Error('unknown sport');$('gameName').textContent=sport.en;renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,id==='bowling'?2:1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;$('world').append(renderer.domElement);game=id==='golf'?golf():id==='bowling'?bowling():id==='basketball'?basketball():id==='tabletennis'?tableTennisMotion():racket(id);resize();requestAnimationFrame(loop)}catch(e){console.error(e);previewError(e?.message||String(e));$('message').textContent='3D 初始化失敗：'+(e?.message||String(e))+'。請重新開始。';$('action').disabled=true}