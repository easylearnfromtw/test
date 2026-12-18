import * as T from 'three';
// OR-AD house creatives only. No external requests, tracking, rewarded clicks or real sponsors.
const CREATIVE=[['OR-SPORT','PLAY THE WORLD','#142e3e','#b9e3d1'],['ORCHID','SPORTS DIVISION','#264b50','#e4e9bd'],['SPORTS CITY','20 VENUES · ONE WORLD','#233c60','#c8e3ff'],['OR-AD','DISCOVER MORE SPORTS','#3c3d52','#f5d8a8']];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let palette=null,frameMat=null,boxGeo=null,planeGeo=null,baseMat=null,trimMat=null;
function resources(){if(palette)return;boxGeo=new T.BoxGeometry(1,1,1);baseMat=new T.MeshStandardMaterial({color:0x9ba8aa,roughness:.86});trimMat=new T.MeshStandardMaterial({color:0x9caeb7,roughness:.35,metalness:.65});planeGeo=new T.PlaneGeometry(1,1);frameMat=new T.MeshStandardMaterial({color:0x253a45,roughness:.58,metalness:.25});palette=CREATIVE.map(([title,sub,bg,fg],i)=>{const cv=document.createElement('canvas');cv.width=2048;cv.height=512;const c=cv.getContext('2d');c.scale(2,2);c.fillStyle=bg;c.fillRect(0,0,1024,256);c.strokeStyle=fg;c.globalAlpha=.24;for(let j=0;j<8;j++){c.beginPath();c.moveTo(820+j*32,0);c.lineTo(650+j*32,256);c.stroke()}c.globalAlpha=1;c.fillStyle=fg;c.fillRect(24,24,7,208);c.font='800 76px system-ui';c.fillText(title,60,118);c.font='500 30px system-ui';c.fillText(sub,64,174);c.font='600 17px system-ui';c.fillText('OR-AD  /  HOUSE PROMOTION',64,220);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.FrontSide})})}
const registry=new WeakMap();
function build(parent,plans){resources();const root=new T.Group();root.name='OR-AD · architectural LED walls';parent.add(root);const faces=[],batches=new Map(),dummy=new T.Object3D(),base=new T.Matrix4(),matrix=new T.Matrix4();let faceCount=0,parts=0;
 function add(geo,material,offset,x,y,z,w,h,d,rot=0){dummy.position.set(x,y,z);dummy.rotation.set(0,rot,0);dummy.scale.set(w,h,d);dummy.updateMatrix();matrix.multiplyMatrices(base,dummy.matrix);const key=geo.uuid+':'+material.uuid+':'+offset;if(!batches.has(key))batches.set(key,{geo,material,offset,matrices:[]});batches.get(key).matrices.push(matrix.clone());parts++}
 const block=(m,x,y,z,w,h,d)=>add(boxGeo,m,-1,x,y,z,w,h,d);
 for(let i=0;i<plans.length;i++){const p=plans[i],big=!!p.large,border=big?.32:.12,depth=big?.80:.18;base.makeRotationY(p.rot||0);base.setPosition(p.x,p.y,p.z);block(frameMat,0,0,0,p.w+border,p.h+border,depth);
 for(const side of p.double?[-1,1]:[1]){const offset=i%palette.length+(big?100:0);add(planeGeo,palette[offset%100],offset,0,0,side*(depth/2+.014),p.w,p.h,1,side===-1?Math.PI:0);faceCount++}
 if(big){for(const side of [-1,1]){block(trimMat,side*(p.w/2+.12),0,0,.19,p.h+.34,depth+.05);block(frameMat,0,side*(p.h/2+.10),0,p.w+.22,.20,depth+.04)}}
 if(p.post){const pole=big?Math.max(.38,p.w*.025):.16,baseH=big?.35:.10;for(const side of [-1,1]){const x=side*p.w*.34;block(frameMat,x,-p.h/2-p.post/2,0,pole,p.post,big?.76:.16);block(baseMat,x,-p.h/2-p.post+baseH/2,0,big?2.5:.48,baseH,big?2.1:.48);if(big){block(trimMat,x,-p.h/2-p.post*.33,0,pole+.13,.28,.88);block(frameMat,x,-p.h/2-.10,0,1.4,.42,1.05)}}if(big)block(frameMat,0,-p.h/2-.48,0,p.w*.75,.38,.62)}
 }for(const q of batches.values()){const mesh=new T.InstancedMesh(q.geo,q.material,q.matrices.length);q.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.computeBoundingBox();root.add(mesh);if(q.offset>=0)faces.push({face:mesh,offset:q.offset})}return {root,faces,faceCount,last:-1,plans,parts,batches:batches.size}}
