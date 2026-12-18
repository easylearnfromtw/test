import * as T from 'three';
import {garmentShell,garmentPatch} from './garment-mesh.js?v=1';
import * as K from './refined-kit.js?v=3';
// 蔡嘉明 / Cai Jiaming — three-dimensional micro-Q athlete on shared OR SPORT pose skeleton.
// Receding? No: dense straight dark fringe, pale blue oversized hood, opaque fitted mask,
// relaxed drop-shoulder sweatshirt, cargo trousers, white sneakers.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xe6c4b6,SKIN_SHADOW=0xb38c7d,HOOD=0xafd0e5,HOODLIGHT=0xc8deec,HOODDARK=0x8eafc8,HAIR=0x211c1d,HAIRLIGHT=0x383034,MASK=0x111317,PANTS=0x292a2d,SEAM=0x393b3d,SHOES=0xf4f5f3,SOLE=0xcbd0d1;
const baseSphere=new T.SphereGeometry(1,40,30),mats=new Map(),geoCache=new Map();
function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.85,side:T.DoubleSide}));return mats.get(c)}
function geometry(k,build){if(!geoCache.has(k))geoCache.set(k,build());return geoCache.get(k)}
function mesh(parent,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function ell(parent,c,x,y,z,rx,ry,rz){const m=mesh(parent,baseSphere,c,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(parent,c,pts,r=.004){return mesh(parent,geometry('t'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(x=>V(...x))),Math.max(16,pts.length*5),r,7,false)),c)}
function lathe(parent,c,rings,zScale=1){const m=mesh(parent,geometry('l'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=zScale;return m}
function panel(parent,c,pts,z){const g=geometry('p'+JSON.stringify(pts),()=>{const path=new T.Shape();path.moveTo(...pts[0]);for(const q of pts.slice(1))path.lineTo(...q);path.closePath();return new T.ShapeGeometry(path)});const m=mesh(parent,g,c);m.position.z=z;return m}
function box(parent,c,x,y,z,w,h,d){return mesh(parent,geometry('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
// V3 refined head (refined-kit.js): slim young face, narrow eyes, thick blunt bowl-cut fringe
// to the brows under a pale-blue hood, fitted black cloth mask.
const SPEC={W:.238,Hu:.272,Hd:.300,Df:.240,Db:.258,jaw:.22,jawStart:-.2,fat:.0,crown:0,backBulge:.012,
 eyeX:.41,eyeY:-.01,eyeSX:.17,eyeSY:.11,socket:.010,brow:.006,browY:.19,foreheadSlope:.02,
 nose:.026,noseY:-.32,noseW:.085,noseTip:.010,alae:.008,noseRoot:.32,
 mouthY:-.57,lip:.005,lipW:.17,smile:0,muzzle:.010,chin:.010,chinY:-.87,
 cheekbone:.007,cheek:.006,nlf:0,bags:.0025,underJaw:0,temple:.03};
let built=null;
// blunt bowl cut: covers the forehead down to just above the brows, the sides over the ears
const fringeY=.27;
const hairMask=d=>{if(d.z<0)return K.smooth(-.75,-.55,d.y);const ax=Math.abs(d.x);const line=fringeY+.10*ax*ax-.32*K.smooth(.55,.95,ax);return K.smooth(-.012,.012,d.y-line)};
function face(head){
 if(!built){const H=K.headShape(SPEC),P=K.painter(1536,768);
  K.paintSkin(P,{skin:SKIN,seed:41,blush:.10,warm:0xd88d7e,pores:4});
  K.paintEyeArea(P,{x:.41,y:-.01,alpha:.14,shadow:0x7e5046});
  K.paintBrows(P,{x0:.12,x1:.50,y:.175,arch:.015,th:.036,color:0x2a2322,alpha:.7,count:150,seed:9,tail:.6});
  built={H,tex:K.skinTexture(P)};}
 const {H,tex}=built;
 K.headMesh(head,H,{texture:tex,name:'Cai Jiaming sculpted head'});
 K.addEyes(head,H,{r:.033,sx:1.36,open:.26,lower:-.34,corner:.86,tilt:.07,iris:0x3a2520,irisR:.66,lid:0xd5ab9c,lash:0x141011,lashW:.0024,lashOuter:1.4,yaw:.35});
 const ears=K.addEars(head,H,{y:-.07,z:-.10,h:.066,w:.040,t:.016,flare:.3,color:0xdcb3a4});
 // straight bowl-cut cap with a blunt, thick fringe edge and vertical combing
 K.hairCap(head,H,{mask:hairMask,base:-.0025,thick:(d,m)=>(.020+.010*Math.max(0,d.y))*m,color:0x1c1718,color2:0x3a3133,groove:.0016,freq:120,flow:d=>Math.atan2(d.x,d.z+.3)*.6,NU:220,NV:140,rough:.5,name:'Cai Jiaming bowl-cut hair'});
 const mask=K.faceMask(head,H,{top:-.10,bottom:-.99,side:.84,lift:.006,color:0x111317,tent:.85});
 return {H,ears};
}
function hood(head,H){K.hood(head,H,{color:HOOD,lining:HOODDARK,inflate:.030,ox:.64,oy:.76,oyc:-.04,drop:.30,neckR:.19,shoulder:.07,rim:.016,rimColor:HOODLIGHT,peak:.004})}
// Pullover hoodie: kangaroo pocket, raglan seams, drawstrings and the exact chest print.
function sweatshirt(torso){
 const prof=[[-.22,.288,.250,0],[-.16,.318,.272,0],[.07,.338,.286,0],[.35,.352,.292,0],[.60,.366,.292,0],[.72,.385,.285,0],[.80,.390,.258,0],[.87,.310,.205,0],[.93,.200,.160,0],[.96,.170,.150,0]];
 const s=garmentShell(torso,'Cai Jiaming pale-blue hoodie',prof,()=>HOOD,{thickness:.012,rows:56,cols:100,fold:.006});
 garmentShell(torso,'Cai Jiaming ribbed hem',[[-.25,.282,.244,0],[-.22,.292,.254,0],[-.19,.298,.259,0]],(y,a)=>Math.cos(a*80)>.3?HOODDARK:HOOD,{thickness:.011,rows:8,cols:110,fold:.001});
 const P=(y,a,o=.004)=>s.point(y,a,o);
 K.surfacePatch(torso,(u,v,o)=>{const y=.20-.33*v,w=.52+.28*Math.min(1,v*1.8);return P(y,(u*2-1)*w,.007+o)},{nu:24,nv:10,color:HOODLIGHT,thickness:.008,name:'Kangaroo pocket'});
 const b=new K.Batch();
 for(const sgn of [-1,1]){b.sweep([P(.20,sgn*.52,.014),P(.11,sgn*.68,.014),P(.03,sgn*.80,.014)],{w:.0035,color:HOODDARK,sides:6});
  b.sweep([P(.95,sgn*.22,.02),P(.86,sgn*.20,.012),P(.72,sgn*.18,.010),P(.62,sgn*.18,.010)],{w:.0045,color:0xeef6fb,sides:8});const e=P(.62,sgn*.18,.010);b.merge(new T.CylinderGeometry(.005,.005,.026,10),0xd9e3ea,new T.Matrix4().makeTranslation(e.x,e.y-.013,e.z));
  b.sweep([P(.88,sgn*.50,.003),P(.74,sgn*.95,.003),P(.62,sgn*1.35,.003)],{w:.002,color:HOODDARK,sides:5})}
 b.mesh(torso,'Hoodie pocket welts, drawstrings, raglan seams',{rough:.8});
 // chest print baked to a canvas, mapped onto a strip that follows the garment surface
 const lettering='Only-air-conditioner',surface=document.createElement('canvas');surface.width=2048;surface.height=192;const ctx=surface.getContext('2d');
 if(ctx){ctx.clearRect(0,0,2048,192);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 117px Arial, sans-serif';ctx.fillStyle='#274358';ctx.fillText(lettering,1024,97,1980);
  const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const nu=40,nv=4,pos=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,q=P(.555+.06*v,(u-.5)*1.62,.0075);pos.push(q.x,q.y,q.z);uv.push(u,v);if(i&&j){const k=j*(nu+1)+i;ix.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const sign=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide}));sign.name='Only-air-conditioner / exact hoodie print';sign.renderOrder=4;torso.add(sign);}
}
function sleeveOrPant(root,name,color,rads){const N=24,M=30,g=new T.BufferGeometry(),pos=new Float32Array((M+1)*(N+1)*3),idx=[];
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setIndex(idx);
 const obj=mesh(root,g,color);obj.name=name;obj.frustumCulled=false;
 return {g,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),attr=g.attributes.position;
 for(let j=0;j<=M;j++){const u=j/M,p=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u))),normal=V(0,0,1).addScaledVector(axis,-axis.z);if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(axis,-axis.x);normal.normalize();
 const b=new T.Vector3().crossVectors(axis,normal).normalize(),n=Math.min(rads.length-2,Math.floor(u*(rads.length-1))),t=u*(rads.length-1)-n,r=T.MathUtils.lerp(rads[n],rads[n+1],t);
 for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,wrinkle=1+.008*Math.sin(7*a+u*25);const q=p.clone().addScaledVector(normal,r*.87*Math.cos(a)*wrinkle).addScaledVector(b,r*Math.sin(a)*wrinkle);attr.setXYZ(j*(N+1)+k,q.x,q.y,q.z)}}attr.needsUpdate=true;g.computeVertexNormals()}}}
