import * as T from 'three';
import {garmentShell,garmentPatch,garmentLimb} from './garment-mesh.js?v=1';
// 作者 / Author: realistic-stylised adult male with lean silhouette,
// layered shoulder-length dark hair, natural stubble, charcoal blazer & black knit.
// Custom meshes attach to OR SPORT's shared animated rig.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xcda48e,SKIN_HI=0xe0b49a,SKIN_SHADE=0x926c5e,HAIR=0x211e20,HAIR_EDGE=0x393135,STUBBLE=0x493d3b;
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
function facePoint(x,y,z){const taper=1-.245*Math.max(0,-y-.07),a=x*.246*taper,b=y*(y>0?.292:.330)-.016;
 let d=z*.221-.010;if(z>0){const G=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));d+=z*(.011*G(0,.32,.65,.45)+.019*G(0,-.30,.34,.32)+.014*G(0,-.75,.41,.27)+.014*G(.53,-.26,.28,.28)+.014*G(-.53,-.26,.28,.28)-.017*G(.37,.07,.23,.15)-.017*G(-.37,.07,.23,.15));}return V(a,b,d)}
function face(head){const g=geo('author-premium-face-v6-200k',()=>{const g=new T.SphereGeometry(1,300,226),a=g.attributes.position;for(let i=0;i<a.count;i++){const q=facePoint(a.getX(i),a.getY(i),a.getZ(i));a.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g});const sculpt=new T.Mesh(g,heroSkinMaterial());sculpt.name='AUTHOR PREMIUM 3D facial sculpt';sculpt.castShadow=true;sculpt.receiveShadow=true;head.add(sculpt);
 for(const s of [-1,1]){egg(head,SKIN,s*.222,-.047,-.015,.039,.078,.036);egg(head,SKIN_SHADE,s*.246,-.056,.022,.016,.047,.010);
 // Recessed almond eyes and deep upper eyelids, narrow dark irises.
 egg(head,0xf0e4da,s*.092,.025,.201,.052,.016,.010);
 const iris=egg(head,0x45342e,s*.092,.025,.211,.016,.014,.005);
 iris.material=new T.MeshPhysicalMaterial({color:0x45342e,roughness:.13,clearcoat:1,clearcoatRoughness:.04});
 egg(head,0x151414,s*.092,.025,.216,.009,.009,.0025);
 egg(head,0xfbf7f1,s*.086,.033,.218,.003,.003,.0018);
 tube(head,0x6c4f46,[[s*.038,.037,.203],[s*.082,.052,.222],[s*.133,.043,.206],[s*.157,.027,.181]],.005);
 tube(head,SKIN_SHADE,[[s*.043,.009,.203],[s*.089,-.004,.218],[s*.136,.012,.191]],.0024);
 tube(head,0xe0b7a1,[[s*.049,.003,.203],[s*.090,-.008,.212],[s*.140,.007,.191]],.004);
 tube(head,0x9e746b,[[s*.039,.062,.198],[s*.094,.075,.216],[s*.148,.056,.183]],.0023);
 tube(head,0xa57a6f,[[s*.054,-.034,.198],[s*.107,-.043,.203],[s*.147,-.033,.177]],.0018);
 tube(head,0x382f2c,[[s*.035,.103,.198],[s*.087,.116,.222],[s*.139,.102,.194],[s*.171,.087,.173]],.009);
 for(let j=0;j<18;j++){const u=j/17,x=s*(.045+u*.129),y=.111+.009*Math.sin(Math.PI*u)-.018*u;
 tube(head,j%5===0?HAIR_EDGE:0x403532,[[x,y,.199+.014*Math.sin(Math.PI*u)],
 [x+s*.008,y+.006*(1-u),.195+.010*Math.sin(Math.PI*u)]],.0008);}
 for(let k=0;k<10;k++){const x=s*(.047+.012*k),y=.113+.006*Math.sin(k*.5);tube(head,k%3===0?HAIR_EDGE:STUBBLE,[[x,y,.211],[x+s*.007,y+.008,.207]],.0014)}
 tube(head,0xa47b6b,[[s*.055,-.039,.204],[s*.104,-.055,.207],[s*.144,-.042,.178]],.003);
 tube(head,0xb38575,[[s*.141,-.085,.167],[s*.157,-.129,.141]],.004);
 }
 egg(head,SKIN,0,-.024,.218,.034,.080,.028);egg(head,SKIN_HI,0,-.103,.245,.044,.028,.032);
 tube(head,0xb18776,[[-.018,-.142,.242],[-.013,-.164,.236],
 [0,-.169,.244],[.014,-.162,.234],[.020,-.142,.239]],.0016);
 for(const s of [-1,1]){egg(head,SKIN,s*.037,-.103,.228,.027,.023,.023);egg(head,STUBBLE,s*.029,-.117,.250,.015,.005,.004)}
 // Narrow lips with moustache shadow and a short goatee / jaw beard.
 egg(head,0x855852,0,-.199,.205,.064,.010,.009);
 tube(head,0x996d65,[[-.076,-.190,.205],[-.040,-.188,.219],[0,-.191,.227],[.041,-.188,.219],[.077,-.193,.205]],.0033);
 tube(head,0x845e58,[[-.067,-.208,.203],[0,-.219,.214],[.066,-.208,.203]],.0032);
 tube(head,0xae8577,[[-.046,-.240,.201],[0,-.249,.208],[.046,-.238,.199]],.0020);
 for(let i=0;i<260;i++){const k=(i*41)%263,a=k/263*Math.PI*2,t=((i*17)%251)/251;
  const x=Math.cos(a)*(.065+.085*t),y=-.208-Math.sin(a)*(.026+.063*t),z=.193-.028*t;
  if(y>-.190||y<-.308)continue;egg(head,i%4===0?HAIR_EDGE:STUBBLE,x,y,z,.0008,.0024,.0011)}
 for(const s of [-1,1])for(let j=0;j<26;j++){const x=s*(.121+j*.0037),y=-.171-(j%7)*.015;egg(head,STUBBLE,x,y,.153-(j%3)*.006,.0009,.0026,.001)}
}
// Count triangle primitives, accounting for instancing and non-indexed meshes.
export function countAuthorTriangles(root){
 let total=0;root.traverse(obj=>{
  if(!obj.isMesh||!obj.visible||!obj.geometry)return;
  const g=obj.geometry,tri=g.index?g.index.count/3:g.attributes.position.count/3;
  total+=Math.round(tri)*(obj.isInstancedMesh?obj.count:1);
 });return total;
}
function hairstyle(head){
 // V10: fitted continuous scalp, directional sculpted waves, closed tapered locks.
 // All geometry is local to this character's head; no dangling transparent cards.
 const baseColor=new T.Color(0x211e20),lightColor=new T.Color(0x3b3435);
 const hairMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.72,metalness:0,side:T.FrontSide});
 const pos=[],colors=[],indices=[];
 function vertex(q,tone){
  pos.push(q.x,q.y,q.z);
  const c=baseColor.clone().lerp(lightColor,T.MathUtils.clamp(tone,0,.40));
  colors.push(c.r,c.g,c.b);
 }
 // A single sculpted cap follows the skull all the way around, instead of two
 // intersecting ellipsoids. The front hairline and nape have different lengths.
 const A=144,B=46;
 for(let i=0;i<=B;i++){
  const v=i/B;
  for(let j=0;j<=A;j++){
   const a=j/A*Math.PI*2,front=(1+Math.cos(a))*.5;
   const side=Math.pow(Math.abs(Math.sin(a)),2);
   const phiEnd=1.05+.86*(1-front)+.48*side+.040*Math.sin(5*a)+.025*Math.cos(9*a);
   const p=.001+(phiEnd-.001)*v;
   const flow=a+.14*Math.sin(p*2.1)*Math.sin(a-.28);
   const grooves=.0030*Math.sin(38*flow+3.6*v)+.0016*Math.sin(81*flow-2.3*v);
   const wave=.005*Math.sin(7*flow+1.8*v)*Math.sin(p);
   const rr=(grooves+wave)*Math.sin(p)*Math.sin(v*Math.PI*.85);
   const nape=Math.pow(1-front,3)*Math.pow(v,4)*.092;
   const x=Math.sin(a)*Math.sin(p)*(.263+rr);
   const y=-.006+Math.cos(p)*(.338+rr)-nape;
   const zz=-.015+Math.cos(a)*Math.sin(p)*(.248+rr);
   vertex(V(x,y,zz),.10+.09*Math.sin(38*flow+3.6*v)+.035*Math.cos(81*flow-2.3*v));
   if(i&&j){const k=i*(A+1)+j;indices.push(k,k-1,k-A-1,k-1,k-A-2,k-A-1)}
  }
 }
 // Each clump is a closed 3D tapered sweep. Its broad axis follows the local
 // scalp surface, not the camera; side and back no longer look like tubes.
 function lock(points,width,depth,tint=.12,phase=0){
  const curve=new T.CatmullRomCurve3(points.map(q=>V(...q)),false,'centripetal');
  const N=28,S=12,offset=pos.length/3;
  for(let i=0;i<=N;i++){
   const t=i/N,p=curve.getPoint(t),dir=curve.getTangent(Math.max(.001,Math.min(.999,t)));
   let outward=V(p.x,p.y*.72,p.z+.015);
   outward.addScaledVector(dir,-outward.dot(dir));
   if(outward.lengthSq()<.0001)outward=V(0,0,1).addScaledVector(dir,-dir.z);
   if(outward.lengthSq()<.0001)outward=V(1,0,0).addScaledVector(dir,-dir.x);
   outward.normalize();
   const across=new T.Vector3().crossVectors(dir,outward).normalize();
   const taper=(.64+.36*Math.sin(Math.PI*Math.min(1,t*1.35)))*Math.pow(Math.max(.001,1-t),.72);
   const w=Math.max(.00035,width*taper),d=Math.max(.00025,depth*taper);
   for(let j=0;j<=S;j++){
    const a=j/S*Math.PI*2,ridge=1+.065*Math.cos(a*4+phase+t*3);
    const q=p.clone().addScaledVector(across,w*Math.cos(a)*ridge).addScaledVector(outward,d*Math.sin(a)*ridge);
    vertex(q,tint+.055*Math.cos(a*4+phase+t*3)+.030*Math.sin(t*8+phase));
    if(i&&j){const k=offset+i*(S+1)+j;indices.push(k,k-S-1,k-1,k-1,k-S-1,k-S-2)}
   }
  }
  // Close both ends with actual cap triangles.
  const first=pos.length/3;vertex(curve.getPoint(0),tint);
  const last=pos.length/3;vertex(curve.getPoint(1),tint);
  for(let j=0;j<S;j++){
   indices.push(first,offset+j,offset+j+1);
   const e=offset+N*(S+1)+j;indices.push(last,e+1,e);
  }
 }
 // Fringe: a shallow S sweep from a soft off-centre part. Ends sit at the
 // eyebrow line or outer temple, never as vertical wires in front of the eyes.
 for(let j=0;j<17;j++){
  const u=j/16,x=-.204+.408*u,bias=.025*Math.sin(Math.PI*u),outer=Math.abs(x)/.204;
  const y=.086+.042*outer+.017*Math.sin(j*1.7);
  const frontZ=.238*Math.sqrt(Math.max(.10,1-(x/.276)**2-(y/.335)**2))+.009;
  lock([[x*.64,.318,-.065],[x*.78-.022,.301,.054],[x*.91-.011,.235,.147],
   [x+bias,.156,.215-.058*outer],[x+bias+.009,y,frontZ]],
   .031+(j%3)*.002,.015,.13+(j%4)*.018,j*.62);
 }
 // Crown: subtle swept-over clumps follow the part back over the head.
 for(const side of [-1,1])for(let j=0;j<9;j++){
  const u=j/8,x=side*(.022+.154*u);
  lock([[x*.45,.332,-.045],[x*.86,.321,-.112],[x+side*.037,.262,-.173],
   [x+side*.055,.169,-.214],[x+side*.037,.069,-.246]],
   .023+(j%3)*.002,.010,.10+j%3*.024,j*.42);
 }
 // Side profile: layered, curved sections pass behind the ear and taper
 // toward the collar. Different front/back paths prevent a flat side silhouette.
 for(const side of [-1,1])for(let j=0;j<15;j++){
  const u=j/14,frontZ=.087-.245*u;
  lock([[side*(.145+.055*u),.270,-.055-.075*u],
   [side*(.220+.025*u),.177,frontZ],
   [side*(.267-.011*u),.045,frontZ-.038],
   [side*(.257-.021*u),-.096,frontZ-.070],
   [side*(.219+.017*Math.sin(j*.69)),-.218-.061*u,-.129-.065*u]],
   .025+(j%4)*.002,.013,.09+(j%4)*.024,j*.6);
 }
 // Back: three-dimensional cascading waves; rounded occiput blends into
 // staggered nape lengths, with the central layer slightly longer.
 for(let j=0;j<24;j++){
  const u=j/23,x=(u-.5)*.436,edge=Math.abs(x)/.218,w=Math.sin(j*.8);
  lock([[x*.72,.283,-.181],[x*.91,.195,-.242+.040*edge],
   [x+.010*w,.025,-.268+.048*edge],
   [x+.018*Math.sin(j*.5),-.153,-.255+.036*edge],
   [x+.021*w,-.298-.040*(1-edge)-.015*Math.cos(j*.8),-.201+.022*edge]],
   .026+(j%3)*.002,.013,.08+(j%4)*.023,j*.71);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
 // DoubleSide only for the continuous cap's open hairline; all clumps are capped.
 hairMat.side=T.DoubleSide;
 const m=new T.Mesh(g,hairMat);m.name='AUTHOR V10 sculpted scalp and swept layered locks';
 m.castShadow=true;m.receiveShadow=true;head.add(m);
}
function suit(torso){
 // The knit and the blazer are independent hollow meshes. The jacket opens
 // in front, with a visible inner layer, loose hem and shaped shoulder line.
 const knit=garmentShell(torso,'Author independent black knit',[
  [-.18,.260,.205,0],[.16,.274,.222,0],[.48,.280,.235,0],
  [.70,.286,.233,0],[.84,.201,.164,0],[.925,.127,.105,0]
 ],(y,a)=>Math.abs(Math.sin(a*54))>.83?0x1b1b1e:KNIT,{thickness:.009,rows:45,cols:96,fold:.004});
 const coat=garmentShell(torso,'Author lined charcoal blazer with opening',[
  [-.255,.326,.273,.19],[-.17,.328,.282,.16],[.08,.324,.285,.13],
  [.31,.331,.295,.16],[.53,.351,.306,.27],[.70,.375,.298,.50],
  [.785,.380,.267,.61],[.85,.295,.219,.64],[.915,.170,.135,.61]
 ],()=>JACKET,{thickness:.016,rows:64,cols:96,fold:.006});
 const P=(y,a,o=.003)=>coat.point(y,a,o).toArray();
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
  tube(torso,0x17171a,[P(.127,sign*.57,.010),P(.127,sign*.81,.010),P(.127,sign*1.06,.010)],.003);
  tube(torso,0x404044,[P(-.235,sign*.30),P(-.242,sign*.85),P(-.242,sign*1.50),P(-.242,sign*2.20),P(-.242,sign*3.10)],.0027);
 }
 const c1=P(.605,-.53,.008),c2=P(.598,-.94,.008),c3=P(.575,-.94,.008),c4=P(.582,-.53,.008);
 garmentPatch(torso,'Author breast welt',[c1,c2,c3,c4],0x38383b,.008);
 tube(torso,0x171719,[P(.608,-.53,.011),P(.604,-.74,.011),P(.601,-.94,.011)],.0024);
 tube(torso,0x343438,[P(.87,Math.PI),P(.66,Math.PI),P(.36,Math.PI),P(.04,Math.PI),P(-.10,Math.PI)],.0026);
 // Two rear vent lips, subtle dark recessed line at the hem.
 tube(torso,0x151517,[P(-.095,Math.PI,.002),P(-.17,Math.PI,.006),P(-.25,Math.PI,.006)],.004);
 for(let i=0;i<3;i++){const y=.28-i*.14,q=P(y,.20,.011);egg(torso,0x151517,q[0],q[1],q[2],.013,.013,.007);tube(torso,0x46464a,[[q[0]-.004,y,q[2]+.007],[q[0]+.004,y,q[2]+.007]],.001);}
 const collar=garmentShell(torso,'Author thick knitted neckline',[[.866,.151,.130,0],[.886,.150,.129,0],[.919,.128,.109,0],[.936,.126,.108,0]],()=>0x222225,{thickness:.012,rows:12,cols:64,fold:.001});
}
function flexibleLimb(root,name,color,rs){
 const sleeve=name.includes('sleeves');
 return garmentLimb(root,name,rs,(u,a)=>{
  if(sleeve&&u>.935)return 0x303034;
  if(!sleeve&&Math.abs(Math.sin(a))<.055)return 0x343438;
  return color;
 },{thickness:.010,rows:40,cols:32,fold:sleeve?.009:.012,cuff:true,buttons:sleeve});
}
// Character-center high detail only: the expensive face uses 300x226 subdivision.
export const AUTHOR_HERO_DETAIL={targetTriangles:200000,faceWidthSegments:300,faceHeightSegments:226};
export function applyAuthor(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;head.position.y=1.182;head.scale.set(1.00,1.055,1.02);
 face(head);hairstyle(head);suit(torso);lathe(torso,SKIN,[[.83,.131],[.96,.118],[1.09,.121]],.9);
 const animated=[];
 for(const a of arms){const sleeve=flexibleLimb(root,'Author charcoal jacket sleeves '+a.s,JACKET,[.145,.152,.140,.119,.085]);animated.push({a,cloth:sleeve});
 egg(a.hand,SKIN,0,.041,0,.058,.081,.041);for(let i=0;i<4;i++){const x=(i-1.5)*.026,len=[.073,.082,.077,.066][i];egg(a.hand,SKIN,x,.092+len*.25,.005,.013,len*.53,.017)}
 egg(a.hand,SKIN,-a.s*.049,.064,.014,.018,.041,.021).rotation.z=a.s*.39;
 // Cuff is built into the independent, lined animated sleeve.
 }
 for(const l of legs){const trouser=flexibleLimb(root,'Author tailored black trousers '+l.s,PANTS,[.168,.184,.162,.145,.116]);animated.push({l,cloth:trouser});
 egg(l.shoe,LEATHER,0,.013,.09,.129,.086,.238);egg(l.shoe,SOLE,0,-.065,.09,.133,.026,.24);
 egg(l.shoe,LEATHER,0,.041,.183,.114,.065,.125);tube(l.shoe,0x373538,[[-.110,.030,.08],[-.095,.042,.20],[0,.041,.264],[.095,.042,.20],[.110,.030,.08]],.002);for(let j=0;j<3;j++)tube(l.shoe,0x383438,[[-.055,.083,.060+j*.038],[0,.090,.066+j*.038],[.055,.083,.060+j*.038]],.003);
 }
 const prior=root.userData.orchidDispose;root.userData.orchidDispose=()=>{animated.forEach(x=>x.cloth.dispose());prior?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of animated){if(a){const shoulder=V(a.s*.282,.765,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.33);cloth.update([shoulder,blend,a.fore.position,a.hand.position])}else{const hip=V(l.s*.166,.035,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='author';root.userData.caiyisuSync();root.userData.orchidTriangleCount=()=>countAuthorTriangles(root);root.userData.orchidTriangleTarget=200000;
}
