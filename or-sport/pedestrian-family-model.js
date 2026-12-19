import * as T from 'three';
import {SPECIAL,specialDetails,specialFoot,fashionSkirt} from './pedestrian-special-model.js?v=5';
// ORCHID 路人甲家族 — four individually selectable, poseable 3D cartoon avatars.
// Model coordinates match the common sport rig: +Z front, limb segments use local Y 0..1.
export const FAMILY=Object.freeze({
 ...SPECIAL,
 wangxiaoming:{name:'王小明',top:0x167bc0,bottom:0x075b94,shoe:0x104b78,sock:0x83b4db,hair:0x202527,style:'boy',collar:'round'},
 laimeiling:{name:'賴美玲',top:0xf1a016,bottom:0xb65927,shoe:0xb04e27,sock:0xf2a52b,hair:0x35282a,style:'bob',collar:'petal'},
 zhangzhihao:{name:'張志豪',top:0x75ac3d,bottom:0x806020,shoe:0x574229,sock:0xa9aaa2,hair:0x222827,style:'crop',collar:'polo'},
 chenshihan:{name:'陳詩涵',top:0xe67987,bottom:0xce3e56,shoe:0xb92e48,sock:0xee858e,hair:0x38272e,style:'bob',collar:'petal',skirt:true},
 linzhewei:{name:'林哲緯',top:0x397fca,bottom:0x377fc9,shoe:0xf4f5f6,sock:0xf4f5f6,hair:0x222527,style:'crop',collar:'doctor',longSleeve:true,longPants:true,doctor:true},
 yangmiemie:{name:'羊咩咩',top:0xf9f6ed,bottom:0xb3a38a,shoe:0x9b8a70,sock:0xb3a38a,hair:0xf9f6ed,style:'sheep',sheep:true},
 linzhekai:{name:'林哲愷',top:0x102e58,bottom:0x142e52,shoe:0xffc692,sock:0xffc692,hair:0x202726,style:'crop',collar:'hoodie',longSleeve:true,barefoot:true}
});
const skin=0xffc692,ear=0xf5b382,blush=0xf2a28b,ink=0x30272d;
const sphere=new T.SphereGeometry(1,48,32),mats=new Map();
const V=(x,y,z)=>new T.Vector3(x,y,z);
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.89,metalness:0,side:T.DoubleSide}));return mats.get(c)}
function mesh(p,g,c,name){const o=new T.Mesh(g,mat(c));o.name=name;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function oval(p,c,x,y,z,rx,ry,rz,name='Rounded volume'){const o=mesh(p,sphere,c,name);o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o}
function lathe(p,c,profile,depth=1,name='Cloth'){const g=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),48);const o=mesh(p,g,c,name);o.scale.z=depth;return o}
function tube(p,c,pts,r,name='Detail'){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),16,r,8,false),c,name)}
function hair(p,spec){
 const N=128,M=42,positions=[],indices=[],colors=[],base=new T.Color(spec.hair),C=new T.Color();
 const isBob=spec.style==='bob';
 function fringe(a){const f=Math.cos(a),side=Math.abs(Math.sin(a));const front=1.08+(.105*Math.cos(6*a)+.06*Math.sin(11*a))*(spec.style==='crop'?1.05:.77);
 return f>=0?T.MathUtils.lerp(front,isBob?2.03:1.62,Math.pow(side,2.8)):T.MathUtils.lerp(isBob?2.03:1.62,isBob?2.20:1.88,-f)}
 for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
  const t=i/M,a=j/N*Math.PI*2,p=.001+(fringe(a)-.001)*t;
  const flow=a+.10*Math.sin(p*2)*Math.sin(a-.6),groove=(.0045*Math.cos(flow*18+t*2.6)+.0015*Math.sin(flow*44-t*3))*Math.sin(p),x=Math.sin(a)*Math.sin(p)*(.420+groove),y=.016+Math.cos(p)*.393,z=-.012+Math.cos(a)*Math.sin(p)*(.342+groove);
  positions.push(x,y,z);C.copy(base).multiplyScalar(.91+.10*Math.cos(a*11+t*1.7)+.055*Math.sin(a*21-t*2));colors.push(C.r,C.g,C.b);
  if(i&&j){const k=i*(N+1)+j;indices.push(k,k-1,k-N-1,k-1,k-N-2,k-N-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.91,side:T.DoubleSide}));o.name='Sculpted layered hair cap';o.castShadow=true;p.add(o);
 if(isBob)for(const s of [-1,1]){const q=oval(p,spec.hair,s*.337,-.105,-.047,.082,.22,.16,'Bob side lock');q.rotation.z=s*.12;}
}
function face(head,spec){
 oval(head,skin,0,0,0,.396,.363,.326,'Rounded cartoon face');
 for(const s of [-1,1]){
  oval(head,skin,s*.395,-.035,-.006,.080,.100,.075,'Ear');
  oval(head,ear,s*.423,-.032,.044,.040,.063,.024,'Ear inner');
 }
 hair(head,spec);
 const z=(x,y)=>.326*Math.sqrt(Math.max(.08,1-(x/.396)**2-(y/.363)**2));
 for(const s of [-1,1]){
  const cx=s*.151;
  const ep=Array.from({length:11},(_,i)=>{const u=i/10,x=cx+(u-.5)*.112,y=.010+.048*Math.sin(Math.PI*u);return [x,y,z(x,y)+.009]});
  tube(head,ink,ep,.015,'Smiling closed eye');
  const bp=Array.from({length:7},(_,i)=>{const u=i/6,x=cx+(u-.5)*.107,y=.131+.013*Math.sin(Math.PI*u);return [x,y,z(x,y)+.009]});
  tube(head,spec.hair,bp,.011,'Eyebrow');
  const cheek=oval(head,blush,s*.249,-.103,z(s*.249,-.103)-.003,.068,.040,.012,'Rosy cheek');
  cheek.rotation.y=s*.38;
 }
 oval(head,0xea9f79,0,-.066,.326,.026,.022,.025,'Nose');
 // Curved smile surface: a dark open mouth, with tongue inside, on the actual rounded head.
 const shape=new T.Shape();shape.moveTo(-.098,-.137);shape.quadraticCurveTo(0,-.153,.098,-.137);shape.bezierCurveTo(.089,-.272,.037,-.279,0,-.279);shape.bezierCurveTo(-.037,-.279,-.089,-.272,-.098,-.137);
 const g=new T.ShapeGeometry(shape,24);const attr=g.attributes.position;
 for(let i=0;i<attr.count;i++)attr.setZ(i,z(attr.getX(i),attr.getY(i))+.010);g.computeVertexNormals();mesh(head,g,0xa91f43,'Open happy smile');
 const tongue=oval(head,0xd74762,0,-.243,z(0,-.243)+.017,.049,.022,.012,'Smile tongue');tongue.rotation.x=-.25;
}

