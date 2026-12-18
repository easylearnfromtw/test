import * as T from 'three';
import {garmentShell,garmentPatch} from './garment-mesh.js?v=1';
import * as K from './refined-kit.js?v=3';
// 張家豪 / Zhang Jiahao — three-dimensional micro-Q athlete on shared OR SPORT pose skeleton.
// Receding? No: dense straight dark fringe, pale blue oversized hood, opaque fitted mask,
// relaxed drop-shoulder sweatshirt, cargo trousers, white sneakers.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xd8ac95,SKIN_SHADOW=0xb38c7d,HOOD=0x202023,HOODLIGHT=0x303034,HOODDARK=0x131315,HAIR=0x211c1d,HAIRLIGHT=0x383034,MASK=0x111317,PANTS=0x1c1c1e,SEAM=0x393b3d,SHOES=0x242427,SOLE=0xcbd0d1;
const baseSphere=new T.SphereGeometry(1,40,30),mats=new Map(),geoCache=new Map();
function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.85,side:T.DoubleSide}));return mats.get(c)}
function geometry(k,build){if(!geoCache.has(k))geoCache.set(k,build());return geoCache.get(k)}
function mesh(parent,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function ell(parent,c,x,y,z,rx,ry,rz){const m=mesh(parent,baseSphere,c,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(parent,c,pts,r=.004){return mesh(parent,geometry('t'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(x=>V(...x))),Math.max(16,pts.length*5),r,7,false)),c)}
function lathe(parent,c,rings,zScale=1){const m=mesh(parent,geometry('l'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=zScale;return m}
function panel(parent,c,pts,z){const g=geometry('p'+JSON.stringify(pts),()=>{const path=new T.Shape();path.moveTo(...pts[0]);for(const q of pts.slice(1))path.lineTo(...q);path.closePath();return new T.ShapeGeometry(path)});const m=mesh(parent,g,c);m.position.z=z;return m}
function box(parent,c,x,y,z,w,h,d){return mesh(parent,geometry('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
// V3 refined head (refined-kit.js): broad full face, small eyes behind thin metal frames,
// short centre-parted hair under a deep black hood, black cloth mask with a white zigzag mark.
const SPEC={W:.272,Hu:.268,Hd:.315,Df:.252,Db:.262,jaw:.06,jawStart:-.2,fat:.13,crown:0,backBulge:.010,
 eyeX:.40,eyeY:.0,eyeSX:.17,eyeSY:.12,socket:.009,brow:.007,browY:.19,foreheadSlope:.02,
 nose:.024,noseY:-.30,noseW:.10,noseTip:.016,alae:.012,noseRoot:.25,
 mouthY:-.56,lip:.005,lipW:.19,smile:.2,muzzle:.010,chin:.006,chinY:-.86,
 cheekbone:.005,cheek:.022,nlf:0,bags:.004,underJaw:.035,temple:.02};
let built=null;
const hairMask=d=>{if(d.z<-.2)return 1;const ax=Math.abs(d.x);return K.smooth(-.02,.06,d.y-(.50+.05*ax*ax)+.35*K.smooth(.6,.95,ax))};
function face(head){
 if(!built){const H=K.headShape(SPEC),P=K.painter(1536,768);
  K.paintSkin(P,{skin:SKIN,seed:23,blush:.12,warm:0xd08470,pores:5});
  K.paintHairline(P,{mask:d=>hairMask(d)*1.3,color:HAIR,alpha:.55,res:2,rows:[0,.7]});
  K.paintEyeArea(P,{x:.40,y:0,alpha:.16,shadow:0x80503f});
  K.paintBrows(P,{x0:.12,x1:.50,y:.20,arch:.022,th:.040,color:0x2a2222,alpha:.72,count:170,seed:6,tail:.6});
  built={H,tex:K.skinTexture(P)};}
 const {H,tex}=built;
 K.headMesh(head,H,{texture:tex,name:'Zhang Jiahao sculpted head'});
 K.addEyes(head,H,{r:.033,sx:1.30,open:.30,lower:-.40,corner:.86,tilt:.05,iris:0x34231d,irisR:.62,lid:0xc89a85,lash:0x1a1414,lashW:.0022,lashOuter:1.2,yaw:.35});
 const ears=K.addEars(head,H,{y:-.07,z:-.10,h:.074,w:.046,t:.019,flare:.35,color:0xd3a18c});
 // short, thinning centre-parted hair
 K.hairCap(head,H,{mask:hairMask,base:-.002,thick:(d,m)=>.009*m,color:0x1d1a1b,color2:0x3a3335,groove:.0008,freq:80,flow:d=>Math.atan2(Math.abs(d.x)+.02,d.y),NU:160,NV:110,rough:.6,name:'Zhang Jiahao short hair'});
 const b=new K.Batch();for(const s of [-1,1])for(let j=0;j<6;j++){const x=s*(.04+.06*j),p0=K.scalp(H,x*.6,.92,.38,.008),p1=K.scalp(H,x*1.2,.70,.70,.009),p2=K.scalp(H,x*1.5+s*.02,.50+.03*Math.sin(j*2),.82,.006);b.sweep([p0,p1,p2,p2.clone().add(V(s*.008,-.025,.003))],{w:.010,d:.003,color:j%2?0x1d1a1b:0x2a2426,taper:t=>1-.85*K.smooth(.5,1,t)})}
 b.mesh(head,'Zhang Jiahao fringe strands',{rough:.6});
 K.addGlasses(head,H,ears,{shape:'rect',sq:3.4,w:.060,h:.040,r:.0027,color:0x9d8f74,metal:.7,gap:.020,wrap:.8,lens:.08,dy:.006,taper:.12});
 const mask=K.faceMask(head,H,{top:-.13,bottom:-.99,side:.80,lift:.007,color:0x111214,tent:.85});
 // white zigzag mark on the mask (generic angular W)
 const mk=new K.Batch(),pt=(u,v)=>mask.point(u,v);
 mk.sweep([pt(-.36,.34),pt(-.19,.66),pt(0,.40),pt(.19,.66),pt(.36,.34)].map(q=>q.clone()),{w:.0052,d:.0016,color:0xf4f3f0,sides:6,outward:()=>V(0,0,1)});
 mk.sweep([pt(-.30,.58),pt(.30,.46)],{w:.0040,d:.0014,color:0xf4f3f0,sides:6,outward:()=>V(0,0,1)});
 mk.mesh(head,'Mask zigzag mark',{rough:.7});
 return {H,ears};
}
// Hood frame and mesh genuinely wrap around hair/face, with visible inner lip and fabric depth.
function hood(head,H){K.hood(head,H,{color:HOOD,inflate:.044,ox:.68,oy:.80,oyc:-.04,drop:.34,neckR:.24,shoulder:.10,rim:.017,rimColor:HOODLIGHT,peak:.006})}
// Full-zip heavyweight hoodie on a heavy, rounded torso.
function sweatshirt(torso){
 const prof=[[-.27,.405,.405,0],[-.20,.428,.440,0],[-.05,.462,.500,0],[.12,.482,.512,0],[.30,.492,.492,0],[.48,.484,.448,0],[.64,.468,.400,0],[.75,.476,.360,0],[.83,.452,.302,0],[.89,.360,.235,0],[.94,.240,.185,0],[.97,.190,.170,0]];
 const s=garmentShell(torso,'Zhang Jiahao heavyweight black hoodie',prof,(y,a)=>Math.abs(Math.sin(a))>.97&&y>.5?HOODLIGHT:HOOD,{thickness:.014,rows:60,cols:110,fold:.006});
 garmentShell(torso,'Zhang Jiahao ribbed hem',[[-.30,.398,.398,0],[-.27,.410,.412,0],[-.235,.418,.425,0]],(y,a)=>Math.cos(a*80)>.3?0x1a1a1c:HOODDARK,{thickness:.012,rows:8,cols:120,fold:.001});
 const P=(y,a,o=.004)=>s.point(y,a,o);
 const b=new K.Batch();
 // zipper: tape, teeth line and pull
 const zy=Array.from({length:16},(_,i)=>-.26+i*.078);
 b.sweep(zy.map(y=>P(y,0,.004)),{w:.009,d:.002,color:0x2a2a2d,outward:()=>V(0,0,1),sides:6});
 b.sweep(zy.map(y=>P(y,0,.007)),{w:.0028,color:0x9ea1a8,sides:6});
 const pull=P(.30,0,.014);b.merge(new T.BoxGeometry(.016,.05,.008),0xb4b6bb,new T.Matrix4().makeTranslation(pull.x,pull.y,pull.z));
 // drawstrings with aglets
 for(const sgn of [-1,1]){const q=[P(.93,sgn*.30,.02),P(.82,sgn*.24,.012),P(.62,sgn*.20,.010),P(.46,sgn*.19,.010)];b.sweep(q,{w:.0055,color:0xeaeaea,sides:8});const e=q[3];b.merge(new T.CylinderGeometry(.006,.006,.03,10),0xd8d8d8,new T.Matrix4().makeTranslation(e.x,e.y-.015,e.z))}
 // small white chest mark (generic angular W)
 b.sweep([P(.70,.26,.006),P(.64,.33,.006),P(.69,.40,.006),P(.64,.47,.006),P(.70,.54,.006)],{w:.0045,d:.0015,color:0xf2f2f0,sides:6,outward:p=>V(p.x,0,p.z).normalize()});
 // stitch seams at the sides and raglan lines
 for(const sgn of [-1,1]){b.sweep([P(-.22,sgn*1.57,.003),P(.2,sgn*1.57,.003),P(.6,sgn*1.55,.003)],{w:.0022,color:0x2c2c30,sides:5});b.sweep([P(.86,sgn*.55,.003),P(.70,sgn*1.0,.003),P(.56,sgn*1.40,.003)],{w:.0022,color:0x2c2c30,sides:5})}
 b.mesh(torso,'Zhang Jiahao zipper, drawstrings and seams',{rough:.6});
 // split kangaroo pocket (full-zip style), raised welts
 for(const sgn of [-1,1]){K.surfacePatch(torso,(u,v,o)=>{const y=.20-.32*v,w=.70+.14*Math.min(1,v*2);return P(y,sgn*(.06+u*(w-.06)),.009+o)},{nu:14,nv:10,color:0x1b1b1e,thickness:.009,name:'Hoodie pocket'});
  const w=new K.Batch();w.sweep([P(.20,sgn*.70,.016),P(.06,sgn*.80,.016),P(-.06,sgn*.86,.016)],{w:.004,color:0x2b2b2f,sides:6});w.mesh(torso,'Pocket welt')}
}
function sleeveOrPant(root,name,color,rads){const N=24,M=30,g=new T.BufferGeometry(),pos=new Float32Array((M+1)*(N+1)*3),idx=[];
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setIndex(idx);
 const obj=mesh(root,g,color);obj.name=name;obj.frustumCulled=false;
 return {g,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),attr=g.attributes.position;
 for(let j=0;j<=M;j++){const u=j/M,p=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u))),normal=V(0,0,1).addScaledVector(axis,-axis.z);if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(axis,-axis.x);normal.normalize();
 const b=new T.Vector3().crossVectors(axis,normal).normalize(),n=Math.min(rads.length-2,Math.floor(u*(rads.length-1))),t=u*(rads.length-1)-n,r=T.MathUtils.lerp(rads[n],rads[n+1],t);
 for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,wrinkle=1+.008*Math.sin(7*a+u*25);const q=p.clone().addScaledVector(normal,r*.87*Math.cos(a)*wrinkle).addScaledVector(b,r*Math.sin(a)*wrinkle);attr.setXYZ(j*(N+1)+k,q.x,q.y,q.z)}}attr.needsUpdate=true;g.computeVertexNormals()}}}
