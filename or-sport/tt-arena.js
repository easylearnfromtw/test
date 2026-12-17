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
 const navy=mat(0x293c57),wall=mat(0xe5dfd1),steel=mat(0x7a8190,.42,.55),dark=mat(0x26343e,.62),wood=mat(0xbda17c),trim=mat(0xdce4e4),floor=gymFloor();
 const arenaFloor=mat(0x344c62,.79);arenaFloor.bumpMap=aaMicro('rubber',8,16);arenaFloor.bumpScale=.009;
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
 box(17.4,.18,23.5,0,6.55,0,wall);
 for(let z=-10;z<=10;z+=4){box(17.1,.15,.20,0,6.20,z,steel);for(let x=-7.5;x<7.5;x+=1.5){rod(V(x,6.12,z),V(x+.75,6.50,z),.031,steel);rod(V(x+.75,6.50,z),V(x+1.5,6.12,z),.031,steel)}}
 for(const x of [-3.3,3.3])for(const z of [-6,0,6]){
  box(1.8,.12,.58,x,5.86,z,dark);box(1.65,.022,.46,x,5.785,z,glow);
  for(const dx of [-.65,.65])rod(V(x+dx,5.92,z),V(x+dx,6.24,z),.019,metal);
  for(let i=0;i<9;i++)box(.012,.03,.45,x-.70+i*.175,5.77,z,trim);
 }
 const fill=new THREE.DirectionalLight(0xd9edff,1.15);fill.position.set(4,7,-4);scene.add(fill);
 scene.background=new THREE.Color(0xe5dfd1);scene.fog=new THREE.Fog(0xe5dfd1,25,65);
 // Court surrounds, brand LED panels and symmetric rear scoreboards for end changes.
 const brand=texture(768,140,(g,w,h)=>{g.fillStyle='#233c58';g.fillRect(0,0,w,h);g.strokeStyle='#7f9ba9';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#f3f5ed';g.font='italic 900 49px Arial';g.textAlign='center';g.fillText('OR-SPORT',w/2,61);g.font='bold 21px Arial';g.fillText('TABLE TENNIS · WORLD SERIES',w/2,105)}).t;
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){const z=-5.9+i*2.35;box(.07,.68,2.24,s*3.50,.35,z,navy);plane(2.16,.57,s*3.455,.35,z,brand,-s*Math.PI/2)}
  for(const x of [-2.25,0,2.25]){box(2.14,.68,.07,x,.35,s*7.06,navy);plane(2.06,.57,x,.35,s*7.015,brand,s===1?Math.PI:0)}
 }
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
 // Referee station (low seated umpire, unlike volleyball's elevated platform).
 const judgeX=-2.30;box(.92,.065,.55,judgeX,.78,0,wood);for(const x of [-.38,.38])for(const z of [-.21,.21])rod(V(judgeX+x,.02,z),V(judgeX+x,.75,z),.025,steel);
 box(.30,.045,.20,judgeX,.835,.03,dark);fan(judgeX-.66,0,0,Math.PI/2,blue);
 // Broadcast camera and equipment carts, adapted from volleyball's sideline props.
 for(const s of [-1,1]){
  const x=s*3.0,z=s*6.12;for(let j=0;j<3;j++){const angle=j*2*Math.PI/3;rod(V(x+Math.cos(angle)*.42,.04,z+Math.sin(angle)*.42),V(x,1.22,z),.023,steel)}
  box(.24,.26,.44,x,1.42,z,dark,Math.atan2(-x,-z));const d=V(-x,0,-z).normalize();rod(V(x,1.42,z),V(x+d.x*.36,1.42,z+d.z*.36),.096,dark);
  box(.62,.51,.46,s*4.05,.34,s*7.8,dark);box(.67,.055,.51,s*4.05,.62,s*7.8,trim);
 }
 for(const {geo,m,items} of batches.values()){const inst=new THREE.InstancedMesh(geo,m,items.length);for(let j=0;j<items.length;j++){const [x,y,z,sx,sy,sz,ry,rx,rz]=items[j];dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix)}inst.instanceMatrix.needsUpdate=true;inst.receiveShadow=true;inst.castShadow=false;inst.computeBoundingSphere();group.add(inst)}
 function updateScore(score,game,event){const key=score+'/'+game+'/'+event;if(key===scoreKey)return;scoreKey=key;const g=scoreTex.g;g.fillStyle='#102235';g.fillRect(0,0,1024,320);g.strokeStyle='#648b9a';g.strokeRect(9,9,1006,302);g.fillStyle='#b7cbd5';g.font='bold 26px Arial';g.textAlign='center';g.fillText('OR-SPORT / TABLE TENNIS',512,44);g.fillStyle='#dce6ec';g.font='bold 30px Arial';g.fillText('YOU',215,91);g.fillText('AI',809,91);g.fillStyle='#f4f7ed';g.font='bold 113px Arial';g.fillText(score,512,210);g.font='bold 27px Arial';g.fillStyle='#b9dba8';g.fillText('GAME '+game+'  ·  '+event,512,276);scoreTex.t.needsUpdate=true}
 updateScore('0 : 0',1,'READY');return {group,updateScore,instances:[...batches.values()].reduce((n,b)=>n+b.items.length,0),batches:batches.size};
}
