import * as T from 'three';
// 蔡嘉明 / Cai Jiaming — three-dimensional micro-Q athlete on shared OR SPORT pose skeleton.
// Receding? No: dense straight dark fringe, pale blue oversized hood, opaque fitted mask,
// relaxed drop-shoulder sweatshirt, cargo trousers, white sneakers.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xe6c4b6,SKIN_SHADOW=0xb38c7d,HOOD=0xafd0e5,HOODLIGHT=0xc8deec,HOODDARK=0x8eafc8,HAIR=0x211c1d,HAIRLIGHT=0x383034,MASK=0x111317,PANTS=0x292a2d,SEAM=0x393b3d,SHOES=0xf4f5f3,SOLE=0xcbd0d1;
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
function facePoint(x,y,z){const width=1-.12*Math.max(0,-y-.20),cheek=.009*Math.exp(-Math.pow((Math.abs(x)-.58)/.25,2)-Math.pow((y+.19)/.27,2));const a=x*.196*width,b=y*.233-.016;let d=z*.188-.018+Math.max(0,z)*cheek;if(z>0)d+=z*(.016*Math.exp(-((x/.62)**2+((y+.35)/.40)**2))+.012*Math.exp(-((x/.47)**2+((y-.12)/.36)**2)));return V(a,b,d)}
function face(head){
 const fg=geometry('caijiaming-face-v2',()=>{const g=new T.SphereGeometry(1,72,48),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=facePoint(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g});mesh(head,fg,SKIN);
 for(const s of [-1,1]){ell(head,SKIN,s*.194,-.025,-.008,.037,.066,.029);
 // Clear large lively brown eyes, flush with cranium rather than pop-out orbs.
 ell(head,0xfff2ed,s*.077,.014,.173,.052,.027,.017);
 ell(head,0x58392f,s*.078,.015,.189,.027,.023,.009);ell(head,0x211919,s*.078,.015,.195,.017,.018,.005);
 ell(head,0xffffff,s*.067,.025,.200,.005,.006,.003);
 tube(head,0x805e55,[[s*.027,.038,.177],[s*.070,.046,.195],[s*.112,.038,.186],[s*.137,.017,.160]],.0045);
 tube(head,SKIN_SHADOW,[[s*.029,-.017,.183],[s*.077,-.032,.195],[s*.121,-.019,.172]],.003);
 // Eyelid crease, lower lid volume, tear duct, brow hairs, cheek and subtle under-eye fold.
 tube(head,0x987970,[[s*.032,.057,.174],[s*.073,.071,.194],[s*.119,.061,.179],[s*.140,.044,.155]],.0023);
 tube(head,0xeac8ba,[[s*.035,-.008,.181],[s*.078,-.019,.196],[s*.124,-.009,.173]],.006);
 ell(head,0xc58f84,s*.033,.009,.182,.007,.005,.004);
 tube(head,0xba9385,[[s*.050,-.033,.186],[s*.083,-.043,.189],[s*.116,-.038,.167]],.0024);
 tube(head,0x65514c,[[s*.033,.092,.161],[s*.068,.105,.190],[s*.104,.100,.188],[s*.141,.081,.164]],.005);
 for(let j=0;j<7;j++){const x=s*(.046+j*.013),y=.099+.006*Math.sin(j*.48);
 tube(head,j%3===0?0x3b3230:0x504440,[[x,y,.179],[x+s*.008,y+.004,.178]],.0012)}
 tube(head,0xc79c8e,[[s*.120,-.046,.168],[s*.148,-.070,.153],[s*.169,-.081,.128]],.002);
 tube(head,0xb18b7b,[[s*.191,-.033,.026],[s*.203,-.060,.028],[s*.198,-.081,.018]],.002);
 ell(head,0xf8e9dc,s*.071,.027,.206,.0035,.004,.002);

 }
 // Sculpted nose bridge, glabella and small visible nose tip above the mask.
 ell(head,SKIN,0,-.009,.189,.031,.060,.024);
 ell(head,SKIN,0,-.062,.207,.031,.017,.024);
 for(const side of [-1,1])ell(head,SKIN,side*.027,-.063,.190,.020,.011,.020);
 tube(head,0xbb9186,[[-.025,.055,.183],[0,.065,.191],[.025,.055,.183]],.0023);
 // The top of the mask follows the bridge of the nose, sides hug the cheeks.
 const mk=geometry('caijiaming-mask-v1',()=>{const pts=[],ids=[],N=42,M=12;
 for(let j=0;j<=M;j++){let v=j/M;for(let i=0;i<=N;i++){let x=(i/N*2-1),w=.168*(1-.075*v),y=-.068-v*.168 + .019*Math.pow(Math.abs(x),1.5)-.018*(1-x*x)*(1-v),z=.188+.019*(1-x*x)-.018*v+.008*Math.cos(x*Math.PI);pts.push(x*w,y,z);if(i&&j){const k=j*(N+1)+i;ids.push(k,k-1,k-N-1,k-1,k-N-2,k-N-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);g.computeVertexNormals();return g});
 mesh(head,mk,MASK).name='Tailored black face mask';
 tube(head,0x2a2c31,[[-.159,-.063,.146],[-.088,-.075,.202],[0,-.087,.217],[.089,-.075,.202],[.159,-.063,.146]],.004);
 for(const s of [-1,1]){tube(head,0x22252a,[[s*.159,-.073,.147],[s*.19,-.104,.066],[s*.193,-.052,-.022]],.004);
 tube(head,0x36383b,[[s*.01,-.089,.222],[s*.008,-.152,.207],[s*.010,-.217,.190]],.0018)}
}
// Hood frame and mesh genuinely wrap around hair/face, with visible inner lip and fabric depth.
function hood(head){
 const g=geometry('caijiaming-hood-v1',()=>{const pos=[],ix=[],N=64,M=36;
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
 const hairCap=ell(head,HAIR,0,.179,.030,.173,.103,.145);
 for(let i=0;i<41;i++){const x=(i-20)*.0083,mid=1-Math.pow(Math.abs(x)/.18,1.3);const strand=ell(head,i%6===0?HAIRLIGHT:HAIR,x,.085-(i%5)*.0015,.160+.011*mid,.0056,.075+.010*(i%4),.011);strand.rotation.z=(i-20)*.004;}
 for(let i=0;i<16;i++){const x=(i-7.5)*.020;const y=.041+.006*Math.cos(i*2.8);tube(head,i%4===0?HAIRLIGHT:HAIR,[[x,y,.188],[x+.003,y-.009,.190]],.0018)}
}
// Front and back sweatshirt pouch, dropped seam line and two hood strings.
function sweatshirt(torso){lathe(torso,HOOD,[[-.18,.265],[-.13,.326],[.07,.349],[.35,.365],[.60,.377],[.76,.366],[.83,.315],[.91,.161]],.80);
 lathe(torso,HOODDARK,[[-.19,.265],[-.145,.315],[-.118,.322]],.805);
 // Front kangaroo pocket gently follows the torso profile.
 const pocket=panel(torso,HOODLIGHT,[[-.203,.21],[.203,.21],[.198,.039],[-.198,.039]],.281);
 tube(torso,HOODDARK,[[-.205,.218,.282],[-.196,.05,.282],[.195,.05,.282],[.205,.218,.282]],.0045);
 for(const s of [-1,1]){tube(torso,0xa3c1d3,[[s*.205,.21,.283],[s*.138,.135,.293],[s*.115,.061,.286]],.003);
 tube(torso,HOODLIGHT,[[s*.05,.92,.120],[s*.07,.80,.280],[s*.071,.63,.305]],.0055);
 ell(torso,HOODDARK,s*.070,.628,.306,.012,.017,.012);
 }
 // Exact custom chest lettering; texture baked locally from canvas at runtime.
 const lettering='Only-air-conditioner';
 const surface=document.createElement('canvas');surface.width=2048;surface.height=192;
 const ctx=surface.getContext('2d');
 if(ctx){ctx.clearRect(0,0,2048,192);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='600 117px Arial, sans-serif';ctx.fillStyle='#274358';ctx.fillText(lettering,1024,97,1980);
 const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide});
 const sign=new T.Mesh(new T.PlaneGeometry(.494,.053),material);sign.name='Only-air-conditioner / exact hoodie print';sign.position.set(0,.580,.306);
 torso.add(sign);sign.renderOrder=4;
 }}
function sleeveOrPant(root,name,color,rads){const N=24,M=30,g=new T.BufferGeometry(),pos=new Float32Array((M+1)*(N+1)*3),idx=[];
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setIndex(idx);
 const obj=mesh(root,g,color);obj.name=name;obj.frustumCulled=false;
 return {g,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),attr=g.attributes.position;
 for(let j=0;j<=M;j++){const u=j/M,p=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u))),normal=V(0,0,1).addScaledVector(axis,-axis.z);if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(axis,-axis.x);normal.normalize();
 const b=new T.Vector3().crossVectors(axis,normal).normalize(),n=Math.min(rads.length-2,Math.floor(u*(rads.length-1))),t=u*(rads.length-1)-n,r=T.MathUtils.lerp(rads[n],rads[n+1],t);
 for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,wrinkle=1+.008*Math.sin(7*a+u*25);const q=p.clone().addScaledVector(normal,r*.87*Math.cos(a)*wrinkle).addScaledVector(b,r*Math.sin(a)*wrinkle);attr.setXYZ(j*(N+1)+k,q.x,q.y,q.z)}}attr.needsUpdate=true;g.computeVertexNormals()}}}
