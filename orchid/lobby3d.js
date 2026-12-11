import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
const host=document.querySelector('.scene'), hero=document.querySelector('.hero');
let renderer;
try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); } catch(e){document.querySelector('#lobby-status').textContent='此裝置未能開啟 3D，請使用下方遊戲選單。';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.35:1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;renderer.domElement.setAttribute('aria-label','蘭亭 3D 大廳：拖曳旋轉、滾輪縮放，點擊電視與櫃台');host.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#fcf2e2');scene.fog=new THREE.Fog('#fcf2e2',45,100);
const camera=new THREE.PerspectiveCamera(39,1,.1,100);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,2,0);controls.enableDamping=true;controls.minDistance=12;controls.maxDistance=65;controls.minPolarAngle=.75;controls.maxPolarAngle=1.45;controls.minAzimuthAngle=-.6;controls.maxAzimuthAngle=.6;controls.enablePan=false;
const room=new THREE.Group();room.name='ORCHID modeled lobby';scene.add(room);const targets=[];
function material(color,roughness=.85){return new THREE.MeshStandardMaterial({color,roughness});}
const wood=material('#8e7651'),trim=material('#bd9958'),green=material('#b2a183'),dark=material('#3d3b31'),cream=material('#f1e3c7'),metal=material('#8a7b60',.45);
// Deterministic hand-painted grain, embedded in the exported model.
const grain=document.createElement('canvas');grain.width=grain.height=256;const gx=grain.getContext('2d');gx.fillStyle='#af9367';gx.fillRect(0,0,256,256);for(let i=0;i<140;i++){gx.strokeStyle=`rgba(35,47,30,${.03+(i%7)*.013})`;gx.beginPath();gx.moveTo(0,i*2);gx.bezierCurveTo(70,i*2+Math.sin(i)*5,160,i*2-3,256,i*2);gx.stroke();}const grainTex=new THREE.CanvasTexture(grain);grainTex.colorSpace=THREE.SRGBColorSpace;wood.map=grainTex;
function box(parent,name,w,h,d,x,y,z,mat){const m=new THREE.Mesh((/casing|surround|body|front|top|housing|frame/.test(name)&&Math.min(w,h,d)>.1?new RoundedBoxGeometry(w,h,d,2,Math.min(.1,w*.1,h*.1,d*.1)):new THREE.BoxGeometry(w,h,d)),mat);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cylinder(parent,name,r1,r2,h,x,y,z,mat){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,24),mat);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const televisionArt = {
  'stephen-racing': 'racing',
  hantaiwan: 'town',
  mymic: 'mymic',
  amity: 'amity',
};

