import {auroraStrength} from './engine/aurora.js?v=203';
import {loadFieldKit} from './engine/field-kit.js?v=210';
import {roster as sharedRoster,getSelected,setSelected} from './character-registry.js?v=pedestrian-4&sheepV5=1';
import * as T from 'three';
import {mountAtlas} from './engine/tokyo-atlas.js?v=191';
import {loadRegion,makeRegionalTerrain} from './engine/regional-terrain.js?v=210';
import {PUTTING_COURSES,puttingHeading,puttingOut,startPuttingShot,stepPuttingShot} from './engine/putting-course.js?v=192';
import {PUTT_DT} from './engine/putting-physics.js?v=192';
import {createPuttingScene} from './engine/putting-scene.js?v=204';
import {createPuttingCamera} from './engine/putting-camera.js?v=199';
import {findRelief} from './engine/relief.js?v=191';
import {createShotCamera,terrainViewLimit} from './engine/golf-camera.js?v=196';
import {createTokyo,drawTokyo} from './engine/tokyo-scene.js?v=210';
let tokyoScene=null,puttingScene=null,trainingRetry=false,singleHole=null;
const shotCamera=createShotCamera(),cameraAnchor=new T.Vector3();
const puttingCamera=createPuttingCamera();
const puttingViews={line:'球後',overhead:'俯瞰',low:'低角'};
let puttingView='overhead';
try{
  const mode=localStorage.getItem('orGolfPuttingView');
  if(Object.hasOwn(puttingViews,mode))puttingView=mode;
}catch{}
const GSI_URL='https://maps.gsi.go.jp/development/vt.html';
import {syncArenaAds} from './arena-ads-v13.js?v=164';
import {previewEnabled,previewRender,previewError} from './scene-preview-v11.js?v=11';
import {createMapLoader,paintStage} from './engine/map-loader.js?v=210';
import {prepareWorld,makeWorldSurface,buildWorldScenery} from './engine/large-world.js?v=204';
import {createEnvironment} from './engine/asset-loader.js?v=11';
import {createOcean} from './engine/ocean.js?v=210';
import {createNature} from './engine/nature.js?v=204';
import {createUrban,roadWidth,buildingHeight} from './engine/urban.js?v=8';
import {createClubModels} from './engine/clubs.js?v=142';
import {createDanceFighter} from './kendo-dance-fighters.js?v=pedestrian-4&sheepV5=1';
import {buildRidge,createGolferRig} from './engine/model-detail.js?v=135';
import {arcPoint,arcPower,timingResult,scoreRelative,addressCamera,MAX_POWER} from './engine/broadcast.js?v=124';
import {contours} from './engine/glass-hud.js?v=20261218-meter2';
import {createGroundMeter} from './engine/golf-ground-meter.js?v=192';
import {createMigratoryBirds} from './engine/golf-migratory-birds.js?v=191';
import {createGolfWildlife,createSwallows} from './engine/golf-wildlife.js?v=200';
let wildlife=null,swallows=null;
let migratoryBirds=null;
let groundMeter=null,groundMeterUnavailable=false;
import {playableHeight,undulation} from './engine/rolling-terrain.js?v=125';
let meterMode='idle',meterCursor=0,meterLocked=0,meterDir=1,arcPointer=null,lastMeterLimit=1,mapContour=false;
let golferDetail=null,coastRockPlacements=[];
import {createRealism} from './engine/realism.js?v=210';
import {createTreeField,terrainWind} from './engine/golf-environment.js?v=136';
import {createImpacts} from './engine/golf-impacts.js?v=136';
import {createGolfAudio} from './engine/golf-audio.js?v=210';
import {SWING_DURATION,swingPose,scoreName,scoreDelta,makeTour,addLeg,tourTotals,shotStats,makeShotFX} from './engine/world-tour.js?v=10';
let tour=null,shotFX=null,lastShot=null,cameraMode='cinematic',roundSaved=false,renderFailed=false;try{cameraMode=localStorage.getItem('orGolfCamera')==='classic'?'classic':'cinematic'}catch{}
// Rotating a wave axis each frame shifts phase by kilometres at distant holes.
// Keep a prevailing axis per weather preset. Gusts still drive speed and force.
const visualWindAxis=new T.Vector2(1,0);
let detroit=null;
let realism=null,qualityMode='auto',treeField=null,impacts=null,discOpen=false;
try{qualityMode=localStorage.getItem('orGolfQuality')||'auto'}catch{}
const golfAudio=createGolfAudio(previewEnabled);
let clubModels=null;
import {COURSES as venues} from './golf-courses.js?v=210';
import {dressCourse} from './engine/destination-terrain.js?v=210';
import {mountainCourse, makeMountainSurface} from './engine/mountain-terrain.js?v=167';
import {makeMountainGround, dressMountainMaterial, buildMountainScenery} from './engine/mountain-scene.js?v=210';

const COURSES=venues.map(c=>['central','alps'].includes(c.id)?mountainCourse(c):dressCourse(c));
const tourHoles=COURSES.reduce((sum,c)=>sum+c.holes.length,0);
const trainingHole=()=>course?.training?course.holes[hole]:null;
function golfURL(c){
  if(!c)return '?v=210';
  const mode=c.training?'training':'course',id=c.tokyo?'tokyo':c.id;
  return '?'+mode+'='+id+(singleHole!==null?'&hole='+(singleHole+1):'')+(tour?'&tour=1':'')+'&v=210';
}
function cameraPose(aspect,charge=0){
  const pose=addressCamera(aspect,charge);
  if(course?.mountain){
    pose.side=aspect<.9?(course.id==='central'&&hole===1?.08:course.id==='alps'&&hole===0?.2:.72):1.04;
    pose.behind=aspect<.9?7.2:6.65;
    pose.elevation=2.62;
    pose.lookHeight=2.16;
    pose.fov=aspect<.9?61:56;
  }
  if(course?.designed){
    pose.side=aspect<.9?.6:1.45;
    pose.elevation=course.id==='ginza'?2.8:3.22;
    pose.behind=aspect<.9?7.7:7.1;
    pose.lookHeight=course.id==='ginza'?2.68:2.08;
    pose.fov=aspect<.9?64:60;
  }
  if(course?.desert){
    pose.elevation=2.85;pose.lookHeight=2.85;pose.fov=aspect<.9?68:61;
    if(hole===0){
      pose.behind=8.2;pose.side=aspect<.9?.14:.25;pose.lookHeight=3.12;
      pose.fov=aspect<.9?74:66;
    }
  }
  if(course?.highTee&&hole===0&&ball&&Math.hypot(ball.position.x-course.holes[0].tee[0],ball.position.z-course.holes[0].tee[1])<8){
    pose.elevation=5.3;pose.lookHeight=.16;pose.lookAhead=5.1;
  }
  if(course?.tower&&hole===0&&ball&&ball.position.y>300){
    pose.elevation=7.5;pose.lookHeight=-2.35;pose.lookAhead=5.7;
  }
  if(course?.id==='hongkong'&&hole===0&&ball&&Math.hypot(ball.position.x-course.holes[0].tee[0],ball.position.z-course.holes[0].tee[1])<3){
    pose.side=-.6;pose.behind=5.6;pose.elevation=4.65;pose.lookHeight=.78;pose.lookAhead=3;
  }
  return pose;
}
import {CUP_RADIUS,CUP_DEPTH,CLUBS,SURFACES,startShot,stepBall,gesture,powerLimit,swingQuality,grassDepth} from './golf-physics.js?v=191';
const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=T.MathUtils.lerp;
const mobile=matchMedia('(any-pointer:coarse)').matches,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLORS={jungle:0x345b39,deepRough:0x53763c,tee:0x83b26c,fairway:0x8db36d,green:0x9dc77c,rough:0x60884c,sand:0xd7bf8f,rock:0xa5a598,street:0x777f85,water:0x3f8391};
const WEATHER={sun:{label:'晴天',wet:0,light:2.8,fog:420,color:0xc2dfe6},cloud:{label:'多雲',wet:0,light:1.6,fog:280,color:0xb7c7ce},wind:{label:'強風',wet:0,light:2.2,fog:300,color:0xb5cdd5},mist:{label:'山嵐／海霧',wet:.35,light:1.4,fog:105,color:0xc0cbce},rain:{label:'降雨',wet:.8,light:.9,fog:130,color:0x718998},snow:{label:'飄雪',wet:.35,light:1.6,fog:170,color:0xc1cdd4},sunset:{label:'黃昏',wet:0,light:2.1,fog:350,color:0xd9aa91},night:{label:'夜晚',wet:0,light:.45,fog:240,color:0x24374a}};
let renderer,scene,camera,stage,terrain,sun,hemi,waterMesh,ball,flag,aimLine,ghost,clubRig,golfer,precip,course,hole=0,weatherIndex=0,weather,windBase,windAngle,clock=0,raf=0,last=0,debt=0,shot=null,previous=null,heading=0,charging=0,gestureState=null,swing=null,paused=false,finished=false,between=0,strokes=0,total=0,scores=[],obstacles=[],geoLayer,geoToken=0,geoBusy=false,geoStatus='';let noticeUntil=0;
let terrainEnvironment=null,terrainFallback=[],oceanEnvironment=null,natureEnvironment=null,natureFallback=null,natureTrees=[],urbanEnvironment=null;
let practice=false,overview=false,showGrid=false,greenGrid=null,mapBase=null,mapHole=-1,previewSamples=[],rawCharge=0,curveInput=0,lastSwingPower=0;
const radius=.115,cameraTarget=V(),look=V(),smoothLook=V(),pos=V(),dir=V(),shadowTmp=V();let trailPoints=[],trailIndex=0,previewAt=0,previewKey='',lastHud=0,keyHold=null,activeCourse=null;
const seedRand=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function material(c,rough=.85,metal=0){return new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal})}
function mesh(g,m,x=0,y=0,z=0,parent=stage){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,m,x,y,z,p=stage){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p)}
function rod(a,b,r,m,p=stage){const d=b.clone().sub(a),o=mesh(new T.CylinderGeometry(r,r,d.length(),10),m,0,0,0,p);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function ellipse(x,z,q){return ((x-q[0])/q[2])**2+((z-q[1])/q[3])**2<1}
function lineDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
function isGreen(x,z){return course.holes.some(h=>Math.hypot(x-h.cup[0],z-h.cup[1])<6.2)}
function isTee(x,z){return course.holes.some(h=>Math.hypot(x-h.tee[0],z-h.tee[1])<3.4)}
let worldSurface=null,worldData=null,worldGrid=null,worldStartToken=0,worldLoading=false,mapLoader=null;
function clearStartError(){const b=$('golfStartError');if(b)b.hidden=true}
function showStartError(c,retry){let b=$('golfStartError');if(!b){b=document.createElement('div');b.id='golfStartError';b.setAttribute('role','alert');b.style.cssText='padding:14px;margin:12px 0;border:1px solid #d4ae75;border-radius:12px;background:#382e28';$('tourStart').after(b)}b.replaceChildren();const p=document.createElement('p'),button=document.createElement('button');p.textContent=c.name+' 載入失敗，請重試。已完成的巡迴賽場次保留。';button.type='button';button.textContent='重新載入本場';button.onclick=retry;b.append(p,button);b.hidden=false}
async function boundedLoad(job,ms,fallback){let timer;try{return await Promise.race([Promise.resolve().then(job),new Promise(resolve=>{timer=setTimeout(()=>resolve(fallback),ms)})])}finally{clearTimeout(timer)}}
async function loadPhase(v,label,desc){mapLoader?.set(v,label,desc);if(mapLoader)await paintStage()}
function baseHeight(x,z){const m=course.id;if(m==='central')return 1.9*Math.sin(x*.048)+2.5*Math.sin(z*.032)+.95*Math.cos((x+z)*.065);if(m==='alps')return 1.4*Math.sin(x*.041)+1.8*Math.sin(z*.037)+.52*Math.cos((x-z)*.083);if(m==='heping')return .65*Math.sin(x*.09)+.50*Math.cos(z*.075)+.13*Math.sin((x+z)*.3);if(m==='ginza')return .03*Math.sin(z*.09);return .12*Math.sin(x*.055)+.16*Math.cos(z*.047)}
function surface(x,z){
  const h=trainingHole();
  if(h)return puttingOut(h.lane,x,z)?'rough':'street';
  if(course.world&&worldSurface)return worldSurface.surface(x,z);if(isGreen(x,z))return 'green';if(isTee(x,z))return 'tee';if(course.waterAreas.some(q=>ellipse(x,z,q))||(course.id==='maldives'&&Math.abs(x)>42+.09*Math.max(0,z))||(course.id==='heping'&&x>43))return 'water';if(course.sand.some(q=>ellipse(x,z,q)))return 'sand';if(course.id==='ginza'&&Math.abs(x)>17)return 'street';if(course.id==='heping'&&(Math.abs(x)>32||Math.sin(x*.23+z*.11)>.92&&Math.abs(x)>19))return 'rock';return course.holes.some(h=>lineDist(x,z,h.tee,h.cup)<12)?'fairway':'rough'}
function groundWorld(x,z){return worldGrid?worldGrid(x,z):worldSurface?.ground(x,z)??baseHeight(x,z)}
function playSurface(x,z,ceiling){if(course.regional)return worldSurface.lie(x,z,ceiling);const s=surface(x,z),v=villaResort?.surfaces.at(x,z,ceiling);return v&&v.y>=groundWorld(x,z)-.02?v.kind:s}
function height(x,z){
  const h=trainingHole();
  if(h)return h.lane.surface(x,z).y;
  if(course.regional)return worldSurface.solidHeight(x,z);if(course.world&&worldSurface){const v=villaResort?.surfaces.at(x,z);if(v)return Math.max(v.y,groundWorld(x,z));const r=course.roof;if(r&&Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2)return groundWorld(r.x,r.z)+r.h;return groundWorld(x,z)}return playableHeight(course,x,z,baseHeight,surface)}
function out(x,z){
  const h=trainingHole();
  if(h)return puttingOut(h.lane,x,z);
  if(course.world){const b=course.bounds;return (course.regional&&worldSurface.outside(hole,x,z))||x<b.x0||x>b.x1||z<b.z0||z>b.z1}return Math.abs(x)>58||z>70||z< -100}
function obstacle(x,z,w,d,h){const y=height(x,z);obstacles.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,base:y,top:y+h})}
function makeGround(){worldGrid=null;
 if(course.regional||course.mountain){terrain=makeMountainGround(course,worldSurface,stage);waterMesh=null;return}
 const segments=course.id==='ginza'?(mobile?180:240):(mobile?300:420);
 const g=course.world?new T.PlaneGeometry(course.width,course.depth,segments,segments):new T.PlaneGeometry(126,178,mobile?126:180,mobile?178:254);g.rotateX(-Math.PI/2);if(!course.world)g.translate(0,0,-15);const p=g.attributes.position,cs=[],c=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),s=surface(x,z);p.setY(i,course.world?worldSurface.ground(x,z):height(x,z));c.setHex(COLORS[s]);const relief=!course.world&&(s==='fairway'||s==='rough')?undulation(course,x,z):0;const variation=clamp(.94+.049*Math.sin(x*.64+z*.53)+.021*Math.cos(x*4.4-z*3.8)+relief*.055,.78,1.12);c.multiplyScalar(variation*(s==='fairway'&&Math.floor(z/4)%2===0?1.065:1));cs.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();if(course.world){const nx=g.parameters.widthSegments,nz=g.parameters.heightSegments,x0=-course.width/2,z0=-course.depth/2,dx=course.width/nx,dz=course.depth/nz;worldGrid=(x,z)=>{const u=(x-x0)/dx,v=(z-z0)/dz;if(u<0||u>nx||v<0||v>nz)return worldSurface.ground(x,z);const ix=Math.min(nx-1,Math.floor(u)),iz=Math.min(nz-1,Math.floor(v)),fx=u-ix,fz=v-iz,a=iz*(nx+1)+ix,b=a+nx+1,d=a+1,cc=b+1;return fx+fz<=1?p.getY(a)*(1-fx-fz)+p.getY(b)*fz+p.getY(d)*fx:p.getY(cc)*(fx+fz-1)+p.getY(b)*(1-fx)+p.getY(d)*(1-fz)}}terrain=mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}),0,0,0);terrain.castShadow=false;
 if(course.world){addFineGreens(g);waterMesh=null;return}if(course.water){const waterMat=new T.MeshStandardMaterial({color:course.water,roughness:.31,metalness:.13,transparent:true,opacity:.91});if(course.id==='alps'){waterMesh=null;for(const q of course.waterAreas){const o=mesh(new T.CircleGeometry(1,64),waterMat,q[0],-.49,q[1]);o.rotation.x=-Math.PI/2;o.scale.set(q[2],q[3],1);o.castShadow=false;waterMesh=o}const base=box(660,.1,660,material(course.color),0,-5.4,-30);base.castShadow=false}else{waterMesh=mesh(new T.PlaneGeometry(700,700),waterMat,0,-.49,-15);waterMesh.rotation.x=-Math.PI/2;waterMesh.castShadow=false}}else{waterMesh=null;const base=box(660,.1,660,material(course.color),0,-5.4,-30);base.castShadow=false}}
function addFineGreens(g){const q=g.parameters,nx=q.widthSegments,nz=q.heightSegments,dx=course.width/nx,dz=course.depth/nz,x0=-course.width/2,z0=-course.depth/2,old=worldGrid,areas=[],patches=[],removed=new Set();for(const h of course.holes){const [x,z]=h.cup,a={i0:Math.max(0,Math.floor((x-60-x0)/dx)),i1:Math.min(nx,Math.ceil((x+60-x0)/dx)),j0:Math.max(0,Math.floor((z-60-z0)/dz)),j1:Math.min(nz,Math.ceil((z+60-z0)/dz))};if(areas.some(b=>a.i0<b.i1&&a.i1>b.i0&&a.j0<b.j1&&a.j1>b.j0))continue;areas.push(a)}for(const a of areas){for(let iz=a.j0;iz<a.j1;iz++)for(let ix=a.i0;ix<a.i1;ix++)removed.add(iz*nx+ix);const left=x0+a.i0*dx,top=z0+a.j0*dz,W=(a.i1-a.i0)*dx,D=(a.j1-a.j0)*dz,sx=Math.ceil(W/.9),sz=Math.ceil(D/.9),geo=new T.PlaneGeometry(W,D,sx,sz);geo.rotateX(-Math.PI/2);geo.translate(left+W/2,0,top+D/2);const pos=geo.attributes.position,uv=geo.attributes.uv,colors=[],col=new T.Color();for(let k=0;k<pos.count;k++){const x=pos.getX(k),z=pos.getZ(k),edge=Math.min(x-left,left+W-x,z-top,top+D-z),b=clamp(edge/Math.max(dx,dz),0,1),s=surface(x,z);pos.setY(k,mix(old(x,z),worldSurface.ground(x,z),b*b*(3-2*b)));uv.setXY(k,(x-x0)/course.width,1-(z-z0)/course.depth);col.setHex(COLORS[s]);col.multiplyScalar(.96+.035*Math.sin(x*.63+z*.42)+(s==='green'?Math.floor(z/2)%2*.045:0));colors.push(col.r,col.g,col.b)}geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();const m=mesh(geo,terrain.material,0,0,0);m.castShadow=false;patches.push({left,top,W,D,sx,sz,pos,m})}const ind=g.index.array,keep=[];for(let i=0;i<ind.length;i+=6)if(!removed.has(i/6))for(let k=i;k<i+6;k++)keep.push(ind[k]);g.setIndex(keep);terrain.userData.detailMeshes=patches.map(p=>p.m);worldGrid=(x,z)=>{for(const p of patches){if(x<p.left||x>p.left+p.W||z<p.top||z>p.top+p.D)continue;const u=(x-p.left)/p.W*p.sx,v=(z-p.top)/p.D*p.sz,ix=Math.min(p.sx-1,Math.floor(u)),iz=Math.min(p.sz-1,Math.floor(v)),fx=u-ix,fz=v-iz,a=iz*(p.sx+1)+ix,b=a+p.sx+1,d=a+1,cc=b+1;return fx+fz<=1?p.pos.getY(a)*(1-fx-fz)+p.pos.getY(b)*fz+p.pos.getY(d)*fx:p.pos.getY(cc)*(fx+fz-1)+p.pos.getY(b)*(1-fx)+p.pos.getY(d)*(1-fz)}return old(x,z)}}

