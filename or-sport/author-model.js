import * as T from 'three';
import {garmentShell,garmentPatch,garmentLimb} from './garment-mesh.js?v=original-2';
import * as K from './refined-kit.js?v=original-2';
// 作者 / Author (the user's own avatar) — V14 hero detail: realistic-stylised adult male with lean silhouette,
// layered shoulder-length dark hair, natural stubble, charcoal blazer & black knit.
// Custom meshes attach to OR SPORT's shared animated rig.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xcd9e82,SKIN_HI=0xe0b49a,SKIN_SHADE=0x926c5e,HAIR=0x211e20,HAIR_EDGE=0x393135,STUBBLE=0x493d3b;
const JACKET=0x262629,EDGE=0x343438,KNIT=0x111112,PANTS=0x252527,LEATHER=0x111113,SOLE=0x242326,WHITE=0xd8d5d0;
const sphere=new T.SphereGeometry(1,28,20),mats=new Map(),shapes=new Map();
let heroSkin=null;
function heroSkinMaterial(){
 if(heroSkin)return heroSkin;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)return material(SKIN);
 const im=ctx.createImageData(1024,1024);let seed=104051;
 const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967295};
 for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
  const u=x/1024,v=y/1024,i=(y*1024+x)*4,grain=(rand()-.5)*12;
  const tone=5*Math.sin(u*12+Math.sin(v*7))+3*Math.cos(v*22+u*3);
  const warm=6*Math.exp(-(((u-.38)/.17)**2+((v-.52)/.18)**2));
  im.data[i]=Math.min(255,207+grain+tone+warm);
  im.data[i+1]=Math.min(255,161+grain*.65+tone*.75);
  im.data[i+2]=Math.min(255,139+grain*.5+tone*.56);
  im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 texture.name='AUTHOR hero skin 1K micro pores and albedo';
 heroSkin=new T.MeshPhysicalMaterial({color:0xffffff,map:texture,roughness:.67,
  clearcoat:.055,clearcoatRoughness:.84,metalness:0,side:T.FrontSide});
 return heroSkin;
}