// V2 — one indexed T-shirt surface with two actual armholes. The sleeve
// branches share boundary vertices with the torso; there are no shoulder balls.
function continuousShirt(torso,body,arms,spec){
 const bulk=spec.powerLimbs?1.22:spec.muscular?1.25:1, sleeveR=spec.powerLimbs?.309:spec.muscular?.193:.143;
 const N=64,profile=[[-.13,.285,.205],[-.10,.319,.224],[0,.335,.234],[.12,.347,.241],[.24,.355,.246],[.36,.359,.248],[.48,.361,.249],[.56,.361,.249],[.62,.359,.247],[.68,.356,.244],[.74,.350,.240],[.80,.330,.224],[.86,.279,.194],[.90,.202,.153],[.925,.142,.120],[.94,.133,.114]];
 const P=[],I=[],C=[],base=new T.Color(spec.top),shade=base.clone(),rings=profile.length;
 const id=(i,j)=>i*N+(j+N)%N;
 function add(q,t=1){const k=P.length/3;P.push(q.x,q.y,q.z);shade.copy(base).multiplyScalar(t);C.push(shade.r,shade.g,shade.b);return k}
 function put(k,q){P[k*3]=q.x;P[k*3+1]=q.y;P[k*3+2]=q.z}
 const holes=arms.map(a=>({a,lo:8,hi:12,left:a.s>0?10:42,right:a.s>0?22:54}));
 for(let i=0;i<rings;i++){
  const [y,rx,rz]=profile[i];
  for(let j=0;j<N;j++){
   const th=j/N*Math.PI*2,w=.0035*Math.sin(5*th+y*11)*Math.sin(Math.PI*i/(rings-1));
   add(V(Math.sin(th)*(rx+w)*(1+(bulk-1)*Math.sin(Math.PI*i/(rings-1))),y,Math.cos(th)*(rz+w)*(1+(bulk-1)*.64*Math.sin(Math.PI*i/(rings-1)))),1-.025*Math.cos(th*2));
  }
 }
 for(let i=0;i<rings-1;i++)for(let j=0;j<N;j++){
  if(holes.some(h=>i>=h.lo&&i<h.hi&&j>=h.left&&j<h.right))continue;
  const a=id(i,j),b=id(i,j+1),c=id(i+1,j),d=id(i+1,j+1);I.push(a,b,c,b,d,c)
 }
 function connect(a,b,reverse=false){for(let j=0;j<a.length;j++){const k=(j+1)%a.length;if(reverse)I.push(a[j],b[j],a[k],a[k],b[j],b[k]);else I.push(a[j],a[k],b[j],a[k],b[k],b[j])}}
 const read=k=>V(P[k*3],P[k*3+1],P[k*3+2]);
 // Round the rectangular grid perimeter into a true armhole. Keep the side
 // of the chest continuous by moving only the boundary, not adding a sphere.
 for(const h of holes){
  const edge=[],addEdge=(i,j)=>edge.push({i,j,k:id(i,j)});
  for(let j=h.left;j<h.right;j++)addEdge(h.lo,j);
  for(let i=h.lo;i<h.hi;i++)addEdge(i,h.right);
  for(let j=h.right;j>h.left;j--)addEdge(h.hi,j);
  for(let i=h.hi;i>h.lo;i--)addEdge(i,h.left);
  const center=V(h.a.s*.326,.747,0),rad=[];
  for(const e of edge){
   const q=read(e.k),u=(e.j-(h.left+h.right)/2)/((h.right-h.left)/2),v=(e.i-(h.lo+h.hi)/2)/((h.hi-h.lo)/2);
   const length=Math.hypot(u,v)||1,dy=v/length,dz=-h.a.s*u/length;
   const oval=V(h.a.s*(.329-.027*dy)*Math.sqrt(bulk),center.y+(spec.powerLimbs?.178:.139)*dy*Math.sqrt(bulk),(spec.powerLimbs?.187:.141)*dz*Math.sqrt(bulk));
   q.lerp(oval,.73);put(e.k,q);rad.push(V(0,dy,dz));
  }
  h.edge=edge.map(e=>e.k);h.rest=h.edge.map(read);h.rad=rad;h.levels=[];
  let last=h.edge;
  // Eight longitudinal segments, then a double-layer turned cuff lip.
  for(let i=1;i<=10;i++){const r=h.edge.map(()=>add(V(0,0,0),i===9?.88:i===10?.70:1));connect(last,r);last=r;h.levels.push(r)}
 }
 // Turned hem and neckline: actual connected thickness rather than painted lines.
 for(const [i,sign] of [[0,1],[rings-1,-1]]){
  const edge=Array.from({length:N},(_,j)=>id(i,j)),inner=edge.map(k=>{const p=read(k);p.x*=.953;p.z*=.953;p.y+=sign*.014;return add(p,.79)});
  connect(edge,inner,i===0);
 }
 const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(P,3);pos.setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.86,side:T.DoubleSide}));
 m.name='ORCHID V2 continuous shirt / shared shoulder topology';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;torso.add(m);
 const inv=new T.Quaternion(),rot=new T.Quaternion(),q=V(0,0,0);
 function update(){
  inv.copy(body.quaternion).invert();
  for(const h of holes){
   const a=h.a,S=a.sleeve.position.clone().sub(body.position).applyQuaternion(inv),E=a.fore.position.clone().sub(body.position).applyQuaternion(inv);
   const direction=E.clone().sub(S),length=direction.length();if(length<.0001)direction.set(a.s,-1,0);direction.normalize();
   const side=V(a.s,0,0);
   // Parallel-transport the oval section from the chest toward the arm.
   rot.setFromUnitVectors(side,direction);
   const cuff=S.clone().addScaledVector(direction,Math.max(.10,length*(spec.powerLimbs?.37:.60)));
   for(let j=0;j<h.edge.length;j++){
    const A=h.rest[j],radial=h.rad[j].clone().applyQuaternion(rot);
    const B=cuff.clone().addScaledVector(radial,sleeveR);
    // Short smooth cubic handles produce a rounded deltoid and gently
    // compressed underarm instead of a hard seam in the raised-arm pose.
    const c1=A.clone().addScaledVector(side,.072);
    const c2=B.clone().addScaledVector(direction,-Math.min(.088,length*.19));
    for(let i=0;i<8;i++){
     const t=(i+1)/8,u=1-t;
     q.copy(A).multiplyScalar(u*u*u).addScaledVector(c1,3*u*u*t).addScaledVector(c2,3*u*t*t).addScaledVector(B,t*t*t);
     q.addScaledVector(radial,.007*Math.sin(Math.PI*t)*Math.sin(j*.57));
     pos.setXYZ(h.levels[i][j],q.x,q.y,q.z);
    }
    q.copy(cuff).addScaledVector(direction,.011).addScaledVector(radial,sleeveR-.003);
    pos.setXYZ(h.levels[8][j],q.x,q.y,q.z);
    q.copy(cuff).addScaledVector(direction,.006).addScaledVector(radial,sleeveR-.017);
    pos.setXYZ(h.levels[9][j],q.x,q.y,q.z);
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 update();
 return {mesh:m,update,dispose(){m.removeFromParent();g.dispose();m.material.dispose()}};
}
// Continuous arm skin from inside the sleeve to the wrist. The elbow is
// rounded along a quadratic bend; one mesh replaces separate elbow balls.
function smoothRadius(keys,u){
 let j=1;while(j<keys.length-1&&u>keys[j][0])j++;
 const a=keys[j-1],b=keys[j],t=T.MathUtils.clamp((u-a[0])/(b[0]-a[0]),0,1);
 return T.MathUtils.lerp(a[1],b[1],t*t*(3-2*t));
}
const powerArmRadius=u=>smoothRadius([[0,.270],[.16,.277],[.29,.302],[.43,.221],[.53,.205],[.67,.262],[.76,.237],[.90,.151],[1,.116]],u);
function flexibleSkin(root,a,spec={}){
 const N=spec.powerLimbs?56:32,M=spec.powerLimbs?40:24,positions=new Float32Array((N+1)*M*3),indices=[];
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=i*M+j,n=i*M+(j+1)%M;indices.push(k,n,k+M,n,n+M,k+M)}
 const g=new T.BufferGeometry(),p=new T.BufferAttribute(positions,3);p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);g.setIndex(indices);
 const m=mesh(root,g,spec.longSleeve?spec.top:skin,spec.longSleeve?'Continuous long sleeve / elbow':'ORCHID V2 continuous elbow and forearm');m.frustumCulled=false;
 const q=V(0,0,0),normal=V(0,0,1),bin=V(1,0,0),last=V(0,1,0),turn=new T.Quaternion();
 function update(){
  const S=a.sleeve.position,E=a.fore.position,W=a.hand.position;
  const L=S.distanceTo(E),F=E.distanceTo(W),d=E.clone().sub(S).normalize(),e=W.clone().sub(E).normalize();
  if(L<1e-5||F<1e-5)return;
  const start=S.clone().lerp(E,.43),before=E.clone().addScaledVector(d,-Math.min(.065,L*.15)),after=E.clone().addScaledVector(e,Math.min(.065,F*.15));
  const bend=new T.QuadraticBezierCurve3(before,E,after);
  const curve=new T.CurvePath();curve.add(new T.LineCurve3(start,before));curve.add(bend);curve.add(new T.LineCurve3(after,W.clone().addScaledVector(e,.038)));
  for(let i=0;i<=N;i++){
   const u=i/N,center=curve.getPoint(u),tangent=curve.getTangent(Math.min(.999,Math.max(.001,u))).normalize();
   if(i===0){normal.set(0,0,1).addScaledVector(tangent,-tangent.z);if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(tangent,-tangent.x);normal.normalize()}
   else{turn.setFromUnitVectors(last,tangent);normal.applyQuaternion(turn).addScaledVector(tangent,-normal.dot(tangent)).normalize()}
   last.copy(tangent);bin.crossVectors(tangent,normal).normalize();
   const r=spec.powerLimbs?powerArmRadius(u):spec.muscular?(.168+.044*Math.exp(-Math.pow((u-.22)/.19,2))+.035*Math.exp(-Math.pow((u-.65)/.21,2))-.066*u*u):spec.longSleeve?(.136-.041*Math.pow(u,1.45)+.004*Math.sin(u*17)*Math.sin(Math.PI*u)):(.116-.049*Math.pow(u,1.65)+.004*Math.sin(Math.PI*u));
   for(let j=0;j<M;j++){const th=j/M*Math.PI*2,relief=spec.powerLimbs?1+.055*Math.cos(2*th)*Math.sin(Math.PI*u)**2:1;q.copy(center).addScaledVector(normal,r*relief*.94*Math.cos(th)).addScaledVector(bin,r*relief*Math.sin(th));p.setXYZ(i*M+j,q.x,q.y,q.z)}
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 update();return {update,dispose(){m.removeFromParent();g.dispose()}};
}
function torsoModel(torso,spec,legs){
 lathe(torso,skin,[[.83,.133],[.98,.139],[1.07,.145]],.88,'Neck');
 if(spec.collar==='petal'){
  for(const s of [-1,1]){const c=oval(torso,0xfff7ec,s*.078,.839,.168,.097,.047,.028,'White petal collar');c.rotation.z=-s*.25}
 }else if(spec.collar==='polo'){
  for(const s of [-1,1]){const c=oval(torso,0x568827,s*.094,.828,.176,.104,.037,.027,'Polo collar');c.rotation.z=-s*.52}
  tube(torso,0x568827,[[0,.84,.181],[0,.75,.238],[0,.67,.252]],.013,'Polo placket')
 }else if(!['school','formal','historical'].includes(spec.collar)){lathe(torso,spec.catEars?0x101b1c:0x1269a4,[[.875,.139],[.895,.151],[.925,.131]],.85,'Round collar')}
 if(spec.skirt){return fashionSkirt(torso,spec,legs)}else{lathe(torso,spec.bottom,spec.powerLimbs?[[-.23,.44],[-.12,.46],[.025,.405],[.068,.35]]:[[-.18,.31],[-.12,.336],[.025,.338],[.068,.326]],.73,'Shorts waistband')}
}

// Original reference-inspired accessories, kept in the common body/head coordinate system.
function doctorFace(head,spec){
 for(const o of head.children)if(/Smiling closed eye|Open happy smile|Smile tongue/.test(o.name))o.visible=false;
 const z=(x,y)=>.326*Math.sqrt(Math.max(.08,1-(x/.396)**2-(y/.363)**2));
 for(const side of [-1,1])oval(head,ink,side*.145,.015,z(side*.145,.015)+.011,.025,.031,.016,'Doctor dot eye');
 // Rounded surgical cap, subtly wrinkled crown and sewn lower edge.
 const cap=lathe(head,0x68b7e5,[[.135,.397],[.15,.419],[.24,.420],[.32,.406],[.39,.36],[.43,.28],[.45,.16],[.455,0]],.86,'Surgical cap rounded crown');
 cap.position.z=-.009;
 lathe(head,0x5ca7d9,[[.135,.397],[.153,.416],[.169,.420]],.86,'Surgical cap folded edge').position.z=-.009;
 for(const side of [-1,1])tube(head,0x509acb,[[side*.294,.256,.267],[side*.319,.269,.244],[side*.337,.284,.215]],.007,'Cap side crease');
 // Mask conforms to the lower face, with four pleated folds, edge binding and straps.
 const P=[],I=[],N=40,M=24;
 const maskZ=(x,y)=>z(x,y)+.036+.024*(1-(x/.253)**2)+.003*Math.cos((y+.16)*Math.PI*32);
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const u=i/N*2-1,v=j/M,x=u*(.244-.036*v*v),y=.005-.295*v-.019*u*u+.038*v*u*u;
  P.push(x,y,maskZ(x,y));if(i&&j){const a=j*(N+1)+i;I.push(a,a-1,a-N-1,a-1,a-N-2,a-N-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();mesh(head,g,0xf8fbfd,'Curved pleated medical mask');
 const edge=[];for(let i=0;i<=N;i++){const k=i*3;edge.push(P.slice(k,k+3))}for(let j=1;j<=M;j++){const k=(j*(N+1)+N)*3;edge.push(P.slice(k,k+3))}for(let i=N-1;i>=0;i--){const k=(M*(N+1)+i)*3;edge.push(P.slice(k,k+3))}for(let j=M-1;j>=0;j--){const k=j*(N+1)*3;edge.push(P.slice(k,k+3))}
 tube(head,0xd2d9dd,edge,.009,'Mask reinforced border');
 for(let j=1;j<=4;j++){const y=-.045-j*.050;const pts=Array.from({length:15},(_,i)=>{const x=(i/14*2-1)*.192,yy=y-.011*(1-(x/.192)**2);return [x,yy,maskZ(x,yy)+.006]});tube(head,0xdce1e4,pts,.006,'Mask pleat')}
 for(const side of [-1,1]){tube(head,0xc9d1d6,[[side*.23,-.03,.23],[side*.33,-.016,.17],[side*.406,-.035,.043],[side*.402,-.115,.04],[side*.32,-.20,.17],[side*.21,-.25,.22]],.010,'Elastic ear loop')}
}
function doctorDetails(torso){
 const seam=0x2867a7;
 for(const side of [-1,1]){
  const shape=new T.Shape();shape.moveTo(side*.015,.87);shape.lineTo(side*.117,.94);shape.lineTo(side*.236,.804);shape.lineTo(side*.144,.723);shape.closePath();
  const g=new T.ShapeGeometry(shape);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.198+.038*(1-Math.abs(x)/.25)+.038*(.87-y))}g.computeVertexNormals();mesh(torso,g,0x3475b8,'Scrub lapel');
  const pocket=oval(torso,0x3679be,side*.166,.44,.215,.102,.117,.036,'Chest pocket pouch');
  pocket.rotation.y=side*.22;
  tube(torso,seam,[[side*.075,.53,.243],[side*.075,.344,.249],[side*.17,.325,.243],[side*.25,.35,.215],[side*.25,.53,.215],[side*.075,.53,.243]],.009,'Pocket stitched outline');
 }
 tube(torso,seam,[[0,.825,.22],[0,.65,.253],[0,.35,.257],[0,.05,.244],[0,-.105,.226]],.010,'Scrub center seam');
 // Real 3D tubing over the shoulders and behind the neck, metal ear tubes and diaphragm.
 tube(torso,0x20272e,[[-.18,.89,.19],[-.16,.975,-.04],[0,.97,-.158],[.16,.975,-.04],[.18,.89,.19],[.252,.70,.255],[.255,.52,.287],[.21,.425,.29]],.024,'Stethoscope rubber tube');
 tube(torso,0x20272e,[[-.18,.89,.19],[-.253,.73,.24],[-.264,.62,.278],[-.21,.567,.295]],.023,'Stethoscope branch');
 for(const side of [-1,1])tube(torso,0xc7cdd2,[[-.21+side*.039,.57,.295],[-.21+side*.071,.50,.31],[-.21+side*.067,.365,.302],[-.21+side*.035,.314,.297],[-.21+side*.014,.319,.30]],.015,'Stethoscope metal binaural');
 oval(torso,0xf7f9fb,-.21,.319,.3,.041,.018,.02,'Ear tip pair');
 oval(torso,0x20262b,.21,.425,.29,.052,.056,.028,'Stethoscope diaphragm');
 oval(torso,0x454b50,.21,.425,.316,.039,.041,.008,'Diaphragm face');
}
function hoodieDetails(torso,spec){
 const hood=oval(torso,0x0b2549,0,.83,-.19,.205,.15,.115,'Folded hood');hood.rotation.x=-.12;
 for(const side of [-1,1])tube(torso,0x0a2345,[[side*.10,.87,.151],[side*.049,.822,.21],[0,.80,.24]],.012,'Hood opening seam');
 tube(torso,0x0a2242,[[0,.80,.244],[0,.57,.253],[0,.23,.251],[0,-.11,.228]],.008,'Zip track');
 for(let j=0;j<24;j++){const y=.76-j*.034;oval(torso,0x253e5e,0,y,.258,.009,.006,.008,'Zipper tooth')}
 oval(torso,0x354e6b,0,.76,.268,.015,.028,.010,'Zipper pull');
 for(const side of [-1,1]){tube(torso,0x0c2547,[[side*.07,.19,.245],[side*.17,.26,.235],[side*.24,.32,.203]],.009,'Slanted hand pocket');}
}
function barefoot(l){
 const p=l.shoe;
 oval(p,skin,0,.016,.071,.109,.070,.183,'Barefoot instep');
 oval(p,skin,0,-.034,.098,.122,.038,.212,'Barefoot sole');
 for(let i=0;i<5;i++){const medial=l.s<0?1:-1,x=medial*(.074-i*.036),z=.238-i*.009,rr=.033-i*.003;oval(p,skin,x,-.018,z,rr,.033,rr*1.20,'Toe '+(i+1))}
}
function doctorBoot(l){
 const p=l.shoe;
 lathe(p,0xf4f6f7,[[-.045,.137],[.04,.142],[.15,.124],[.29,.131],[.32,.128]],.92,'White boot shaft');
 lathe(p,0xdde4e8,[[.30,.129],[.325,.134]],.94,'Boot turned rim');
 oval(p,0xf6f7f8,0,.016,.10,.142,.105,.245,'Rounded white boot toe');
 oval(p,0xdce0e4,0,-.064,.10,.148,.033,.251,'Boot sole');
}
// Fleece surface is a single scalloped high-resolution mesh, not hundreds of separate spheres.
function woolSurface(p,c,x,y,z,rx,ry,rz,name){
 const g=new T.SphereGeometry(1,112,72),a=g.attributes.position,col=[],color=new T.Color(c),v=new T.Color();
 for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),f=1+.025*Math.sin(19*X+4*Y)*Math.sin(21*Y-5*Z)*Math.cos(19*Z+3*X)+.012*Math.sin(38*X+23*Y+7*Z);a.setXYZ(i,X*rx*f,Y*ry*f,Z*rz*f);v.copy(color).multiplyScalar(.98+.022*Math.sin(21*X+31*Y+7*Z));col.push(v.r,v.g,v.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1}));o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;
}