function makeMountains(){const alps=course.id==='alps';for(let layer=0;layer<2;layer++){const g=buildRidge(alps,mobile,layer),o=mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.93}),0,-3,-190-layer*97);o.castShadow=false;o.receiveShadow=false}}
function trees(){const rnd=seedRand(719+course.id.length),palm=course.id==='maldives',pine=course.id==='alps'||course.id==='central',trunk=material(palm?0x9c8b66:0x76654b),leaf=material(palm?0x3b8049:pine?0x386849:0x4e8255),leaf2=material(0x6a9959);
 for(let i=0;i<(mobile?32:50);i++){const side=i%2?1:-1,x=side*(22+rnd()*15),z=58-rnd()*148;if(surface(x,z)==='water'||isGreen(x,z)||surface(x,z)==='sand'||course.id==='ginza')continue;const y=height(x,z),h=3+rnd()*3.8;
 natureTrees.push({x,y,z,h});rod(V(x,y,z),V(x+.15,y+h,z),palm?.13:.17,trunk);obstacle(x,z,.35,.35,h);
 if(palm){for(let k=0;k<7;k++){const a=k*Math.PI*2/7+rnd()*.2,end=V(x+Math.cos(a)*2.5,y+h-.65,z+Math.sin(a)*2.5);const f=mesh(new T.SphereGeometry(1,10,6),k%2?leaf:leaf2,0,0,0);f.position.copy(V(x,y+h,z)).lerp(end,.52);f.scale.set(1.55,.12,.34);f.rotation.y=-a;f.rotation.z=-.20}}else if(pine){for(let k=0;k<3;k++)mesh(new T.ConeGeometry(1.45-k*.28,2.6,12),k%2?leaf2:leaf,x,y+h*.52+k*.9,z)}else{const o=mesh(new T.IcosahedronGeometry(1.8,2),leaf,x,y+h,z);o.scale.set(1,.8,1)}}
}
function coastal(){const rnd=seedRand(153);if(course.id==='maldives'){const wood=material(0x988267),roof=material(0x826747),wall=material(0xd7c6a6,.83),glass=material(0x426b76,.24,.22),frame=material(0x55483c,.65);for(let i=0;i<7;i++){const x=61+i*8,z=-39-i*4;for(const dx of [-1.7,1.7])for(const dz of [-1.7,1.7])rod(V(x+dx,-.65,z+dz),V(x+dx,1.2,z+dz),.12,wood);box(5,.22,5,wood,x,1.18,z);box(4.5,2.25,4.4,wall,x,2.4,z);for(const side of [-1,1]){box(.06,1.5,3.4,glass,x+side*2.27,2.45,z);for(let k=-2;k<=2;k++)box(.09,1.8,.065,frame,x+side*2.31,2.43,z+k*.7)}box(3.5,1.74,.055,glass,x,2.44,z+2.23);for(let k=-2;k<=2;k++)box(.065,1.9,.09,frame,x+k*.72,2.43,z+2.28);box(5.7,.16,2,wood,x,1.28,z+3);for(let k=-5;k<=5;k++)box(.07,.85,.07,frame,x+k*.5,1.75,z+3.96);box(5.6,.09,.09,frame,x,2.16,z+3.96);const r=mesh(new T.ConeGeometry(3.9,1.65,4),roof,x,4.24,z);r.rotation.y=Math.PI/4;for(let k=0;k<8;k++){const t=k/8,rr=mesh(new T.ConeGeometry(3.92*(1-t),.11,4),roof,x,3.49+t*1.63,z);rr.rotation.y=Math.PI/4}}box(58,.15,1.8,wood,82,.95,-52);return}
 const rock=material(0xa79b81,.98);for(let i=0;i<38;i++){const x=32+rnd()*15,z=64-rnd()*160;if(surface(x,z)==='water'||isGreen(x,z))continue;const y=height(x,z),s=1.0+rnd()*1.7,o=mesh(new T.DodecahedronGeometry(s,1),rock,x,y+s*.35,z);o.scale.set(1,.52,1.18);o.rotation.y=rnd()*6;coastRockPlacements.push({x,z,w:s*2.15,h:s*.92,fallback:o});obstacle(x,z,s*1.3,s*1.4,s*.92)}const pier=material(0x8a9090);box(6,.5,45,pier,-50,1,-37);for(let z=-58;z<-15;z+=4){rod(V(-53,1,z),V(-53,2.2,z),.07,pier);rod(V(-47,1,z),V(-47,2.2,z),.07,pier)}rod(V(-53,2,-59),V(-53,2,-15),.05,pier);rod(V(-47,2,-59),V(-47,2,-15),.05,pier)}
function city(){const rnd=seedRand(259),stone=material(0xc0b8a9),glass=material(0x587786,.31,.35),black=material(0x243743),trim=material(0xb3b8b9),crosswalk=material(0xe3e5db),paving=material(0x989b99,.83),shopGlass=material(0x34545d,.24,.40),shopTrim=material(0xddd0b8,.57),roof=material(0x687476,.9),darkMetal=material(0x25343c,.5,.3),stoneLight=material(0xc9c4b7,.76),darkGlass=material(0x344b57,.27,.32),signMetal=material(0x8f8070,.45,.45);for(const side of [-1,1])for(let i=0;i<9;i++){const x=side*(25+rnd()*6),z=58-i*17,h=10+rnd()*20,w=7+rnd()*4,d=11+rnd()*3,y=height(x,z),o=box(w,h,d,i%3===0?stone:black,x,y+h/2,z);obstacle(x,z,w,d,h);for(let level=2;level<h-1;level+=2.5){for(let c=0;c<4;c++){const zz=z-d/2+(c+.5)*d/4;box(.045,1.5,d*.18,glass,x-side*(w/2+.035),y+level,zz)}box(.13,.08,d*.9,trim,x-side*(w/2+.08),y+level-.84,z)}box(w+.18,.3,d+.18,trim,x,y+h,z);const face=x-side*(w/2+.12);for(let k=0;k<3;k++){const zz=z+(k-1)*d*.29;box(.075,2.1,d*.25,shopGlass,face,y+1.18,zz);box(.14,.19,d*.27,shopTrim,face-side*.05,y+2.33,zz);box(.14,2.2,.11,darkMetal,face-side*.06,y+1.2,zz+d*.13)}box(w*.45,.65,d*.32,roof,x,y+h+.48,z);box(w*.65,.075,d*.72,trim,x,y+h+.09,z);for(const end of [-1,1]){const zz=z+end*(d/2+.025);for(let yy=3;yy<h-1;yy+=2.5){for(let k=0;k<3;k++)box(w*.21,1.46,.055,glass,x+(k-1)*w*.29,y+yy,zz);box(w*.92,.10,.13,trim,x,y+yy-.86,zz)}for(let k=0;k<4;k++)box(.11,h-.5,.14,i%3===0?stoneLight:darkMetal,x+(k-1.5)*w*.25,y+h/2,zz)}for(let k=0;k<5;k++){const zz=z-d*.46+k*d*.23;box(.17,h-.4,.10,i%3===0?stoneLight:darkMetal,face-side*.05,y+h/2,zz)}if(i%3===0){box(w*.78,.55,d*.84,stoneLight,x,y+h+.34,z);box(w*.69,1.35,d*.69,stone,x,y+h+1.16,z);box(w*.74,.20,d*.74,trim,x,y+h+1.93,z)}else if(i%3===1){box(w*.60,1.7,d*.65,darkGlass,x,y+h+1,z);box(w*.64,.18,d*.70,trim,x,y+h+1.92,z)}else{for(let k=0;k<4;k++)box(w*.42,.09,.35,signMetal,x,y+h+.12,z+(k-1.5)*.52)}box(.35,.40,d*.82,trim,face-side*.14,y+3.10,z);box(.83,.10,d*.86,shopTrim,face-side*.43,y+2.94,z);}
 for(const side of [-1,1])for(let z=-91;z<64;z+=4){const x=side*22.1,y=height(x,z);box(3.3,.09,3.93,paving,x,y+.043,z);box(.19,.13,3.9,shopTrim,x-side*1.67,y+.065,z)}
 for(let z=-90;z<=60;z+=15){for(const x of [-19,19]){const y=height(x,z);rod(V(x,y,z),V(x,y+4.2,z),.075,black);box(.65,.13,.36,trim,x,y+4.23,z)}if(z%30===0)for(let k=-7;k<=7;k++)box(.54,.012,2.2,crosswalk,k*1.9,height(k*1.9,z)+.014,z)}
 // Original clock-tower interpretation, not a surveyed replica.
 const g=new T.Group();stage.add(g);g.position.set(-30,0,-115);box(16,17,12,stone,0,8.5,0,g);box(8,6,8,stone,0,20,0,g);const f=mesh(new T.CircleGeometry(1.9,36),material(0xeee5cc),0,20,4.03,g);rod(V(0,20,4.10),V(0,21.2,4.10),.06,black,g);rod(V(0,20,4.10),V(.93,19.65,4.10),.06,black,g)}

function createGolfDancer(opts){
 const {golfer,clubRig,bodyFallback,armFallback,onStatus}=opts;
 let fighter=null;
 try{
  const roster=sharedRoster;
  const id=$('golfCharacter')?.value||'default';
  const chosen=roster.find(o=>o.id===id)||roster[0];
  if(!chosen)throw Error('Dance roster unavailable');
  fighter=createDanceFighter(golfer,chosen.id,0);
  fighter.root.userData.golfGrip=true;
  const mount=clubModels.gripMount;
  const gripA=V(),gripB=V(),q=new T.Quaternion(),parentQ=new T.Quaternion();
  function update(){
   golfer.updateWorldMatrix(true,false);
   mount.updateWorldMatrix(true,false);
   // The two hands follow actual points on the rubber grip, not the club head.
   gripA.copy(mount.localToWorld(V(0,.085,0)));golfer.worldToLocal(gripA);
   gripB.copy(mount.localToWorld(V(0,-.035,0)));golfer.worldToLocal(gripB);
   mount.getWorldQuaternion(q);golfer.getWorldQuaternion(parentQ);q.premultiply(parentQ.invert());
   fighter.pose({grip:[gripA,gripB],gripRotation:q,lean:clubRig.rotation.z*.32,step:0});
  }
  update();bodyFallback.visible=false;armFallback.visible=false;
  onStatus?.('舞蹈角色 · '+chosen.name+' · 雙手握桿');
  return {update,dispose(){fighter.dispose()}};
 }catch(e){console.warn('Dance golfer fallback',e);fighter?.dispose();return createGolferRig(opts)}
}
const golfCharacter=$('golfCharacter');
if(golfCharacter){
 const roster=sharedRoster;
 for(const item of roster){const o=document.createElement('option');o.value=item.id;o.textContent=item.name;golfCharacter.append(o)}
 let saved='default';try{saved=getSelected()}catch{}
 golfCharacter.value=roster.some(o=>o.id===saved)?saved:'default';
 golfCharacter.onchange=()=>{try{setSelected(golfCharacter.value)}catch{}};
}

function makeGolfer(){golfer=new T.Group();stage.add(golfer);const bodyFallback=new T.Group();golfer.add(bodyFallback);$('modelSource').textContent='細節建模 · 角色載入中';const skin=material(0xd8b192),shirt=material(0xe1e7d5),pants=material(0x42515a),shoe=material(0x283139),metal=material(0xb8c3c5,.29,.65);mesh(new T.SphereGeometry(.16,18,14),skin,0,1.64,0,bodyFallback);mesh(new T.SphereGeometry(.18,18,12),shirt,0,1.72,0,bodyFallback).scale.set(1,.5,1);box(.42,.58,.25,shirt,0,1.19,0,bodyFallback);for(const s of [-1,1]){rod(V(s*.12,.91,0),V(s*.20,.13,.10),.085,pants,bodyFallback);box(.18,.12,.31,shoe,s*.2,.07,.17,bodyFallback)}
 clubRig=new T.Group();clubRig.position.set(.02,1.37,.12);golfer.add(clubRig);const armFallback=new T.Group();clubRig.add(armFallback);rod(V(-.19,0,0),V(.06,-.46,.24),.068,skin,armFallback);rod(V(.19,0,0),V(.06,-.46,.24),.068,skin,armFallback);clubModels=createClubModels(clubRig,msg=>{$('clubAssetStatus').textContent=msg});$('clubAssetStatus').textContent='8 組原創球桿';golferDetail=createGolfDancer({golfer,clubRig,bodyFallback,armFallback,onStatus:msg=>{$('modelSource').textContent=msg}});return golfer}
function makeFlag(){flag=new T.Group();stage.add(flag);if(course.training)return;const pole=material(0xe8e8de),red=material(0xd0644c);rod(V(),V(0,2.3,0),.024,pole,flag);const g=new T.PlaneGeometry(.90,.48,8,4);const f=mesh(g,new T.MeshStandardMaterial({color:0xd0644c,side:T.DoubleSide,roughness:.76}),.45,2.01,0,flag);flag.userData.cloth=f;
 // The terrain shader removes the turf at the live pin. This open drum
 // extends below it, including the cut soil and a recessed cup liner.
 rod(V(0,-CUP_DEPTH,0),V(),.024,pole,flag);
 for(const [a,b,color] of [[.008,-.065,0x53412a],[-.065,-.11,0xd5d6bb],[-.11,-CUP_DEPTH,0x344448]]){
   const wall=mesh(new T.CylinderGeometry(CUP_RADIUS,CUP_RADIUS,a-b,64,1,true),
     new T.MeshStandardMaterial({color,side:T.BackSide}),0,(a+b)*.5,0,flag);
   wall.castShadow=false;
 }
 const floor=mesh(new T.CircleGeometry(CUP_RADIUS,64),new T.MeshBasicMaterial({color:0x101b22}),0,-CUP_DEPTH,0,flag);
 floor.rotation.x=-Math.PI/2;floor.castShadow=false;
}
function makeBall(){const tex=document.createElement('canvas');tex.width=tex.height=128;const ctx=tex.getContext('2d');ctx.fillStyle='#c3c3c3';ctx.fillRect(0,0,128,128);for(let y=0;y<128;y+=9)for(let x=0;x<128;x+=9){ctx.fillStyle='#898989';ctx.beginPath();ctx.arc(x+(y%18?4:0),y,2.6,0,7);ctx.fill()}const t=new T.CanvasTexture(tex);ball=mesh(new T.SphereGeometry(radius,32,24),new T.MeshStandardMaterial({color:0xf6f5e9,roughness:.34,bumpMap:t,bumpScale:.004}),0,0,0);const marker=mesh(new T.SphereGeometry(.022,8,6),material(0x29526b),0,0,radius,ball);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(161*3),3).setUsage(T.DynamicDrawUsage));g.setDrawRange(0,0);aimLine=new T.Line(g,new T.LineDashedMaterial({color:course.training?(['arc','palace'].includes(course.id)?0xfff6be:0x083937):0xb7e6ff,dashSize:1.1,gapSize:.35,transparent:true,opacity:.94}));scene.add(aimLine);aimLine.frustumCulled=false;ghost=mesh(new T.RingGeometry(.6,.75,40),new T.MeshBasicMaterial({color:0xffefbb,transparent:true,opacity:.7,side:T.DoubleSide}),0,0,0);ghost.rotation.x=-Math.PI/2;ghost.castShadow=false;ghost.visible=false}
function makePrecip(){const n=mobile?160:340,arr=new Float32Array(n*3),rnd=seedRand(908);for(let i=0;i<n;i++){arr[i*3]=(rnd()-.5)*74;arr[i*3+1]=rnd()*35;arr[i*3+2]=60-rnd()*160}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arr,3));precip=new T.Points(g,new T.PointsMaterial({color:0xcce5e8,size:.12,transparent:true,opacity:.54,depthWrite:false}));scene.add(precip);precip.visible=false}
let worldDetail=null,villaResort=null;
function dispose(){puttingScene?.dispose();puttingScene=null;swallows?.dispose();swallows=null;wildlife?.dispose();wildlife=null;$('pasture').hidden=true;$('pastureDialog').close();migratoryBirds?.dispose();migratoryBirds=null;groundMeter?.dispose();groundMeter=null;groundMeterUnavailable=false;stopHighlights(false);highlightClips=[];closeSurvey();detroit?.dispose();detroit=null;tokyoScene?.dispose();tokyoScene=null;villaResort=null;worldDetail?.dispose();worldDetail=null;golferDetail?.dispose();golferDetail=null;coastRockPlacements=[];shotFX?.dispose();shotFX=null;realism?.dispose();realism=null;impacts?.dispose();impacts=null;treeField=null;clubModels?.dispose();clubModels=null;urbanEnvironment?.dispose();urbanEnvironment=null;natureEnvironment?.dispose();natureEnvironment=null;natureFallback=null;natureTrees=[];oceanEnvironment?.dispose();oceanEnvironment=null;terrainEnvironment?.cancel();terrainEnvironment=null;terrainFallback=[];if(!scene)return;const geos=new Set(),mats=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m)});for(const g of geos)g.dispose();for(const m of mats){for(const v of Object.values(m))if(v?.isTexture)textures.add(v);for(const t of m.userData.adMaps||[])textures.add(t);if(m.userData.glazingDepth)textures.add(m.userData.glazingDepth);m.dispose()}for(const t of textures)t.dispose();scene=null}
/* Static parts use batched GPU draws. Keep each group's original world matrix
   and dimensions so the visual geometry continues to match collision bounds. */
function batchStatic(root){root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),buckets=new Map();
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.children.length)return;const g=o.geometry,p=g.parameters;if(!p)return;let type,scale;if(g.type==='BoxGeometry'){type='box';scale=V(p.width,p.height,p.depth)}else if(g.type==='CylinderGeometry'&&Math.abs(p.radiusTop-p.radiusBottom)<1e-6){type='cylinder:'+p.radialSegments;scale=V(p.radiusTop,p.height,p.radiusTop)}else if(g.type==='SphereGeometry'){type='sphere:'+p.widthSegments+':'+p.heightSegments;scale=V(p.radius,p.radius,p.radius)}else if(g.type==='ConeGeometry'){type='cone:'+p.radialSegments;scale=V(p.radius,p.height,p.radius)}else return;
 const key=[type,o.material.uuid,o.castShadow,o.receiveShadow].join('/');if(!buckets.has(key))buckets.set(key,{type,material:o.material,cast:o.castShadow,receive:o.receiveShadow,items:[]});const mx=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld).multiply(new T.Matrix4().makeScale(scale.x,scale.y,scale.z));buckets.get(key).items.push({o,mx})});
 let count=0;for(const b of buckets.values()){if(b.items.length<4)continue;const parts=b.type.split(':'),g=parts[0]==='box'?new T.BoxGeometry(1,1,1):parts[0]==='cylinder'?new T.CylinderGeometry(1,1,1,+parts[1]):parts[0]==='sphere'?new T.SphereGeometry(1,+parts[1],+parts[2]):new T.ConeGeometry(1,1,+parts[1]);const inst=new T.InstancedMesh(g,b.material,b.items.length);inst.castShadow=b.cast;inst.receiveShadow=b.receive;inst.name='Batched scenery / '+b.type;for(let i=0;i<b.items.length;i++){const q=b.items[i];inst.setMatrixAt(i,q.mx);q.o.removeFromParent();q.o.geometry.dispose()}inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();root.add(inst);count+=b.items.length-1}return count}