function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===LEATHER?.39:.85,side:T.DoubleSide}));return mats.get(c)}
function geo(k,make){if(!shapes.has(k))shapes.set(k,make());return shapes.get(k)}
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,material(c));p.add(m);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
function egg(p,c,x,y,z,rx,ry,rz){const m=mesh(p,sphere,c,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(p,c,pts,r=.004){return mesh(p,geo('t'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),Math.max(12,pts.length*5),r,6,false)),c)}
function lathe(p,c,profile,z=1){const m=mesh(p,geo('l'+JSON.stringify(profile),()=>new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),32)),c);m.scale.z=z;return m}
function panel(p,c,points,z){const g=geo('p'+JSON.stringify(points),()=>{const s=new T.Shape();s.moveTo(...points[0]);for(const q of points.slice(1))s.lineTo(...q);s.closePath();return new T.ShapeGeometry(s)});const m=mesh(p,g,c);m.position.z=z;return m}
function box(p,c,x,y,z,w,h,d){return mesh(p,geo('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
// V14 hero head: the user's own avatar, the most detailed sculpt in the roster.
// Oval face with high cheekbones, temple and cheek planes, squared jaw corners, projecting chin,
// deep-set almond eyes with double lids and lashes, straight high nose with a defined tip,
// full lips with a cupid's bow and philtrum, light stubble (see refined-kit.js).
const SPEC={W:.238,Hu:.280,Hd:.335,Df:.252,Db:.258,jaw:.04,jawStart:-.25,jawSq:.26,jawSqY:-.60,fat:-.035,crown:.006,backBulge:.012,
 eyeX:.405,eyeY:.035,eyeSX:.17,eyeSY:.105,socket:.014,socketDy:.03,brow:.020,browY:.20,foreheadSlope:.030,
 nose:.037,noseY:-.335,noseW:.072,noseTip:.011,alae:.012,noseRoot:.40,tipSharp:.006,
 mouthY:-.59,lip:.0088,lipW:.185,smile:.05,muzzle:.011,chin:.017,chinY:-.885,chinFwd:.010,
 cheekbone:.017,cheek:-.002,cheekHollow:.008,templeHollow:.007,gonion:.010,philtrum:.0022,bow:.0028,
 nlf:.0012,bags:.0008,underJaw:0,temple:.05};
let built=null;
function beardMask(x,y,z){
 const ax=Math.abs(x);let m=0;
 m=Math.max(m,.8*K.G(x,y,0,-.495,.20,.045)*K.smooth(.02,.07,ax+.03));
 m=Math.max(m,.85*K.G(x,y,0,-.86,.20,.15));
 m=Math.max(m,.55*K.smooth(-.38,-.64,y)*K.smooth(.22,.44,ax)*K.smooth(.98,.80,ax));
 m*=1-.95*K.G(x,y,0,-.62,.18,.06);
 return Math.min(1,m);
}
function face(head){
 if(!built){const H=K.headShape(SPEC),P=K.painter(2048,1024),{ctx,px}=P;
  K.paintSkin(P,{skin:SKIN,seed:104051,blush:.07,cool:.05,warm:0xc27a62,pores:7,mottle:5});
  // planes: soft contour under cheekbones and along the jaw, highlight on nose bridge and brow bone
  for(const s of [-1,1]){P.blob(s*.55,-.38,.10,.20,0x8c5a48,.10);P.blob(s*.74,-.55,.10,.16,0x8c5a48,.08);P.blob(s*.42,-.06,.12,.06,0xf0c8ad,.12)}
  P.blob(0,-.05,.035,.20,0xf3cdb2,.07);P.blob(0,.30,.20,.07,0xf0c6aa,.10);
  K.paintStubble(P,{mask:beardMask,color:0x1d1716,density:1.05,shadow:.30,len:.011,seed:12});
  K.paintEyeArea(P,{x:.405,y:.035,alpha:.10,shadow:0x6e4438});
  K.paintBrows(P,{x0:.085,x1:.55,y:.205,arch:.012,th:.072,color:0x1a1514,alpha:.95,count:420,seed:7,tail:.42,lift:.05,flat:.25});
  // nostrils and alar creases, philtrum shadow, lower-lip shadow
  for(const s of [-1,1]){P.blob(s*.055,-.395,.030,.016,0x5a3329,.55);P.blob(s*.105,-.35,.02,.04,0x8a5545,.18)}
  P.blob(0,-.47,.03,.04,0x9a6450,.10);
  K.paintLips(P,{y:-.59,w:.178,up:.040,down:.054,color:0x9e5b52,alpha:.72,smile:.05,line:0x4a2a26,gloss:.13});
  P.blob(0,-.70,.10,.025,0x7c4a3c,.16);
  built={H,tex:K.skinTexture(P)};}
 const {H,tex}=built;
 K.headMesh(head,H,{texture:tex,NU:300,NV:220,name:'AUTHOR PREMIUM 3D facial sculpt'});
 K.addEyes(head,H,{r:.034,sx:1.33,open:.36,lower:-.38,corner:.87,tilt:.06,iris:0x2d1f19,irisR:.66,lid:0xbd8b73,lower2:0xc3927c,lash:0x110d0c,lashW:.0026,lashOuter:1.6,crease:.24,creaseColor:0x8a5a4a,yaw:.38,lashes:30,lashLen:.11,caruncle:true});
 const ears=K.addEars(head,H,{y:-.08,z:-.10,h:.074,w:.044,t:.018,flare:.3,color:0xcb9a80});
 return {H,ears};
}
// Count triangle primitives, accounting for instancing and non-indexed meshes.
export function countAuthorTriangles(root){
 let total=0;root.traverse(obj=>{
  if(!obj.isMesh||!obj.visible||!obj.geometry)return;
  const g=obj.geometry,tri=g.index?g.index.count/3:g.attributes.position.count/3;
  total+=Math.round(tri)*(obj.isInstancedMesh?obj.count:1);
 });return total;
}
function hairstyle(head,H){
 // V14: centre-parted, voluminous, wavy layered hair to the shoulders (reference photos).
 // Three layers of tapered clumps sampled on the sculpted scalp: crown sweep, face-framing
 // curtains, and a fuller back/under layer, each with S-waves and outward-flicked ends.
 const capT=d=>.018+.016*K.smooth(.1,.9,Math.abs(d.x))*K.smooth(-.6,.2,d.y)+.006*Math.max(0,-d.z)+.006*Math.max(0,d.y);
 const mask=d=>{const ax=Math.abs(d.x);if(d.z>0){const line=.56+.10*ax*ax;return K.smooth(-.02,.10,d.y-line+.45*K.smooth(.55,.95,ax))}return K.smooth(-.95,-.75,d.y)};
 K.hairCap(head,H,{mask,base:-.003,thick:(d,m)=>capT(d)*m,color:0x171313,color2:0x2f2626,groove:.0016,freq:64,flow:d=>Math.atan2(Math.abs(d.x)+.03,d.y*.9-d.z*.3),NU:220,NV:150,rough:.5,name:'AUTHOR V14 sculpted scalp volume'});
 const b=new K.Batch(),r=K.rng(2026);
 const slerp=(a,c,t)=>{const o=Math.acos(Math.max(-1,Math.min(1,a.dot(c))));if(o<1e-4)return a.clone();const s1=Math.sin((1-t)*o)/Math.sin(o),s2=Math.sin(t*o)/Math.sin(o);return a.clone().multiplyScalar(s1).addScaledVector(c,s2)};
 const onScalp=(d,l)=>{d=d.clone().normalize();return K.scalp(H,d.x,d.y,d.z,capT(d)+l)};
 const out=p=>V(p.x,(p.y+.05)*.25,p.z+.02).normalize();
 const cols=[0x141010,0x1b1515,0x231b1a,0x2d2322,0x3a2e2b];
 const clump=(pts,w,d,k,ph,end=.8)=>b.sweep(pts,{w,d,color:cols[k%5],outward:out,sides:12,
  taper:t=>(.45+.55*K.smooth(0,.2,t))*(1-end*Math.pow(K.smooth(.55,1,t),.9)),
  shade:(c,t,a)=>c.multiplyScalar(.80+.22*Math.cos(a*2+ph)+.10*Math.cos(a*7+ph*3)*(1-t*.6))});
 // scalp path between two directions, bulging outward, then a wavy hanging tail with a flick
 function lock(d0,d1,{n=10,lift=.004,bulge=.010,tail=.16,flick=.03,wave=.012,waves=1.3,ph=0,side=1,drop=V(0,-1,0)}={}){
  const pts=[];for(let i=0;i<n;i++){const t=i/(n-1);pts.push(onScalp(slerp(d0,d1,t),lift+bulge*Math.sin(Math.PI*t)))}
  if(tail>0){const e=pts[pts.length-1],o=V(e.x,0,e.z).normalize(),sideV=V().crossVectors(o,V(0,1,0)).normalize(),m=5;
   for(let i=1;i<=m;i++){const t=i/m;pts.push(e.clone().addScaledVector(drop,tail*t).addScaledVector(o,flick*t*t+.004*t).addScaledVector(sideV,wave*Math.sin(Math.PI*waves*t+ph)))}}
  return pts}
 const D=(x,y,z)=>V(x,y,z).normalize();
 // 1) crown sweep: from the centre part over the top, behind the ears, to the shoulders
 for(const s of [-1,1])for(let j=0;j<15;j++){const u=j/14,ph=j*1.9+s;
  const d0=D(s*.03,.97,.30-.75*u),d1=D(s*.985,-.06-.06*Math.sin(j*1.3),.20-.85*u);
  clump(lock(d0,d1,{lift:.003+.006*(1-u),bulge:.012,tail:.20+.06*r(),flick:.045+.015*r(),wave:.007,waves:1,ph,side:s}),.040+.006*(j%3),.012,j,ph,.85);}
 // 2) face-framing curtains: centre part, down the sides of the forehead and cheeks to the jaw
 for(const s of [-1,1])for(let j=0;j<6;j++){const u=j/5,ph=j*2.3;
  const d0=D(s*.04,.95,.40-.08*u),mid=D(s*(.50+.10*u),.62-.06*u,.78-.12*u),d1=D(s*(.90+.04*u),-.30-.08*u,.45-.15*u);
  const pts=[...lock(d0,mid,{n:5,lift:.010+.004*u,bulge:.006,tail:0}),...lock(mid,d1,{n:7,lift:.012+.004*u,bulge:.010,tail:.10+.05*u,flick:.032,wave:.005,waves:1,ph,side:s}).slice(1)];
  clump(pts,.030+.005*(j%2),.010,j+2,ph,.8);}
 // 4) fuller back and under layer to the shoulders
 for(let j=0;j<24;j++){const u=j/23,ang=(u-.5)*3.6,sx=Math.sin(ang),cz=-Math.cos(ang),ph=j*1.3;
  const d0=D(sx*.15,.90,-.15+.2*cz),d1=D(sx*.99,-.10-.05*Math.sin(j*.9),cz*.99);
  clump(lock(d0,d1,{lift:-.002,bulge:.012,tail:.19+.06*r(),flick:.04+.012*r(),wave:.006,waves:1,ph}),.044+.006*(j%3),.013,j+1,ph,.85);}
 for(let j=0;j<12;j++){const u=j/11,ang=(u-.5)*3.0,sx=Math.sin(ang),cz=-Math.cos(ang);clump(lock(D(sx*.6,-.1,cz),D(sx*.95,-.62,cz*.95),{n:6,lift:-.006,bulge:.004,tail:.10,flick:.006,wave:.003,waves:1,ph:j}),.046,.012,j,j,.6)}
 // 5) flyaways for a tousled silhouette
 for(let j=0;j<8;j++){const s=j%2?1:-1,u=r();const pts=lock(D(s*(.3+.4*u),.80-.3*u,-.2+.5*r()),D(s*(.95),-.25-.3*u,-.3+.6*r()),{n:7,lift:.012,bulge:.008,tail:.07,flick:.03,wave:.008,waves:1.5,ph:j});clump(pts,.007,.003,j,j,.9)}
 // 6) continuous under-curtain from the widest point of the head to the shoulders: no gaps
 //    between clumps, uneven feathered hem, gentle flare and waves.
 {const NA=150,NVv=16,a0=1.22,pos=[],col=[],ix=[],c1=new T.Color(0x151111),c2=new T.Color(0x2e2523),tc=new T.Color();
  for(let i=0;i<=NA;i++){const a=a0+(Math.PI*2-2*a0)*i/NA,dir=D(Math.sin(a),-.05,Math.cos(a)),top=onScalp(dir,-.003),o=V(Math.sin(a),0,Math.cos(a));
   const L=.25+.025*Math.sin(a*5+1)+.018*Math.sin(a*13)+.022*Math.abs(Math.sin(a*21))+.012*Math.sin(a*47),strand=.5+.5*Math.sin(a*60+Math.sin(a*9)*2);
   for(let j=0;j<=NVv;j++){const t=j/NVv,q=top.clone();const front=K.smooth(1.7,1.22,Math.min(a,Math.PI*2-a));
    q.y-=L*t*(1-.35*front);q.addScaledVector(o,.006*t+.038*t*t+.004*Math.sin(t*5+a*3));q.addScaledVector(V(-o.z,0,o.x),.006*Math.sin(t*4.5+a*7));
    pos.push(q.x,q.y,q.z);tc.copy(c1).lerp(c2,.2+.6*strand*(.4+.6*t));col.push(tc.r,tc.g,tc.b);
    if(i&&j){const k=i*(NVv+1)+j;ix.push(k-NVv-2,k-NVv-1,k,k-NVv-2,k,k-1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
  const cm=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.45,side:T.DoubleSide}));cm.name='AUTHOR V14 hair curtain';cm.castShadow=cm.receiveShadow=true;head.add(cm);}
 const m=b.mesh(head,'AUTHOR V14 layered wavy locks',{rough:.42});
 return m;
}
function suit(torso){
 // The knit and the blazer are independent hollow meshes. The jacket opens
 // in front, with a visible inner layer, loose hem and shaped shoulder line.
 const knit=garmentShell(torso,'Author independent black knit',[
  [-.18,.260,.205,0],[.16,.274,.222,0],[.48,.280,.235,0],
  [.70,.300,.236,0],[.80,.300,.215,0],[.87,.215,.168,0],[.925,.127,.105,0]
 ],(y,a)=>Math.abs(Math.sin(a*54))>.83?0x1b1b1e:KNIT,{thickness:.009,rows:45,cols:96,fold:.004,fabric:'jersey'});
 const coat=garmentShell(torso,'Author lined charcoal blazer with opening',[
  [-.255,.326,.273,.19],[-.17,.328,.282,.16],[.08,.324,.285,.13],
  [.31,.331,.295,.16],[.53,.351,.306,.27],[.70,.385,.298,.50],
  [.78,.405,.270,.61],[.845,.360,.228,.64],[.895,.255,.178,.63],[.93,.170,.135,.61]
 ],()=>JACKET,{thickness:.016,rows:64,cols:96,fold:.006,fabric:'wool'});
 const P=(y,a,o=.003)=>coat.point(y,a,o).toArray();
 const finishing=new K.Batch();
 for(const sign of [-1,1]){
  // Full-thickness folded lapels, conformed to chest rather than floating flat.
  garmentPatch(torso,'Author folded notch lapel',[
   [sign*.090,.900,.134],[sign*.235,.835,.191],[sign*.279,.740,.225],
   [sign*.180,.660,.279],[sign*.225,.627,.263],[sign*.060,.330,.304],
   [sign*.112,.685,.288],[sign*.071,.812,.201]
  ],EDGE,.014);
  tube(torso,0x454549,[[sign*.090,.900,.143],[sign*.235,.835,.200],[sign*.279,.740,.234],[sign*.180,.660,.288],[sign*.225,.627,.272],[sign*.060,.330,.313]],.0023);
  tube(torso,0x39393c,[P(.85,sign*1.00),P(.78,sign*1.24),P(.70,sign*1.51)],.003);
  tube(torso,0x343438,[P(-.23,sign*1.54),P(.10,sign*1.50),P(.42,sign*1.51),P(.66,sign*1.55)],.0020);
  // Raised flap pocket with stitched welt, placed on the outer garment surface.
  const p1=P(.12,sign*.57,.009),p2=P(.12,sign*1.06,.009),p3=P(.055,sign*1.06,.009),p4=P(.055,sign*.57,.009);
  garmentPatch(torso,'Author jacket pocket flap',[p1,p2,p3,p4],0x303034,.011);
  K.sew(finishing,[P(.105,sign*.59,.013),P(.065,sign*.59,.014),P(.065,sign*1.04,.014),P(.105,sign*1.04,.013)],
    {color:0x57565c,spacing:.014,thread:.0011});
  tube(torso,0x17171a,[P(.127,sign*.57,.010),P(.127,sign*.81,.010),P(.127,sign*1.06,.010)],.003);
  tube(torso,0x404044,[P(-.235,sign*.30),P(-.242,sign*.85),P(-.242,sign*1.50),P(-.242,sign*2.20),P(-.242,sign*3.10)],.0027);
 }
 const c1=P(.605,-.53,.008),c2=P(.598,-.94,.008),c3=P(.575,-.94,.008),c4=P(.582,-.53,.008);
 garmentPatch(torso,'Author breast welt',[c1,c2,c3,c4],0x38383b,.008);
 tube(torso,0x171719,[P(.608,-.53,.011),P(.604,-.74,.011),P(.601,-.94,.011)],.0024);
 tube(torso,0x343438,[P(.87,Math.PI),P(.66,Math.PI),P(.36,Math.PI),P(.04,Math.PI),P(-.10,Math.PI)],.0026);
 // Two rear vent lips, subtle dark recessed line at the hem.
 tube(torso,0x151517,[P(-.095,Math.PI,.002),P(-.17,Math.PI,.006),P(-.25,Math.PI,.006)],.004);
 for(let i=0;i<3;i++)K.sewnButton(finishing,P(.28-i*.14,.22,.014),0x29282d,0x66636b,.012);
 K.sew(finishing,[P(.83,Math.PI,.006),P(.49,Math.PI,.006),P(.03,Math.PI,.006),P(-.096,Math.PI,.006)],
   {color:0x4a464e,spacing:.018,thread:.0011});
 finishing.mesh(torso,'Charcoal blazer topstitching and horn buttons',{rough:.75});
 garmentShell(torso,'Author thick knitted neckline',[[.866,.151,.130,0],[.886,.150,.129,0],[.919,.128,.109,0],[.936,.126,.108,0]],
   (y,a)=>Math.cos(a*46)>.46?0x29282c:0x202024,{thickness:.012,rows:12,cols:96,fold:.001,fabric:'jersey'});
}
function flexibleLimb(root,name,color,rs){
 const sleeve=name.includes('sleeves');
 return garmentLimb(root,name,rs,(u,a)=>{
  if(sleeve&&u>.935)return 0x303034;
  if(!sleeve&&Math.abs(Math.sin(a))<.055)return 0x343438;
  return color;
 },{thickness:.010,rows:40,cols:32,fold:sleeve?.009:.012,cuff:true,buttons:sleeve,fabric:"wool"});
}
// Character-center high detail only: the expensive face uses 300x226 subdivision.
export const AUTHOR_HERO_DETAIL={targetTriangles:200000,faceWidthSegments:240,faceHeightSegments:176};
export function applyAuthor(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;head.position.y=1.182;head.scale.set(1,1,1);
 const {H}=face(head);hairstyle(head,H);suit(torso);K.pelvis(torso,PANTS);lathe(torso,SKIN,[[.83,.131],[.96,.118],[1.09,.121]],.9);
 const animated=[];
 for(const a of arms){const sleeve=flexibleLimb(root,'Author charcoal jacket sleeves '+a.s,JACKET,[.138,.148,.136,.117,.085]);animated.push({a,cloth:sleeve});
 egg(a.hand,SKIN,0,.041,0,.058,.081,.041);for(let i=0;i<4;i++){const x=(i-1.5)*.026,len=[.073,.082,.077,.066][i];egg(a.hand,SKIN,x,.092+len*.25,.005,.013,len*.53,.017)}
 egg(a.hand,SKIN,-a.s*.049,.064,.014,.018,.041,.021).rotation.z=a.s*.39;
 // Cuff is built into the independent, lined animated sleeve.
 }
 for(const l of legs){const trouser=flexibleLimb(root,'Author tailored black trousers '+l.s,PANTS,[.13,.184,.162,.145,.116]);animated.push({l,cloth:trouser});
 K.shoe(l.shoe,{type:'boot',color:0x18171a,sole:0x222125,shine:true,collar:.21,instep:.165,toeH:.07,len:.48,wid:.132,stitch:0x2e2c30});
 }
 const prior=root.userData.orchidDispose;root.userData.orchidDispose=()=>{animated.forEach(x=>x.cloth.dispose());prior?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of animated){if(a){cloth.update(K.armPoints(a,body,{inX:.19,inY:.71}))}else{const hip=V(l.s*.10,.07,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='author';root.userData.caiyisuSync();root.userData.orchidTriangleCount=()=>countAuthorTriangles(root);root.userData.orchidTriangleTarget=200000;
}
