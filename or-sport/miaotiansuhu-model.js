import * as T from 'three';
// OR-SPORT ORIGINAL: 喵天蘇護. Shared procedural mesh; do not fork into individual sports.
// The supplied photographs are visual references only; no photograph is embedded.
export const MIAOTIANSUHU_ID='miaotiansuhu';
export function applyMiaotiansuhu({root,body,torso,head,pony,arms,legs}){
 const resources=new Set();
 const geo=(g)=>{resources.add(g);return g};
 const mat=(color,roughness=.86)=>{const m=new T.MeshStandardMaterial({color,roughness});resources.add(m);return m};
 const fur=mat(0x100e13,.97),soft=mat(0x151218,.96),dark=mat(0x08070a),ear=mat(0x1c171d,.97),nose=mat(0x3b3233,.78),gold=mat(0x80754b,.49),pupil=mat(0x151315,.38),shine=mat(0xbfb7a2,.4),tooth=mat(0xcbbb95,.6);
 const sphere=geo(new T.SphereGeometry(1,40,28)),small=geo(new T.SphereGeometry(1,16,12));
 // Subtle deterministic short-fur relief; one shared, small texture per active cat.
 const N=128,pixels=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,v=Math.round(128+17*Math.sin(x*2.6+y*.41)+8*Math.sin(x*5.7-y*1.6));pixels[i]=pixels[i+1]=pixels[i+2]=v;pixels[i+3]=255}
 const bump=new T.DataTexture(pixels,N,N,T.RGBAFormat);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(3,2);bump.magFilter=T.LinearFilter;bump.minFilter=T.LinearFilter;bump.needsUpdate=true;resources.add(bump);
 for(const m of [fur,soft,ear]){m.bumpMap=bump;m.bumpScale=.009;}

 function add(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function ell(p,m,x,y,z,a,b,c,detail=true){const o=add(p,detail?sphere:small,m,x,y,z);o.scale.set(a,b,c);return o}
 function group(p,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
 function lathe(p,m,points,depth=1){const o=add(p,geo(new T.LatheGeometry(new T.SplineCurve(points.map(([y,r])=>new T.Vector2(r,y))).getPoints(48).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),36)),m);o.scale.z=depth;return o}
 function tube(p,m,pts,r,segments=16){return add(p,geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),segments,r,7,false)),m)}
 torso.clear();torso.scale.set(1,1,1);for(const x of [...head.children])if(x!==pony)head.remove(x);pony.clear();
 // Broad pear-shaped torso overlaps the upper leg attachment to preserve a short feline silhouette.
 lathe(torso,fur,[[-1.15,0],[-1.07,.24],[-.84,.42],[-.55,.50],[-.21,.49],[.10,.45],[.42,.39],[.70,.32],[.90,.25],[1.06,.18],[1.19,0]],.88);
 // No contrasting belly patch: the reference is a nearly uniform black coat.

 const tail=group(torso,0,-.72,-.35);
 tube(tail,fur,[[0,0,0],[0,-.15,-.22],[.03,-.32,-.40],[.10,-.36,-.54],[.16,-.29,-.63]],.065,24);
 ell(tail,fur,.16,-.29,-.63,.064,.065,.064);
 // Feline skull, cheeks, muzzle and sculpted triangular ears.
 // Longer adult-cat head, tapered chin, shallow muzzle rather than mascot cheeks.
 ell(head,fur,0,.015,-.025,.339,.379,.295);
 ell(head,fur,0,-.156,.062,.271,.236,.245);
 ell(head,fur,0,-.29,.073,.172,.112,.192);
 function earMesh(s){
  const o=group(head,s*.235,.245,-.045);o.rotation.z=-s*.24;
  const shape=new T.Shape();shape.moveTo(-.125,0);shape.quadraticCurveTo(-.125,.18,-.047,.37);shape.quadraticCurveTo(-.022,.416,.009,.376);shape.quadraticCurveTo(.105,.18,.115,0);shape.closePath();
  const g=geo(new T.ExtrudeGeometry(shape,{depth:.085,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:3,steps:1,curveSegments:10}));
  add(o,g,fur,0,0,-.06);
  const inner=new T.Shape();inner.moveTo(-.077,.045);inner.quadraticCurveTo(-.075,.15,-.022,.30);inner.quadraticCurveTo(.046,.16,.070,.045);inner.closePath();
  add(o,geo(new T.ShapeGeometry(inner,12)),ear,0,0,.068);
 }
 earMesh(-1);earMesh(1);
 for(const s of [-1,1]){
  const eye=group(head,s*.139,.030,.240);eye.rotation.y=s*.30;eye.rotation.z=s*.10;
  ell(eye,dark,0,0,0,.089,.043,.035);
  ell(eye,gold,0,0,.020,.068,.033,.028);
  ell(eye,pupil,0,0,.043,.017,.031,.009);
  ell(eye,shine,-.018,.011,.050,.008,.006,.004,false);
  tube(eye,fur,[[-.085,0,.025],[-.040,.030,.049],[.030,.034,.049],[.085,0,.025]],.014);
  tube(eye,fur,[[-.085,0,.025],[-.04,-.027,.044],[.035,-.028,.044],[.085,0,.025]],.009);
  ell(head,soft,s*.077,-.133,.248,.097,.073,.066);
  for(let n=0;n<3;n++)tube(head,soft,[[s*.14,-.14-n*.020,.27],[s*.24,-.14-n*.023,.27],[s*.30,-.14-n*.037,.24]],.0016,8);
 }
 const ns=new T.Shape();ns.moveTo(-.061,.025);ns.quadraticCurveTo(0,.041,.061,.025);ns.quadraticCurveTo(.058,-.013,0,-.042);ns.quadraticCurveTo(-.058,-.013,-.061,.025);
 add(head,geo(new T.ExtrudeGeometry(ns,{depth:.018,bevelEnabled:true,bevelSize:.008,bevelThickness:.005,bevelSegments:2,steps:1})),nose,0,-.080,.304);
 // Teeth are modeled independently rather than baked into the face. Smile is optional.
 const smile=group(head,0,-.213,.269),neutral=group(head,0,-.196,.290);
 // Reference has a narrow human-like tooth row, not a wide cartoon grin.
 const lip=new T.Shape();lip.moveTo(-.116,.018);lip.quadraticCurveTo(0,-.003,.116,.024);lip.quadraticCurveTo(.103,-.046,0,-.052);lip.quadraticCurveTo(-.10,-.046,-.116,.018);lip.closePath();
 add(smile,geo(new T.ShapeGeometry(lip,20)),dark,0,0,.035);
 const toothGeo=geo(new T.BoxGeometry(.019,.027,.017,2,2,1));
 for(let j=0;j<10;j++){const x=(j-4.5)*.020;const y=-.005+.017*(x/.10)**2;const z=.047-.012*(x/.10)**2;const o=add(smile,toothGeo,tooth,x,y,z);o.rotation.z=x*.36;o.scale.set(1-.17*Math.abs(x/.10),1-.18*Math.abs(x/.10),1)}
 tube(smile,fur,[[-.119,.022,.043],[-.058,.016,.052],[0,.010,.056],[.058,.017,.052],[.119,.027,.043]],.009,20);
 tube(neutral,dark,[[-.082,.01,0],[0,-.015,.013],[.082,.01,0]],.007,12);
 // Existing joint transforms retain game grip positions; overlapping ends avoid visible gaps.
 for(const {s,sleeve,fore,hand} of arms){
  sleeve.clear();fore.clear();hand.clear();
  lathe(sleeve,fur,[[-.24,0],[-.15,.14],[0,.19],[.28,.18],[.62,.15],[.94,.139],[1.11,.12],[1.22,0]]);
  lathe(fore,fur,[[-.22,0],[-.07,.143],[.24,.165],[.52,.14],[.84,.106],[1.04,.092],[1.15,0]]);
  ell(hand,fur,0,.045,0,.12,.14,.073);
  for(let n=0;n<4;n++){const o=ell(hand,fur,(n-1.5)*.051,.155-.016*Math.abs(n-1.5),.005,.037,.11-.010*Math.abs(n-1.5),.043,false);o.rotation.z=(1.5-n)*.19}
  ell(hand,fur,-s*.109,.088,.024,.046,.103,.046,false).rotation.z=s*.67;
 }
 for(const {thigh,calf,shoe} of legs){
  thigh.clear();calf.clear();shoe.clear();
  lathe(thigh,fur,[[-.18,0],[0,.225],[.30,.23],[.65,.20],[.92,.15],[1.10,.12],[1.20,0]]);
  lathe(calf,fur,[[-.18,0],[0,.17],[.35,.155],[.64,.115],[.93,.085],[1.08,.08],[1.16,0]]);
  ell(shoe,fur,0,-.026,.041,.109,.108,.145);
  for(let n=0;n<3;n++)ell(shoe,fur,(n-1)*.052,-.036,.132,.039,.052,.047,false);
 }
 // Preview-only reference proportions and raised hands. Never alter the sports rig.
 const referencePreview=!!root.userData.miaotiansuhuReferencePreview;
 if(referencePreview){torso.scale.set(1.04,.74,1.02);torso.position.y=.18;}
 const up=new T.Vector3(0,1,0),v=(x,y,z)=>new T.Vector3(x,y,z);
 function aim(o,a,b){const d=b.clone().sub(a);o.position.copy(a);o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize())}
 function referencePose(t){
  // Compress the visible body height and leg length; match the uploaded standing cat.
  body.position.set(0,.88,0);body.rotation.set(.02,0,-.025);
  head.rotation.set(-.025,0,.025);
  for(const {s,thigh,calf,shoe} of legs){
   const hip=v(s*.19,.76,0),knee=v(s*.25,.42,.04),ankle=v(s*.27,.145,.065);
   aim(thigh,hip,knee);aim(calf,knee,ankle);shoe.position.copy(ankle);shoe.rotation.set(0,s*.12,0)
  }
  // Keep shoulders attached to the lowered torso, asymmetric meme-like gesture.
  for(const {s,sleeve,fore,hand} of arms){
   const shoulder=v(s*.31,.70,0).applyQuaternion(body.quaternion).add(body.position);
   const wobble=.025*Math.sin(t*2.5+s);
   const elbow=s<0?v(-.60,1.02,.08):v(.49,1.17,.20);
   const wrist=s<0?v(-.93,1.26+wobble,.24):v(.60,1.66+wobble,.33);
   aim(sleeve,shoulder,elbow);aim(fore,elbow,wrist);hand.position.copy(wrist);hand.quaternion.copy(fore.quaternion)
  }
 }
 const priorSync=root.userData.caiyisuSync;
 root.userData.caiyisuSync=(p={},t=0)=>{priorSync?.(p,t);if(referencePreview)referencePose(t);const emotion=root.userData.orSportResultEmotion;const happy=emotion==='win'||(!emotion&&!p.fall&&!p.dive);smile.visible=happy;neutral.visible=!happy;tail.rotation.y=.20*Math.sin(t*2.4);tail.rotation.x=.07*Math.sin(t*3)};
 root.userData.orchidOutfit=MIAOTIANSUHU_ID;
 root.userData.miaotiansuhuVersion=2;
 const prior=root.userData.orchidDispose;root.userData.orchidDispose=()=>{prior?.();for(const x of resources)x.dispose()};
 root.userData.caiyisuSync({},0);
}
