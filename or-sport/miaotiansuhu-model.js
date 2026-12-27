import * as T from 'three';
// OR-SPORT ORIGINAL: 喵天蘇護. Shared procedural mesh; do not fork into individual sports.
// The supplied photographs are visual references only; no photograph is embedded.
export const MIAOTIANSUHU_ID='miaotiansuhu';
export function applyMiaotiansuhu({root,body,torso,head,pony,arms,legs}){
 const resources=new Set();
 const geo=(g)=>{resources.add(g);return g};
 const mat=(color,roughness=.86)=>{const m=new T.MeshStandardMaterial({color,roughness});resources.add(m);return m};
 const fur=mat(0x17161c),soft=mat(0x211f26),dark=mat(0x100f14),ear=mat(0x353039),nose=mat(0x2c232b,.54),gold=mat(0x9b9956,.32),pupil=mat(0x08090b,.27),shine=mat(0xe8e6d6,.25),tooth=mat(0xe4d9b8,.45);
 const sphere=geo(new T.SphereGeometry(1,24,18)),small=geo(new T.SphereGeometry(1,12,10));
 function add(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function ell(p,m,x,y,z,a,b,c,detail=true){const o=add(p,detail?sphere:small,m,x,y,z);o.scale.set(a,b,c);return o}
 function group(p,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
 function lathe(p,m,points,depth=1){const o=add(p,geo(new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),24)),m);o.scale.z=depth;return o}
 function tube(p,m,pts,r,segments=16){return add(p,geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),segments,r,7,false)),m)}
 torso.clear();torso.scale.set(1,1,1);for(const x of [...head.children])if(x!==pony)head.remove(x);pony.clear();
 // Broad pear-shaped torso overlaps the upper leg attachment to preserve a short feline silhouette.
 lathe(torso,fur,[[-.85,0],[-.76,.24],[-.57,.41],[-.32,.48],[-.06,.49],[.21,.45],[.48,.37],[.71,.34],[.88,.27],[1.02,.17],[1.12,0]],.82);
 ell(torso,soft,0,.20,.24,.29,.54,.17);
 const tail=group(torso,0,-.48,-.31);
 tube(tail,fur,[[0,0,0],[0,-.06,-.26],[.12,.02,-.49],[.30,.20,-.62],[.38,.39,-.64],[.35,.54,-.57]],.077,24);
 ell(tail,fur,.35,.54,-.57,.078,.078,.078);
 // Feline skull, cheeks, muzzle and sculpted triangular ears.
 ell(head,fur,0,.04,-.02,.40,.37,.32);
 ell(head,fur,0,-.14,.10,.35,.24,.29);
 function earMesh(s){
  const o=group(head,s*.245,.25,-.035);o.rotation.z=-s*.16;
  const shape=new T.Shape();shape.moveTo(-.12,0);shape.quadraticCurveTo(-.15,.18,-.05,.40);shape.quadraticCurveTo(-.02,.45,.015,.40);shape.quadraticCurveTo(.13,.22,.14,0);shape.closePath();
  const g=geo(new T.ExtrudeGeometry(shape,{depth:.085,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:3,steps:1,curveSegments:10}));
  add(o,g,fur,0,0,-.06);
  const inner=new T.Shape();inner.moveTo(-.075,.05);inner.quadraticCurveTo(-.085,.19,-.018,.32);inner.quadraticCurveTo(.057,.19,.085,.05);inner.closePath();
  add(o,geo(new T.ShapeGeometry(inner,12)),ear,0,0,.068);
 }
 earMesh(-1);earMesh(1);
 for(const s of [-1,1]){
  const eye=group(head,s*.158,.073,.263);eye.rotation.y=s*.27;eye.rotation.z=s*.055;
  ell(eye,dark,0,0,0,.119,.084,.047);
  ell(eye,gold,0,0,.026,.089,.064,.033);
  ell(eye,pupil,0,0,.054,.026,.058,.015);
  ell(eye,shine,-.021,.025,.066,.014,.013,.007,false);
  tube(eye,fur,[[-.11,.022,.019],[-.055,.070,.046],[.030,.073,.046],[.11,.019,.019]],.012);
  ell(head,soft,s*.104,-.105,.28,.113,.086,.067);
  for(let n=0;n<3;n++)tube(head,soft,[[s*.20,-.11-n*.026,.29],[s*.29,-.10-n*.029,.30],[s*.37,-.10-n*.044,.29]],.0028,6);
 }
 const ns=new T.Shape();ns.moveTo(-.061,.025);ns.quadraticCurveTo(0,.041,.061,.025);ns.quadraticCurveTo(.058,-.013,0,-.042);ns.quadraticCurveTo(-.058,-.013,-.061,.025);
 add(head,geo(new T.ExtrudeGeometry(ns,{depth:.025,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:2,steps:1})),nose,0,-.052,.344);
 // Teeth are modeled independently rather than baked into the face. Smile is optional.
 const smile=group(head,0,-.186,.294),neutral=group(head,0,-.168,.325);
 ell(smile,dark,0,0,0,.16,.063,.052);
 for(let j=0;j<10;j++){const x=(j-4.5)*.027;const y=.015-.020*(x/.135)**2;const z=.040-.017*(x/.135)**2;const o=ell(smile,tooth,x,y,z,.012,.021,.012,false);o.rotation.z=-x*.30}
 tube(neutral,dark,[[-.09,.01,0],[0,-.018,.016],[.09,.01,0]],.008,10);
 // Existing joint transforms retain game grip positions; overlapping ends avoid visible gaps.
 for(const {s,sleeve,fore,hand} of arms){
  sleeve.clear();fore.clear();hand.clear();
  lathe(sleeve,fur,[[-.20,0],[-.13,.11],[0,.155],[.32,.165],[.65,.142],[.90,.133],[1.08,.11],[1.18,0]]);
  lathe(fore,fur,[[-.17,0],[-.05,.125],[.25,.143],[.55,.13],[.85,.092],[1.04,.083],[1.13,0]]);
  ell(hand,fur,0,.045,0,.104,.13,.065);
  for(let n=0;n<4;n++){const o=ell(hand,fur,(n-1.5)*.045,.137-.011*Math.abs(n-1.5),0,.032,.093,.034,false);o.rotation.z=(1.5-n)*.11}
  ell(hand,fur,-s*.09,.064,.017,.045,.085,.041,false).rotation.z=s*.55;
 }
 for(const {thigh,calf,shoe} of legs){
  thigh.clear();calf.clear();shoe.clear();
  lathe(thigh,fur,[[-.12,0],[0,.19],[.27,.20],[.62,.18],[.91,.15],[1.12,.11],[1.18,0]]);
  lathe(calf,fur,[[-.14,0],[0,.14],[.28,.15],[.64,.12],[.93,.095],[1.08,.09],[1.16,0]]);
  ell(shoe,fur,0,-.025,.052,.136,.112,.195);
  for(let n=0;n<3;n++)ell(shoe,fur,(n-1)*.066,-.032,.175,.046,.069,.075,false);
 }
 const priorSync=root.userData.caiyisuSync;
 root.userData.caiyisuSync=(p={},t=0)=>{priorSync?.(p,t);const emotion=root.userData.orSportResultEmotion;const happy=emotion==='win'||(!emotion&&!p.fall&&!p.dive);smile.visible=happy;neutral.visible=!happy;tail.rotation.y=.20*Math.sin(t*2.4);tail.rotation.x=.07*Math.sin(t*3)};
 root.userData.orchidOutfit=MIAOTIANSUHU_ID;
 const prior=root.userData.orchidDispose;root.userData.orchidDispose=()=>{prior?.();for(const x of resources)x.dispose()};
 root.userData.caiyisuSync({},0);
}