function sheepMuscleArm(root,body,a,faceColor){
 const N=56,M=36,n=(N+1)*M,p=new T.Float32BufferAttribute(new Float32Array((n+2)*3),3),idx=[],colors=[];
 p.setUsage(T.DynamicDrawUsage);
 const base=new T.Color(faceColor),c=new T.Color(),up=V(0,1,0);
 for(let i=0;i<=N;i++)for(let j=0;j<M;j++){
  const u=i/N,th=j/M*Math.PI*2;c.copy(base).multiplyScalar(.96+.035*Math.cos(th)+.012*Math.sin(u*Math.PI));colors.push(c.r,c.g,c.b);
  if(i<N){const k=i*M+j,l=i*M+(j+1)%M;idx.push(k,l,k+M,l,l+M,k+M)}
 }
 for(let i=0;i<2;i++)colors.push(base.r,base.g,base.b);
 for(let j=0;j<M;j++){const k=(j+1)%M;idx.push(n,k,j,n+1,N*M+j,N*M+k)}
 const g=new T.BufferGeometry();g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);
 const material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.87,side:T.DoubleSide});
 const m=new T.Mesh(g,material);m.name='Yang Miemie continuous deltoid biceps triceps forearm';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);
 const inv=new T.Quaternion(),turn=new T.Quaternion(),normal=V(0,0,1),bin=V(1,0,0),prev=V(0,1,0),q=V(0,0,0);
 function project(q,pad){
  const l=q.clone().sub(body.position).applyQuaternion(inv);
  const rx=.83+pad,ry=.98+pad,rz=.68+pad,remain=1-((l.y-.36)/ry)**2;
  if(remain<=0)return q.clone();
  const r=Math.sqrt((l.x/rx)**2+(l.z/rz)**2);
  if(r>=Math.sqrt(remain))return q.clone();
  if(r<1e-5){l.x=a.s*rx*Math.sqrt(remain);l.z=0}
  else{const factor=Math.sqrt(remain)/r;l.x*=factor;l.z*=factor}
  return l.applyQuaternion(body.quaternion).add(body.position);
 }
 function aimJoint(o,A,B){const d=B.clone().sub(A),len=d.length();o.position.copy(A);o.scale.y=len;if(len>1e-7)o.quaternion.setFromUnitVectors(up,d.normalize())}
 const bell=(u,c,w)=>Math.exp(-Math.pow((u-c)/w,2));
 function update(){
  inv.copy(body.quaternion).invert();
  const S=V(a.s*.60,.73,.018).applyQuaternion(body.quaternion).add(body.position);
  const E=project(a.fore.position,.245),W=project(a.hand.position,.17);
  const L=S.distanceTo(E),F=E.distanceTo(W);if(L<.015||F<.015)return;
  aimJoint(a.sleeve,S,E);aimJoint(a.fore,E,W);a.hand.position.copy(W);
  const d=E.clone().sub(S).normalize(),e=W.clone().sub(E).normalize(),r=Math.min(.115,L*.23,F*.23);
  const before=E.clone().addScaledVector(d,-r),after=E.clone().addScaledVector(e,r),end=W.clone().addScaledVector(e,.035);
  const curve=new T.CurvePath();curve.add(new T.LineCurve3(S,before));curve.add(new T.QuadraticBezierCurve3(before,E,after));curve.add(new T.LineCurve3(after,end));
  const elbow=L/(L+F),front=V(0,0,1).applyQuaternion(body.quaternion);
  for(let i=0;i<=N;i++){
   const t=i/N,ctr=curve.getPoint(t),axis=curve.getTangent(Math.max(.001,Math.min(.999,t))).normalize();
   if(i===0){normal.copy(front).addScaledVector(axis,-front.dot(axis));if(normal.lengthSq()<.001)normal.set(1,0,0).addScaledVector(axis,-axis.x);normal.normalize()}
   else{turn.setFromUnitVectors(prev,axis);normal.applyQuaternion(turn).addScaledVector(axis,-normal.dot(axis)).normalize()}
   prev.copy(axis);bin.crossVectors(axis,normal).normalize();
   const u=t<elbow?.5*t/elbow:.5+.5*(t-elbow)/(1-elbow);
   const R=.18-.065*u+.135*bell(u,.105,.125)+.104*bell(u,.30,.145)+.105*bell(u,.69,.14)-.023*bell(u,.50,.065);
   for(let j=0;j<M;j++){
    const th=j/M*Math.PI*2,co=Math.cos(th),si=Math.sin(th);
    const muscle=.030*bell(u,.29,.13)*Math.max(0,co)**2+.025*bell(u,.29,.16)*Math.max(0,-co)**2;
    const separation=.008*bell(u,.27,.17)*Math.cos(th*3);
    q.copy(ctr).addScaledVector(normal,(R+muscle+separation)*co).addScaledVector(bin,(R*.91+.011*bell(u,.68,.13))*si);p.setXYZ(i*M+j,q.x,q.y,q.z);
   }
  }
  p.setXYZ(n,S.x,S.y,S.z);p.setXYZ(n+1,end.x,end.y,end.z);p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 update();return {update,dispose(){m.removeFromParent();g.dispose();material.dispose()}};
}
function sheepMuscleHand(a,color){
 const p=a.hand;oval(p,color,0,.065,.002,.142,.143,.102,'Large rounded muscular palm');
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.059,y=.171+.018*(1-Math.abs(i-1.5)/1.5);
  oval(p,color,x,y,.025,.039,.069,.055,'Rounded curled finger '+(i+1)).rotation.x=-.40;
  oval(p,color,x,y-.012,.071,.038,.041,.029,'Finger knuckle');
 }
 oval(p,color,-a.s*.129,.075,.038,.058,.090,.061,'Opposable thumb').rotation.z=a.s*.44;
 tube(p,0xd9a67f,[[-.083,.088,.090],[0,.073,.105],[.075,.083,.090]],.004,'Subtle palm fold');
}
function sheepHorn(head,side,horn){
 const points=[],N=96,M=18;
 for(let i=0;i<=N;i++){
  const t=i/N,a=2.30-t*Math.PI*2.02,r=.215*(1-.80*t);
  points.push(V(side*(.465+r*Math.cos(a)),.065+r*Math.sin(a),.095+.152*Math.sin(t*Math.PI*.70)));
 }
 const curve=new T.CatmullRomCurve3(points),g=new T.TubeGeometry(curve,N,.085,M,false),p=g.attributes.position,col=[],base=new T.Color(horn),c=new T.Color();
 for(let j=0;j<=N;j++){
  const t=j/N,ctr=curve.getPointAt(t),k=1-.64*t+.027*Math.sin(t*Math.PI*32);
  for(let i=0;i<=M;i++){const n=j*(M+1)+i;p.setXYZ(n,ctr.x+(p.getX(n)-ctr.x)*k,ctr.y+(p.getY(n)-ctr.y)*k,ctr.z+(p.getZ(n)-ctr.z)*k);c.copy(base).multiplyScalar(.94+.06*Math.cos(t*Math.PI*32));col.push(c.r,c.g,c.b)}
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.87,side:T.DoubleSide}));o.name='Symmetric rooted curled ram horn';o.castShadow=o.receiveShadow=true;head.add(o);
 const tip=points.at(-1);oval(head,horn,tip.x,tip.y,tip.z,.030,.030,.030,'Rounded horn tip');
}
function sheepModel(rig){
 const {root,body,torso,head,arms,legs,pony}=rig;
 const wool=0xf9f6f0,faceColor=0xf5c49a,horn=0xf4ba24,hoof=0xb5a48a;
 torso.scale.set(1,1,1);head.position.set(0,.85,.43);head.scale.set(1,1,1);if(pony)pony.visible=false;
 woolSurface(torso,wool,0,.36,0,.83,.98,.68,'Scalloped full-body sheep fleece');
 // Small overlapping fleece ridges along the crown frame the flat peach face.
 woolSurface(head,wool,0,.09,-.04,.57,.49,.34,'Wool crown');
 oval(head,faceColor,-.035,-.015,.258,.34,.255,.112,'Peach face inset');
 for(const side of [-1,1]){
  oval(head,faceColor,side*.393,-.035,.063,.13,.074,.092,'Soft ear').rotation.z=side*.27;
  oval(head,0xf0a3a0,side*.216,-.061,.351,.066,.043,.014,'Rosy cheek').rotation.y=side*.23;
  oval(head,0x282329,side*.108,.035,.369,.023,.026,.014,'Sheep eye');
  sheepHorn(head,side,horn);
 }
 oval(head,0xb8264d,0,-.055,.382,.029,.020,.014,'Pink nose');
 tube(head,0xb8264d,[[-.057,-.135,.361],[-.028,-.165,.371],[0,-.169,.374],[.029,-.159,.371],[.057,-.135,.361]],.012,'Sheep smile');
 // Oversized muscular arms and hands; rear hooves remain unchanged.
 const flexible=[];
 for(const a of arms){flexible.push(sheepMuscleArm(root,body,a,faceColor));sheepMuscleHand(a,faceColor)}
 for(const l of legs){lathe(l.thigh,wool,[[-.12,.18],[.5,.155],[1.08,.13]],.90,'Wool covered rear leg');lathe(l.calf,hoof,[[-.11,.127],[.4,.117],[.85,.09],[1.05,.093]],.90,'Short rear hoof leg');oval(l.shoe,hoof,0,.01,.045,.112,.096,.154,'Rear hoof');tube(l.shoe,0x8e7e69,[[0,-.013,.193],[0,.04,.178]],.007,'Rear hoof cleft')}
 root.userData.caiyisuSync=()=>{for(const a of flexible)a.update()};
 root.userData.orchidDispose=()=>{for(const a of flexible)a.dispose()};
 root.userData.caiyisuSync();root.userData.orchidOutfit='yangmiemie';root.userData.orchidFamily='ORCHID 路人甲家族';return true;
}

