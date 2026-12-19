import {opponents,getSelected,portrait,roster} from './character-registry.js?v=pedestrian-4';
import {createDanceAvatar} from '../ball/dance-avatars.js?v=pedestrian-4';
import * as T from 'three';
import {scatterEnvironment} from './engine/environment-pcg-v1.js?v=2';
import {createGunViewmodel} from './hunting-gun-viewmodel-v3.js?v=3';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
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
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),w=weights(x,z),slope=1-normals.getY(i);c.copy(green).lerp(rock,smooth(.1,.5,slope)+0.0).lerp(snow,w.east*smooth(45,90,y));c.lerp(sand,w.south*(1-smooth(1,5,y)));if(y<0)c.copy(sea).lerp(sand,.25);const patch=.5+.5*Math.sin(x*.071+Math.sin(z*.045)*2)*Math.cos(z*.078);if(y>1.3&&y<42&&w.south<.55)c.lerp(new T.Color(0x8e9a54),patch*.38*(1-smooth(.15,.65,slope)));c.multiplyScalar(.82+.25*noise(x*.17,z*.17));cols.set([c.r,c.g,c.b],i*3)}
geo.setAttribute('color',new T.BufferAttribute(cols,3));const groundMesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.98}));stage.add(groundMesh);
// Match the actual triangulated visual heightfield.
function ground(x,z){const u=clamp((x+HALF)/SIZE*N,0,N-.00001),v=clamp((z+HALF)/SIZE*N,0,N-.00001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*(N+1)+i,l=N+1;return a+b<=1?heights[k]*(1-a-b)+heights[k+1]*a+heights[k+l]*b:heights[k+l+1]*(a+b-1)+heights[k+1]*(1-b)+heights[k+l]*(1-a)}
// Tropical water: analytic animated surface; the shared atoll ground supplies the shoreline.
const wg=new T.PlaneGeometry(1800,1800,1,1);wg.rotateX(-Math.PI/2);
const water=new T.Mesh(wg,new T.ShaderMaterial({uniforms:{time:{value:0},sun:{value:new T.Color(0xb3e9df)}},vertexShader:'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 wp; uniform float time; uniform vec3 sun; void main(){float v=sin(wp.x*.29+wp.z*.16+time*1.4)*sin(wp.z*.37-time*.9);float w=sin(wp.x*.64-wp.z*.43+time)*.5+.5;float f=pow(1.-abs(normalize(cameraPosition-wp).y),3.);vec3 c=mix(vec3(.035,.40,.48),vec3(.16,.67,.60),.5+v*.24);c=mix(c,sun,f*.58+pow(w,14.)*.1);gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace('; #include',';\n#include')}));water.position.y=WATER+.015;stage.add(water);
const trunks=[],treePos={pine:[],palm:[],'common-tree':[]};for(let i=0;i<(mobile?950:1450);i++){const x=(rand()-.5)*SIZE*.93,z=(rand()-.5)*SIZE*.93,y=ground(x,z),w=weights(x,z);if(y<1.1||y>63||Math.hypot(x,z-spawnZ)<10||Math.abs(ground(x+2,z)-y)>2.5||Math.abs(ground(x,z+2)-y)>2.5)continue;const type=w.south>.72?'palm':w.north>.5||w.east>.62?'pine':'common-tree';const h=type==='palm'?5+rand()*5:4+rand()*8;treePos[type].push({x,y,z,h,a:rand()*6.28});trunks.push({x,z,r:.45})}
function fallbackTrees(type,points){const palm=type==='palm',g=new T.Group(),trunk=new T.InstancedMesh(new T.CylinderGeometry(.13,.27,1,7),M(0x78614a),points.length),leaves=new T.InstancedMesh(palm?new T.SphereGeometry(1,7,5):new T.ConeGeometry(1,1,8),M(palm?0x40854b:0x2f5d39),points.length),o=new T.Object3D();points.forEach((q,i)=>{o.position.set(q.x,q.y+q.h*.35,q.z);o.scale.set(1,q.h*.7,1);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);o.position.y=q.y+q.h*.78;o.scale.set(q.h*.24,q.h*(palm?.21:.58),q.h*.24);o.updateMatrix();leaves.setMatrixAt(i,o.matrix)});g.add(trunk,leaves);stage.add(g);return g}
for(const [type,points] of Object.entries(treePos)){if(!points.length)continue;const fallback=fallbackTrees(type,points);loader.load('./assets/vegetation/'+type+'.glb',g=>{const root=g.scene;root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),size=b.getSize(V()),center=b.getCenter(V());if(size.y<.01)return;const group=new T.Group(),o=new T.Object3D(),base=new T.Matrix4();root.traverse(m=>{if(!m.isMesh)return;const inst=new T.InstancedMesh(m.geometry,m.material,points.length);points.forEach((q,i)=>{const k=q.h/size.y;o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.a,0);o.scale.setScalar(k);o.updateMatrix();base.makeTranslation(-center.x,-b.min.y,-center.z);inst.setMatrixAt(i,o.matrix.clone().multiply(base).multiply(m.matrixWorld))});group.add(inst)});stage.add(group);fallback.visible=false},undefined,()=>{})}
// Original PCG ground cover: decorative only; preserve the existing ground and navigation.
scatterEnvironment(stage,{profile:'forest',seed:991,bounds:[-HALF+8,HALF-8,-HALF+8,HALF-8],ground,accept:(x,z)=>ground(x,z)>1.1&&Math.hypot(x,z-spawnZ)>12,count:1550,scale:1.25,chunk:240,mobile});
scatterEnvironment(stage,{profile:'forest',seed:981,bounds:[-75,75,spawnZ-85,spawnZ+65],ground,accept:(x,z)=>ground(x,z)>1.1&&Math.hypot(x,z-spawnZ)>4,count:1700,scale:1.9,chunk:70,mobile});
// Precision wildlife meshes: lathed profiles, tapered anatomy, discrete feather and wool surfaces.
const animals=[],speciesNames={deer:'鹿',bird:'鳥',swallow:'燕子',boar:'野豬',chicken:'雞',cow:'牛',sheep:'羊'};
const mat={deer:[M(0x99744f),M(0xd1ad83),M(0x2b221e)],boar:[M(0x504033),M(0x7c6350),M(0xc6b69a)],cow:[M(0xe6dfcc),M(0x51483f),M(0xc9bcb0)],sheep:[M(0xd7cfb7),M(0xf0e9d6),M(0x47403b)],chicken:[M(0x967046),M(0xd9b58d),M(0xc33e32)],bird:[M(0x49637a),M(0xb5c2bd),M(0xdab15d)],swallow:[M(0x243c48),M(0xe7e9e3),M(0x19262d)]};
const invisible=new T.MeshBasicMaterial({visible:false,depthWrite:false,side:T.DoubleSide});
const sphereHi=new T.SphereGeometry(1,24,16);
function ell(p,x,y,z,sx,sy,sz,m){const o=new T.Mesh(sphereHi,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function taper(parent,a,b,r1,r2,material,radial=9){
 const start=new T.Vector3(...a),finish=new T.Vector3(...b),d=finish.clone().sub(start),len=d.length();
 const mesh=new T.Mesh(new T.CylinderGeometry(r2,r1,len,radial,2),material);
 mesh.position.copy(start).addScaledVector(d,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());parent.add(mesh);return mesh;
}
function paw(p,x,y,z,material,w=.11){return ell(p,x,y,z,w,.085,w*1.4,material)}
function addEye(p,s,x,y,z,material){ell(p,s*x,y,z,.037,.039,.026,material);ell(p,s*x+.008,y+.008,z-.022,.012,.013,.008,mat.cow[0])}
function addTail(p,a,b,material,rad=.055){return taper(p,a,b,rad,rad*.4,material)}
function ears(p,x,y,z,m,inner){for(const s of [-1,1]){const ear=ell(p,s*x,y,z,.16,.25,.07,m);ear.rotation.z=-s*.55;const inset=ell(p,s*(x+.025),y+.005,z-.065,.10,.15,.015,inner);inset.rotation.z=-s*.55}}
function deerBody(g,legs,i,[fur,belly,detail]){
 ell(g,0,1.04,.08,.38,.46,.85,fur);ell(g,0,.91,.2,.29,.26,.63,belly);
 ell(g,0,1.48,-.52,.24,.47,.29,fur).rotation.x=-.20;
 ell(g,0,1.75,-.80,.22,.24,.33,fur);ell(g,0,1.64,-1.05,.15,.11,.16,belly);
 ears(g,.22,1.91,-.73,fur,belly);
 for(const s of [-1,1]){
  addEye(g,s,.18,1.79,-.98,detail);
  if(i%3===0){
   taper(g,[s*.12,1.94,-.69],[s*.28,2.41,-.65],.038,.017,belly);
   taper(g,[s*.22,2.23,-.66],[s*.46,2.41,-.79],.025,.012,belly);
   taper(g,[s*.25,2.35,-.65],[s*.36,2.61,-.55],.022,.006,belly);
  }
 }
 addTail(g,[0,1.11,.85],[0,.94,1.04],belly,.11);
 for(const s of [-1,1])for(const k of [-1,1]){
  const l=new T.Group();l.position.set(s*.26,.96,k*.55);g.add(l);
  taper(l,[0,0,0],[0,-.34,k*.04],.12,.088,fur);
  taper(l,[0,-.34,k*.04],[0,-.78,k*.10],.089,.051,fur);
  paw(l,0,-.80,k*.13,detail,.086);legs.push(l);
 }
 return {head:[0,1.75,-.80,.28],body:[.90,1.75,2.03],barY:2.55};
}
function boarBody(g,legs,[fur,belly,detail]){
 ell(g,0,.96,.10,.55,.49,.86,fur);ell(g,0,1.17,-.36,.45,.45,.50,fur);
 ell(g,0,.97,-.79,.37,.35,.37,fur);
 const muzzle=new T.Mesh(new T.CylinderGeometry(.20,.23,.26,18),belly);muzzle.rotation.x=Math.PI/2;muzzle.position.set(0,.89,-1.18);g.add(muzzle);
 for(const s of [-1,1]){
  const ear=ell(g,s*.31,1.45,-.57,.18,.24,.085,fur);ear.rotation.z=s*.4;
  ell(g,s*.14,.91,-1.33,.045,.031,.012,mat.boar[0]);
  addEye(g,s,.30,1.14,-.91,mat.boar[0]);
  taper(g,[s*.25,.80,-.99],[s*.36,1.06,-1.19],.076,.009,detail,11);
 }
 for(let k=0;k<8;k++){const z=-.60+k*.19;const crest=taper(g,[0,1.42,z],[0,1.51+(k%3)*.035,z+.11],.05,.007,mat.boar[1]);crest.rotation.z=.03}
 for(const s of [-1,1])for(const k of [-1,1]){
  const l=new T.Group();l.position.set(s*.36,.68,k*.55);g.add(l);
  taper(l,[0,0,0],[0,-.39,.015],.155,.085,fur);paw(l,0,-.40,.025,mat.boar[0],.11);legs.push(l)
 }
 addTail(g,[0,1.05,.89],[.06,1.27,1.07],fur,.06);
 return {head:[0,1.03,-.81,.39],body:[1.18,1.23,2.02],barY:1.82};
}
function cowBody(g,legs,[fur,belly,detail]){
 ell(g,0,1.48,.08,.72,.77,1.20,fur);
 for(const q of [[-.50,1.83,-.29,.24,.29,.34],[.46,1.29,.55,.24,.32,.39],[-.22,1.89,.73,.36,.27,.27]])ell(g,...q,belly);
 ell(g,0,1.74,-.93,.47,.49,.54,fur);ell(g,0,1.43,-1.38,.39,.28,.33,detail);
 for(const s of [-1,1]){
  const ear=ell(g,s*.45,2.04,-1.06,.29,.17,.13,fur);ear.rotation.z=s*.24;
  taper(g,[s*.27,2.09,-1.03],[s*.42,2.40,-1.09],.11,.016,detail,12);
  addEye(g,s,.34,1.89,-1.26,belly);
  ell(g,s*.20,1.37,-1.68,.061,.041,.025,belly);
 }
 for(const s of [-1,1])for(const k of [-1,1]){
  const l=new T.Group();l.position.set(s*.52,1.13,k*.74);g.add(l);
  taper(l,[0,0,0],[0,-.82,.02],.20,.12,fur);paw(l,0,-.85,.025,belly,.17);legs.push(l);
 }
 taper(g,[0,1.70,1.14],[.07,1.03,1.50],.07,.035,fur);
 for(let k=0;k<4;k++)ell(g,(k%2?.16:-.16),.81,.10+k*.13,.13,.19,.13,detail);
 return {head:[0,1.74,-1.08,.53],body:[1.55,2.25,3.05],barY:2.95};
}
function sheepBody(g,legs,[fur,wool,detail]){
 ell(g,0,1.04,.03,.52,.53,.82,fur);
 for(let row=0;row<5;row++)for(let k=0;k<11;k++){
  const a=k*Math.PI*2/11+(row%2)*.22,z=-.67+row*.34;
  ell(g,Math.cos(a)*.43,1.05+Math.sin(a)*.45,z,.16,.16,.19,wool);
 }
 ell(g,0,1.30,-.75,.23,.30,.27,detail);ell(g,0,1.14,-1.00,.17,.13,.23,fur);
 ears(g,.23,1.43,-.70,fur,wool);
 for(const s of [-1,1])addEye(g,s,.195,1.31,-.94,mat.cow[0]);
 for(const s of [-1,1])for(const k of [-1,1]){
  const l=new T.Group();l.position.set(s*.32,.74,k*.50);g.add(l);
  taper(l,[0,0,0],[0,-.51,0],.11,.067,detail);paw(l,0,-.53,-.02,mat.boar[0],.09);legs.push(l);
 }
 return {head:[0,1.29,-.78,.31],body:[1.22,1.60,2.05],barY:2.17};
}
function chickenBody(g,legs,[fur,belly,detail]){
 ell(g,0,.54,.10,.30,.40,.44,fur);ell(g,0,.72,-.27,.22,.29,.24,belly);
 ell(g,0,.94,-.43,.17,.19,.16,fur);
 const beak=new T.Mesh(new T.ConeGeometry(.115,.23,8),mat.bird[2]);beak.rotation.x=-Math.PI/2;beak.position.set(0,.88,-.67);g.add(beak);
 for(const s of [-1,1]){
  addEye(g,s,.15,.98,-.53,mat.boar[0]);
  for(let k=0;k<5;k++){const f=ell(g,s*(.24+k*.015),.54+k*.025,.12+k*.065,.085,.23,.15,belly);f.rotation.z=-s*(.25+k*.07)}
 }
 for(let k=0;k<4;k++)ell(g,0,1.17+k*.04,-.43+k*.05,.065,.10,.07,detail);
 for(let k=0;k<5;k++){const tail=ell(g,(k-2)*.09,.68,.51,.07,.25,.15,fur);tail.rotation.x=-.75}
 for(const s of [-1,1]){
  const l=new T.Group();l.position.set(s*.12,.29,.035);g.add(l);
  taper(l,[0,0,0],[0,-.21,0],.055,.025,mat.bird[2]);
  for(const k of [-1,0,1])taper(l,[0,-.21,0],[k*.08,-.23,-.21],.027,.010,mat.bird[2]);
  legs.push(l);
 }
 return {head:[0,.95,-.43,.20],body:[.69,1.22,1.18],barY:1.47};
}
function flyingBody(g,wings,[fur,belly,detail],swallow){
 const s=swallow?.72:1;
 ell(g,0,0,0,.18*s,.17*s,.36*s,fur);
 ell(g,0,-.055*s,-.04*s,.14*s,.08*s,.23*s,belly);
 ell(g,0,.05*s,-.31*s,.14*s,.13*s,.17*s,fur);
 const beak=new T.Mesh(new T.ConeGeometry(.07*s,.19*s,8),detail);
 beak.rotation.x=-Math.PI/2;beak.position.set(0,.025*s,-.49*s);g.add(beak);
 for(const side of [-1,1]){
  addEye(g,side,.115*s,.075*s,-.39*s,mat.boar[0]);
  const pivot=new T.Group();pivot.position.set(side*.16*s,.06*s,-.055*s);g.add(pivot);
  for(let k=0;k<9;k++){
   const p=ell(pivot,side*(.30+k*.047)*s,-.028*s,(.09-k*.045)*s,.28*s,.028*s,.077*s,k<3?fur:k<6?belly:fur);
   p.rotation.y=side*(-.06-k*.012);
  }
  wings.push(pivot);
  if(swallow){
   const fork=ell(g,side*.11*s,-.024*s,.43*s,.049*s,.029*s,.42*s,fur);fork.rotation.y=side*.36;
  }
 }
 if(!swallow)for(let k=-2;k<=2;k++)ell(g,k*.065*s,-.01*s,.38*s,.07*s,.035*s,.23*s,fur);
 return {head:[0,.06*s,-.30*s,.15*s],body:[.55*s,.48*s,1.10*s],barY:.71*s};
}
const speciesHP={swallow:20,bird:30,chicken:40,sheep:85,deer:100,boar:145,cow:180};
function animal(x,z,i,type='deer'){
 const g=new T.Group(),legs=[],wings=[];stage.add(g);
 const palette=mat[type],flying=type==='bird'||type==='swallow',flightY=flying?(type==='swallow'?7+rand()*6:4+rand()*5):0;
 const shape=type==='deer'?deerBody(g,legs,i,palette):type==='boar'?boarBody(g,legs,palette):type==='cow'?cowBody(g,legs,palette):type==='sheep'?sheepBody(g,legs,palette):type==='chicken'?chickenBody(g,legs,palette):flyingBody(g,wings,palette,type==='swallow');
 const body=shape.body,head=shape.head;
 const target=new T.Mesh(new T.BoxGeometry(...body),invisible);target.position.y=flying?0:body[1]/2;g.add(target);
 const headTarget=new T.Mesh(new T.SphereGeometry(head[3],16,12),invisible);headTarget.position.set(...head.slice(0,3));g.add(headTarget);
 const healthGroup=new T.Group();healthGroup.position.set(0,shape.barY,0);g.add(healthGroup);
 const hbBack=new T.Mesh(new T.PlaneGeometry(.95,.13),new T.MeshBasicMaterial({color:0x152b31,transparent:true,opacity:.76,depthTest:false,depthWrite:false,side:T.DoubleSide}));
 const hbFill=new T.Mesh(new T.PlaneGeometry(.89,.085),new T.MeshBasicMaterial({color:0x58e29d,depthTest:false,depthWrite:false,side:T.DoubleSide}));
 hbBack.renderOrder=19;hbFill.renderOrder=20;hbFill.position.z=.004;healthGroup.add(hbBack,hbFill);healthGroup.visible=false;
 const origin=V(x,0,z),heading=rand()*Math.PI*2;
 g.position.set(x,ground(x,z)+flightY,z);
 animals.push({g,legs,target,headTarget,healthGroup,hbFill,bodySize:body,x,z,origin,i,type,flying,flightY,wings,importedPivot:null,mixer:null,actions:null,currentAction:null,modelSource:'procedural',phase:rand()*6.28,hp:speciesHP[type],maxHp:speciesHP[type],hit:0,respawn:0,fleeUntil:0,fleeHeading:heading,fleeTurn:0,heading,healthUntil:0});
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
// Verified CC0 asset registry: local binaries are checked into this repository.
// Remote CDN models are used only for exact species not available in the local kit;
// existing procedural meshes remain intact until each GLB has loaded successfully.
const cc0Wildlife={
 deer:{url:'./assets/wildlife-cc0/deer.glb',origin:'Quaternius / Ultimate Animated Animal Pack',size:2.02},
 cow:{url:'./assets/wildlife-cc0/cow.glb',origin:'Quaternius / Ultimate Animated Animal Pack',size:3.04},
 sheep:{url:'./assets/wildlife-cc0/sheep.glb',origin:'OpenGameArt / Sheep',size:1.93},
 chicken:{url:'./assets/wildlife-cc0/chicken.glb',origin:'OpenGameArt / Chicken animated',size:1.1},
 bird:{url:'./assets/wildlife-cc0/bird.glb',origin:'OpenGameArt / Yellow-billed Shrike',size:1.02},
 boar:{url:'https://cdn.mint.gg/owned-artifacts/b5649c47975ba42e257e5c17b38a1631e60ce3f12bbac99d652b9b39314e8f1c',origin:'Mint / Wild Boar (CC0)',size:1.98},
 swallow:{url:'https://cdn.mint.gg/owned-artifacts/38ac642ea44851e91f237a3d038ae975c1ab73e16d7f6b2320d34432a4fa3ca2',origin:'Mint / Barn Swallow (CC0)',size:.95}
};
const wildlifeAssetStatus={};
function chooseWildlifeAnimation(a,fleeing){
 if(!a.actions)return;
 const actions=a.actions;
 const names=Object.keys(actions);
 const wanted=a.flying?names.find(k=>/fly|flight|flap/i.test(k)):fleeing?(names.find(k=>/run|sprint|gallop|trot|fast/i.test(k))||names.find(k=>/walk/i.test(k))):names.find(k=>/walk|trot/i.test(k));
 const selected=wanted||names.find(k=>/walk|run|idle|fly/i.test(k))||names[0];
 if(!selected||selected===a.currentAction)return;
 const prev=a.currentAction&&actions[a.currentAction],next=actions[selected];
 if(prev)prev.fadeOut(.24);
 next.reset().fadeIn(.24).play();
 a.currentAction=selected;
}
function installWildlifeAsset(type,gltf){
 const list=animals.filter(a=>a.type===type);
 let installed=0;
 for(const a of list){
  try{
   const locomotion=(gltf.animations||[]).some(c=>a.flying?/fly|flight|flap/i.test(c.name):/walk|run|sprint|gallop|trot/i.test(c.name));
   if(!locomotion)continue; // Keep articulated procedural model instead of sliding a static GLB.
   const model=cloneSkinned(gltf.scene);
   model.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(model),size=box.getSize(V()),center=box.getCenter(V());
   const longest=Math.max(size.x,size.y,size.z);
   if(!Number.isFinite(longest)||longest<.0001)continue;
   const scale=clamp(cc0Wildlife[type].size/longest,.001,200);
   const normalize=new T.Group();normalize.scale.setScalar(scale);
   // Keep ground animals standing on the terrain and birds centered on their flight path.
   normalize.position.set(-center.x*scale,a.flying?-center.y*scale:-box.min.y*scale,-center.z*scale);
   const pivot=new T.Group();pivot.add(normalize);normalize.add(model);
   // Preserve the original invisible body/head colliders and HP indicator.
   a.g.add(pivot);
   const oldVisuals=a.g.children.filter(o=>o!==pivot&&o!==a.target&&o!==a.headTarget&&o!==a.healthGroup);
   for(const o of oldVisuals)a.g.remove(o);
   model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=true}});
   a.importedPivot=pivot;a.modelSource=cc0Wildlife[type].origin;
   if(gltf.animations?.length){
    const mixer=new T.AnimationMixer(model),actions={};
    for(const clip of gltf.animations)if(clip.name&&!actions[clip.name])actions[clip.name]=mixer.clipAction(clip);
    a.mixer=mixer;a.actions=actions;chooseWildlifeAnimation(a,false);
   }
   installed++;
  }catch(err){console.warn('CC0 wildlife instance fallback',type,err)}
 }
 wildlifeAssetStatus[type]={status:'ready',instances:installed,clips:gltf.animations?.map(c=>c.name)||[],source:cc0Wildlife[type].origin};
}
for(const [type,config] of Object.entries(cc0Wildlife)){
 wildlifeAssetStatus[type]={status:'loading',instances:0,source:config.origin};
 loader.load(config.url,gltf=>installWildlifeAsset(type,gltf),undefined,e=>{
  wildlifeAssetStatus[type]={status:'fallback',instances:0,source:config.origin,error:String(e)};
  console.warn('CC0 model unavailable, using procedural fallback',type,e);
 });
}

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

// Dedicated Three.js sniper visual. GUN currently exposes a sidearm but no sniper asset.
const sniperRoot=new T.Group();viewScene.add(sniperRoot);
const sniperMat={carbon:M(0x1b262c,.86,.20),steel:M(0x47555a,.36,.75),black:M(0x101b22,.35,.60),rubber:M(0x242d30,.93,.03),brass:M(0x9d8460,.40,.64),glass:new T.MeshPhysicalMaterial({color:0x253f4d,metalness:.23,roughness:.14,clearcoat:1,clearcoatRoughness:.07})};
function rifleTube(parent,r1,r2,length,z,x,y,material,segments=20){
 const m=new T.Mesh(new T.CylinderGeometry(r1,r2,length,segments),material);
 m.rotation.x=Math.PI/2;m.position.set(x,y,z);parent.add(m);return m
}
const sniperWeapon=new T.Group();sniperRoot.add(sniperWeapon);
box(sniperWeapon,.04,-.015,-.62,.20,.19,.59,sniperMat.carbon);
ell(sniperWeapon,.045,-.025,-.34,.16,.115,.24,sniperMat.carbon);
box(sniperWeapon,.055,-.065,-.17,.14,.115,.34,sniperMat.rubber);
ell(sniperWeapon,.055,-.083,.085,.17,.13,.21,sniperMat.rubber);
box(sniperWeapon,.055,-.12,.22,.27,.15,.09,sniperMat.carbon);
box(sniperWeapon,.06,-.185,-.46,.10,.20,.12,sniperMat.rubber);
const magazine=box(sniperWeapon,.06,-.19,-.68,.105,.19,.145,sniperMat.black);magazine.rotation.x=.15;
box(sniperWeapon,.04,.10,-.67,.235,.085,.55,sniperMat.steel);
for(let j=0;j<17;j++)box(sniperWeapon,.04,.155,-.92+j*.028,.23,.016,.011,sniperMat.black);
rifleTube(sniperWeapon,.046,.046,1.13,-1.37,.04,.015,sniperMat.steel);
rifleTube(sniperWeapon,.060,.055,.51,-1.10,.04,.015,sniperMat.carbon);
for(let j=0;j<6;j++)rifleTube(sniperWeapon,.055,.055,.010,-.87-j*.065,.04,.015,sniperMat.black);
rifleTube(sniperWeapon,.075,.066,.15,-1.99,.04,.015,sniperMat.black);
rifleTube(sniperWeapon,.034,.034,.025,-2.075,.04,.015,sniperMat.steel);
for(let j=0;j<4;j++){const p=j*Math.PI/2;const slot=box(sniperWeapon,.04+Math.cos(p)*.073,.015+Math.sin(p)*.073,-1.975,.025,.014,.09,sniperMat.steel);slot.rotation.z=p}
box(sniperWeapon,.045,.165,-.68,.06,.045,.22,sniperMat.black);
for(const z of [-.47,-.79]){box(sniperWeapon,.045,.205,z,.15,.11,.055,sniperMat.steel)}
rifleTube(sniperWeapon,.104,.095,.43,-.64,.045,.282,sniperMat.black);
rifleTube(sniperWeapon,.108,.109,.12,-.88,.045,.282,sniperMat.steel);
rifleTube(sniperWeapon,.093,.093,.09,-.395,.045,.282,sniperMat.steel);
rifleTube(sniperWeapon,.087,.087,.014,-.964,.045,.282,sniperMat.glass);
rifleTube(sniperWeapon,.10,.10,.014,-.325,.045,.282,sniperMat.glass);
for(const z of [-.86,-.75,-.46])rifleTube(sniperWeapon,.106,.106,.012,z,.045,.282,sniperMat.brass);
for(let j=0;j<18;j++){const p=j*Math.PI*2/18;box(sniperWeapon,.045+Math.cos(p)*.108,.282+Math.sin(p)*.108,-.875,.012,.013,.06,sniperMat.rubber)}
rifleTube(sniperWeapon,.052,.052,.058,-.57,.159,.307,sniperMat.steel);
rifleTube(sniperWeapon,.075,.075,.019,-.57,.19,.307,sniperMat.black);
rifleTube(sniperWeapon,.040,.040,.10,-.48,.163,.098,sniperMat.steel);
ell(sniperWeapon,.17,.098,-.48,.061,.046,.055,sniperMat.black);
const sRight=arm(sniperRoot,.13,-.19,.04,1,-.21),sLeft=arm(sniperRoot,-.14,-.20,-.82,-1,.30);
sRight.g.rotation.x=.13;sLeft.g.rotation.x=-.15;
const scopeOverlay=document.createElement('div');scopeOverlay.id='huntScopeOverlay';
scopeOverlay.innerHTML='<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="193" fill="none" stroke="#51616b" stroke-width="7"/><circle cx="200" cy="200" r="187" fill="none" stroke="#000" stroke-width="6"/><path d="M200 33V177M200 223V367M33 200H177M223 200H367" stroke="#0d1a22" stroke-width="1.7"/><path d="M200 104v69m0 54v69M104 200h69m54 0h69" stroke="#ffffff" stroke-opacity=".8" stroke-width=".8"/><circle cx="200" cy="200" r="4" fill="none" stroke="#ffffff" stroke-width="1.5"/><path d="M195 200h10m-5-5v10" stroke="#ffffff" stroke-width="1"/><path d="M185 245h30M189 274h22M193 305h14" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/></svg>';
$('world').append(scopeOverlay);
const huntWeaponStyle=document.createElement('style');
huntWeaponStyle.textContent='#huntScopeOverlay{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .12s;background:radial-gradient(circle 34vmin at center,transparent 0 31.7vmin,#01070bf0 32.5vmin);display:flex;align-items:center;justify-content:center}#huntScopeOverlay svg{width:68vmin;height:68vmin;filter:drop-shadow(0 0 5px #020609)}#overlay section:has(#huntWeaponSelect){padding:clamp(12px,3vh,24px) 20px}#overlay section:has(#huntWeaponSelect) h2{font-size:clamp(20px,5vh,28px)}#overlay section:has(#huntWeaponSelect) p{font-size:12px;line-height:1.42;margin:7px 0}#huntWeaponSelect{display:flex;gap:9px;justify-content:center;align-items:stretch;margin:12px auto;max-width:400px}#huntWeaponSelect button{min-width:112px;flex:1;padding:11px 9px;border-radius:12px;border:1px solid #ffffff5c;background:#142d38;color:#edf6f5;font-weight:750;font-size:14px;touch-action:manipulation}#huntWeaponSelect button[aria-pressed=true]{border-color:#bdeaca;background:#2e5d54;box-shadow:0 0 0 2px #bdeaca50}#huntWeaponSelect small{display:block;font-size:10px;font-weight:400;opacity:.78;margin-top:3px}#controls #huntWeaponToggle{min-width:68px;font-size:11px;padding:5px 8px}#controls #huntWeaponToggle.active{background:#bfddda;color:#173c3c}';
document.head.append(huntWeaponStyle);
let selectedWeapon='gun',gunRounds={gun:12,sniper:0},reloadDuration=1.05;
const clipCapacity={gun:12,sniper:5};
const choosePanel=document.createElement('div');choosePanel.id='huntWeaponSelect';
const weaponSelectButtons={};
for(const [id,name,description] of [['gun','手槍','12 發彈匣 · 快速射擊'],['sniper','狙擊槍','5 發彈匣 · 高倍率瞄準']]){
 const btn=document.createElement('button');btn.type='button';btn.innerHTML=name+'<small>'+description+'</small>';
 btn.addEventListener('click',()=>{if(playing||paused)return;selectedWeapon=id;weapon=id;updateWeaponSelection()});
 choosePanel.append(btn);weaponSelectButtons[id]=btn;
}
$('start').parentElement.insertBefore(choosePanel,$('start'));
function updateWeaponSelection(){
 for(const [id,b] of Object.entries(weaponSelectButtons))b.setAttribute('aria-pressed',String(selectedWeapon===id));
}
updateWeaponSelection();
function selectInGameWeapon(target){
 if(!playing||target===weapon)return;
 gunRounds[weapon]=ammo;
 weapon=target;ammo=gunRounds[target]||0;
 if(ammo===0&&reserve>0){const n=Math.min(clipCapacity[target],reserve);ammo=n;reserve-=n;}
 gunRounds[target]=ammo;aim=false;focus=0;reloadAge=0;
}
let audio=null;function cue(kind){try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=kind==='gun'?'triangle':'sine';o.frequency.setValueAtTime(kind==='gun'?130:320,t);o.frequency.exponentialRampToValueAtTime(kind==='gun'?44:85,t+.12);g.gain.setValueAtTime(.10,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.17)}catch{}}
let player={x:0,z:spawnZ,yaw:0,pitch:0},playing=false,paused=false,ended=false,weapon='gun',aim=false,focus=0,ammo=12,reserve=13,silver=0,lootNotice='',lootUntil=0,score=0,shots=0,hits=0,clock=0,timeLeft=180,last=0,attackAge=9,reloadAge=0,move=0,hitFlash=0;
const keys=new Set(),ray=new T.Raycaster(),direction=V(),joy={x:0,y:0,id:null},look={id:null,x:0,y:0};
$('name').textContent='狩獵';$('en').textContent='WILD RESERVE / OPEN WORLD';$('title').textContent='WILD RESERVE';const help='大型連續地形 · 中央山脈、阿爾卑斯與馬爾地夫。左側移動，右側拖曳視角；僅使用槍械。頭部命中立即倒下，其他命中扣血並觸發 10 公尺群體逃跑 20 秒。開局 25 發子彈，靠近掉落物拾取銀錢與彈藥。180 秒虛構目標挑戰。';$('description').textContent=help;
const style=document.createElement('style');style.textContent=`#controls{justify-content:flex-end;gap:7px;left:auto;right: max(14px,env(safe-area-inset-right));bottom:calc(env(safe-area-inset-bottom) + 18px);width:min(57%,420px);flex-wrap:wrap}#controls button{min-width:54px;min-height:47px;max-width:95px;background:#152e37a8;backdrop-filter:blur(8px)}#controls button.active{background:#dbefc9;color:#17352a}#controls #huntAim{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:66px;height:66px;min-width:66px;border-radius:50%;border:1px solid #e2eee780;background:linear-gradient(145deg,#d9e8e52b,#142b35c9);box-shadow:inset 0 0 0 4px #ffffff0d,0 4px 15px #0005;color:#f1f8f4;backdrop-filter:blur(12px);transition:background .18s,box-shadow .18s,transform .15s;padding:0;touch-action:none}#huntAim span{font-size:10px;letter-spacing:1px;line-height:1}#controls #huntAim.active{background:linear-gradient(145deg,#e3f4df,#9dc6a8);color:#163c2c;border-color:#eaffdf;box-shadow:0 0 16px #b6efb95c,inset 0 0 0 4px #ffffff45}#controls #huntAim:active{transform:scale(.94)}#huntJoy{position:absolute;z-index:3;left:max(20px,env(safe-area-inset-left));bottom:calc(env(safe-area-inset-bottom) + 24px);width:112px;height:112px;border:1px solid #fff7;border-radius:50%;background:#17323c68;touch-action:none}#huntJoy i{position:absolute;left:35px;top:35px;width:42px;height:42px;border:1px solid #fffd;border-radius:50%;background:#d5e8d8a0;pointer-events:none}#huntCross{position:absolute;z-index:2;left:50%;top:50%;width:24px;height:24px;transform:translate(-50%,-50%);pointer-events:none;color:white}#huntCross:before,#huntCross:after{content:'';position:absolute;background:currentColor;box-shadow:0 1px 4px #000}#huntCross:before{left:11px;top:3px;width:2px;height:18px}#huntCross:after{top:11px;left:3px;width:18px;height:2px}#huntCross.hit{color:#eacb81;transform:translate(-50%,-50%) rotate(45deg)}#huntZone{position:absolute;z-index:2;top:calc(env(safe-area-inset-top) + 145px);left:12px;padding:6px 10px;border-radius:9px;background:#142c36a0;font-size:11px;pointer-events:none}#huntMini{position:absolute;z-index:2;left:auto;bottom:auto;right:12px;top:calc(env(safe-area-inset-top) + 145px);width:92px;height:92px;border-radius:12px;border:1px solid #fff7;pointer-events:none}#stats{font-size:12px}#prompt{font-size:12px;pointer-events:none}@media(max-height:480px){#huntJoy{width:92px;height:92px}#huntJoy i{left:25px;top:25px}#huntMini{top:85px;width:68px;height:68px}#huntZone{top:85px}#controls button{min-height:40px}}`;document.head.append(style);
function element(tag,id){const e=document.createElement(tag);e.id=id;$('world').append(e);return e}
const stick=element('div','huntJoy'),knob=document.createElement('i');stick.append(knob);const cross=element('div','huntCross'),zone=element('div','huntZone'),mini=element('canvas','huntMini');mini.width=mini.height=128;

 // Minimal hunting HUD: keep the competition leaderboard and minimap unobstructed.
 const huntingNav=$('world').querySelector('header > a');
 if(huntingNav){huntingNav.textContent='‹';huntingNav.setAttribute('aria-label','返回 OR-SPORT');huntingNav.title='返回 OR-SPORT'}
 $('pause').setAttribute('aria-label','暫停遊戲');
 const huntingHUDStyle=document.createElement('style');
 huntingHUDStyle.textContent=`
 #world > header{top:calc(env(safe-area-inset-top) + 5px);left:10px;right:10px;height:44px;z-index:9;align-items:center}
 #world > header > div{display:none!important}
 #world > header > a,#world > header > button{box-sizing:border-box;display:grid;place-items:center;flex:0 0 44px;width:44px;height:44px;min-width:44px;min-height:44px;max-width:44px;padding:0;border-radius:14px;font-size:27px;line-height:1;background:#152f3cbf;border:1px solid #e1f3ee66;box-shadow:0 3px 12px #07171e55;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
 #world > header > button{font-size:20px}
 #world #stats,#world #prompt,#world #huntZone{display:none!important}
 #world #huntMini{top:calc(env(safe-area-inset-top) + 152px);right:12px;left:auto;width:92px;height:92px}
 #world #huntEssentials{position:absolute;z-index:3;top:calc(env(safe-area-inset-top) + 153px);left:12px;display:flex;flex-direction:column;align-items:flex-start;gap:5px;pointer-events:none;font:700 12px system-ui,-apple-system,sans-serif;color:#fff}
 #huntEssentials > span{display:block;padding:5px 9px;min-height:16px;border:1px solid #e3f5ed35;border-radius:10px;background:#162c39a8;box-shadow:0 2px 8px #06121a34;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-variant-numeric:tabular-nums;white-space:nowrap}
 @media(max-height:480px){#world #huntMini{top:calc(env(safe-area-inset-top) + 135px);width:74px;height:74px}#world #huntEssentials{top:calc(env(safe-area-inset-top) + 137px)}}
 `;
 document.head.append(huntingHUDStyle);
 const essentials=element('div','huntEssentials');
 const timerReadout=document.createElement('span'),ammoReadout=document.createElement('span');
 essentials.append(timerReadout,ammoReadout);
 const mapctx=mini.getContext('2d'),mapbase=document.createElement('canvas');mapbase.width=mapbase.height=128;const mc=mapbase.getContext('2d');for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=(i/128-.5)*SIZE,z=(j/128-.5)*SIZE,h=ground(x,z);mc.fillStyle=h<=0?'#448f9c':h>60?'#d8e5e3':h>27?'#81917e':z>150?'#c5c6a0':'#587e55';mc.fillRect(i,j,1,1)}
