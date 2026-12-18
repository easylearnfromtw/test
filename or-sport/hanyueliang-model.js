import * as T from 'three';
// Han Yueliang: original reference-driven micro-Q mesh; compatible with the shared OR-SPORT rig.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), skin=0xd9aa8d, shadow=0xa87762, suit=0x182338, lapel=0x202d43, shirt=0xf8f6f0, tie=0xa91c30, shoe=0x17191e;
const mats=new Map(), geometries=new Map();
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===shoe?.36:.79,side:T.DoubleSide}));return mats.get(c)}
function geo(key,fn){if(!geometries.has(key))geometries.set(key,fn());return geometries.get(key)}
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));p.add(m);m.position.set(x,y,z);return m}
function egg(p,c,x,y,z,a,b,d){const m=mesh(p,geo('sphere',()=>new T.SphereGeometry(1,32,24)),c,x,y,z);m.scale.set(a,b,d);return m}
function tube(p,c,pts,r){return mesh(p,geo('t'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),Math.max(6,pts.length*4),r,6,false)),c)}
function lathe(p,c,pts,depth=1){const m=mesh(p,geo('l'+JSON.stringify(pts),()=>new T.LatheGeometry(pts.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=depth;return m}
function panel(p,c,points){const g=geo('p'+JSON.stringify(points),()=>{const s=new T.Shape();s.moveTo(...points[0]);points.slice(1).forEach(q=>s.lineTo(...q));s.closePath();return new T.ShapeGeometry(s)});return mesh(p,g,c)}
function box(p,c,x,y,z,w,h,d){return mesh(p,geo('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
const G=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
function facePoint(x,y,z){const jaw=1-.28*Math.max(0,-y-.10),a=x*.315*jaw*(1+.06*G(Math.abs(x),y,.73,-.08,.32,.33)),b=y*(y>0?.289:.263)-.022;let d=z*.250-.018;if(z>0)d+=z*(.010*G(x,y,0,.41,.68,.43)+.021*G(x,y,0,-.32,.45,.29)+.014*G(x,y,0,-.73,.48,.24)+.025*G(Math.abs(x),y,.55,-.22,.31,.30)-.021*G(Math.abs(x),y,.40,.12,.24,.16));return V(a,b,d)}
function face(head){const g=geo('sculpt-face-v3-elongated-crown',()=>{const g=new T.SphereGeometry(1,96,64),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=facePoint(a.getX(i),a.getY(i),a.getZ(i));a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g});mesh(head,g,skin).name='Broad low cranium / sculpted facial planes';
 for(const s of [-1,1]){
  const ear=egg(head,skin,s*.305,-.047,-.010,.055,.082,.045);ear.rotation.z=-s*.12;egg(head,0xb68069,s*.325,-.047,.025,.025,.052,.017);egg(head,skin,s*.317,-.088,.032,.020,.030,.017);
  egg(head,0xf2e6d8,s*.126,.015,.225,.067,.016,.012);egg(head,0x4a3329,s*.125,.015,.238,.018,.011,.006);egg(head,0x201c1b,s*.125,.015,.244,.009,.008,.003);egg(head,0xfff4e4,s*.120,.019,.248,.003,.003,.002);
  tube(head,0x785249,[[s*.059,.023,.230],[s*.094,.044,.246],[s*.137,.047,.246],[s*.192,.026,.212]],.006);
  tube(head,skin,[[s*.060,.014,.231],[s*.122,-.003,.248],[s*.185,.013,.218]],.009);
  tube(head,0x79695d,[[s*.055,.085,.240],[s*.104,.100,.249],[s*.157,.096,.234],[s*.196,.080,.204]],.009);
  for(let j=0;j<2;j++)tube(head,0xbf8e77,[[s*.193,.021-j*.014,.216],[s*.216,.010-j*.016,.192],[s*.235,.001-j*.016,.163]],.0025);
  tube(head,0xc08a72,[[s*.060,-.080,.259],[s*.091,-.113,.251],[s*.124,-.154,.224]],.004);
  tube(head,0xc1917b,[[s*.075,-.024,.245],[s*.132,-.042,.245],[s*.179,-.035,.222]],.003);
 }
 egg(head,skin,0,-.018,.241,.043,.071,.031);egg(head,skin,0,-.080,.274,.057,.030,.030);
 for(const s of [-1,1]){egg(head,skin,s*.041,-.085,.255,.027,.021,.028);egg(head,0x875849,s*.035,-.099,.275,.013,.006,.008)}
 // Curved smile opening, separate lips and individually bounded tooth row.
 egg(head,0x643c3c,0,-.145,.224,.095,.026,.016);
 egg(head,0xf0e0ca,0,-.143,.239,.076,.010,.008);
 tube(head,0xae6e66,[[-.095,-.141,.238],[-.050,-.136,.238],[0,-.139,.246],[.050,-.136,.238],[.095,-.141,.238]],.007);
 tube(head,0xbd8175,[[-.092,-.150,.240],[-.048,-.181,.233],[0,-.179,.239],[.048,-.171,.233],[.092,-.150,.240]],.010);
 for(let j=0;j<2;j++)tube(head,0xc7967c,[[-.136,.146+j*.033,.218],[-.065,.154+j*.033,.241],[0,.155+j*.033,.248],[.065,.154+j*.033,.241],[.136,.146+j*.033,.218]],.0028);
 // Recurring hairline: close to scalp, thin at temples, denser behind, no raised crown.
 // Instead of a front cap, generate individual short gray/black locks only on sides/back.
 const hairG=geo('sparse-hair-strands-v3-elongated-crown',()=>{const pos=[],idx=[];let seed=31;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let i=0;i<1700;i++){const a=rand()*Math.PI*2,front=Math.cos(a);let th;if(front>.65){if(rand()>.055)continue;th=.23+rand()*.34}else{th=(front<0?.46:.68)+rand()*(front<0?1.65:1.04)}const q=facePoint(Math.sin(th)*Math.sin(a),Math.cos(th),Math.sin(th)*Math.cos(a));const n=V(q.x,q.y+.012,q.z+.012).normalize();q.addScaledVector(n,.0025);const tangent=V(-Math.cos(a),.15,Math.sin(a)).normalize(),side=new T.Vector3().crossVectors(n,tangent).normalize().multiplyScalar(.0009+rand()*.0006);const tip=q.clone().addScaledVector(tangent,.008+rand()*.012).addScaledVector(n,.003+rand()*.003);const k=pos.length/3;for(const p of [q.clone().sub(side),q.clone().add(side),tip])pos.push(p.x,p.y,p.z);idx.push(k,k+1,k+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g});
 // Soft, recessed gray stubble on back only; front remains bald with sparse wisps.
 const back=geo('back-scalp-v3-elongated-crown',()=>{const p=[],id=[],N=64,M=30;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=.93+(Math.PI*2-1.86)*i/N,f=Math.sin(Math.PI*i/N),th=(.95-.39*f)+(1.69+.53*f-(.95-.39*f))*j/M;const q=facePoint(Math.sin(th)*Math.sin(a),Math.cos(th),Math.sin(th)*Math.cos(a));q.addScaledVector(V(q.x,q.y+.012,q.z+.012).normalize(),.002);p.push(q.x,q.y,q.z);if(i&&j){let k=j*(N+1)+i;id.push(k,k-1,k-N-1,k-1,k-N-2,k-N-1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g});mesh(head,back,0x4c4540);mesh(head,hairG,0x373331).name='Sparse receding gray hair strands';
}
function limb(root,name,color,radii){const N=20,M=30,arr=new Float32Array((M+1)*(N+1)*3),ids=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;ids.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));g.setIndex(ids);const m=mesh(root,g,color);m.name=name;m.frustumCulled=false;return {g,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),a=g.attributes.position;for(let j=0;j<=M;j++){let u=j/M,p=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u))),n=V(0,0,1).addScaledVector(axis,-axis.z);if(n.lengthSq()<.01)n=V(1,0,0).addScaledVector(axis,-axis.x);n.normalize();const b=new T.Vector3().crossVectors(axis,n).normalize(),s=Math.min(radii.length-2,Math.floor(u*(radii.length-1))),f=u*(radii.length-1)-s,r=T.MathUtils.lerp(radii[s],radii[s+1],f);for(let i=0;i<=N;i++){const th=i/N*Math.PI*2,wr=1+.012*Math.sin(th*5+u*20),q=p.clone().addScaledVector(n,r*.91*Math.cos(th)*wr).addScaledVector(b,r*Math.sin(th)*wr);a.setXYZ(j*(N+1)+i,q.x,q.y,q.z)}}a.needsUpdate=true;g.computeVertexNormals()}}}
export function applyHanyueliang(rig){const {root,body,torso,head,arms,legs,pony}=rig;for(const p of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();if(pony)pony.visible=false;
 head.position.y=1.18;head.scale.set(1.04,1,1.02);face(head);lathe(torso,skin,[[.78,.18],[.86,.145],[.94,.122],[1.02,.118],[1.10,.135]],.88);
 lathe(torso,suit,[[-.19,.295],[-.11,.320],[.16,.311],[.45,.322],[.69,.35],[.75,.365],[.80,.34],[.85,.265],[.91,.18],[.94,.145]],.84);
 const bib=panel(torso,shirt,[[-.14,.91],[.14,.91],[.08,.52],[-.08,.52]]);bib.position.z=.258;
 for(const s of [-1,1]){const c=panel(torso,shirt,[[s*.01,.89],[s*.13,.92],[s*.14,.82],[s*.055,.77]]);c.position.z=.273;const lp=panel(torso,lapel,[[s*.15,.93],[s*.30,.80],[s*.19,.65],[s*.09,.68],[s*.035,.48],[s*.13,.83]]);lp.position.z=.285;box(torso,lapel,s*.22,.13,.256,.17,.045,.018);tube(torso,0x111b2d,[[s*.10,.50,.28],[s*.09,.24,.27],[s*.10,-.12,.25]],.003)}
 const t=panel(torso,tie,[[-.034,.84],[.034,.84],[.025,.77],[.043,.48],[0,.42],[-.043,.48],[-.025,.77]]);t.position.z=.29;egg(torso,0xba2338,0,.807,.295,.037,.041,.015);for(let j=0;j<2;j++)egg(torso,shoe,.025,.36-j*.14,.274,.017,.017,.008);
 const items=[];for(const a of arms){const l=limb(root,'Continuous suit sleeve '+a.s,suit,[.105,.132,.119,.098,.079]);items.push({l,a});lathe(a.fore,shirt,[[.90,.083],[1,.08]],1);egg(a.hand,skin,0,.041,0,.068,.080,.047);for(let j=0;j<4;j++){const x=(j-1.5)*.029,len=[.070,.084,.081,.065][j];egg(a.hand,skin,x,.095+len*.25,.008,.016,len*.54,.022);egg(a.hand,0xe2b79e,x,.105+len*.53,.024,.010,.016,.004)}egg(a.hand,skin,-a.s*.059,.073,.025,.020,.045,.025).rotation.z=a.s*.48}
 for(const k of legs){const l=limb(root,'Continuous tailored trousers '+k.s,suit,[.164,.172,.143,.131,.105]);items.push({l,k});egg(k.shoe,shoe,0,.009,.106,.143,.102,.248);egg(k.shoe,0x101014,0,-.063,.11,.150,.038,.255);egg(k.shoe,0x25272c,0,.035,.213,.135,.074,.126);for(let j=0;j<3;j++)tube(k.shoe,0x44454a,[[-.05,.091,.04+j*.036],[0,.107,.045+j*.036],[.05,.091,.04+j*.036]],.005)}
 const prev=root.userData.orchidDispose;root.userData.orchidDispose=()=>{items.forEach(x=>x.l.g.dispose());prev?.()};
 root.userData.caiyisuSync=()=>{for(const {l,a,k} of items){if(a){const s=V(a.s*.235,.755,0).applyQuaternion(body.quaternion).add(body.position);const shoulder=a.sleeve.position.clone().lerp(s,.35);l.update([s,shoulder,a.fore.position,a.hand.position])}else{const h=V(k.s*.17,.025,0).applyQuaternion(body.quaternion).add(body.position);l.update([h,k.thigh.position,k.calf.position,k.shoe.position])}}};root.userData.orchidOutfit='hanyueliang';root.userData.caiyisuSync();
}
