import * as T from 'three';
import {createGunViewmodel} from './hunting-gun-viewmodel-v3.js?v=3';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {COURSES} from './golf-courses.js?v=140';
import {mountainCourse,makeMountainSurface,noise,smooth} from './engine/mountain-terrain.js?v=135';
import {dressCourse,destinationSurface} from './engine/destination-terrain.js?v=140';
import {previewEnabled,previewRender,previewError} from './scene-preview-v11.js?v=11';
// Suppress browser-level touch shortcuts in Hunting only.
const gestureStyle=document.createElement('style');
gestureStyle.textContent='html,body{overscroll-behavior:none;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}#world,#world canvas,#controls,#huntJoy{touch-action:none;overscroll-behavior:none;-webkit-touch-callout:none;user-select:none}';
document.head.append(gestureStyle);
for(const name of ['gesturestart','gesturechange','gestureend','dblclick','contextmenu','selectstart','dragstart'])document.addEventListener(name,e=>e.preventDefault(),{passive:false,capture:true});
document.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('touchstart',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
const $=id=>document.getElementById(id),mobile=matchMedia('(any-pointer:coarse)').matches,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;
const SIZE=960,HALF=SIZE/2,WATER=0,spawnZ=25;
const scene=new T.Scene(),stage=new T.Group(),camera=new T.PerspectiveCamera(68,1,.05,1500),viewScene=new T.Scene(),viewCamera=new T.PerspectiveCamera(58,1,.015,10);
scene.add(stage);scene.background=new T.Color(0xbad8e6);scene.fog=new T.FogExp2(0xbad8e6,.0016);
const sun=new T.DirectionalLight(0xffecd2,2.45);sun.position.set(-100,180,80);scene.add(sun,new T.HemisphereLight(0xe2f3ff,0x687950,2.0));viewScene.add(new T.HemisphereLight(0xf0f7ff,0x7f746a,2.3));const viewSun=new T.DirectionalLight(0xffeedc,2.2);viewSun.position.set(-2,5,3);viewScene.add(viewSun);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.autoClear=false;$('world').prepend(renderer.domElement);
const loader=new GLTFLoader(),M=(color,roughness=.75,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
let seed=5329;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const alpine=makeMountainSurface(mountainCourse(COURSES.find(c=>c.id==='alps')),true);
const central=makeMountainSurface(mountainCourse(COURSES.find(c=>c.id==='central')),true);
const coast=destinationSurface(dressCourse(COURSES.find(c=>c.id==='maldives')),{at:()=> 'rough'});
// A single continuous playable heightfield: shared source height samplers are remapped and blended.
function weights(x,z){return {south:smooth(20,260,z),east:smooth(-130,180,x),north:smooth(25,245,-z)}}
function rawHeight(x,z){const {south,east,north}=weights(x,z);
 const a=Math.max(0,alpine.ground(x*5+1000,z*5-350))*.20;
 const b=Math.max(0,central.ground(x*5-650,z*5+120))*.17;
 const h=mix(b,a,east), foothill=5+3*noise(x*.035,z*.035)+2*noise(x*.092,z*.092);
 const land=mix(foothill,h,smooth(32,240,Math.hypot(x,z*.82))*Math.max(.55,north));
 const beach=coast.ground(x*1.1,z*1.25-245)+.49;
 return mix(land,beach,south);
}
const N=mobile?240:320,geo=new T.PlaneGeometry(SIZE,SIZE,N,N);geo.rotateX(-Math.PI/2);const p=geo.attributes.position, heights=new Float32Array(p.count),cols=new Float32Array(p.count*3),c=new T.Color(),green=new T.Color(0x527f45),sand=new T.Color(0xe8d6aa),rock=new T.Color(0x747d80),snow=new T.Color(0xe7edf2),sea=new T.Color(0x4caa9e);
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=rawHeight(x,z);p.setY(i,y);heights[i]=y}
geo.computeVertexNormals();const normals=geo.attributes.normal;
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),w=weights(x,z),slope=1-normals.getY(i);c.copy(green).lerp(rock,smooth(.1,.5,slope)+0.0).lerp(snow,w.east*smooth(45,90,y));c.lerp(sand,w.south*(1-smooth(1,5,y)));if(y<0)c.copy(sea).lerp(sand,.25);c.multiplyScalar(.9+.17*noise(x*.17,z*.17));cols.set([c.r,c.g,c.b],i*3)}
geo.setAttribute('color',new T.BufferAttribute(cols,3));const groundMesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));stage.add(groundMesh);
// Match the actual triangulated visual heightfield.
function ground(x,z){const u=clamp((x+HALF)/SIZE*N,0,N-.00001),v=clamp((z+HALF)/SIZE*N,0,N-.00001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*(N+1)+i,l=N+1;return a+b<=1?heights[k]*(1-a-b)+heights[k+1]*a+heights[k+l]*b:heights[k+l+1]*(a+b-1)+heights[k+1]*(1-b)+heights[k+l]*(1-a)}
// Tropical water: analytic animated surface; the shared atoll ground supplies the shoreline.
const wg=new T.PlaneGeometry(1800,1800,1,1);wg.rotateX(-Math.PI/2);
const water=new T.Mesh(wg,new T.ShaderMaterial({uniforms:{time:{value:0},sun:{value:new T.Color(0xb3e9df)}},vertexShader:'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 wp; uniform float time; uniform vec3 sun; void main(){float v=sin(wp.x*.29+wp.z*.16+time*1.4)*sin(wp.z*.37-time*.9);float w=sin(wp.x*.64-wp.z*.43+time)*.5+.5;float f=pow(1.-abs(normalize(cameraPosition-wp).y),3.);vec3 c=mix(vec3(.035,.40,.48),vec3(.16,.67,.60),.5+v*.24);c=mix(c,sun,f*.58+pow(w,14.)*.1);gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace('; #include',';\n#include')}));water.position.y=WATER+.015;stage.add(water);
const trunks=[],treePos={pine:[],palm:[],'common-tree':[]};for(let i=0;i<(mobile?950:1450);i++){const x=(rand()-.5)*SIZE*.93,z=(rand()-.5)*SIZE*.93,y=ground(x,z),w=weights(x,z);if(y<1.1||y>63||Math.hypot(x,z-spawnZ)<10||Math.abs(ground(x+2,z)-y)>2.5||Math.abs(ground(x,z+2)-y)>2.5)continue;const type=w.south>.72?'palm':w.north>.5||w.east>.62?'pine':'common-tree';const h=type==='palm'?5+rand()*5:4+rand()*8;treePos[type].push({x,y,z,h,a:rand()*6.28});trunks.push({x,z,r:.45})}
function fallbackTrees(type,points){const palm=type==='palm',g=new T.Group(),trunk=new T.InstancedMesh(new T.CylinderGeometry(.13,.27,1,7),M(0x78614a),points.length),leaves=new T.InstancedMesh(palm?new T.SphereGeometry(1,7,5):new T.ConeGeometry(1,1,8),M(palm?0x40854b:0x2f5d39),points.length),o=new T.Object3D();points.forEach((q,i)=>{o.position.set(q.x,q.y+q.h*.35,q.z);o.scale.set(1,q.h*.7,1);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);o.position.y=q.y+q.h*.78;o.scale.set(q.h*.24,q.h*(palm?.21:.58),q.h*.24);o.updateMatrix();leaves.setMatrixAt(i,o.matrix)});g.add(trunk,leaves);stage.add(g);return g}
for(const [type,points] of Object.entries(treePos)){if(!points.length)continue;const fallback=fallbackTrees(type,points);loader.load('./assets/vegetation/'+type+'.glb',g=>{const root=g.scene;root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),size=b.getSize(V()),center=b.getCenter(V());if(size.y<.01)return;const group=new T.Group(),o=new T.Object3D(),base=new T.Matrix4();root.traverse(m=>{if(!m.isMesh)return;const inst=new T.InstancedMesh(m.geometry,m.material,points.length);points.forEach((q,i)=>{const k=q.h/size.y;o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.a,0);o.scale.setScalar(k);o.updateMatrix();base.makeTranslation(-center.x,-b.min.y,-center.z);inst.setMatrixAt(i,o.matrix.clone().multiply(base).multiply(m.matrixWorld))});group.add(inst)});stage.add(group);fallback.visible=false},undefined,()=>{})}
// Wildlife factory: meshes reuse the original deer primitives; no third-party assets.
const animals=[],speciesNames={deer:'鹿',bird:'鳥',swallow:'燕子',boar:'野豬',chicken:'雞',cow:'牛',sheep:'羊'};
const geom=new T.SphereGeometry(1,14,10),legGeom=new T.CylinderGeometry(.8,1,1,7);
const mat={deer:[M(0xa87a4c),M(0xd1b488),M(0x3b322c)],boar:[M(0x514034),M(0x765744),M(0xe2d2ac)],cow:[M(0xe6dfcc),M(0x51483f),M(0xc9bcb0)],sheep:[M(0xe5d9ba),M(0xf3eadd),M(0x47403b)],chicken:[M(0x987449),M(0xdac298),M(0xc13932)],bird:[M(0x49637a),M(0xb5c2bd),M(0xdab15d)],swallow:[M(0x243c48),M(0xe7e9e3),M(0x19262d)]};
const invisible=new T.MeshBasicMaterial({visible:false,depthWrite:false});
function ell(p,x,y,z,sx,sy,sz,m){const o=new T.Mesh(geom,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function limb(p,x,y,z,r,len,m){const g=new T.Group();g.position.set(x,y,z);p.add(g);const o=new T.Mesh(legGeom,m);o.position.y=-len/2;o.scale.set(r,len,r);g.add(o);return g}
function animal(x,z,i,type='deer'){
 const g=new T.Group(),legs=[],wings=[];stage.add(g);
 const [fur,belly,detail]=mat[type],flying=type==='bird'||type==='swallow';
 let head=[0,1.68,-.77,.23],body=[.85,1.6,1.85],barY=2.37,flightY=flying?(type==='swallow'?7+rand()*6:4+rand()*5):0;
 if(type==='deer'){
  ell(g,0,1,0,.33,.39,.79,fur);ell(g,0,1,.48,.28,.34,.29,belly);
  ell(g,0,1.39,-.51,.22,.44,.23,fur).rotation.x=-.28;ell(g,0,1.7,-.79,.20,.21,.31,fur);
  ell(g,0,1.63,-1,.13,.10,.12,detail);
  for(const s of [-1,1]){
   ell(g,s*.19,1.84,-.66,.12,.19,.07,fur).rotation.z=-s*.65;
   ell(g,s*.17,1.73,-.91,.045,.045,.04,detail);
   if(i%3===0){const ant=limb(g,s*.12,1.93,-.7,.030,.39,belly);ant.rotation.z=s*.5;ant.rotation.x=Math.PI;limb(ant,0,-.18,0,.022,.19,belly).rotation.z=s*.7}
  }
  for(const s of [-1,1])for(const k of [-1,1]){const l=limb(g,s*.23,.87,k*.47,.085,.70,fur);ell(l,0,-.69,0,.08,.08,.12,detail);legs.push(l)}
 }else if(type==='boar'){
  ell(g,0,.90,0,.51,.48,.79,fur);ell(g,0,.96,-.62,.37,.38,.37,fur);
  ell(g,0,.85,-.96,.24,.18,.26,belly);ell(g,0,.84,-1.16,.24,.15,.13,detail);
  for(const s of [-1,1]){
   ell(g,s*.26,1.20,-.63,.13,.20,.12,fur).rotation.z=-s*.4;
   ell(g,s*.23,.90,-1.03,.060,.10,.10,mat.cow[0]).rotation.z=s*.4;
   ell(g,s*.25,1.02,-.90,.038,.04,.025,detail);
  }
  for(const s of [-1,1])for(const k of [-1,1])legs.push(limb(g,s*.35,.58,k*.51,.13,.42,fur));
  head=[0,.96,-.76,.37];body=[1.12,1.15,1.78];barY=1.70;
 }else if(type==='cow'){
  ell(g,0,1.42,0,.68,.68,1.16,fur);
  for(const q of [[-.41,1.64,-.24,.27,.31,.34],[.39,1.36,.48,.25,.30,.37],[-.23,1.76,.56,.32,.23,.30]])ell(g,...q,belly);
  ell(g,0,1.7,-.93,.46,.45,.50,fur);ell(g,0,1.44,-1.32,.35,.23,.26,detail);
  for(const s of [-1,1]){
   ell(g,s*.40,1.95,-1.01,.28,.15,.14,fur);
   const horn=limb(g,s*.28,2.06,-1.0,.11,.28,detail);horn.rotation.z=s*.6;horn.rotation.x=Math.PI;
   ell(g,s*.24,1.76,-1.34,.045,.042,.04,belly);
  }
  for(const s of [-1,1])for(const k of [-1,1]){const l=limb(g,s*.47,1.04,k*.73,.16,.82,fur);ell(l,0,-.83,0,.16,.1,.19,belly);legs.push(l)}
  limb(g,0,1.47,1.08,.06,.59,belly).rotation.x=-.5;
  head=[0,1.69,-1.04,.49];body=[1.45,2.15,2.8];barY=2.76;
 }else if(type==='sheep'){
  ell(g,0,1.0,0,.47,.46,.73,fur);
  for(let k=0;k<20;k++){const a=k*2.39996;ell(g,Math.cos(a)*.39,.80+(k%5)*.11,Math.sin(a)*.65,.20,.19,.22,belly)}
  ell(g,0,1.19,-.68,.20,.24,.25,detail);ell(g,0,1.14,-.91,.17,.13,.20,fur);
  for(const s of [-1,1])ell(g,s*.20,1.30,-.64,.16,.11,.12,detail);
  for(const s of [-1,1])for(const k of [-1,1])legs.push(limb(g,s*.29,.66,k*.44,.10,.45,detail));
  head=[0,1.20,-.72,.28];body=[1.16,1.48,1.87];barY=1.90;
 }else if(type==='chicken'){
  ell(g,0,.54,0,.27,.39,.36,fur);ell(g,0,.67,-.31,.18,.24,.20,belly);
  ell(g,0,.89,-.43,.15,.17,.16,fur);ell(g,0,.85,-.65,.07,.04,.13,mat.chicken[2]);
  for(const s of [-1,1]){ell(g,s*.13,.92,-.55,.024,.025,.025,detail);ell(g,s*.23,.54,.05,.09,.23,.22,belly).rotation.z=s*.27}
  for(let k=0;k<3;k++)ell(g,0,1.06+k*.050,-.37+k*.045,.068,.10,.061,mat.chicken[2]);
  ell(g,0,.66,.38,.12,.25,.17,fur).rotation.x=-.5;
  for(const s of [-1,1]){const l=limb(g,s*.10,.26,0,.045,.23,detail);legs.push(l);for(const k of [-1,0,1])ell(l,k*.07,-.22,-.10,.030,.023,.12,detail)}
  head=[0,.88,-.45,.18];body=[.63,1.1,1.01];barY=1.35;
 }else{
  const sw=type==='swallow',width=sw?.13:.21;
  ell(g,0,0,0,width,sw?.12:.18,sw?.30:.38,fur);
  ell(g,0,.04,-.27,sw?.10:.15,sw?.10:.14,sw?.14:.17,fur);
  ell(g,0,.025,-.46,.05,.035,.10,detail);
  for(const s of [-1,1]){
   ell(g,s*.08,.10,-.35,.018,.021,.020,belly);
   const pivot=new T.Group();pivot.position.set(s*width,.04,0);g.add(pivot);
   ell(pivot,s*(sw?.35:.42),-.02,.045,sw?.43:.49,.045,sw?.15:.22,fur).rotation.z=-s*.15;
   wings.push(pivot);
   if(sw)ell(g,s*.09,-.02,.43,.052,.027,.30,fur).rotation.y=s*.33;
  }
  if(!sw)ell(g,0,-.03,.37,.14,.045,.22,belly);
  head=[0,.04,-.29,sw?.13:.18];body=[sw?.35:.55,sw?.32:.48,sw?.84:1.0];barY=.64;
 }
 const target=new T.Mesh(new T.BoxGeometry(...body),invisible);
 target.position.y=flying?0:body[1]/2;g.add(target);
 const headTarget=new T.Mesh(new T.SphereGeometry(head[3],12,10),invisible);headTarget.position.set(...head.slice(0,3));g.add(headTarget);
 const healthGroup=new T.Group();healthGroup.position.set(0,barY,0);g.add(healthGroup);
 const hbBack=new T.Mesh(new T.PlaneGeometry(.95,.13),new T.MeshBasicMaterial({color:0x152b31,transparent:true,opacity:.76,depthTest:false,depthWrite:false,side:T.DoubleSide}));
 const hbFill=new T.Mesh(new T.PlaneGeometry(.89,.085),new T.MeshBasicMaterial({color:0x58e29d,depthTest:false,depthWrite:false,side:T.DoubleSide}));
 hbBack.renderOrder=19;hbFill.renderOrder=20;hbFill.position.z=.004;healthGroup.add(hbBack,hbFill);healthGroup.visible=false;
 const origin=V(x,0,z),heading=rand()*Math.PI*2;
 g.position.set(x,ground(x,z)+flightY,z);
 animals.push({g,legs,target,headTarget,healthGroup,hbFill,x,z,origin,i,type,flying,flightY,wings,phase:rand()*6.28,hp:100,maxHp:100,hit:0,respawn:0,fleeUntil:0,fleeHeading:heading,fleeTurn:0,heading,healthUntil:0})
}
const wildlifeSpec=[{type:'deer',count:26,region:'central',groups:5},{type:'boar',count:18,region:'central',groups:4},{type:'cow',count:14,region:'central',groups:3},{type:'sheep',count:22,region:'alps',groups:4},{type:'chicken',count:20,region:'central',groups:4},{type:'bird',count:22,region:'central',groups:5},{type:'swallow',count:26,region:'coast',groups:5}];
let animalIndex=0;
for(const s of wildlifeSpec)for(let group=0;group<s.groups;group++){
 const gx=s.region==='alps'?75+rand()*210:s.region==='coast'?(rand()-.5)*320:(rand()-.5)*300;
 const gz=s.region==='coast'?120+rand()*210:(rand()-.5)*320;
 for(let j=0;j<Math.ceil(s.count/s.groups);j++){
  if(group*Math.ceil(s.count/s.groups)+j>=s.count)continue;
  const x=gx+(rand()-.5)*11,z=gz+(rand()-.5)*11;
  if(Math.abs(x)>HALF-12||Math.abs(z)>HALF-12||ground(x,z)<.7)continue;
  animal(x,z,animalIndex++,s.type);
 }
}
// Ensure each species has a visible introductory herd near the player, using
// safe terrain and maintaining 10m group spacing. Do not duplicate species
// if the initial seeded placement already has sufficient nearby examples.
for(const [i,s] of wildlifeSpec.entries()){
 const nearby=animals.filter(a=>a.type===s.type&&Math.hypot(a.x,a.z-spawnZ)<70);
 if(nearby.length>=3)continue;
 let created=0;
 for(let j=0;j<30&&created<4;j++){
  const ang=i*.897+j*.67,r=22+i*4+(j%3)*2,x=Math.sin(ang)*r,z=spawnZ+Math.cos(ang)*r;
  if(ground(x,z)<.7||!animalWalkableInitial(x,z))continue;
  animal(x,z,animalIndex++,s.type);created++;
 }
}
function animalWalkableInitial(x,z){return Math.abs(x)<HALF-8&&Math.abs(z)<HALF-8&&ground(x,z)>.7&&Math.abs(ground(x+1,z)-ground(x,z))<1.7&&Math.abs(ground(x,z+1)-ground(x,z))<1.7}
// Use the actual GUN game URL and its native rendering functions as a transparent layer.
let gunVisual=null,nativeGunFrame=null,nativeGunReady=false,nativeGunFailed=false,nativeGunAssets={};
if(!previewEnabled){
 nativeGunFrame=document.createElement('iframe');nativeGunFrame.id='huntGunNative';nativeGunFrame.title='GUN native first-person viewmodel';nativeGunFrame.setAttribute('aria-hidden','true');nativeGunFrame.tabIndex=-1;
 nativeGunFrame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:1;background:transparent;visibility:hidden';
 nativeGunFrame.src='../GUN/?viewmodel=or-sport&v=4';$('world').append(nativeGunFrame);
 const start=performance.now();let statusAt=0;
 gunVisual={get assets(){return nativeGunAssets},draw(s){
  if(!nativeGunFailed)try{
   const w=nativeGunFrame.contentWindow;
   if(w?.exodusViewmodelReady&&typeof w.exodusViewmodelRender==='function'){
    if(w.exodusViewmodelRender(s)){nativeGunReady=true;nativeGunFrame.style.visibility='visible';if(performance.now()-statusAt>500){nativeGunAssets=w.exodusViewmodelStatus?.()||{};statusAt=performance.now()}return true}
    nativeGunFailed=true;
   }else if(w?.exodusReady||performance.now()-start>15000)nativeGunFailed=true;
  }catch(e){nativeGunFailed=true;console.warn('Native GUN viewmodel',e)}
  if(nativeGunFailed){nativeGunReady=false;nativeGunFrame.remove();if(!this.fallback)try{this.fallback=createGunViewmodel($('world'))}catch(e){console.warn('GUN fallback unavailable',e)}if(this.fallback){this.fallback.draw(s);nativeGunAssets=this.fallback.assets;return true}}
  return false;
 }};
}
// Compatibility fallback only when the original visual pipeline cannot initialize. Normalize geometry around grip sockets.
const gunRoot=new T.Group(),knifeRoot=new T.Group();viewScene.add(gunRoot,knifeRoot);
const skin=M(0xc89575,.88),metal=M(0x505b61,.31,.65),grip=M(0x263033,.8);
const assets={hand:0,sidearm:0,blade:0};
function box(parent,x,y,z,w,h,d,mat){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m}
function arm(parent,x,y,z,side,angle=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.z=angle;const palm=ell(g,0,0,0,.065,.061,.09,skin);for(let i=0;i<4;i++)ell(g,(i-1.5)*.027,.036,-.048,.017,.034,.050,skin);ell(g,side*.058,.015,-.02,.025,.038,.055,skin);const wrist=V(0,-.018,.075),elbow=V(side*.12,-.22,.43),d=elbow.clone().sub(wrist),arm=new T.Mesh(new T.CylinderGeometry(.058,.093,d.length()+.035,16),skin);arm.position.copy(wrist).add(elbow).multiplyScalar(.5);arm.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());g.add(arm);const socket=new T.Group();g.add(socket);return {g,palm,socket,arm}}
const right=arm(gunRoot,.06,-.13,-.46,1,-.18),left=arm(gunRoot,-.035,-.14,-.49,-1,.65),knifeHand=arm(knifeRoot,.10,-.12,-.49,1,-.3);
const gunSlot=new T.Group();gunSlot.position.set(.065,-.055,-.53);gunRoot.add(gunSlot);
const fakeGun=new T.Group();gunSlot.add(fakeGun);box(fakeGun,0,.03,0,.085,.10,.30,metal);box(fakeGun,0,-.07,.075,.074,.17,.09,grip);box(fakeGun,0,.09,-.08,.022,.024,.025,metal);
const knifeSlot=new T.Group();knifeSlot.position.set(.105,-.07,-.49);knifeRoot.add(knifeSlot);const fakeBlade=new T.Group();knifeSlot.add(fakeBlade);box(fakeBlade,0,-.02,0,.045,.14,.045,grip);const blade=box(fakeBlade,0,.115,-.02,.052,.16,.014,metal);blade.rotation.z=-.24;
const GUN='../GUN/assets/';
function fitModel(root,nodeName,parent,dims,rotation,centerOffset=V()){root.updateMatrixWorld(true);const obj=nodeName?root.getObjectByName(nodeName):root;if(!obj)throw Error('GLB node '+nodeName);const clone=obj.clone(true);if(nodeName){clone.matrix.copy(obj.matrixWorld);clone.matrix.decompose(clone.position,clone.quaternion,clone.scale)}const normalized=new T.Group();normalized.add(clone);normalized.updateMatrixWorld(true);const b=new T.Box3().setFromObject(normalized),s=b.getSize(V()),mid=b.getCenter(V());if(s.length()<.001)throw Error('empty GLB');const k=Math.min(dims[0]/Math.max(s.x,.001),dims[1]/Math.max(s.y,.001),dims[2]/Math.max(s.z,.001));const offset=new T.Group();offset.add(normalized);normalized.position.copy(mid).multiplyScalar(-1);offset.scale.setScalar(k);offset.rotation.set(...rotation);offset.position.copy(centerOffset);parent.add(offset);return offset}
if(!gunVisual)loader.load(GUN+'viewmodel/hands-fitted.glb',g=>{try{for(const h of [right,left,knifeHand]){fitModel(g.scene,'HandGrip',h.socket,[.17,.11,.15],[0,-Math.PI/2,Math.PI/2]);if(h===left)h.socket.scale.x=-1;h.palm.visible=false;for(const child of h.g.children)if(child!==h.socket&&child!==h.arm&&child!==h.palm)child.visible=false}assets.hand=1}catch(e){console.warn(e)}},undefined,e=>console.warn('hand fallback',e));
if(!gunVisual)loader.load(GUN+'author-authorized-converted/visual-props-preview.glb',g=>{try{fitModel(g.scene,'Cube.011',gunSlot,[.31,.21,.13],[0,Math.PI/2,0]);fakeGun.visible=false;assets.sidearm=1}catch(e){console.warn(e)}},undefined,e=>console.warn('sidearm fallback',e));
if(!gunVisual)loader.load(GUN+'author-authorized/karambit_game.glb',g=>{try{fitModel(g.scene,null,knifeSlot,[.26,.30,.11],[0,0,Math.PI],V(0,.06,0));fakeBlade.visible=false;assets.blade=1}catch(e){console.warn(e)}},undefined,e=>console.warn('blade fallback',e));
let audio=null;function cue(kind){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=kind==='gun'?'triangle':'sine';o.frequency.setValueAtTime(kind==='gun'?130:320,t);o.frequency.exponentialRampToValueAtTime(kind==='gun'?44:85,t+.12);g.gain.setValueAtTime(.10,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.17)}catch{}}
let player={x:0,z:spawnZ,yaw:0,pitch:0},playing=false,paused=false,ended=false,weapon='gun',aim=false,focus=0,ammo=12,reserve=48,score=0,shots=0,hits=0,clock=0,timeLeft=180,last=0,attackAge=9,reloadAge=0,move=0,hitFlash=0;
const keys=new Set(),ray=new T.Raycaster(),direction=V(),joy={x:0,y:0,id:null},look={id:null,x:0,y:0};
$('name').textContent='狩獵';$('en').textContent='WILD RESERVE / OPEN WORLD';$('title').textContent='WILD RESERVE';const help='大型連續地形 · 中央山脈、阿爾卑斯與馬爾地夫。左側移動，右側拖曳視角；僅使用槍械。頭部命中立即倒下，其他命中扣血並觸發 10 公尺群體逃跑 20 秒。180 秒虛構目標挑戰。';$('description').textContent=help;
const style=document.createElement('style');style.textContent=`#controls{justify-content:flex-end;gap:7px;left:auto;right: max(14px,env(safe-area-inset-right));bottom:calc(env(safe-area-inset-bottom) + 18px);width:min(57%,420px);flex-wrap:wrap}#controls button{min-width:54px;min-height:47px;max-width:95px;background:#152e37a8;backdrop-filter:blur(8px)}#controls button.active{background:#dbefc9;color:#17352a}#controls #huntAim{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:66px;height:66px;min-width:66px;border-radius:50%;border:1px solid #e2eee780;background:linear-gradient(145deg,#d9e8e52b,#142b35c9);box-shadow:inset 0 0 0 4px #ffffff0d,0 4px 15px #0005;color:#f1f8f4;backdrop-filter:blur(12px);transition:background .18s,box-shadow .18s,transform .15s;padding:0;touch-action:none}#huntAim span{font-size:10px;letter-spacing:1px;line-height:1}#controls #huntAim.active{background:linear-gradient(145deg,#e3f4df,#9dc6a8);color:#163c2c;border-color:#eaffdf;box-shadow:0 0 16px #b6efb95c,inset 0 0 0 4px #ffffff45}#controls #huntAim:active{transform:scale(.94)}#huntJoy{position:absolute;z-index:3;left:max(20px,env(safe-area-inset-left));bottom:calc(env(safe-area-inset-bottom) + 24px);width:112px;height:112px;border:1px solid #fff7;border-radius:50%;background:#17323c68;touch-action:none}#huntJoy i{position:absolute;left:35px;top:35px;width:42px;height:42px;border:1px solid #fffd;border-radius:50%;background:#d5e8d8a0;pointer-events:none}#huntCross{position:absolute;z-index:2;left:50%;top:50%;width:24px;height:24px;transform:translate(-50%,-50%);pointer-events:none;color:white}#huntCross:before,#huntCross:after{content:'';position:absolute;background:currentColor;box-shadow:0 1px 4px #000}#huntCross:before{left:11px;top:3px;width:2px;height:18px}#huntCross:after{top:11px;left:3px;width:18px;height:2px}#huntCross.hit{color:#eacb81;transform:translate(-50%,-50%) rotate(45deg)}#huntZone{position:absolute;z-index:2;top:calc(env(safe-area-inset-top) + 145px);left:12px;padding:6px 10px;border-radius:9px;background:#142c36a0;font-size:11px;pointer-events:none}#huntMini{position:absolute;z-index:2;left:auto;bottom:auto;right:12px;top:calc(env(safe-area-inset-top) + 145px);width:92px;height:92px;border-radius:12px;border:1px solid #fff7;pointer-events:none}#stats{font-size:12px}#prompt{font-size:12px;pointer-events:none}@media(max-height:480px){#huntJoy{width:92px;height:92px}#huntJoy i{left:25px;top:25px}#huntMini{top:85px;width:68px;height:68px}#huntZone{top:85px}#controls button{min-height:40px}}`;document.head.append(style);
function element(tag,id){const e=document.createElement(tag);e.id=id;$('world').append(e);return e}
const stick=element('div','huntJoy'),knob=document.createElement('i');stick.append(knob);const cross=element('div','huntCross'),zone=element('div','huntZone'),mini=element('canvas','huntMini');mini.width=mini.height=128;
const mapctx=mini.getContext('2d'),mapbase=document.createElement('canvas');mapbase.width=mapbase.height=128;const mc=mapbase.getContext('2d');for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=(i/128-.5)*SIZE,z=(j/128-.5)*SIZE,h=ground(x,z);mc.fillStyle=h<=0?'#448f9c':h>60?'#d8e5e3':h>27?'#81917e':z>150?'#c5c6a0':'#587e55';mc.fillRect(i,j,1,1)}
function drawMap(){mapctx.drawImage(mapbase,0,0);const x=(player.x/SIZE+.5)*128,z=(player.z/SIZE+.5)*128;mapctx.save();mapctx.translate(x,z);mapctx.rotate(player.yaw);mapctx.fillStyle='#fff';mapctx.beginPath();mapctx.moveTo(0,-6);mapctx.lineTo(4,4);mapctx.lineTo(-4,4);mapctx.fill();mapctx.restore()}
const buttons={};function button(id,label,action){const b=document.createElement('button');b.textContent=label;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(playing)action()};$('controls').append(b);buttons[id]=b;return b}
// Hunting is a rifle-only mode. The GUN source remains unchanged.
const aimButton=button('aim','瞄準',()=>{aim=!aim});aimButton.id='huntAim';aimButton.setAttribute('aria-label','切換瞄準');aimButton.innerHTML='<svg viewBox="0 0 48 48" width="30" height="30" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="1.5"/><path d="M24 4v11m0 18v11M4 24h11m18 0h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="24" r="2" fill="currentColor"/></svg><span>瞄準</span>';button('reload','裝填',reload);button('attack','射擊',attack);
function reload(){if(ammo<12&&reserve>0&&reloadAge===0){reloadAge=1.05;aim=false}}
const FLEE_RADIUS=10,FLEE_SECONDS=20,BODY_DAMAGE=38;
function triggerFlee(victim){
 const cx=victim.g.position.x,cz=victim.g.position.z;
 for(const a of animals){
  if(a.hp<=0||a.respawn||a.hit)continue;
  const dx=a.g.position.x-cx,dz=a.g.position.z-cz;
  if(a!==victim&&(a.type!==victim.type||dx*dx+dz*dz>FLEE_RADIUS*FLEE_RADIUS))continue;
  // Face away from the shot and retain 20 seconds of alertness, including flockmates.
  const awayX=a.g.position.x-player.x,awayZ=a.g.position.z-player.z;
  const jitter=(a.phase%1-.5)*.7;
  a.fleeHeading=Math.atan2(awayX,awayZ)+jitter;
  a.fleeUntil=Math.max(a.fleeUntil,clock+FLEE_SECONDS);
  a.healthUntil=Math.max(a.healthUntil,clock+4);
 }
}
function markHit(a,isHead){
 hits++;hitFlash=.3;
 if(isHead){a.hp=0;score+=150;a.hit=.001;a.fleeUntil=0;a.healthUntil=0;return}
 a.hp=Math.max(0,a.hp-BODY_DAMAGE);
 a.healthUntil=clock+4;
 if(a.hp<=0){score+=100;a.hit=.001;a.fleeUntil=0;return}
 score+=25;triggerFlee(a);
}
function attack(){
 if(!playing||reloadAge>0||attackAge<.30)return;
 if(ammo<=0){reload();return}
 attackAge=0;shots++;cue('gun');ammo--;
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 ray.setFromCamera({x:0,y:0},camera);ray.far=75;
 // Nearest intersection wins. A torso must not override a head hit.
 const colliders=animals.filter(a=>a.hp>0&&!a.hit&&!a.respawn&&a.g.visible)
   .flatMap(a=>[a.headTarget,a.target]);
 const impacts=ray.intersectObjects(colliders,false);
 const first=impacts[0];
 if(first&&clearTerrain(first.distance)){
  const a=animals.find(a=>a.headTarget===first.object||a.target===first.object);
  if(a){
   // The body's coarse collision box extends into the neck.
   // Prefer that same animal's actual head collider when it is virtually coincident.
   const head=impacts.find(h=>h.object===a.headTarget&&h.distance<=first.distance+.36);
   markHit(a,!!head);
  }
 }
}
// Game-only occlusion: terrain and scenery should interrupt a virtual hit.
function clearTerrain(d){const r=ray.ray,p=V();for(let t=.5;t<d;t+=.75){r.at(t,p);const h=ground(p.x,p.z);if(p.y<h+.08||trunks.some(q=>(q.x-p.x)**2+(q.z-p.z)**2<q.r*q.r&&p.y<h+4))return false}return true}
function stickUpdate(e){const r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.34),y=(e.clientY-r.top-r.height/2)/(r.height*.34),m=Math.max(1,Math.hypot(x,y));joy.x=x/m;joy.y=y/m;knob.style.transform='translate('+joy.x*r.width*.30+'px,'+joy.y*r.height*.30+'px)'}
stick.onpointerdown=e=>{if(!playing)return;e.preventDefault();stick.setPointerCapture(e.pointerId);joy.id=e.pointerId;stickUpdate(e)};stick.onpointermove=e=>{if(e.pointerId===joy.id)stickUpdate(e)};function endJoy(){joy.id=null;joy.x=joy.y=0;knob.style.transform=''}stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=endJoy;
const canvas=renderer.domElement;canvas.onpointerdown=e=>{if(!playing||look.id!==null)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY};canvas.onpointermove=e=>{if(e.pointerId!==look.id)return;const k=aim?.0022:.004;player.yaw-=(e.clientX-look.x)*k;player.pitch=clamp(player.pitch-(e.clientY-look.y)*k,-1.12,1.12);look.x=e.clientX;look.y=e.clientY};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{look.id=null};canvas.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{if(!playing)return;if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat)return;if(e.code==='Space')attack();if(e.code==='KeyR')reload();if(e.code==='KeyQ'&&weapon==='gun')aim=!aim});addEventListener('keyup',e=>keys.delete(e.code));
function clearInput(){keys.clear();endJoy();look.id=null}
function pose(){camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0);camera.position.set(player.x,ground(player.x,player.z)+1.7+Math.sin(clock*8)*move*.025,player.z);camera.fov=mix(68,47,focus);camera.updateProjectionMatrix()}
function walk(dt){let x=joy.x+(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),z=joy.y+(keys.has('KeyS')?1:0)-(keys.has('KeyW')?1:0);if(keys.has('ArrowLeft'))player.yaw+=dt*1.5;if(keys.has('ArrowRight'))player.yaw-=dt*1.5;if(keys.has('ArrowUp'))player.pitch=clamp(player.pitch+dt,-1.12,1.12);if(keys.has('ArrowDown'))player.pitch=clamp(player.pitch-dt,-1.12,1.12);const m=Math.max(1,Math.hypot(x,z));x/=m;z/=m;move=mix(move,Math.min(1,Math.hypot(x,z)),dt*7);const speed=(keys.has('ShiftLeft')?11:6.8)*(aim?.64:1),dx=(x*Math.cos(player.yaw)+z*Math.sin(player.yaw))*speed*dt,dz=(-x*Math.sin(player.yaw)+z*Math.cos(player.yaw))*speed*dt;
 function allowed(a,b){return Math.abs(a)<HALF-8&&Math.abs(b)<HALF-8&&ground(a,b)>.12&&Math.abs(ground(a,b)-ground(player.x,player.z))<1.2&&!trunks.some(q=>(q.x-a)**2+(q.z-b)**2<q.r*q.r)}
 if(allowed(player.x+dx,player.z))player.x+=dx;if(allowed(player.x,player.z+dz))player.z+=dz;
}
function updateAnimals(dt){
 for(const a of animals){
  if(a.hit){a.hit+=dt;a.g.scale.setScalar(Math.max(.02,1-a.hit*.7));if(a.flying)a.g.position.y-=dt*.85;
   if(a.hit>1.3){a.g.visible=false;a.hit=0;a.respawn=5}continue}
  if(a.respawn){a.respawn=Math.max(0,a.respawn-dt);if(a.respawn)continue;
   a.hp=a.maxHp;a.fleeUntil=a.healthUntil=0;a.g.visible=true;a.g.scale.setScalar(1);
   a.g.position.set(a.origin.x,ground(a.origin.x,a.origin.z)+a.flightY,a.origin.z)}
  const fleeing=clock<a.fleeUntil,cx=a.g.position.x,cz=a.g.position.z;
  let nx=cx,nz=cz;
  if(fleeing){
   a.fleeTurn+=dt;
   if(a.fleeTurn>.55){
    a.fleeTurn=0;
    const ax=cx+Math.sin(a.fleeHeading)*5,az=cz+Math.cos(a.fleeHeading)*5;
    if(!a.flying&&!animalWalkable(cx,cz,ax,az))a.fleeHeading+=(a.i%2?1:-1)*(.55+rand()*.55);
    else a.fleeHeading+=clamp(wrapAngle(Math.atan2(cx-player.x,cz-player.z)-a.fleeHeading),-.17,.17)
   }
   const speed=a.flying?(a.type==='swallow'?15:11):a.type==='cow'?6:a.type==='boar'?8.6:a.type==='chicken'?5.5:7.8;
   nx+=Math.sin(a.fleeHeading)*speed*dt;nz+=Math.cos(a.fleeHeading)*speed*dt;
  }else{
   const drift=a.flying?14:5;
   const tx=a.x+Math.sin(clock*(a.flying?.33:.37)+a.phase)*drift;
   const tz=a.z+Math.cos(clock*(a.flying?.29:.43)+a.phase)*drift*.65;
   const dx=tx-cx,dz=tz-cz,len=Math.hypot(dx,dz),speed=a.flying?(a.type==='swallow'?6:4):a.type==='chicken'?.8:1.1;
   if(len>.02){nx+=dx/len*Math.min(len,speed*dt);nz+=dz/len*Math.min(len,speed*dt)}
  }
  if(a.flying){
   if(fleeing&&(Math.abs(nx)>HALF-12||Math.abs(nz)>HALF-12))a.fleeHeading+=Math.PI*.25;
   nx=clamp(nx,-HALF+10,HALF-10);nz=clamp(nz,-HALF+10,HALF-10);
  }else{
   const px=animalWalkable(cx,cz,nx,cz)?nx:cx;
   const pz=animalWalkable(px,cz,px,nz)?nz:cz;
   if(fleeing&&Math.abs(px-cx)+Math.abs(pz-cz)<.005)a.fleeHeading+=(a.i%2?1:-1)*dt*3;
   nx=px;nz=pz;
  }
  const dx=nx-cx,dz=nz-cz;
  if(Math.hypot(dx,dz)>.0005)a.g.rotation.y=mixAngle(a.g.rotation.y,Math.atan2(-dx,-dz),Math.min(1,dt*(fleeing?10:4)));
  a.g.position.set(nx,ground(nx,nz)+(a.flying?a.flightY+Math.sin(clock*(a.type==='swallow'?4.7:2.8)+a.phase)*(fleeing?.7:.4):0),nz);
  a.g.visible=Math.hypot(nx-player.x,nz-player.z)<240;
  a.healthGroup.visible=a.hp>0&&a.g.visible&&(clock<a.healthUntil||Math.hypot(nx-player.x,nz-player.z)<35);
  if(a.healthGroup.visible){
   a.healthGroup.quaternion.copy(camera.quaternion);const fraction=a.hp/a.maxHp;
   a.hbFill.scale.x=Math.max(.001,fraction);a.hbFill.position.x=-(1-fraction)*.445;
   a.hbFill.material.color.setHex(fraction>.55?0x58e29d:fraction>.25?0xffc76a:0xff6666);
  }
  if(a.flying){const flap=a.type==='swallow'?13:9;
   for(let j=0;j<a.wings.length;j++)a.wings[j].rotation.z=(j===0?-1:1)*(.20+Math.sin(clock*flap+a.phase)*(fleeing?.74:.47));
   a.g.rotation.z=Math.sin(clock*.65+a.phase)*.08;
  }else {const gait=fleeing?11:a.type==='chicken'?7:4;
   a.legs.forEach((leg,j)=>leg.rotation.x=Math.sin(clock*gait+a.phase+(j%2?Math.PI:0))*(fleeing?.58:.22))}
 }
}
function wrapAngle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function mixAngle(a,b,t){return a+wrapAngle(b-a)*t}
function animalWalkable(x,z,nx,nz){
 if(Math.abs(nx)>HALF-8||Math.abs(nz)>HALF-8)return false;
 const y=ground(nx,nz);
 if(y<.38||Math.abs(y-ground(x,z))>1.7)return false;
 return !trunks.some(q=>(q.x-nx)**2+(q.z-nz)**2<(q.r+.38)**2);
}
function updateView(dt){focus=mix(focus,aim?1:0,Math.min(1,dt*12));gunRoot.visible=true;knifeRoot.visible=false;const sway=Math.sin(clock*7)*move*.012,kick=attackAge<.20?Math.sin(Math.PI*attackAge/.20)*.055:0,lower=reloadAge?Math.sin(Math.PI*reloadAge/1.05)*.27:0;gunRoot.position.set(mix(.15,-.065,focus)+sway,mix(-.095,.025,focus)-lower+kick*.5,sway+kick);gunRoot.rotation.x=kick*1.5;const swing=attackAge<.55?Math.sin(Math.PI*attackAge/.55):0;knifeRoot.position.set(.12-swing*.24,-.10+swing*.07+sway,.06-swing*.14);knifeRoot.rotation.z=-swing*1.35;knifeRoot.rotation.y=swing*.45}
function hud(){ $('stats').textContent='SCORE '+score+'  ·  '+Math.ceil(timeLeft)+'s  ·  '+ammo+' / '+reserve;$('prompt').textContent=reloadAge?'裝填中':hitFlash>0?'目標命中 · +分':'拖曳視角 · 自由探索';zone.textContent=player.z>150?'MALDIVES / 環礁海岸':player.x>90?'ALPS / 冰雪山谷':'CENTRAL RANGE / 中央山脈';cross.classList.toggle('hit',hitFlash>0);buttons.aim.classList.toggle('active',aim);buttons.aim.setAttribute('aria-pressed',String(aim));buttons.attack.textContent='射擊';drawMap()}
function pause(){if(!playing)return;playing=false;paused=true;clearInput();$('title').textContent='暫停';$('description').textContent=help;$('start').textContent='繼續';$('overlay').hidden=false}
$('pause').onclick=pause;addEventListener('blur',pause);
$('start').onclick=()=>{if(previewEnabled)return;if(!paused){player={x:0,z:spawnZ,yaw:0,pitch:0};score=shots=hits=clock=0;timeLeft=180;ammo=12;reserve=48;weapon='gun';aim=false;focus=0;attackAge=9;reloadAge=0;hitFlash=0;for(const a of animals){a.hit=a.respawn=a.fleeUntil=a.fleeTurn=a.healthUntil=0;a.hp=a.maxHp;a.g.visible=true;a.g.scale.setScalar(1);a.g.position.set(a.origin.x,ground(a.origin.x,a.origin.z)+a.flightY,a.origin.z)}}paused=false;ended=false;playing=true;clearInput();$('overlay').hidden=true};
function finish(){playing=false;ended=true;clearInput();$('title').textContent='RESERVE COMPLETE';$('description').textContent='得分 '+score+' · 命中 '+hits+' / '+shots;$('start').textContent='再玩一次';$('overlay').hidden=false;try{const r=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');r.unshift({name:'狩獵',score:String(score),note:'命中 '+hits+'/'+shots,date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(r.slice(0,100)))}catch{}}
function resize(){const w=innerWidth,h=Math.max(1,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.5:2,Math.sqrt(2600000/(w*h))));renderer.setSize(w,h,false);camera.aspect=viewCamera.aspect=w/h;camera.updateProjectionMatrix();viewCamera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let lastHud=-1000;function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;water.material.uniforms.time.value=now*.001;if(previewEnabled){renderer.clear();previewRender(renderer,scene,camera,'hunting',{layout:{target:[0,8,0],wide:[-115,90,160],close:[-20,16,45],fov:58},ground});requestAnimationFrame(frame);return}if(playing){clock+=dt;timeLeft=Math.max(0,timeLeft-dt);attackAge+=dt;hitFlash=Math.max(0,hitFlash-dt);if(reloadAge){reloadAge=Math.max(0,reloadAge-dt);if(!reloadAge){const n=Math.min(12-ammo,reserve);ammo+=n;reserve-=n}}walk(dt);updateAnimals(dt);if(!timeLeft)finish()}updateView(dt);pose();if(now-lastHud>80){hud();lastHud=now}renderer.clear();renderer.render(scene,camera);if(!gunVisual?.draw({clock,attackAge,ammo,focus,reloadAge,move,weapon,hidden:false})){if(!nativeGunFrame||nativeGunFailed){renderer.clearDepth();renderer.render(viewScene,viewCamera)}}requestAnimationFrame(frame)}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;$('title').textContent='圖形載入中斷';$('description').textContent='請重新整理。';$('start').disabled=true;$('overlay').hidden=false;previewError('WebGL context lost')});
$('start').disabled=false;$('start').textContent='開始探索';window.huntDebug={get wildlife(){return wildlifeSpec.map(s=>({type:s.type,count:animals.filter(a=>a.type===s.type).length}))},get assets(){return gunVisual?.assets||assets},get originalGunRenderer(){return nativeGunReady},get rendererMode(){return nativeGunReady?'GUN native page':nativeGunFailed?'compatibility':'loading GUN page'},ground,treePos,animals,player:()=>player};requestAnimationFrame(frame);