export function applyCaijiaming(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;
 head.position.y=1.187;head.scale.set(1,1,1);
 const {H}=face(head);hood(head,H);sweatshirt(torso);K.pelvis(torso,PANTS,{w:.98,d:.98});
 const neck=new T.LatheGeometry([[.70,.19],[.82,.17],[.95,.15],[1.06,.14],[1.12,.15]].map(([y,r])=>new T.Vector2(r,y)),40);K.addMesh(torso,neck,K.material(SKIN,{rough:.6}),'Neck');
 const dynamic=[];
 for(const a of arms){const sleeve=sleeveOrPant(root,'Pale blue raglan hoodie sleeve '+a.s,HOOD,[.134,.16,.152,.133,.100]);dynamic.push({a,cloth:sleeve});
 const hand=ell(a.hand,SKIN,0,.041,0,.063,.088,.044);for(let j=0;j<4;j++){let x=(j-1.5)*.028;ell(a.hand,SKIN,x,.102+.009*(j%2),0,.015,.052,.02)}ell(a.hand,SKIN,-a.s*.059,.064,.011,.020,.045,.026).rotation.z=a.s*.42;
 lathe(a.fore,HOODDARK,[[.88,.098],[.95,.093]],1);
 }
 for(const l of legs){const pant=sleeveOrPant(root,'Dark charcoal cargo trousers '+l.s,PANTS,[.125,.179,.160,.150,.114]);dynamic.push({l,cloth:pant});
 // Big 3D cargo pockets on outer thighs follow the upper leg joints.
 const p=ell(l.thigh,PANTS,l.s*.165,.42,.0,.014,.15,.08);p.rotation.z=l.s*.04;
 const flap=ell(l.thigh,0x303135,l.s*.17,.53,.0,.012,.026,.084);flap.rotation.z=l.s*.04;
 K.shoe(l.shoe,{type:'sneaker',color:0xf4f5f3,sole:0xd5d9da,soleTop:0xeef0f0,lace:0xffffff,accent:0xe6e9ea,len:.52,wid:.15});
 }
 const prevDispose=root.userData.orchidDispose;root.userData.orchidDispose=()=>{dynamic.forEach(x=>x.cloth.g.dispose());prevDispose?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of dynamic){if(a){cloth.update(K.armPoints(a,body,{inX:.19,inY:.70}))}else{const hip=V(l.s*.10,.07,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='caijiaming';root.userData.caiyisuSync();
}
