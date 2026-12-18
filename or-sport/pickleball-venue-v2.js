import * as T from 'three';
// Original ORCHID outdoor championship venue. Decorative geometry stays outside the playable envelope.
export function buildPickleballVenue(scene,renderer,{W,L,K,N}){
 const root=new T.Group();root.name='ORCHID PICKLEBALL CLUB · Championship Court';scene.add(root);
 const material=(c,r=.82,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const concrete=material(0x9faeb0),dark=material(0x233e48),trim=material(0xd0d8d8,.45,.35),steel=material(0x58707c,.53,.35),blue=material(0x335e79),green=material(0x668b77),ivory=material(0xf5f1df),seatA=material(0x41687b),seatB=material(0x6b8c8f),seatC=material(0x9eb8b3),ground=material(0x587367);
 const canvasTexture=(w,h,draw)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');draw(c,w,h);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return {cv,c,tx}};
 const court=(base)=>{const {tx}=canvasTexture(256,256,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);let seed=734;for(let i=0;i<6500;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=(seed>>>8)%w;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=(seed>>>8)%h;c.fillStyle=i%2?'rgba(255,255,255,.026)':'rgba(0,0,0,.022)';c.fillRect(x,y,2,2)}});tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(2,4);return new T.MeshStandardMaterial({map:tx,roughness:.94})};
 const blueCourt=court('#397693'),kitchen=court('#729d88'),runoff=court('#527c76');
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,9,7),cylGeo=new T.CylinderGeometry(1,1,1,10),batches=new Map(),dummy=new T.Object3D();
 function add(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=true){const key=geo.uuid+mat.uuid+shadow;if(!batches.has(key))batches.set(key,{geo,mat,shadow,m:[]});dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();batches.get(key).m.push(dummy.matrix.clone())}
 const b=(m,x,y,z,w,h,d,ry=0,shadow=true)=>add(boxGeo,m,x,y,z,w,h,d,0,ry,0,shadow);
 const sp=(m,x,y,z,w,h,d)=>add(sphereGeo,m,x,y,z,w,h,d,0,0,0,false);
 function rod(m,a,bb,r=.035){const p=new T.Vector3(...a),q=new T.Vector3(...bb),v=q.clone().sub(p);const key=cylGeo.uuid+m.uuid+'true';if(!batches.has(key))batches.set(key,{geo:cylGeo,mat:m,shadow:true,m:[]});dummy.position.copy(p).add(q).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());dummy.scale.set(r,v.length(),r);dummy.updateMatrix();batches.get(key).m.push(dummy.matrix.clone())}
 function plane(m,w,h,x,y,z,ry=0,rx=0){const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);root.add(o);return o}
 b(ground,0,-.20,0,54,.32,58);b(concrete,0,-.085,0,27,.15,32);b(runoff,0,-.015,0,10.6,.03,19.2,0,false);
 // All playable surfaces finish at y=0; Kitchen is a separate inset rather than an overlapping layer.
 for(const s of [-1,1]){b(blueCourt,0,-.009,s*(K+L)/2,W*2,.018,L-K,0,false);b(kitchen,0,-.009,s*K/2,W*2,.018,K,0,false)}
 function paint(x,z,w,d){b(ivory,x,.0025,z,w,.005,d,0,false)}
 for(const s of [-1,1]){paint(s*W,0,.0508,L*2);paint(0,s*L,W*2,.0508);paint(0,s*K,W*2,.0508);paint(0,s*(K+L)/2,.0508,L-K)}
 // Net top follows official 34-inch centre / 36-inch sideline profile.
 const netH=x=>N+.0508*Math.abs(x)/W;
 const netMat=material(0x253239,.88);for(let i=0;i<=60;i++){const x=-W+2*W*i/60,h=netH(x);rod(netMat,[x,.025,0],[x,h,0],.0036)}
 for(let j=1;j<=10;j++){let prev=null;for(let i=0;i<=12;i++){const x=-W+2*W*i/12,p=[x,.025+(netH(x)-.025)*j/11,0];if(prev)rod(netMat,prev,p,.0035);prev=p}}
 for(let i=0;i<24;i++){const x=-W+(i+.5)*2*W/24,h=netH(x);const dx=2*W/24;add(boxGeo,ivory,x,h,0,dx+.008,.042,.022,0,0,Math.atan2(netH(x+dx/2)-netH(x-dx/2),dx),false)}
 for(const s of [-1,1]){const x=s*(W+.09);b(dark,x,.025,0,.29,.05,.40);b(steel,x,.48,0,.075,.96,.075);b(trim,x,.965,0,.10,.045,.10);rod(steel,[s*W,netH(s*W),0],[x,.925,0],.011)}
 b(ivory,0,.43,0,.035,.86,.017,0,false);
 // Terraces, individual seats, access aisles, handrails and spectators on the long sides.
 const skin=[0xe3b18c,0xbc835e,0x8a5943,0xf0c6a4].map(c=>material(c)),shirts=[0xe9e8d5,0x294f69,0x9c6056,0x547b65,0xd2a755,0x777997].map(c=>material(c)),hair=material(0x39302a);
 let seed=8192;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(const s of [-1,1]){
  for(let r=0;r<5;r++){const x=s*(6.75+r*.82),y=.20+r*.37;for(const z of [-5.25,5.25]){b(concrete,x,y/2,z,.84,y,9.1);b(dark,x-s*.40,y-.04,z,.045,.11,9.1)}
   for(let i=0;i<25;i++){const z=-9.3+i*.77;if(Math.abs(z)<1.0)continue;const m=[seatA,seatB,seatC][(i+r)%3];b(m,x,y+.13,z,.43,.12,.52);b(m,x+s*.22,y+.36,z,.085,.45,.52);b(steel,x,y+.055,z,.08,.11,.09);
    if(rnd()<.64){const body=shirts[Math.floor(rnd()*shirts.length)],sk=skin[Math.floor(rnd()*skin.length)];sp(body,x-s*.03,y+.43,z,.18,.27,.18);sp(sk,x-s*.03,y+.79,z,.115,.14,.12);sp(hair,x-s*.03,y+.85,z,.117,.076,.121);for(const t of [-1,1]){sp(body,x-s*.20,y+.24,z+t*.105,.23,.085,.085);sp(sk,x-s*.16,y+.43,z+t*.18,.07,.14,.065)}}
   }
   b(concrete,x,y/2,0,.84,y,1.6);b(ivory,x-s*.40,y+.003,0,.04,.012,1.6,0,false)
  }
  for(const z of [-10,10]){rod(steel,[s*6.3,.95,z],[s*10.7,2.9,z]);for(let i=0;i<5;i++){const x=s*(6.7+i*.82),y=.20+i*.37;rod(steel,[x,y,z],[x,y+.83,z])}}
  for(const z of [-.94,.94]){rod(steel,[s*6.25,.90,z],[s*10.5,2.9,z]);for(let i=0;i<5;i++){const x=s*(6.7+i*.82),y=.20+i*.37;rod(steel,[x,y,z],[x,y+.83,z])}}
  b(dark,s*11.15,1.3,0,.25,2.6,21);b(trim,s*11.15,2.62,0,.36,.10,21);
  // Team benches and equipment beyond the sideline and outside player travel range.
  for(const z of [-3.7,3.7]){b(steel,s*5.35,.25,z,.40,.50,1.9);b(seatB,s*5.35,.51,z,.52,.10,2.1);b(seatA,s*5.57,.81,z,.09,.45,2.1);b(dark,s*5.38,.29,z+1.47,.53,.58,.55);b(trim,s*5.38,.60,z+1.47,.58,.07,.60)}
 }
 // Low barrier at the far baseline; near end deliberately open for the main gameplay camera.
 b(dark,0,.48,-10.1,11.4,.96,.20);b(trim,0,.99,-10.1,11.5,.06,.26);
 for(const s of [-1,1]){
  b(concrete,s*8.4,.11,-12.3,5.6,.22,4.0);b(dark,s*8.4,1.24,-14.0,5.6,2.5,.20);
  for(const x of [s*6.1,s*10.7])rod(steel,[x,.12,-10.6],[x,2.75,-10.6],.07);
  b(trim,s*8.4,2.82,-12.3,5.9,.14,4.0);
 }
 // Four floodlight towers, no extra real-time shadow lights to keep mobile GPU cost low.
 const lamp=new T.MeshStandardMaterial({color:0xf0f5f0,emissive:0xc2e3f4,emissiveIntensity:.45,roughness:.45});
 for(const x of [-12.4,12.4])for(const z of [-11.4,10.8]){b(concrete,x,.18,z,.9,.36,.9);rod(steel,[x,.36,z],[x,8.3,z],.10);b(dark,x,8.32,z,1.52,.20,.32);for(let j=-1;j<=1;j++){const zz=z+(z<0?.21:-.21);b(lamp,x+j*.46,8.24,zz,.37,.26,.08)}}
 // Landscaping and perimeter, using grouped instancing rather than separate draw calls.
 const trunk=material(0x776954),leaves=[0x527761,0x698b68,0x7e9d70].map(c=>material(c));
 for(const s of [-1,1])for(let i=0;i<7;i++){const x=s*(14.4+rnd()*2),z=-15+i*4.6;rod(trunk,[x,0,z],[x,2.6,z],.11);for(let j=0;j<4;j++)sp(leaves[j%3],x+(rnd()-.5)*1.3,2.6+rnd()*1.1,z+(rnd()-.5)*1.2,.95,1.05,.95)}
 // Dynamic scoreboard and house sponsor wall. These screens are original, not external ads.
 const board=canvasTexture(2048,768,()=>{}),boardMat=new T.MeshBasicMaterial({map:board.tx,toneMapped:false});
 b(dark,0,3.95,-12.3,7.65,3.0,.35);b(trim,0,5.50,-12.3,7.85,.10,.44);for(const x of [-2.7,2.7])b(steel,x,1.24,-12.3,.24,2.48,.32);plane(boardMat,7.40,2.775,0,3.95,-12.105);
 const banner=canvasTexture(2048,256,(c,w,h)=>{c.fillStyle='#183942';c.fillRect(0,0,w,h);c.fillStyle='#c7e4d5';c.font='bold 85px system-ui';c.textAlign='center';c.fillText('ORCHID  /  PICKLEBALL CLUB',w/2,119);c.font='500 32px system-ui';c.fillText('CENTRE COURT   ·   OR-SPORT CHAMPIONSHIP',w/2,186);c.fillStyle='#81b6a4';c.fillRect(0,236,w,8)});
 plane(new T.MeshBasicMaterial({map:banner.tx,toneMapped:false}),10.8,.81,0,.49,-9.985);
 const sideSign=canvasTexture(1024,256,(c,w,h)=>{c.fillStyle='#254754';c.fillRect(0,0,w,h);c.fillStyle='#c1e4d7';c.font='800 92px system-ui';c.textAlign='center';c.fillText('OR-SPORT',w/2,118);c.font='500 34px system-ui';c.fillText('PLAY THE WORLD',w/2,183)});
 for(const s of [-1,1]){b(dark,s*5.95,.48,-.1,.15,.85,4.2);plane(new T.MeshBasicMaterial({map:sideSign.tx,toneMapped:false}),4.1,.77,s*5.86,.48,-.1,-s*Math.PI/2)}
 for(const q of batches.values()){const o=new T.InstancedMesh(q.geo,q.mat,q.m.length);q.m.forEach((m,i)=>o.setMatrixAt(i,m));o.instanceMatrix.needsUpdate=true;o.castShadow=q.shadow;o.receiveShadow=true;o.computeBoundingSphere();root.add(o)}
 let last='';
 function score(p,a,game,server,status){const key=[p,a,game,server,status].join('|');if(key===last)return;last=key;const c=board.c,w=board.cv.width,h=board.cv.height;c.fillStyle='#102c36';c.fillRect(0,0,w,h);c.fillStyle='#a9dac6';c.font='700 52px system-ui';c.textAlign='center';c.fillText('ORCHID   /   CENTRE COURT 05',w/2,90);c.fillStyle='#315665';c.fillRect(130,138,790,415);c.fillStyle='#573f40';c.fillRect(1128,138,790,415);c.font='600 52px system-ui';c.fillStyle='#e3f1ee';c.fillText('BLUE  '+(server===1?'●':''),525,220);c.fillText('RED  '+(server===-1?'●':''),1523,220);c.font='900 245px system-ui';c.fillText(String(p),525,475);c.fillText(String(a),1523,475);c.font='700 49px system-ui';c.fillStyle='#b5d9d0';c.fillText('GAME '+game+'    /    '+status,w/2,661);board.tx.needsUpdate=true}
 score(0,0,1,1,'READY');return {score,root,drawBatches:batches.size}
}