// Single swept leg surface from inside the hip to the shoe. A rounded knee
// replaces separate disconnected cylinders and joint spheres.
// Power cat: adapt Yang Miemie's continuous, anatomically lobed muscle sweep
// to the human skeleton. Keep sport grip and foot positions unchanged.
function sculptedPowerLimb(root,body,limb,spec,arm){
 const N=96,M=64,n=(N+1)*M,positions=new T.BufferAttribute(new Float32Array((n+2)*3),3),colors=[],ix=[];
 positions.setUsage(T.DynamicDrawUsage);
 const base=new T.Color(),c=new T.Color(),skinColor=new T.Color(skin),shortColor=new T.Color(spec.bottom),sockColor=new T.Color(spec.sock);
 const bell=(u,at,w)=>Math.exp(-Math.pow((u-at)/w,2));
 const ease=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
 for(let i=0;i<=N;i++)for(let j=0;j<M;j++){
  const u=i/N,th=j/M*Math.PI*2;
  base.copy(skinColor);
  if(!arm){base.lerp(shortColor,1-ease((u-.30)/.022));base.lerp(sockColor,ease((u-.85)/.018));}
  // Subtle tonal relief follows the anatomy, without painted black grooves.
  c.copy(base).multiplyScalar(.98+.018*Math.cos(th)+.009*Math.sin(u*Math.PI));colors.push(c.r,c.g,c.b);
  if(i<N){const k=i*M+j,l=i*M+(j+1)%M;ix.push(k,l,k+M,l,l+M,k+M);}
 }
 colors.push(...(arm?skinColor:shortColor).toArray(),...(arm?skinColor:sockColor).toArray());
 for(let j=0;j<M;j++){const k=(j+1)%M;ix.push(n,k,j,n+1,N*M+j,N*M+k);}
 const g=new T.BufferGeometry();g.setAttribute('position',positions);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,side:T.DoubleSide});
 const m=new T.Mesh(g,material);m.name=arm?'Power cat / sculpted deltoid biceps triceps brachioradialis':'Power cat / sculpted quadriceps hamstrings gastrocnemius';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);
 const normal=V(0,0,1),bin=V(1,0,0),prev=V(0,1,0),q=V(0,0,0),rot=new T.Quaternion();
 function update(){
  const S=arm?limb.sleeve.position.clone().lerp(V(limb.s*.35,.78,0).applyQuaternion(body.quaternion).add(body.position),.65):limb.thigh.position.clone().lerp(V(limb.s*.20,.06,0).applyQuaternion(body.quaternion).add(body.position),.8);
  const E=arm?limb.fore.position:limb.calf.position,W=arm?limb.hand.position:limb.shoe.position;
  const L=S.distanceTo(E),F=E.distanceTo(W);if(L<.015||F<.015)return;
  const d=E.clone().sub(S).normalize(),e=W.clone().sub(E).normalize(),bendR=Math.min(arm?.115:.15,L*.24,F*.24);
  const before=E.clone().addScaledVector(d,-bendR),after=E.clone().addScaledVector(e,bendR),end=W.clone().addScaledVector(e,arm?.048:.035);
  const curve=new T.CurvePath();curve.add(new T.LineCurve3(S,before));curve.add(new T.QuadraticBezierCurve3(before,E,after));curve.add(new T.LineCurve3(after,end));
  const joint=L/(L+F),front=V(0,0,1).applyQuaternion(body.quaternion);
  for(let i=0;i<=N;i++){
   const t=i/N,ctr=curve.getPoint(t),axis=curve.getTangent(Math.max(.001,Math.min(.999,t))).normalize();
   if(!i){normal.copy(front).addScaledVector(axis,-front.dot(axis));if(normal.lengthSq()<.001)normal.set(1,0,0).addScaledVector(axis,-axis.x);normal.normalize();}
   else{rot.setFromUnitVectors(prev,axis);normal.applyQuaternion(rot).addScaledVector(axis,-normal.dot(axis)).normalize();}
   prev.copy(axis);bin.crossVectors(axis,normal).normalize();
   const u=t<joint?.5*t/joint:.5+.5*(t-joint)/(1-joint);
   // Gaussian muscular volumes, not a stack of spheres or piecewise cylinders.
   const R=arm?.153-.044*u+.112*bell(u,.12,.13)+.112*bell(u,.30,.145)+.102*bell(u,.68,.145)-.013*bell(u,.50,.07):
    .187-.067*u+.096*bell(u,.17,.17)+.083*bell(u,.32,.15)+.107*bell(u,.71,.14)-.019*bell(u,.51,.07);
   for(let j=0;j<M;j++){
    const th=j/M*Math.PI*2,co=Math.cos(th),si=Math.sin(th),f=Math.max(0,co),back=Math.max(0,-co),inner=Math.max(0,si*limb.s),outer=Math.max(0,-si*limb.s);
    let radial,sideRadius;
    if(arm){
     const biceps=.044*bell(u,.29,.135)*f**3,triceps=.040*bell(u,.27,.16)*back**3;
     const deltoid=.025*bell(u,.12,.13)*outer**2,brachio=.032*bell(u,.66,.12)*(.45*f+.55*outer)**2;
     const groove=.009*bell(u,.27,.15)*Math.cos(th*3);
     radial=R+biceps+triceps+brachio+groove;sideRadius=R*.93+deltoid+.016*bell(u,.70,.12)*inner**2;
    }else{
     const rectus=.039*bell(u,.27,.15)*f**4,medial=.044*bell(u,.37,.11)*(.55*f+.45*inner)**3,lateral=.039*bell(u,.23,.17)*outer**2;
     const ham=.034*bell(u,.29,.16)*back**3,patella=.015*bell(u,.49,.045)*f**4;
     const calf=(.046*bell(u,.68,.12)*inner**2+.036*bell(u,.74,.13)*outer**2)*back;
     radial=R+rectus+medial+ham+patella+calf;sideRadius=R*.93+lateral+.024*bell(u,.71,.13)*inner**2;
    }
    // Smooth wrist/ankle taper exactly where the hand or shoe starts.
    const taper=ease((u-.89)/.11),tip=arm?.109:.114;
    radial=T.MathUtils.lerp(radial,tip,taper);sideRadius=T.MathUtils.lerp(sideRadius,tip*.94,taper);
    q.copy(ctr).addScaledVector(normal,radial*co).addScaledVector(bin,sideRadius*si);positions.setXYZ(i*M+j,q.x,q.y,q.z);
   }
  }
  positions.setXYZ(n,S.x,S.y,S.z);positions.setXYZ(n+1,end.x,end.y,end.z);
  positions.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 update();return {update,dispose(){m.removeFromParent();g.dispose();material.dispose();}};
}