let maldivesBillboard=null;
function makeMaldivesBillboard(){
 if(!['maldives','central','alps','heping'].includes(course.id))return;
 const mountainAd=course.id==='central',alpineAd=course.id==='alps';
 const h=course.holes[0],dx=h.cup[0]-h.tee[0],dz=h.cup[1]-h.tee[1],len=Math.hypot(dx,dz),fx=dx/len,fz=dz/len;
 let x,z;
 for(const [ahead,left] of [[24,7],[28,8],[32,9],[20,7],[18,6]]){
  x=h.tee[0]+fx*ahead+fz*left;z=h.tee[1]+fz*ahead-fx*left;
  if(['rough','deepRough','jungle','fairway'].includes(surface(x,z)))break;
 }
 if(mountainAd){x=h.tee[0]+fx*310+fz*65;z=h.tee[1]+fz*310-fx*65;}
 if(alpineAd){x=h.tee[0]+fx*1350+fz*105;z=h.tee[1]+fz*1350-fx*105;}
 if(course.id==='heping'){
   for(const d of [72,84,96,118]){
     [x,z]=h.at(d,24);
     if(['rough','deepRough','jungle'].includes(playSurface(x,z)))break;
   }
 }
 const g=new T.Group();g.name='Opening LED billboard';stage.add(g);g.position.set(x,height(x,z),z);if(alpineAd){const base=Math.max(height(x,z),height(x-55,z),height(x+55,z),height(x,z-20),height(x,z+20));g.position.y=base+2;}if(mountainAd)g.scale.setScalar(7);if(alpineAd)g.scale.setScalar(18);if(course.id==='heping')g.scale.setScalar(1.22);g.rotation.y=Math.atan2(h.tee[0]-x,h.tee[1]-z);
 const metal=new T.MeshStandardMaterial({color:0x20282b,roughness:.55,metalness:.65});
 function part(w,h,d,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),metal);m.position.set(x,y,z);g.add(m);return m}
 const w=7.8,hh=w*447/588;
 if(course.regional){
   const scale=g.scale.x;
   for(const [dx,dy,width,depth,ht] of [[0,2.2,w+.25,.4,hh+.17],[-2.25,0,.27,.32,2.4],[2.25,0,.27,.32,2.4]]){
     const a=g.rotation.y,base=g.position.y+dy*scale;
     obstacles.push({oriented:true,x:x+dx*scale*Math.cos(a),z:z-dx*scale*Math.sin(a),a,
       base,top:base+ht*scale,halfW:width*scale/2,halfD:depth*scale/2});
   }
 }
 for(const s of [-1,1]){part(.25,2.4,.32,s*2.25,1.2,0);part(.8,.18,.8,s*2.25,.09,0)}
 part(w+.25,hh+.25,.28,0,2.2+hh/2,0);
 const urls=['./assets/bowling-ad-patrick.png','./assets/bowling-ad-contact.png'];
 const canvas=document.createElement('canvas');canvas.width=588;canvas.height=447;const ctx=canvas.getContext('2d');ctx.fillStyle='#101418';ctx.fillRect(0,0,588,447);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 76px sans-serif';ctx.fillText('廣告置入',294,210);ctx.font='bold 36px sans-serif';ctx.fillText('IG: dennylin_0510',294,280);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.anisotropy=4;texture.magFilter=T.LinearFilter;
 const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.FrontSide,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});const screen=new T.Mesh(new T.PlaneGeometry(w,hh),mat);screen.position.set(0,2.2+hh/2,.32);g.add(screen);
 const images=urls.map(url=>{const im=new Image();im.src=new URL(url,import.meta.url).href;return im});let cycleStart=null;
 const maps=images.map(im=>{const tex=new T.Texture(im);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;tex.magFilter=T.LinearFilter;return tex});
 const u={oldAd:{value:texture},newAd:{value:texture},adWipe:{value:1}};mat.userData.adMaps=maps;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform sampler2D oldAd,newAd; uniform float adWipe;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor *= mix(texture2D(oldAd,vMapUv),texture2D(newAd,vMapUv),step(1.0-vMapUv.y,adWipe));');};
 maldivesBillboard={update(t){g.visible=hole===0;if(!g.visible)return;if(cycleStart===null){if(!images.every(im=>im.complete&&im.naturalWidth))return;maps.forEach(tex=>{tex.needsUpdate=true;renderer.initTexture(tex)});cycleStart=t}const elapsed=Math.max(0,t-cycleStart),phase=Math.floor(elapsed/3000),i=phase%2;u.oldAd.value=maps[phase===0?i:1-i];u.newAd.value=maps[i];u.adWipe.value=phase===0?1:Math.min(1,elapsed%3000/450)}};

}


function makeMaldivesSecondAd(){
 if(course.id!=='maldives')return;
 const h=course.holes[1],dx=h.cup[0]-h.tee[0],dz=h.cup[1]-h.tee[1],l=Math.hypot(dx,dz),fx=dx/l,fz=dz/l;
 const g=new T.Group();g.name='ORCHID · hole 02 angled perimeter ad';stage.add(g);
 const x=h.tee[0]+fx*19-fz*9,z=h.tee[1]+fz*19+fx*9;
 g.position.set(x,height(x,z)+.04,z);g.rotation.y=Math.atan2(h.tee[0]-x,h.tee[1]-z);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle='#132e35';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#f2f4e9';ctx.textAlign='center';ctx.font='800 108px system-ui';ctx.fillText('ORCHID',512,145);ctx.font='500 30px system-ui';ctx.fillText('SPORTS DIVISION',512,201);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false});
 const panel=new T.Mesh(new T.PlaneGeometry(5.2,1.35),mat);panel.rotation.x=-Math.PI/4;panel.position.set(0,.55,0);g.add(panel);
 const metal=new T.MeshStandardMaterial({color:0x24343a,roughness:.6});
 for(const s of [-1,1]){const foot=new T.Mesh(new T.BoxGeometry(.12,.65,.95),metal);foot.position.set(s*2.45,.325,0);g.add(foot)}
 g.visible=false;g.userData.update=()=>{g.visible=hole===1};
}