export function applyZhangjiahao(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;
 head.position.y=1.19;head.scale.set(1,1,1);
 const {H}=face(head);hood(head,H);sweatshirt(torso);K.pelvis(torso,PANTS,{w:1.32,d:1.35});
 const neck=new T.LatheGeometry([[.70,.24],[.82,.22],[.95,.19],[1.06,.18],[1.12,.19]].map(([y,r])=>new T.Vector2(r,y)),40);K.addMesh(torso,neck,K.material(SKIN,{rough:.6}),'Neck');
 const dynamic=[];
 for(const a of arms){const sleeve=sleeveOrPant(root,'Heavyweight black fleece sleeve '+a.s,HOOD,[.185,.218,.204,.175,.124]);dynamic.push({a,cloth:sleeve});
 const hand=ell(a.hand,SKIN,0,.041,0,.063,.088,.044);for(let j=0;j<4;j++){let x=(j-1.5)*.028;ell(a.hand,SKIN,x,.102+.009*(j%2),0,.015,.052,.02)}ell(a.hand,SKIN,-a.s*.059,.064,.011,.020,.045,.026).rotation.z=a.s*.42;
 lathe(a.fore,HOODDARK,[[.88,.098],[.95,.093]],1);
 }
 for(const l of legs){const pant=sleeveOrPant(root,'Loose black fleece joggers '+l.s,PANTS,[.17,.256,.239,.215,.165]);dynamic.push({l,cloth:pant});
 // Big 3D cargo pockets on outer thighs follow the upper leg joints.
 // Soft loose folds at knees; no cargo pocket on the reference sweatpants.
 for(let j=0;j<3;j++)tube(l.thigh,SEAM,[[l.s*.080,.15+j*.055,.180],[l.s*.015,.142+j*.055,.190],[-l.s*.055,.152+j*.055,.170]],.0025);
 K.shoe(l.shoe,{type:'sneaker',color:0x222225,sole:0xeeeeec,soleTop:0xf6f6f4,lace:0x2f2f33,accent:0x2a2a2e,len:.53,wid:.158,stitch:0x3a3a3e});
 }
 const prevDispose=root.userData.orchidDispose;root.userData.orchidDispose=()=>{dynamic.forEach(x=>x.cloth.g.dispose());prevDispose?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of dynamic){if(a){cloth.update(K.armPoints(a,body,{inX:.24,inY:.67,drop:.07,out:.02}))}else{const hip=V(l.s*.12,.07,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='zhangjiahao';root.userData.caiyisuSync();
}
