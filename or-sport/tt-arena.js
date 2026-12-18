// Adapted directly from ball/index.html (Valley-Volley indoor arena).
// Reuses the original hardwood, micro-surface and bevel geometry routines;
// tabletop gameplay stays in sports.js and all arena fixtures are non-colliding.
import * as THREE from 'three';
export function buildTableTennisArena(scene,renderer,stage){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function gymFloor(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');let s=1234;const rand=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};for(let x=0;x<1024;x+=32){for(let y=-128;y<1024;y+=256){let z=y+(x%64?128:0);g.fillStyle='hsl(33,40%,'+(58+rand()*12)+'%)';g.fillRect(x,z,32,256);g.strokeStyle='#84634b55';g.strokeRect(x,z,32,256);for(let k=0;k<10;k++){g.strokeStyle='rgba(93,61,37,'+(.025+rand()*.07)+')';g.beginPath();let xx=x+rand()*32;g.moveTo(xx,z);g.lineTo(xx+(rand()-.5)*3,z+256);g.stroke()}}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2.3,4.5);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return new THREE.MeshStandardMaterial({map:t,roughness:.49,metalness:.04})}
 function aaMicro(kind,repeatX=1,repeatY=1){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);let n=23129;const rnd=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,grain=(rnd()-.5)*(kind==='fabric'?30:46),pattern=kind==='fabric'?Math.sin(x*Math.PI*.5)*15+Math.sin(y*Math.PI*.5)*12:kind==='rubber'?Math.sin(x*1.7)*3+Math.cos(y*2.3)*4:Math.sin(x*.16+y*.11)*6;const v=clamp(128+grain+pattern,0,255);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(repeatX,repeatY);tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tx}
 function vvRounded(w,h,d,r=.025,steps=3){const x=w/2-r,y=h/2-r,z=d-2*r,shape=new THREE.Shape();shape.moveTo(-x,-y);shape.lineTo(x,-y);shape.lineTo(x,y);shape.lineTo(-x,y);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:Math.max(.001,z),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:steps,steps:1,curveSegments:1});geo.translate(0,0,-z/2);geo.computeVertexNormals();return geo}
 const group=new THREE.Group();group.name='VALLEY-VOLLEY / TABLE TENNIS ADAPTATION';stage.add(group);
 const mat=(color,roughness=.78,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const navy=mat(0x213349),wall=mat(0xc9c7be),steel=mat(0x777f89,.42,.55),dark=mat(0x172635,.62),wood=mat(0xbda17c),trim=mat(0xdce4e4),floor=gymFloor();
 const accent=mat(0x92b5c9,.45,.2),brass=mat(0xb49c70,.47,.4),black=mat(0x14202b),upperWall=mat(0x394c60,.85),lightStrip=new THREE.MeshBasicMaterial({color:0xd9e8ed});
 const arenaFloor=mat(0x304e65,.76);arenaFloor.bumpMap=aaMicro('rubber',8,16);arenaFloor.bumpScale=.009;
 const windowMat=new THREE.MeshBasicMaterial({color:0xc5d8e5}),glow=new THREE.MeshStandardMaterial({color:0xe7f2ff,emissive:0xd9edff,emissiveIntensity:1.6});
 const blue=mat(0x375887),red=mat(0x934846),metal=mat(0x65717b,.5,.5);
 const unit=new THREE.BoxGeometry(1,1,1),batches=new Map(),dummy=new THREE.Object3D();
 function batch(geo,m,x,y,z,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0){const key=geo.uuid+'/'+m.uuid;let b=batches.get(key);if(!b){b={geo,m,items:[]};batches.set(key,b)}b.items.push([x,y,z,sx,sy,sz,ry,rx,rz])}
 function box(w,h,d,x,y,z,m,ry=0){if(!m||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z))throw Error('Invalid arena box: '+[w,h,d,x,y,z].join(','));batch(unit,m,x,y,z,w,h,d,ry)}
 function rod(a,b,r,m){const delta=b.clone().sub(a);dummy.position.copy(a).add(b).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());const e=new THREE.Euler().setFromQuaternion(dummy.quaternion);batch(cylinder,m,dummy.position.x,dummy.position.y,dummy.position.z,r, a.distanceTo(b),r,e.y,e.x,e.z)}
 const cylinder=new THREE.CylinderGeometry(1,1,1,10);
 function plane(w,h,x,y,z,texture,rot=0){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false}));o.position.set(x,y,z);o.rotation.y=rot;group.add(o);return o}
 function texture(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return {c,g,t}}
 // Existing volleyball arena proportions adapted to a 14 x 7 m playing enclosure.
 box(17,.10,23,0,-.055,0,floor);box(7,.025,14,0,-.0125,0,arenaFloor);
 for(const s of [-1,1]){
  box(.025,.006,14,s*3.47,.003,0,trim);box(7,.006,.025,0,.003,s*6.97,trim);
  box(.35,6.5,23,s*8.65,3.25,0,wall);box(.39,1.30,23,s*8.40,.65,0,navy);
  box(17,6.5,.35,0,3.25,s*11.65,wall);box(17,1.30,.39,0,.65,s*11.42,navy);
  // Acoustic panels, brushed metal seams and architectural light rails.
  box(.12,1.28,22.8,s*8.30,5.86,0,upperWall);
  box(.08,.065,22.8,s*8.26,5.20,0,lightStrip);
  box(.05,.035,22.8,s*8.18,1.38,0,brass);
  box(16.6,1.16,.12,0,5.92,s*11.36,upperWall);
  box(16.6,.065,.08,0,5.26,s*11.27,lightStrip);
  for(let z=-10.5;z<11;z+=.52)box(.045,.94,.035,s*8.21,5.95,z,accent);
  for(let x=-7.5;x<=7.5;x+=.6)box(.035,.86,.045,x,5.94,s*11.27,accent);
  for(let z=-9;z<=9;z+=3.6){
   box(.39,5.8,.23,s*8.38,2.9,z,steel);box(.026,1.8,2.85,s*8.39,4.55,z+1.4,windowMat);
   for(let j=-1;j<=1;j++)box(.05,1.8,.05,s*8.36,4.55,z+1.4+j*.95,steel);
   box(.055,.055,2.85,s*8.36,4.55,z+1.4,steel);
   rod(V(s*8.30,5.25,z),V(s*7.45,6.22,z),.055,steel);
  }
  for(let i=-2;i<=2;i++){
   box(2.35,1.70,.036,i*3.05,4.55,s*11.39,windowMat);
   for(let j=-1;j<=1;j++)box(.045,1.70,.05,i*3.05+j*.78,4.55,s*11.35,steel);
  }
  for(let r=0;r<3;r++){const x=s*(4.8+r*1.08),y=.18+r*.38;box(1.10,y*2,18.3,x,y,0,wood);box(1.10,.055,18.3,x,y*2+.025,0,navy);}
  for(let i=0;i<12;i++){const z=-6.6+i*1.2;box(.035,.79,.035,s*3.86,.405,z,metal)}
  for(const y of [.30,.77])box(.035,.035,13.6,s*3.86,y,0,metal);
 }
 // Roof trusses and suspended LED banks: shared Valley-Volley architectural vocabulary.
 box(17.4,.18,23.5,0,6.55,0,upperWall);
 for(let z=-10;z<=10;z+=4){box(17.1,.15,.20,0,6.20,z,steel);for(let x=-7.5;x<7.5;x+=1.5){rod(V(x,6.12,z),V(x+.75,6.50,z),.031,steel);rod(V(x+.75,6.50,z),V(x+1.5,6.12,z),.031,steel)}}
 for(const x of [-3.3,3.3])for(const z of [-6,0,6]){
  box(1.8,.12,.58,x,5.86,z,dark);box(1.65,.022,.46,x,5.785,z,glow);
  for(const dx of [-.65,.65])rod(V(x+dx,5.92,z),V(x+dx,6.24,z),.019,metal);
  for(let i=0;i<9;i++)box(.012,.03,.45,x-.70+i*.175,5.77,z,trim);
 }
 const fill=new THREE.DirectionalLight(0xd9edff,1.15);fill.position.set(4,7,-4);scene.add(fill);const rim=new THREE.DirectionalLight(0xffead1,.42);rim.position.set(-5,6,1);scene.add(rim);
 scene.background=new THREE.Color(0xe5dfd1);scene.fog=new THREE.Fog(0xe5dfd1,25,65);
 // Court surrounds, brand LED panels and symmetric rear scoreboards for end changes.
 const brand=texture(768,140,(g,w,h)=>{g.fillStyle='#233c58';g.fillRect(0,0,w,h);g.strokeStyle='#7f9ba9';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#f3f5ed';g.font='italic 900 49px Arial';g.textAlign='center';g.fillText('OR-SPORT',w/2,61);g.font='bold 21px Arial';g.fillText('TABLE TENNIS · WORLD SERIES',w/2,105)}).t;
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){const z=-5.9+i*2.35;box(.07,.68,2.24,s*3.50,.35,z,navy);plane(2.16,.57,s*3.455,.35,z,brand,-s*Math.PI/2)}
  for(const x of [-2.25,0,2.25]){box(2.14,.68,.07,x,.35,s*7.06,navy);plane(2.06,.57,x,.35,s*7.015,brand,s===1?Math.PI:0)}
 }
 // Low 45-degree courtside advertising curtains, facing the court.
 const adMaterials=[['OR-SPORT','WORLD TABLE TENNIS','#183347','#e4eff3'],['ORCHID','SPORTS DIVISION','#203c38','#cbe5ce'],['OR-AD','DISCOVER MORE SPORTS','#333d56','#e6d4ab'],['SPORTS CITY','PLAY THE WORLD','#253e60','#d5e4f7']].map(([name,sub,bg,fg])=>{const map=texture(768,220,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.globalAlpha=.22;for(let j=0;j<8;j++){g.beginPath();g.moveTo(560+j*35,0);g.lineTo(440+j*35,h);g.stroke()}g.globalAlpha=1;g.fillStyle=fg;g.fillRect(22,24,6,h-48);g.font='italic 800 76px Arial';g.fillText(name,48,106);g.font='600 28px Arial';g.fillText(sub,51,154);g.font='600 16px Arial';g.fillText('OR-AD / HOUSE PROMOTION',51,188)}).t;return new THREE.MeshBasicMaterial({map,toneMapped:false})});
 const adFaces=[],adGeo=new THREE.PlaneGeometry(1,1),adFrameGeo=new THREE.BoxGeometry(1,1,1);let adPhase=-1;
 function curtain(x,z,yaw,w,index){const root=new THREE.Group();root.name='OR-AD / 45 DEGREE';root.position.set(x,.34,z);root.rotation.y=yaw;group.add(root);const incline=new THREE.Group();incline.rotation.x=-Math.PI/4;root.add(incline);
 const backing=new THREE.Mesh(adFrameGeo,dark);backing.scale.set(w+.065,.64,.055);incline.add(backing);
 const face=new THREE.Mesh(adGeo,adMaterials[index%4]);face.scale.set(w,.58,1);face.position.z=.031;incline.add(face);adFaces.push({face,index});
 for(const side of [-1,1]){const leg=new THREE.Mesh(adFrameGeo,metal);leg.scale.set(.047,.35,.06);leg.position.set(side*w*.40,-.16,-.16);root.add(leg);const foot=new THREE.Mesh(adFrameGeo,dark);foot.scale.set(.19,.045,.46);foot.position.set(side*w*.40,-.31,-.13);root.add(foot)}
 }
 let adIndex=0;for(const s of [-1,1]){for(const z of [-4.7,-3.1,-1.5,.1,1.7,3.3,4.9])curtain(s*3.15,z,-s*Math.PI/2,1.43,adIndex++);for(const x of [-2.30,-.77,.77,2.30])curtain(x,s*4.85,s===1?Math.PI:0,1.39,adIndex++)}
 function updateCurtains(t){const p=Math.floor(t/8);if(p===adPhase)return;adPhase=p;for(const a of adFaces)a.face.material=adMaterials[(a.index+p)%adMaterials.length]}
 const scoreTex=texture(1024,320,()=>{});let scoreKey='';
 for(const s of [-1,1]){
  box(4.8,1.49,.18,0,3.84,s*9.55,dark);plane(4.66,1.35,0,3.84,s*9.45,scoreTex.t,s===1?Math.PI:0);
  for(const x of [-2.1,2.1])rod(V(x,0,s*9.55),V(x,3.2,s*9.55),.045,steel);
 }
 // Use the original bevel geometry for individually contoured, instanced seats.
 const seatGeo=vvRounded(.49,.085,.47,.025,2),backGeo=vvRounded(.48,.38,.075,.03,2);
 const heads=new THREE.SphereGeometry(1,12,8),body=new THREE.CapsuleGeometry(1,1,3,8),pants=mat(0x30394a);
 const skins=[0xe3b494,0xc68e69,0xefc6a7,0xa97658].map(c=>mat(c)),shirts=[0x6c8299,0xd6c7b2,0x6c8270,0x454857,0xb68175,0x54697b,0xd2d6d6,0x886b54].map(c=>mat(c)),hairs=[0x28252a,0x4b352a,0x242a34,0x776251].map(c=>mat(c));
 const mobile=matchMedia('(pointer:coarse)').matches,rows=mobile?2:3,per=mobile?14:20;
 let i=0;function fan(x,y,z,yaw,m){const sn=Math.sin(yaw),cs=Math.cos(yaw);const at=(a,b,c)=>[x+a*cs+c*sn,y+b,z-a*sn+c*cs];let p=at(0,.43,0);batch(seatGeo,m,...p,1,1,1,yaw);p=at(0,.65,-.25);batch(backGeo,m,...p,1,1,1,yaw);for(const a of [-.19,.19]){p=at(a,.21,-.12);batch(cylinder,metal,...p,.022,.42,.022,yaw)}
 if(i++%9===0)return;const sm=skins[i%4],shirt=shirts[i%8],hair=hairs[i%4];p=at(0,1.01,-.02);batch(heads,sm,...p,.13,.16,.13,yaw);p=at(0,1.09,-.035);batch(heads,hair,...p,.135,.09,.135,yaw);
 p=at(0,.72,-.03);batch(body,shirt,...p,.16,.12,.10,yaw);for(const a of [-.11,.11]){p=at(a,.48,.14);batch(body,pants,...p,.067,.10,.065,yaw,Math.PI/2);p=at(a,.27,.24);batch(body,pants,...p,.055,.10,.06,yaw);p=at(a,.12,.29);batch(heads,dark,...p,.06,.045,.12,yaw)}
 }
 for(const s of [-1,1])for(let r=0;r<rows;r++)for(let k=0;k<per;k++)fan(s*(4.8+r*1.08),.36+r*.76,-8.2+k*16.4/(per-1),-s*Math.PI/2,s===1?blue:red);
 // Tournament signage: floor markings and photographer/staff lanes.
 const floorLogo=texture(1024,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.textAlign='center';g.fillStyle='#d9e7ec';g.font='italic 900 108px Arial';g.fillText('OR-SPORT',w/2,115);g.font='700 34px Arial';g.fillStyle='#b9cfda';g.fillText('WORLD TABLE TENNIS  /  COURT 01',w/2,177)}).t;
 for(const s of [-1,1]){const logo=plane(2.65,.66,0,.006,s*3.75,floorLogo);logo.rotation.set(-Math.PI/2,0,s===1?0:Math.PI);logo.material.depthWrite=false;box(.035,.006,5.0,s*2.83,.004,0,accent);box(.035,.006,5.0,s*3.13,.004,0,accent)}
 // Umpire control desk and unused seat behind a marked walking lane.
 const judgeX=-2.95;box(.78,.055,.52,judgeX,.80,0,wood);for(const x of [-.30,.30])for(const z of [-.18,.18])rod(V(judgeX+x,.02,z),V(judgeX+x,.77,z),.026,steel);
 box(.34,.047,.22,judgeX,.853,.02,dark);box(.36,.022,.14,judgeX,.888,-.015,accent);
 const deskLabel=texture(512,128,(g,w,h)=>{g.fillStyle='#142638';g.fillRect(0,0,w,h);g.fillStyle='#eff4f5';g.textAlign='center';g.font='700 56px Arial';g.fillText('UMPIRE',w/2,83)}).t;
 plane(.65,.16,judgeX,.65,.272,deskLabel);
 // Two actual 16:9 monitors, one visible from either end of the table.
 const feedPanels=[],screenGroups=[];
 const liveBadge=texture(512,64,(g,w,h)=>{g.fillStyle='#101d2a';g.fillRect(0,0,w,h);g.fillStyle='#d04845';g.beginPath();g.arc(24,32,9,0,Math.PI*2);g.fill();g.fillStyle='#eaf2f4';g.textAlign='left';g.font='700 25px Arial';g.fillText('LIVE  /  SIDE CAMERA',44,41);g.textAlign='right';g.font='700 17px Arial';g.fillText('OR-SPORT TV',495,39)}).t;
 for(const s of [-1,1]){
  const root=new THREE.Group();root.name='LIVE BROADCAST MONITOR';group.add(root);root.position.set(0,2.85,s*5.35);root.rotation.y=s===1?Math.PI:0;screenGroups.push(root);
  function part(w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o}
  part(3.08,1.90,.19,0,0,0,black);part(3.03,.036,.018,0,-.91,.107,brass);
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(2.92,1.6425),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:true}));screen.position.set(0,.035,.102);root.add(screen);feedPanels.push(screen);
  const label=new THREE.Mesh(new THREE.PlaneGeometry(2.92,.17),new THREE.MeshBasicMaterial({map:liveBadge,toneMapped:false}));label.position.set(0,-.827,.109);root.add(label);
  for(const x of [-1.23,1.23]){part(.075,1.92,.075,x,-1.91,-.06,steel);part(.40,.07,.58,x,-2.81,0,dark)}
 }

 // Broadcast camera and equipment carts, adapted from volleyball's sideline props.
 for(const s of [-1,1]){
  const x=s*3.0,z=s*6.12;for(let j=0;j<3;j++){const angle=j*2*Math.PI/3;rod(V(x+Math.cos(angle)*.42,.04,z+Math.sin(angle)*.42),V(x,1.22,z),.023,steel)}
  box(.24,.26,.44,x,1.42,z,dark,Math.atan2(-x,-z));const d=V(-x,0,-z).normalize();rod(V(x,1.42,z),V(x+d.x*.36,1.42,z+d.z*.36),.096,dark);
  box(.62,.51,.46,s*4.05,.34,s*7.8,dark);box(.67,.055,.51,s*4.05,.62,s*7.8,trim);
 }
 // Low-poly but articulated official, with tailored uniform, face, badge
 // and shoes. Only two actors are animated; arena architecture stays instanced.
 const rigGeo={sphere:new THREE.SphereGeometry(1,18,12),capsule:new THREE.CapsuleGeometry(1,1,6,12),limb:new THREE.CylinderGeometry(1,1,1,12),cube:new THREE.BoxGeometry(1,1,1)};
 const uniform=mat(0x243548,.83),white=mat(0xecebe4,.76),skin=mat(0xd9a989,.76),hair=mat(0x302a27),shoe=mat(0x20252b),eye=mat(0x1e2730),shirt=mat(0x92b4c6,.75),playerPants=mat(0x25364b);
 function actor(name,official){const root=new THREE.Group();root.name=name;group.add(root);const torsoGroup=new THREE.Group(),headGroup=new THREE.Group();root.add(torsoGroup);torsoGroup.add(headGroup);
  function obj(geo,m,x,y,z,sx,sy,sz,parent=root){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
  obj(rigGeo.capsule,official?uniform:shirt,0,1.25,0,.205,.145,.118,torsoGroup);
  obj(rigGeo.sphere,official?uniform:shirt,0,1.46,0,.215,.10,.12,torsoGroup);
  obj(rigGeo.sphere,skin,0,1.54,0,.072,.078,.071,torsoGroup);
  headGroup.position.set(0,1.69,0);
  obj(rigGeo.sphere,skin,0,0,0,.116,.151,.111,headGroup);obj(rigGeo.sphere,hair,0,.073,-.027,.121,.089,.114,headGroup);
  for(const s of [-1,1]){obj(rigGeo.sphere,skin,s*.116,-.012,0,.024,.037,.024,headGroup);obj(rigGeo.sphere,eye,s*.042,.018,.101,.012,.009,.007,headGroup)}
  obj(rigGeo.sphere,skin,0,-.021,.108,.023,.036,.024,headGroup);
  if(official){obj(rigGeo.cube,white,-.065,1.39,.118,.053,.065,.008,torsoGroup);obj(rigGeo.cube,brass,.074,1.39,.123,.041,.04,.012,torsoGroup);obj(rigGeo.cube,accent,0,1.26,.121,.028,.19,.011,torsoGroup);obj(rigGeo.cube,white,0,1.12,.131,.075,.098,.009,torsoGroup)}
  const legs=[],arms=[];for(const s of [-1,1]){const thigh=obj(rigGeo.limb,official?uniform:playerPants,0,0,0,.082,1,.082),shin=obj(rigGeo.limb,official?uniform:skin,0,0,0,.061,1,.061),foot=obj(rigGeo.sphere,shoe,0,0,0,.087,.054,.155);legs.push({s,thigh,shin,foot});
   const upper=obj(rigGeo.limb,official?uniform:shirt,0,0,0,.054,1,.054),lower=obj(rigGeo.limb,skin,0,0,0,.042,1,.042),palm=obj(rigGeo.sphere,skin,0,0,0,.047,.066,.032);arms.push({s,upper,lower,palm})}
  function bone(o,a,b){const d=b.clone().sub(a);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.y=Math.max(.001,d.length());o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
  function pose(t,speed,look,grip){const stride=Math.min(1,Math.abs(speed)/2.2),cycle=t*9;torsoGroup.position.y=Math.abs(Math.sin(cycle))*stride*.026;torsoGroup.rotation.z=-clamp(speed*.025,-.11,.11);headGroup.rotation.y=clamp(look,-.75,.75);
   for(const l of legs){const a=Math.sin(cycle+(l.s===1?Math.PI:0))*stride,h=V(l.s*.09,1.02,0),k=V(l.s*.10,.57,a*.13),f=V(l.s*.105,.07+Math.max(0,a)*.085,a*.23);bone(l.thigh,h,k);bone(l.shin,k,f);l.foot.position.copy(f).add(V(0,-.015,.06))}
   for(const arm of arms){const s=arm.s,sh=V(s*.215,1.45,0),el=V(s*.26,1.18,.07+Math.sin(cycle+s)*stride*.07),ha=V(s*.25,1.01,.15+Math.sin(cycle+s)*stride*.12);if(grip&&s===1){ha.copy(grip);el.copy(sh).lerp(ha,.52).add(V(.09,-.10,.015))}else if(official){el.z=.14;ha.set(s*.16,1.19,.24)}bone(arm.upper,sh,el);bone(arm.lower,el,ha);arm.palm.position.copy(ha)}
  }
  pose(0,0,0,null);return {root,pose}
 }
 const referee=actor('OR-SPORT / MOBILE UMPIRE',true);referee.root.position.set(-2.32,0,0);
 const broadcastPlayer=actor('OR-SPORT / BROADCAST PLAYER',false);
 // Broadcast-only actor: the first-person game camera never sees the body.
 broadcastPlayer.root.traverse(o=>o.layers.set(2));broadcastPlayer.root.visible=false;
 let chosenAvatar=null;
 function setPlayerAvatar(avatar){if(!avatar?.visual)return false;chosenAvatar?.dispose?.();chosenAvatar=avatar;group.add(avatar.visual);avatar.visual.traverse(o=>{o.layers.set(2);if(o.isMesh)o.castShadow=false});avatar.visual.visible=false;broadcastPlayer.root.visible=false;return true}
 function playerRoot(){return chosenAvatar?.visual||broadcastPlayer.root}
 function posePlayer(state,time){const root=playerRoot();root.position.copy(state.player);root.rotation.y=state.yaw;root.updateMatrixWorld(true);if(chosenAvatar){chosenAvatar.update(state.pose||{motionX:state.playerSpeed||0,motionZ:0,act:0,jump:0,tableTennis:{swing:0,serve:false}},time);root.updateMatrixWorld(true);if(state.grip){const delta=state.grip.clone().sub(chosenAvatar.grip());delta.y=0;const len=delta.length();if(len>.001)root.position.addScaledVector(delta,Math.min(1,.24/len))}root.updateMatrixWorld(true)}else{const grip=state.grip?root.worldToLocal(state.grip.clone()):null;broadcastPlayer.pose(time,state.playerSpeed||0,0,grip)}return root}
 const compact=matchMedia('(pointer:coarse)').matches;let judgeClock=0,judgeZ=0,feedClock=1,feedDisabled=false,target=null,sideCamera=null;
 try{target=new THREE.WebGLRenderTarget(compact?480:640,compact?270:360,{depthBuffer:true,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});target.texture.colorSpace=THREE.LinearSRGBColorSpace;
  sideCamera=new THREE.PerspectiveCamera(44,16/9,.1,45);sideCamera.position.set(4.9,2.42,.15);sideCamera.lookAt(0,.98,0);sideCamera.layers.enable(2);for(const panel of feedPanels){panel.material.map=target.texture;panel.material.needsUpdate=true}
 }catch(e){feedDisabled=true;console.warn('Broadcast unavailable',e)}
 function setReplayActor(state){const root=playerRoot();if(!state){root.visible=false;return}posePlayer(state,state.time||0).visible=true}
 function updateLive(dt,state){
  if(!state||!state.ball)return;judgeClock+=dt;updateCurtains(judgeClock);const p=state.ball;
  const desired=state.phase==='flight'||state.phase==='toss'?clamp(p.z*.84,-2.8,2.8):0,prev=judgeZ;
  judgeZ+=clamp(desired-judgeZ,-dt*2.6,dt*2.6);referee.root.position.set(-2.32,0,judgeZ);
  referee.root.rotation.y=Math.PI/2;const headTurn=clamp(-Math.atan2(p.z-judgeZ,Math.max(.4,p.x+2.32)),-.85,.85);referee.pose(judgeClock,(judgeZ-prev)/Math.max(.001,dt),headTurn,null);
  if(feedDisabled||!target||!sideCamera)return;feedClock+=dt;
  if(feedClock<(compact?1/12:1/18))return;feedClock=0;
  const actorRoot=posePlayer(state,judgeClock);
  const oldTarget=renderer.getRenderTarget(),oldShadow=renderer.shadowMap.autoUpdate,oldXR=renderer.xr.enabled,oldAutoClear=renderer.autoClear;
  try{
   // Do not render a screen into its own texture (recursive feedback).
   for(const g of screenGroups)g.visible=false;actorRoot.visible=true;renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,sideCamera);
  }catch(e){feedDisabled=true;console.warn('Broadcast render disabled',e);for(const screen of feedPanels){screen.material.map=scoreTex.t;screen.material.needsUpdate=true}}
  finally{renderer.setRenderTarget(oldTarget);renderer.shadowMap.autoUpdate=oldShadow;renderer.xr.enabled=oldXR;renderer.autoClear=oldAutoClear;actorRoot.visible=false;for(const g of screenGroups)g.visible=true}
 }
 for(const {geo,m,items} of batches.values()){const inst=new THREE.InstancedMesh(geo,m,items.length);for(let j=0;j<items.length;j++){const [x,y,z,sx,sy,sz,ry,rx,rz]=items[j];dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix)}inst.instanceMatrix.needsUpdate=true;inst.receiveShadow=true;inst.castShadow=false;inst.computeBoundingSphere();group.add(inst)}
 function updateScore(score,game,event){const key=score+'/'+game+'/'+event;if(key===scoreKey)return;scoreKey=key;const g=scoreTex.g;g.fillStyle='#102235';g.fillRect(0,0,1024,320);g.strokeStyle='#648b9a';g.strokeRect(9,9,1006,302);g.fillStyle='#b7cbd5';g.font='bold 26px Arial';g.textAlign='center';g.fillText('OR-SPORT / TABLE TENNIS',512,44);g.fillStyle='#dce6ec';g.font='bold 30px Arial';g.fillText('YOU',215,91);g.fillText('AI',809,91);g.fillStyle='#f4f7ed';g.font='bold 113px Arial';g.fillText(score,512,210);g.font='bold 27px Arial';g.fillStyle='#b9dba8';g.fillText('GAME '+game+'  ·  '+event,512,276);scoreTex.t.needsUpdate=true}
 updateScore('0 : 0',1,'READY');if(feedDisabled)for(const screen of feedPanels){screen.material.map=scoreTex.t;screen.material.needsUpdate=true}return {group,updateScore,updateLive,setReplayActor,setPlayerAvatar,adCount:adFaces.length,instances:[...batches.values()].reduce((n,b)=>n+b.items.length,0),batches:batches.size};
}
