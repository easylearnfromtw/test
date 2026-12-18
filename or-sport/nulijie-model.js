import * as T from 'three';
import {garmentShell,garmentPatch,garmentLimb} from './garment-mesh.js?v=1';
import * as K from './refined-kit.js?v=3';
// 努力姐 / Nuli Jie: photo-reference-derived micro-Q sport character for OR SPORT shared rig.
// Repainted blue-gray-white track suit, round spectacles, inherited classic dancer ponytail.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xdfb49e, SKINL=0xf3c6ad, SHADOW=0xb98775, HAIR=0x242125, HAIRL=0x41383e;
const BLUE=0x244c91, DEEP=0x16366f, LIGHT=0xd9dce2, PIPING=0xf7f8fa, CUFF=0x1c3c7a, GLASSES=0x1e1e23, PANTS=0x213f7e, SHOES=0xf0f0eb, SOLE=0xcbd0d4;
const SEAM=0x9ba8bf, PANEL_SHADE=0xb9c0cf, ZIPPER=0xc9cdd5;
const sphere=new T.SphereGeometry(1,36,28), geometries=new Map(), materials=new Map();
function mat(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide}));return materials.get(c)}
function geo(k,make){if(!geometries.has(k))geometries.set(k,make());return geometries.get(k)}
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function egg(p,c,x,y,z,rx,ry,rz){const m=mesh(p,sphere,c,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(p,c,pts,r=.004){return mesh(p,geo('tube'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),Math.max(14,pts.length*6),r,7,false)),c)}
function lathe(p,c,rings,zScale=1){const m=mesh(p,geo('lathe'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=zScale;return m}
function panel(p,c,pts,z){const g=geo('panel'+JSON.stringify(pts),()=>{const sh=new T.Shape();sh.moveTo(...pts[0]);for(const q of pts.slice(1))sh.lineTo(...q);sh.closePath();return new T.ShapeGeometry(sh)});const m=mesh(p,g,c);m.position.z=z;return m}
function box(p,c,x,y,z,w,h,d){return mesh(p,geo('box'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
// V10 refined head (refined-kit.js): round full face, freckles, round black frames,
// hair combed back into a low ponytail with a navy scrunchie; ponytail rides the rig's pony pivot.
const SPEC={W:.262,Hu:.272,Hd:.300,Df:.250,Db:.262,jaw:.14,jawStart:-.15,fat:.10,crown:.004,backBulge:.010,
 eyeX:.40,eyeY:.0,eyeSX:.18,eyeSY:.13,socket:.010,brow:.006,browY:.20,foreheadSlope:.02,
 nose:.022,noseY:-.30,noseW:.095,noseTip:.016,alae:.011,noseRoot:.25,
 mouthY:-.555,lip:.0058,lipW:.20,smile:.9,muzzle:.010,chin:.008,chinY:-.86,
 cheekbone:.006,cheek:.018,nlf:.0015,bags:.002,underJaw:.020,temple:.02};
let built=null;
const hairMask=d=>{const ax=Math.abs(d.x);const line=.56+.06*ax*ax-.10*K.smooth(.6,.95,ax),front=K.smooth(-.02,.07,d.y-line+.42*K.smooth(.62,.97,ax)),back=K.smooth(-.80,-.62,d.y+.10*ax);return front+(back-front)*K.smooth(.18,-.12,d.z)};
function face(head){
 if(!built){const H=K.headShape(SPEC),P=K.painter(1536,768);
  K.paintSkin(P,{skin:SKIN,seed:9,blush:.13,warm:0xd47f72,pores:5});
  K.paintHairline(P,{mask:d=>hairMask(d)*1.4,color:HAIR,alpha:.7,res:2,rows:[0,.8]});
  K.paintEyeArea(P,{x:.40,y:0,alpha:.12,shadow:0x86564a});
  K.paintBrows(P,{x0:.11,x1:.50,y:.21,arch:.03,th:.040,color:0x2b2221,alpha:.78,count:200,seed:4,tail:.6});
  K.paintLips(P,{y:-.555,w:.19,up:.032,down:.045,color:0xc0716a,alpha:.75,smile:.9,open:.022,teeth:.55,line:0x7a3d3a,gloss:.15});
  K.paintDots(P,{region:r=>{const s=r()<.5?-1:1;return [s*(.18+.36*r()),-.05-.32*r()]},count:70,color:0x9b6450,size:.0045,alpha:.45,seed:3});
  K.paintDots(P,{region:r=>[(r()-.5)*.18,-.12-.15*r()],count:14,color:0x9b6450,size:.004,alpha:.4,seed:8});
  K.paintDots(P,{region:r=>[[.47,-.42],[-.22,-.66],[.30,.05]][Math.floor(r()*3)],count:3,color:0x5e3a2e,size:.007,alpha:.8,seed:2});
  built={H,tex:K.skinTexture(P)};}
 const {H,tex}=built;
 K.headMesh(head,H,{texture:tex,name:'Nuli Jie sculpted head'});
 K.addEyes(head,H,{r:.036,sx:1.24,open:.40,lower:-.44,corner:.86,tilt:.04,iris:0x3a2620,irisR:.62,lid:0xd29f88,lash:0x161112,lashW:.0026,lashOuter:1.4,crease:.2,creaseColor:0xb07a68,yaw:.35});
 const ears=K.addEars(head,H,{y:-.06,z:-.10,h:.070,w:.044,t:.017,flare:.32,color:0xdaa891});
 K.addGlasses(head,H,ears,{shape:'round',sq:2.15,w:.064,h:.056,r:.0046,color:0x141416,gap:.016,wrap:.85,lens:.10,dy:.004});
 return {H,ears};
}
function hairstyle(head,H,pony){
 const tieDir=V(0,.06,-1).normalize();
 const flow=d=>{const a=tieDir,x=V().crossVectors(a,V(0,1,0)).normalize(),y=V().crossVectors(x,a);return Math.atan2(d.dot(x),d.dot(y))};
 K.hairCap(head,H,{mask:hairMask,base:-.0025,thick:(d,m)=>(.010+.008*Math.max(0,d.y))*m,color:0x1b191c,color2:0x3d3639,groove:.0012,freq:44,flow,NU:200,NV:130,rough:.5,name:'Nuli Jie combed-back hair'});
 const b=new K.Batch();
 // a few loose wisps at the temples, as in the reference
 for(const s of [-1,1])for(let j=0;j<3;j++){const p0=K.scalp(H,s*(.78+.05*j),.42-.05*j,.45-.1*j,.008),p1=K.scalp(H,s*(.95),.12-.06*j,.25-.08*j,.012),p2=K.scalp(H,s*.97,-.22-.08*j,.18-.06*j,.010);b.sweep([p0,p1,p2,p2.clone().add(V(s*.006,-.04,.004))],{w:.006,d:.0025,color:0x241f22,taper:t=>1-.85*t})}
 b.mesh(head,'Nuli Jie loose wisps',{rough:.5});
 // ponytail on the rig's animated pony pivot
 const tie=K.scalp(H,tieDir.x,tieDir.y,tieDir.z,.012);
 pony.clear();head.add(pony);pony.visible=true;pony.position.copy(tie);pony.rotation.set(0,0,0);
 const sc=new T.Mesh(new T.TorusGeometry(.036,.017,14,36),new T.MeshStandardMaterial({color:0x1f3a73,roughness:.9}));sc.scale.set(1,1,.8);sc.rotation.x=-.25;pony.add(sc);sc.name='Navy scrunchie';
 const bb=new K.Batch(),r=K.rng(5);
 for(let j=0;j<14;j++){const a=j/14*Math.PI*2,rr=.012+.01*r(),x=Math.cos(a)*rr,z=Math.sin(a)*rr*.8-.01;const L=.32+.07*r();
  bb.sweep([V(x*.6,.0,z*.6+.004),V(x*1.6,-.06,z*1.4-.03),V(x*1.9+.008*Math.sin(j),-.16,z*1.5-.05),V(x*1.5+.01*Math.sin(j*2),-L*.82,z*1.2-.045),V(x*.8,-L,z*.8-.03)],{w:.026,d:.012,color:[0x1b191c,0x252124,0x302a2d][j%3],sides:10,outward:p=>V(p.x,0,p.z+.02).normalize(),taper:t=>(.8+.2*K.smooth(0,.2,t))*(1-.9*K.smooth(.6,1,t)),shade:(c,t,a)=>c.multiplyScalar(.85+.25*Math.cos(a*2+j))});}
 bb.mesh(pony,'Nuli Jie ponytail',{rough:.5});
}
function jacket(torso){
 // V9 tracksuit: independent lined garment, with a slightly fuller chest and
 // soft gathered hem, rather than a body-colored rigid solid.
 const jacketProfile=[[-.25,.365,.335,0],[-.20,.386,.354,0],[-.09,.427,.390,0],
  [.12,.449,.416,0],[.31,.451,.420,0],[.48,.444,.409,0],
  [.63,.432,.388,0],[.73,.438,.366,0],[.81,.430,.318,0],[.87,.355,.255,0],[.925,.235,.180,0],[.95,.185,.160,0]];
 const jacketColor=(y,a)=>{
  const sn=Math.sin(a),cs=Math.cos(a),boundary=(.76-.06*Math.max(0,y))*(1-.42*K.smooth(.52,.78,y));
  if(cs>.24&&Math.abs(Math.abs(sn)-boundary)<.019)return PIPING;
  if((cs>.24&&Math.abs(sn)<boundary)||(y>.61&&cs<-.20&&Math.abs(sn)<.62))return LIGHT;
  return BLUE;
 };
 const coat=garmentShell(torso,'Nuli Jie lined loose blue-gray track jacket',jacketProfile,()=>0xffffff,{thickness:.015,rows:62,cols:112,fold:.006});
 coat.mesh.material.map=K.garmentMap(jacketColor,-.25,.94,{W:1024,H:512});coat.mesh.material.needsUpdate=true;
 const P=(y,a,o=.003)=>coat.point(y,a,o).toArray();
 // Ribbed elastic band and double-layer stand collar with visible rolled edges.
 garmentShell(torso,'Nuli Jie ribbed elastic waistband',[
  [-.263,.349,.320,0],[-.25,.371,.341,0],[-.207,.389,.356,0],[-.186,.392,.360,0]
 ],(y,a)=>Math.cos(a*70)>.35?0x234887:CUFF,{thickness:.013,rows:16,cols:100,fold:.002});
 garmentShell(torso,'Nuli Jie thick standing collar',[
  [.815,.221,.196,0],[.864,.192,.170,0],[.91,.158,.139,0],[.94,.142,.124,0]
 ],()=>DEEP,{thickness:.014,rows:20,cols:72,fold:.002});
 for(const side of [-1,1]){
  // White piping and sewn side seams follow the actual curved garment.
  const ys=[-.18,.03,.24,.46,.64,.76];
  const piping=ys.map(y=>P(y,side*Math.asin((.76-.06*Math.max(0,y))*(1-.42*K.smooth(.52,.78,y))),.004));
  tube(torso,PIPING,piping,.0028);
  tube(torso,0x1b3971,[P(-.18,side*1.50),P(.10,side*1.52),P(.43,side*1.55),P(.68,side*1.48)],.0028);
  // Angled pocket welt on the front, with a raised fabric lip and seam.
  const pocket=[P(.23,side*.76,.009),P(.135,side*1.17,.009),P(.096,side*1.13,.009),P(.191,side*.72,.009)];
  garmentPatch(torso,'Nuli Jie slanted pocket welt',pocket,BLUE,.012);
  tube(torso,DEEP,[P(.216,side*.77,.014),P(.176,side*.94,.014),P(.121,side*1.13,.014)],.0034);
  // Shoulder sewing detail on both front and rear.
  tube(torso,SEAM,[P(.79,side*.82),P(.76,side*1.33),P(.72,side*1.88),P(.69,side*2.35)],.0026);
 }
 // Zipper follows the outer jacket rather than a flat plane in space.
 const zipperYs=Array.from({length:21},(_,i)=>-.18+i*.052);
 tube(torso,0x78869e,zipperYs.map(y=>P(y,0,.008)),.006);
 tube(torso,ZIPPER,zipperYs.map(y=>P(y,0,.015)),.0026);
 // Individual zipper teeth use a single instanced mesh.
 const zg=new T.BoxGeometry(.012,.004,.004),zm=new T.MeshStandardMaterial({color:ZIPPER,roughness:.48,metalness:.15});
 const teeth=new T.InstancedMesh(zg,zm,66),dummy=new T.Object3D();
 for(let i=0;i<66;i++){const y=-.16+i*.0145,q=P(y,0,.017);dummy.position.set(...q);dummy.position.x+=(i%2?1:-1)*.002;dummy.updateMatrix();teeth.setMatrixAt(i,dummy.matrix);}
 teeth.name='Nuli Jie individual zipper teeth';teeth.castShadow=true;teeth.instanceMatrix.needsUpdate=true;torso.add(teeth);
 const pull=P(.66,0,.024);const tab=box(torso,ZIPPER,pull[0],pull[1],pull[2],.018,.045,.012);tab.rotation.z=-.12;
 const loop=mesh(torso,new T.TorusGeometry(.009,.0025,8,18),DEEP,pull[0],pull[1]-.019,pull[2]+.008);loop.scale.y=1.35;
}
let sleeveMap=null;
function trackSleeveMap(){
 // clean raglan stripe painted in UV space (u along the sleeve, v around it): no stair-stepping
 if(sleeveMap)return sleeveMap;const W=256,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const hex=h=>'#'+h.toString(16).padStart(6,'0');x.fillStyle=hex(BLUE);x.fillRect(0,0,W,H);
 const band=(half,col)=>{x.fillStyle=hex(col);x.beginPath();for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,u=.50+.05*Math.sin(a);x.lineTo(i/64*W,(1-u-half)*H)}for(let i=64;i>=0;i--){const a=i/64*Math.PI*2,u=.50+.05*Math.sin(a);x.lineTo(i/64*W,(1-u+half)*H)}x.closePath();x.fill()};
 band(.044,DEEP);band(.030,PIPING);x.fillStyle=hex(CUFF);x.fillRect(0,0,W,.065*H);
 for(let i=0;i<W;i+=4){x.fillStyle='rgba(0,0,0,.08)';x.fillRect(i,0,2,.065*H)}
 sleeveMap=new T.CanvasTexture(c);sleeveMap.colorSpace=T.SRGBColorSpace;sleeveMap.anisotropy=4;sleeveMap.needsUpdate=true;return sleeveMap;
}
function softTube(root,name,color,radii,pattern=null){
 const cloth=garmentLimb(root,name,radii,(u,a)=>{
  if(pattern==='jogger'){
   if(u>.935)return CUFF;
   if(Math.abs(Math.sin(a))>.958&&Math.cos(a)>.10)return PIPING;
   if(Math.abs(Math.sin(a))>.9&&Math.cos(a)<-.35)return DEEP;
  }
  if(pattern==='track-sleeve')return 0xffffff;
  return color;
 },{thickness:.011,rows:42,cols:40,fold:pattern==='jogger'?.014:.008,cuff:true});
 if(pattern==='track-sleeve'){cloth.material.map=trackSleeveMap();cloth.material.needsUpdate=true}
 return cloth;
}
export function applyNulijie(rig){
 const {root,body,torso,head,arms,legs,pony}=rig;
 for(const p of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();
 if(pony)pony.visible=true;
 head.position.y=1.186;head.scale.set(1,1,1);
 const {H}=face(head);hairstyle(head,H,pony);jacket(torso);K.pelvis(torso,PANTS,{w:1.2,d:1.15});
 lathe(torso,SKIN,[[.744,.199],[.82,.164],[.90,.145],[1.00,.136],[1.092,.142]],.92);
 const cloth=[];
 for(const a of arms){const sleeve=softTube(root,'Nuli Jie blue-white track sleeve '+a.s,BLUE,[.165,.190,.182,.152,.112],'track-sleeve');cloth.push({a,sleeve});
 egg(a.hand,SKIN,0,.041,0,.068,.084,.046);for(let j=0;j<4;j++){let x=(j-1.5)*.029,h=[.071,.087,.079,.068][j];egg(a.hand,SKIN,x,.101+h*.22,.006,.016,h*.55,.023)}egg(a.hand,SKIN,-a.s*.061,.070,.018,.021,.046,.029).rotation.z=a.s*.4;
 // Ribbed cuff and sewn thickness are integral to the independent sleeve.
 // Gray shoulder yoke and white diagonal stripes now painted directly into the deformable sleeve.
 }
 for(const l of legs){const pants=softTube(root,'Nuli Jie navy joggers '+l.s,PANTS,[.16,.232,.212,.182,.134],'jogger');cloth.push({l,sleeve:pants});
 K.shoe(l.shoe,{type:'sneaker',color:0xf1f1ec,sole:0xc9ced2,soleTop:0xeceef0,lace:0xf8f8f8,accent:0xdde1e5,len:.52,wid:.15});
 }
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{cloth.forEach(q=>q.sleeve.dispose());oldDispose?.()};
 root.userData.caiyisuSync=()=>{for(const o of cloth){if(o.a){o.sleeve.update(K.armPoints(o.a,body,{inX:.22,inY:.69,drop:.06}))}else{const l=o.l,hip=V(l.s*.11,.07,0).applyQuaternion(body.quaternion).add(body.position);o.sleeve.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='nulijie';root.userData.caiyisuSync();
}
