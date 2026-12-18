import * as T from 'three';
import {PUTTING_VENUES} from './engine/putting-layouts.js?v=190';
import {advancePutt,newPutt,prepareLane,PUTT_DT} from './engine/putting-physics.js?v=190';
import {trainingBackdrop,trainingLane,trainingSky} from './engine/putting-scene.js?v=190';

const $=id=>document.getElementById(id),degree=Math.PI/180;
const screen=$('world'),status=$('result'),map=$('map').getContext('2d'),viewport=new T.Vector2();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.08,540);
const cover=new T.Color(0xadc8d8);
const sky=trainingSky();scene.add(sky);scene.background=cover;scene.fog=new T.FogExp2(cover,.0045);
const sun=new T.DirectionalLight(0xffe5b9,3.15);
sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:155});
sun.shadow.normalBias=.058;
scene.add(sun,sun.target,new T.HemisphereLight(0xe4f6ff,0x7a6a4e,2.45));

let renderer;
try{
  renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;screen.append(renderer.domElement);
}catch(error){
  status.hidden=false;status.textContent='這台裝置目前無法開啟 WebGL，請使用支援 3D 加速的瀏覽器。';
  throw error;
}
const ball=new T.Mesh(new T.SphereGeometry(.108,24,16),new T.MeshStandardMaterial({color:0xfffcf1,roughness:.37}));
ball.castShadow=true;scene.add(ball);
const marker=new T.Mesh(new T.RingGeometry(.15,.19,45),new T.MeshBasicMaterial({color:0xffeca0,side:T.DoubleSide}));
marker.rotation.x=-Math.PI/2;scene.add(marker);
const previewPosition=new Float32Array(360*3);
const previewGeometry=new T.BufferGeometry();
previewGeometry.setAttribute('position',new T.BufferAttribute(previewPosition,3));
const preview=new T.Line(previewGeometry,new T.LineBasicMaterial({color:0xf6ebac,transparent:true,opacity:.68,depthTest:false}));
preview.frustumCulled=false;scene.add(preview);
const focus=new T.Vector3(),eye=new T.Vector3(),look=new T.Vector3(),offset=new T.Vector3();
const buttons=new Map();
let venue,lanes,lane,index=0,attempts=0,passed=0,sceneProps,activeSurface,others;
let origin,shot,ended=false,overview=false,direction=0,prediction=null,last=0,debt=0,aimDragging=null;

function dispose(object){
  if(!object)return;
  object.removeFromParent();
  const geometries=new Set(),materials=new Set(),textures=new Set();
  object.traverse(node=>{
    if(node.geometry)geometries.add(node.geometry);
    for(const material of (Array.isArray(node.material)?node.material:[node.material])){
      if(!material)continue;
      materials.add(material);
      if(material.map)textures.add(material.map);
    }
    if(node.isInstancedMesh)node.dispose();
  });
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
}

