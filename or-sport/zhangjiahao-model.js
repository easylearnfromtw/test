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
function facePoint(x,y,z){const width=1-.14*Math.max(0,-y-.20);const a=x*.265*(1+.13*Math.max(0,-y-.1)),b=y*.243-.023;let d=z*.215-.018;if(z>0)d+=z*(.016*Math.exp(-((x/.62)**2+((y+.35)/.40)**2))+.012*Math.exp(-((x/.47)**2+((y-.12)/.36)**2)));return V(a,b,d)}
function face(head){
 const fg=geometry('zhangjiahao-face-v1',()=>{const g=new T.SphereGeometry(1,72,48),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=facePoint(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g});mesh(head,fg,SKIN);
 for(const s of [-1,1]){ell(head,SKIN,s*.259,-.025,-.008,.046,.074,.038);
 // Clear large lively brown eyes, flush with cranium rather than pop-out orbs.
 ell(head,0xfff2ed,s*.101,.014,.201,.055,.021,.015);
 ell(head,0x58392f,s*.103,.015,.214,.022,.017,.008);ell(head,0x211919,s*.103,.015,.221,.013,.011,.005);
 ell(head,0xffffff,s*.091,.025,.225,.004,.004,.003);
 tube(head,0x805e55,[[s*.027,.038,.177],[s*.070,.046,.195],[s*.112,.038,.186],[s*.137,.017,.160]],.0045);
 tube(head,SKIN_SHADOW,[[s*.029,-.017,.183],[s*.077,-.032,.195],[s*.121,-.019,.172]],.003);
 }
 // The top of the mask follows the bridge of the nose, sides hug the cheeks.
 // Wide mask follows rounded cheeks; opaque black textile.
 const mk=geometry('zhangjiahao-mask-v1',()=>{const pts=[],ids=[],N=42,M=12;
 for(let j=0;j<=M;j++){let v=j/M;for(let i=0;i<=N;i++){let x=(i/N*2-1),w=.224*(1-.075*v),y=-.068-v*.168 + .019*Math.pow(Math.abs(x),1.5)-.018*(1-x*x)*(1-v),z=.240+.019*(1-x*x)-.018*v+.008*Math.cos(x*Math.PI);pts.push(x*w,y,z);if(i&&j){const k=j*(N+1)+i;ids.push(k,k-1,k-N-1,k-1,k-N-2,k-N-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);g.computeVertexNormals();return g});
 mesh(head,mk,MASK).name='Black embroidered face mask';
 // Two intersecting lightning strokes and a central W are modeled in white 3D yarn.
 tube(head,0xf6f4f0,[[-.075,-.148,.260],[-.027,-.207,.264],[.019,-.157,.264],[.041,-.183,.257],[.081,-.139,.251]],.008);
 tube(head,0xf6f4f0,[[-.048,-.123,.260],[.007,-.225,.266],[.064,-.153,.258]],.007);
 tube(head,0x2a2c31,[[-.159,-.063,.146],[-.088,-.075,.202],[0,-.087,.217],[.089,-.075,.202],[.159,-.063,.146]],.004);
 // Metal-rim spectacles in front of both eyes.
 for(const side of [-1,1]){const x=side*.106,y=.028,z=.234;const frame=[[x-side*.091,y+.057,z],[x+side*.084,y+.057,z],[x+side*.091,y-.048,z],[x-side*.080,y-.050,z],[x-side*.091,y+.057,z]];tube(head,0x897965,frame,.006);tube(head,0x897965,[[side*.190,.069,.220],[side*.267,.055,.123],[side*.273,.014,-.016]],.004)}tube(head,0x897965,[[-.020,.067,.241],[0,.074,.246],[.020,.067,.241]],.005);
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
 const hairCap=ell(head,HAIR,0,.179,.030,.212,.103,.176);
 for(let i=0;i<41;i++){const x=(i-20)*.0083,mid=1-Math.pow(Math.abs(x)/.18,1.3);const strand=ell(head,i%6===0?HAIRLIGHT:HAIR,x,.090-(i%5)*.0015,.205+.008*mid,.0056,.059+.010*(i%4),.011);strand.rotation.z=(i-20)*.004;}
 for(let i=0;i<16;i++){const x=(i-7.5)*.020;const y=.041+.006*Math.cos(i*2.8);tube(head,i%4===0?HAIRLIGHT:HAIR,[[x,y,.188],[x+.003,y-.009,.190]],.0018)}
}
// Front and back sweatshirt pouch, dropped seam line and two hood strings.
function sweatshirt(torso){lathe(torso,HOOD,[[-.24,.396],[-.17,.426],[.07,.468],[.35,.486],[.60,.455],[.76,.406],[.83,.327],[.91,.186]],1.13);
 lathe(torso,HOODDARK,[[-.255,.390],[-.225,.419],[-.198,.423]],1.13);
 // Front kangaroo pocket gently follows the torso profile.
 const pocket=panel(torso,HOODLIGHT,[[-.265,.18],[.265,.18],[.249,-.105],[-.249,-.105]],.542);
 tube(torso,HOODDARK,[[-.265,.184,.544],[-.249,-.105,.544],[.249,-.105,.544],[.265,.184,.544]],.0045);
 for(const s of [-1,1]){tube(torso,SEAM,[[s*.265,.18,.545],[s*.169,.08,.553],[s*.149,-.07,.551]],.003);
 tube(torso,0xeaeaea,[[s*.068,.92,.174],[s*.077,.80,.318],[s*.078,.55,.450]],.006);
 ell(torso,0xe5e5e5,s*.078,.55,.452,.008,.015,.008);
 }
 tube(torso,0xf4f4f4,[[.137,.699,.382],[.164,.652,.414],[.205,.700,.386],[.227,.669,.377],[.262,.706,.346]],.006);
 tube(torso,0xf4f4f4,[[.153,.715,.390],[.190,.641,.412],[.240,.690,.369]],.005);}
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
 for(const a of arms){const sleeve=sleeveOrPant(root,'Pale blue raglan hoodie sleeve '+a.s,HOOD,[.193,.231,.209,.177,.124]);dynamic.push({a,cloth:sleeve});
 const hand=ell(a.hand,SKIN,0,.041,0,.063,.088,.044);for(let j=0;j<4;j++){let x=(j-1.5)*.028;ell(a.hand,SKIN,x,.102+.009*(j%2),0,.015,.052,.02)}ell(a.hand,SKIN,-a.s*.059,.064,.011,.020,.045,.026).rotation.z=a.s*.42;
 lathe(a.fore,HOODDARK,[[.88,.098],[.95,.093]],1);
 }
 for(const l of legs){const pant=sleeveOrPant(root,'Dark charcoal cargo trousers '+l.s,PANTS,[.229,.260,.235,.209,.161]);dynamic.push({l,cloth:pant});
 // Big 3D cargo pockets on outer thighs follow the upper leg joints.
 const p=ell(l.thigh,SEAM,l.s*.198,.39,.025,.024,.118,.079);p.rotation.z=l.s*.06;
 const flap=box(l.thigh,PANTS,l.s*.212,.50,.068,.013,.032,.120);flap.rotation.z=l.s*.04;
 tube(l.thigh,0x414346,[[l.s*.19,.31,.11],[l.s*.19,.47,.118]],.004);
 ell(l.shoe,SHOES,0,.016,.107,.154,.106,.253);ell(l.shoe,SOLE,0,-.060,.113,.167,.042,.260);ell(l.shoe,SHOES,0,.061,.207,.141,.064,.137);
 for(let j=0;j<4;j++)tube(l.shoe,0xd7dbdb,[[-.061,.102,.068+j*.035],[0,.110,.077+j*.035],[.061,.102,.068+j*.035]],.005);
 }
 const prevDispose=root.userData.orchidDispose;root.userData.orchidDispose=()=>{dynamic.forEach(x=>x.cloth.g.dispose());prevDispose?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of dynamic){if(a){const shoulder=V(a.s*.335,.763,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.32);cloth.update([shoulder,blend,a.fore.position,a.hand.position])}else{const hip=V(l.s*.198,.038,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='zhangjiahao';root.userData.caiyisuSync();
}