function textTexture(lines, background = '#d9c58f', foreground = '#344b36', cover = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = foreground;
  context.textAlign = 'center';
  context.font = '18px monospace';
  context.fillText('O R C H I D   /   蘭 亭', 384, 58);
  lines.forEach((line, index) => {
    context.font = index === 0 ? 'bold 72px Georgia, serif' : 'bold 38px Georgia, serif';
    context.fillText(line, 384, 205 + index * 90, 700);
  });
  context.font = '20px sans-serif';
  context.fillText('點擊進入  ↗', 384, 463);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (cover) {
    const image = new Image();
    image.onload = () => {
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const shade = context.createLinearGradient(0, 0, 0, canvas.height);
      shade.addColorStop(.36, '#111e2a00');
      shade.addColorStop(1, '#111e2ae8');
      context.fillStyle = shade;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#fff3dc';
      context.textAlign = 'left';
      context.font = 'bold 57px Georgia, serif';
      context.fillText(lines[0], 38, 408, 692);
      context.font = '24px Georgia, serif';
      context.fillText(lines[1], 38, 453, 692);
      texture.needsUpdate = true;
    };
    image.src = new URL('assets/world-' + cover + '.webp', import.meta.url).href;
  }
  return texture;
}
function panel(parent,name,w,h,x,y,z,texture){const mat=new THREE.MeshStandardMaterial({map:texture,emissive:'#ffffff',emissiveMap:texture,emissiveIntensity:.23,roughness:.5});const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);p.position.set(x,y,z);p.name=name;parent.add(p);return p;}
function link(group,action,label){group.userData={action,label};group.traverse(o=>{if(o.isMesh)targets.push(o)});}
function television({name,x,y,z,ry=0,color,lines,game,scale=1}){const tv=new THREE.Group();tv.name=name;tv.position.set(x,y,z);tv.rotation.y=ry;tv.scale.setScalar(scale);room.add(tv);const casing=material(color);box(tv,'solid television casing',3.6,2.7,1.45,0,0,0,casing);box(tv,'screen surround',2.95,2.23,.15,-.13,.05,.77,dark);const screen=panel(tv,'illuminated glass screen',2.7,1.93,-.13,.05,.86,textTexture(lines,color,'#f1e6c2',televisionArt[game]));screen.material.roughness=.24;for(let i=0;i<2;i++){const knob=cylinder(tv,'tuning knob',.15,.15,.16,1.59,-.2-i*.55,.84,trim);knob.rotation.x=Math.PI/2;}for(let i=0;i<6;i++)box(tv,'speaker grille',.11,.025,.025,1.55,.6+i*.085,.805,dark);for(let side of [-1,1]){const a=cylinder(tv,'antenna',.018,.018,1.2,side*.36,1.9,0,metal);a.rotation.z=side*-.5;}cylinder(tv,'TV foot',.72,.9,.18,0,-1.47,0,dark);link(tv,{game},name);return tv;}
// Actual volume: plinth, parquet, walls, posts, shelves, cabinet furniture.
box(room,'diorama foundation',17,.65,11,0,-.5,0,dark);for(let x=-8;x<8;x++){for(let z=-5;z<5;z++){const tile=box(room,'wood parquet',.97,.08,.97,x+.5,-.13,z+.5,(x+z)%2?wood:green);}}
box(room,'back wall',17,7,.35,0,3.2,-5.2,green);box(room,'left wall',.35,5.6,10,-8.35,2.5,-.2,dark);for(let x=-8;x<=8;x+=2)box(room,'wall batten',.07,7,.1,x,3.2,-4.97,trim);box(room,'wall cornice',17,.18,.6,0,6.7,-5.05,wood);
const windowGroup=new THREE.Group();windowGroup.name='daylight window';room.add(windowGroup);box(windowGroup,'window frame',4.5,4.4,.22,.7,3.65,-4.83,wood);const glass=new THREE.MeshStandardMaterial({color:'#f1ddb1',emissive:'#c5bf8a',emissiveIntensity:.55});box(windowGroup,'window glass',4.16,4.03,.05,.7,3.65,-4.68,glass);box(windowGroup,'window mullion',.12,4.1,.12,.7,3.65,-4.6,green);box(windowGroup,'window crossbar',4.2,.12,.12,.7,3.65,-4.6,green);box(windowGroup,'window sill',4.8,.16,.65,.7,1.45,-4.5,wood);
// Low shelving units give each TV physical support.
function cabinet(x,z,w=4,h=1.15){const g=new THREE.Group();g.position.set(x,0,z);g.name='wooden media cabinet';room.add(g);box(g,'cabinet body',w,h,1.7,0,h/2,0,wood);box(g,'cabinet top',w+.2,.14,1.9,0,h+.07,0,trim);for(let i=-1;i<=1;i+=2){box(g,'cabinet door',w/2-.12,h-.22,.08,i*w/4,h/2,.9,dark);box(g,'brass handle',.08,.22,.06,i*.2,h/2,.98,trim);}return g;}
cabinet(-5.1,-2.7,4,1.25);cabinet(5,-2.8,4,1.75);cabinet(-4.5,2,3.5,.75);cabinet(4.6,1.8,3.7,.9);
television({name:'STEPHEN RACING·初代',x:-5.1,y:2.95,z:-2.7,ry:.2,color:'#617b60',lines:['STEPHEN','RACING · 初代'],game:'stephen-racing'});television({name:'閒台文',x:5,y:3.5,z:-2.8,ry:-.25,color:'#b49b61',lines:['閒 台 文','TAIWANESE EVERYDAY'],game:'hantaiwan'});television({name:'MYMIC 台灣記者會模擬器',x:-4.5,y:2.15,z:2,ry:.18,color:'#8b654e',lines:['MYMIC','● 台灣記者會模擬器'],game:'mymic',scale:.85});television({name:'AMITY 聊落去',x:4.6,y:2.3,z:1.8,ry:-.24,color:'#8a787e',lines:['AMITY','聊落去。'],game:'amity',scale:.87});
const counter=new THREE.Group();counter.name='Lan’s shop counter';counter.position.set(0,0,-1);room.add(counter);box(counter,'shop counter front',3.5,1.5,1.35,0,.75,0,wood);box(counter,'stone counter top',3.85,.18,1.65,0,1.55,0,cream);panel(counter,'shop sign',2.3,.75,0,.8,.69,textTexture(['小黑雜貨鋪'],'#c5b07d','#344b36'));link(counter,{action:'shop'},'小黑雜貨鋪・點擊開啟商店');
// Register on the counter, including keys and tilted screen.
const register=new THREE.Group();register.name='cash register';register.position.set(.7,1.66,-.95);room.add(register);box(register,'cash drawer',.85,.18,.7,0,0,0,dark);box(register,'register housing',.7,.45,.5,0,.32,-.08,green);panel(register,'register display',.53,.22,0,.4,.18,textTexture(['WELCOME'],'#b8be8c','#334431'));for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(register,'register key',.09,.04,.07,-.2+i*.15,.13,.1+j*.1,cream);link(register,{action:'shop'},'小黑雜貨鋪');
function sign(name,x,y,z,lines,action){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);room.add(g);box(g,'sign solid frame',2.6,1.75,.2,0,0,0,wood);panel(g,'painted board',2.35,1.5,0,0,.12,textTexture(lines));for(const side of [-1,1])box(g,'hanging chain',.025,.7,.025,side*.95,1.2,0,metal);link(g,action,name);return g;}
sign('蘭亭手札・公告看板',-5.3,5.55,-4.85,['蘭亭手札','NEWS & LETTERS'],{action:'announcement'});sign('蘭小黑的禮物信箱',5.2,5.85,-4.85,['禮物信箱','GIFT EXCHANGE'],{action:'redeem'});
// Reading lamp: stem, conical shade, bulb, and cast light.
cylinder(room,'lamp base',.48,.55,.13,-1.2,1.72,-1.2,metal);cylinder(room,'lamp stem',.035,.035,1.4,-1.2,2.43,-1.2,trim);cylinder(room,'lamp shade',.28,.65,.5,-1.2,3.15,-1.2,trim);const bulb=new THREE.PointLight('#ffe3a0',12,7,2);bulb.position.set(-1.2,2.88,-1.2);scene.add(bulb);
function plant(x,z){cylinder(room,'terracotta pot',.48,.34,.8,x,.35,z,material('#8a684b'));for(let i=0;i<8;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,10,10),i%2?green:material('#85925d'));leaf.scale.set(.18,.9,.075);leaf.position.set(x+Math.sin(i)*.4,1.1+(i%3)*.25,z+Math.cos(i)*.3);leaf.rotation.z=Math.sin(i)*.8;room.add(leaf);}}plant(-7,3.5);plant(7,3.5);
// Books, keepsakes and a rug complete the miniature set.
for(let i=0;i<7;i++)box(room,'book on shelf',.16,.5+(i%3)*.1,.45,-6.5+i*.2,1.65,-3.1,[trim,green,cream][i%3]);const rug=cylinder(room,'woven oval rug',2.25,2.25,.035,0,-.055,2,material('#aa9160'));rug.scale.z=.65;
scene.add(new THREE.HemisphereLight('#fff1d5','#9a8261',2.4));const sun=new THREE.DirectionalLight('#ffdf9e',3.3);sun.position.set(2,10,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:30});sun.shadow.normalBias=.04;scene.add(sun);const fill=new THREE.DirectionalLight('#a6c9c1',1);fill.position.set(-8,4,3);scene.add(fill);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null,hover=null;const status=document.querySelector('#lobby-status');
function hit(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);let obj=raycaster.intersectObjects(targets,false)[0]?.object;while(obj&&!obj.userData.action)obj=obj.parent;return obj;}
renderer.domElement.addEventListener('pointerdown', event => {
  down = { x: event.clientX, y: event.clientY };
});
renderer.domElement.addEventListener('pointermove', event => {
  hover = hit(event);
  renderer.domElement.style.cursor = hover ? 'pointer' : 'grab';
  status.textContent = hover ? hover.userData.label + ' ↗' : '拖曳旋轉視角 · 滾輪／雙指縮放 · 點擊場景物件';
});
const lobbyRoutes = {
  shop: 'shop/',
  redeem: 'redeem/',
  announcement: 'news/?letter=1',
};
renderer.domElement.addEventListener('pointerup', event => {
  const start = down;
  down = null;
  if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return;
  const object = hit(event);
  if (!object) return;
  const { game, action } = object.userData.action;
  const destination = game ? 'games/?game=' + encodeURIComponent(game) : lobbyRoutes[action];
  if (destination) location.assign(new URL(destination, import.meta.url));
});
const cat=document.querySelector('.cat-wrap'),label=document.querySelector('.cat-label'),catAnchor=new THREE.Vector3(0,0,2);let lastW=0,lastH=0,needsRender=true;
function home(){const mobile=host.clientWidth<700;const d=mobile?Math.max(30,9.8/(Math.tan(THREE.MathUtils.degToRad(19.5))*camera.aspect)):17;camera.position.set(mobile?3:9,mobile?d*.4:9,d);controls.target.set(0,2,0);controls.update();}document.querySelector('#reset-view').onclick=home;
function resize(){const w=host.clientWidth,h=host.clientHeight;if(w===lastW&&h===lastH)return;lastW=w;lastH=h;needsRender=true;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);home();}new ResizeObserver(resize).observe(host);resize();
// Keep the original animated 2D artwork anchored in the 3D room.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let visible=true;new IntersectionObserver(entries=>{visible=entries[0].isIntersecting}).observe(host);function frame(){requestAnimationFrame(frame);if((!visible&&!needsRender)||document.hidden)return;needsRender=false;controls.update();const p=catAnchor.clone().project(camera);const x=(p.x*.5+.5)*lastW,y=(-p.y*.5+.5)*lastH;const distance=camera.position.distanceTo(catAnchor),height=Math.min(lastH*.4,260)*20/distance;cat.style.cssText=`left:${x}px;top:${y}px;bottom:auto;width:${height*.82}px;height:${height}px;transform:translate(-50%,-100%);`;label.style.cssText=`left:${x}px;top:${y+8}px;bottom:auto;transform:translateX(-50%) rotate(-3deg);`;renderer.render(scene,camera);}frame();host.classList.add('webgl-ready');hero.classList.add('modeled-lobby');document.querySelector('#lobby-status').textContent='拖曳旋轉視角 · 滾輪／雙指縮放 · 點擊場景物件';document.querySelector('#lobby-controls').hidden=false;
// Export real meshes, materials and embedded textures for Blender / other games.
document.querySelector('#export-model').onclick=async()=>{const button=document.querySelector('#export-model');button.disabled=true;button.textContent='匯出中…';try{const data=await new GLTFExporter().parseAsync(room,{binary:true});const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));const a=document.createElement('a');a.href=url;a.download='ORCHID-lobby.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}catch(e){status.textContent='匯出失敗，請重試。';console.error(e);}finally{button.disabled=false;button.textContent='下載大廳模型 .GLB ↓';}};
// Read-only inspection hooks for verifying rendered geometry and raycast targets.
window.orchidLobby={scene,camera,renderer,room,controls,targets,projectTarget(name){const g=room.getObjectByName(name);if(!g)return null;const v=g.getWorldPosition(new THREE.Vector3()).project(camera);return{x:(v.x*.5+.5)*lastW,y:(-v.y*.5+.5)*lastH};}};
