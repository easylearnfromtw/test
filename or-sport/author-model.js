import * as T from 'three';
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
 // V7: layered loose medium-length cut; soft forehead curtain, natural side silhouette.
 // An elliptical cap seats close to the cranium instead of becoming a top-heavy helmet.
 const base=egg(head,HAIR,0,.207,-.078,.237,.145,.210);base.rotation.z=-.047;
 const nape=egg(head,HAIR,0,-.101,-.184,.209,.185,.108);
 const mass=[],gloss=[];
 function lock(points,width=.012,highlight=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p))),pos=[],indices=[],N=22;
  for(let j=0;j<=N;j++){
   const t=j/N,p=curve.getPoint(t),dir=curve.getTangent(Math.max(.001,Math.min(.999,t)));
   let across=new T.Vector3().crossVectors(dir,V(0,0,1));
   if(across.lengthSq()<.001)across.set(1,0,0);
   across.normalize();const arch=new T.Vector3().crossVectors(across,dir).normalize();
   const w=width*Math.pow(1-t,.72);
   for(const k of [-1,0,1]){const q=p.clone().addScaledVector(across,k*w).addScaledVector(arch,w*.16*(1-k*k));pos.push(q.x,q.y,q.z)}
   if(j){const i=j*3;indices.push(i-3,i,i-2,i-2,i,i+1,i-2,i+1,i-1,i-1,i+1,i+2)}
  }
  (highlight?gloss:mass).push({pos,indices});
 }
 // Top hair is swept sideways from a mildly off-center part; gaps show fine separation.
 for(let j=0;j<70;j++){
  const u=j/69,side=j%2===0?-1:1,fan=((j*19)%71)/70;
  const x=side*(.014+fan*.175),endX=x+side*(.04+.029*Math.sin(j*.47));
  lock([[x*.65,.338,-.040],[x,.292,.052],[x+side*.022,.216,.145],
    [endX,.113+.017*Math.sin(j*.71),.164-Math.abs(endX)*.10]],
    .008+(j%5)*.0015,j%10===0);
 }
 // Falling cinematic fringe: irregular non-parallel strands reaching the brow and eye.
 for(let j=0;j<43;j++){
  const u=j/42,x=(u-.5)*.39,fall=j%5===0||j%8===0||j%11===0;
  const endY=fall?-.030-(j%4)*.031:.045+(j%6)*.014;
  lock([[x*.48,.332,-.025],[x*.74,.266,.080],[x+.023*Math.sin(j*.91),.148,.195],
    [x+.031*Math.sin(j*.47)+.012,endY,fall?.222:.198]],
    .0055+(j%4)*.0021,j%11===0);
 }
 // Sideburns are curved back at cheek level; tips turn outward at neck.
 for(const side of [-1,1])for(let j=0;j<45;j++){
  const u=j/44,wave=Math.sin(j*.64);
  lock([[side*(.111+.095*u),.302-.035*u,-.057],
    [side*(.210+.018*u),.141-.048*u,.010],
    [side*(.220+.025*wave),-.020-.060*u,-.075],
    [side*(.208+.025*Math.sin(j*.38)),-.178-.053*u,-.103],
    [side*(.183+.039*wave),-.294-(j%7)*.019,-.132]],
    .008+(j%4)*.002,j%9===0);
 }
 for(let j=0;j<82;j++){
  const u=j/81,x=(u-.5)*.410,wave=Math.sin(j*.65);
  lock([[x*.75,.325,-.176],[x,.140,-.240],
    [x+.011*wave,-.068,-.257],
    [x+.035*Math.sin(j*.47),-.219,-.234],
    [x+.060*wave,-.338-(j%9)*.017,-.211]],
    .009+(j%5)*.0016,j%12===0);
 }
 function batch(items,color,name){
  const vertices=[],indices=[];
  for(const item of items){const offset=vertices.length/3;vertices.push(...item.pos);for(const i of item.indices)indices.push(offset+i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  const meshObj=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.52,metalness:0,side:T.DoubleSide}));
  meshObj.name=name;meshObj.castShadow=true;head.add(meshObj);
 }
 batch(mass,HAIR,'Author V7 natural layered hair');
 batch(gloss,HAIR_EDGE,'Author V7 hair fiber highlights');
}
function suit(torso){lathe(torso,KNIT,[[.62,.275],[.79,.236],[.94,.112]],.89);
 lathe(torso,JACKET,[[-.22,.284],[-.16,.302],[.18,.304],[.48,.314],[.70,.335],[.77,.347],[.82,.305],[.89,.174],[.93,.120]],.84);
 // Additional slightly raised seams, shoulder roll and tailored darting;
 // no exaggerated puffy shoulders.
 for(const sign of [-1,1]){
   tube(torso,0x3c3c40,[[sign*.183,.832,.219],[sign*.290,.794,.203],
    [sign*.337,.722,.156]],.0035);
   tube(torso,0x404044,[[sign*.165,.495,.267],[sign*.141,.28,.265],
    [sign*.156,.08,.256]],.002);
 }
 // Jacket front, lapels, centre shirt and distinct lowered collar.
 panel(torso,KNIT,[[-.117,.92],[.117,.92],[.101,.28],[-.101,.28]],.271);
 for(const s of [-1,1]){panel(torso,EDGE,[[s*.095,.89],[s*.278,.785],[s*.164,.627],[s*.098,.708],[s*.030,.35],[s*.115,.815]],.284);
 tube(torso,0x424044,[[s*.285,.770,.267],[s*.188,.653,.293],[s*.104,.710,.285]],.0035);
 tube(torso,0x18181a,[[s*.119,.804,.284],[s*.195,.685,.296],
   [s*.148,.592,.286]],.0020);
 tube(torso,0x39383c,[[s*.028,.326,.268],[s*.099,.04,.262],[s*.096,-.19,.230]],.003);
 tube(torso,0x1e1d20,[[s*.24,.33,.249],[s*.26,.30,.250],[s*.26,.28,.250]],.002);
 }
 // Black crew-neck knitted sweater and fabric ribs.
 tube(torso,0x292629,[[-.110,.923,.179],[0,.910,.218],[.110,.923,.179]],.009);
 for(let j=0;j<24;j++){const x=(j-11.5)*.008;tube(torso,0x252426,[[x,.875,.244],[x,.650,.258]],.00045)}
 for(let i=0;i<2;i++)egg(torso,0x151417,.031,.23-i*.15,.272,.012,.012,.005);
}
function flexibleLimb(root,name,color,rs){const N=22,M=28,p=new Float32Array((M+1)*(N+1)*3),ix=[],g=new T.BufferGeometry();for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setIndex(ix);const m=mesh(root,g,color);m.name=name;m.frustumCulled=false;return{g,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),a=g.attributes.position;for(let j=0;j<=M;j++){let u=j/M,q=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u)));let n=V(0,0,1).addScaledVector(axis,-axis.z);if(n.lengthSq()<.001)n=V(1,0,0).addScaledVector(axis,-axis.x);n.normalize();const bin=new T.Vector3().crossVectors(axis,n).normalize(),i=Math.min(rs.length-2,Math.floor(u*(rs.length-1))),f=u*(rs.length-1)-i,r=T.MathUtils.lerp(rs[i],rs[i+1],f);for(let k=0;k<=N;k++){const t=k/N*Math.PI*2,b=1+.010*Math.sin(t*4+u*20);const v=q.clone().addScaledVector(n,r*b*.90*Math.cos(t)).addScaledVector(bin,r*b*Math.sin(t));a.setXYZ(j*(N+1)+k,v.x,v.y,v.z)}}a.needsUpdate=true;g.computeVertexNormals()}}}
// Character-center high detail only: the expensive face uses 300x226 subdivision.
export const AUTHOR_HERO_DETAIL={targetTriangles:200000,faceWidthSegments:300,faceHeightSegments:226};
export function applyAuthor(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;head.position.y=1.182;head.scale.set(1.00,1.055,1.02);
 face(head);hairstyle(head);suit(torso);lathe(torso,SKIN,[[.83,.131],[.96,.118],[1.09,.121]],.9);
 const animated=[];
 for(const a of arms){const sleeve=flexibleLimb(root,'Author charcoal jacket sleeves '+a.s,JACKET,[.111,.130,.116,.100,.074]);animated.push({a,cloth:sleeve});
 egg(a.hand,SKIN,0,.041,0,.058,.081,.041);for(let i=0;i<4;i++){const x=(i-1.5)*.026,len=[.073,.082,.077,.066][i];egg(a.hand,SKIN,x,.092+len*.25,.005,.013,len*.53,.017)}
 egg(a.hand,SKIN,-a.s*.049,.064,.014,.018,.041,.021).rotation.z=a.s*.39;
 lathe(a.fore,KNIT,[[.88,.071],[.94,.067]],1);
 }
 for(const l of legs){const trouser=flexibleLimb(root,'Author tailored black trousers '+l.s,PANTS,[.144,.165,.142,.125,.097]);animated.push({l,cloth:trouser});
 egg(l.shoe,LEATHER,0,.013,.09,.129,.086,.238);egg(l.shoe,SOLE,0,-.065,.09,.133,.026,.24);
 egg(l.shoe,LEATHER,0,.041,.183,.114,.065,.125);for(let j=0;j<3;j++)tube(l.shoe,0x383438,[[-.055,.083,.060+j*.038],[0,.090,.066+j*.038],[.055,.083,.060+j*.038]],.003);
 }
 const prior=root.userData.orchidDispose;root.userData.orchidDispose=()=>{animated.forEach(x=>x.cloth.g.dispose());prior?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of animated){if(a){const shoulder=V(a.s*.245,.765,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.33);cloth.update([shoulder,blend,a.fore.position,a.hand.position])}else{const hip=V(l.s*.166,.035,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='author';root.userData.caiyisuSync();root.userData.orchidTriangleCount=()=>countAuthorTriangles(root);root.userData.orchidTriangleTarget=200000;
}
