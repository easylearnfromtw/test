import * as T from 'three';
// 努力姐 / Nuli Jie: photo-reference-derived micro-Q sport character for OR SPORT shared rig.
// Repainted blue-gray-white track suit, round spectacles, inherited classic dancer ponytail.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xdfb49e, SKINL=0xf3c6ad, SHADOW=0xb98775, HAIR=0x242125, HAIRL=0x41383e;
const BLUE=0x244c91, DEEP=0x16366f, LIGHT=0xd9dce2, PIPING=0xf7f8fa, CUFF=0x1c3c7a, GLASSES=0x1e1e23, PANTS=0x213f7e, SHOES=0xf0f0eb, SOLE=0xcbd0d4;
const SEAM=0x9ba8bf, PANEL_SHADE=0xb9c0cf, ZIPPER=0xc9cdd5;
const sphere=new T.SphereGeometry(1,36,28), geometries=new Map(), materials=new Map();
function mat(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide}));return materials.get(c)}
function geo(k,make){if(!geometries.has(k))geometries.set(k,make());return geometries.get(k)}
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function egg(p,c,x,y,z,rx,ry,rz){const m=mesh(p,sphere,c,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(p,c,pts,r=.004){return mesh(p,geo('tube'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),Math.max(14,pts.length*6),r,7,false)),c)}
function lathe(p,c,rings,zScale=1){const m=mesh(p,geo('lathe'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=zScale;return m}
function panel(p,c,pts,z){const g=geo('panel'+JSON.stringify(pts),()=>{const sh=new T.Shape();sh.moveTo(...pts[0]);for(const q of pts.slice(1))sh.lineTo(...q);sh.closePath();return new T.ShapeGeometry(sh)});const m=mesh(p,g,c);m.position.z=z;return m}
function box(p,c,x,y,z,w,h,d){return mesh(p,geo('box'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z)}
function facePoint(x,y,z){
 const jaw=Math.max(0,-y-.13),cheek=Math.exp(-Math.pow((Math.abs(x)-.59)/.27,2)-Math.pow((y+.28)/.32,2));
 const a=x*.242*(1+.11*jaw-.020*Math.max(0,y-.35)),b=y*(y>0?.267:.282)-.020;
 let d=z*.203-.022;
 if(z>0){const G=(cx,cy,sx,sy)=>Math.exp(-Math.pow((x-cx)/sx,2)-Math.pow((y-cy)/sy,2));
 d+=z*(.014*cheek+.011*G(0,-.74,.50,.27)+.014*G(0,.43,.59,.40)-.012*G(-.37,.08,.22,.17)-.012*G(.37,.08,.22,.17));}
 return V(a,b,d);
}
function face(head){const fg=geo('nulijie-face-v4',()=>{const g=new T.SphereGeometry(1,84,56),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=facePoint(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g});mesh(head,fg,SKIN);
 for(const s of [-1,1]){egg(head,SKIN,s*.245,-.040,-.004,.043,.078,.037);egg(head,SHADOW,s*.262,-.044,.021,.018,.043,.012);
 egg(head,0xf3e5db,s*.099,.011,.190,.046,.015,.010);egg(head,0x54382e,s*.100,.012,.202,.015,.012,.005);egg(head,0x201c1c,s*.100,.013,.208,.009,.009,.003);egg(head,0xfff9ef,s*.092,.019,.212,.003,.003,.002);
 tube(head,0x83584d,[[s*.048,.029,.197],[s*.091,.044,.213],[s*.145,.033,.193]],.004);
 tube(head,SHADOW,[[s*.047,-.009,.193],[s*.100,-.022,.207],[s*.149,-.012,.181]],.0025);
 tube(head,SKINL,[[s*.043,-.006,.194],[s*.090,-.019,.212],[s*.142,-.011,.186]],.004);
 tube(head,SHADOW,[[s*.054,.053,.192],[s*.102,.060,.210],[s*.149,.046,.185]],.0025);
 tube(head,0x574344,[[s*.041,.072,.188],[s*.099,.090,.210],[s*.148,.073,.188]],.007);
 tube(head,0xc69b8a,[[s*.112,-.039,.195],[s*.150,-.061,.178],[s*.184,-.073,.150]],.003);
 tube(head,0xc69b8a,[[s*.122,-.091,.175],[s*.149,-.115,.158],[s*.166,-.132,.130]],.003);
 }
 egg(head,SKIN,0,-.029,.201,.037,.060,.027);egg(head,SKIN,0,-.074,.224,.048,.026,.031);
 for(const s of [-1,1])egg(head,SKIN,s*.032,-.086,.212,.026,.020,.025);
 // Expressive open smile as shown on the reference, with visible teeth and cheeks.
 egg(head,0x844a4b,0,-.156,.185,.071,.025,.011);egg(head,0xf4e2ce,0,-.143,.197,.055,.009,.006);
 tube(head,0xb57570,[[-.081,-.129,.192],[-.040,-.125,.209],[0,-.132,.219],[.040,-.125,.209],[.081,-.129,.192]],.006);
 tube(head,0xb9837a,[[-.070,-.169,.185],[0,-.177,.199],[.070,-.169,.185]],.005);
 // Reference skin texture: scattered fine pores and beauty marks, unobtrusive at mobile size.
 for(let side of [-1,1])for(let i=0;i<10;i++){const x=side*(.172+(i%4)*.012),y=-.018-Math.floor(i/4)*.036,z=.144-(i%3)*.004;egg(head,i%3===0?0xa8756b:0xbb8b7a,x,y,z,.0016,.0024,.0013)}
 // Subtle round dark glasses, individual nose pads, ear temples.
 for(const s of [-1,1]){const x=s*.105,y=.021,z=.228;const rim=[];for(let j=0;j<=56;j++){const a=j/56*Math.PI*2;rim.push([x+.079*Math.cos(a),y+.070*Math.sin(a),z-.010*Math.abs(Math.cos(a))]);}
 tube(head,GLASSES,rim,.005);
 const lens=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshPhysicalMaterial({color:0xe3ecf3,transparent:true,opacity:.10,roughness:.13,metalness:0,depthWrite:false,side:T.DoubleSide}));
 lens.scale.set(.075,.066,1);lens.position.set(x,y,z-.006);head.add(lens);
 tube(head,GLASSES,[[s*.188,.061,.230],[s*.246,.055,.132],[s*.263,.019,-.021]],.006);
 egg(head,0x5a554c,s*.017,.040,.238,.007,.008,.005);
 }tube(head,GLASSES,[[-.023,.057,.235],[0,.066,.243],[.023,.057,.235]],.006);
}
function strand(p,color,points,thickness=.009){
 const key='nuli-v4-ribbon-'+JSON.stringify([points,thickness]);
 const g=geo(key,()=>{
  const steps=24,across=4,pos=[],uv=[],indices=[],curve=new T.CatmullRomCurve3(points.map(v=>V(...v)));
  for(let j=0;j<=steps;j++){
   const u=j/steps,center=curve.getPoint(u),tangent=curve.getTangent(Math.max(.001,Math.min(.999,u)));
   let tangentSide=new T.Vector3().crossVectors(tangent,V(0,0,1));
   if(tangentSide.lengthSq()<.001)tangentSide.set(1,0,0);
   tangentSide.normalize();const normal=new T.Vector3().crossVectors(tangentSide,tangent).normalize();
   const width=thickness*(1-.86*Math.pow(u,2));
   for(let k=0;k<=across;k++){
    const t=k/across*2-1,point=center.clone().addScaledVector(tangentSide,width*t)
       .addScaledVector(normal,.22*width*(1-t*t));
    pos.push(point.x,point.y,point.z);uv.push(k/across,u);
    if(j&&k){const q=j*(across+1)+k;indices.push(q,q-1,q-across-1,q-1,q-across-2,q-across-1)}
   }
  }
  const gr=new T.BufferGeometry();gr.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  gr.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gr.setIndex(indices);gr.computeVertexNormals();return gr;
 });
 return mesh(p,g,color);
}
function hair(head){
 // V5 likeness reconstruction: smooth combed-back crown and realistic tied ponytail.
 // Hairlines sit flush against the temples; locks follow the head backward, never spike upward.
 const cap=egg(head,HAIR,0,.158,-.075,.220,.177,.177);
 cap.rotation.z=-.018;
 egg(head,HAIR,0,.222,-.122,.206,.103,.143);
 for(const side of [-1,1]){
  for(let n=0;n<34;n++){
   const u=n/33,x=side*(.018+u*.194),y=.143+.022*Math.cos(u*2.0);
   strand(head,n%9===0?HAIRL:HAIR,[
    [x*.60,.298-.027*u,-.047],
    [x*.88,.255-.014*u,.045],
    [x,y,.125-.020*u],
    [side*(.206+.006*Math.sin(n)),.087-.051*u,.018-.065*u],
    [side*(.150+.015*Math.sin(n*.48)),.036-.053*u,-.203]
   ],.008+(n%5)*.0012);
  }
  // Fine tapering side locks around ears / jaw leading into the hair tie.
  for(let n=0;n<26;n++){
   const u=n/25;
   strand(head,n%8===0?HAIRL:HAIR,[
    [side*(.174+.027*u),.195-.041*u,.066],
    [side*(.221+.014*u),.081-.033*u,.015],
    [side*(.205+.012*Math.sin(n*.4)),-.078-.053*u,-.085],
    [side*(.112+.023*Math.sin(n*.54)),-.069-.039*u,-.222]
   ],.006+(n%4)*.001);
  }
 }
 // Root volume joins head and neck, followed by blue elastic and downward clumped ponytail.
 const root=egg(head,HAIR,0,.038,-.220,.096,.079,.081);
 root.rotation.x=-.13;
 egg(head,BLUE,0,.036,-.282,.055,.027,.045);
 const volume=egg(head,HAIR,0,-.197,-.303,.079,.229,.066);
 volume.rotation.x=-.11;
 for(let n=0;n<86;n++){
  const theta=n/86*Math.PI*2,ring=.038+.034*(n%7)/7;
  const x=Math.cos(theta)*ring,z=-.298+Math.sin(theta)*.045;
  strand(head,n%10===0?HAIRL:HAIR,[
   [x*.67,.047,-.262+Math.sin(theta)*.011],
   [x,-.068,-.303+Math.sin(theta)*.028],
   [x+.010*Math.sin(n*.53),-.235,-.326+Math.sin(theta)*.034],
   [x+.023*Math.sin(n*.34),-.408,-.304+Math.sin(theta)*.026],
   [x+.035*Math.sin(n*.67),-.508-(n%8)*.010,-.301+Math.sin(theta)*.022]
  ],.0058+(n%5)*.0009);
 }
}
function jacket(torso){
 // V8 repaint: precise garment-space color blocking, no floating planes for colored
 // fabric. Front and back yoke are painted directly into one curved jacket surface.
 const rings=[[-.225,.340],[-.186,.370],[-.08,.395],[.10,.421],[.29,.426],[.47,.414],[.63,.393],[.74,.355],[.82,.283],[.91,.157]];
 const g=geo('nuli-track-jacket-repaint-v8',()=>{
  const vertices=[],colors=[],ix=[],steps=128;
  const navy=new T.Color(BLUE),light=new T.Color(LIGHT),sideTint=new T.Color(DEEP),
        trim=new T.Color(PIPING),shade=new T.Color(PANEL_SHADE);
  for(let k=0;k<rings.length;k++){
   const [y,r]=rings[k];
   for(let j=0;j<=steps;j++){
    const angle=j/steps*Math.PI*2,sn=Math.sin(angle),cs=Math.cos(angle);
    const w=1+.009*Math.sin(y*17+angle*2),x=sn*r*w,z=cs*r*.94*w;
    vertices.push(x,y,z);
    // Broad light-gray chest from collar to hem, narrowing naturally at the waist.
    const front=cs>.24&&Math.abs(sn)<(.76-.06*Math.max(0,y));
    const shoulderBack=cs<-.20&&y>.60;
    const deepSide=Math.abs(sn)>.90&&y>.56;
    let col=(front||shoulderBack)?light:deepSide?sideTint:navy;
    // Narrow sewn-in white piping exactly at the blue/gray fabric boundary.
    const boundary=.76-.06*Math.max(0,y);
    if(cs>.24&&Math.abs(Math.abs(sn)-boundary)<.018)col=trim;
    // Satin-like, extremely subtle shading under the arms (not a different panel).
    else if(front&&y<.02&&Math.abs(sn)>.60)col=shade;
    colors.push(col.r,col.g,col.b);
    if(k&&j){const n=k*(steps+1)+j;ix.push(n,n-1,n-steps-1,n-1,n-steps-2,n-steps-1)}
   }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.setIndex(ix);geom.computeVertexNormals();return geom;
 });
 const coat=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0,side:T.DoubleSide}));
 coat.name='Nuli Jie V8 repainted blue gray jacket';coat.castShadow=true;coat.receiveShadow=true;torso.add(coat);
 lathe(torso,CUFF,[[-.243,.327],[-.215,.360],[-.184,.370]],.95);
 // Dark navy standing collar, folded edge and center zipper.
 lathe(torso,DEEP,[[.768,.234],[.811,.212],[.862,.184],[.923,.133]],.87);
 tube(torso,SEAM,[[-.15,.843,.214],[-.082,.822,.266],[0,.778,.306],[.082,.822,.266],[.15,.843,.214]],.003);
 for(const side of [-1,1]){
  panel(torso,DEEP,[[side*.035,.901],[side*.143,.866],[side*.105,.746],[side*.031,.786]],.307);
  tube(torso,PIPING,[[side*.008,.771,.369],[side*.008,.50,.426],[side*.008,.21,.421],[side*.008,-.19,.354]],.0025);
 }
 tube(torso,ZIPPER,[[0,.758,.373],[0,.51,.430],[0,.25,.426],[0,-.170,.359]],.0035);
 const pull=box(torso,ZIPPER,.010,.57,.409,.014,.043,.012);pull.rotation.z=-.14;
 // Very shallow textile folds: avoid strong dark scribbles over the new flat colors.
 for(const side of [-1,1])for(let k=0;k<3;k++){
  const y=.12-k*.102,z=.392-k*.007;
  tube(torso,PANEL_SHADE,[[side*.14,y,z],[side*.22,y-.008,z-.015],[side*.295,y+.009,z-.044]],.0012);
 }
}
function softTube(root,name,color,radii,pattern=null){
 const sides=48,segs=48,p=new Float32Array((segs+1)*(sides+1)*3),ix=[],g=new T.BufferGeometry();
 const vertexColors=new Float32Array(p.length),base=new T.Color(color),light=new T.Color(LIGHT),stripe=new T.Color(PIPING),deep=new T.Color(DEEP),seam=new T.Color(SEAM);
 for(let j=0;j<=segs;j++)for(let i=0;i<=sides;i++){
  const u=j/segs,a=i/sides*Math.PI*2,col=base.clone();
  if(pattern==='jogger'){
   // Two thin white outer-leg seams, painted into the deforming trousers.
   const outer=Math.abs(Math.sin(a))>.955&&Math.cos(a)>.12;
   const inseam=Math.abs(Math.sin(a))>.90&&Math.cos(a)<-.35;
   if(outer)col.copy(stripe);
   else if(inseam)col.copy(deep);
  }
  if(pattern==='track-sleeve'){
   // Reference blue long sleeve: gray upper shoulder area and white angled mid-biceps chevron.
   // The colors follow the dynamic sleeve geometry as the arms move.
   const front=Math.cos(a)>.1;
   if(u<.26&&front)col.copy(light);
   if(u<.07&&front)col.copy(seam);
   // White diagonal band across the upper sleeve; clean edges on both sides.
   const diagonal=.35+.087*Math.sin(a);
   if(Math.abs(u-diagonal)<.049)col.copy(stripe);
   else if(Math.abs(u-diagonal)<.066)col.copy(deep);
   // Narrow white cuff edging at the wrist without recoloring the whole arm.
   if(u>.966)col.copy(stripe);
  }
  const index=(j*(sides+1)+i)*3;vertexColors[index]=col.r;vertexColors[index+1]=col.g;vertexColors[index+2]=col.b;
  if(j&&i){const k=j*(sides+1)+i;ix.push(k,k-1,k-sides-1,k-1,k-sides-2,k-sides-1)}
 }
 g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('color',new T.BufferAttribute(vertexColors,3));g.setIndex(ix);
 const material=pattern?new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}):mat(color);
 const m=new T.Mesh(g,material);root.add(m);m.name=name;m.castShadow=true;m.frustumCulled=false;
 return{g,material:pattern?material:null,update(points){const path=new T.CatmullRomCurve3(points,false,'centripetal'),attr=g.attributes.position;
  for(let j=0;j<=segs;j++){const u=j/segs,center=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u)));
   let n=V(0,0,1).addScaledVector(axis,-axis.z);if(n.lengthSq()<.01)n=V(1,0,0).addScaledVector(axis,-axis.x);n.normalize();
   const tangent=new T.Vector3().crossVectors(axis,n).normalize(),h=Math.min(radii.length-2,Math.floor(u*(radii.length-1))),mix=u*(radii.length-1)-h,r=T.MathUtils.lerp(radii[h],radii[h+1],mix);
   for(let i=0;i<=sides;i++){const a=i/sides*Math.PI*2,w=1+.013*Math.sin(a*6+u*24),q=center.clone().addScaledVector(n,r*.90*w*Math.cos(a)).addScaledVector(tangent,r*w*Math.sin(a));attr.setXYZ(j*(sides+1)+i,q.x,q.y,q.z)}
  }attr.needsUpdate=true;g.computeVertexNormals()}
 }
}
export function applyNulijie(rig){
 const {root,body,torso,head,arms,legs,pony}=rig;
 // Reuse the exact classic dancer ('default') hairstyle already constructed in makeRig:
 // keep head's original dark hair cap, side locks, sweeping fringe, and pony object.
 // Only remove classic facial/ear meshes, then install Nuli Jie's own detailed face.
 const classicHair=head.children.filter(o=>o.userData.orSportClassicHair);
 // Do not rebuild, clone or replace the source geometry: these are the original
 // exact hair meshes used by the default "經典舞者" rig.
 if(classicHair.length<4)console.warn('Nuli Jie: missing classic dancer hair mesh tags');
 // The classic ponytail must stay as the original pivot and geometry, so the
 // shared dance rig can animate it. It is a child of head, not just a loose mesh.
 for(const child of [...head.children]){
  if(child===pony||child.userData.orSportClassicHair)continue;
  head.remove(child);
 }
 for(const p of [torso,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();
 if(pony){
  pony.visible=true;
  pony.userData.orSportClassicPonytail=true;
  pony.position.set(0,.19,-.184); // exact default-dancer hair-tie pivot
  pony.rotation.set(0,0,0);
 }
 head.position.y=1.186;head.scale.set(1.08,1.06,1.05);
 face(head);jacket(torso);
 lathe(torso,SKIN,[[.744,.199],[.82,.164],[.90,.145],[1.00,.136],[1.092,.142]],.92);
 const cloth=[];
 for(const a of arms){const sleeve=softTube(root,'Nuli Jie blue-white track sleeve '+a.s,BLUE,[.145,.183,.169,.139,.100],'track-sleeve');cloth.push({a,sleeve});
 egg(a.hand,SKIN,0,.041,0,.068,.084,.046);for(let j=0;j<4;j++){let x=(j-1.5)*.029,h=[.071,.087,.079,.068][j];egg(a.hand,SKIN,x,.101+h*.22,.006,.016,h*.55,.023)}egg(a.hand,SKIN,-a.s*.061,.070,.018,.021,.046,.029).rotation.z=a.s*.4;
 lathe(a.fore,CUFF,[[.88,.111],[.94,.106]],1);
 // Gray shoulder yoke and white diagonal stripes now painted directly into the deformable sleeve.
 }
 for(const l of legs){const pants=softTube(root,'Nuli Jie navy joggers '+l.s,PANTS,[.185,.211,.190,.163,.119],'jogger');cloth.push({l,sleeve:pants});
 egg(l.shoe,SHOES,0,.015,.107,.145,.100,.251);egg(l.shoe,SOLE,0,-.063,.11,.158,.040,.255);egg(l.shoe,0xe7e7e7,0,.042,.207,.129,.071,.122);
 // Contrasting seam is part of the deforming jogger mesh; no floating limb stripes.
 for(let j=0;j<4;j++)tube(l.shoe,0xd2d6d9,[[-.055,.101,.07+j*.034],[0,.110,.075+j*.034],[.055,.101,.07+j*.034]],.005);
 }
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{cloth.forEach(q=>{q.sleeve.g.dispose();q.sleeve.material?.dispose?.()});oldDispose?.()};
 root.userData.caiyisuSync=()=>{for(const o of cloth){if(o.a){const a=o.a,shoulder=V(a.s*.288,.78,0).applyQuaternion(body.quaternion).add(body.position),blend=a.sleeve.position.clone().lerp(shoulder,.34);o.sleeve.update([shoulder,blend,a.fore.position,a.hand.position])}else{const l=o.l,hip=V(l.s*.176,.03,0).applyQuaternion(body.quaternion).add(body.position);o.sleeve.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='nulijie';root.userData.caiyisuSync();
}