async function setupScene(){maldivesBillboard=null;dispose();treeField=createTreeField();greenGrid=null;mapBase=null;mapHole=-1;scene=new T.Scene();stage=new T.Group();scene.add(stage);camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,course.regional?.46:course.world?.25:.08,course.regional?35000:course.world?12000:750);sun=new T.DirectionalLight(0xffeed8,2.7);sun.position.set(-35,65,24);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1536:3072,mobile?1536:3072);Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:190});sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;sun.target.position.set(0,0,-12);scene.add(sun,sun.target);hemi=new T.HemisphereLight(0xe7f2ff,0x657c58,2.0);scene.add(hemi);scene.fog=new T.FogExp2(course.sky,.004);scene.background=new T.Color(course.sky);obstacles=[];mapLoader?.row('scene','地形生成','active');await loadPhase(52,'生成地形',course.training?'建立推桿坡面與目標區':'建立地表、球道、果嶺及沙坑');
if(course.training){terrain=waterMesh=null;worldGrid=null}
else makeGround();await loadPhase(66,'建立 3D 場景',course.mountain?'塑造山脊、林帶與水系':course.id==='maldives'?'生成水上 Villa、棧道與島嶼地物':'生成建築、道路與地形地物');if(!previewEnabled&&!course.training){
  const hasSwallows=['colosseum','etoile','mutianyu','forbidden','pyramid','newyork','detroit','heping','central','taroko','penghu','hongkong','kyoto','nanjing','shanghai'].includes(course.id);
  if(hasSwallows)swallows=createSwallows(stage,{mobile,reduce,height,onCall:info=>golfAudio.birdCall(info)});
  wildlife=createGolfWildlife(stage,{course,ground:groundWorld,surface,solid:height,obstacles,mobile,reduce});
}
if(course.training){
  puttingScene=createPuttingScene(scene,stage,course);
  $('realismSource').textContent='原創推桿場材質';
}else if(course.mountain){
  terrainFallback=[];natureFallback=null;natureTrees=[];
  worldDetail=buildMountainScenery(course,stage,worldSurface,mobile,seedRand(4187),treeField);
}else if(course.regional){
  const [kit,events]=await Promise.all([loadFieldKit(course),
    course.id==='detroit'?import('./engine/detroit-effects.js?v=205'):null]);
  if(kit)terrain.userData.fieldKit=kit;
  tokyoScene=createTokyo(stage,course,worldSurface,terrain,mobile,treeField);
  if(events)detroit=events.createDetroit(stage,course,worldSurface,tokyoScene.facade,mobile,reduce,
    distance=>golfAudio.blast(distance));
  terrainFallback=[];natureFallback=null;natureTrees=[];
}else if(course.world){const q=buildWorldScenery({c:course,stage,data:worldData?.geo,ground:groundWorld,surface,mobile,obstacles,trees:treeField});const current=course;
 current.worldScenery=q;
 worldDetail={update:q.detail.update,dispose(){q.detail.dispose();q.design?.dispose();current.worldScenery=null}};
 villaResort=q.resort;
 if(villaResort){
   const {surfaces,collide}=villaResort;
   villaResort.physics={ground:groundWorld,collide,followTerrain:true,support(x,z,ceiling){
     return Math.max(groundWorld(x,z),surfaces.at(x,z,ceiling)?.y??-Infinity);
   }};
 }
 terrainFallback=[];natureFallback=null;natureTrees=[]}else{if(['central','alps'].includes(course.id)){const n=stage.children.length;makeMountains();terrainFallback=stage.children.slice(n)}if(['maldives','heping'].includes(course.id))coastal();if(course.id==='ginza')city();else{const n=stage.children.length;trees();const originals=stage.children.slice(n);natureFallback=new T.Group();natureFallback.name='Original vegetation fallback';stage.add(natureFallback);for(const o of originals)natureFallback.add(o);batchStatic(natureFallback);natureFallback.removeFromParent()}batchStatic(stage);if(natureFallback)stage.add(natureFallback)}await loadPhase(80,'建立遊戲物件','球員、球桿、球洞及碰撞環境');makeMaldivesBillboard();makeMaldivesSecondAd();makeFlag();makeBall();makeGolfer();makePrecip();shotFX=makeShotFX(scene,mobile,reduce);impacts=createImpacts(scene,mobile,reduce);geoLayer=new T.Group();geoLayer.name='OSM real geometry backdrop';stage.add(geoLayer);if(!renderer){renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.75:2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;$('world').append(renderer.domElement);bindGestures()}await loadPhase(87,'初始化環境','光影、水面及即時反射');if(course.water){try{oceanEnvironment=createOcean({windAxis:visualWindAxis,scene,stage,renderer,course,mobile,surface,aurora:terrain?.userData.fieldKit?.aurora});if(oceanEnvironment){stage.traverse(o=>{if(o!==waterMesh&&o.isMesh&&o.material===waterMesh?.material)o.visible=false});if(waterMesh)waterMesh.visible=false}}catch(e){console.warn('Ocean engine fallback',e)}}await loadPhase(91,'初始化材質','草地、地形紋理與光照');if(!course.training)try{migratoryBirds=createMigratoryBirds(stage,{id:course.id,mobile,reduce,height,obstacles:()=>obstacles,onCall:info=>golfAudio.birdCall(info)})}catch(e){console.warn('Bird environment unavailable',e)}if(!course.training)try{realism=createRealism({windAxis:visualWindAxis,scene,renderer,course,terrain,surface,sun,hemi,mobile,reduce,onQuality:(mode,scale)=>{$('qualityStatus').textContent=mode.toUpperCase()+' · '+scale.toFixed(2)+'×'},onAssets:n=>{const kit=terrain?.userData.fieldKit;const label='PBR '+n+'/5'+(kit?' · CC0 模型 '+Object.keys(kit.models).length+' 組':'');if($('realismSource').textContent!==label)$('realismSource').textContent=label}});if(course.mountain||course.regional)dressMountainMaterial(terrain.material,course);
realism.setQuality(qualityMode)}catch(e){console.warn('Realism fallback',e)}
if(course.training)applyPuttingQuality();
resize();mapLoader?.row('scene','完成','done')}
function applyPuttingQuality(){
  if(!renderer||!course?.training)return;
  const scale=Math.min(devicePixelRatio||1,qualityMode==='eco'?1:qualityMode==='high'?2:mobile?1.45:1.75);
  renderer.setPixelRatio(scale);
  $('qualityStatus').textContent=qualityMode.toUpperCase()+' · '+scale.toFixed(2)+'×';
}
// Align the moving shadow frustum with its texel grid so the background
// does not shimmer as the ball crosses the course in small increments.
const shadowDirection=V(),shadowRight=V(),shadowUp=V();
function stabilizeShadows(anchor){
  shadowDirection.subVectors(sun.position,sun.target.position);
  shadowRight.set(shadowDirection.z,0,-shadowDirection.x).normalize();
  shadowUp.crossVectors(shadowDirection,shadowRight).normalize();
  const shadow=sun.shadow.camera;
  const dx=(shadow.right-shadow.left)/sun.shadow.mapSize.x,dz=(shadow.top-shadow.bottom)/sun.shadow.mapSize.y;
  const x=anchor.dot(shadowRight),z=anchor.dot(shadowUp);
  sun.target.position.copy(anchor)
    .addScaledVector(shadowRight,Math.round(x/dx)*dx-x)
    .addScaledVector(shadowUp,Math.round(z/dz)*dz-z);
  sun.position.copy(sun.target.position).add(shadowDirection);
  sun.target.updateMatrixWorld();
}
function resize(){if(!renderer||!camera)return;const w=$('world').clientWidth,h=$('world').clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe($('world'));
let auroraLevel=0;
const auroraSelect=$('auroraSelect');
try{
  const saved=localStorage.getItem('orGolfAurora');
  if(['auto','always','off'].includes(saved))auroraSelect.value=saved;
}catch{}
function skyLabel(){
  if(!auroraLevel)return weather.label;
  if(weather===WEATHER.sun)return '極光夜';
  return '極光／'+(weather===WEATHER.mist?'霧':weather.label);
}
function applySky(){
  const key=course.weather[weatherIndex];
  $('auroraRow').hidden=course.id!=='iceland';
  auroraLevel=auroraStrength(course.id,key,auroraSelect.value);
  realism?.weather(key,weather,auroraLevel);
}
auroraSelect.onchange=()=>{
  if(course?.id!=='iceland')return;
  try{localStorage.setItem('orGolfAurora',auroraSelect.value)}catch{}
  applySky();
  updateHUD();
};
function chooseWeather(i){weatherIndex=(i+course.weather.length)%course.weather.length;weather=WEATHER[course.weather[weatherIndex]];const r=seedRand((hole+1)*813+weatherIndex*109+course.id.length*37);windBase=mix(course.wind[0],course.wind[1],r());if(course.weather[weatherIndex]==='wind')windBase=course.wind[1];windAngle=r()*Math.PI*2;visualWindAxis.set(Math.sin(windAngle),-Math.cos(windAngle));scene.background.setHex(weather.color);scene.fog.color.setHex(weather.color);scene.fog.density=1.12/(weather.fog*(course.world?4.5:1));sun.intensity=weather.light;sun.color.setHex(course.weather[weatherIndex]==='sunset'?0xffbf83:0xffeed8);hemi.intensity=course.weather[weatherIndex]==='night'?1.25:1.95;if(terrain)terrain.material.roughness=.94-weather.wet*.29;precip.visible=['rain','snow'].includes(course.weather[weatherIndex]);precip.material.size=course.weather[weatherIndex]==='snow'?.16:.075;applySky();
if(course.training){
  hemi.intensity=1.38;
  sun.color.setHex(course.id==='louvre'?0xfff3e7:course.id==='rome'?0xffdaac:0xffe5c0);
}
if(course.regional)scene.fog.density=course.desert?(weather===WEATHER.night?.00095:.00054):course.rampart?(weather===WEATHER.mist?.0018:.00052):course.id==='iceland'?(weather===WEATHER.mist?.0015:.00036):course.id==='taroko'?.00034:course.id==='penghu'?.00042:course.id==='hongkong'?.00052:course.weather[weatherIndex]==='rain'?.0021:course.id==='taipei'?.00072:course.usCity?.00061:.0011;
if(course.voyage){
  const haze={capetown:.000115,chongqing:.00046,london:.00054,lasvegas:.00034,macau:.00043,miami:.00027};
  scene.fog.density=weather===WEATHER.mist?.00142:weather===WEATHER.rain?.00163:(haze[course.id]??.00047);
}
if(course.desert&&hole>=5&&hole<=8){
  scene.fog.density=.0046;
  scene.fog.color.setHex(weather===WEATHER.night?0xb1683e:0xf7ac64);
  hemi.groundColor.setHex(0x88452e);hemi.color.setHex(0xffc78c);
  sun.color.setHex(0xffb867);
}
if(course.mountain){
  scene.fog.density=({mist:.00064,rain:.00052,snow:.00042})[course.weather[weatherIndex]]||.00031;
  scene.fog.color.setHex(course.weather[weatherIndex]==='sunset'?0xffc7ad:0x96bcdf);
}
if(!shot&&ball){
  const p=ball.position,depth=grassDepth(playSurface(p.x,p.z),0,weather.wet);
  if(depth)p.y=height(p.x,p.z)+radius-depth;
}
previewKey='';updateHUD()}
function prevailingWind(t=clock){const gust=Math.sin(t*.91+hole)*.55+Math.sin(t*.27+1.3)*.45,mag=Math.max(.1,windBase+gust*(course.weather[weatherIndex]==='wind'?2.2:1.1)),a=windAngle+Math.sin(t*.4)*.085;return{x:Math.sin(a)*mag,z:-Math.cos(a)*mag,mag,a,gust}}
function windAt(t=clock){
  if(course.training)return {x:0,z:0,mag:0,a:0,gust:0};
  const {x,y,z}=ball.position;
  return terrainWind(prevailingWind(t),height,playSurface,x,y,z);
}
function environment(origin=previous||ball.position,t=clock){
  const h=course.holes[hole],key=course.weather[weatherIndex];
  const altitude=course.regional?origin.y+(course.datum||0):course.alt+origin.y-height(...h.tee)-radius;
  // Re-sample the air every four physics ticks, independent of display FPS.
  let bucket=-1,air;
  const resort=villaResort,city=course.regional?worldSurface:resort?.physics;
  return {height,support:city?.support,surface:playSurface,out,obstacles,trees:treeField,city,wet:weather.wet,
    wind:prevailingWind(t),precipitation:key==='rain'?.072:key==='snow'?.042:0,
    sampleWind(x,y,z,age){
      const tick=Math.floor(age*30);
      if(tick!==bucket){
        air=terrainWind(prevailingWind(t+age),height,playSurface,x,y,z);
        bucket=tick;
      }
      return air;
    },
    density:Math.exp(-altitude/8500)*293/(273+course.temp),
    waterLevel:course.waterLevel??-.49,origin,cup:{x:h.cup[0],z:h.cup[1]}};
}
function onImpact(s,kind,speed){
  if(kind==='wall'||kind==='wood')s.cameraContact=true;
  const w=terrainWind(prevailingWind(),height,playSurface,s.x,s.y,s.z);
  impacts?.burst(s,kind,speed,w,weather.wet,course.weather[weatherIndex]);
  golfAudio.impact(kind,speed);
}
function showLie(kind){
  const hint=$('groundHint'),depth=grassDepth(kind,0,weather.wet);
  if(course.training){hint.hidden=true;return}
  hint.hidden=!!(previewEnabled||shot||swing||between||finished||(!depth&&kind!=='sand'));
  if(hint.hidden)return;
  const name=({rough:'長草',deepRough:'深草',jungle:'密林',sand:'沙坑'})[kind];
  const limit=Math.round(powerLimit(kind,$('club').value)*100);
  const buried=depth?' · 下陷 '+Math.round(depth/(radius*2)*100)+'%':'';
  hint.textContent=name+buried+' · 力量上限 '+limit+'%';
}
function shotNotice(text,secs=2){$('notice').textContent=text;noticeUntil=clock+secs}
function trainingSlope(lane){
  const rise=lane.goal.y-(ball.position.y-radius);
  if(Math.abs(rise)<.005)return '與定點同高';
  return (rise>0?'上坡 ':'下坡 ')+Math.abs(rise).toFixed(2)+' m';
}
function updatePuttingHUD(){
  const h=trainingHole(),hud=$('trainingHUD');
  hud.hidden=!h;
  if(!h)return;
  $('trainingStage').textContent=h.name;
  const progress=(hole+1)+'／'+course.holes.length+' 關 · 剩 '+Math.max(0,h.par-strokes)+' 桿';
  if($('trainingProgress').textContent!==progress)$('trainingProgress').textContent=progress;
  $('trainingRadius').textContent='停球圈半徑 '+h.lane.stage.radius.toFixed(2)+' m';
}
function updateHUD(){if(!course||!ball||!weather)return;const h=course.holes[hole],w=windAt(),s=playSurface(ball.position.x,ball.position.z,ball.position.y+radius);showLie(s);updatePuttingHUD();$('hole').textContent=(hole+1)+' / '+course.holes.length+(course.training?' · 限 '+h.par+' 桿':' · P'+h.par);$('hole').title=h.name||'';const playedPar=singleHole!==null?0:course.holes.slice(0,hole).reduce((s,h)=>s+h.par,0),playedStrokes=scores.slice(0,hole).reduce((a,b)=>a+b,0);$('broadcastScore').textContent=scoreRelative(playedStrokes,playedPar);$('toPlay').textContent=String(tour?tourHoles-tourTotals(tour).holes-hole:singleHole!==null?1:course.holes.length-hole);$('strokes').textContent=strokes;$('total').textContent=total;$('distance').textContent=Math.hypot(ball.position.x-h.cup[0],ball.position.z-h.cup[1]).toFixed(1)+' m';$('wind').textContent=course.training?'距定點 '+$('distance').textContent:w.mag.toFixed(1)+' m/s';$('gust').textContent='陣風 '+Math.max(0,w.mag-windBase).toFixed(1)+' m/s';$('condition').textContent=course.training?trainingSlope(h.lane):skyLabel()+' · '+course.temp+'°C · '+(course.regional?Math.round(ball.position.y+(course.datum||0)):course.alt)+'m';$('windArrow').style.transform='rotate('+((w.a-heading)*180/Math.PI)+'deg)';$('lie').textContent=({tee:'開球台',fairway:'球道',green:'果嶺',rough:'長草',deepRough:'深草',jungle:'密林',sand:'沙坑',rock:'岩地',street:'鋪面',deck:course.regional?'橋面':'木棧道',roof:course.regional?'建築平台':'Villa 屋頂',water:'水域'}[s]||s)+' · '+CLUBS[$('club').value].name;$('angle').textContent=Math.round(((heading*180/Math.PI)%360+540)%360-180)+'°';$('shotShape').textContent=course.training?'方向':Math.abs(curveInput)>.12?(curveInput>0?'FADE':'DRAW'):'STRAIGHT';$('powerLimit').style.width=(1-powerLimit(s,$('club').value))*100+'%';$('speed').textContent=shot&&shot.status==='live'?Math.round(Math.hypot(shot.vx,shot.vy,shot.vz)*3.6)+' km/h':'0 km/h';syncClubPicker()}
function autoClub(){
 if(course.training){$('club').value='putter';$('club').disabled=true;previewKey='';return}
 const h=course.holes[hole],d=Math.hypot(ball.position.x-h.cup[0],ball.position.z-h.cup[1]),s=playSurface(ball.position.x,ball.position.z,ball.position.y+radius);$('club').disabled=false;$('club').value=s==='green'&&d<25?'putter':s==='sand'||s==='jungle'||s==='deepRough'||d<40?'wedge':d<80?'iron9':d<120?'iron':d<155?'iron5':d<190?'iron3':d<225?'wood':'driver';previewKey=''}
function faceCup(){
  if(!ball)return;
  const h=course.holes[hole],p=ball.position;
  if(course.training){heading=puttingHeading(h.lane,p.x,p.z);previewKey='';return}
  const lane=course.regional&&worldSurface.laneAt(p.x,p.z,hole);
  let target=h.cup;
  if(lane&&Math.hypot(h.cup[0]-p.x,h.cup[1]-p.z)>115){
    const progress=lane.u*h.length;
    target=h.at(progress+Math.max(96,Math.min(208,h.length-progress)));
  }
  heading=Math.atan2(target[0]-p.x,p.z-target[1]);previewKey='';
}
function resetAddressView(){
  shotCamera.reset(heading);
  if(course.training){
    puttingCamera.reset();
    updatePuttingView(heading,0);
    return;
  }
  const pose=cameraPose(camera.aspect),s=Math.sin(heading),c=Math.cos(heading);
  if(course.desert){camera.fov=pose.fov;camera.updateProjectionMatrix()}
  camera.position.copy(ball.position).add(V(-s*pose.behind+c*pose.side,pose.elevation,c*pose.behind+s*pose.side));
  smoothLook.copy(ball.position).add(V(s*pose.lookAhead,pose.lookHeight,-c*pose.lookAhead));
  camera.lookAt(smoothLook);
}
function resetHole(){
  trainingRetry=false;puttingScene?.select(hole);migratoryBirds?.reset(hole);clearRelief();$('surveyStart').hidden=!course.world&&!course.training;closeClubPicker();resetMapGesture();holeWindow=null;mapContour=false;$('mapMode').textContent='球道圖';$('mapMode').setAttribute('aria-pressed','false');resetMeter();impacts?.reset();shotFX?.reset();lastShot=null;$('trainingFeedback').textContent='';$('shotReport').hidden=true;$('holeCard').hidden=true;practice=false;overview=false;showGrid=false;mapHole=-1;previewSamples=[];curveInput=0;lastSwingPower=0;$('practice').setAttribute('aria-pressed','false');$('practice').textContent='試揮 OFF';$('viewToggle').setAttribute('aria-pressed','false');$('gridToggle').setAttribute('aria-pressed','false');if(greenGrid){greenGrid.removeFromParent();greenGrid.geometry.dispose();greenGrid.material.dispose();greenGrid=null} $('swingFeedback').textContent='READY';const h=course.holes[hole];terrain?.userData.setPin?.(h);strokes=0;shot=null;previous=null;swing=null;charging=0;between=0;ball.position.set(h.tee[0],height(...h.tee)+radius,h.tee[1]);ball.rotation.set(0,0,0);flag.position.set(h.cup[0],height(...h.cup),h.cup[1]);autoClub();faceCup();chooseWeather(course.startWeather?.[hole]??hole%course.weather.length);resetAddressView();setPower(0);
if(course.training)shotNotice(h.hint,4);
else shotNotice((course.regional&&hole&&Math.hypot(h.tee[0]-course.holes[hole-1].cup[0],h.tee[1]-course.holes[hole-1].cup[1])>1?'轉場 · ':'')+'第 '+(hole+1)+' 洞 · '+(h.name||('PAR '+h.par))+' · 左右滑動瞄準',3)}
$('musicDisc').onclick=()=>{
  if(!canSwing()||gestureState||keyHold!==null)return;
  cancelGesture();closeClubPicker();
  discOpen=true;
  golfAudio.open(()=>{discOpen=false});
};
$('world').addEventListener('pointerdown',()=>{
  if(!previewEnabled&&!paused&&course)golfAudio.unlock();
},{capture:true});
function setPower(p){rawCharge=clamp(p,0,1.25);charging=clamp(rawCharge,0,1);const limit=course&&ball?powerLimit(playSurface(ball.position.x,ball.position.z,ball.position.y+radius),$('club').value):1;$('powerLimit').style.width=(1-limit)*100+'%';$('powerFill').style.width=charging*100+'%';$('powerText').textContent=Math.round(rawCharge*100)+'% / '+Math.round(limit*100)+'%';$('powerTrack').classList.toggle('over',rawCharge>limit+.015);document.body.classList.toggle('charging',charging>0);lastMeterLimit=limit;paintArc(meterMode==='return'?meterCursor:rawCharge,limit)}
let relief=null;
function clearRelief(){
  relief=null;
  if($('relief').open)$('relief').close();
}
function offerRelief(s){
  const water=s.status==='water';
  if(water)oceanEnvironment?.splash(s.x,s.z,course.id==='taroko'?Math.max(0,groundWorld(s.x,s.z)):undefined);
  golfAudio.impact(s.status,14);
  const option=findRelief(s.env,s.crossing,water);
  relief={option,origin:previous.clone()};
  ball.position.copy(previous);
  $('reliefTitle').textContent=water?'水障礙':'界外球 · OB';
  $('reliefDetail').textContent=option?'補球點距旗桿 '+option.distance+' 公尺，未比越界位置更靠近球洞。':'越界處附近沒有安全的補球點，請從上一球位重打。';
  $('reliefDrop').hidden=!option;
  if(option)$('reliefDrop').textContent='安全區補球　+'+option.penalty+' 桿';
  $('relief').showModal();
}
function chooseRelief(drop){
  if(!relief||drop&&!relief.option)return;
  const target=drop?relief.option:relief.origin,penalty=drop?target.penalty:1;
  clearRelief();strokes+=penalty;total+=penalty;
  ball.position.copy(target);previous=null;
  if(drop)ball.position.y-=grassDepth(playSurface(target.x,target.z),0,weather.wet);
  shotFX?.reset();autoClub();faceCup();resetAddressView();updateHUD();mapBase=null;
  $('shotReport').textContent+=' · +'+penalty+' 罰桿 · 本洞 '+strokes+' 桿';
  shotNotice((drop?'已補球':'回上一球位')+' · 罰 '+penalty+' 桿',3);
}
$('relief').oncancel=e=>e.preventDefault();
$('reliefReplay').onclick=()=>chooseRelief(false);
$('reliefDrop').onclick=()=>chooseRelief(true);
function syncPasture(){
  if(!wildlife)return;
  const state=wildlife.state();
  $('pastureCount').textContent=state.animal+' '+state.count+'／6';
  $('pastureFed').textContent=state.fed?'上次餵食 '+new Date(state.fed).toLocaleString('zh-Hant'):'可餵食或增加一隻家畜。';
  $('pastureAdopt').disabled=state.count>=6;
}
$('pasture').onclick=()=>{
  if(!canSwing()||!wildlife?.visible())return;
  syncPasture();$('pastureDialog').showModal();
};
$('pastureFeed').onclick=()=>{wildlife?.feed();syncPasture()};
$('pastureAdopt').onclick=()=>{wildlife?.adopt();syncPasture()};
$('pastureClose').onclick=()=>$('pastureDialog').close();
function canSwing(){return !$('pastureDialog').open&&!relief&&!previewEnabled&&!discOpen&&!surveyCamera&&!worldLoading&&!!course&&!paused&&!finished&&!shot&&!swing&&!between&&$('photoPanel').hidden}
function beginShot(power){hidePullMeter();if(!canSwing()||power<.06){setPower(0);return}golfAudio.unlock();const club=course.training?'putter':$('club').value,q=swingQuality(power,playSurface(ball.position.x,ball.position.z,ball.position.y+radius),club,course.training?0:curveInput);lastSwingPower=q.power;const label=q.over?'OVER SWING':Math.abs(q.bend)>.25?(q.bend>0?'FADE':'DRAW'):'STRAIGHT';$('swingFeedback').textContent=label+' · '+Math.round(q.power*100)+'%';if(practice){swing={age:0,power:q.power,heading,club,practice:true};previous=ball.position.clone();setPower(power);shotNotice('試揮 · 不計桿數',1.2);return}previous=ball.position.clone();swing={age:0,power:q.power,heading:heading+q.error*(Math.abs(q.bend)>.05?Math.sign(q.bend):(Math.random()<.5?-1:1)),club,curve:q.bend,over:q.over};setPower(power);overview=false;shotNotice(q.over?'OVER SWING':'SWING',.6);previewKey=''}
function launch(){
  const s=swing;
  if(s.practice){swing=null;setPower(0);previewKey='';return}
  const kind=playSurface(previous.x,previous.z,previous.y+radius);
  shot=course.training?startPuttingShot(trainingHole().lane,previous,s.heading,s.power,radius):
    startShot(previous,s.heading,s.power,s.club,kind,s.curve);
  shotCamera.begin(s.heading);shot.origin=previous.clone();shot.club=s.club;shot.peak=0;shot.highlightPoints=[previous.clone()];shot.highlightAt=0;
  if(course.training)$('trainingFeedback').textContent='';
  else{
    shot.env=environment(shot.origin,clock-(s.age-SWING_DURATION));
    shot.env.impact=onImpact;
  }
  shotFX?.reset();shotFX?.sample(previous,0);shotFX?.impact(previous);
  if(kind==='sand'||grassDepth(kind))impacts?.burst({...shot,y:height(shot.x,shot.z)+radius},kind,
      s.power*9,windAt(),weather.wet,course.weather[weatherIndex]);
  $('shotReport').hidden=true;strokes++;total++;swing=null;setPower(0);
  golfAudio.hit(s.club,s.power);
  shotNotice(s.over?'OVER SWING':s.club==='putter'?'PUTT':'NICE SHOT',.8);
  aimLine.visible=false;ghost.visible=false;updateHUD();
}
function resolvePuttingShot(s){
  const h=trainingHole(),off=s.status==='lane-exit';
  const distance=Math.hypot(s.x-h.cup[0],s.z-h.cup[1]);
  shot=null;previewKey='';aimLine.visible=false;ghost.visible=false;
  $('trainingFeedback').textContent=off?'球離開路線':s.status==='target'?'命中定點':'離目標 '+distance.toFixed(2)+' m';
  if(s.status==='target'){
    scores.push(strokes);
    shotFX?.impact(ball.position,'hole');
    golfAudio.impact('hole',10);
    if(!reduce)navigator.vibrate?.([22,35,45]);
    const points=[...s.highlightPoints,ball.position.clone()];
    highlightClips.push({points,hole,status:'target',carry:0,rank:1000-distance,order:highlightClips.length});
    $('holeCard').hidden=false;
    $('holeCardTitle').textContent='命中定點';
    $('holeCardText').textContent=h.name+' · '+strokes+' 桿 · 距中心 '+distance.toFixed(2)+' m';
    between=1.9;
  }else{
    if(off)ball.position.copy(previous);
    if(strokes>=h.par){
      trainingRetry=true;paused=true;
      $('resultTitle').textContent=off?'球離開路線':'本關桿數用完';
      $('resultScore').textContent=strokes+'／'+h.par+' 桿';
      $('resultNote').textContent=h.name+' · '+(off?'球已回到上一球位。':'距目標 '+distance.toFixed(2)+' m。');
      $('resultRestartLabel').textContent='重練本關';
      $('resume').hidden=true;$('nextVenue').hidden=true;
      $('scoreCard').hidden=true;$('overlay').hidden=false;
    }else{
      autoClub();faceCup();
      shotNotice(off?'球離開路線 · 回上一球位':'球未停在圈內 · 剩 '+(h.par-strokes)+' 桿',3);
    }
  }
  if(off)resetAddressView();
  else if(s.status==='rest'&&!trainingRetry)shotCamera.settle(heading);
  updateHUD();drawCourseMap();
}
function restartPuttingStage(){
  total=Math.max(0,total-strokes);
  $('overlay').hidden=true;$('resume').hidden=false;
  paused=false;resetHole();
  updateHUD();drawCourseMap();
}
function resolveShot(){
  const s=shot;
  if(!s)return;
  if(course.training){resolvePuttingShot(s);return}
  const needsRelief=s.status==='water'||s.status==='ob';
  lastShot=shotStats(s);
  if(s.highlightPoints&&!needsRelief){
    s.highlightPoints.push(V(s.x,s.y,s.z));
    highlightClips.push({points:s.highlightPoints,hole,status:s.status,carry:s.carry||0,
      rank:(s.status==='hole'?10000:0)+(s.carry||0),order:highlightClips.length});
    if(highlightClips.length>80)highlightClips.shift();
  }
  showShotReport(lastShot);
  ball.position.set(s.x,s.y,s.z);
  if(needsRelief)offerRelief(s);
  else if(s.status==='hole'){
    scores.push(strokes);
    shotFX?.impact(flag.position,'hole');
    golfAudio.impact('hole',10);
    if(!reduce)navigator.vibrate?.([22,35,45]);
    showHoleCard(strokes,course.holes[hole].par);
    shotNotice(scoreName(strokes,course.holes[hole].par),3);
    between=2.6;
  }else shotNotice('停止 · 飛行 '+s.carry.toFixed(1)+' m · '+s.bounces+' 次反彈',2);
  shot=null;
  if(!between&&!relief){
    autoClub();faceCup();
    shotCamera.settle(heading);
  }
  updateHUD();previewKey='';
}
function showShotReport(s){$('shotReport').hidden=false;$('shotReport').textContent=CLUBS[s.club]?.name+' · '+(s.status==='water'?'水障礙':s.status==='ob'?'OB':('飛行 '+s.carry.toFixed(1)+'m · 總距離 '+s.distance.toFixed(1)+'m · 高度 '+s.peak.toFixed(1)+'m'))}
function showHoleCard(strokes,par){$('holeCard').hidden=false;$('holeCardTitle').textContent=scoreName(strokes,par);$('holeCardText').textContent='HOLE '+(hole+1)+' · '+strokes+' 桿 / PAR '+par+' · '+scoreDelta(strokes-par);$('holeCard').classList.remove('pop');void $('holeCard').offsetWidth;$('holeCard').classList.add('pop')}
function recordRound(name,note,strokes){if(previewEnabled)return;try{const a=JSON.parse(localStorage.getItem('orSportHistoryV1')||'[]');localStorage.setItem('orSportHistoryV1',JSON.stringify([{name,score:strokes+' 桿',note,date:new Date().toLocaleDateString('zh-TW')},...(Array.isArray(a)?a:[])].slice(0,100)))}catch{}}
function renderScorecard(){const card=$('scoreCard');card.replaceChildren();const table=document.createElement('table'),header=document.createElement('tr');for(const s of course.training?['關卡','限桿','桿數','+/-']:['球洞','PAR','桿數','+/-']){const th=document.createElement('th');th.textContent=s;header.append(th)}table.append(header);course.holes.forEach((p,i)=>{if(singleHole!==null&&i!==singleHole)return;const row=document.createElement('tr'),n=scores[singleHole===null?i:0],a=[i+1,p.par,n??'—',n==null?'—':scoreDelta(n-p.par)];for(const s of a){const td=document.createElement('td');td.textContent=s;row.append(td)}table.append(row)});card.append(table);if(tour){const overall=tourTotals(tour),list=document.createElement('div');list.className='tourSummary';list.textContent='巡迴賽 '+overall.holes+'/'+tourHoles+' 洞 · '+overall.strokes+' 桿 · '+scoreDelta(overall.strokes-overall.par);card.append(list);for(const leg of tour.cards){const r=document.createElement('div');r.className='tourLeg';r.textContent=leg.name+' · '+leg.strokes+' 桿 ('+scoreDelta(leg.strokes-leg.par)+')';card.append(r)}}card.hidden=false}

let highlightClips=[],highlightReplay=null;
function stopHighlights(show=true){
 if(!highlightReplay)return;
 const r=highlightReplay;highlightReplay=null;r.panel.remove();ball.position.copy(r.ball);flag.position.copy(r.flag);golfer.visible=r.golferVisible;hole=r.hole;puttingScene?.select(hole);if(course)terrain?.userData.setPin?.(course.holes[hole]);if(show)$('overlay').hidden=false;
}
function startHighlights(){
 if(previewEnabled||!highlightClips.length)return;
 const clips=highlightClips.slice().sort((a,b)=>b.rank-a.rank).slice(0,4).sort((a,b)=>a.order-b.order);
 const panel=document.createElement('div');panel.style.cssText='position:fixed;inset:0;z-index:9999;pointer-events:none;color:white;font-family:system-ui;background:linear-gradient(0deg,#0008,transparent 22%,transparent 78%,#0008)';
 panel.innerHTML='<div style="position:absolute;top:5%;left:5%;font-weight:800;letter-spacing:.15em">OR-SPORT · HIGHLIGHTS</div><button style="position:absolute;top:4%;right:5%;pointer-events:auto;background:#142c36dd;color:white;border:1px solid #ffffff80;border-radius:24px;padding:12px 20px">SKIP ›</button><div style="position:absolute;bottom:7%;left:5%;font-size:20px;font-weight:700"></div>';
 document.body.append(panel);panel.querySelector('button').onclick=()=>stopHighlights();
  highlightReplay={clips,panel,start:performance.now(),camera:camera.clone(),clearance:createShotCamera(),clip:-1,
    ball:ball.position.clone(),flag:flag.position.clone(),hole,golferVisible:golfer.visible};
 $('overlay').hidden=true;aimLine.visible=false;ghost.visible=false;golfer.visible=false;
}
function highlightCamera(t,dt){
 const r=highlightReplay;if(!r)return null;
 const elapsed=Math.max(0,(t-r.start)/1000),index=Math.floor(elapsed/5);
 if(index>=r.clips.length){stopHighlights();return null}
 if(index!==r.clip){r.clip=index;r.clearance.reset(0)}
 const clip=r.clips[index],u=Math.min(1,(elapsed-index*5)/4.6),points=clip.points;
 const f=u*(points.length-1),i=Math.floor(f),p=points[i].clone().lerp(points[Math.min(i+1,points.length-1)],f-i);
 hole=clip.hole;puttingScene?.select(hole);const h=course.holes[hole];terrain?.userData.setPin?.(h);flag.position.set(h.cup[0],height(...h.cup),h.cup[1]);ball.position.copy(p);
 const dir=points[points.length-1].clone().sub(points[0]);dir.y=0;if(dir.lengthSq()<.01)dir.set(0,0,-1);dir.normalize();const side=V(-dir.z,0,dir.x);
 const cam=r.camera;cam.aspect=camera.aspect;cam.fov=48;cam.updateProjectionMatrix();
 const offset=side.multiplyScalar(mix(7,4.5,u)).addScaledVector(dir,mix(-5,-3,u));
 cam.position.copy(p).add(offset);
 const ground=course.regional?groundWorld:height;
 cam.position.y=Math.max(p.y+2.7,ground(cam.position.x,cam.position.z)+1.8);
 if(course.regional){
   cameraAnchor.copy(p);cameraAnchor.y+=1.2;
   const limit=r.clearance.limit(worldSurface.cameraLimit(cameraAnchor,cam.position),dt);
   cam.position.lerp(cameraAnchor,1-limit);
 }
 cam.lookAt(p);
 r.panel.lastElementChild.textContent=(course.training?'推桿 '+(hole+1):'HOLE '+(hole+1))+'  ·  '+(clip.status==='target'?'推桿定點回顧':clip.status==='hole'?'進洞精彩回顧':'最佳擊球 · '+Math.round(clip.carry)+' m')+'  ·  '+(index+1)+'/'+r.clips.length;
 return cam;
}

function finish(){
 if(roundSaved)return;
 roundSaved=true;finished=true;paused=true;$('holeCard').hidden=true;$('overlay').hidden=false;$('resume').hidden=true;
 if(course.training){
   $('resultTitle').textContent=singleHole===null?'完成推桿訓練':'完成推桿關卡';
   $('resultScore').textContent=total+' 桿';
   $('resultNote').textContent=course.name+' · '+(singleHole===null?course.holes.length+' 關全數命中':trainingHole().name);
   $('resultRestartLabel').textContent='重新練習';
   $('nextVenue').hidden=true;
   renderScorecard();recordRound('高爾夫球 · 推桿訓練',course.name+' · '+scores.length+' 關',total);
   startHighlights();
   return;
 }
 const par=singleHole===null?course.holes.reduce((n,h)=>n+h.par,0):course.holes[hole].par,diff=total-par;if(tour&&!addLeg(tour,course,scores)&&tour.cards[tour.index]?.id!==course.id){$('resultTitle').textContent='本場成績未能儲存';$('resultScore').textContent=total+' 桿';$('resultNote').textContent='請重打本場，已完成場次保留。';$('nextVenue').hidden=true;$('resultRestartLabel').textContent='重打本場';renderScorecard();return}const done=!!tour&&tour.cards.length===tour.ids.length;const overall=tour?tourTotals(tour):null;$('resultTitle').textContent=done?'TOUR COMPLETE':tour?'STAGE COMPLETE':'ROUND COMPLETE';$('resultScore').textContent=(done?overall.strokes:total)+' 桿';$('resultNote').textContent=done?tourHoles+' 洞 · PAR '+overall.par+' · '+scoreDelta(overall.strokes-overall.par):(singleHole===null?course.name:course.holes[hole].name)+' · '+scoreDelta(diff);$('nextVenue').hidden=!tour||done;renderScorecard();if(!tour)recordRound('高爾夫球',(singleHole===null?course.name:course.holes[hole].name)+' · '+scoreDelta(diff),total);else if(done&&!tour.saved){tour.saved=true;recordRound('高爾夫球 · World Tour',tourHoles+' 洞 · '+scoreDelta(overall.strokes-overall.par),overall.strokes)}$('resultRestartLabel').textContent=done?'重新巡迴賽':tour?'重打本場':'重新開始';startHighlights()}
function aimPreview(){
  const key=[ball.position.x.toFixed(2),ball.position.z.toFixed(2),heading.toFixed(3),$('club').value,rawCharge.toFixed(2),curveInput.toFixed(2),weatherIndex].join('/');
  if(clock-previewAt<(mobile?.085:.045)&&previewKey||key===previewKey&&clock-previewAt<.35)return;
  previewKey=key;previewAt=clock;
  const h=trainingHole(),club=$('club').value,lie=playSurface(ball.position.x,ball.position.z);
  const q=swingQuality(rawCharge||.55,lie,club,h?0:curveInput);
  const s=h?startPuttingShot(h.lane,ball.position,heading,q.power,radius):
    startShot(ball.position,heading,q.power,club,lie,q.bend);
  if(!h)s.env=environment(ball.position,clock+SWING_DURATION);
  const p=aimLine.geometry.attributes.position,step=h?PUTT_DT:1/120;
  let n=0;previewSamples=[];
  for(let i=0;i<160;i++){
    p.setXYZ(n++,s.x,s.y+(s.sink||0)+.06,s.z);previewSamples.push({x:s.x,z:s.z});
    for(let k=0;k<12&&s.status==='live';k++)advanceShot(s,step);
    if(s.status!=='live'||!h&&i>25&&s.phase==='roll'&&Math.hypot(s.vx,s.vz)<.4)break;
  }
  aimLine.geometry.setDrawRange(0,n);p.needsUpdate=true;aimLine.computeLineDistances();aimLine.visible=true;
  const y=s.env?.support?s.env.support(s.x,s.z,s.y+radius):height(s.x,s.z);
  ghost.position.set(s.x,y+(h?.07:.035),s.z);
  if(h){
    const {gx,gz}=h.lane.surface(s.x,s.z);
    ghost.quaternion.setFromUnitVectors(V(0,0,1),V(-gx,1,-gz).normalize());
  }
  const diameter=h?.lane.stage.radius??2;
  ghost.scale.setScalar(diameter*.5);
  ghost.material.color.setHex(h&&s.status==='target'?0xdce88d:0xffefbb);
  aimLine.material.dashSize=h?.26:1.1;aimLine.material.gapSize=h?.16:.35;
  ghost.visible=!out(s.x,s.z)&&playSurface(s.x,s.z)!=='water';
  const distance=Math.hypot(s.x-ball.position.x,s.z-ball.position.z).toFixed(1)+' m';
  $('mapRange').textContent=h?'滾動 '+distance+' · '+(s.status==='target'?'入圈':s.status==='lane-exit'?'離開路線':'圈外'):
    club==='putter'?'ROLL '+distance:'CARRY '+(s.carry||Math.hypot(s.x-ball.position.x,s.z-ball.position.z)).toFixed(1)+'m';
  drawCourseMap();
}
function advanceShot(s,step){
  return s.lane?stepPuttingShot(s,step):stepBall(s,step,s.env);
}
function updateGolfer(dt){if(!golfer)return;clubModels?.select(swing?.club||shot?.club||$('club').value);const v=previous&&(swing||shot)?previous:ball.position;if(swing){const pose=swingPose(swing.age);clubRig.rotation.z=pose.z;clubRig.rotation.x=pose.x}else if(shot){const t=clamp(shot.age/.5,0,1);clubRig.rotation.z=1.18*Math.sin(t*Math.PI/2);clubRig.rotation.x=.16*Math.sin(t*Math.PI)}else{clubRig.rotation.z=mix(clubRig.rotation.z,-charging*1.5,Math.min(1,dt*12));clubRig.rotation.x=0}const yaw=Math.PI/2-heading;golfer.rotation.y=yaw;const contact=clubModels?.contact()||V(.45,-1.23,.24);const offset=contact.add(clubRig.position).applyAxisAngle(V(0,1,0),yaw);golfer.position.set(v.x-offset.x,course.regional?worldSurface.support(v.x,v.z,v.y+radius):height(v.x-offset.x,v.z-offset.z),v.z-offset.z);golfer.visible=!between;golferDetail?.update()}

// Check the actual projected player envelope and ball against the visible
// viewport, rather than assuming a fixed screen aspect. No mesh readback.
const screenProbe=new T.Vector3(),framePoints=Array.from({length:10},()=>new T.Vector3()),frameCenter=new T.Vector3(),viewDir=new T.Vector3();
// Fit the ideal pose, never feed discrete correction steps back into the
// interpolating follow camera. Reproject only the stationary address pose.
const fitCamera=new T.PerspectiveCamera();
function keepGolferInFrame(viewportAspect){
 const camera=fitCamera;
 camera.position.copy(cameraTarget);camera.aspect=viewportAspect;
 camera.fov=cameraPose(camera.aspect,charging).fov;
 camera.updateProjectionMatrix();camera.lookAt(look);
 if(!golfer||!golfer.visible||!ball)return;
 const p=golfer.position;
 for(let i=0;i<8;i++)framePoints[i].set(p.x+((i&1)?.66:-.66),p.y+((i&2)?1.95:.03),p.z+((i&4)?.66:-.66));
 framePoints[8].copy(ball.position);framePoints[9].copy(ball.position).add(V(0,.35,0));
 for(let i=0;i<3;i++){
  camera.updateMatrixWorld(true);let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const q of framePoints){screenProbe.copy(q).project(camera);minX=Math.min(minX,screenProbe.x);maxX=Math.max(maxX,screenProbe.x);minY=Math.min(minY,screenProbe.y);maxY=Math.max(maxY,screenProbe.y)}
  if(minX>=-.87&&maxX<=.87&&minY>=-.85&&maxY<=.85)break;
  if(maxX-minX>1.65||maxY-minY>1.60){camera.getWorldDirection(viewDir);camera.position.addScaledVector(viewDir,-.8);cameraTarget.copy(camera.position);camera.updateMatrixWorld(true);continue}
  frameCenter.copy(golfer.position).add(ball.position).multiplyScalar(.5);frameCenter.y=golfer.position.y+.95;
  const goal=look.clone().lerp(frameCenter,.32*(i+1));look.copy(goal);camera.lookAt(goal);camera.updateMatrixWorld(true);
 }
}

