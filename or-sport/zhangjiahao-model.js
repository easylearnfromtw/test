import * as T from 'three';
// 張家豪 / Zhang Jiahao — three-dimensional micro-Q athlete on shared OR SPORT pose skeleton.
// Receding? No: dense straight dark fringe, pale blue oversized hood, opaque fitted mask,
// relaxed drop-shoulder sweatshirt, cargo trousers, white sneakers.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xd7ae98,SKIN_SHADOW=0xb38c7d,HOOD=0x202023,HOODLIGHT=0x303034,HOODDARK=0x131315,HAIR=0x211c1d,HAIRLIGHT=0x383034,MASK=0x111317,PANTS=0x1c1c1e,SEAM=0x393b3d,SHOES=0x242427,SOLE=0xcbd0d1;
const baseSphere=new T.SphereGeometry(1,40,30),mats=new Map(),geoCache=new Map();
function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.85,side:T.DoubleSide}));return mats.get(c)}
function geometry(k,build){if(!geoCache.has(k))geoCache.set(k,build());return geoCache.get(k)}
function mesh(parent,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function ell(parent,c,x,y,z,rx,ry,rz){const m=mesh(parent,baseSphere,c,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(parent,c,pts,r=.004){return mesh(parent,geometry('t'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(x=>V(...x))),Math.max(16,pts.length*5),r,7,false)),c)}
function lathe(parent,c,rings,zScale=1){const m=mesh(parent,geometry('l'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=zScale;return m}
function panel(parent,c,pts,z){const g=geometry('p'+JSON.stringify(pts),()=>{const path=new T.Shape();path.moveTo(...pts[0]);for(const q of pts.slice(1))path.lineTo(...q);path.closePath();return new T.ShapeGeometry(path)});const m=mesh(parent,g,c);m.position.z=z;return m}
function box(parent,c,x,y,z,w,h,d){return mesh(parent,geometry('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
// A soft anatomical face rather than an oval painted with eyes.
function facePoint(x,y,z){const low=Math.max(0,-y-.14),width=1+.115*low;const a=x*.265*width,b=y*.252-.027;let d=z*.216-.018;if(z>0)d+=z*(.016*Math.exp(-((x/.62)**2+((y+.35)/.40)**2))+.012*Math.exp(-((x/.47)**2+((y-.12)/.36)**2)));return V(a,b,d)}
function face(head){
 const fg=geometry('zhangjiahao-face-v2-sculpt',()=>{const g=new T.SphereGeometry(1,72,48),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=facePoint(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g});mesh(head,fg,SKIN);
 for(const s of [-1,1]){ell(head,SKIN,s*.259,-.025,-.008,.046,.074,.038);
 // Clear large lively brown eyes, flush with cranium rather than pop-out orbs.
 ell(head,0xf0e1d4,s*.101,.014,.201,.052,.017,.013);
 ell(head,0x47322a,s*.103,.014,.213,.018,.013,.007);ell(head,0x1c1b1b,s*.103,.014,.220,.011,.010,.004);
 ell(head,0xffffff,s*.091,.025,.225,.004,.004,.003);
 tube(head,0x805e55,[[s*.027,.038,.177],[s*.070,.046,.195],[s*.112,.038,.186],[s*.137,.017,.160]],.0045);
 tube(head,SKIN_SHADOW,[[s*.033,-.012,.192],[s*.076,-.022,.220],[s*.123,-.011,.194]],.003);
  tube(head,0xe2bcaa,[[s*.040,-.016,.205],[s*.087,-.028,.217],[s*.149,-.015,.187]],.006);
  tube(head,0xad806e,[[s*.042,.059,.205],[s*.101,.066,.228],[s*.156,.052,.198]],.003);
  tube(head,0x71544b,[[s*.038,.090,.201],[s*.098,.104,.229],[s*.161,.080,.196]],.007);
  tube(head,0xc39a89,[[s*.105,-.040,.196],[s*.149,-.058,.177],[s*.188,-.049,.145]],.003);
  for(let n=0;n<5;n++){const px=s*(.067+.020*n);tube(head,0x44332f,[[px,.096,.212],[px+s*.007,.101,.211]],.0012)}
 }
 // Rounded nasal bridge and brow glabella remain visible above the mask.
 ell(head,SKIN,0,-.007,.206,.040,.061,.026);ell(head,SKIN,0,-.069,.228,.044,.021,.032);
 for(const t of [-1,1])ell(head,SKIN,t*.032,-.068,.205,.023,.013,.026);
 // The top of the mask follows the bridge of the nose, sides hug the cheeks.
 // Wide mask follows rounded cheeks; opaque black textile.
 const mk=geometry('zhangjiahao-mask-v1',()=>{const pts=[],ids=[],N=42,M=12;
 for(let j=0;j<=M;j++){let v=j/M;for(let i=0;i<=N;i++){let x=(i/N*2-1),w=.224*(1-.075*v),y=-.068-v*.168 + .019*Math.pow(Math.abs(x),1.5)-.018*(1-x*x)*(1-v),z=.240+.019*(1-x*x)-.018*v+.008*Math.cos(x*Math.PI);pts.push(x*w,y,z);if(i&&j){const k=j*(N+1)+i;ids.push(k,k-1,k-N-1,k-1,k-N-2,k-N-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);g.computeVertexNormals();return g});
 mesh(head,mk,MASK).name='Black embroidered face mask';
 // W + diagonal lightning insignia, precise strokes on top of the mask surface.
 // The original layout was only an approximate zigzag; this rebuilds the layered emblem.
 const insignia=[
 [[-.064,-.154,.273],[-.032,-.213,.271],[.005,-.167,.275],[.035,-.196,.269],[.076,-.140,.255]],
 [[-.047,-.135,.272],[.003,-.230,.274],[.063,-.155,.260]],
 [[-.088,-.184,.267],[-.027,-.168,.277]],
 [[.025,-.195,.270],[.090,-.172,.252]]
 ];
 for(let n=0;n<insignia.length;n++)tube(head,0xf7f6f4,insignia[n],n<2?.0067:.0048);
 // Mask seam and cheek folds are physical curves, not a pasted flat graphic.
 tube(head,0x28292d,[[-.220,-.090,.214],[-.108,-.093,.255],[0,-.105,.269],[.108,-.093,.255],[.220,-.090,.214]],.0028);
 tube(head,0x2a2c31,[[-.159,-.063,.146],[-.088,-.075,.202],[0,-.087,.217],[.089,-.075,.202],[.159,-.063,.146]],.004);
 // Metal-rim spectacles in front of both eyes.
 for(const side of [-1,1]){const x=side*.106,y=.028,z=.234;const frame=[[x-side*.091,y+.057,z],[x+side*.084,y+.057,z],[x+side*.091,y-.048,z],[x-side*.080,y-.050,z],[x-side*.091,y+.057,z]];tube(head,0x897965,frame,.006);tube(head,0x897965,[[side*.190,.069,.220],[side*.267,.055,.123],[side*.273,.014,-.016]],.004)}tube(head,0x897965,[[-.020,.067,.241],[0,.074,.246],[.020,.067,.241]],.005);
 for(const side of [-1,1]){ell(head,0xb8a58b,side*.021,.043,.244,.008,.009,.004);tube(head,0x51473d,[[side*.203,.061,.220],[side*.265,.039,.102],[side*.272,.022,-.029]],.003)}
 for(const s of [-1,1]){tube(head,0x22252a,[[s*.159,-.073,.147],[s*.19,-.104,.066],[s*.193,-.052,-.022]],.004);
 tube(head,0x36383b,[[s*.01,-.089,.222],[s*.008,-.152,.207],[s*.010,-.217,.190]],.0018)}
}
// Hood frame and mesh genuinely wrap around hair/face, with visible inner lip and fabric depth.
function hood(head){
 const g=geometry('zhangjiahao-hood-v1',()=>{const pos=[],ix=[],N=64,M=36;
 for(let j=0;j<=M;j++){const v=j/M;for(let i=0;i<=N;i++){let a=i/N*Math.PI*2;
 const x=Math.sin(a)*(.240+.016*Math.sin(Math.PI*v)),y=.015+Math.cos(a)*(.278+.016*Math.sin(Math.PI*v));
 // The front opening is at z positive; hood continues rearward as deep cap.
 const z=.020-.230*v+.017*Math.sin(a*3+v*2)*v;
 pos.push(x,y,z);if(j&&i){const k=j*(N+1)+i;ix.push(k,k-1,k-N-1,k-1,k-N-2,k-N-1)}}}
 const gr=new T.BufferGeometry();gr.setAttribute('position',new T.Float32BufferAttribute(pos,3));gr.setIndex(ix);gr.computeVertexNormals();return gr});
 mesh(head,g,HOOD).name='Soft hood outer shell';
 const rim=[];for(let j=0;j<=48;j++){const a=j/48*Math.PI*2;rim.push([Math.sin(a)*.244,.019+Math.cos(a)*.280,.040])}
 tube(head,HOODLIGHT,rim,.018);tube(head,HOODDARK,rim.map(([x,y,z])=>[x*.92,.019+(y-.019)*.94,z-.009]),.005);
 // Back of hood with an integrated crown, not a separate box.
 ell(head,HOOD,0,.045,-.182,.240,.285,.177);
 // Under hood: forehead-covering straight bangs, uniformly cut with dark individual fringe.
 ell(head,HAIR,0,.137,-.009,.186,.130,.171);
 const hairCap=ell(head,HAIR,0,.172,.028,.212,.110,.168);
 for(let i=0;i<43;i++){const x=(i-21)*.0092,mid=Math.max(0,1-Math.pow(Math.abs(x)/.21,1.3));const strand=ell(head,i%6===0?HAIRLIGHT:HAIR,x,.080+.022*Math.sin(i*.71),.204+.012*mid,.006,.047+.016*(i%4),.012);strand.rotation.z=(i-21)*.007;}
 for(let i=0;i<16;i++){const x=(i-7.5)*.020;const y=.041+.006*Math.cos(i*2.8);tube(head,i%4===0?HAIRLIGHT:HAIR,[[x,y,.188],[x+.003,y-.009,.190]],.0018)}
}
// Front and back sweatshirt pouch, dropped seam line and two hood strings.
function sweatshirt(torso){lathe(torso,HOOD,[[-.24,.399],[-.17,.429],[.07,.471],[.29,.500],[.43,.491],[.60,.459],[.76,.407],[.83,.324],[.91,.184]],1.14);
 lathe(torso,HOODDARK,[[-.255,.390],[-.225,.419],[-.198,.423]],1.13);
 // Close-fitting central zipper with metallic pull and ribbed hood collar.
 tube(torso,0xb1b4ba,[[0,.843,.265],[0,.60,.434],[0,.315,.557],[0,-.218,.516]],.0036);
 box(torso,0xc3c4c5,.012,.363,.558,.023,.068,.016);
 for(const side of [-1,1])tube(torso,0x3d3e42,[[side*.025,.84,.276],[side*.026,.59,.436],[side*.026,.315,.552]],.0025);
 // Front kangaroo pocket gently follows the torso profile.
 const pocket=panel(torso,HOODLIGHT,[[-.265,.18],[.265,.18],[.249,-.105],[-.249,-.105]],.542);
 tube(torso,HOODDARK,[[-.265,.184,.544],[-.249,-.105,.544],[.249,-.105,.544],[.265,.184,.544]],.0045);
 for(const s of [-1,1]){tube(torso,SEAM,[[s*.265,.18,.545],[s*.169,.08,.553],[s*.149,-.07,.551]],.003);
 tube(torso,0xeaeaea,[[s*.068,.92,.174],[s*.077,.80,.318],[s*.078,.55,.450]],.006);
 ell(torso,0xe5e5e5,s*.078,.55,.452,.008,.015,.008);
 }
 // Small raised white chest insignia: a sharp layered W / angular lightning form.
 const print=[[[.116,.702,.412],[.145,.647,.428],[.172,.680,.420],[.190,.660,.411],[.225,.710,.379]],
 [[.128,.718,.416],[.174,.632,.429],[.210,.678,.400]]];
 for(const path of print)tube(torso,0xf5f5f3,path,.006);
 // Pouch pocket openings and fabric tension curves.
 for(const side of [-1,1]){tube(torso,0x4e4d50,[[side*.252,.122,.540],[side*.206,.067,.548],[side*.160,.015,.544]],.003);
 tube(torso,0x3d3c40,[[side*.353,.39,.364],[side*.390,.26,.317],[side*.374,.065,.295]],.003);}
}
function sleeveOrPant(root,name,color,rads){const N=24,M=30,g=new T.BufferGeometry(),pos=new Float32Array((M+1)*(N+1)*3),idx=[];
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setIndex(idx);
 const obj=mesh(root,g,color);obj.name=name;obj.frustumCulled=false;
 return {g,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),attr=g.attributes.position;
 for(let j=0;j<=M;j++){const u=j/M,p=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u))),normal=V(0,0,1).addScaledVector(axis,-axis.z);if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(axis,-axis.x);normal.normalize();
 const b=new T.Vector3().crossVectors(axis,normal).normalize(),n=Math.min(rads.length-2,Math.floor(u*(rads.length-1))),t=u*(rads.length-1)-n,r=T.MathUtils.lerp(rads[n],rads[n+1],t);
 for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,wrinkle=1+.008*Math.sin(7*a+u*25);const q=p.clone().addScaledVector(normal,r*.87*Math.cos(a)*wrinkle).addScaledVector(b,r*Math.sin(a)*wrinkle);attr.setXYZ(j*(N+1)+k,q.x,q.y,q.z)}}attr.needsUpdate=true;g.computeVertexNormals()}}}
export function applyZhangjiahao(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;
 head.position.y=1.19;head.scale.set(1.10,1.06,1.08);
 face(head);hood(head);sweatshirt(torso);
 const dynamic=[];
 for(const a of arms){const sleeve=sleeveOrPant(root,'Heavyweight black fleece sleeve '+a.s,HOOD,[.193,.231,.209,.177,.124]);dynamic.push({a,cloth:sleeve});
 const hand=ell(a.hand,SKIN,0,.041,0,.063,.088,.044);for(let j=0;j<4;j++){let x=(j-1.5)*.028;ell(a.hand,SKIN,x,.102+.009*(j%2),0,.015,.052,.02)}ell(a.hand,SKIN,-a.s*.059,.064,.011,.020,.045,.026).rotation.z=a.s*.42;
 lathe(a.fore,HOODDARK,[[.88,.098],[.95,.093]],1);
 }
 for(const l of legs){const pant=sleeveOrPant(root,'Loose black fleece joggers '+l.s,PANTS,[.227,.256,.239,.215,.165]);dynamic.push({l,cloth:pant});
 // Big 3D cargo pockets on outer thighs follow the upper leg joints.
 // Soft loose folds at knees; no cargo pocket on the reference sweatpants.
 for(let j=0;j<3;j++)tube(l.thigh,SEAM,[[l.s*.080,.15+j*.055,.180],[l.s*.015,.142+j*.055,.190],[-l.s*.055,.152+j*.055,.170]],.0025);
 ell(l.shoe,SHOES,0,.016,.107,.154,.106,.253);ell(l.shoe,SOLE,0,-.060,.113,.167,.042,.260);ell(l.shoe,SHOES,0,.061,.207,.141,.064,.137);
 for(let j=0;j<4;j++)tube(l.shoe,0xd7dbdb,[[-.061,.102,.068+j*.035],[0,.110,.077+j*.035],[.061,.102,.068+j*.035]],.005);
 }
 const prevDispose=root.userData.orchidDispose;root.userData.orchidDispose=()=>{dynamic.forEach(x=>x.cloth.g.dispose());prevDispose?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of dynamic){if(a){const shoulder=V(a.s*.335,.763,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.32);cloth.update([shoulder,blend,a.fore.position,a.hand.position])}else{const hip=V(l.s*.198,.038,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='zhangjiahao';root.userData.caiyisuSync();
}