function continuousLeg(root,body,l,spec){
 const N=spec.powerLimbs?68:52,M=spec.powerLimbs?40:28,g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array((N+1)*M*3),3),colors=new Float32Array((N+1)*M*3),indices=[];
 p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);g.setAttribute('color',new T.BufferAttribute(colors,3));
 const hem=spec.skirt?.34:spec.style==='bob'?.87:.62;
 const sockStart=spec.school?.27:spec.formal?.04:spec.muscular?.76:.71;
 const c=new T.Color(),shade=new T.Color();
 function radius(u){
  if(spec.powerLimbs)return smoothRadius([[0,.203],[.12,.278],[.24,.296],[.35,.268],[.48,.195],[.55,.180],[.66,.249],[.74,.263],[.85,.190],[1,.122]],u);
  const keys=spec.longPants?[[0,.164],[.13,.185],[.43,.158],[.52,.15],[.69,.144],[.86,.124],[1,.112]]:[[0,.154],[.12,.182],[Math.max(.15,hem*.5-.025),.168],[Math.max(.17,hem*.5+.018),.133],[.48,.124],[.55,.119],[.70,.125],[.88,.098],[1,.090]];
  keys.sort((a,b)=>a[0]-b[0]);let j=1;while(j<keys.length-1&&u>keys[j][0])j++;const a=keys[j-1],b=keys[j],t=T.MathUtils.clamp((u-a[0])/Math.max(.0001,b[0]-a[0]),0,1);return T.MathUtils.lerp(a[1],b[1],t*t*(3-2*t));
 }
 for(let i=0;i<=N;i++){const u=i/N,lower=2*u-1;
  c.set(spec.longPants||u<hem*.5?spec.bottom:!spec.barefoot&&lower>=sockStart?spec.sock:skin);
  for(let j=0;j<M;j++){const k=i*M+j;shade.copy(c).multiplyScalar(1-.025*Math.cos(j/M*Math.PI*2));colors[3*k]=shade.r;colors[3*k+1]=shade.g;colors[3*k+2]=shade.b;if(i<N){const n=i*M+(j+1)%M;indices.push(k,n,k+M,n,n+M,k+M);}}
 }
 g.setIndex(indices);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.88,side:T.DoubleSide}));m.name='ORCHID continuous hip / knee / ankle';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);
 const normal=V(0,0,1),bin=V(1,0,0),last=V(0,1,0),q=V(0,0,0),rot=new T.Quaternion();
 function update(){
  const H=l.thigh.position,K=l.calf.position,A=l.shoe.position,d=K.clone().sub(H),e=A.clone().sub(K);if(d.lengthSq()<1e-8||e.lengthSq()<1e-8)return;
  const start=H.clone().lerp(V(l.s*(spec.powerLimbs?.20:.10),.06,0).applyQuaternion(body.quaternion).add(body.position),.8),end=A.clone().addScaledVector(e.clone().normalize(),.025);
  const before=K.clone().addScaledVector(d,-.13),after=K.clone().addScaledVector(e,.13);
  const bend=new T.QuadraticBezierCurve3(before,K,after);
  function center(u){if(u<.435)return start.clone().lerp(before,u/.435);if(u>.565)return after.clone().lerp(end,(u-.565)/.435);return bend.getPoint((u-.435)/.13);}
  for(let i=0;i<=N;i++){
   const u=i/N,mid=center(u),tangent=center(Math.min(1,u+.004)).sub(center(Math.max(0,u-.004))).normalize();
   if(!i){normal.set(0,0,1).addScaledVector(tangent,-tangent.z);if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(tangent,-tangent.x);normal.normalize();}
   else{rot.setFromUnitVectors(last,tangent);normal.applyQuaternion(rot).addScaledVector(tangent,-normal.dot(tangent)).normalize();}
   last.copy(tangent);bin.crossVectors(tangent,normal).normalize();const r=radius(u);
   for(let j=0;j<M;j++){const theta=j/M*Math.PI*2,relief=spec.powerLimbs?1+.045*Math.cos(2*theta)*Math.sin(Math.PI*u)**2:1;q.copy(mid).addScaledVector(normal,r*relief*.94*Math.cos(theta)).addScaledVector(bin,r*relief*Math.sin(theta));p.setXYZ(i*M+j,q.x,q.y,q.z);}
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 update();return {update,dispose(){m.removeFromParent();g.dispose();m.material.dispose();}};
}

export function applyPedestrian(rig,id){
 const spec=FAMILY[id];if(!spec)return false;
 const {root,body,torso,head,arms,legs,pony}=rig;
 for(const p of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();
 if(pony)pony.visible=false;
 if(spec.sheep)return sheepModel(rig);
 torso.scale.set(1,1,1);head.position.set(0,1.175,.02);head.scale.set(1,1,1);
 face(head,spec);const skirt=torsoModel(torso,spec,legs);
 if(spec.doctor){doctorFace(head,spec);doctorDetails(torso)}else if(spec.barefoot)hoodieDetails(torso,spec);
 const animateExtra=specialDetails(rig,spec);
 const handColor=spec.doctor?0xf7f8fa:skin;
 const clothing=continuousShirt(torso,body,arms,spec),skinMeshes=[];
 for(const a of arms){
  if(spec.powerLimbs){skinMeshes.push(sculptedPowerLimb(root,body,a,spec,true));sheepMuscleHand(a,handColor);continue;}
  skinMeshes.push(flexibleSkin(root,a,spec));
  oval(a.hand,handColor,0,.055,0,.078,.104,.048,'Palm');
  for(let i=0;i<4;i++){const x=(i-1.5)*.034,tip=oval(a.hand,handColor,x,.141+.014*(1-Math.abs(i-1.5)/1.5),.006,.018,.053,.024,'Finger');tip.rotation.z=(i-1.5)*-.11;}
  oval(a.hand,handColor,-a.s*.069,.064,.017,.026,.047,.028,'Thumb').rotation.z=a.s*.44;
  if(spec.powerLimbs)for(const o of a.hand.children){o.position.multiplyScalar(1.50);o.scale.multiplyScalar(1.50);}
 }
 for(const l of legs){
  if(spec.longPants){
   lathe(l.thigh,spec.bottom,[[0,.178],[.25,.185],[.65,.17],[1.04,.153]],.94,'Scrub trouser upper');
   oval(l.calf,spec.bottom,0,0,0,.153,.13,.145,'Fabric knee');
   lathe(l.calf,spec.bottom,[[0,.151],[.42,.142],[.74,.121],[.90,.114]],.94,'Scrub trouser lower');
   if(spec.doctor)doctorBoot(l);else specialFoot(l,spec);continue;
  }
  const hem=spec.skirt?.34:spec.style==='bob'?.87:.62;
  lathe(l.thigh,spec.bottom,[[0,.171],[.23,.182],[Math.max(.27,hem-.08),.164],[hem,.165]],.90,'Individual shorts leg');
  lathe(l.thigh,skin,[[hem,.134],[Math.min(.99,hem+.10),.133],[1,.121]],.94,'Thigh');
  oval(l.calf,skin,0,0,0,.121,.15,.111,'Knee');
  lathe(l.calf,skin,[[0,.116],[.32,.125],[.69,.105],[.78,.093]],.93,'Calf');
  if(spec.barefoot){lathe(l.calf,skin,[[.69,.105],[.82,.095],[1,.084]],.93,'Bare ankle');barefoot(l);continue;}
  if(specialFoot(l,spec))continue;
  lathe(l.calf,spec.sock,[[.71,.105],[.75,.11],[.97,.094],[1,.09]],.95,'Sock cuff');
  oval(l.shoe,spec.shoe,0,.024,.088,.135,.108,.24,'Rounded shoe');
  oval(l.shoe,0xf3eee5,0,-.057,.10,.146,.042,.248,'Two-tone sneaker sole');
  for(let k=0;k<3;k++){const zz=.07+k*.044;const yy=.122-k*.014;tube(l.shoe,0xf5f0e9,[[-.066,yy-.006,zz],[0,yy+.009,zz],[.066,yy-.006,zz]],.005,'Shoe lace')}
 }
 const legMeshes=legs.map(l=>{l.thigh.clear();l.calf.clear();if(spec.powerLimbs)for(const o of l.shoe.children){o.position.x*=1.35;o.position.z*=1.25;o.scale.x*=1.35;o.scale.z*=1.25;}return spec.powerLimbs?sculptedPowerLimb(root,body,l,spec,false):continuousLeg(root,body,l,spec)});
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{clothing.dispose();for(const x of [...skinMeshes,...legMeshes])x.dispose();skirt?.dispose();oldDispose?.()};
 let lastPose='';
 root.userData.caiyisuSync=(motion={},t=0)=>{
  animateExtra?.(motion,t);
  const values=[...body.position.toArray(),...body.quaternion.toArray(),...arms.flatMap(a=>[...a.sleeve.position.toArray(),...a.fore.position.toArray(),...a.hand.position.toArray()]),...legs.flatMap(l=>[...l.thigh.position.toArray(),...l.calf.position.toArray(),...l.shoe.position.toArray()])];
  const key=values.map(v=>Math.round(v*10000)).join(',');
  if(key===lastPose)return;lastPose=key;
  clothing.update();for(const x of [...skinMeshes,...legMeshes])x.update();skirt?.update();
 };
 root.userData.caiyisuSync();
 root.userData.orchidOutfit=id;root.userData.orchidFamily='ORCHID 路人甲家族';return true;
}