function nextPuttingView(){
  const modes=Object.keys(puttingViews);
  return modes[(modes.indexOf(puttingView)+1)%modes.length];
}
function syncPuttingView(){
  const button=$('puttingView');
  button.hidden=!course.training;
  if(!course.training)return;
  button.querySelector('span').textContent=puttingViews[puttingView];
  button.title='目前為'+puttingViews[puttingView]+'視角，切換至'+puttingViews[nextPuttingView()]+'（V）';
  button.setAttribute('aria-label',button.title);
}
function changePuttingView(){
  if(!course?.training||!canSwing()||gestureState||keyHold!==null||meterMode!=='idle')return;
  puttingView=nextPuttingView();
  try{localStorage.setItem('orGolfPuttingView',puttingView)}catch{}
  syncPuttingView();
  resetAddressView();
  positionPullMeter();
}
$('puttingView').onclick=changePuttingView;

function updatePuttingView(angle,dt){
  const pose=puttingCamera.frame(trainingHole().lane,ball.position,angle,camera.aspect,puttingView,dt);
  camera.position.set(pose.x,pose.y,pose.z);
  camera.rotation.set(-pose.pitch,-pose.angle,0,'YXZ');
  camera.fov=pose.fov;
  camera.updateProjectionMatrix();
}
function updateView(dt){
  const live=!!shot;
  const {angle,speed,weight,landing}=shotCamera.follow(shot,heading,dt,cameraMode==='cinematic'&&!reduce,
    !!(overview||swing||charging||gestureState),!!between);
  if(course.training)updatePuttingView(angle,dt);
  else updateCourseView(dt,live,angle,speed,weight,landing);
  shotFX?.update(dt,live);$('game').classList.toggle('in-flight',live);positionPullMeter();
}
function updateCourseView(dt,live,angle,speed,weight,landing){
  const pose=cameraPose(camera.aspect,charging),p=ball.position;
  const s=Math.sin(angle),c=Math.cos(angle);
  const targetFov=mix(pose.fov-(reduce?0:pose.zoom),54,weight);
  // Only a confirmed cup capture uses the close view. A ball rolling
  // past the flag continues to use the same chase camera.
  const close=between||shot?.phase==='cup';
  const chase=Math.min(27,speed*.36+9);
  const lead=landing?clamp(speed*.19,.9,4.8):9;
  const lift=landing?5.2:Math.min(10,6+Math.max(0,shot?.vy||0)*.11);
  const follow=close?2.15:mix(pose.behind,chase,weight);
  const side=close?.85:mix(pose.side,2.8,weight),ahead=close?0:mix(pose.lookAhead,lead,weight);
  const elevation=close?1.68:mix(pose.elevation,lift,weight);
  const focus=close?flag.position:p;
  cameraTarget.set(focus.x-s*follow+c*side,focus.y+elevation,focus.z+c*follow+s*side);
  look.set(focus.x+s*ahead,focus.y+(close?0:mix(pose.lookHeight,landing?.75:1.1,weight)),focus.z-c*ahead);
  if(overview&&!live&&!swing&&!between){
    const {cup:[x,z]}=course.holes[hole],mx=(x+p.x)/2,mz=(z+p.z)/2;
    cameraTarget.set(mx,Math.max(18,Math.hypot(x-p.x,z-p.z)*.94)+height(mx,mz),mz+4);
    look.set(mx,course.regional?groundWorld(mx,mz):0,mz);
  }else{
    const ground=course.regional?groundWorld:height;
    const chaseView=weight>0&&!close;
    if(!chaseView){
      cameraTarget.y=Math.max(cameraTarget.y,ground(cameraTarget.x,cameraTarget.z)+(close?.65:1.9));
      if(!close&&!live&&!weight)keepGolferInFrame(camera.aspect);
    }
    cameraAnchor.copy(focus);cameraAnchor.y+=1.25;
    const terrainLimit=chaseView?terrainViewLimit(cameraAnchor,cameraTarget,ground):1;
    const wallLimit=course.regional?worldSurface.cameraLimit(cameraAnchor,cameraTarget):1;
    const limit=shotCamera.limit(Math.min(terrainLimit,wallLimit),dt);
    cameraTarget.lerp(cameraAnchor,1-limit);
  }
  const amount=1-Math.exp(-dt*(close?6:live?3.5:6));
  camera.position.lerp(cameraTarget,amount);
  smoothLook.lerp(look,1-Math.exp(-dt*7));
  camera.lookAt(smoothLook);
  camera.fov=mix(camera.fov,close?47:targetFov,1-Math.exp(-dt*7));camera.updateProjectionMatrix();
}