function computeAngle(){
  const p=lane.surface(origin.x,origin.z);
  const next=lane.at(Math.min(lane.length,p.s+Math.max(6,lane.length*.56)));
  if(p.s>lane.length-1)return Math.atan2(lane.goal.x-origin.x,origin.z-lane.goal.z);
  return Math.atan2(next.x-origin.x,origin.z-next.z);
}
function updateMeters(){
  $('aimValue').value=Number($('aim').value).toFixed(1)+'°';
  $('powerValue').value=$('power').value+'%';
}
function simulatePreview(){
  updateMeters();
  if(!lane||shot||ended)return;
  const p=newPutt(lane,origin,direction+Number($('aim').value)*degree,Number($('power').value)/100);
  let i=0;
  while(i<360){
    previewPosition.set([p.x,p.y+.143,p.z],i*3);i++;
    for(let k=0;k<10&&p.state==='live';k++)advancePutt(p,lane);
    if(p.state!=='live')break;
  }
  previewGeometry.setDrawRange(0,i);previewGeometry.attributes.position.needsUpdate=true;
  preview.visible=true;prediction=p;
  marker.position.set(p.x,p.y+.056,p.z);marker.visible=p.state!=='off';
  renderMap();
}
function renderMap(){
  if(!lane)return;
  const [w,h]=[152,115];
  const p=lane.stage.path, xs=p.map(v=>v[0]),zs=p.map(v=>v[2]);
  const dx=Math.max(...xs)-Math.min(...xs),dz=Math.max(...zs)-Math.min(...zs);
  const scale=Math.min((w-32)/Math.max(1,dx),(h-32)/Math.max(1,dz));
  const x=(Math.max(...xs)+Math.min(...xs))/2,z=(Math.max(...zs)+Math.min(...zs))/2;
  const view=(u,v)=>[(u-x)*scale+w/2,(v-z)*scale+h/2];
  map.clearRect(0,0,w,h);
  map.strokeStyle='#b0beaa';map.lineCap='round';map.lineJoin='round';map.lineWidth=2.1*lane.stage.width*scale;
  map.beginPath();p.forEach(([x,,z],i)=>i?map.lineTo(...view(x,z)):map.moveTo(...view(x,z)));map.stroke();
  map.strokeStyle='#dedb9a';map.lineWidth=1.2;map.beginPath();map.arc(...view(lane.goal.x,lane.goal.z),Math.max(3,lane.stage.radius*scale),0,Math.PI*2);map.stroke();
  if(prediction&&!shot&&!ended&&prediction.state!=='off'){
    map.fillStyle='#ffe18c';map.beginPath();map.arc(...view(prediction.x,prediction.z),1.8,0,Math.PI*2);map.fill();
  }
  map.fillStyle='#ffffff';map.beginPath();map.arc(...view(ball.position.x,ball.position.z),2.65,0,Math.PI*2);map.fill();
}
function show(ev){
  status.hidden=false;status.replaceChildren();
  const title=document.createElement('strong'),p=document.createElement('p'),button=document.createElement('button');
  const dist=Math.hypot(ball.position.x-lane.goal.x,ball.position.z-lane.goal.z);
  const complete=index+1===lanes.length&&ev==='success';
  title.textContent=complete?'完成 '+venue.name:ev==='success'?'命中定點':ev==='off'?'球離開路線':'球未停在目標圈';
  p.textContent=complete?'已通過全部 '+lanes.length+' 關。':ev==='success'?'距中心 '+dist.toFixed(2)+' 公尺。':
    (ev==='off'?'回上一球位':'距目標 '+dist.toFixed(2)+' 公尺')+'。'+(attempts>=lane.stage.shots?'本輪桿數已用完。':'剩餘 '+(lane.stage.shots-attempts)+' 桿。');
  button.textContent=complete?'再練一次':ev==='success'?'下一關 ›':attempts>=lane.stage.shots?'重練本關':'繼續推桿';
  button.onclick=()=>{
    if(complete){passed=0;loadStage(0)}
    else if(ev==='success'){loadStage(index+1)}
    else if(attempts>=lane.stage.shots){loadStage(index)}
    else {if(ev!=='off')origin={x:ball.position.x,y:ball.position.y-.109,z:ball.position.z};
      else ball.position.set(origin.x,origin.y+.109,origin.z);
      ended=false;status.hidden=true;direction=computeAngle();$('aim').value=0;updateHUD();simulatePreview();$('hit').focus()}
  };
  status.append(title,p,button);button.focus();
}
function updateHUD(){
  const allowance=lane.stage.shots-attempts;
  $('round').textContent='第 '+(index+1)+' 關／'+lanes.length+'　·　剩餘 '+allowance+' 桿';
  $('stage').textContent=lane.stage.name;
  $('hint').textContent=lane.stage.hint||venue.hint;
  $('targets').replaceChildren(...lanes.map((_,i)=>{
    const cell=document.createElement('i');cell.className=i<passed?'done':i===index?'now':'';return cell;
  }));
  const variance='定點半徑 '+lane.stage.radius.toFixed(2)+' m';
  $('distance').textContent='至定點 '+Math.hypot(origin.x-lane.goal.x,origin.z-lane.goal.z).toFixed(1)+' m　·　'+variance;
  for(const id of ['left','right','aim','power','hit'])$(id).disabled=!!shot||ended;
}
function loadStage(i){
  index=i;lane=lanes[index];origin={...lane.start};attempts=0;shot=null;ended=false;overview=false;debt=0;
  $('overview').setAttribute('aria-pressed','false');
  $('aim').value=0;
  $('power').value=venue.id==='arc'?32:58;
  status.hidden=true;prediction=null;direction=computeAngle();
  ball.position.set(origin.x,origin.y+.109,origin.z);
  dispose(activeSurface);activeSurface=trainingLane(venue.id,lane);scene.add(activeSurface);
  for(const [j,m] of others.entries())m.visible=index!==j;
  cameraPose(true);updateHUD();simulatePreview();
}
function choose(v,write=true){
  venue=v;passed=0;lanes=v.stages.map(prepareLane);
  $('venue').textContent=v.name;$('en').textContent=v.en;
  for(const [key,button] of buttons)button.setAttribute('aria-pressed',String(key===v.id));
  dispose(sceneProps);sceneProps=trainingBackdrop(v.id,lanes);scene.add(sceneProps);
  if(v.id==='louvre'||v.id==='wall'||v.id==='arc'){
    others=lanes.map(l=>trainingLane(v.id,l,true));sceneProps.add(...others);
  }else others=[];
  if(write){
    const url=new URL(location.href);url.searchParams.set('venue',v.id);history.replaceState(null,'',url);
  }
  loadStage(0);
}
function cameraPose(instant=false,dt=.016){
  const a=direction+Number($('aim').value)*degree,fx=Math.sin(a),fz=-Math.cos(a),rx=-fz,rz=fx;
  focus.copy(ball.position);
  if(overview){
    eye.set((origin.x+lane.goal.x)/2+4,Math.max(origin.y,lane.goal.y)+18+lane.length*.65,(origin.z+lane.goal.z)/2+6);
    look.set((origin.x+lane.goal.x)/2,(origin.y+lane.goal.y)/2,(origin.z+lane.goal.z)/2);
  }else{
    const mobile=camera.aspect<1.06,behind=venue.id==='wall'?4:mobile?6.6:5.2;
    eye.set(focus.x-fx*behind+rx*(mobile?1.9:2.7),focus.y+(mobile?4.9:3.7),focus.z-fz*behind+rz*(mobile?1.9:2.7));
    if(venue.id==='arc'&&focus.y>14){eye.y+=2.4;look.y-=1.48;}
    if(venue.id==='wall'){eye.x+=rx*.5;eye.z+=rz*.5;eye.y-=.6;}
    const h=lane.surface(focus.x,focus.z);
    eye.y=Math.max(eye.y,lane.at(Math.max(-1,h.s-behind)).y+1.7);
    look.set(focus.x+fx*4.5,focus.y+.42,focus.z+fz*4.5);
    if(venue.id==='louvre'&&focus.y<0)eye.y=Math.max(eye.y,3.4);
  }
  const k=instant||reduced?1:1-Math.exp(-7*dt);
  camera.position.lerp(eye,k);offset.lerp(look,k);camera.lookAt(offset);sky.position.copy(camera.position);
  sun.target.position.copy(focus);sun.position.copy(focus).add(new T.Vector3(-32,51,27));sun.target.updateMatrixWorld();
}
function hit(){
  if(shot||ended)return;
  attempts++;
  shot=newPutt(lane,origin,direction+Number($('aim').value)*degree,Number($('power').value)/100);
  preview.visible=marker.visible=false;updateHUD();
}
function animate(time){
  const dt=Math.min(.053,(time-(last||time))/1000);last=time;
  if(shot){
    debt+=dt;
    while(debt>=PUTT_DT&&shot){
      advancePutt(shot,lane);debt-=PUTT_DT;
      ball.rotation.x+=shot.vz*PUTT_DT/.108;ball.rotation.z-=shot.vx*PUTT_DT/.108;
      ball.position.set(shot.x,shot.y+.109,shot.z);
      if(shot.state!=='live'){
        const result=shot.state;shot=null;debt=0;ended=true;
        if(result==='success')passed=Math.max(passed,index+1);
        updateHUD();show(result);
      }
    }
    renderMap();
  }
  cameraPose(false,dt);
  renderer.render(scene,camera);
  requestAnimationFrame(animate);
}
for(const v of PUTTING_VENUES){
  const button=document.createElement('button'),tip=document.createElement('small');
  button.type='button';button.textContent=v.name;tip.textContent=v.label;button.append(tip);
  button.onclick=()=>choose(v);buttons.set(v.id,button);$('venues').append(button);
}
function resize(){
  viewport.set(screen.clientWidth,screen.clientHeight);
  renderer.setSize(viewport.x,viewport.y,false);camera.aspect=viewport.x/viewport.y;camera.updateProjectionMatrix();
}
const stepAim=n=>{
  $('aim').value=Math.max(-45,Math.min(45,Number($('aim').value)+n));
  simulatePreview();
};
$('aim').oninput=$('power').oninput=simulatePreview;
$('left').onclick=()=>stepAim(-.5);$('right').onclick=()=>stepAim(.5);
$('hit').onclick=hit;$('reset').onclick=()=>loadStage(index);
$('overview').onclick=()=>{
  overview=!overview;$('overview').setAttribute('aria-pressed',String(overview));cameraPose(true);
};
screen.addEventListener('pointerdown',e=>{
  if(!shot&&!ended){aimDragging={id:e.pointerId,x:e.clientX};screen.setPointerCapture(e.pointerId)}
});
screen.addEventListener('pointermove',e=>{
  if(e.pointerId===aimDragging?.id){stepAim((e.clientX-aimDragging.x)*.32);aimDragging.x=e.clientX}
});
['pointerup','pointercancel','lostpointercapture'].forEach(evt=>screen.addEventListener(evt,()=>{aimDragging=null}));
addEventListener('keydown',e=>{
  if(e.target.closest('input,button,a')||shot||ended)return;
  if(e.code==='Space'){e.preventDefault();hit()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepAim(e.key==='ArrowLeft'?-.5:.5)}
});
new ResizeObserver(resize).observe(screen);resize();
const initial=new URL(location.href).searchParams.get('venue');
choose(PUTTING_VENUES.find(v=>v.id===initial)||PUTTING_VENUES[0],false);
requestAnimationFrame(animate);