function drawMap(){mapctx.drawImage(mapbase,0,0);const x=(player.x/SIZE+.5)*128,z=(player.z/SIZE+.5)*128;mapctx.save();mapctx.translate(x,z);mapctx.rotate(player.yaw);mapctx.fillStyle='#fff';mapctx.beginPath();mapctx.moveTo(0,-6);mapctx.lineTo(4,4);mapctx.lineTo(-4,4);mapctx.fill();mapctx.restore()}
const buttons={};function button(id,label,action){const b=document.createElement('button');b.textContent=label;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(playing)action()};$('controls').append(b);buttons[id]=b;return b}
// Hunting is a rifle-only mode. The GUN source remains unchanged.
const aimButton=button('aim','瞄準',()=>{aim=!aim});aimButton.id='huntAim';aimButton.setAttribute('aria-label','切換瞄準');aimButton.innerHTML='<svg viewBox="0 0 48 48" width="30" height="30" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="1.5"/><path d="M24 4v11m0 18v11M4 24h11m18 0h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="24" r="2" fill="currentColor"/></svg><span>瞄準</span>';button('reload','裝填',reload);button('attack','射擊',attack);const weaponToggle=button('weaponToggle','狙擊槍',()=>selectInGameWeapon(weapon==='gun'?'sniper':'gun'));weaponToggle.id='huntWeaponToggle';
const controlArt=document.createElement('style');controlArt.textContent=`
#world #controls{align-items:end;gap:9px;width:auto;max-width:65%;flex-wrap:nowrap}
#world #controls button{position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;flex:0 0 auto;width:58px;height:58px;min-width:0;min-height:0;padding:5px;border-radius:50%;color:#f2f8f6;border:1px solid #e1f5ee80;background:linear-gradient(145deg,#a6c7cb45,#152d3bd9 65%);box-shadow:inset 0 0 0 3px #ffffff0d,inset 0 1px 2px #ffffff40,0 4px 12px #0005;backdrop-filter:blur(10px);transition:transform .12s,background .15s;overflow:hidden}
#world #controls button svg{width:23px;height:23px;flex-shrink:0}
#world #controls button span{font-size:10px;line-height:1.1;letter-spacing:.02em;white-space:nowrap}
#world #controls button:active{transform:scale(.91)}
#world #controls button.active{background:linear-gradient(145deg,#e4f4df,#86b6a4);color:#173b34;border-color:#eaffdf}
#world #controls #huntAttack{width:76px;height:76px;border-color:#f2d5a9a0;background:linear-gradient(145deg,#d8b48465,#43382bd9);box-shadow:inset 0 0 0 4px #fff1,0 4px 15px #0006}
#world #controls #huntAttack svg{width:30px;height:30px}
#world #controls #huntAim{width:64px;height:64px}
#world #controls #huntWeaponToggle{width:66px;height:58px;border-radius:18px}
#world #controls #huntReload:after{content:'';position:absolute;bottom:0;left:0;width:var(--load,0%);height:3px;background:#c5f1ce;transition:width .08s linear}
#world #huntJoy{background:radial-gradient(circle,#a8c6c520,#152e3b80);box-shadow:inset 0 0 0 5px #fff1,0 4px 14px #0004}
#world #huntJoy i{background:radial-gradient(circle at 35% 25%,#dcece5cc,#7a9d9fbb);box-shadow:0 3px 8px #0005,inset 0 0 0 3px #fff2}
@media(max-width:480px){#world #controls{gap:5px;max-width:72%}#world #controls button{width:46px;height:46px}#world #controls #huntAim{width:49px;height:49px}#world #controls #huntAttack{width:58px;height:58px}#world #controls #huntWeaponToggle{width:55px;height:46px}#world #controls button svg{width:19px;height:19px}}
`;document.head.append(controlArt);
function controlIcon(b,id,path,label){b.id=id;b.setAttribute('aria-label',label);b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg><span>'+label+'</span>';}
controlIcon(buttons.attack,'huntAttack','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>','射擊');
controlIcon(buttons.reload,'huntReload','<path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/><path d="M10 9h4v7h-4z"/>','裝填');
controlIcon(weaponToggle,'huntWeaponToggle','<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>','狙擊槍');

function reload(){if(ammo<clipCapacity[weapon]&&reserve>0&&reloadAge===0){reloadDuration=weapon==='sniper'?1.8:1.05;reloadAge=reloadDuration;aim=false}}
const FLEE_RADIUS=10,FLEE_SECONDS=20,BODY_DAMAGE=38;
function triggerFlee(victim){
 const cx=victim.g.position.x,cz=victim.g.position.z;
 for(const a of animals){
  if(a.hp<=0||a.respawn||a.hit)continue;
  const dx=a.g.position.x-cx,dz=a.g.position.z-cz;
  if(a!==victim&&(a.type!==victim.type||dx*dx+dz*dz>FLEE_RADIUS*FLEE_RADIUS))continue;
  // Face away from the shot and retain 20 seconds of alertness, including flockmates.
  const awayX=a.g.position.x-player.x,awayZ=a.g.position.z-player.z;
  const jitter=0;
  a.fleeHeading=Math.atan2(awayX,awayZ)+jitter;
  a.fleeUntil=Math.max(a.fleeUntil,clock+FLEE_SECONDS);
  a.healthUntil=Math.max(a.healthUntil,clock+4);
 }
}
const lootRules={swallow:[5,12,.30,1,2],bird:[8,18,.40,1,3],chicken:[10,20,.45,1,3],sheep:[20,40,.60,2,4],deer:[35,65,.70,2,5],boar:[50,90,.80,3,6],cow:[60,110,.85,3,7]};
const loot=[],coinGeometry=new T.CylinderGeometry(.13,.13,.045,16),coinMaterial=new T.MeshStandardMaterial({color:0xc6d4e2,metalness:.75,roughness:.28}),ammoGeometry=new T.BoxGeometry(.28,.16,.20),ammoMaterial=new T.MeshStandardMaterial({color:0xb5a16b,metalness:.4,roughness:.5});
function rollInt(a,b){return a+Math.floor(rand()*(b-a+1))}
function dropLoot(a){
 const [lo,hi,chance,min,max]=lootRules[a.type]||lootRules.deer;
 const money=rollInt(lo,hi),rounds=rand()<chance?rollInt(min,max):0;
 const g=new T.Group(),x=a.g.position.x,z=a.g.position.z;
 const coin=new T.Mesh(coinGeometry,coinMaterial);coin.rotation.x=Math.PI/2;g.add(coin);
 if(rounds){const box=new T.Mesh(ammoGeometry,ammoMaterial);box.position.x=.33;g.add(box)}
 g.position.set(x,ground(x,z)+.35,z);stage.add(g);loot.push({g,x,z,money,rounds,born:clock});
}
function updateLoot(){
 for(let i=loot.length-1;i>=0;i--){
  const l=loot[i];l.g.rotation.y=clock*1.8;l.g.position.y=ground(l.x,l.z)+.35+Math.sin(clock*3+i)*.08;
  if(Math.hypot(player.x-l.x,player.z-l.z)<2.2){
   silver+=l.money;reserve+=l.rounds;lootNotice='拾取銀錢 +'+l.money+(l.rounds?' · 子彈 +'+l.rounds:'');lootUntil=clock+3;
   stage.remove(l.g);loot.splice(i,1);
  }
 }
}
function clearLoot(){for(const l of loot)stage.remove(l.g);loot.length=0}

 // Performance-capped original game VFX: visible projectile mesh, glow, smoke and casing.
 const shotFX=new T.Group();scene.add(shotFX);
 const bulletGeo=new T.CapsuleGeometry(.036,.17,4,8),bulletMetal=new T.MeshStandardMaterial({color:0xe8d49e,metalness:.88,roughness:.21});
 const bulletGlow=new T.MeshBasicMaterial({color:0xffdf9c,transparent:true,opacity:.45,depthWrite:false});
 const streakGeo=new T.CylinderGeometry(.012,.025,1,8),caseGeo=new T.CylinderGeometry(.045,.045,.18,10);
 const caseMat=new T.MeshStandardMaterial({color:0xc8a762,metalness:.9,roughness:.23});
 const flashMat=new T.MeshBasicMaterial({color:0xffc969,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending});
 const smokeMat=new T.MeshBasicMaterial({color:0xc5cccb,transparent:true,opacity:.24,depthWrite:false});
 const flashGeo=new T.SphereGeometry(1,9,7),smokeGeo=new T.SphereGeometry(1,9,7);
 const projectiles=[],casings=[],muzzlePuffs=[];
 const MAX_SHOTS=12,MAX_CASES=15,MAX_PUFFS=18;
 const inertiaVelocity=V(),aimLag={x:0,y:0,vx:0,vy:0},turnLag={yaw:0,pitch:0},recoil={offset:0,vel:0};
 const vfxOrigin=V(),vfxDir=V(),upAxis=V(0,1,0);
 function removeFX(item,list){const index=list.indexOf(item);if(index>=0)list.splice(index,1);shotFX.remove(item.mesh)}
 function clearShotFX(){for(const list of [projectiles,casings,muzzlePuffs])while(list.length)removeFX(list[0],list);inertiaVelocity.set(0,0,0);aimLag.x=aimLag.y=aimLag.vx=aimLag.vy=0;turnLag.yaw=turnLag.pitch=0;recoil.offset=recoil.vel=0}
 function spawnShotFX(kind,origin,dir,endDist){
  const speed=kind==='sniper'?150:105;
  const lifespan=Math.min(kind==='sniper'?1.85:.85,endDist/(speed*.65));
  if(projectiles.length>=MAX_SHOTS)removeFX(projectiles[0],projectiles);
  const g=new T.Group();const bullet=new T.Mesh(bulletGeo,bulletMetal);
  bullet.scale.setScalar(kind==='sniper'?1.12:.80);bullet.rotation.x=-Math.PI/2;g.add(bullet);
  const streak=new T.Mesh(streakGeo,bulletGlow);streak.rotation.x=-Math.PI/2;streak.position.z=.17;streak.scale.set(.9,.18,.5);g.add(streak);
  g.position.copy(origin);g.quaternion.setFromUnitVectors(V(0,0,-1),dir);
  shotFX.add(g);
  projectiles.push({mesh:g,position:origin.clone(),velocity:dir.clone().multiplyScalar(speed),age:0,ttl:Math.max(.05,lifespan),travelled:0,limit:endDist,kind});
  // Cartridge ejection is deliberately game-like, not a ballistic simulation.
  if(casings.length>=MAX_CASES)removeFX(casings[0],casings);
  const caseMesh=new T.Mesh(caseGeo,caseMat);
  caseMesh.position.copy(origin).add(V(.15,-.09,.06).applyQuaternion(camera.quaternion));
  caseMesh.rotation.set(rand()*3,rand()*3,rand()*3);shotFX.add(caseMesh);
  const eject=V(.9+rand()*.7,1.3+rand()*.8,.45).applyQuaternion(camera.quaternion);
  casings.push({mesh:caseMesh,velocity:eject,spin:V(9+rand()*8,8+rand()*5,7),age:0});
  const flame=new T.Mesh(flashGeo,flashMat);
  flame.position.copy(origin);flame.scale.set(.14,.14,kind==='sniper'?.48:.23);shotFX.add(flame);
  muzzlePuffs.push({mesh:flame,age:0,ttl:.105,smoke:false,initial:.90});
  for(let j=0;j<3;j++){
   if(muzzlePuffs.length>=MAX_PUFFS)removeFX(muzzlePuffs[0],muzzlePuffs);
   const particle=new T.Mesh(smokeGeo,smokeMat.clone());
   particle.position.copy(origin);particle.scale.setScalar(.065+j*.025);
   shotFX.add(particle);
   muzzlePuffs.push({mesh:particle,age:0,ttl:.36+j*.09,smoke:true,initial:.24,drift:V((rand()-.5)*.65,.14+rand()*.6,-rand()*.32).applyQuaternion(camera.quaternion)});
  }
  recoil.vel+=kind==='sniper'?1.9:.8;
 }
 function updateShotFX(dt){
  if(!dt)return;
  for(let i=projectiles.length-1;i>=0;i--){
   const p=projectiles[i];p.age+=dt;
   const drag=p.kind==='sniper'?.17:.27;
   const factor=Math.exp(-drag*dt);p.velocity.multiplyScalar(factor);
   p.velocity.y-= (p.kind==='sniper'?4:5.5)*dt;
   const delta=p.velocity.clone().multiplyScalar(dt);p.position.add(delta);p.travelled+=delta.length();
   p.mesh.position.copy(p.position);p.mesh.quaternion.setFromUnitVectors(V(0,0,-1),p.velocity.clone().normalize());
   const tail=p.mesh.children[1];tail.scale.z=Math.max(.22,.95*(1-p.age/p.ttl));
   if(p.age>=p.ttl||p.travelled>=p.limit)removeFX(p,projectiles);
  }
  for(let i=casings.length-1;i>=0;i--){const s=casings[i];s.age+=dt;s.velocity.y-=7*dt;s.velocity.multiplyScalar(Math.exp(-.6*dt));s.mesh.position.addScaledVector(s.velocity,dt);s.mesh.rotation.x+=s.spin.x*dt;s.mesh.rotation.y+=s.spin.y*dt;s.mesh.rotation.z+=s.spin.z*dt;if(s.mesh.position.y<=ground(s.mesh.position.x,s.mesh.position.z)+.05||s.age>1.7)removeFX(s,casings)}
  for(let i=muzzlePuffs.length-1;i>=0;i--){const p=muzzlePuffs[i];p.age+=dt;const t=Math.min(1,p.age/p.ttl);if(p.smoke){p.mesh.position.addScaledVector(p.drift,dt);p.mesh.scale.setScalar(.07+.30*t);p.mesh.material.opacity=.24*(1-t)}else{p.mesh.scale.multiplyScalar(Math.exp(-18*dt));p.mesh.material.opacity=.90*(1-t)}if(p.age>=p.ttl){if(p.smoke)p.mesh.material.dispose();removeFX(p,muzzlePuffs)}}
  // Damped camera-side firearm movement, independent of aiming accuracy.
  recoil.vel+=(-recoil.offset*85-recoil.vel*15)*dt;recoil.offset+=recoil.vel*dt;
 }
 function markHit(a,isHead){
 hits++;hitFlash=.3;
 if(isHead){a.hp=0;dropLoot(a);score+=150;a.hit=.001;a.fleeUntil=0;a.healthUntil=0;return}
 a.hp=Math.max(0,a.hp-(weapon==='sniper'?125:BODY_DAMAGE));
 a.healthUntil=clock+4;
 if(a.hp<=0){dropLoot(a);score+=100;a.hit=.001;a.fleeUntil=0;return}
 score+=25;triggerFlee(a);
}
function attack(){
 if(!playing||reloadAge>0||attackAge<(weapon==='sniper'?1.15:.30))return;
 if(ammo<=0){reload();return}
 attackAge=0;shots++;cue('gun');ammo--;gunRounds[weapon]=ammo;
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 ray.setFromCamera({x:0,y:0},camera);ray.far=weapon==='sniper'?260:75;
 // Visual projectile travels with a simplified resistance and gravity curve.
 const shotOrigin=camera.position.clone().add(V(weapon==='sniper'?.15:.22,-.16,-.58).applyQuaternion(camera.quaternion));
 const shotDirection=ray.ray.direction.clone();
 // Nearest intersection wins. A torso must not override a head hit.
 const colliders=animals.filter(a=>a.hp>0&&!a.hit&&!a.respawn&&a.g.visible)
   .flatMap(a=>[a.headTarget,a.target]);
 const impacts=ray.intersectObjects(colliders,false);
 const first=impacts[0];
 spawnShotFX(weapon,shotOrigin,shotDirection,first?Math.max(.9,first.distance):ray.far);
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
const canvas=renderer.domElement;canvas.onpointerdown=e=>{if(!playing||look.id!==null)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY};canvas.onpointermove=e=>{if(e.pointerId!==look.id)return;const k=aim?(weapon==='sniper'?.00075:.0022):.004;const mx=e.clientX-look.x,my=e.clientY-look.y;player.yaw-=mx*k;player.pitch=clamp(player.pitch-my*k,-1.12,1.12);aimLag.vx=clamp(aimLag.vx-mx*.008,-.42,.42);aimLag.vy=clamp(aimLag.vy+my*.008,-.42,.42);look.x=e.clientX;look.y=e.clientY};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{look.id=null};canvas.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{if(!playing)return;if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat)return;if(e.code==='Space')attack();if(e.code==='KeyR')reload();if(e.code==='KeyQ')aim=!aim;if(e.code==='Digit1')selectInGameWeapon('gun');if(e.code==='Digit2')selectInGameWeapon('sniper')});addEventListener('keyup',e=>keys.delete(e.code));
function clearInput(){keys.clear();endJoy();look.id=null;inertiaVelocity.set(0,0,0)}
function pose(){camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0);camera.position.set(player.x,ground(player.x,player.z)+1.7+Math.sin(clock*8)*move*.025,player.z);camera.fov=mix(68,weapon==='sniper'?12:47,focus);camera.updateProjectionMatrix()}
function walk(dt){
 let x=joy.x+(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),z=joy.y+(keys.has('KeyS')?1:0)-(keys.has('KeyW')?1:0);
 if(keys.has('ArrowLeft'))player.yaw+=dt*1.5;if(keys.has('ArrowRight'))player.yaw-=dt*1.5;
 if(keys.has('ArrowUp'))player.pitch=clamp(player.pitch+dt,-1.12,1.12);if(keys.has('ArrowDown'))player.pitch=clamp(player.pitch-dt,-1.12,1.12);
 const input=Math.max(1,Math.hypot(x,z));x/=input;z/=input;
 const requested=Math.min(1,Math.hypot(x,z));
 // Pistol is lighter to carry: quicker movement than the sniper rifle.
 const speed=(keys.has('ShiftLeft')?(weapon==='gun'?13.6:10.2):(weapon==='gun'?8.6:6.4))*(aim?.64:1);
 const targetX=(x*Math.cos(player.yaw)+z*Math.sin(player.yaw))*speed;
 const targetZ=(-x*Math.sin(player.yaw)+z*Math.cos(player.yaw))*speed;
 const k=1-Math.exp(-(requested>0.02?8.5:6.8)*dt);
 inertiaVelocity.x+= (targetX-inertiaVelocity.x)*k;
 inertiaVelocity.z+= (targetZ-inertiaVelocity.z)*k;
 if(Math.abs(inertiaVelocity.x)<.015)inertiaVelocity.x=0;
 if(Math.abs(inertiaVelocity.z)<.015)inertiaVelocity.z=0;
 move=mix(move,Math.min(1,inertiaVelocity.length()/6.8),Math.min(1,dt*7));
 const dx=inertiaVelocity.x*dt,dz=inertiaVelocity.z*dt;
 function allowed(a,b){return Math.abs(a)<HALF-8&&Math.abs(b)<HALF-8&&ground(a,b)>.12&&Math.abs(ground(a,b)-ground(player.x,player.z))<1.2&&!trunks.some(q=>(q.x-a)**2+(q.z-b)**2<q.r*q.r)}
 if(allowed(player.x+dx,player.z))player.x+=dx;else inertiaVelocity.x=0;
 if(allowed(player.x,player.z+dz))player.z+=dz;else inertiaVelocity.z=0;
}
const deathSmokeGeometry=new T.SphereGeometry(1,10,8);
function updateAnimals(dt){
 for(const a of animals){
  if(a.hit){
   if(!a.deathFx){a.deathFx=true;a.deathY=a.g.position.y;a.deathSide=a.i%2?1:-1;a.healthGroup.visible=false;}
   a.hit+=dt;
   const t=clamp(a.hit/.55,0,1),fall=t*t*(3-2*t);
   a.g.rotation.z=a.deathSide*Math.PI*.5*fall;
   a.g.position.y=mix(a.deathY,ground(a.g.position.x,a.g.position.z)+a.bodySize[0]*.48,fall);
   if(a.hit>.65&&!a.smoke){a.smoke=new T.Group();stage.add(a.smoke);a.smoke.position.set(a.g.position.x,ground(a.g.position.x,a.g.position.z)+.25,a.g.position.z);
    for(let j=0;j<14;j++){const p=new T.Mesh(deathSmokeGeometry,new T.MeshBasicMaterial({color:0xb9c2c0,transparent:true,opacity:.36,depthWrite:false}));p.userData={angle:j*2.39996,speed:.35+rand()*.7};a.smoke.add(p)}
   }
   if(a.smoke){const q=clamp((a.hit-.65)/1.1,0,1);a.g.scale.setScalar(Math.max(.01,1-q));for(const p of a.smoke.children){const u=p.userData;p.position.set(Math.cos(u.angle)*q*u.speed,q*(.6+u.speed),Math.sin(u.angle)*q*u.speed);p.scale.setScalar(.2+q*.85);p.material.opacity=.36*(1-q)}}
   if(a.hit>1.75){if(a.smoke){for(const p of a.smoke.children)p.material.dispose();stage.remove(a.smoke);a.smoke=null}a.g.visible=false;a.hit=0;a.respawn=5;a.deathFx=false;a.g.rotation.z=0}
   continue
  }
  if(a.respawn){a.respawn=Math.max(0,a.respawn-dt);if(a.respawn)continue;
   a.hp=a.maxHp;a.fleeUntil=a.healthUntil=0;a.g.visible=true;a.g.scale.setScalar(1);
   a.g.position.set(a.origin.x,ground(a.origin.x,a.origin.z)+a.flightY,a.origin.z);a.g.rotation.y=0;a.heading=0;}
  const fleeing=clock<a.fleeUntil,cx=a.g.position.x,cz=a.g.position.z;
  let nx=cx,nz=cz;
  if(fleeing){
   const speed=a.flying?(a.type==='swallow'?15:11):a.type==='cow'?6:a.type==='boar'?8.6:a.type==='chicken'?5.5:7.8;
   const away=Math.atan2(cx-player.x,cz-player.z),step=speed*dt;
   // Recompute escape direction every frame; only accept steps away from player.
   const offsets=[0,.28,-.28,.58,-.58,.95,-.95,1.35,-1.35];
   for(const offset of offsets){
    const h=away+offset,tx=cx+Math.sin(h)*step,tz=cz+Math.cos(h)*step;
    if(Math.abs(tx)>HALF-10||Math.abs(tz)>HALF-10)continue;
    if(Math.hypot(tx-player.x,tz-player.z)<=Math.hypot(cx-player.x,cz-player.z))continue;
    if(!a.flying&&!animalWalkable(cx,cz,tx,tz))continue;
    a.fleeHeading=h;nx=tx;nz=tz;break;
   }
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
   if(fleeing&&Math.hypot(nx-player.x,nz-player.z)<Math.hypot(cx-player.x,cz-player.z)){nx=cx;nz=cz;}
  }
  const dx=nx-cx,dz=nz-cz;
  // All procedural animals are modelled with the muzzle/beak facing local -Z.
  // Turn that -Z axis to the actual world-space travel vector (not the camera/player).
  // Both CC0 and fallback meshes inherit this world heading from the animal root.
  const distanceMoved=Math.hypot(dx,dz);
  if(distanceMoved>.0005){
   const heading=Math.atan2(-dx,-dz);
   a.heading=heading;
   // Fleeing animals react quickly but pivot smoothly; walking animals turn gently.
   const blend=1-Math.exp(-dt*(fleeing?22:6));
   a.g.rotation.y=mixAngle(a.g.rotation.y,heading,blend);
  }else if(fleeing){
   // If blocked, face the planned escape heading instead of facing the hunter.
   const heading=wrapAngle(a.fleeHeading+Math.PI);
   a.g.rotation.y=mixAngle(a.g.rotation.y,heading,1-Math.exp(-dt*12));
  }
  a.g.position.set(nx,ground(nx,nz)+(a.flying?a.flightY+Math.sin(clock*(a.type==='swallow'?4.7:2.8)+a.phase)*(fleeing?.7:.4):0),nz);
  a.g.visible=Math.hypot(nx-player.x,nz-player.z)<(weapon==='sniper'?270:240);
  if(a.importedPivot){
   const distance=Math.hypot(nx-player.x,nz-player.z);
   if(a.mixer&&distance<135){
    chooseWildlifeAnimation(a,fleeing);
    const speed=Math.hypot(dx,dz)/Math.max(dt,.001);
    a.mixer.timeScale=speed<.05?0:clamp(speed/(a.flying?5:fleeing?3.5:1.1),.5,3.2);
    a.mixer.update(dt);
   }
   // Only bob static imported meshes; animated GLBs own their limb movement.
   a.importedPivot.position.y=!a.mixer&&!a.flying?Math.abs(Math.sin(clock*(fleeing?11:3)+a.phase))*(fleeing?.065:.018):0;
  }
  a.healthGroup.visible=a.hp>0&&a.g.visible&&(clock<a.healthUntil||Math.hypot(nx-player.x,nz-player.z)<35);
  if(a.healthGroup.visible){
   a.healthGroup.quaternion.copy(a.g.quaternion).invert().multiply(camera.quaternion);const fraction=clamp(a.hp/a.maxHp,0,1);
   a.hbFill.scale.x=fraction;a.hbFill.position.x=-(1-fraction)*.445;
   if(!a.hpLabel){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const texture=new T.CanvasTexture(canvas);const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false,depthWrite:false}));sprite.scale.set(.85,.21,1);sprite.position.y=.18;a.healthGroup.add(sprite);a.hpLabel={canvas,texture,last:''};}
   const label=a.hp+'/'+a.maxHp;if(a.hpLabel.last!==label){const ctx=a.hpLabel.canvas.getContext('2d');ctx.clearRect(0,0,256,64);ctx.font='bold 42px sans-serif';ctx.textAlign='center';ctx.strokeStyle='#152b31';ctx.lineWidth=6;ctx.strokeText(label,128,46);ctx.fillStyle='#fff';ctx.fillText(label,128,46);a.hpLabel.texture.needsUpdate=true;a.hpLabel.last=label;}
   a.hbFill.material.color.setHex(fraction>.55?0x58e29d:fraction>.25?0xffc76a:0xff6666);
  }
  if(a.importedPivot){/* Existing procedural limbs are detached after GLB substitution. */}
  else if(a.flying){const flap=a.type==='swallow'?13:9;
   for(let j=0;j<a.wings.length;j++)a.wings[j].rotation.z=(j===0?-1:1)*(.20+Math.sin(clock*flap+a.phase)*(fleeing?.74:.47));
   a.g.rotation.z=Math.sin(clock*.65+a.phase)*.08;
  }else {const speed=Math.hypot(dx,dz)/Math.max(dt,.001),stride=a.type==='chicken'?.30:fleeing?1.15:.65;
   a.gaitPhase=(a.gaitPhase??a.phase)+Math.hypot(dx,dz)/stride*Math.PI*2;
   a.legs.forEach((leg,j)=>{const diagonal=a.legs.length===4?(j===0||j===3?0:Math.PI):j*Math.PI;const p=a.gaitPhase+diagonal;leg.rotation.x=speed>.05?Math.sin(p)*(fleeing?.85:.35):0;});
   a.g.position.y+=speed>.05?Math.abs(Math.sin(a.gaitPhase))*(fleeing?.07:.025):0;
  }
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
function updateView(dt){if(dt){const stiffness=75,damping=17;aimLag.vx+=(-stiffness*aimLag.x-damping*aimLag.vx)*dt;aimLag.vy+=(-stiffness*aimLag.y-damping*aimLag.vy)*dt;aimLag.x+=aimLag.vx*dt;aimLag.y+=aimLag.vy*dt;}focus=mix(focus,aim?1:0,Math.min(1,dt*12));gunRoot.visible=weapon==='gun';knifeRoot.visible=false;sniperRoot.visible=weapon==='sniper'&&focus<.70;sniperRoot.position.set(.21+Math.sin(clock*7)*move*.015+aimLag.x*.14,-.21-(reloadAge?Math.sin((1-reloadAge/reloadDuration)*Math.PI)*.19:0)+aimLag.y*.10-recoil.offset*.20,-.36+(attackAge<.30?Math.sin(Math.PI*attackAge/.30)*.1:0)+recoil.offset*.10);sniperRoot.rotation.x=attackAge<.32?Math.sin(Math.PI*attackAge/.32)*.07:0;const scoped=weapon==='sniper'&&focus>.72;scopeOverlay.style.visibility=scoped?'visible':'hidden';scopeOverlay.style.opacity=scoped?String(clamp((focus-.72)*4,0,1)):'0';cross.style.visibility=scoped?'hidden':'visible';const sway=Math.sin(clock*7)*move*.012,kick=attackAge<.20?Math.sin(Math.PI*attackAge/.20)*.055:0,lower=reloadAge?Math.sin(Math.PI*reloadAge/1.05)*.27:0;gunRoot.position.set(mix(.15,-.065,focus)+sway+aimLag.x*.12,mix(-.095,.025,focus)-lower+kick*.5+aimLag.y*.08-recoil.offset*.12,sway+kick+recoil.offset*.07);gunRoot.rotation.x=kick*1.5+recoil.offset*.19;sniperRoot.rotation.y=aimLag.x*.075;gunRoot.rotation.y=aimLag.x*.09;const swing=attackAge<.55?Math.sin(Math.PI*attackAge/.55):0;knifeRoot.position.set(.12-swing*.24,-.10+swing*.07+sway,.06-swing*.14);knifeRoot.rotation.z=-swing*1.35;knifeRoot.rotation.y=swing*.45}
// Local AI competition; fictional display names, existing character portraits.
const competitionNames=Object.freeze(["林冠宇","林怡君","林柏翰","林雅婷","林承恩","林佳穎","林子翔","林詩涵","林俊傑","林品妤","陳冠宇","陳怡君","陳柏翰","陳雅婷","陳承恩","陳佳穎","陳子翔","陳詩涵","陳俊傑","陳品妤","黃冠宇","黃怡君","黃柏翰","黃雅婷","黃承恩","黃佳穎","黃子翔","黃詩涵","黃俊傑","黃品妤","張冠宇","張怡君","張柏翰","張雅婷","張承恩","張佳穎","張子翔","張詩涵","張俊傑","張品妤","李冠宇","李怡君","李柏翰","李雅婷","李承恩","李佳穎","李子翔","李詩涵","李俊傑","李品妤","王冠宇","王怡君","王柏翰","王雅婷","王承恩","王佳穎","王子翔","王詩涵","王俊傑","王品妤","吳冠宇","吳怡君","吳柏翰","吳雅婷","吳承恩","吳佳穎","吳子翔","吳詩涵","吳俊傑","吳品妤","劉冠宇","劉怡君","劉柏翰","劉雅婷","劉承恩","劉佳穎","劉子翔","劉詩涵","劉俊傑","劉品妤","蔡冠宇","蔡怡君","蔡柏翰","蔡雅婷","蔡承恩","蔡佳穎","蔡子翔","蔡詩涵","蔡俊傑","蔡品妤","楊冠宇","楊怡君","楊柏翰","楊雅婷","楊承恩","楊佳穎","楊子翔","楊詩涵","楊俊傑","楊品妤","許冠宇","許怡君","許柏翰","許雅婷","許承恩","許佳穎","許子翔","許詩涵","許俊傑","許品妤","鄭冠宇","鄭怡君","鄭柏翰","鄭雅婷","鄭承恩","鄭佳穎","鄭子翔","鄭詩涵","鄭俊傑","鄭品妤","謝冠宇","謝怡君","謝柏翰","謝雅婷","謝承恩","謝佳穎","謝子翔","謝詩涵","謝俊傑","謝品妤","郭冠宇","郭怡君","郭柏翰","郭雅婷","郭承恩","郭佳穎","郭子翔","郭詩涵","郭俊傑","郭品妤","洪冠宇","洪怡君","洪柏翰","洪雅婷","洪承恩","洪佳穎","洪子翔","洪詩涵","洪俊傑","洪品妤","曾冠宇","曾怡君","曾柏翰","曾雅婷","曾承恩","曾佳穎","曾子翔","曾詩涵","曾俊傑","曾品妤","邱冠宇","邱怡君","邱柏翰","邱雅婷","邱承恩","邱佳穎","邱子翔","邱詩涵","邱俊傑","邱品妤","廖冠宇","廖怡君","廖柏翰","廖雅婷","廖承恩","廖佳穎","廖子翔","廖詩涵","廖俊傑","廖品妤","徐冠宇","徐怡君","徐柏翰","徐雅婷","徐承恩","徐佳穎","徐子翔","徐詩涵","徐俊傑","徐品妤","周冠宇","周怡君","周柏翰","周雅婷","周承恩","周佳穎","周子翔","周詩涵","周俊傑","周品妤"]);
let rivals=[],matching=false;
const raceBoard=document.createElement('div');raceBoard.id='huntRaceBoard';raceBoard.style.cssText='position:fixed;top:calc(env(safe-area-inset-top) + 49px);left:12px;right:12px;display:none;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;z-index:8;pointer-events:none;color:white;font:11px system-ui';document.body.append(raceBoard);
const raceCSS=document.createElement('style');raceCSS.textContent='#huntRaceBoard .racePerson{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center;filter:drop-shadow(0 1px 2px #0008)}#huntRaceBoard .racePortrait{width:clamp(28px,9vw,48px);height:clamp(28px,9vw,48px);object-fit:contain;object-position:center bottom}#huntRaceBoard .raceName{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800;font-size:clamp(9px,2.8vw,12px);line-height:1.2}#huntRaceBoard .raceSilver{font-weight:700;font-variant-numeric:tabular-nums;color:#e1edf2;font-size:10px}#huntRaceBoard .raceRank{position:absolute;top:0;left:8%;font-size:9px;font-weight:800;background:#18333eaa;border-radius:8px;padding:1px 4px}body:has(#huntRaceBoard[data-active="1"]) #stats{top:calc(env(safe-area-inset-top) + 132px)}body:has(#huntRaceBoard[data-active="1"]) #prompt{top:calc(env(safe-area-inset-top) + 169px)}';document.head.append(raceCSS);
function beginRace(){
 const pool=[...competitionNames];const ids=opponents().slice(0,4);
 rivals=ids.map(id=>({id,name:pool.splice(Math.floor(Math.random()*pool.length),1)[0],silver:0,next:3+Math.random()*7,pace:.75+Math.random()*.5}));
 raceBoard.style.display='grid';raceBoard.dataset.active='1';renderRace();
}
let raceSignature='';
function renderRace(){
 if(!rivals.length)return;
 const rows=[{name:(roster.find(c=>c.id===getSelected())?.name||'你')+' · 你',id:getSelected(),silver},...rivals].sort((a,b)=>b.silver-a.silver);
 const sig=rows.map(r=>r.id+':'+r.name+':'+r.silver).join('|');if(sig===raceSignature)return;raceSignature=sig;
 raceBoard.replaceChildren(...rows.map((r,i)=>{const el=document.createElement('div');el.className='racePerson';const img=document.createElement('img');img.src=portrait(r.id);img.className='racePortrait';img.onerror=()=>{img.style.visibility='hidden'};const rank=document.createElement('span');rank.className='raceRank';rank.textContent=i+1;const name=document.createElement('span');name.className='raceName';name.textContent=r.name;const money=document.createElement('span');money.className='raceSilver';money.textContent='銀 '+r.silver;el.append(img,rank,name,money);return el}));
}
function updateRace(){for(const r of rivals){if(clock>=r.next){const rules=Object.values(lootRules);const v=rules[Math.floor(Math.random()*rules.length)];r.silver+=v[0]+Math.floor(Math.random()*(v[1]-v[0]+1));r.next=clock+(8+Math.random()*15)/r.pace}}}
const matchButton=$('start');matchButton.textContent='匹配 · AI 競賽';
// First-person weapon hands remain unchanged. The lobby uses the same 3D character,
// rendered once into a small portrait to avoid another live render loop.
if(!previewEnabled){
 const id=getSelected(),card=document.createElement('div'),img=document.createElement('img'),label=document.createElement('small');
 card.style.cssText='display:flex;align-items:center;justify-content:center;gap:8px;margin:4px auto';
 img.style.cssText='width:56px;height:70px;object-fit:contain;border-radius:8px';img.src=portrait(id);
 label.textContent='角色 · '+(roster.find(c=>c.id===id)?.name||id);card.append(img,label);
 $('description').before(card);
 try{
  const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});r.setSize(128,160);r.outputColorSpace=T.SRGBColorSpace;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,.8,.05,20);cam.position.set(.25,1.1,3.6);cam.lookAt(0,.92,0);
  sc.add(new T.HemisphereLight(0xfff5e6,0x738395,2.5));
  const key=new T.DirectionalLight(0xffffff,2);key.position.set(2,4,4);sc.add(key);
  const a=createDanceAvatar(id);sc.add(a.visual);r.render(sc,cam);img.src=r.domElement.toDataURL('image/png');a.dispose();r.dispose();r.forceContextLoss();
 }catch(e){console.warn('Hunting character preview uses portrait fallback',e)}
}
function hud(){timerReadout.textContent='時間 '+Math.ceil(timeLeft)+' 秒';ammoReadout.textContent='彈藥 '+ammo+' / '+reserve; $('stats').textContent='SCORE '+score+'  ·  '+Math.ceil(timeLeft)+'s  ·  銀 '+silver+'  ·  彈 '+ammo+' / '+reserve;$('prompt').textContent=clock<lootUntil?lootNotice:reloadAge?'裝填中':ammo+reserve===0?'彈藥耗盡 · 尋找掉落物':hitFlash>0?'目標命中 · +分':'拖曳視角 · 自由探索';zone.textContent=player.z>150?'MALDIVES / 環礁海岸':player.x>90?'ALPS / 冰雪山谷':'CENTRAL RANGE / 中央山脈';cross.classList.toggle('hit',hitFlash>0);buttons.aim.classList.toggle('active',aim);buttons.aim.setAttribute('aria-pressed',String(aim));buttons.weaponToggle.querySelector('span').textContent=weapon==='gun'?'狙擊槍':'手槍';buttons.weaponToggle.setAttribute('aria-label',weapon==='gun'?'切換狙擊槍':'切換手槍');buttons.reload.style.setProperty('--load',reloadAge?((1-reloadAge/reloadDuration)*100)+'%':'0%');buttons.reload.querySelector('span').textContent=reloadAge?'裝填中':'裝填';buttons.weaponToggle.classList.toggle('active',weapon==='sniper');drawMap();renderRace()}
function pause(){if(!playing)return;playing=false;paused=true;choosePanel.hidden=true;clearInput();$('title').textContent='暫停';$('description').textContent=help;$('start').textContent='繼續';$('overlay').hidden=false}
$('pause').onclick=pause;addEventListener('blur',pause);
$('start').onclick=()=>{if(previewEnabled||matching)return;if(!paused&&!rivals.length){matching=true;$('title').textContent='AI 競賽配對中';matchButton.disabled=true;setTimeout(()=>{beginRace();matching=false;matchButton.disabled=false;matchButton.click()},1400);return}if(!paused){choosePanel.hidden=false;clearShotFX();player={x:0,z:spawnZ,yaw:0,pitch:0};for(const a of animals){if(a.smoke){for(const p of a.smoke.children)p.material.dispose();stage.remove(a.smoke);a.smoke=null}a.deathFx=false;a.g.rotation.z=0;}score=shots=hits=clock=0;timeLeft=180;weapon=selectedWeapon;gunRounds={gun:0,sniper:0};ammo=clipCapacity[weapon];gunRounds[weapon]=ammo;reserve=25-ammo;silver=0;lootNotice='';lootUntil=0;clearLoot();aim=false;focus=0;attackAge=9;reloadAge=0;hitFlash=0;for(const a of animals){a.hit=a.respawn=a.fleeUntil=a.fleeTurn=a.healthUntil=0;a.hp=a.maxHp;a.g.visible=true;a.g.scale.setScalar(1);a.g.position.set(a.origin.x,ground(a.origin.x,a.origin.z)+a.flightY,a.origin.z)}}paused=false;ended=false;playing=true;choosePanel.hidden=true;clearInput();$('overlay').hidden=true};
function finish(){const rank=1+rivals.filter(r=>r.silver>silver).length;playing=false;ended=true;clearInput();$('title').textContent='RESERVE COMPLETE';$('description').textContent='排名 '+rank+'/5 · 得分 '+score+' · 銀錢 '+silver+' · 剩餘子彈 '+(ammo+reserve)+' · 命中 '+hits+' / '+shots;rivals=[];$('start').textContent='重新匹配 · AI 競賽';choosePanel.hidden=false;$('overlay').hidden=false;try{const r=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');r.unshift({name:'狩獵',score:String(score),note:'命中 '+hits+'/'+shots,date:new Date().toLocaleDateString('zh-TW')});localStorage.setItem('orSportHistoryV1',JSON.stringify(r.slice(0,100)))}catch{}}
function resize(){const w=innerWidth,h=Math.max(1,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.5:2,Math.sqrt(2600000/(w*h))));renderer.setSize(w,h,false);camera.aspect=viewCamera.aspect=w/h;camera.updateProjectionMatrix();viewCamera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let lastHud=-1000;function frame(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;water.material.uniforms.time.value=now*.001;if(previewEnabled){renderer.clear();previewRender(renderer,scene,camera,'hunting',{layout:{target:[0,8,0],wide:[-115,90,160],close:[-20,16,45],fov:58},ground});requestAnimationFrame(frame);return}if(playing){clock+=dt;timeLeft=Math.max(0,timeLeft-dt);attackAge+=dt;hitFlash=Math.max(0,hitFlash-dt);if(reloadAge){reloadAge=Math.max(0,reloadAge-dt);if(!reloadAge){const n=Math.min(clipCapacity[weapon]-ammo,reserve);ammo+=n;reserve-=n;gunRounds[weapon]=ammo}}walk(dt);updateAnimals(dt);updateLoot();updateRace();if(!timeLeft)finish()}updateShotFX(dt);updateView(dt);pose();if(now-lastHud>80){hud();lastHud=now}renderer.clear();renderer.render(scene,camera);if(weapon==='sniper'){if(nativeGunFrame)nativeGunFrame.style.visibility='hidden';if(gunVisual?.fallback?.canvas)gunVisual.fallback.canvas.style.visibility='hidden';const nativeCanvas=document.getElementById('huntGunView');if(nativeCanvas)nativeCanvas.style.visibility='hidden';renderer.clearDepth();renderer.render(viewScene,viewCamera)}else{const nativeCanvas=document.getElementById('huntGunView');if(nativeCanvas)nativeCanvas.style.visibility='visible';if(!gunVisual?.draw({clock,attackAge,ammo,focus,reloadAge,move,weapon,hidden:false})){if(!nativeGunFrame||nativeGunFailed){renderer.clearDepth();renderer.render(viewScene,viewCamera)}}}requestAnimationFrame(frame)}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;$('title').textContent='圖形載入中斷';$('description').textContent='請重新整理。';$('start').disabled=true;$('overlay').hidden=false;previewError('WebGL context lost')});
$('start').disabled=false;$('start').textContent='選擇武器 · 開始匹配';window.huntDebug={get wildlifeAssetStatus(){return wildlifeAssetStatus},get wildlife(){return wildlifeSpec.map(s=>({type:s.type,count:animals.filter(a=>a.type===s.type).length}))},get assets(){return gunVisual?.assets||assets},get originalGunRenderer(){return nativeGunReady},get rendererMode(){return weapon==='sniper'?'Three.js sniper':nativeGunReady?'GUN native page':nativeGunFailed?'compatibility':'loading GUN page'},get selectedWeapon(){return weapon},ground,treePos,animals,player:()=>player};requestAnimationFrame(frame);