// The sports campus embeds a read-only view with its own orbit controls.
function renderCampusPreview({cup}){
  const {x,y,z}=ball.position;
  const dx=cup[0]-x,dz=cup[1]-z,length=Math.max(1,Math.hypot(dx,dz));
  const nx=dx/length,nz=dz/length,range=Math.min(210,length);
  const mx=x+nx*range*.38,mz=z+nz*range*.38,hy=height(mx,mz);
  previewRender(renderer,scene,camera,'golf',{ground:height,layout:{
    target:[mx,hy+2,mz],
    wide:[mx-nx*range*.5-nz*range*.25,hy+Math.max(25,range*.58),mz-nz*range*.5+nx*range*.25],
    close:[x-nx*11-nz*5,y+7,z-nz*11+nx*5],fov:56,arc:.18
  }});
}
function frame(t){try{runFrame(t)}catch(e){recoverFrame(e)}}
function recoverFrame(e){mapLoader?.close();if(renderFailed)return;renderFailed=true;paused=true;cancelAnimationFrame(raf);try{golfAudio.end()}catch{}console.error('Golf frame failed',e);previewError('球場渲染中斷');$('overlay').hidden=false;$('resultTitle').textContent='場景運算中斷';$('resultNote').textContent='請重打本場或返回球場大廳。已完成巡迴賽場次保留。';$('resume').hidden=true;$('nextVenue').hidden=true;$('scoreCard').hidden=true;$('resultRestartLabel').textContent='重打本場'}
function runFrame(t){if(!course)return;if(!canSwing()||overview)groundMeter?.hide();maldivesBillboard?.update(t);scene?.getObjectByName('ORCHID · hole 02 angled perimeter ad')?.userData.update?.();const rawMs=last?Math.max(0,t-last):16,dt=Math.min(.06,rawMs/1000);last=t;if(!relief&&!paused&&!discOpen&&!finished&&$('photoPanel').hidden){clock+=dt;tickMeter(dt);if(swing){
   swing.age+=dt;
   if(!swing.heard&&swing.age>=SWING_DURATION-.15){
     swing.heard=true;
     if(swing.club!=='putter')golfAudio.swing(swing.power);
   }
   if(swing.age>=SWING_DURATION)launch()
 }if(shot){debt=Math.min(.09,debt+dt);const step=course.training?PUTT_DT:1/120;
 while(debt>=step&&shot){const status=advanceShot(shot,step);debt-=step;ball.position.set(shot.x,shot.y,shot.z);shot.peak=Math.max(shot.peak,shot.y-shot.origin.y);shotFX?.sample(ball.position,shot.age);if(shot.highlightPoints&&shot.age-shot.highlightAt>=.05){shot.highlightAt=shot.age;shot.highlightPoints.push(ball.position.clone())}if(shot.phase!=='cup'){ball.rotation.x+=shot.vz/radius*step;ball.rotation.z-=shot.vx/radius*step;}if(status!=='live'){resolveShot();debt=0;break}}}else debt=0;if(between){between=Math.max(0,between-dt);if(!between){if(singleHole!==null||hole===course.holes.length-1)finish();else{hole++;resetHole()}}}
 impacts?.update(dt);
 if(!previewEnabled&&!surveyCamera&&!shot&&!swing&&!between&&!finished)aimPreview();else{aimLine.visible=false;ghost.visible=false}updateGolfer(dt);
 const w=windAt();
 golfAudio.update({id:course.id,hole,weather:course.weather[weatherIndex],wind:w.mag,clock},
    shot,shot?.phase==='roll'?playSurface(shot.x,shot.z):null);
 if(course.world||course.training)stabilizeShadows(ball.position);realism?.update(dt,w,clock,rawMs);const f=flag.userData.cloth;if(f){const a=f.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*6-clock*4)*(.025+w.mag*.013));a.needsUpdate=true}if(precip.visible){precip.position.copy((surveyCamera||camera).position);const a=precip.geometry.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i)+w.x*dt*.3,y=a.getY(i)-dt*(course.weather[weatherIndex]==='snow'?2:12),z=a.getZ(i)+w.z*dt*.3;if(y< -6)y=30;if(x>48)x=-48;if(x<-48)x=48;if(z<-105)z=64;if(z>64)z=-105;a.setXYZ(i,x,y,z)}a.needsUpdate=true}
 urbanEnvironment?.update(clock,weather);natureEnvironment?.update(dt,w,clock,camera);if(oceanEnvironment)oceanEnvironment.update(dt,w,weather,clock,sun);else if(waterMesh){waterMesh.material.roughness=.24+.065*Math.sin(clock*.7)}if(!relief)updateView(dt);if(clock-lastHud>.12){lastHud=clock;updateHUD();drawCourseMap();updateGreenGrid()}if(noticeUntil&&clock>noticeUntil){$('notice').textContent='';noticeUntil=0}}
 golfAudio.setActive(!paused&&!finished&&$('photoPanel').hidden&&!previewEnabled);
 try{const activeCamera=highlightCamera(t,dt)||surveyCamera||camera;
 if(surveyCamera)positionSurvey();
 if(tokyoScene){
   const focus=course.holes[surveyCamera?surveyHole:hole];
   tokyoScene.focus(focus,ball.position.x,ball.position.z,!!surveyCamera||overview,course.weather[weatherIndex]);
 }
 if(detroit){
   const active=!paused&&!discOpen&&!finished&&!between&&!relief&&!worldLoading&&!document.hidden&&$('photoPanel').hidden
     &&!overview&&!previewEnabled&&activeCamera===camera;
   detroit.update(active?dt:0,activeCamera,ball.position,hole,windAt(),!shot&&!swing&&!charging&&!gestureState);
 }
 if(wildlife){
   wildlife.update(paused||surveyCamera?0:dt,ball.position,hole);
   $('pasture').hidden=!wildlife.visible()||!!surveyCamera;
 }
 if((migratoryBirds||swallows)&&!previewEnabled){
   const birdFrame={camera:activeCamera,anchor:ball.position,hole,weather:course.weather[weatherIndex],quality:qualityMode,
     active:!paused&&!discOpen&&!finished&&!surveyCamera&&!overview&&!document.hidden};
   try{
     migratoryBirds?.update(dt,birdFrame);
     swallows?.update(dt,birdFrame);
   }catch(e){
     console.warn('Bird update unavailable',e);
     migratoryBirds?.dispose();migratoryBirds=null;swallows?.dispose();swallows=null;
   }
 }
 worldDetail?.update(activeCamera,qualityMode,course.mountain&&!reduce?clock:0);
 course.worldScenery?.design?.update(clock,course.weather[weatherIndex],activeCamera);
 const currentHole=course.holes[hole];
 puttingScene?.update(activeCamera,!!surveyCamera,
   activeCamera===camera&&puttingView==='overhead'?ball.position:null);
 const showAds=!course.training&&!course.regional&&!(hole===0&&['maldives','central','alps'].includes(course.id));
 if(showAds)syncArenaAds(scene,'golf',t/1000,{tee:currentHole.tee,cup:currentHole.cup,ground:height});
 const oldAds=scene.getObjectByName('OR-AD · architectural LED walls');if(oldAds)oldAds.visible=showAds;
 if(previewEnabled)renderCampusPreview(currentHole);
 else renderer.render(scene,activeCamera);
 if(mapLoader?.readyToRender){mapLoader.readyToRender=false;mapLoader.finish()}}catch(e){recoverFrame(e);return}raf=requestAnimationFrame(frame)}
// A separate camera lets players inspect all valleys without changing the
// active hole, swing direction, ball, tour state or the follow camera.
let surveyCamera=null, surveyHole=0, orbit=0, altitude=0, pan=null;
const atlas=mountAtlas($('tokyoAtlas'),$('atlasToggle'),surveySelect);
function surveySelect(i){
  surveyHole=(i+course.holes.length)%course.holes.length;
  const h=course.holes[surveyHole];
  $('districtPicker').hidden=!course.regional&&!course.training;
  $('atlasToggle').hidden=!course.regional;
  puttingScene?.select(surveyHole);
  if(course.regional){atlas.show(course,worldData,surveyHole);terrain?.userData.setPin?.(h)}
  $('district').value=String(surveyHole);
  $('playDistrict').hidden=!!tour||total>0;
  orbit=course.mountain?h.side*.22:Math.atan2(h.tee[0]-h.cup[0],h.tee[1]-h.cup[1])+.32;
  altitude=course.training?Math.max(h.lane.start.y,h.lane.goal.y)+Math.max(13,h.length*.56):course.regional?Math.max(height(...h.tee),height(...h.cup))+Math.max(220,Math.hypot(h.cup[0]-h.tee[0],h.cup[1]-h.tee[1])*.4):course.mountain?h.top+132:course.id==='ginza'?158:course.id==='maldives'?168:185;
  if(course.id==='hongkong'&&surveyHole===0)orbit=-2.73;
  $('surveyVenue').textContent=course.name+' · '+String(surveyHole+1).padStart(2,'0');
  $('surveyName').textContent=h.name.split(' → ').pop();
  positionSurvey();
}
function positionSurvey(){
  const h=course.holes[surveyHole];
  if(course.training){
    const mid=h.lane.at(h.length*.5),dist=Math.max(14,h.length*.65);
    surveyCamera.aspect=camera.aspect;
    surveyCamera.position.set(mid.x+Math.sin(orbit)*dist,altitude,mid.z+Math.cos(orbit)*dist);
    surveyCamera.lookAt(mid.x,mid.y,mid.z);surveyCamera.updateProjectionMatrix();
    return;
  }
  if(course.id==='hongkong'&&surveyHole===0){
    const [x,z]=h.tee,y=height(x,z);
    const d=camera.aspect<1?49:39;
    surveyCamera.aspect=camera.aspect;
    surveyCamera.position.set(x+5+Math.sin(orbit)*d,y+clamp((altitude-y-390)/8,-4,48),z+5+Math.cos(orbit)*d);
    surveyCamera.lookAt(x+5,y+1,z+5);surveyCamera.updateProjectionMatrix();
    return;
  }
  const dist=course.mountain?h.length*.53:Math.max(course.id==='maldives'?355:228,Math.hypot(h.cup[0]-h.tee[0],h.cup[1]-h.tee[1])*.67);
  const cx=mix(h.tee[0],h.cup[0],.54),cz=mix(h.tee[1],h.cup[1],.54);
  const x=cx+Math.sin(orbit)*dist,z=cz+Math.cos(orbit)*dist;
  surveyCamera.aspect=camera.aspect;
  surveyCamera.position.set(x,Math.max(altitude,height(x,z)+68),z);
  surveyCamera.lookAt(cx,course.regional?groundWorld(cx,cz)+24:course.mountain?h.base+88:course.id==='ginza'?42:16,cz);
  surveyCamera.updateProjectionMatrix();
}
$('surveyStart').onclick=()=>{
  if(!canSwing()||gestureState||keyHold!==null||!course.world&&!course.training)return;
  cancelGesture();closeClubPicker();resetMapGesture();
  surveyCamera=camera.clone();
  surveyCamera.fov=68;
  surveyCamera.near=1;
  surveySelect(hole);
  $('world').classList.add('surveying');
  $('surveyPanel').hidden=false;
  $('surveyClose').focus({preventScroll:true});
};
function closeSurvey(){
  if(!surveyCamera)return;
  atlas.close();
  puttingScene?.select(hole);
  if(course?.regional)terrain?.userData.setPin?.(course.holes[hole]);
  surveyCamera=null;pan=null;
  $('world').classList.remove('surveying');
  $('surveyPanel').hidden=true;
  $('surveyStart').focus({preventScroll:true});
}
$('surveyClose').onclick=closeSurvey;
function populateDistricts(c){
  $('district').replaceChildren();
  if(!c.regional&&!c.training)return;
  c.holes.forEach((h,i)=>{
  const length=Math.round(h.length);
  $('district').add(new Option(String(i+1).padStart(2,'0')+'　'+h.name+' · '+length+' m',String(i)));
  });
}
$('district').onchange=()=>surveySelect(Number($('district').value));
$('playDistrict').onclick=()=>{
  if(!surveyCamera||!course.regional&&!course.training||tour||total)return;
  singleHole=surveyHole;closeSurvey();hole=singleHole;resetHole();
  history.replaceState(null,'',golfURL(course));
};
$('surveyPrev').onclick=()=>surveySelect(surveyHole-1);
$('surveyNext').onclick=()=>surveySelect(surveyHole+1);
addEventListener('keydown',e=>{
  if(!surveyCamera)return;
  if(e.key==='Escape')closeSurvey();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')orbit+=e.key==='ArrowLeft'?-.1:.1;
});
const surveyDrag=$('surveyDrag');
surveyDrag.onpointerdown=e=>{
  if(!e.isPrimary)return;
  pan={id:e.pointerId,x:e.clientX,y:e.clientY,orbit,altitude};
  surveyDrag.setPointerCapture(e.pointerId);
};
surveyDrag.onpointermove=e=>{
  if(!pan||e.pointerId!==pan.id)return;
  orbit=pan.orbit+(pan.x-e.clientX)*4/surveyDrag.clientWidth;
  if(course.training){
    const lane=course.holes[surveyHole].lane,y=Math.max(lane.start.y,lane.goal.y);
    altitude=clamp(pan.altitude+(pan.y-e.clientY)*.16,y+7,y+88);
  }else altitude=clamp(pan.altitude+(pan.y-e.clientY)*2,104,course.regional?5200:1250);
};
surveyDrag.onlostpointercapture=()=>{pan=null};
function bindGestures(){
 const canvas=renderer.domElement,handle=$('meterAction');
 for(const target of [canvas,handle]){
  target.addEventListener('pointerdown',e=>{
   if(nativeMultiTouch||!canSwing()||gestureState||meterMode!=='idle'||arcPointer!==null||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0))return;
   e.preventDefault();curveInput=0;
   const rect=$('world').getBoundingClientRect();gestureState={id:e.pointerId,x:e.clientX,y:e.clientY,heading,locked:false,aimX:e.clientX,startX:e.clientX-rect.left,handle:target===handle};
   try{target.setPointerCapture(e.pointerId)}catch{}
  },{passive:false});
  const read=(e,s)=>gesture(e.clientX-s.x,(e.clientY-s.y)*(s.handle?-1:1),$('world').clientHeight,s.heading);
  target.addEventListener('pointermove',e=>{
   const s=gestureState;if(!s||e.pointerId!==s.id||s.handle!==(target===handle))return;e.preventDefault();const g=read(e,s);
   if(!s.locked&&g.power>.12){s.locked=true;s.aimX=e.clientX;s.fixed=heading}
   if(s.locked){heading=s.fixed;curveInput=course.training?0:clamp((e.clientX-s.aimX)/85,-1,1)}else if(!s.handle)heading=g.heading;
   setPower(g.power);updateHUD();
  },{passive:false});
  function end(e,commit){const s=gestureState;if(!s||e.pointerId!==s.id||s.handle!==(target===handle))return;const g=read(e,s);gestureState=null;hidePullMeter();try{target.releasePointerCapture(e.pointerId)}catch{}
   if(commit&&g.commit&&g.power>=.06){heading=s.locked?s.fixed:s.handle?s.heading:g.heading;if(s.locked)curveInput=course.training?0:clamp((e.clientX-s.aimX)/85,-1,1);beginShot(g.power)}else setPower(0);
  }
  target.addEventListener('pointerup',e=>end(e,true));target.addEventListener('pointercancel',e=>end(e,false));target.addEventListener('lostpointercapture',()=>{if(gestureState&&gestureState.handle===(target===handle)){gestureState=null;hidePullMeter();setPower(0)}});
 }
}
function paintArc(value,limit=lastMeterLimit){
 const el=$('arcMeter');if(!el)return;const v=Math.max(0,Math.min(MAX_POWER,value)),p=arcPoint(v),cap=arcPoint(limit);if(meterMode==='return'&&value<0){p.x-=Math.min(15,-value*55);p.y-=Math.min(5,-value*15)}
 $('arcProgress').setAttribute('stroke-dasharray',(v/MAX_POWER*100).toFixed(2)+' 100');$('arcProgress').setAttribute('stroke',v>limit+.015?'#ff7059':'url(#arcGradient)');
 $('arcNeedle').setAttribute('cx',p.x);$('arcNeedle').setAttribute('cy',p.y);$('arcCap').setAttribute('cx',cap.x);$('arcCap').setAttribute('cy',cap.y);
 const lp=arcPoint(meterLocked);$('arcLock').setAttribute('cx',lp.x);$('arcLock').setAttribute('cy',lp.y);$('arcLock').style.display=meterMode==='return'?'':'none';
 $('arcValue').textContent=meterMode==='return'?Math.round(meterLocked*100)+'%':Math.round(v*100)+'%';$('arcLabel').textContent=meterMode==='return'?(Math.abs(value)<=.055?'NOW!':value<0?'LATE':'TIMING'):meterMode==='rise'?'POWER':'MAX '+Math.round(limit*100)+'%';
}
function resetMeter(){hidePullMeter();meterMode='idle';meterCursor=0;meterLocked=0;meterDir=1;arcPointer=null;if($('meterAction')){$('meterAction').textContent='向上拉桿';$('meterAction').dataset.phase='idle';paintArc(0)}}
function finishTiming(){const q=timingResult(meterLocked,meterCursor);resetMeter();curveInput=0;beginShot(q.power);if(swing&&!swing.practice){swing.heading+=q.error;swing.curve=Math.max(-1,Math.min(1,q.error*2.5))}$('swingFeedback').textContent=q.label+' · '+Math.round(q.quality*100)+'%';shotNotice(q.label,.8)}
function tickMeter(dt){if(meterMode==='idle'||!canSwing())return;if(meterMode==='rise'){meterCursor+=dt*.76*meterDir;if(meterCursor>=MAX_POWER){meterCursor=MAX_POWER;meterDir=-1}else if(meterCursor<=0){meterCursor=0;meterDir=1}setPower(meterCursor)}else{meterCursor-=dt*.92;paintArc(meterCursor);if(meterCursor<-.35)finishTiming()}}
$('meterAction').addEventListener('keydown',e=>{if(e.code!=='Space'&&e.code!=='Enter')return;e.preventDefault();e.stopPropagation();if(!canSwing()||gestureState)return;if(keyHold===null)keyHold=performance.now();setPower(clamp((performance.now()-keyHold)/1000,.12,1))});
$('meterAction').addEventListener('keyup',e=>{if((e.code!=='Space'&&e.code!=='Enter')||keyHold===null)return;e.preventDefault();e.stopPropagation();const p=clamp((performance.now()-keyHold)/1000,.12,1);keyHold=null;hidePullMeter();beginShot(p)});
function hidePullMeter(){$('arcControl').hidden=true;groundMeter?.hide()}
function positionPullMeter(){
 $('arcControl').hidden=true;
 if(!canSwing()||!golfer?.visible||overview){groundMeter?.hide();return}
 if(course.training&&puttingView!=='line'){groundMeter?.hide();$('arcControl').hidden=false;return}
 if(groundMeterUnavailable){if(course.training)$('arcControl').hidden=false;return}
 try{
  if(!groundMeter)groundMeter=createGroundMeter(stage);
  const h=course.holes[hole];
  const bx=ball.position.x,bz=ball.position.z,nearby=obstacles.filter(o=>o.minX<bx+8&&o.maxX>bx-8&&o.minZ<bz+8&&o.maxZ>bz-8);
  const blocked=(x,z)=>out(x,z)||Math.hypot(x-h.cup[0],z-h.cup[1])<.55||nearby.some(o=>x>=o.minX-.12&&x<=o.maxX+.12&&z>=o.minZ-.12&&z<=o.maxZ+.12);
  const projected=groundMeter.update({ball:ball.position,player:golfer.position,camera,height,surface:playSurface,blocked,value:meterMode==='return'?meterCursor:rawCharge,limit:lastMeterLimit,mode:meterMode,locked:meterLocked});
  if(course.training&&!projected)$('arcControl').hidden=false;
 }catch(e){groundMeter?.hide();groundMeterUnavailable=true;if(course.training)$('arcControl').hidden=false;console.warn('Ground meter unavailable',e)}
}
function cancelGesture(){hidePullMeter();gestureState=null;keyHold=null;arcPointer=null;resetMeter();curveInput=0;setPower(0);previewKey=''}
$('cancelShot').onclick=cancelGesture;$('center').onclick=()=>{if(canSwing()){cancelGesture();faceCup()}};$('club').onchange=()=>{if(!canSwing()||course.training)return;cancelGesture();clubModels?.select($('club').value);setPower(0);previewKey='';updateHUD()};$('clubImport').onclick=()=>{if(course&&!course.training&&!shot&&!swing&&!finished)$('clubFile').click()};$('clubFile').onchange=async()=>{const f=$('clubFile').files?.[0],active=clubModels;if(!f||!active)return;$('clubFile').value='';try{if(f.size>12*1024*1024)throw Error('Too large');const ok=await active.importBytes(await f.arrayBuffer());if(ok&&active===clubModels&&!course.training){$('club').value='wedge';active.select('wedge');updateHUD();shotNotice('已匯入沙坑桿',2)}}catch(e){console.warn(e);if(active===clubModels)shotNotice('GLB 無法載入，保留原球桿',3)}};$('drop').onclick=()=>{if(!canSwing())return;cancelGesture();if(course.training){restartPuttingStage();return}total++;strokes++;const h=course.holes[hole];ball.position.set(h.tee[0],height(...h.tee)+radius,h.tee[1]);autoClub();faceCup();updateHUD();shotNotice('罰一桿 · 返回開球台',2)};
addEventListener('keydown',e=>{
 if(e.code==='KeyV'&&course?.training&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)){
   changePuttingView();return;
 }
 if(!course||!canSwing()||meterMode!=='idle')return;
 if(e.target!==$('puttingView')&&['SELECT','BUTTON','INPUT','TEXTAREA'].includes(e.target.tagName))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();heading+=(e.key==='ArrowRight'?1:-1)*(course.training?Math.PI/360:.045);previewKey=''}if(e.code==='Space'){e.preventDefault();if(!keyHold){keyHold=performance.now();setPower(.12)}else setPower(clamp((performance.now()-keyHold)/1000,.12,1))}});addEventListener('keyup',e=>{if(e.code==='Space'&&keyHold!==null){e.preventDefault();const p=clamp((performance.now()-keyHold)/1000,.12,1);keyHold=null;beginShot(p)}});addEventListener('blur',cancelGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture()});

