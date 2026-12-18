import * as T from 'three';
import {garmentShell,garmentPatch} from './garment-mesh.js?v=1';
import * as K from './refined-kit.js?v=3';
// 張淑芬 / Zhang Shufen — photograph-informed micro-Q figure on OR SPORT's shared pose rig.
// Three-dimensional scalp, curled hair, translucent red rectangle glasses and embroidered lavender blouse.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xdbac95, SKINL=0xefc4a8, SHADOW=0xae7e69, HAIR=0x272528, HAIRLIGHT=0x444046;
const PURPLE=0xb896cc, PURPLELIGHT=0xd8c3e3, PURPLEDARK=0x8a62a6, PANTS=0xe4d5c6, SHOES=0xe1d5c6, RED=0x8f1c2a, GOLD=0xb9a17c;
const sphere=new T.SphereGeometry(1,36,28),cache=new Map(),materials=new Map();
const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.81,side:T.DoubleSide}));return materials.get(c)};
function geometry(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));p.add(m);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
function ell(p,c,x,y,z,rx,ry,rz){const o=mesh(p,sphere,c,x,y,z);o.scale.set(rx,ry,rz);return o}
function curve(p,c,pts,r=.004){if(pts.length<2)return null;return mesh(p,geometry('tube'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(14,pts.length*7),r,7,false)),c)}
function lathe(p,c,rings,d=1){const m=mesh(p,geometry('lathe'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=d;return m}
function panel(p,c,pts,z){const g=geometry('panel'+JSON.stringify(pts),()=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)s.lineTo(...pts[i]);s.closePath();return new T.ShapeGeometry(s)});const m=mesh(p,g,c);m.position.z=z;return m}
function deformTube(root,name,color,radii){const M=28,N=24,arr=new Float32Array((M+1)*(N+1)*3),idx=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));g.setIndex(idx);const m=mesh(root,g,color);m.name=name;m.frustumCulled=false;return {g,update(pts){const path=new T.CatmullRomCurve3(pts,false,'centripetal'),attr=g.attributes.position;for(let j=0;j<=M;j++){const u=j/M,p=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u)));let n=V(0,0,1).addScaledVector(axis,-axis.z);if(n.lengthSq()<.001)n=V(1,0,0).addScaledVector(axis,-axis.x);n.normalize();const binormal=new T.Vector3().crossVectors(axis,n).normalize(),s=Math.min(radii.length-2,Math.floor(u*(radii.length-1))),t=u*(radii.length-1)-s,r=T.MathUtils.lerp(radii[s],radii[s+1],t);for(let k=0;k<=N;k++){const theta=k/N*Math.PI*2,wrinkle=1+.015*Math.sin(theta*4+u*28)*Math.sin(Math.PI*u);const q=p.clone().addScaledVector(n,r*.93*wrinkle*Math.cos(theta)).addScaledVector(binormal,r*wrinkle*Math.sin(theta));attr.setXYZ(j*(N+1)+k,q.x,q.y,q.z)}}attr.needsUpdate=true;g.computeVertexNormals()}}}
// V2 refined head (refined-kit.js): smiling round face, red rectangular TR90 frames,
// short permed curls (bumped volume shell with shaded crevices), lavender embroidered blouse.
const SPEC={W:.255,Hu:.268,Hd:.292,Df:.248,Db:.262,jaw:.14,jawStart:-.2,fat:.07,crown:.004,backBulge:.010,
 eyeX:.40,eyeY:.0,eyeSX:.17,eyeSY:.12,socket:.009,brow:.006,browY:.20,foreheadSlope:.02,
 nose:.024,noseY:-.31,noseW:.095,noseTip:.014,alae:.011,noseRoot:.30,
 mouthY:-.56,lip:.0055,lipW:.21,smile:1.2,muzzle:.012,chin:.008,chinY:-.86,
 cheekbone:.009,cheek:.017,nlf:.006,bags:.004,underJaw:.012,temple:.03};
