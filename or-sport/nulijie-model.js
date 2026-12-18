import * as T from 'three';
import {garmentShell,garmentPatch,garmentLimb} from './garment-mesh.js?v=1';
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
function facePoint(x,y,z){
 const jaw=Math.max(0,-y-.13),cheek=Math.exp(-Math.pow((Math.abs(x)-.59)/.27,2)-Math.pow((y+.28)/.32,2));
 const a=x*.242*(1+.11*jaw-.020*Math.max(0,y-.35)),b=y*(y>0?.267:.282)-.020;
 let d=z*.203-.022;
 if(z>0){const G=(cx,cy,sx,sy)=>Math.exp(-Math.pow((x-cx)/sx,2)-Math.pow((y-cy)/sy,2));
 d+=z*(.014*cheek+.011*G(0,-.74,.50,.27)+.014*G(0,.43,.59,.40)-.012*G(-.37,.08,.22,.17)-.012*G(.37,.08,.22,.17));}
 return V(a,b,d);
}
function face(head){const fg=geo('nulijie-face-v4',()=>{const g=new T.SphereGeometry(1,84,56),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=facePoint(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g});mesh(head,fg,SKIN);
 for(const s of [-1,1]){egg(head,SKIN,s*.245,-.040,-.004,.043,.078,.037);egg(head,SHADOW,s*.262,-.044,.021,.018,.043,.012);
 egg(head,0xf3e5db,s*.099,.011,.190,.046,.015,.010);egg(head,0x54382e,s*.100,.012,.202,.015,.012,.005);egg(head,0x201c1c,s*.100,.013,.208,.009,.009,.003);egg(head,0xfff9ef,s*.092,.019,.212,.003,.003,.002);
 tube(head,0x83584d,[[s*.048,.029,.197],[s*.091,.044,.213],[s*.145,.033,.193]],.004);
 tube(head,SHADOW,[[s*.047,-.009,.193],[s*.100,-.022,.207],[s*.149,-.012,.181]],.0025);
 tube(head,SKINL,[[s*.043,-.006,.194],[s*.090,-.019,.212],[s*.142,-.011,.186]],.004);
 tube(head,SHADOW,[[s*.054,.053,.192],[s*.102,.060,.210],[s*.149,.046,.185]],.0025);
 tube(head,0x574344,[[s*.041,.072,.188],[s*.099,.090,.210],[s*.148,.073,.188]],.007);
 tube(head,0xc69b8a,[[s*.112,-.039,.195],[s*.150,-.061,.178],[s*.184,-.073,.150]],.003);
 tube(head,0xc69b8a,[[s*.122,-.091,.175],[s*.149,-.115,.158],[s*.166,-.132,.130]],.003);
 }
 egg(head,SKIN,0,-.029,.201,.037,.060,.027);egg(head,SKIN,0,-.074,.224,.048,.026,.031);
 for(const s of [-1,1])egg(head,SKIN,s*.032,-.086,.212,.026,.020,.025);
 // Expressive open smile as shown on the reference, with visible teeth and cheeks.
 egg(head,0x844a4b,0,-.156,.185,.071,.025,.011);egg(head,0xf4e2ce,0,-.143,.197,.055,.009,.006);
 tube(head,0xb57570,[[-.081,-.129,.192],[-.040,-.125,.209],[0,-.132,.219],[.040,-.125,.209],[.081,-.129,.192]],.006);
 tube(head,0xb9837a,[[-.070,-.169,.185],[0,-.177,.199],[.070,-.169,.185]],.005);
 // Reference skin texture: scattered fine pores and beauty marks, unobtrusive at mobile size.
 for(let side of [-1,1])for(let i=0;i<10;i++){const x=side*(.172+(i%4)*.012),y=-.018-Math.floor(i/4)*.036,z=.144-(i%3)*.004;egg(head,i%3===0?0xa8756b:0xbb8b7a,x,y,z,.0016,.0024,.0013)}
 // Subtle round dark glasses, individual nose pads, ear temples.
 for(const s of [-1,1]){const x=s*.105,y=.021,z=.228;const rim=[];for(let j=0;j<=56;j++){const a=j/56*Math.PI*2;rim.push([x+.079*Math.cos(a),y+.070*Math.sin(a),z-.010*Math.abs(Math.cos(a))]);}
 tube(head,GLASSES,rim,.005);
 const lens=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshPhysicalMaterial({color:0xe3ecf3,transparent:true,opacity:.10,roughness:.13,metalness:0,depthWrite:false,side:T.DoubleSide}));
 lens.scale.set(.075,.066,1);lens.position.set(x,y,z-.006);head.add(lens);
 tube(head,GLASSES,[[s*.188,.061,.230],[s*.246,.055,.132],[s*.263,.019,-.021]],.006);
 egg(head,0x5a554c,s*.017,.040,.238,.007,.008,.005);
 }tube(head,GLASSES,[[-.023,.057,.235],[0,.066,.243],[.023,.057,.235]],.006);
}
function strand(p,color,points,thickness=.009){
 const key='nuli-v4-ribbon-'+JSON.stringify([points,thickness]);
 const g=geo(key,()=>{
  const steps=24,across=4,pos=[],uv=[],indices=[],curve=new T.CatmullRomCurve3(points.map(v=>V(...v)));
  for(let j=0;j<=steps;j++){
   const u=j/steps,center=curve.getPoint(u),tangent=curve.getTangent(Math.max(.001,Math.min(.999,u)));
   let tangentSide=new T.Vector3().crossVectors(tangent,V(0,0,1));
   if(tangentSide.lengthSq()<.001)tangentSide.set(1,0,0);
   tangentSide.normalize();const normal=new T.Vector3().crossVectors(tangentSide,tangent).normalize();
   const width=thickness*(1-.86*Math.pow(u,2));
   for(let k=0;k<=across;k++){
    const t=k/across*2-1,point=center.clone().addScaledVector(tangentSide,width*t)
       .addScaledVector(normal,.22*width*(1-t*t));
    pos.push(point.x,point.y,point.z);uv.push(k/across,u);
    if(j&&k){const q=j*(across+1)+k;indices.push(q,q-1,q-across-1,q-1,q-across-2,q-across-1)}
   }
  }
  const gr=new T.BufferGeometry();gr.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  gr.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gr.setIndex(indices);gr.computeVertexNormals();return gr;
 });
 return mesh(p,g,color);
}
function hair(head){
 // V5 likeness reconstruction: smooth combed-back crown and realistic tied ponytail.
 // Hairlines sit flush against the temples; locks follow the head backward, never spike upward.
 const cap=egg(head,HAIR,0,.158,-.075,.220,.177,.177);
 cap.rotation.z=-.018;
 egg(head,HAIR,0,.222,-.122,.206,.103,.143);
 for(const side of [-1,1]){
  for(let n=0;n<34;n++){
   const u=n/33,x=side*(.018+u*.194),y=.143+.022*Math.cos(u*2.0);
   strand(head,n%9===0?HAIRL:HAIR,[
    [x*.60,.298-.027*u,-.047],
    [x*.88,.255-.014*u,.045],
    [x,y,.125-.020*u],
    [side*(.206+.006*Math.sin(n)),.087-.051*u,.018-.065*u],
    [side*(.150+.015*Math.sin(n*.48)),.036-.053*u,-.203]
   ],.008+(n%5)*.0012);
  }
  // Fine tapering side locks around ears / jaw leading into the hair tie.
  for(let n=0;n<26;n++){
   const u=n/25;
   strand(head,n%8===0?HAIRL:HAIR,[
    [side*(.174+.027*u),.195-.041*u,.066],
    [side*(.221+.014*u),.081-.033*u,.015],
    [side*(.205+.012*Math.sin(n*.4)),-.078-.053*u,-.085],
    [side*(.112+.023*Math.sin(n*.54)),-.069-.039*u,-.222]
   ],.006+(n%4)*.001);
  }
 }
 // Root volume joins head and neck, followed by blue elastic and downward clumped ponytail.
 const root=egg(head,HAIR,0,.038,-.220,.096,.079,.081);
 root.rotation.x=-.13;
 egg(head,BLUE,0,.036,-.282,.055,.027,.045);
 const volume=egg(head,HAIR,0,-.197,-.303,.079,.229,.066);
 volume.rotation.x=-.11;
 for(let n=0;n<86;n++){
  const theta=n/86*Math.PI*2,ring=.038+.034*(n%7)/7;
  const x=Math.cos(theta)*ring,z=-.298+Math.sin(theta)*.045;
  strand(head,n%10===0?HAIRL:HAIR,[
   [x*.67,.047,-.262+Math.sin(theta)*.011],
   [x,-.068,-.303+Math.sin(theta)*.028],
   [x+.010*Math.sin(n*.53),-.235,-.326+Math.sin(theta)*.034],
   [x+.023*Math.sin(n*.34),-.408,-.304+Math.sin(theta)*.026],
   [x+.035*Math.sin(n*.67),-.508-(n%8)*.010,-.301+Math.sin(theta)*.022]
  ],.0058+(n%5)*.0009);
 }
}
function jacket(torso){
 // V9 tracksuit: independent lined garment, with a slightly fuller chest and
 // soft gathered hem, rather than a body-colored rigid solid.
 const coat=garmentShell(torso,'Nuli Jie lined loose blue-gray track jacket',[
  [-.25,.365,.335,0],[-.20,.386,.354,0],[-.09,.427,.390,0],
  [.12,.449,.416,0],[.31,.451,.420,0],[.48,.444,.409,0],
  [.63,.426,.385,0],[.75,.392,.352,0],[.83,.304,.270,0],[.92,.169,.148,0]
 ],(y,a)=>{
  const sn=Math.sin(a),cs=Math.cos(a),boundary=.76-.06*Math.max(0,y);
  if(cs>.24&&Math.abs(Math.abs(sn)-boundary)<.019)return PIPING;
  if((cs>.24&&Math.abs(sn)<boundary)||(y>.61&&cs<-.20))return LIGHT;
  return Math.abs(sn)>.90&&y>.56?DEEP:BLUE;
 },{thickness:.015,rows:62,cols:112,fold:.009});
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
  const piping=ys.map(y=>P(y,side*Math.asin(.76-.06*Math.max(0,y)),.004));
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
function softTube(root,name,color,radii,pattern=null){
 return garmentLimb(root,name,radii,(u,a)=>{
  if(pattern==='jogger'){
   if(u>.935)return CUFF;
   if(Math.abs(Math.sin(a))>.958&&Math.cos(a)>.10)return PIPING;
   if(Math.abs(Math.sin(a))>.9&&Math.cos(a)<-.35)return DEEP;
  }
  if(pattern==='track-sleeve'){
   if(u>.935)return CUFF;
   const diagonal=.35+.087*Math.sin(a);
   if(Math.abs(u-diagonal)<.049)return PIPING;
   if(Math.abs(u-diagonal)<.066)return DEEP;
   if(u<.26&&Math.cos(a)>.10)return LIGHT;
  }
  return color;
 },{thickness:.011,rows:42,cols:40,fold:pattern==='jogger'?.014:.011,cuff:true});
}
export function applyNulijie(rig){
 const {root,body,torso,head,arms,legs,pony}=rig;
 // Reuse the exact classic dancer ('default') hairstyle already constructed in makeRig:
 // keep head's original dark hair cap, side locks, sweeping fringe, and pony object.
 // Only remove classic facial/ear meshes, then install Nuli Jie's own detailed face.
 const classicHair=head.children.filter(o=>o.userData.orSportClassicHair);
 // Do not rebuild, clone or replace the source geometry: these are the original
 // exact hair meshes used by the default "經典舞者" rig.
 if(classicHair.length<4)console.warn('Nuli Jie: missing classic dancer hair mesh tags');
 // The classic ponytail must stay as the original pivot and geometry, so the
 // shared dance rig can animate it. It is a child of head, not just a loose mesh.
 for(const child of [...head.children]){
  if(child===pony||child.userData.orSportClassicHair)continue;
  head.remove(child);
 }
 for(const p of [torso,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();
 if(pony){
  pony.visible=true;
  pony.userData.orSportClassicPonytail=true;
  pony.position.set(0,.19,-.184); // exact default-dancer hair-tie pivot
  pony.rotation.set(0,0,0);
 }
 head.position.y=1.186;head.scale.set(1.08,1.06,1.05);
 face(head);jacket(torso);
 lathe(torso,SKIN,[[.744,.199],[.82,.164],[.90,.145],[1.00,.136],[1.092,.142]],.92);
 const cloth=[];
 for(const a of arms){const sleeve=softTube(root,'Nuli Jie blue-white track sleeve '+a.s,BLUE,[.175,.197,.187,.155,.112],'track-sleeve');cloth.push({a,sleeve});
 egg(a.hand,SKIN,0,.041,0,.068,.084,.046);for(let j=0;j<4;j++){let x=(j-1.5)*.029,h=[.071,.087,.079,.068][j];egg(a.hand,SKIN,x,.101+h*.22,.006,.016,h*.55,.023)}egg(a.hand,SKIN,-a.s*.061,.070,.018,.021,.046,.029).rotation.z=a.s*.4;
 // Ribbed cuff and sewn thickness are integral to the independent sleeve.
 // Gray shoulder yoke and white diagonal stripes now painted directly into the deformable sleeve.
 }
 for(const l of legs){const pants=softTube(root,'Nuli Jie navy joggers '+l.s,PANTS,[.212,.232,.212,.182,.134],'jogger');cloth.push({l,sleeve:pants});
 egg(l.shoe,SHOES,0,.015,.107,.145,.100,.251);egg(l.shoe,SOLE,0,-.063,.11,.158,.040,.255);egg(l.shoe,0x9ca7ae,0,-.092,.11,.158,.015,.250);tube(l.shoe,0xbac4cc,[[-.12,.021,.065],[-.102,.056,.19],[0,.064,.247],[.102,.056,.19],[.12,.021,.065]],.003);egg(l.shoe,0xe7e7e7,0,.042,.207,.129,.071,.122);
 // Contrasting seam is part of the deforming jogger mesh; no floating limb stripes.
 for(let j=0;j<4;j++)tube(l.shoe,0xd2d6d9,[[-.055,.101,.07+j*.034],[0,.110,.075+j*.034],[.055,.101,.07+j*.034]],.005);
 }
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{cloth.forEach(q=>q.sleeve.dispose());oldDispose?.()};
 root.userData.caiyisuSync=()=>{for(const o of cloth){if(o.a){const a=o.a,shoulder=V(a.s*.330,.78,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.34);o.sleeve.update([shoulder,blend,a.fore.position,a.hand.position])}else{const l=o.l,hip=V(l.s*.176,.03,0).applyQuaternion(body.quaternion).add(body.position);o.sleeve.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='nulijie';root.userData.caiyisuSync();
}