let holeWindow;
function mapBounds(){
  const h=trainingHole();
  if(h){
    const points=h.path,margin=h.width+4;
    const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
    const lo=Math.min(...x),hi=Math.max(...x),a=Math.min(...z),b=Math.max(...z);
    const scale=Math.min(180/(hi-lo+margin*2),240/(b-a+margin*2));
    const cx=(lo+hi)/2,cz=(a+b)/2;
    return holeWindow={x0:cx-90/scale,x1:cx+90/scale,z0:cz-120/scale,z1:cz+120/scale,s:scale};
  }
  if(!course.world)return {x0:-60,x1:60,z0:-100,z1:70};
  if(!course.mountain&&!course.designed)return course.bounds;
  const {tee,cup,path=[tee,cup]}=course.holes[hole];
  // Keep the entire hole in frame. Widen the window on a wayward shot.
  const x0=Math.min(...path.map(v=>v[0]),ball.position.x),x1=Math.max(...path.map(v=>v[0]),ball.position.x);
  const z0=Math.min(...path.map(v=>v[1]),ball.position.z),z1=Math.max(...path.map(v=>v[1]),ball.position.z);
  const half=Math.max((x1-x0+160)*2/3,(z1-z0+184)*.58);
  const x=(x0+x1)/2,z=(z0+z1)/2;
  return holeWindow={x0:x-half*.75,x1:x+half*.75,z0:z-half*1.03,z1:z+half*.97,s:120/half};
}
function mapXY(x,z){
 if(course?.mountain||course?.designed||course?.training){
   const b=holeWindow;
   return [(x-b.x0)*b.s,(z-b.z0)*b.s];
 }
 if(course?.world){const b=course.bounds,s=Math.min(166/(b.x1-b.x0),224/(b.z1-b.z0));return [90+x*s,120+z*s]}return [90+x*1.33,8+(z+100)*1.29]}
function drawCourseMap(){if(!course||!ball)return;const canvas=$('miniMap'),scale=mapExpanded?3:1;if(canvas.width!==180*scale||canvas.height!==240*scale){canvas.width=180*scale;canvas.height=240*scale;mapBase=null}const g=canvas.getContext('2d');g.setTransform(scale,0,0,scale,0,0);if(course.world&&holeWindow&&!shot){
  const b=holeWindow,p=ball.position;
  if(p.x<b.x0+20||p.x>b.x1-20||p.z<b.z0+20||p.z>b.z1-20)mapBase=null;
 }
 if(mapHole!==hole||!mapBase){mapBase=document.createElement('canvas');mapBase.width=180*scale;mapBase.height=240*scale;const bg=mapBase.getContext('2d');bg.setTransform(scale,0,0,scale,0,0);bg.fillStyle='#183038';bg.fillRect(0,0,180,240);const col={jungle:'#2e5033',deepRough:'#526d3c',tee:'#a9be85',fairway:'#799f60',green:'#b5d08a',rough:'#456947',sand:'#d6bc86',rock:'#99988e',street:'#78828a',water:'#427e94'};const bb=mapBounds(),step=course.training?(bb.z1-bb.z0)/120:course.world?(bb.z1-bb.z0)/(mapExpanded?384:216):2;for(let z=bb.z0;z<=bb.z1;z+=step)for(let x=bb.x0;x<=bb.x1;x+=step){const s=surface(x,z);
 bg.fillStyle=course.mountain&&s==='rock'&&x>1280&&course.id==='central'?'#ba704d':col[s]||'#456947';const a=mapXY(x,z),d=mapXY(x+step,z+step);bg.fillRect(a[0],a[1],d[0]-a[0]+.6,d[1]-a[1]+.6)}if(course.regional){
    bg.save();bg.scale(bb.s,bb.s);bg.translate(-bb.x0,-bb.z0);
    drawTokyo(bg,course,worldSurface,bb.x0,bb.z0,bb.x1,bb.z1,true);
    const h=course.holes[hole];
    bg.lineJoin='round';bg.lineCap='round';bg.beginPath();bg.moveTo(...h.tee);
    for(const point of h.path.slice(1))bg.lineTo(...point);
    bg.save();
    bg.strokeStyle='#ffffff42';bg.lineWidth=h.boundary*2;bg.stroke();
    bg.strokeStyle='#14212738';bg.lineWidth=h.boundary*2-3/bb.s;bg.stroke();
    bg.restore();
    bg.strokeStyle='#ffffce';bg.lineWidth=1.45/bb.s;bg.stroke();
    bg.restore();
  }if(course.world&&worldData?.geo){bg.strokeStyle='#b8bebc';bg.lineWidth=.55;for(const e of worldData.geo.elements||[]){if(!e.tags?.highway||!e.geometry?.length)continue;bg.beginPath();e.geometry.forEach((p,i)=>{const q=geoPoint(course,p.lat,p.lon),a=mapXY(q.x,q.z);i?bg.lineTo(...a):bg.moveTo(...a)});bg.stroke()}}if(villaResort){bg.strokeStyle='#d9c4a1';bg.lineWidth=1;for(const q of villaResort.plan.paths){bg.beginPath();bg.moveTo(...mapXY(...q.a));bg.lineTo(...mapXY(...q.b));bg.stroke()}bg.fillStyle='#eee0c5';for(const v of villaResort.plan.villas){const a=mapXY(v.x,v.z);bg.fillRect(a[0]-1,a[1]-1,2,2)}}if(course.training){
  const h=trainingHole(),[x,z]=mapXY(...h.cup);
  bg.strokeStyle='#fcf8c3';bg.lineWidth=1.4;
  bg.beginPath();bg.arc(x,z,Math.max(4,h.lane.stage.radius*bb.s),0,Math.PI*2);bg.stroke();
  bg.fillStyle='#102126dd';bg.fillRect(0,0,180,17);
  bg.fillStyle='#fff9dc';bg.font='bold 10px system-ui';
  bg.fillText(String(hole+1).padStart(2,'0')+'   '+h.name,7,12,166);
}if(mapContour){bg.fillStyle='#122b29b5';bg.fillRect(0,0,180,240);const interval=course.training?.5:course.mountain?20:course.designed?(course.id==='maldives'?1:5):course.world?(course.id==='alps'||course.id==='central'?50:10):(course.id==='alps'||course.id==='central'?1:.5);const levels=contours((x,z)=>surface(x,z)==='water'?NaN:height(x,z),bb,course.mountain?10:course.designed?(bb.z1-bb.z0)/96:course.world?Math.max(course.width,course.depth)/70:2.5,interval);for(const l of levels){bg.strokeStyle=l.major?'#e2e9bd':'#a7c6a1';bg.lineWidth=l.major?1.05:.55;bg.beginPath();for(const [a,b] of l.segments){const p=mapXY(...a),q=mapXY(...b);bg.moveTo(...p);bg.lineTo(...q)}bg.stroke()}bg.fillStyle='#e1efdf';bg.font='9px system-ui';bg.fillText('Δh '+interval+'m',5,234)}if(course.world){
  bg.fillStyle='#102126cb';bg.fillRect(0,0,180,16);
  bg.fillStyle='#fff9dc';bg.font='bold 10px system-ui';
  bg.fillText(String(hole+1).padStart(2,'0')+'   '+(course.holes[hole].name.split(' → ').pop())+'   ·   PAR '+course.holes[hole].par,8,11.5);
 }
 mapHole=hole}g.clearRect(0,0,180,240);g.drawImage(mapBase,0,0,180,240);const q=course.holes[hole],cup=mapXY(...q.cup),b=mapXY(ball.position.x,ball.position.z);g.strokeStyle='#fff1ba';g.lineWidth=1.8;g.setLineDash([3,3]);g.beginPath();g.moveTo(b[0],b[1]);for(const a of previewSamples){const k=mapXY(a.x,a.z);g.lineTo(k[0],k[1])}if(!shot&&!swing)g.stroke();g.setLineDash([]);if(!shot&&!swing&&previewSamples.length){for(const u of [.25,.5,.75,1]){const a=previewSamples[Math.min(previewSamples.length-1,Math.round((previewSamples.length-1)*u))],k=mapXY(a.x,a.z);g.fillStyle='#fff1ba';g.beginPath();g.arc(k[0],k[1],u===1?3:1.8,0,7);g.fill()}}g.fillStyle='#fa765b';g.beginPath();g.arc(cup[0],cup[1],4,0,7);g.fill();g.strokeStyle='#fff';g.beginPath();g.moveTo(cup[0],cup[1]);g.lineTo(cup[0],cup[1]-9);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(b[0],b[1],3.2,0,7);g.fill()}
function updateGreenGrid(){if(!course||!ball)return;if(!showGrid||shot||swing||between){if(greenGrid)greenGrid.visible=false;return}if(!greenGrid){const q=course.holes[hole],x=q.cup[0],z=q.cup[1],arr=[],colors=[],a=new T.Color();function seg(x1,z1,x2,z2){if(course.training&&(out(x1,z1)||out(x2,z2)))return;const h1=height(x1,z1),h2=height(x2,z2);a.setHex(Math.abs(h2-h1)>.035?0xf4d1a0:0xd9f2c1);arr.push(x1,h1+.035,z1,x2,h2+.035,z2);colors.push(a.r,a.g,a.b,a.r,a.g,a.b)}for(let i=-6;i<=6;i++)for(let k=-6;k<6;k++){seg(x+i,z+k,x+i,z+k+1);seg(x+k,z+i,x+k+1,z+i)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));greenGrid=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false}));scene.add(greenGrid)}greenGrid.visible=true}
$('practice').onclick=()=>{if(!canSwing())return;cancelGesture();practice=!practice;$('practice').textContent=practice?'試揮 ON':'試揮 OFF';$('practice').setAttribute('aria-pressed',String(practice));shotNotice(practice?'練習揮桿 · 不擊球、不計桿':'正式擊球',1.5)};
$('gridToggle').onclick=()=>{if(!canSwing())return;showGrid=!showGrid;$('gridToggle').setAttribute('aria-pressed',String(showGrid));updateGreenGrid()};
function toggleMap(){if(!course)return;mapContour=!mapContour;mapHole=-1;mapBase=null;$('mapMode').textContent=mapContour?'等高線':'球道圖';$('mapMode').setAttribute('aria-pressed',String(mapContour));drawCourseMap()}
let mapExpanded=false,mapTapTimer=null,mapLastTap=null,mapDown=null;
const MAP_DOUBLE_MS=300;
function cancelMapTap(){if(mapTapTimer!==null){clearTimeout(mapTapTimer);mapTapTimer=null}mapLastTap=null}
function setMapExpanded(expanded,redraw=true){mapExpanded=!!expanded;$('courseMap').classList.toggle('expanded',mapExpanded);$('miniMap').setAttribute('aria-expanded',String(mapExpanded));$('courseMap').querySelector('.mapGestureHint').textContent=mapExpanded?'單擊縮回 · 雙擊等高線':'單擊放大 · 雙擊等高線';mapBase=null;mapHole=-1;if(redraw&&course&&ball)drawCourseMap()}
function resetMapGesture(){cancelMapTap();mapDown=null;setMapExpanded(false,false)}
function registerMapTap(x,y,t){if(!course||worldLoading||paused||finished)return;if(mapLastTap&&t-mapLastTap.t<=MAP_DOUBLE_MS&&Math.hypot(x-mapLastTap.x,y-mapLastTap.y)<=36){cancelMapTap();toggleMap();return}if(mapTapTimer!==null){cancelMapTap();setMapExpanded(!mapExpanded)}mapLastTap={x,y,t};mapTapTimer=setTimeout(()=>{mapTapTimer=null;mapLastTap=null;if(course&&!worldLoading&&!paused&&!finished)setMapExpanded(!mapExpanded)},MAP_DOUBLE_MS)}
const mapCanvas=$('miniMap');
mapCanvas.addEventListener('pointerdown',e=>{if(e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0)||nativeMultiTouch)return;e.preventDefault();e.stopPropagation();mapDown={id:e.pointerId,x:e.clientX,y:e.clientY};try{mapCanvas.setPointerCapture(e.pointerId)}catch{}},{passive:false});
mapCanvas.addEventListener('pointerup',e=>{if(!mapDown||mapDown.id!==e.pointerId)return;const p=mapDown;mapDown=null;e.preventDefault();e.stopPropagation();try{mapCanvas.releasePointerCapture(e.pointerId)}catch{}if(!nativeMultiTouch&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<14)registerMapTap(e.clientX,e.clientY,performance.now())},{passive:false});
mapCanvas.addEventListener('pointercancel',()=>{mapDown=null;cancelMapTap()});mapCanvas.addEventListener('lostpointercapture',()=>{mapDown=null});
mapCanvas.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});mapCanvas.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation()});
mapCanvas.addEventListener('keydown',e=>{if(!course||paused||finished)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();cancelMapTap();setMapExpanded(!mapExpanded)}else if(e.key.toLowerCase()==='c'){e.preventDefault();e.stopPropagation();cancelMapTap();toggleMap()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancelMapTap();setMapExpanded(false)}});
$('mapMode').onclick=e=>{e.stopPropagation();cancelMapTap();toggleMap()};$('viewToggle').onclick=()=>{if(!canSwing())return;cancelGesture();overview=!overview;$('viewToggle').setAttribute('aria-pressed',String(overview))};

