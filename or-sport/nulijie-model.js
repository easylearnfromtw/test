import * as T from 'three';
// 努力姐 / Nuli Jie: photo-reference-derived micro-Q sport character for OR SPORT shared rig.
// Blue-and-gray track suit, round spectacles, dark tied-back hair and fuller soft body shape.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xdfb49e, SKINL=0xf3c6ad, SHADOW=0xb98775, HAIR=0x242125, HAIRL=0x41383e;
const BLUE=0x2253a0, DEEP=0x1b4082, LIGHT=0xd1d4dc, PIPING=0xf6f7fa, CUFF=0x244b91, GLASSES=0x1e1e23, PANTS=0x25509a, SHOES=0xf0f0eb, SOLE=0xcbd0d4;
const sphere=new T.SphereGeometry(1,36,28), geometries=new Map(), materials=new Map();
function mat(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide}));return materials.get(c)}
function geo(k,make){if(!geometries.has(k))geometries.set(k,make());return geometries.get(k)}
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function egg(p,c,x,y,z,rx,ry,rz){const m=mesh(p,sphere,c,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(p,c,pts,r=.004){return mesh(p,geo('tube'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),Math.max(14,pts.length*6),r,7,false)),c)}
function lathe(p,c,rings,zScale=1){const m=mesh(p,geo('lathe'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=zScale;return m}
function panel(p,c,pts,z){const g=geo('panel'+JSON.stringify(pts),()=>{const sh=new T.Shape();sh.moveTo(...pts[0]);for(const q of pts.slice(1))sh.lineTo(...q);sh.closePath();return new T.ShapeGeometry(sh)});const m=mesh(p,g,c);m.position.z=z;return m}
function box(p,c,x,y,z,w,h,d){return mesh(p,geo('box'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
function facePoint(x,y,z){const low=Math.max(0,-y-.12),a=x*.250*(1+.12*low),b=y*.243-.016;let d=z*.208-.020;if(z>0){const g=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));d+=z*(.019*g(-.53,-.31,.30,.31)+.019*g(.53,-.31,.30,.31)+.018*g(0,-.71,.52,.29)-.009*g(0,.10,.43,.16))}return V(a,b,d)}
function face(head){const fg=geo('nulijie-face-v1',()=>{const g=new T.SphereGeometry(1,84,56),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=facePoint(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g});mesh(head,fg,SKIN);
 for(const s of [-1,1]){egg(head,SKIN,s*.245,-.040,-.004,.043,.078,.037);egg(head,SHADOW,s*.262,-.044,.021,.018,.043,.012);
 egg(head,0xf5e7dc,s*.099,.011,.195,.052,.021,.014);egg(head,0x483128,s*.100,.012,.207,.020,.018,.007);egg(head,0x1e1c1c,s*.100,.013,.214,.012,.012,.004);egg(head,0xfff9ef,s*.090,.022,.218,.0035,.004,.002);
 tube(head,0x83584d,[[s*.048,.029,.197],[s*.091,.044,.213],[s*.145,.033,.193]],.004);
 tube(head,SHADOW,[[s*.047,-.009,.196],[s*.100,-.022,.214],[s*.149,-.012,.182]],.003);
 tube(head,0x574344,[[s*.041,.072,.188],[s*.099,.090,.210],[s*.148,.073,.188]],.007);
 tube(head,0xc69b8a,[[s*.112,-.039,.195],[s*.150,-.061,.178],[s*.184,-.073,.150]],.003);
 tube(head,0xc69b8a,[[s*.122,-.091,.175],[s*.149,-.115,.158],[s*.166,-.132,.130]],.003);
 }
 egg(head,SKIN,0,-.029,.201,.037,.060,.027);egg(head,SKIN,0,-.074,.224,.048,.026,.031);
 for(const s of [-1,1])egg(head,SKIN,s*.032,-.086,.212,.026,.020,.025);
 // Expressive open smile as shown on the reference, with visible teeth and cheeks.
 egg(head,0x743c42,0,-.155,.191,.081,.042,.019);egg(head,0xf4e2ce,0,-.140,.209,.067,.014,.010);
 tube(head,0xb57570,[[-.081,-.129,.192],[-.040,-.125,.209],[0,-.132,.219],[.040,-.125,.209],[.081,-.129,.192]],.006);
 tube(head,0xb9837a,[[-.077,-.174,.186],[0,-.185,.205],[.077,-.174,.186]],.007);
 // Subtle round dark glasses, individual nose pads, ear temples.
 for(const s of [-1,1]){const x=s*.105,y=.018,z=.233;const rim=[];for(let j=0;j<=40;j++){let a=j/40*Math.PI*2;rim.push([x+.083*Math.cos(a),y+.075*Math.sin(a),z-.006*Math.abs(Math.cos(a))]);}tube(head,GLASSES,rim,.007);
 tube(head,GLASSES,[[s*.188,.061,.230],[s*.246,.055,.132],[s*.263,.019,-.021]],.006);
 egg(head,0x5a554c,s*.017,.040,.238,.007,.008,.005);
 }tube(head,GLASSES,[[-.023,.057,.235],[0,.066,.243],[.023,.057,.235]],.006);
}
function hair(head){
 const cap=egg(head,HAIR,0,.180,-.056,.243,.163,.195);cap.rotation.z=-.035;
 // Swept back hairline and visible part; retained fringe is not a solid helmet.
 for(let i=0;i<45;i++){const x=(i-22)*.011;const depth=.101+.037*Math.sin(i*.24);
 let m=egg(head,i%9===0?HAIRL:HAIR,x,.162+depth*.3,.123,.011,.082+.012*(i%4),.030);m.rotation.z=-.13}
 for(const s of [-1,1])for(let i=0;i<15;i++){let x=s*(.203+.030*(i%3)/3),y=.145-.014*i,z=.001-.029*(i%4);egg(head,i%5===0?HAIRL:HAIR,x,y,z,.031,.056,.041).rotation.z=s*.24}
 // Pulled ponytail: root and strands anchored to the back of the head.
 const tie=egg(head,BLUE,0,.082,-.245,.057,.044,.050);
 for(let j=0;j<17;j++){const angle=j/17*Math.PI*2,x=Math.sin(angle)*.060,z=-.276+Math.cos(angle)*.031;
 const l=egg(head,j%5===0?HAIRL:HAIR,x,-.111-j%3*.010,z,.015,.215+(j%3)*.026,.030);l.rotation.z=(j-8)*.024}
 for(let j=0;j<12;j++)tube(head,j%4===0?HAIRL:HAIR,[[.048*Math.sin(j),.10,-.246],[.055*Math.sin(j+1),-.10,-.295],[.036*Math.sin(j+2),-.310,-.289]],.004);
}
function jacket(torso){
 // Fuller ribcage, waist and chest in textured track jacket.
 lathe(torso,BLUE,[[-.21,.332],[-.16,.383],[.08,.410],[.35,.420],[.61,.401],[.76,.365],[.84,.305],[.91,.157]],.95);
 lathe(torso,CUFF,[[-.225,.333],[-.191,.368],[-.165,.377]],.95);
 // Light center and upper shoulder panel, trimmed with striking blue shoulder bars.
 panel(torso,LIGHT,[[-.286,.75],[.286,.75],[.350,.48],[.330,.14],[.283,-.025],[-.283,-.025],[-.330,.14],[-.350,.48]],.329);
 panel(torso,BLUE,[[-.100,.91],[.100,.91],[.141,.795],[0,.713],[-.141,.795]],.350);
 for(const s of [-1,1]){tube(torso,PIPING,[[s*.292,.77,.242],[s*.312,.55,.325],[s*.335,.20,.336]],.009);
 tube(torso,DEEP,[[s*.305,.72,.253],[s*.333,.57,.311],[s*.357,.49,.275]],.017);}
 // Front-facing zipper with pull, chest brand embroidery and natural cloth fold detail.
 tube(torso,PIPING,[[0,.73,.353],[0,.50,.360],[0,.15,.351],[0,-.105,.341]],.005);
 box(torso,0xc8cbd3,.012,.51,.367,.020,.049,.010);
 tube(torso,0x8c8d98,[[.133,.67,.34],[.20,.66,.31],[.240,.64,.28]],.0024);
 for(const s of [-1,1])for(let j=0;j<3;j++)tube(torso,0xb2b6c2,[[s*.16,.10-j*.095,.343],[s*.26,.09-j*.095,.325],[s*.34,.12-j*.095,.291]],.0018);
}
function softTube(root,name,color,radii){const sides=24,segs=30,p=new Float32Array((segs+1)*(sides+1)*3),ix=[],g=new T.BufferGeometry();for(let j=0;j<segs;j++)for(let i=0;i<sides;i++){const k=j*(sides+1)+i;ix.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2)}g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setIndex(ix);const m=mesh(root,g,color);m.name=name;m.frustumCulled=false;return{g,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),attr=g.attributes.position;for(let j=0;j<=segs;j++){const u=j/segs,center=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u)));let n=V(0,0,1).addScaledVector(axis,-axis.z);if(n.lengthSq()<.01)n=V(1,0,0).addScaledVector(axis,-axis.x);n.normalize();const tangent=new T.Vector3().crossVectors(axis,n).normalize();const h=Math.min(radii.length-2,Math.floor(u*(radii.length-1))),mix=u*(radii.length-1)-h,r=T.MathUtils.lerp(radii[h],radii[h+1],mix);for(let i=0;i<=sides;i++){const a=i/sides*Math.PI*2,w=1+.015*Math.sin(a*6+u*24);const q=center.clone().addScaledVector(n,r*.90*w*Math.cos(a)).addScaledVector(tangent,r*w*Math.sin(a));attr.setXYZ(j*(sides+1)+i,q.x,q.y,q.z)}}attr.needsUpdate=true;g.computeVertexNormals()}}}
export function applyNulijie(rig){
 const {root,body,torso,head,arms,legs,pony}=rig;
 for(const p of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();
 if(pony)pony.visible=false;
 head.position.y=1.186;head.scale.set(1.09,1.06,1.05);
 face(head);hair(head);jacket(torso);
 lathe(torso,SKIN,[[.78,.170],[.87,.146],[1.06,.133]],.92);
 const cloth=[];
 for(const a of arms){const sleeve=softTube(root,'Nuli Jie blue-white track sleeve '+a.s,BLUE,[.157,.190,.173,.144,.105]);cloth.push({a,sleeve});
 egg(a.hand,SKIN,0,.041,0,.068,.084,.046);for(let j=0;j<4;j++){let x=(j-1.5)*.029,h=[.071,.087,.079,.068][j];egg(a.hand,SKIN,x,.101+h*.22,.006,.016,h*.55,.023)}egg(a.hand,SKIN,-a.s*.061,.070,.018,.021,.046,.029).rotation.z=a.s*.4;
 lathe(a.fore,CUFF,[[.88,.111],[.94,.106]],1);
 // Bright diagonal upper sleeve bands are bound to sleeve attachment group.
 const stripe=panel(a.sleeve,PIPING,[[-.105,.30],[.106,.42],[.102,.32],[-.110,.20]],.080);
 }
 for(const l of legs){const pants=softTube(root,'Nuli Jie navy joggers '+l.s,PANTS,[.187,.210,.183,.159,.122]);cloth.push({l,sleeve:pants});
 egg(l.shoe,SHOES,0,.015,.107,.145,.100,.251);egg(l.shoe,SOLE,0,-.063,.11,.158,.040,.255);egg(l.shoe,0xe7e7e7,0,.042,.207,.129,.071,.122);
 // Actual blue jogger leg side stripe driven by thigh and calf rather than fixed ground.
 tube(l.thigh,PIPING,[[l.s*.164,.79,.025],[l.s*.175,.47,.023],[l.s*.171,.18,.020]],.008);
 tube(l.calf,PIPING,[[l.s*.150,.79,.020],[l.s*.159,.44,.022],[l.s*.146,.13,.018]],.008);
 for(let j=0;j<4;j++)tube(l.shoe,0xd2d6d9,[[-.055,.101,.07+j*.034],[0,.110,.075+j*.034],[.055,.101,.07+j*.034]],.005);
 }
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{cloth.forEach(q=>q.sleeve.g.dispose());oldDispose?.()};
 root.userData.caiyisuSync=()=>{for(const o of cloth){if(o.a){const a=o.a,shoulder=V(a.s*.30,.76,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.34);o.sleeve.update([shoulder,blend,a.fore.position,a.hand.position])}else{const l=o.l,hip=V(l.s*.176,.03,0).applyQuaternion(body.quaternion).add(body.position);o.sleeve.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='nulijie';root.userData.caiyisuSync();
}
