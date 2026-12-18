import * as T from 'three';
// ORCHID 路人甲家族 — four individually selectable, poseable 3D cartoon avatars.
// Model coordinates match the common sport rig: +Z front, limb segments use local Y 0..1.
export const FAMILY=Object.freeze({
 wangxiaoming:{name:'王小明',top:0x167bc0,bottom:0x075b94,shoe:0x104b78,sock:0x83b4db,hair:0x202527,style:'boy',collar:'round'},
 laimeiling:{name:'賴美玲',top:0xf1a016,bottom:0xb65927,shoe:0xb04e27,sock:0xf2a52b,hair:0x35282a,style:'bob',collar:'petal'},
 zhangzhihao:{name:'張志豪',top:0x75ac3d,bottom:0x806020,shoe:0x574229,sock:0xa9aaa2,hair:0x222827,style:'crop',collar:'polo'},
 chenshihan:{name:'陳詩涵',top:0xe67987,bottom:0xce3e56,shoe:0xb92e48,sock:0xee858e,hair:0x38272e,style:'bob',collar:'petal',skirt:true}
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
   add(V(Math.sin(th)*(rx+w),y,Math.cos(th)*(rz+w)),1-.025*Math.cos(th*2));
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
   const oval=V(h.a.s*(.329-.027*dy),center.y+.139*dy,.141*dz);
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
   const cuff=S.clone().addScaledVector(direction,Math.max(.10,length*.60));
   for(let j=0;j<h.edge.length;j++){
    const A=h.rest[j],radial=h.rad[j].clone().applyQuaternion(rot);
    const B=cuff.clone().addScaledVector(radial,.143);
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
    q.copy(cuff).addScaledVector(direction,.011).addScaledVector(radial,.140);
    pos.setXYZ(h.levels[8][j],q.x,q.y,q.z);
    q.copy(cuff).addScaledVector(direction,.006).addScaledVector(radial,.126);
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
function flexibleSkin(root,a){
 const N=32,M=24,positions=new Float32Array((N+1)*M*3),indices=[];
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=i*M+j,n=i*M+(j+1)%M;indices.push(k,n,k+M,n,n+M,k+M)}
 const g=new T.BufferGeometry(),p=new T.BufferAttribute(positions,3);p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);g.setIndex(indices);
 const m=mesh(root,g,skin,'ORCHID V2 continuous elbow and forearm');m.frustumCulled=false;
 const q=V(0,0,0),normal=V(0,0,1),bin=V(1,0,0),last=V(0,1,0),turn=new T.Quaternion();
 function update(){
  const S=a.sleeve.position,E=a.fore.position,W=a.hand.position;
  const L=S.distanceTo(E),F=E.distanceTo(W),d=E.clone().sub(S).normalize(),e=W.clone().sub(E).normalize();
  if(L<1e-5||F<1e-5)return;
  const start=S.clone().lerp(E,.49),before=E.clone().addScaledVector(d,-Math.min(.065,L*.15)),after=E.clone().addScaledVector(e,Math.min(.065,F*.15));
  const bend=new T.QuadraticBezierCurve3(before,E,after);
  const curve=new T.CurvePath();curve.add(new T.LineCurve3(start,before));curve.add(bend);curve.add(new T.LineCurve3(after,W.clone().addScaledVector(e,.017)));
  for(let i=0;i<=N;i++){
   const u=i/N,center=curve.getPoint(u),tangent=curve.getTangent(Math.min(.999,Math.max(.001,u))).normalize();
   if(i===0){normal.set(0,0,1).addScaledVector(tangent,-tangent.z);if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(tangent,-tangent.x);normal.normalize()}
   else{turn.setFromUnitVectors(last,tangent);normal.applyQuaternion(turn).addScaledVector(tangent,-normal.dot(tangent)).normalize()}
   last.copy(tangent);bin.crossVectors(tangent,normal).normalize();
   const r=.116-.049*Math.pow(u,1.65)+.004*Math.sin(Math.PI*u);
   for(let j=0;j<M;j++){const th=j/M*Math.PI*2;q.copy(center).addScaledVector(normal,r*.94*Math.cos(th)).addScaledVector(bin,r*Math.sin(th));p.setXYZ(i*M+j,q.x,q.y,q.z)}
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 update();return {update,dispose(){m.removeFromParent();g.dispose()}};
}
function torsoModel(torso,spec){
 lathe(torso,skin,[[.83,.133],[.98,.139],[1.07,.145]],.88,'Neck');
 if(spec.collar==='petal'){
  for(const s of [-1,1]){const c=oval(torso,0xfff7ec,s*.078,.839,.168,.097,.047,.028,'White petal collar');c.rotation.z=-s*.25}
 }else if(spec.collar==='polo'){
  for(const s of [-1,1]){const c=oval(torso,0x568827,s*.094,.828,.176,.104,.037,.027,'Polo collar');c.rotation.z=-s*.52}
  tube(torso,0x568827,[[0,.84,.181],[0,.75,.238],[0,.67,.252]],.013,'Polo placket')
 }else{lathe(torso,0x1269a4,[[.875,.139],[.895,.151],[.925,.131]],.85,'Round collar')}
 if(spec.skirt){
  lathe(torso,spec.bottom,[[-.44,.49],[-.39,.482],[-.10,.383],[.035,.326],[.07,.319]],.72,'A-line skirt with hem');
  lathe(torso,0xbd344b,[[-.445,.491],[-.421,.493]],.72,'Skirt hem');
 }else{lathe(torso,spec.bottom,[[-.18,.31],[-.12,.336],[.025,.338],[.068,.326]],.73,'Shorts waistband')}
}
export function applyPedestrian(rig,id){
 const spec=FAMILY[id];if(!spec)return false;
 const {root,body,torso,head,arms,legs,pony}=rig;
 for(const p of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();
 if(pony)pony.visible=false;
 torso.scale.set(1,1,1);head.position.set(0,1.175,.02);head.scale.set(1,1,1);
 face(head,spec);torsoModel(torso,spec);
 const clothing=continuousShirt(torso,body,arms,spec),skinMeshes=[];
 for(const a of arms){
  skinMeshes.push(flexibleSkin(root,a));
  oval(a.hand,skin,0,.055,0,.078,.104,.048,'Palm');
  for(let i=0;i<4;i++){const x=(i-1.5)*.034,tip=oval(a.hand,skin,x,.141+.014*(1-Math.abs(i-1.5)/1.5),.006,.018,.053,.024,'Finger');tip.rotation.z=(i-1.5)*-.11;}
  oval(a.hand,skin,-a.s*.069,.064,.017,.026,.047,.028,'Thumb').rotation.z=a.s*.44;
 }
 for(const l of legs){
  const hem=spec.skirt?.34:spec.style==='bob'?.87:.62;
  lathe(l.thigh,spec.bottom,[[0,.171],[.23,.182],[Math.max(.27,hem-.08),.164],[hem,.165]],.90,'Individual shorts leg');
  lathe(l.thigh,skin,[[hem,.134],[Math.min(.99,hem+.10),.133],[1,.121]],.94,'Thigh');
  oval(l.calf,skin,0,0,0,.121,.15,.111,'Knee');
  lathe(l.calf,skin,[[0,.116],[.32,.125],[.69,.105],[.78,.093]],.93,'Calf');
  lathe(l.calf,spec.sock,[[.71,.105],[.75,.11],[.97,.094],[1,.09]],.95,'Sock cuff');
  oval(l.shoe,spec.shoe,0,.024,.088,.135,.108,.24,'Rounded shoe');
  oval(l.shoe,0xf3eee5,0,-.057,.10,.146,.042,.248,'Two-tone sneaker sole');
  for(let k=0;k<3;k++){const zz=.07+k*.044;const yy=.122-k*.014;tube(l.shoe,0xf5f0e9,[[-.066,yy-.006,zz],[0,yy+.009,zz],[.066,yy-.006,zz]],.005,'Shoe lace')}
 }
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{clothing.dispose();for(const x of skinMeshes)x.dispose();oldDispose?.()};
 let lastPose='';
 root.userData.caiyisuSync=()=>{
  const values=[...body.position.toArray(),...body.quaternion.toArray(),...arms.flatMap(a=>[...a.sleeve.position.toArray(),...a.fore.position.toArray(),...a.hand.position.toArray()])];
  const key=values.map(v=>Math.round(v*10000)).join(',');
  if(key===lastPose)return;lastPose=key;
  clothing.update();for(const x of skinMeshes)x.update();
 };
 root.userData.caiyisuSync();
 root.userData.orchidOutfit=id;root.userData.orchidFamily='ORCHID 路人甲家族';return true;
}
