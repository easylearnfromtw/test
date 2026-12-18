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
const sphere=new T.SphereGeometry(1,32,24),mats=new Map();
const V=(x,y,z)=>new T.Vector3(x,y,z);
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.89,metalness:0,side:T.DoubleSide}));return mats.get(c)}
function mesh(p,g,c,name){const o=new T.Mesh(g,mat(c));o.name=name;o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function oval(p,c,x,y,z,rx,ry,rz,name='Rounded volume'){const o=mesh(p,sphere,c,name);o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o}
function lathe(p,c,profile,depth=1,name='Cloth'){const g=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),48);const o=mesh(p,g,c,name);o.scale.z=depth;return o}
function tube(p,c,pts,r,name='Detail'){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),16,r,8,false),c,name)}
function hair(p,spec){
 const N=96,M=28,positions=[],indices=[],colors=[],base=new T.Color(spec.hair),C=new T.Color();
 const isBob=spec.style==='bob';
 function fringe(a){const f=Math.cos(a),side=Math.abs(Math.sin(a));const front=1.08+(.105*Math.cos(6*a)+.06*Math.sin(11*a))*(spec.style==='crop'?1.05:.77);
 return f>=0?T.MathUtils.lerp(front,isBob?2.03:1.62,Math.pow(side,2.8)):T.MathUtils.lerp(isBob?2.03:1.62,isBob?2.20:1.88,-f)}
 for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
  const t=i/M,a=j/N*Math.PI*2,p=.001+(fringe(a)-.001)*t;
  const groove=.005*Math.cos(a*15+t*2.6)*Math.sin(p),x=Math.sin(a)*Math.sin(p)*(.420+groove),y=.016+Math.cos(p)*.393,z=-.012+Math.cos(a)*Math.sin(p)*(.342+groove);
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
  const cheek=oval(head,blush,s*.249,-.103,z(s*.249,-.103)+.003,.070,.041,.011,'Rosy cheek');
  cheek.rotation.y=s*.38;
 }
 oval(head,0xea9f79,0,-.066,.326,.026,.022,.025,'Nose');
 // Curved smile surface: a dark open mouth, with tongue inside, on the actual rounded head.
 const shape=new T.Shape();shape.moveTo(-.098,-.137);shape.quadraticCurveTo(0,-.153,.098,-.137);shape.bezierCurveTo(.089,-.272,.037,-.279,0,-.279);shape.bezierCurveTo(-.037,-.279,-.089,-.272,-.098,-.137);
 const g=new T.ShapeGeometry(shape,24);const attr=g.attributes.position;
 for(let i=0;i<attr.count;i++)attr.setZ(i,z(attr.getX(i),attr.getY(i))+.010);g.computeVertexNormals();mesh(head,g,0xa91f43,'Open happy smile');
 const tongue=oval(head,0xd74762,0,-.243,z(0,-.243)+.017,.049,.022,.012,'Smile tongue');tongue.rotation.x=-.25;
}
function torsoModel(torso,spec){
 lathe(torso,spec.top,[[-.11,.28],[-.075,.324],[.12,.346],[.38,.361],[.66,.361],[.79,.338],[.865,.24],[.91,.13]],.69,'Separate rounded T-shirt');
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
 for(const a of arms){
  // Distinct sleeve, arm and hand segments use the existing game animation joints.
  oval(a.sleeve,spec.top,0,.055,0,.161,.21,.152,'Rounded shoulder');
  lathe(a.sleeve,spec.top,[[0,.151],[.23,.154],[.53,.144],[.58,.139]],.93,'Short sleeve');
  lathe(a.sleeve,skin,[[.54,.127],[.72,.119],[.95,.104],[1.02,.105]],.94,'Upper arm');
  oval(a.fore,skin,0,0,0,.107,.15,.106,'Elbow');
  lathe(a.fore,skin,[[0,.106],[.35,.108],[.74,.083],[.98,.067]],.92,'Forearm');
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
  oval(l.shoe,spec.shoe,0,-.057,.10,.146,.042,.248,'Shoe sole');
 }
 root.userData.orchidOutfit=id;root.userData.orchidFamily='ORCHID 路人甲家族';return true;
}