export function applyCaijiaming(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;
 head.position.y=1.187;head.scale.set(1.08,1.08,1.04);
 face(head);hood(head);sweatshirt(torso);
 const dynamic=[];
 for(const a of arms){const sleeve=sleeveOrPant(root,'Pale blue raglan hoodie sleeve '+a.s,HOOD,[.134,.16,.152,.133,.100]);dynamic.push({a,cloth:sleeve});
 const hand=ell(a.hand,SKIN,0,.041,0,.063,.088,.044);for(let j=0;j<4;j++){let x=(j-1.5)*.028;ell(a.hand,SKIN,x,.102+.009*(j%2),0,.015,.052,.02)}ell(a.hand,SKIN,-a.s*.059,.064,.011,.020,.045,.026).rotation.z=a.s*.42;
 lathe(a.fore,HOODDARK,[[.88,.098],[.95,.093]],1);
 }
 for(const l of legs){const pant=sleeveOrPant(root,'Dark charcoal cargo trousers '+l.s,PANTS,[.163,.179,.160,.150,.114]);dynamic.push({l,cloth:pant});
 // Big 3D cargo pockets on outer thighs follow the upper leg joints.
 const p=ell(l.thigh,SEAM,l.s*.190,.39,.025,.037,.168,.122);p.rotation.z=l.s*.06;
 const flap=box(l.thigh,PANTS,l.s*.219,.50,.068,.014,.052,.177);flap.rotation.z=l.s*.04;
 tube(l.thigh,0x414346,[[l.s*.19,.31,.11],[l.s*.19,.47,.118]],.004);
 ell(l.shoe,SHOES,0,.016,.107,.154,.106,.253);ell(l.shoe,SOLE,0,-.060,.113,.167,.042,.260);ell(l.shoe,SHOES,0,.061,.207,.141,.064,.137);
 for(let j=0;j<4;j++)tube(l.shoe,0xd7dbdb,[[-.061,.102,.068+j*.035],[0,.110,.077+j*.035],[.061,.102,.068+j*.035]],.005);
 }
 const prevDispose=root.userData.orchidDispose;root.userData.orchidDispose=()=>{dynamic.forEach(x=>x.cloth.g.dispose());prevDispose?.()};
 root.userData.caiyisuSync=()=>{for(const {a,l,cloth} of dynamic){if(a){const shoulder=V(a.s*.253,.763,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.32);cloth.update([shoulder,blend,a.fore.position,a.hand.position])}else{const hip=V(l.s*.165,.038,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='caijiaming';root.userData.caiyisuSync();
}