let built=null;
const hairMask=d=>{const ax=Math.abs(d.x);const front=K.smooth(-.02,.09,d.y-(.40+.05*ax*ax)+.28*K.smooth(.6,.95,ax)),back=K.smooth(-.70,-.50,d.y);return d.z>0?front:Math.max(front,back*K.smooth(.0,-.25,d.z))};
function modelFace(head){
 if(!built){const H=K.headShape(SPEC),P=K.painter(1536,768);
  K.paintSkin(P,{skin:SKIN,seed:55,blush:.14,warm:0xd27a70,pores:5});
  K.paintHairline(P,{mask:d=>hairMask(d)*1.3,color:HAIR,alpha:.6,res:2,rows:[0,.8]});
  K.paintEyeArea(P,{x:.40,y:0,alpha:.18,shadow:0x80493f});
  K.paintBrows(P,{x0:.11,x1:.50,y:.21,arch:.035,th:.034,color:0x3a2c2a,alpha:.75,count:160,seed:21,tail:.65});
  K.paintLips(P,{y:-.56,w:.20,up:.030,down:.042,color:0xb05663,alpha:.82,smile:1.2,open:.030,teeth:.62,line:0x6a2c34,gloss:.14});
  const {ctx,px}=P;ctx.lineCap='round';
  for(const s of [-1,1])for(let k=0;k<3;k++){ctx.strokeStyle=K.rgba(0x93604f,.14);ctx.lineWidth=px*.004;P.path([[s*.58,.03-k*.035],[s*.70,.0-k*.055]]);ctx.stroke()}
  for(const [y,al] of [[.33,.07],[.27,.05]]){ctx.strokeStyle=K.rgba(0x93604f,al);ctx.lineWidth=px*.005;P.path(Array.from({length:15},(_,i)=>[-.22+.44*i/14,y+.01*Math.sin(i)]));ctx.stroke()}
  built={H,tex:K.skinTexture(P)};}
 const {H,tex}=built;
 K.headMesh(head,H,{texture:tex,name:'Zhang Shufen sculpted head'});
 K.addEyes(head,H,{r:.034,sx:1.28,open:.32,lower:-.30,corner:.86,tilt:.03,iris:0x30201b,irisR:.64,lid:0xc99581,lash:0x171112,lashW:.0024,lashOuter:1.3,crease:.22,creaseColor:0xa06d5d,yaw:.36});
 const ears=K.addEars(head,H,{y:-.08,z:-.08,h:.070,w:.044,t:.017,flare:.3,color:0xd6a38c});
 K.addGlasses(head,H,ears,{shape:'rect',sq:4.2,w:.066,h:.044,r:.0060,thick:1.5,rimW:1.25,color:0x9c1f2c,gap:.017,wrap:.9,lens:.12,lensColor:0xf2e9ea,dy:.006,taper:.10});
 return {H,ears};
}
function modelHair(head,H){
 const r=K.rng(167),bumps=[];
 for(let k=0;k<520;k++){const y=r()*1.9-.9,a=r()*Math.PI*2,s=Math.sqrt(1-y*y),d=V(-Math.cos(a)*s,y,Math.sin(a)*s);if(hairMask(d)<=0)continue;bumps.push({d,r:.075+.05*r(),h:.010+.012*r()})}
 let last=0;
 const bumpAt=d=>{let v=0;for(const b of bumps){const c=d.dot(b.d);if(c<.95)continue;v+=b.h*Math.exp(-2*(1-c)/(b.r*b.r))}return v};
 K.hairCap(head,H,{mask:hairMask,base:-.003,thick:(d,m)=>(.022+.016*Math.max(0,d.y)+.008*Math.max(0,-d.z))*m,color:0x1e1b1e,color2:0x5d575a,groove:0,streak:0,NU:220,NV:150,rough:.6,name:'Zhang Shufen permed curls',
  shape:(p,d,m,n)=>{last=bumpAt(d);p.addScaledVector(n,last*m)},tone:(d,m)=>.45*Math.min(1,last/.018)-.25});
}
function blouse(torso){
 const prof=[[-.22,.290,.262,0],[-.16,.318,.286,0],[.14,.329,.296,0],[.41,.350,.312,0],[.62,.356,.306,0],[.72,.372,.294,.22],[.79,.385,.262,.33],[.85,.310,.215,.45],[.90,.220,.170,.56],[.94,.168,.150,.62]];
 const lace=(y,a)=>{if(y<.66||Math.cos(a)<.3)return PURPLE;const v=Math.sin(a*44)*Math.sin(y*120);return v>.8?0xa880bf:PURPLE};
 const s=garmentShell(torso,'Zhang Shufen lavender blouse',prof,lace,{thickness:.009,rows:56,cols:120,fold:.006});
 const P=(y,a,o=.003)=>s.point(y,a,o);
 const b=new K.Batch();
 // lace trim along the V-neck and small scalloped bumps
 for(const sgn of [-1,1]){const edge=[.93,.88,.83,.78,.735].map((y,i)=>P(y,sgn*[.62,.52,.40,.30,.22][i],.004));b.sweep(edge,{w:.006,d:.003,color:PURPLELIGHT,sides:6});
  for(let k=0;k<12;k++){const t=k/11,y=.93-.195*t,a=sgn*(.62-.40*t);const q=P(y,a+sgn*.05,.006);b.merge(new T.SphereGeometry(.006,8,6),PURPLEDARK,new T.Matrix4().makeTranslation(q.x,q.y,q.z))}}
 // fine gold necklace dipping into the neckline
 const neck=[];for(let k=0;k<=40;k++){const a=-Math.PI+k/40*Math.PI*2,front=Math.cos(a);const y=.94-.10*Math.max(0,front)**3,r=.150+.012*Math.max(0,front);neck.push(V(Math.sin(a)*r,y,Math.cos(a)*r*.92+.004))}
 b.sweep(neck,{w:.0018,color:GOLD,sides:6,closed:true,seg:80});const pd=neck[20];b.merge(new T.SphereGeometry(.007,10,8),GOLD,new T.Matrix4().makeTranslation(pd.x,pd.y-.008,pd.z+.002));
 b.mesh(torso,'Blouse lace trim and gold necklace',{rough:.55,metal:.2});
}
export function applyZhangshufen(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;
 head.position.y=1.17;head.scale.set(1,1,1);
 lathe(torso,SKIN,[[.70,.19],[.80,.165],[.91,.140],[1.025,.128],[1.095,.13]],.9);
 blouse(torso);K.pelvis(torso,PANTS);
 const {H}=modelFace(head);modelHair(head,H);
 const strips=[];
 for(const a of arms){const sleeve=deformTube(root,'ZhangShufen blouse sleeve '+a.s,PURPLE,[.115,.151,.151,.133,.100]);strips.push({a,sleeve});
 ell(a.hand,SKIN,0,.043,0,.067,.086,.046);
 for(let j=0;j<4;j++){const x=(j-1.5)*.029,len=[.067,.082,.078,.063][j];ell(a.hand,SKIN,x,.101+len*.21,0,.015,len*.53,.021)}ell(a.hand,SKIN,-a.s*.059,.063,.015,.019,.043,.026).rotation.z=a.s*.4;
 const cuff=lathe(a.fore,PURPLELIGHT,[[.88,.095],[.97,.084]],1);cuff.rotation.z=0;
 // Thin bracelet, not floating above sleeve.
 if(a.s===1)lathe(a.hand,GOLD,[[.005,.068],[.019,.068]],1);
 }
 for(const l of legs){const trouser=deformTube(root,'ZhangShufen cream trousers '+l.s,PANTS,[.125,.171,.148,.127,.107]);strips.push({l,trouser});
 K.shoe(l.shoe,{type:'flat',color:0xe0d0bb,sole:0xb7a68c,rough:.5,len:.47,wid:.13,toeH:.05,instep:.085,collar:.07,stitch:0xcdbda6,trim:0xc4ae8f});}
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{strips.forEach(e=>(e.sleeve||e.trouser).g.dispose());oldDispose?.()};
 root.userData.caiyisuSync=()=>{for(const e of strips){if(e.a){e.sleeve.update(K.armPoints(e.a,body,{inX:.19,inY:.70}))}else{const l=e.l,hip=V(l.s*.10,.07,0).applyQuaternion(body.quaternion).add(body.position);e.trouser.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='zhangshufen';root.userData.caiyisuSync();
}
