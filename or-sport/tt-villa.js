// Adapted directly from ball/index.html (Valley-Volley indoor arena).
// Reuses the original hardwood, micro-surface and bevel geometry routines;
// tabletop gameplay stays in sports.js and all arena fixtures are non-colliding.
import * as THREE from 'three';
export function buildVillaArena(scene,renderer,stage){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function gymFloor(){const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');let s=1234;const rand=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};for(let x=0;x<1024;x+=32){for(let y=-128;y<1024;y+=256){let z=y+(x%64?128:0);g.fillStyle='hsl(33,40%,'+(58+rand()*12)+'%)';g.fillRect(x,z,32,256);g.strokeStyle='#84634b55';g.strokeRect(x,z,32,256);for(let k=0;k<10;k++){g.strokeStyle='rgba(93,61,37,'+(.025+rand()*.07)+')';g.beginPath();let xx=x+rand()*32;g.moveTo(xx,z);g.lineTo(xx+(rand()-.5)*3,z+256);g.stroke()}}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2.3,4.5);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return new THREE.MeshStandardMaterial({map:t,roughness:.49,metalness:.04})}
 function aaMicro(kind,repeatX=1,repeatY=1){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);let n=23129;const rnd=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,grain=(rnd()-.5)*(kind==='fabric'?30:46),pattern=kind==='fabric'?Math.sin(x*Math.PI*.5)*15+Math.sin(y*Math.PI*.5)*12:kind==='rubber'?Math.sin(x*1.7)*3+Math.cos(y*2.3)*4:Math.sin(x*.16+y*.11)*6;const v=clamp(128+grain+pattern,0,255);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(repeatX,repeatY);tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tx}
 function vvRounded(w,h,d,r=.025,steps=3){const x=w/2-r,y=h/2-r,z=d-2*r,shape=new THREE.Shape();shape.moveTo(-x,-y);shape.lineTo(x,-y);shape.lineTo(x,y);shape.lineTo(-x,y);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:Math.max(.001,z),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:steps,steps:1,curveSegments:1});geo.translate(0,0,-z/2);geo.computeVertexNormals();return geo}
 const group=new THREE.Group();group.name='OR-SPORT / VILLA TERRACE';stage.add(group);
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
 // Reference: contemporary covered terrace, warm limestone and black framed glazing.
 let seed=49317;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const limestone=texture(512,512,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=(rand()-.5)*13+Math.sin(x*.022+y*.031)*2.5+Math.sin(y*.11)*1.8;im.data[i]=169+v;im.data[i+1]=154+v;im.data[i+2]=137+v;im.data[i+3]=255}g.putImageData(im,0,0)}).t;
 limestone.wrapS=limestone.wrapT=THREE.RepeatWrapping;limestone.repeat.set(6,9);limestone.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const stone=new THREE.MeshStandardMaterial({map:limestone,roughness:.81,bumpMap:aaMicro('stone',5,7),bumpScale:.014});
 const plaster=mat(0xc8bfb0,.9),soffit=mat(0xb6a48f,.83),frame=mat(0x252624,.39,.42),grout=mat(0x82766a,.96),warmLED=new THREE.MeshBasicMaterial({color:0xffe0a4,toneMapped:false});
 const walnutTex=texture(256,512,(g,w,h)=>{g.fillStyle='#77513a';g.fillRect(0,0,w,h);for(let i=0;i<360;i++){let x=rand()*w;g.strokeStyle=i%3?'rgba(35,22,15,.16)':'rgba(206,159,113,.17)';g.lineWidth=.3+rand()*2.2;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rand()*8,h*.35,x-rand()*8,h*.7,x+rand()*4,h);g.stroke()}}).t;
 walnutTex.wrapS=walnutTex.wrapT=THREE.RepeatWrapping;const walnut=new THREE.MeshStandardMaterial({map:walnutTex,roughness:.68});
 const walnutDark=mat(0x513825,.78),linen=mat(0xc1bab0,.92),linenDark=mat(0x666b68,.95),soil=mat(0x4b4232,.95),leafM=[0x31472d,0x425b35,0x5b723d,0x73844b,0x273f29].map(x=>mat(x,.91)),grass=mat(0x486039,.96),bark=mat(0x6e543c,.96);
 const turf=texture(256,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const q=rand()*22-11;im.data.set([62+q,87+q,43+q,255],i*4)}g.putImageData(im,0,0)}).t;turf.wrapS=turf.wrapT=THREE.RepeatWrapping;turf.repeat.set(14,16);grass.map=turf;
 // Stone terrace: continuous surface with thin real grout seams, no coplanar layers.
 box(8.5,.12,12.2,0,-.06,0,stone);
 for(let x=-4;x<=4;x+=1)box(.009,.002,12.19,x,.001,0,grout);
 for(let z=-5.5;z<=5.5;z+=1.1)box(8.49,.002,.009,0,.001,z,grout);
 box(22,.15,22,0,-.175,0,grass);
 box(3.1,.13,12,-5.8,-.095,0,grass);box(3.1,.13,12,5.8,-.095,0,grass);
 // Main house volume beyond the court. Real interior behind translucent panes.
 box(9.9,.20,4.9,0,.02,-8.40,stone);box(9.9,3.28,.18,0,1.64,-10.84,plaster);
 box(.24,3.28,4.9,-4.85,1.64,-8.40,plaster);box(.24,3.28,4.9,4.85,1.64,-8.40,plaster);
 box(10.1,.30,5.0,0,3.36,-8.43,plaster);
 box(10.1,.30,11.5,0,3.48,-.25,soffit);box(10.1,.17,.18,0,3.52,5.48,frame);
 box(.34,3.34,.44,-4.63,1.67,-5.79,plaster);box(.36,3.34,.44,4.63,1.67,-5.79,plaster);
 box(10,.21,.42,0,3.19,-5.81,plaster);
 // Black framed sliding glass frontage; thin glazing allows warm room details to show.
 const glass=new THREE.MeshPhysicalMaterial({color:0xb9c8c0,transparent:true,opacity:.13,roughness:.18,metalness:.08,depthWrite:false,side:THREE.DoubleSide});
 for(let j=0;j<5;j++){const x=-3.66+j*1.43;const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.36,2.64),glass);panel.position.set(x,1.44,-5.76);group.add(panel);box(.063,2.82,.09,x-.715,1.44,-5.69,frame);box(1.43,.063,.09,x,.07,-5.69,frame);box(1.43,.064,.09,x,2.82,-5.69,frame);if(j===1||j===3)box(.035,.26,.05,x+.56,1.10,-5.62,frame)}
 box(.063,2.82,.09,2.775,1.44,-5.69,frame);
 // Vertical timber wall with discrete warm up/down sconces.
 box(1.86,3.12,.20,3.72,1.56,-5.77,walnutDark);
 for(let x=2.86;x<4.62;x+=.105)box(.077,3.10,.055,x,1.56,-5.64,walnut);
 box(.19,.27,.13,3.74,1.89,-5.52,frame);box(.13,.035,.12,3.74,2.04,-5.51,warmLED);box(.13,.035,.12,3.74,1.74,-5.51,warmLED);
 for(const x of [-3,0,3])for(const z of [-4.2,-.3,3.4]){batch(cylinder,frame,x,3.315,z,.12,.024,.12);batch(cylinder,warmLED,x,3.296,z,.086,.013,.086)}
 // Kitchen cabinetry, island, dining furniture and pendant lighting behind glass.
 box(6.2,.88,.62,.65,.53,-10.38,walnut);box(6.3,.07,.68,.65,1.00,-10.38,stone);
 box(5.5,.85,.38,.95,2.31,-10.45,walnutDark);box(5.3,.035,.08,.95,1.86,-10.22,warmLED);
 for(let x=-1.7;x<=3.8;x+=.63)box(.011,.78,.006,x,2.31,-10.25,frame);
 box(2.05,.07,.96,-.55,.91,-8.22,walnut);for(const x of [-1.42,.32])for(const z of [-8.57,-7.87])box(.065,.86,.065,x,.46,z,frame);
 for(const x of [-1.24,-.55,.14])for(const s of [-1,1]){const z=-8.22+s*.85;box(.44,.06,.43,x,.49,z,linenDark);box(.43,.44,.07,x,.74,z+s*.19,linenDark);for(const dx of [-.17,.17])for(const dz of [-.17,.17])box(.035,.44,.035,x+dx,.25,z+dz,frame)}
 const shadeGeo=new THREE.ConeGeometry(.24,.22,24,1,true);for(const x of [-1.15,.07]){rod(V(x,3.2,-8.22),V(x,2.23,-8.22),.009,frame);batch(shadeGeo,frame,x,2.18,-8.22,1,1,1);batch(cylinder,warmLED,x,2.065,-8.22,.18,.012,.18)}
 // Side lounge patio with a low upholstered sofa, cushions and coffee table.
 box(2.65,.10,1.85,-5.55,.025,-4.2,stone);box(2.36,.36,.79,-5.55,.28,-4.63,plaster);
 box(2.25,.18,.67,-5.55,.53,-4.57,linen);box(2.25,.43,.17,-5.55,.72,-4.94,linenDark);
 for(let j=0;j<4;j++){const x=-6.32+j*.51;const g=vvRounded(.43,.36,.16,.045,2);batch(g,j%3===0?linenDark:linen,x,.77,-4.79,1,1,1,0,-.16)}
 box(1.12,.065,.60,-5.55,.40,-3.55,walnut);for(const x of [-5.96,-5.14])for(const z of [-3.74,-3.36])box(.043,.38,.043,x,.19,z,frame);
 // Grass islands, stepping stones and planting beds with branching trees.
 for(let j=0;j<5;j++)box(.80,.05,.54,-5.2,-.005,-1.8+j*1.05,stone);
 box(1.20,.09,4.3,-4.80,.014,-3.55,soil);box(1.02,.09,3.0,4.78,.014,-3.64,soil);
 const ellipsoid=new THREE.SphereGeometry(1,8,5),leafGeo=new THREE.SphereGeometry(1,6,4),potGeo=new THREE.CylinderGeometry(1,.78,1,20);
 function shrub(x,z,scale=1){for(let k=0;k<16;k++){const a=k*2.39996,r=.23*Math.sqrt(rand())*scale;const m=leafM[k%leafM.length];batch(leafGeo,m,x+Math.cos(a)*r,.12+rand()*.26*scale,z+Math.sin(a)*r,.10*scale,.21*scale,.045*scale,a,0,(rand()-.5)*1.1)}}
 function tree(x,z,h){const trunk=V(x,.03,z),top=V(x+.15,h*.66,z-.08);rod(trunk,top,.066,bark);for(let j=0;j<7;j++){const a=j*2.39996,tip=V(x+Math.cos(a)*h*.27,h*(.60+rand()*.36),z+Math.sin(a)*h*.25);rod(V(x+.07,h*(.28+rand()*.24),z),tip,.023,bark);for(let k=0;k<17;k++){const q=rand()*Math.PI*2,r=rand()*.45;batch(ellipsoid,leafM[k%5],tip.x+Math.cos(q)*r,tip.y+(rand()-.38)*.53,tip.z+Math.sin(q)*r,.19+rand()*.14,.12+rand()*.12,.13+rand()*.13,q,0,rand()*.7)}}}
 tree(-6.6,-5.1,3.05);tree(-6.7,2.7,3.5);tree(6.0,-5.0,2.9);tree(6.4,3.8,3.3);
 for(let j=0;j<12;j++){shrub(-4.72,-5.4+j*.37,.78+rand()*.65);shrub(4.78,-5.0+j*.35,.65+rand()*.5)}
 for(let j=0;j<20;j++){const z=-9+j*.93;batch(ellipsoid,leafM[j%3],-8.0,.70,z,.62,.83,.67);batch(ellipsoid,leafM[(j+1)%3],8.0,.70,z,.62,.83,.67)}
 for(const x of [-3.85,3.91]){batch(potGeo,frame,x,.27,-5.11,.29,.54,.29);batch(cylinder,soil,x,.54,-5.11,.26,.022,.26);for(let j=0;j<22;j++){const a=j*2.39996;const rr=.14+rand()*.27;rod(V(x,.55,-5.11),V(x+Math.cos(a)*rr,.9+rand()*.55,-5.11+Math.sin(a)*rr),.012,bark);batch(leafGeo,leafM[j%5],x+Math.cos(a)*rr,1.04+rand()*.35,-5.11+Math.sin(a)*rr,.08,.15,.045,a,0,.5)}}
 for(const x of [-6.4,6.1])for(const z of [-4.7,2.7]){box(.16,.09,.16,x,.02,z,frame);batch(cylinder,warmLED,x,.078,z,.064,.016,.064)}
 // Evening light: warm house interior, cool open garden; no additional shadow maps.
 scene.background=new THREE.Color(0xadb8bf);scene.fog=new THREE.Fog(0xadb8bf,18,52);
 for(const o of scene.children){if(o.isDirectionalLight){o.intensity=1.65;o.color.setHex(0xffecd5)}if(o.isHemisphereLight){o.intensity=1.48;o.color.setHex(0xdde7f3);o.groundColor.setHex(0x8e775d)}}
 const fill=new THREE.DirectionalLight(0xc4d8ec,.50);fill.position.set(-7,5,2);scene.add(fill);
 for(const [x,y,z,power,range] of [[0,2.65,-8.5,32,7],[3.74,1.89,-5.32,9,3.2],[-5.8,.35,-4.9,8,3.4]]){const lamp=new THREE.PointLight(0xffc47d,power,range,2);lamp.position.set(x,y,z);scene.add(lamp)}
 // Discreet wall-side television screens rather than stadium jumbotrons.
 const scoreTex=texture(1024,320,()=>{});let scoreKey='';const feedPanels=[],screenGroups=[];
 const liveBadge=texture(512,64,(g,w,h)=>{g.fillStyle='#242421';g.fillRect(0,0,w,h);g.fillStyle='#e05148';g.beginPath();g.arc(23,32,8,0,Math.PI*2);g.fill();g.fillStyle='#f3efe6';g.font='700 23px Arial';g.fillText('LIVE  /  OR-SPORT TV',42,40)}).t;
 for(const s of [-1,1]){const root=new THREE.Group();root.name='LIVE BROADCAST MONITOR';group.add(root);root.position.set(s*3.05,1.83,s*4.65);root.rotation.y=s===1?Math.PI:0;screenGroups.push(root);
 function part(w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o}
 part(1.74,1.10,.075,0,0,0,frame);const screen=new THREE.Mesh(new THREE.PlaneGeometry(1.65,.928),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:true}));screen.position.set(0,.036,.044);root.add(screen);feedPanels.push(screen);
 const label=new THREE.Mesh(new THREE.PlaneGeometry(1.65,.12),new THREE.MeshBasicMaterial({map:liveBadge,toneMapped:false}));label.position.set(0,-.489,.047);root.add(label);part(.07,1.30,.08,0,-1.19,0,frame);part(.62,.055,.37,0,-1.80,0,frame)}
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
 const compact=matchMedia('(pointer:coarse)').matches;let judgeClock=0,judgeZ=0,feedClock=1,feedDisabled=false,target=null,sideCamera=null;
 try{target=new THREE.WebGLRenderTarget(compact?480:640,compact?270:360,{depthBuffer:true,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});target.texture.colorSpace=THREE.LinearSRGBColorSpace;
  sideCamera=new THREE.PerspectiveCamera(51,16/9,.1,45);sideCamera.position.set(4.1,2.05,.15);sideCamera.lookAt(0,.98,0);sideCamera.layers.enable(2);for(const panel of feedPanels){panel.material.map=target.texture;panel.material.needsUpdate=true}
 }catch(e){feedDisabled=true;console.warn('Broadcast unavailable',e)}
 function updateLive(dt,state){
  if(!state||!state.ball)return;judgeClock+=dt;const p=state.ball;
  const desired=state.phase==='flight'||state.phase==='toss'?clamp(p.z*.84,-2.8,2.8):0,prev=judgeZ;
  judgeZ+=clamp(desired-judgeZ,-dt*2.6,dt*2.6);referee.root.position.set(-2.32,0,judgeZ);
  referee.root.rotation.y=Math.PI/2;const headTurn=clamp(-Math.atan2(p.z-judgeZ,Math.max(.4,p.x+2.32)),-.85,.85);referee.pose(judgeClock,(judgeZ-prev)/Math.max(.001,dt),headTurn,null);
  if(feedDisabled||!target||!sideCamera)return;feedClock+=dt;
  if(feedClock<(compact?1/12:1/18))return;feedClock=0;
  const actorRoot=broadcastPlayer.root;actorRoot.position.copy(state.player);actorRoot.rotation.y=state.yaw;
  // Update the broadcast player's hand in its own local coordinates.
  actorRoot.updateMatrixWorld(true);let localGrip=null;if(state.grip)localGrip=actorRoot.worldToLocal(state.grip.clone());broadcastPlayer.pose(judgeClock,state.playerSpeed||0,0,localGrip);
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
 updateScore('0 : 0',1,'READY');if(feedDisabled)for(const screen of feedPanels){screen.material.map=scoreTex.t;screen.material.needsUpdate=true}return {group,updateScore,updateLive,instances:[...batches.values()].reduce((n,b)=>n+b.items.length,0),batches:batches.size};
}