const wipeMaterials=new Map();
function wipeMaterial(offset){if(wipeMaterials.has(offset))return wipeMaterials.get(offset);const u={oldMap:{value:palette[offset].map},newMap:{value:palette[offset].map},wipe:{value:1}};const mat=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vAdUv; void main(){vAdUv=uv; vec4 p=vec4(position,1.); #ifdef USE_INSTANCING\n p=instanceMatrix*p;\n #endif\n gl_Position=projectionMatrix*modelViewMatrix*p;}',fragmentShader:'varying vec2 vAdUv; uniform sampler2D oldMap,newMap; uniform float wipe; void main(){gl_FragColor=mix(texture2D(oldMap,vAdUv),texture2D(newMap,vAdUv),step(1.-vAdUv.y,wipe));\n #include <colorspace_fragment>\n}',toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});mat.vertexShader=mat.vertexShader.replace(' #ifdef','\n#ifdef');const r={u,mat};wipeMaterials.set(offset,r);return r}
export function updateAdWalls(state,time){if(!state)return;const phase=Math.floor(time/9),t=Math.max(0,time*1000),k=Math.floor(t/3000),h=reduced||k===0?1:Math.min(1,t%3000/450);for(const a of state.faces){if(a.offset<100){if(!reduced&&phase!==state.last)a.face.material=palette[(phase+a.offset)%palette.length];continue}const offset=a.offset%100,r=wipeMaterial(offset);r.u.oldMap.value=palette[(Math.max(0,k-1)+offset)%palette.length].map;r.u.newMap.value=palette[(k+offset)%palette.length].map;r.u.wipe.value=h;a.face.material=r.mat}state.last=phase}
const P=(x,y,z,w,h,rot=0,post=0,double=false)=>({x,y,z,w,h,rot,post,double});
// Fixed positions checked against expanded venue footprints. Orient vertical, not flat on the floor.
const ORIGINAL_CENTERS={"volley":[242.76097837328058,-180],"golf":[-165,-100],"bowling":[120,90],"badminton":[120,-105],"pickleball":[-165,0],"tabletennis":[120,-15],"basketball":[20,-115],"fencing":[-160,105],"rowing":[242,0],"sky":[0,90],"hunting":[-165,-215],"football":[-65,-215],"baseball":[45,-215],"fishing":[247.23902162671942,180],"skating":[-165,215],"tennis":[-65,215],"judo":[35,215],"curling":[135,215],"skiing":[145,-215],"inline":[-65,120]};
export const CAMPUS_WALLS=[['volley',243,-144,0],['golf',-119,-100,Math.PI/2],['bowling',78,90,-Math.PI/2],['badminton',77,-105,-Math.PI/2],['pickleball',-129,0,Math.PI/2],['tabletennis',84,-15,-Math.PI/2],['basketball',20,-78,0],['fencing',-119,105,Math.PI/2],['rowing',242,-43,Math.PI],['sky',0,56,Math.PI],['hunting',-165,-175,0],['football',-65,-173,0],['baseball',45,-173,0],['fishing',247,140,Math.PI],['skating',-165,175,Math.PI],['tennis',-65,175,Math.PI],['judo',35,175,Math.PI],['curling',135,175,Math.PI]];
export function campusWallPlans(ground=()=>0,venues=[]){const by=new Map(venues.map(v=>[v.id,v]));const make=(x,z,rot,w,h,post)=>({...P(x,ground(x,z)+post+h/2,z,w,h,rot,post,true),large:true});return [...CAMPUS_WALLS.map(([id,x,z,rot])=>{const old=ORIGINAL_CENTERS[id],v=by.get(id);return make(v&&old?v.x+x-old[0]:x,v&&old?v.z+z-old[1]:z,rot,20,8,4.5)}),make(-95,62,0,30,12,6),make(64,-65,Math.PI/2,26,10,5),make(-290,125,Math.PI/2,28,11,5),make(80,318,0,28,11,5)]}
export function addCampusAdWalls(stage,venues,scale,heightScale,ground){return build(stage,campusWallPlans(ground,venues))}
function smallArenaAdPlans(id,options={}){switch(id){
case 'bowling':return [P(-10,5.8,-18.9,5.5,1.35),P(10,5.8,-18.9,5.5,1.35),P(-12.9,2.2,10,5,1.1,Math.PI/2)];
case 'basketball':return [P(-9,1,-6,4.8,1.1,Math.PI/2,.4),P(9,1,-6,4.8,1.1,-Math.PI/2,.4),P(6,3,-13.5,4.4,1.1)];
case 'badminton':case 'pickleball':return [P(-4.6,1,-3,4,1.0,Math.PI/2,.4),P(4.6,1,3,4,1.0,-Math.PI/2,.4),P(0,1.25,-9,5,1.25,0,.55)];
case 'tabletennis':return options.villa!==false?[P(-2.25,.68,-1.95,1.7,.42,Math.PI/2,.25),P(2.25,.68,1.95,1.7,.42,-Math.PI/2,.25)]:[P(-3,.82,0,2.2,.54,Math.PI/2,.4),P(3,.82,0,2.2,.54,-Math.PI/2,.4)];
case 'fencing':return [P(0,2.6,-3.5,6,1.1,0,.5),P(-10,1.3,2.6,4,1,Math.PI,.6)];
case 'rowing':return [P(-12.8,1.6,-10,5.5,1.2,Math.PI/2,.8),P(12.8,1.6,-48,5.5,1.2,-Math.PI/2,.8),P(-12.8,1.6,-160,5.5,1.2,Math.PI/2,.8)];
case 'sky':return [P(-4.8,-3.3,-11,3.8,.85),P(4.8,-3.3,-11,3.8,.85)];
case 'hunting':return [P(-10,1.7,-9,4,1.1,0,1),P(10,1.7,-9,4,1.1,0,1)];
case 'football':return [P(-8.8,1,-5,4.8,1,Math.PI/2,.4),P(8.8,1,-5,4.8,1,-Math.PI/2,.4),P(0,1.2,-11.2,5.5,1.1,0,.6)];
case 'baseball':return [P(-13,1.8,-15,5,1.25,0,.8),P(13,1.8,-15,5,1.25,0,.8)];
case 'fishing':return [P(-9,1.65,12,4,1,Math.PI,.8),P(9,1.65,12,4,1,Math.PI,.8)];
case 'skating':return [P(-7.75,1.8,-10,5,1,Math.PI/2,.4),P(7.75,1.8,-45,5,1,-Math.PI/2,.4),P(-7.75,1.8,-85,5,1,Math.PI/2,.4)];
case 'tennis':return [P(-7.5,1,-5,4.8,1,Math.PI/2,.4),P(7.5,1,5,4.8,1,-Math.PI/2,.4),P(0,1.2,-13,5,1.1,0,.5)];
case 'judo':return [P(-7.3,1,-3,3.6,1,Math.PI/2,.4),P(7.3,1,3,3.6,1,-Math.PI/2,.4),P(0,1.25,-7,4.5,1.1,0,.5)];
case 'curling':return [P(-6,1,-6,4,1,Math.PI/2,.4),P(6,1,-12,4,1,-Math.PI/2,.4)];
case 'volley':return [P(-11,1.4,7,4.5,1.05,Math.PI/2,.7),P(11,1.4,7,4.5,1.05,-Math.PI/2,.7)];
case 'golf':return [P(-1,2,0,4,1.1,0,1.35)];default:return []}}
export function arenaAdPlans(id,options={}){const p=smallArenaAdPlans(id,options);const big=(x,y,z,w,h,rot=0,post=0)=>({...P(x,y,z,w,h,rot,post,false),large:true});const walls={
 bowling:[big(0,8.4,-19.0,11,3.6)],
 basketball:[big(0,5,-16.2,9,3.1,0,3.4)],
 badminton:[big(0,4.0,-11.0,7,2.6,0,2.7)],
 pickleball:[big(0,4.0,-11.0,7,2.6,0,2.7)],
 tabletennis:options.villa===false?[big(0,3.8,-5.8,5.0,2.0,0,2.8)]:[],
 fencing:[big(0,6.1,-7.0,10,3.0,0,4.6)],
 rowing:[big(-17,5.0,-90,12,4.0,Math.PI/2,3)],
 hunting:[big(0,4.1,-15,8,3,0,2.6)],
 football:[big(0,5.7,-13,12,3.5,0,3.95)],
 baseball:[big(0,6.0,-22,12,4,0,4)],
 fishing:[big(-15,4.4,13,8,3,Math.PI,2.9)],
 skating:[big(0,5.0,-116,11,3.5,0,3.25)],
 tennis:[big(0,4.7,-16,10,3.0,0,3.2)],
 judo:[big(0,4.7,-10.5,9,2.8,0,3.3)],
 curling:[big(0,5,-23,10,3.2,0,3.4)],
 volley:[big(-16,5.6,0,10,3.4,Math.PI/2,3.9)]
 };if(id==='golf')return [big(0,4,0,9,3.2,0,2.4)];return [...p,...(walls[id]||[])]}
export function syncArenaAds(scene,id,time,options={}){let r=registry.get(scene);if(!r){r=build(scene,arenaAdPlans(id,options));registry.set(scene,r)}if(id==='golf'&&options.tee&&options.ground){const [x,z]=options.tee;const cup=options.cup||[x,z-1],dx=cup[0]-x,dz=cup[1]-z,L=Math.max(1,Math.hypot(dx,dz)),nx=dx/L,nz=dz/L;const px=x-nz*10-nx*3,pz=z+nx*10-nz*3;r.root.position.set(px,options.ground(px,pz),pz);r.root.rotation.y=Math.atan2(-nx,-nz)}updateAdWalls(r,time);return r}