function geoMessage(msg){geoStatus=msg;$('sourceStatus').textContent=msg}
function geoPoint(c,lat,lon){if(c.world)return{x:(lon-c.lon)*111320*Math.cos(c.lat*Math.PI/180),z:-(lat-c.lat)*110540};return{x:(lon-c.lon)*111320*Math.cos(c.lat*Math.PI/180)*.65,z:-(lat-c.lat)*110540*.65-252}}
function drawGeo(data,c){const rnd=seedRand(355),buildMat=material(0x83959a,.53,.12),roadMat=material(0x7c8587),coastMat=material(0x8fa877);let count=0;for(const el of data.elements||[]){if(el.type!=='way'||!Array.isArray(el.geometry)||el.geometry.length<2||count>280)continue;const pts=el.geometry.map(p=>geoPoint(c,p.lat,p.lon));if(pts.some(p=>!Number.isFinite(p.x+p.z)||Math.abs(p.x)>220||p.z>-105||p.z< -430))continue;const tag=el.tags||{},closed=pts.length>3&&Math.hypot(pts[0].x-pts.at(-1).x,pts[0].z-pts.at(-1).z)<.5;if((tag.building||tag.natural==='coastline'||tag.leisure==='golf_course')&&closed){const shape=new T.Shape();pts.forEach((p,i)=>i?shape.lineTo(p.x,-p.z):shape.moveTo(p.x,-p.z));shape.closePath();let o;if(tag.building){const h=buildingHeight(tag);o=mesh(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),buildMat,0,-.4,0,geoLayer)}else{o=mesh(new T.ShapeGeometry(shape),coastMat,0,-.3,0,geoLayer)}o.rotation.x=-Math.PI/2;o.castShadow=false;o.receiveShadow=false;count++}else if(tag.highway||tag.natural==='coastline'){const m=tag.highway?roadMat:coastMat;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(d<.1)continue;const o=box(tag.highway?roadWidth(tag):.6,.06,d,m,(a.x+b.x)/2,-.12,(a.z+b.z)/2,geoLayer);o.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);o.castShadow=false}count++}}if(count===0)throw Error('No usable map features');batchStatic(geoLayer);return count}
async function loadGeo(){if(course?.world){geoMessage('世界地圖 · '+(worldData?.dem?'DEM':'模擬地形')+' · '+(worldData?.geo?'OSM 地物':'地物備援'));return}if(!course||course.type!=='geo'||geoBusy||geoLayer.children.length)return;const c=course,token=geoToken;geoBusy=true;$('mapLoad').disabled=true;geoMessage('讀取公開地圖…');try{const key='orGolfOSM3:'+c.id;let data=null;try{const cache=JSON.parse(localStorage.getItem(key)||'null');if(cache&&Date.now()-cache.time<7*864e5)data=cache.data}catch{}if(!data){const d=.0020,b=[c.lat-d,c.lon-d,c.lat+d,c.lon+d].map(x=>x.toFixed(6)).join(','),query='[out:json][timeout:12];(way["building"]('+b+');way["highway"]('+b+');way["natural"="coastline"]('+b+');way["leisure"="golf_course"]('+b+'););out tags geom 300;';const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);try{const response=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query),{signal:ctrl.signal});if(!response.ok)throw Error('HTTP '+response.status);data=await response.json();try{localStorage.setItem(key,JSON.stringify({time:Date.now(),data}))}catch{}}finally{clearTimeout(timer)}}if(token!==geoToken||course!==c)return;const n=drawGeo(data,c);geoMessage('真實地圖重建 '+n+' 地物 · 球道原創');$('sourceLink').hidden=false;$('mapLoad').hidden=true}catch(e){if(token===geoToken){console.warn('Map data unavailable',e);geoMessage('原創場景備援 · 地圖未載入');$('mapLoad').hidden=false}}finally{if(token===geoToken){geoBusy=false;$('mapLoad').disabled=false}}}
async function start(c,keepTour=false){
 if(worldLoading||!c)return false;
 clearStartError();const token=++worldStartToken,oldTour=keepTour?tour:null,oldHole=singleHole;
 worldLoading=true;$('tourStart').disabled=true;cancelAnimationFrame(raf);paused=true;let loader=null,prepared=null;
 function failure(e){console.error('Map startup failed',e);loader?.close();worldLoading=false;$('tourStart').disabled=false;cancelAnimationFrame(raf);try{golfAudio.end()}catch{}try{dispose()}catch(err){console.warn(err)}course=null;$('game').hidden=true;$('lobby').hidden=false;previewError('無法載入球場');showStartError(c,()=>{if(worldLoading)return;tour=oldTour;singleHole=oldHole;start(c,keepTour)});return false}
 try{
  try{golfAudio.begin(c.id)}catch(e){console.warn('Audio startup skipped',e)}
  loader=createMapLoader(c,()=>{if(mapLoader===loader){mapLoader=null;worldLoading=false;$('tourStart').disabled=false}});mapLoader=loader;
  loader.set(2,'準備地圖','初始化地理資料');await paintStage();
  if(c.training){
    loader.set(20,'載入 '+c.name,'準備 '+c.holes.length+' 關推桿路線');
    loader.row('osm','原創場景','done');
    loader.row('dem','推桿坡面','done');
  }else if(c.regional){
    loader.set(18,'載入'+c.name,'讀取道路、建築輪廓與地形高程');
    prepared=await boundedLoad(()=>loadRegion(c.id),25000,null);
    if(!prepared)throw Error('地圖資料逾時');
    loader.row('osm',c.tokyo?'地理院':'OSM','done');
    loader.row('dem','完成','done');
  }else if(c.world&&!c.mountain){
   let accepting=true;try{prepared=await boundedLoad(()=>prepareWorld(c,mobile,s=>{if(accepting&&mapLoader===loader)loader.data(s)}),14500,null)}catch(e){console.warn('World data fallback',e)}finally{accepting=false}
   loader.row('osm',prepared?.geo?'完成':'備援',prepared?.geo?'done':'fallback');loader.row('dem',prepared?.dem?'完成':'備援',prepared?.dem?'done':'fallback');
  }else{loader.row('osm','不適用','done');loader.row('dem','原創地形','done')}
  if(token!==worldStartToken){loader.close();return false}
  worldData=prepared;await loadPhase(48,'準備地形',c.training?'建立推桿坡面與定點':c.regional?'建立 '+c.holes.length+' 洞、街廓與碰撞網格':c.mountain?'建立三座山谷與球道高程':prepared?.geo?'解析真實建築與道路':'使用程序化地物備援');
  worldSurface=c.regional?makeRegionalTerrain(c,prepared):c.mountain?makeMountainSurface(c,mobile):c.world?makeWorldSurface(c,prepared):null;
  if(!await startRound(c,keepTour))return failure(new Error('Scene setup failed'));return true;
 }catch(e){return failure(e)}
}
async function startRound(c,keepTour=false){if(!keepTour)tour=null;roundSaved=false;renderFailed=false;try{cancelAnimationFrame(raf);geoToken++;geoBusy=false;course=c;activeCourse=c;populateDistricts(c);
  $('game').classList.toggle('putting-training',!!c.training);
  $('trainingHUD').hidden=!c.training;
  syncPuttingView();
  $('clubImport').disabled=!!c.training;
  $('drop').textContent=c.training?'重練本關':'重置 +1';
  const credit=document.querySelector('.osmCredit');
  credit.hidden=!!(c.mountain||c.training);
  credit.href=c.tokyo?GSI_URL:$('sourceLink').href;
  credit.textContent=c.tokyo?'地圖資料 © 日本國土地理院（加工）':'© OpenStreetMap contributors';
  hole=singleHole??0;total=0;strokes=0;scores=[];clock=0;last=0;lastHud=0;debt=0;previewKey='';paused=false;finished=false;between=0;shot=null;swing=null;gestureState=null;$('lobby').hidden=true;$('game').hidden=false;$('overlay').hidden=true;$('photoPanel').hidden=true;$('resume').hidden=false;$('nextVenue').hidden=true;$('scoreCard').hidden=true;$('tourStatus').hidden=!tour;$('tourStatus').textContent=tour?'WORLD TOUR · '+(tour.index+1)+' / '+tour.ids.length:'';$('venueEn').textContent=c.en;$('venueName').textContent=c.name;await setupScene();$('sourceLink').hidden=true;$('mapLoad').hidden=c.type!=='geo';$('mapLoad').disabled=false;$('photoToggle').hidden=!c.photo;geoMessage(c.type==='geo'?'真實地點參考 · 原創球道':'原創模擬場景');if(c.photo){$('realPhoto').src=c.photo.url;$('photoCredit').href=c.photo.page;$('photoCredit').textContent=c.photo.credit;$('photoLicense').href=c.photo.license;$('photoNote').textContent=c.photo.note}await loadPhase(94,'配置球場','初始化開球位置與植被引擎');resetHole();$('urbanSource').hidden=!['ginza','heping'].includes(c.id);$('urbanSource').textContent='街景資產載入中';urbanEnvironment=c.world||c.training?null:createUrban({stage,course:c,mobile,height,surface,onStatus:s=>{$('urbanSource').textContent=s.loaded?'CC0 街景 · '+s.instances+' 組':s.ready?'原創街景備援':'街景資產載入中'}});$('natureSource').hidden=c.id==='ginza'||c.training;$('natureSource').textContent='植被載入中';natureEnvironment=c.training?null:createNature({windAxis:visualWindAxis,stage,course:c,mobile,base:natureTrees,fallback:natureFallback,height:c.regional?groundWorld:height,surface,terrain,onStatus:s=>{$('natureSource').textContent=c.designed?'原創植被群落':c.mountain?'原創山林與高山草甸':s.ready?'CC0 植被 · '+s.trees+' 棵候選樹木':'原創植被備援'}});$('waterSource').hidden=!c.water;$('waterSource').textContent=oceanEnvironment?(oceanEnvironment.reflection?'動態水面 · 即時倒影':'動態水面 · 天空反射'):'基本水面';$('terrainSource').textContent='環境資產載入中';terrainEnvironment=c.world||c.training?null:createEnvironment({stage,renderer,course:c,mobile,fallback:terrainFallback,coastRockPlacements,height,surface,onStatus:s=>{const parts=[];if(s.dem)parts.push('真實 DEM');if(s.peak)parts.push('CC0 山體');if(s.rocks)parts.push('CC0 岩石 '+s.rocks);$('terrainSource').textContent=parts.length?parts.join(' · '):s.complete?'原創地形備援':'環境資產載入中'}});if(!previewEnabled)history.replaceState(null,'',golfURL(c));mapLoader?.row('render','首次渲染','active');await loadPhase(97,'準備首次渲染','建立可遊玩的畫面 · 高解析素材可逐步載入');if(mapLoader)mapLoader.readyToRender=true;raf=requestAnimationFrame(frame);
if(c.training){
  $('terrainSource').textContent='原創訓練地形';
  $('mapLoad').hidden=true;geoMessage('原創建築與推桿坡面');
}else if(c.mountain){
  geoMessage('原創山地球場 · '+c.description);
  $('terrainSource').textContent='原創地形 · '+(c.width*c.depth/1e6).toFixed(1)+' km²';
}else if(c.regional){
  $('mapLoad').hidden=true;
  $('terrainSource').textContent='DEM 高程 · '+c.width/1000+' × '+c.depth/1000+' km'+(c.scale?' · 微縮':'');
  $('urbanSource').hidden=false;
  $('urbanSource').textContent=(c.tokyo?'日本國土地理院':'OpenStreetMap')+' · 道路與建築輪廓加工';
  geoMessage($('urbanSource').textContent);
}else if(c.world){const s=c.worldScenery;geoMessage((worldData?.dem?'DEM 高程':'模擬地形')+' · '+(s?.count||0)+' OSM 建築 · '+(s?.roads||0)+' 道路');$('sourceLink').hidden=!worldData?.geo;$('mapLoad').hidden=true;$('terrainSource').textContent=worldData?.dem?'地理 DEM 高程':'原創地形備援';$('urbanSource').textContent=s?.count?'OSM '+s.count+' 棟':'地物備援'}else if(c.type==='geo')loadGeo();return true}catch(e){golfAudio.end();previewError('無法建立球場');console.error(e);$('notice').textContent='無法建立 3D 場館，請返回球場大廳重試。';$('lobby').hidden=false;$('game').hidden=true;return false}}
function back(){
 const landmarkMode=course?.training?'#training':course?.trainingId&&!tour?'#long':'';
 clearStartError();clearRelief();singleHole=null;golfAudio.end();resetMapGesture();worldStartToken++;mapLoader?.close();tour=null;greenGrid=null;mapBase=null;cancelAnimationFrame(raf);geoToken++;geoBusy=false;cancelGesture();course=null;dispose();worldSurface=worldGrid=worldData=null;$('lobby').hidden=false;$('game').hidden=true;$('overlay').hidden=true;$('photoPanel').hidden=true;history.replaceState(null,'',location.pathname+golfURL(null)+landmarkMode);
 if(landmarkMode){
   showLandmarkMode(landmarkMode==='#long');
   $('training').scrollIntoView();
 }
}
$('qualitySelect').value=['auto','eco','high'].includes(qualityMode)?qualityMode:'auto';$('qualitySelect').onchange=()=>{qualityMode=$('qualitySelect').value;try{localStorage.setItem('orGolfQuality',qualityMode)}catch{}realism?.setQuality(qualityMode);applyPuttingQuality()};$('back').onclick=back;$('return').onclick=back;$('restart').onclick=()=>{if(worldLoading||!activeCourse)return;if(course?.training&&!finished&&(trainingRetry||paused&&!shot&&!swing)){restartPuttingStage();return}if(tour&&tour.cards.length===tour.ids.length){tour=makeTour(COURSES);start(COURSES[0],true)}else if(tour){if(tour.cards.length>tour.index)tour.cards.pop();start(activeCourse,true)}else start(activeCourse)};$('nextVenue').onclick=()=>{if(!tour||!finished||tour.cards.length!==tour.index+1||tour.index+1>=tour.ids.length)return;tour.index++;start(COURSES.find(c=>c.id===tour.ids[tour.index]),true)};$('tourStart').onclick=()=>{singleHole=null;tour=makeTour(COURSES);start(COURSES[0],true)};$('cameraSelect').value=cameraMode;$('cameraSelect').onchange=()=>{cameraMode=$('cameraSelect').value;try{localStorage.setItem('orGolfCamera',cameraMode)}catch{}};$('pause').onclick=()=>{if(!course||finished||worldLoading)return;cancelMapTap();cancelGesture();paused=true;golfAudio.setActive(false);$('nextVenue').hidden=true;$('scoreCard').hidden=true;$('resultRestartLabel').textContent=course.training&&!shot&&!swing?'重練本關':tour?'重打本場':'重新開始';$('resultTitle').textContent='PAUSED';$('resultScore').textContent=total+' 桿';$('resultNote').textContent=course.name+' · 第 '+(hole+1)+' / '+course.holes.length+(course.training?' 關 · 本關 ':' 洞 · 本洞 ')+strokes+' 桿 · '+(course.training?'距定點 ':'距旗 ')+Math.hypot(ball.position.x-course.holes[hole].cup[0],ball.position.z-course.holes[hole].cup[1]).toFixed(1)+' m';$('resume').hidden=false;$('overlay').hidden=false};$('resume').onclick=()=>{paused=false;golfAudio.setActive(true);golfAudio.unlock();$('overlay').hidden=true;resize()};$('mapLoad').onclick=loadGeo;$('photoToggle').onclick=()=>{cancelGesture();$('photoPanel').hidden=false};$('photoClose').onclick=()=>{$('photoPanel').hidden=true};
$('tourCount').textContent='WORLD TOUR · '+tourHoles+' HOLES';
$('destinationCount').textContent='WORLD TOUR · '+COURSES.length+' DESTINATIONS';
$('tourTitle').textContent=COURSES.length+' 座球場巡迴賽';
function createCourseCard(c){
  const button=document.createElement('button');
  button.className='course';button.type='button';button.dataset.course=c.id;
  button.style.setProperty('--tone','#'+c.color.toString(16).padStart(6,'0'));
  const image=new Image();
  image.src='./assets/course-views/'+(c.tokyo?'tokyo':c.id)+'.jpg?v='+(c.training?199:c.voyage?210:c.desert?207:c.id==='iceland'?203:c.id==='forbidden'?'202a':c.heritageCity||c.rampart||c.usCity?202:195);
  image.alt='';
  image.onerror=()=>image.remove();
  const tag=document.createElement('span');
  tag.className='tag';
  tag.textContent=c.routeKm?c.holes.length+' 洞長線 · 約 '+c.routeKm+' km':c.training?c.holes.length+' 關 · '+c.tag:c.regional?c.holes.length+' 洞 · '+c.width/1000+' × '+c.depth/1000+' km'+(c.scale?' · 微縮':''):c.mountain?'原創山區 · '+(c.width*c.depth/1e6).toFixed(1)+' km²':'地理參考 · 原創景觀';
  const en=document.createElement('small');
  en.textContent=c.en;
  const name=document.createElement('strong');
  name.textContent=c.name;
  const desc=document.createElement('p');
  desc.textContent=c.description;
  button.append(image,tag,en,name,desc);
  button.onclick=()=>{singleHole=null;start(c)};
  return button;
}
$('courses').append(...COURSES.map(createCourseCard));
function showLandmarkMode(long){
  const list=long?COURSES.filter(c=>c.trainingId):PUTTING_COURSES;
  $('trainingTitle').textContent=long?'地標長線球場':'推桿訓練場';
  $('showLong').setAttribute('aria-pressed',String(long));
  $('showDrills').setAttribute('aria-pressed',String(!long));
  $('trainingCourses').replaceChildren(...list.map(createCourseCard));
}
function selectLandmarkMode(long){
  showLandmarkMode(long);
  history.replaceState(null,'',long?'#long':'#training');
}
$('showLong').onclick=()=>selectLandmarkMode(true);
$('showDrills').onclick=()=>selectLandmarkMode(false);
showLandmarkMode(location.hash==='#long');

/* V1.2.6: original 2D club artwork, image-first selector. */
const CLUB_ART={
 driver:{code:'1W',name:'Driver',head:'M59 67Q72 53 86 60Q100 67 98 80Q95 93 77 95L61 88Q54 83 59 67Z',face:'M61 70Q74 65 82 71L81 88L62 85Z',tone:'#34434c'},
 wood:{code:'3W',name:'Wood',head:'M59 70Q74 59 88 64Q98 68 95 80Q91 91 76 92L60 86Z',face:'M61 72L80 71L80 86L61 85Z',tone:'#55666c'},
 iron3:{code:'3I',name:'3 Iron',head:'M57 72L91 65Q98 66 97 74L87 90L59 88Q54 84 57 72Z',face:'M61 73L91 69L83 86L60 85Z',tone:'#9daab2'},
 iron5:{code:'5I',name:'5 Iron',head:'M57 71L90 64Q98 64 97 72L86 91L58 88Q53 83 57 71Z',face:'M61 73L91 69L83 86L60 85Z',tone:'#b0b9bb'},
 iron:{code:'7I',name:'7 Iron',head:'M57 70L89 63Q97 63 96 71L85 91L58 88Q53 83 57 70Z',face:'M61 73L90 68L82 86L60 85Z',tone:'#c0c8ca'},
 iron9:{code:'9I',name:'9 Iron',head:'M57 69L88 61Q96 61 96 70L83 92L58 88Q52 83 57 69Z',face:'M61 72L89 67L80 87L60 85Z',tone:'#c7ccca'},
 wedge:{code:'SW',name:'Sand Wedge',head:'M55 69Q71 59 87 60Q96 62 96 72L80 94L57 89Q50 83 55 69Z',face:'M60 72L87 66L77 88L58 85Z',tone:'#d3c9ad'},
 putter:{code:'PT',name:'Putter',head:'M56 77L89 73L99 82L96 93L60 94L53 87Z',face:'M58 81L94 79L96 87L59 89Z',tone:'#46545d'}
};
function clubArtwork(id){const d=CLUB_ART[id]||CLUB_ART.driver,put=id==='putter';return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 105" aria-hidden="true"><ellipse cx="78" cy="96" rx="24" ry="3" fill="#101d22" opacity=".18"/><path d="M23 13L'+(put?'60 82':'62 79')+'" stroke="#182a34" stroke-width="5.2" stroke-linecap="round"/><path d="M23 13L'+(put?'60 82':'62 79')+'" stroke="#c9d8db" stroke-width="2.6" stroke-linecap="round"/><path d="M23 13L35 33" stroke="#25343b" stroke-width="8" stroke-linecap="round"/><path d="M23 13L35 33" stroke="#6a8184" stroke-width="1" stroke-dasharray="1 3"/><path d="'+d.head+'" fill="'+d.tone+'" stroke="#26353d" stroke-width="1.7" stroke-linejoin="round"/><path d="'+d.face+'" fill="#d6dfde" stroke="#52636a" stroke-width="1.1"/>'+(put?'<path d="M64 78L86 77" stroke="#f4f6ed" stroke-width="2"/>':'<path d="M65 74L78 73M65 78L78 77M64 82L77 81" stroke="#62747a" stroke-width="1" opacity=".85"/>')+'<path d="M58 72Q63 66 70 65" stroke="#ffffff" stroke-width="1.4" opacity=".7" fill="none" stroke-linecap="round"/></svg>'}
let clubPickerCurrent='';
function closeClubPicker(){const m=$('clubImageMenu'),b=$('clubImageToggle');if(m)m.hidden=true;if(b)b.setAttribute('aria-expanded','false')}
function syncClubPicker(){const select=$('club'),toggle=$('clubImageToggle'),menu=$('clubImageMenu');if(!select||!toggle||!menu)return;const id=select.value,d=CLUB_ART[id];if(!d)return;if(id!==clubPickerCurrent){clubPickerCurrent=id;$('currentClubArt').innerHTML=clubArtwork(id);$('currentClubCode').textContent=d.code;toggle.setAttribute('aria-label','更換球桿，目前 '+d.name);for(const b of menu.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.club===id))}const locked=!!course?.training||!canSwing()||!!gestureState||rawCharge>.015;
if(course?.training)toggle.setAttribute('aria-label','推桿訓練 · 推桿');
else toggle.setAttribute('aria-label','更換球桿，目前 '+d.name);toggle.disabled=locked;for(const b of menu.querySelectorAll('button'))b.disabled=locked;if(locked)closeClubPicker()}
function initClubPicker(){const menu=$('clubImageMenu'),toggle=$('clubImageToggle');for(const [id,d] of Object.entries(CLUB_ART)){const b=document.createElement('button');b.type='button';b.className='clubImageOption';b.dataset.club=id;b.setAttribute('aria-label',d.code+' · '+d.name);b.setAttribute('aria-pressed','false');b.innerHTML=clubArtwork(id)+'<span>'+d.code+'</span>';b.addEventListener('click',()=>{if(!canSwing()||gestureState||rawCharge>.015)return;const sel=$('club');sel.value=id;sel.dispatchEvent(new Event('change',{bubbles:true}));closeClubPicker();syncClubPicker()});menu.append(b)}toggle.addEventListener('click',()=>{if(course?.training||!canSwing()||gestureState||rawCharge>.015)return;const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open))});$('world').addEventListener('pointerdown',e=>{if(!menu.hidden&&!$('clubPicker').contains(e.target)){closeClubPicker();e.preventDefault();e.stopImmediatePropagation()}},true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeClubPicker();toggle.focus()}});syncClubPicker()}
initClubPicker();

// Prevent WebKit's native zoom, callouts and touch selection from stealing a shot.
// Do not interfere with ordinary single-finger buttons or scrolling in the lobby.
let nativeMultiTouch=false;
function installNativeGestureGuard(){
 const active=()=>$('game')&&!$('game').hidden;
 const inWorld=e=>active()&&$('world').contains(e.target);
 const block=e=>{if(active()&&e.cancelable)e.preventDefault()};
 for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>{if(active()){block(e);if(gestureState)cancelGesture()}},{capture:true,passive:false});
 for(const type of ['contextmenu','selectstart','dragstart','dblclick'])document.addEventListener(type,e=>{if(inWorld(e))block(e)},{capture:true,passive:false});
 function multi(e){if(!active())return;if(e.touches.length>1){nativeMultiTouch=true;if(gestureState||keyHold!==null)cancelGesture();block(e)}else if(nativeMultiTouch)block(e)}
 document.addEventListener('touchstart',multi,{capture:true,passive:false});
 document.addEventListener('touchmove',multi,{capture:true,passive:false});
 const finish=e=>{if(nativeMultiTouch){block(e);if(e.touches.length===0)nativeMultiTouch=false}};
 document.addEventListener('touchend',finish,{capture:true,passive:false});document.addEventListener('touchcancel',finish,{capture:true,passive:false});
 document.addEventListener('wheel',e=>{if(active()&&(e.ctrlKey||inWorld(e)))block(e)},{capture:true,passive:false});
 window.addEventListener('blur',()=>{nativeMultiTouch=false});
}
installNativeGestureGuard();

const params=new URLSearchParams(location.search),requested=params.get('course');
const training=params.get('training');
const chosen=(!previewEnabled?PUTTING_COURSES.find(c=>c.id===training):null)||
  COURSES.find(c=>c.trainingId===requested||c.id===(requested==='tokyo'?'ginza':requested==='keelung'?'heping':requested));
const requestHole=Number(params.get('hole'));
if((chosen?.regional||chosen?.training)&&Number.isInteger(requestHole)&&requestHole>=1&&requestHole<=chosen.holes.length)singleHole=requestHole-1;
if(chosen||previewEnabled){
  if(chosen&&!chosen.training&&params.get('tour')==='1'){singleHole=null;tour=makeTour(COURSES);start(COURSES[0],true)}
  else start(chosen||COURSES[0]);
}else if(location.hash==='#training'||location.hash==='#long'){
  requestAnimationFrame(()=>$('training').scrollIntoView());
}
