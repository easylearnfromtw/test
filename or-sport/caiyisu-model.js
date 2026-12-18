import * as T from 'three'
const V=(...args)=>new T.Vector3(...args),up=V(0,1,0)
const vec=(x,y,z=0)=>V(x,y,z)
const ink=0x171620,trim=0xfaf6ef,skin=0x7b7172,red=0xff3d24,hair=0x100e18
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const sphere=new T.SphereGeometry(1,32,24)
const sharedMaterials=new Map(),sharedGeometry=new Map()
function cachedGeometry(key,create){if(!sharedGeometry.has(key))sharedGeometry.set(key,create());return sharedGeometry.get(key)}
function mesh(p,g,c,x=0,y=0,z=0){
 if(!sharedMaterials.has(c))sharedMaterials.set(c,new T.MeshStandardMaterial({color:c,roughness:.74,side:T.DoubleSide}))
 const m=new T.Mesh(g,sharedMaterials.get(c))
 p.add(m);m.position.set(x,y,z);return m
}
function egg(p,c,x,y,z,w,h,d){
 let m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m
}
function form(p,c,points,depth=1){
 const m=mesh(p,cachedGeometry('lathe'+JSON.stringify(points),()=>new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),32)),c)
 m.scale.z=depth;return m
}
function strand(p,c,points,r){
 return mesh(p,cachedGeometry('tube'+JSON.stringify([points,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),12,r,6,false)),c)
}


function softFabricMaterial(color=0xf5f5f5){
 return new T.MeshStandardMaterial({color,roughness:.985,metalness:0,side:T.DoubleSide,transparent:false});
}
function shell(p,c,rings,opening,depth=1,thickness=.019){
 // Open-front coat mesh with genuinely separate outside/inside layers.
 const key=JSON.stringify([rings,opening,depth,thickness]);
 const geo=cachedGeometry('softcloth-v5'+key,()=>{
  const pos=[],uv=[],idx=[],N=56,L=rings.length,stride=N+1,off=L*stride;
  for(let layer=0;layer<2;layer++)for(let j=0;j<L;j++){
   const [y,rx,rz]=rings[j],gap=opening[j];
   for(let i=0;i<=N;i++){
    const a=gap+(Math.PI*2-2*gap)*i/N;
    const taper=Math.sin(Math.PI*(i/N)),seam=.007*Math.sin(5*a+j*.7)*taper;
    const fold=.009*Math.sin(3*a+1.9*j)+.008*Math.sin(7*a-.35*j);
    const r=1+fold;
    const radiusX=(rx-layer*thickness)*r+seam;
    const radiusZ=(rz-layer*thickness)*r;
    pos.push(Math.sin(a)*radiusX,y,Math.cos(a)*radiusZ*depth);
    uv.push(i/N,j/(L-1));
   }
  }
  for(let layer=0;layer<2;layer++)for(let j=0;j<L-1;j++)for(let i=0;i<N;i++){
   const k=layer*off+j*stride+i,l=k+stride;
   if(layer===0)idx.push(k,l,k+1,k+1,l,l+1);else idx.push(k,k+1,l,k+1,l+1,l);
  }
  for(let j=0;j<L-1;j++)for(const i of [0,N]){
   const k=j*stride+i,l=k+stride;
   idx.push(k,k+off,l,l,k+off,l+off);
  }
  for(const j of [0,L-1])for(let i=0;i<N;i++){
   const k=j*stride+i;idx.push(k,k+1,k+off,k+1,k+1+off,k+off);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return g;
 });
 const m=new T.Mesh(geo,softFabricMaterial(c));m.castShadow=true;m.receiveShadow=true;p.add(m);return m;
}

/* Reference-driven facial proportions: asymmetric cheeks, orbital hollows, jowls and jaw.
 * Separate eye / mouth / spectacles remain expressive meshes, not texture decals. */
function sculptFace(p,color){
 const g=cachedGeometry('caiyisu-face-v7-slim-malar',()=>{
  const geo=new T.SphereGeometry(1,96,72);
  const a=geo.attributes.position;
  const gauss=(x,y,cx,cy,sx,sy)=>Math.exp(-((x-cx)**2/(sx*sx)+(y-cy)**2/(sy*sy))*1.5);
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getY(i),w=a.getZ(i);
   // Age-appropriate square lower cheeks and softer jaw taper; slightly asymmetric.
   const lower=Math.max(0,-v-.22);
   const width=1-.12*lower+.014*gauss(u,v,-.84,-.40,.43,.33);
   const x=u*.183*width*(1+.010*Math.sin(7*v+2*u));
   const y=v*.248-.005;
   let z=w*.176;
   if(w>0){
    z+=w*(.006*gauss(x,y,-.115,-.075,.067,.078)
         +.006*gauss(x,y,.111,-.079,.063,.073)
         +.009*gauss(x,y,-.125,-.148,.055,.061)
         +.009*gauss(x,y,.119,-.151,.065,.056)
         +.014*gauss(x,y,0,-.181,.094,.055)
         +.018*gauss(x,y,0,.087,.126,.068)
         +.012*gauss(x,y,0,-.038,.032,.078)
         -.012*gauss(x,y,-.078,.018,.045,.034)
         -.012*gauss(x,y,.078,.017,.045,.031)
         -.009*gauss(x,y,-.085,-.05,.060,.028)
         -.010*gauss(x,y,.087,-.048,.06,.028)
         -.010*gauss(x,y,-.039,-.15,.034,.09)
         -.010*gauss(x,y,.042,-.148,.034,.091)
         +.008*gauss(x,y,-.11,.105,.050,.033));
   }
   a.setXYZ(i,x,y,z);
  }
  a.needsUpdate=true;geo.computeVertexNormals();return geo;
 });
 const m=mesh(p,g,color);m.name='Anatomical head / high resolution sculpted surface';return m;
}
function facialPores(){
 const n=256,a=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const h=Math.sin(x*127.1+y*311.7)*43758.5453;
  const k=h-Math.floor(h);
  const fleck=(k>.986?-11:k<.014?7:0);
  const tone=Math.max(230,Math.min(255,249+fleck+2*Math.sin(x*.12+y*.08)));
  const i=(y*n+x)*4;a[i]=tone;a[i+1]=tone-2;a[i+2]=tone-3;a[i+3]=255;
 }
 const map=new T.DataTexture(a,n,n,T.RGBAFormat);
 map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
 map.magFilter=T.LinearFilter;map.needsUpdate=true;return map;
}
function beautifyFace(head,face,shadow,black){
 const sculpt=head.children.find(m=>m.name==='Anatomical head / high resolution sculpted surface');
 if(sculpt){const m=sculpt.material.clone();m.map=facialPores();m.roughness=.91;m.metalness=0;sculpt.material=m;}
 for(const side of [-1,1]){
  // Heavy upper lids, low-set orbital creases and lower-eye bags from the photo.
  strand(head,0x9e7568,[[side*.034,.038,.189],[side*.067,.046,.201],[side*.105,.045,.186],[side*.134,.026,.168]],.0036);
  strand(head,0xb18a7c,[[side*.038,-.032,.187],[side*.080,-.040,.196],[side*.123,-.027,.180]],.005);
  strand(head,shadow,[[side*.030,-.060,.194],[side*.065,-.079,.205],[side*.112,-.091,.179],[side*.139,-.118,.142]],.003);
  strand(head,0xb48777,[[side*.036,-.120,.186],[side*.083,-.143,.180],[side*.132,-.143,.138]],.0027);
  // Natural eye-corner folds and bridge of the glasses.
  strand(head,0xb58d7b,[[side*.128,.022,.173],[side*.149,.010,.150],[side*.155,-.010,.138]],.0026);
 }
 // Separate lip geometry adds a readable restrained expression.
 egg(head,0xc18a7f,0,-.118,.181,.054,.010,.016);
 egg(head,0xb77a71,0,-.149,.174,.049,.013,.014);
 strand(head,0x87564e,[[-.053,-.138,.183],[-.018,-.142,.195],[.017,-.142,.196],[.054,-.136,.179]],.0025);
}
/* Continuous joint-deforming garments, instead of spheres fitted over separated limbs.
 * Each sleeve/trouser leg is ONE watertight tubular surface with rings reprojected
 * along a curved 4-point skeleton on every pose. The first rings sit INSIDE
 * the torso, avoiding shoulder and hip floating gaps without a rigid shoulder cap.
 */
function detailedFacialFeatures(head){
 const f=0xe0b49f,shadow=0xb78472;
 const glasses=0x222328,eyelid=0x9b705f;
 // Rounded temples with shaded infraorbital pads and layered eyelids.
 for(const side of [-1,1]){
  const s=side;
  // No separate cheek pad mesh: the under-eye transition is sculpted into the head surface.
  strand(head,eyelid,[[s*.042,.025,.195],[s*.077,.038,.205],[s*.114,.032,.188],[s*.129,.011,.174]],.0045);
  strand(head,shadow,[[s*.038,-.017,.197],[s*.076,-.027,.204],[s*.111,-.017,.190]],.0022);
  strand(head,0xc39380,[[s*.044,-.046,.193],[s*.072,-.066,.201],[s*.12,-.067,.179]],.0034);
  strand(head,0xa87b6b,[[s*.065,-.084,.185],[s*.104,-.108,.165],[s*.124,-.144,.137]],.003);
  // Eyebrows are short gently curved strands, not painted rectangles.
  for(let j=0;j<5;j++){
   const dy=(j-2)*.002;
   strand(head,j%2?0x393432:0x282527,[[s*.040,.076+dy,.173],[s*.079,.087+dy,.187],[s*.118,.080+dy,.169]],.0018);
  }
  // The glasses bridge is a continuous curved tube with a thin frame.
  strand(head,glasses,[[s*.021,.041,.220],[s*.037,.050,.220],[s*.053,.052,.214]],.0053);
  // Tiny aging folds near the outer eye corners.
  for(let j=0;j<3;j++)strand(head,0xb98d7e,[[s*.130,.006-j*.011,.166],[s*.146,-.003-j*.012,.142],[s*.154,-.010-j*.013,.119]],.0017);
 }
 // Nasal bridge, rounded tip and philtrum.
 egg(head,f,0,-.011,.181,.032,.067,.038);
 egg(head,f,0,-.069,.215,.041,.024,.026);
 for(const s of [-1,1]){
  egg(head,f,s*.031,-.066,.192,.025,.020,.024);
  egg(head,0x8c6056,s*.026,-.079,.218,.011,.0045,.006);
  strand(head,shadow,[[s*.025,-.087,.201],[s*.045,-.10,.191],[s*.059,-.124,.177]],.0028);
 }
 strand(head,0xab7f70,[[-.009,-.102,.206],[0,-.108,.212],[.010,-.102,.206]],.002);
 // Subtle lower-lip contour and chin dimple.
 strand(head,0x9d6b61,[[-.047,-.145,.191],[0,-.151,.207],[.047,-.145,.189]],.002);
 egg(head,0xd3a08c,0,-.184,.156,.029,.009,.010);
}

function continuousCloth(root,name,sections=42,sides=24){
 const positions=new Float32Array((sections+1)*(sides+1)*3),colors=new Float32Array(positions.length);
 const idx=[];for(let j=0;j<sections;j++)for(let i=0;i<sides;i++){
  const k=j*(sides+1)+i,n=k+sides+1;idx.push(k,n,k+1,n,n+1,k+1);
 }
 for(let j=0;j<=sections;j++)for(let i=0;i<=sides;i++){
  const t=j/sections,shade=.04+.11*Math.exp(-Math.pow((t-.65)/.14,2))*Math.pow(Math.sin(i/sides*Math.PI*3),2);
  const k=(j*(sides+1)+i)*3;colors[k]=1-shade*.85;colors[k+1]=1-shade*.90;colors[k+2]=1-shade;
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.setIndex(idx);
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,metalness:0,side:T.DoubleSide});
 const surface=new T.Mesh(geometry,material);surface.name=name;surface.frustumCulled=false;surface.castShadow=true;surface.receiveShadow=true;root.add(surface);
 // Segment interpolation avoids Catmull-Rom overshoot through the torso and knees.
 const axis=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),center=new T.Vector3(),
   normal=new T.Vector3(),binormal=new T.Vector3(),reference=new T.Vector3(0,0,1);
 function update(points,radii,depth=1,phase=0){
  const pos=geometry.attributes.position;
  for(let j=0;j<=sections;j++){
   const t=j/sections,part=Math.min(2,Math.floor(t*3)),f=t*3-part;
   a.copy(points[part]);b.copy(points[part+1]);center.lerpVectors(a,b,f);
   axis.subVectors(b,a).normalize();
   if(axis.lengthSq()<.0001)axis.set(0,-1,0);
   normal.copy(reference).addScaledVector(axis,-reference.dot(axis));
   if(normal.lengthSq()<.0001)normal.set(1,0,0).addScaledVector(axis,-axis.x);
   normal.normalize();binormal.crossVectors(axis,normal).normalize();
   const blend=f*f*(3-2*f);const radius=T.MathUtils.lerp(radii[part],radii[part+1],blend);
   const elbow=Math.exp(-Math.pow((t-.666)/.11,2)),cuff=Math.pow(t,5);
   for(let i=0;i<=sides;i++){
    const theta=i/sides*Math.PI*2;
    // Fine wrinkles around the bend; no large volume popping or hard tube rims.
    const wrinkle=1+.012*elbow*Math.sin(theta*5+phase*1.5)-.012*elbow;
    const taper=1-.012*cuff;
    const r=radius*wrinkle*taper;
    const p=center.clone().addScaledVector(normal,r*Math.cos(theta)*depth).addScaledVector(binormal,r*Math.sin(theta));
    pos.setXYZ(j*(sides+1)+i,p.x,p.y,p.z);
   }
  }
  pos.needsUpdate=true;geometry.computeVertexNormals();
 }
 return {surface,update,dispose(){geometry.dispose();material.dispose()}};
}

/* Reference-matched coiffure: one natural, swept-back hair mass and overlapping
 * anisotropic tapered locks. The reference has a high irregular crown and a
 * left-side rising forelock, not two detached spherical side buns. */
function createCaiyisuHair(head){
 const hairRoot=group(head);hairRoot.name='Caiyisu realistic swept-back layered hair v4';
 const baseMat=new T.MeshStandardMaterial({color:0x16171a,roughness:.86,metalness:0,flatShading:false});
 const rimMat=new T.MeshStandardMaterial({color:0x202025,roughness:.83,metalness:0});
 const highlightMat=new T.MeshStandardMaterial({color:0x303036,roughness:.83,metalness:0});
 const S=64,R=36;
 // Continuous cranial cap. Front hairline sits above the glasses and sweeps
 // diagonally across the forehead, sides taper into genuine sideburns.
 const positions=[],uvs=[],indices=[];
 const rings=[
  {y:-.075,rx:.149,rz:.134,z:-.046},
  {y:-.032,rx:.178,rz:.160,z:-.035},
  {y:.048,rx:.194,rz:.177,z:-.022},
  {y:.138,rx:.203,rz:.180,z:-.019},
  {y:.218,rx:.206,rz:.181,z:-.032},
  {y:.279,rx:.196,rz:.169,z:-.045},
  {y:.334,rx:.157,rz:.138,z:-.054},
  {y:.369,rx:.095,rz:.083,z:-.062},
  {y:.378,rx:.014,rz:.012,z:-.067}
 ];
 for(let j=0;j<rings.length;j++){
  const r=rings[j];
  for(let i=0;i<=S;i++){
   const a=i/S*Math.PI*2;
   const ca=Math.cos(a),sa=Math.sin(a);
   const front=Math.max(0,ca);
   // Slight asymmetry and the high pompadour sweeping to the subject's right.
   const lift=(.012*Math.sin(a*3+.9)+.006*Math.sin(a*7+.4))*(j/8);
   const side=sa*.011*(j/8);
   const x=sa*r.rx+side;
   const y=r.y+lift+.011*Math.max(0,-sa)*Math.pow(j/8,2);
   const z=ca*r.rz+r.z+.009*front*Math.sin(3*a+.5);
   positions.push(x,y,z);
   uvs.push(i/S,j/8);
   if(j>0&&i>0){
    const k=j*(S+1)+i;
    indices.push(k-1,k-(S+1),k,k-1,k-(S+2),k-(S+1));
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 geo.setIndex(indices);geo.computeVertexNormals();
 const cap=new T.Mesh(geo,baseMat);cap.name='Continuous asymmetrical scalp silhouette';hairRoot.add(cap);
 // Infill behind the ear avoids the detached circular protrusions in rear view.
 for(const sign of [-1,1]){
  const side=mesh(hairRoot,new T.SphereGeometry(1,24,16),0x18191c,sign*.160,.088,-.065);
  side.scale.set(.056,.133,.118);side.rotation.z=sign*.16;
  const sideburn=mesh(hairRoot,new T.SphereGeometry(1,16,12),0x151518,sign*.164,.012,.004);
  sideburn.scale.set(.022,.058,.034);sideburn.rotation.z=sign*.1;
 }
 // Locks are tapered ribbons following a four-point cubic path; each lock
 // lies on the hair surface and bends towards the rear instead of forming spikes.
 function lock(points,width=0.040,thickness=.018,material=baseMat){
  const divisions=20,vertices=[],normals=[],ids=[],uv=[];
  const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)),false,'centripetal');
  const frame=new T.Vector3(),v=new T.Vector3(),t=new T.Vector3(),p=new T.Vector3();
  const side=new T.Vector3();
  for(let k=0;k<=divisions;k++){
   const a=k/divisions;
   curve.getPoint(a,p);curve.getTangent(Math.min(.9999,Math.max(.0001,a)),t);
   side.set(t.z,0,-t.x);
   if(side.lengthSq()<.005)side.set(1,0,0);
   side.normalize();
   const w=width*(.13+.87*Math.sin(Math.PI*(.08+.88*a)))*(1-.48*a);
   for(const e of [-1,1]){
    v.copy(p).addScaledVector(side,w*e);
    v.z+=thickness*(1-Math.abs(e))*.7;
    vertices.push(v.x,v.y,v.z);uv.push(e===-1?0:1,a);
   }
   if(k<divisions){const i=k*2;ids.push(i,i+1,i+2,i+1,i+3,i+2)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals();
  const m=new T.Mesh(g,material);m.material.side=T.DoubleSide;m.name='Swept tapered hair lock';hairRoot.add(m);
 }
 // Distinctive broad front wave raised off the forehead and combed back.
 const crownLocks=20;
 for(let j=0;j<crownLocks;j++){
  const f=j/(crownLocks-1),x=(f-.5)*.336;
  const wave=Math.sin(f*4.3+1.2);
  const z=.137-.038*Math.pow(Math.abs((f-.5)*2),1.5);
  const lift=.030+.020*Math.sin(Math.PI*f)+.016*wave;
  lock([
   [x,.178,z],
   [x+.018+.018*(1-f),.249+lift,z+.015],
   [x+.038,.315+lift*.8,.067],
   [x+.025,.356+lift*.25,-.035],
   [x+.013,.320,-.140]
  ],.021+(j%3)*.004,.012,j%5===0?highlightMat:j%3===0?rimMat:baseMat);
 }
 // Comb grooves on the back flow from the crown down to the nape.
 for(let j=0;j<22;j++){
  const a=.20+Math.PI*j/21;
  const x=Math.cos(a)*.163;
  const z=-.07-Math.sin(a)*.130;
  lock([
   [x*.32,.365,-.084],
   [x*.78,.322,z*.6-.05],
   [x,.239,z],
   [x*.92,.143,z-.008],
   [x*.72,.035,z*.66-.062]
  ],.012+j%4*.002,.009,j%5===0?rimMat:baseMat);
 }
 // Strands along the temples turn back above the ears instead of making twin buns.
 for(const sign of [-1,1])for(let i=0;i<8;i++){
  const u=i/7;
  lock([
   [sign*(.134+.016*u),.250-.02*u,.107-.027*u],
   [sign*(.187+.006*u),.232-.016*u,.087-.040*u],
   [sign*(.209-.005*u),.155-.03*u,.035-.050*u],
   [sign*(.187-.006*u),.064-.012*u,-.040-.058*u]
  ],.014+(i%3)*.003,.01,i%4===0?rimMat:baseMat);
 }
 return hairRoot;
}
/* Dynamic leg/coat collision response in the coat's own local coordinate system.
   Clone the shared template mesh first: moving a shared geometry would deform every actor. */
function skirtCollisionDeformer(skirt,garment,legs){
 garment.geometry=garment.geometry.clone();
 garment.frustumCulled=false;
 const geometry=garment.geometry,position=geometry.attributes.position,rest=position.array.slice();
 const worldToSkirt=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3(),
   closest=new T.Vector3(),diff=new T.Vector3(),radial=new T.Vector3();
 const capsules=legs.flatMap(leg=>[{part:leg.thigh,radius:.192},{part:leg.calf,radius:.156}]);
 function update(motion=0,time=0){
  skirt.updateWorldMatrix(true,false);
  worldToSkirt.copy(skirt.matrixWorld).invert();
  const segments=capsules.map(({part,radius})=>{
   part.updateWorldMatrix(true,false);
   const start=new T.Vector3().setFromMatrixPosition(part.matrixWorld).applyMatrix4(worldToSkirt);
   const finish=new T.Vector3(0,part.scale.y,0).applyMatrix4(part.matrixWorld).applyMatrix4(worldToSkirt);
   return {start,finish,radius,lengthSq:start.distanceToSquared(finish)};
  });
  const breeze=Math.min(.018,motion*.012);
  for(let i=0;i<position.count;i++){
   const k=i*3,x=rest[k],y=rest[k+1],z=rest[k+2];
   p.set(x,y,z);
   let pushX=0,pushZ=0,maxPen=0;
   for(const seg of segments){
    const ab=seg.finish.clone().sub(seg.start);
    const t=seg.lengthSq>1e-9?T.MathUtils.clamp(p.clone().sub(seg.start).dot(ab)/seg.lengthSq,0,1):0;
    closest.copy(seg.start).addScaledVector(ab,t);
    diff.copy(p).sub(closest);
    const dist=diff.length();
    // Clearance prevents the lower hem from entering either moving leg capsule.
    const penetration=seg.radius+.045-dist;
    if(penetration>0){
     radial.set(x-closest.x,0,z-closest.z);
     if(radial.lengthSq()<.0004)radial.set(x||.01,0,z||.01);
     radial.normalize();
     if(penetration>maxPen){maxPen=penetration;pushX=radial.x;pushZ=radial.z;}
    }
   }
   const amount=Math.min(.25,Math.max(0,maxPen));
   const hem=Math.max(0,Math.min(1,(-y-.12)/.49));
   const flutter=breeze*hem*hem*Math.sin(Math.atan2(x,z)*4+time*5);
   const normalLength=Math.hypot(x,z)||1;
   position.setXYZ(i,x+pushX*amount+flutter*x/normalLength,y,z+pushZ*amount+flutter*z/normalLength);
  }
  position.needsUpdate=true;
  geometry.computeVertexNormals();
 }
 return {update,dispose(){geometry.dispose()}};
}

function attachJoints(root,body,torso,arms,legs,coatSkirt,coat,coatColor,pantsColor,skirtCollision){
 const armSurfaces=arms.map(arm=>({arm,cloth:continuousCloth(root,'Soft sleeve '+arm.s)}));
 const pantSurfaces=legs.map(leg=>({leg,cloth:continuousCloth(root,'Soft trouser '+leg.s)}));
 const axis=new T.Vector3(0,1,0),tip=new T.Vector3(),shoulder=new T.Vector3(),hip=new T.Vector3();
 const endpoint=(part,out)=>out.copy(axis).multiplyScalar(part.scale.y||0).applyQuaternion(part.quaternion).add(part.position);
 const previousDispose=root.userData.orchidDispose;
 const all=[...armSurfaces.map(x=>x.cloth),...pantSurfaces.map(x=>x.cloth)];
 root.userData.orchidDispose=()=>{all.forEach(x=>x.dispose());skirtCollision?.dispose();previousDispose?.()};
 // Soft cloth silhouette: delayed shoulder volume and breathing-driven waist folds.
 const coatBase=coat.scale.clone(),coatSkirtBase=coatSkirt.scale.clone();
 root.userData.caiyisuSync=(pose={},time=0)=>{
  const motion=Math.min(1,Math.hypot(pose.motionX||0,pose.motionZ||0)/3.8);
  const p=Number.isFinite(time)?time:0,fall=!!(pose.fall||pose.dive),breath=Math.sin(p*2.3);
  coat.scale.set(coatBase.x*(1+.005*breath),coatBase.y,coatBase.z*(1+.008*breath));
  coatSkirt.scale.set(coatSkirtBase.x*(1+.012*motion*Math.sin(p*8)),coatSkirtBase.y,coatSkirtBase.z*(1+.011*breath));
  coatSkirt.rotation.set((fall?-.035:0)+.008*Math.sin(p*2),0,(fall?-.025:0)+motion*.012*Math.sin(p*9+1));
  skirtCollision?.update(motion,p);
  for(const {arm,cloth} of armSurfaces){
   const side=arm.s;
   shoulder.set(side*.260,.785,-.005).applyQuaternion(body.quaternion).add(body.position);
   endpoint(arm.fore,tip);
   cloth.update([shoulder,arm.sleeve.position,arm.fore.position,tip],[.067,.105,.111,.080],.97,p);
  }
  for(const {leg,cloth} of pantSurfaces){
   const side=leg.s;
   hip.set(side*.178,.08,0).applyQuaternion(body.quaternion).add(body.position);
   endpoint(leg.calf,tip);
   cloth.update([hip,leg.thigh.position,leg.calf.position,tip],[.157,.178,.142,.110],.94,p);
  }
 };
}

export function applyCaiyisu(rig){
 const {torso,head,legs,arms}=rig,root=rig.root||torso.parent.parent;
 const white=0xf5f5f5,lining=0xdadce1,beige=0xe6e2da,face=0xe0b49f,shadow=0xb78472,black=0x1a1a1a,blue=0x2f4c8f,red=0xc62828;
 for(const g of [torso,head,...legs.flatMap(l=>[l.thigh,l.calf,l.shoe]),...arms.flatMap(a=>[a.sleeve,a.fore,a.hand])])g.clear();if(rig.pony)rig.pony.visible=false;
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,cachedGeometry('box'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z);
 form(torso,face,[[.78,.15],[.94,.12],[1.09,.105]],.88);
 form(torso,blue,[[-.12,.26],[.18,.31],[.47,.30],[.72,.32],[.87,.30],[.96,.13]],.77);
 for(let j=-5;j<=5;j++)strand(torso,white,[[j*.043,.35,.24],[j*.043,.65,.25],[j*.025,.91,.19]],.006);
 const coat=group(torso);coat.name='Independent double-wall lab coat';
 shell(coat,white,[[-.08,.375,.308],[.13,.369,.307],[.40,.362,.301],[.68,.378,.287],[.84,.302,.227],[.96,.140,.122]],[.32,.32,.33,.37,.43,.46]);
 const tails=group(torso,0,.02,0);tails.name='Independent coat skirt';const skirtFabric=shell(tails,white,[[-.62,.445,.365],[-.43,.424,.349],[-.20,.400,.332],[.02,.375,.305]],[.38,.36,.34,.32]);const skirtCollision=skirtCollisionDeformer(tails,skirtFabric,legs);
 // Tailored coat: lapels are tapered polygons following the chest surface,
 // not floating intersecting rectangular slabs over the necktie.
 function coatPanel(points,name,color=white){
  const shape=new T.Shape();
  shape.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);
  shape.closePath();
  const g=new T.ShapeGeometry(shape,16);
  const m=mesh(coat,g,color);m.name=name;m.position.z=.305;
  return m;
 }
 for(const sign of [-1,1]){
  coatPanel([[sign*.100,.865],[sign*.305,.715],[sign*.248,.535],[sign*.117,.620]],'Folded peaked lapel '+sign);
  const notch=box(coat,lining,sign*.238,.741,.314,.062,.012,.006);notch.rotation.z=-sign*.37;
  const collar=box(torso,white,sign*.080,.922,.196,.105,.075,.013);collar.rotation.z=sign*.44;
  // Thin pocket welt sits against the coat rather than protruding.
  box(coat,lining,sign*.231,.158,.305,.140,.010,.006);
  strand(tails,lining,[[sign*.342,-.59,.127],[sign*.324,-.32,.144],[sign*.30,-.02,.145]],.002);
 }
 // Narrow front opening keeps the shirt and the tie visible.
 strand(coat,0xd1d0ce,[[.111,.620,.307],[.115,.39,.309],[.125,.13,.314]],.0026);
 strand(coat,0xd1d0ce,[[-.112,.620,.307],[-.114,.39,.309],[-.123,.13,.314]],.0026);
 // Tailored waist strap on the back, flush against fabric.
 box(coat,white,0,.08,-.306,.38,.045,.012);
 for(const sign of [-1,1])egg(coat,lining,sign*.158,.08,-.317,.011,.011,.004);
 // Reduced collar bulk, slim tie and tucked-in point prevent front intersections.
 const tie=group(torso,0,.824,.275);
 egg(tie,red,0,.026,0,.033,.030,.012);
 const blade=box(tie,red,0,-.156,.006,.055,.262,.012);
 const tip=box(tie,red,0,-.298,.006,.040,.040,.011);tip.rotation.z=Math.PI/4;
 for(let j=0;j<3;j++)egg(coat,0xd4d1ca,.085,.39-j*.123,.324,.010,.010,.005);
 sculptFace(head,face);
 egg(head,face,0,-.191,.130,.066,.029,.047);
 createCaiyisuHair(head);
 for(const k of [-1,1]){
 egg(head,face,k*.184,-.045,-.005,.037,.067,.032);egg(head,shadow,k*.196,-.045,.012,.014,.039,.012);
 // Keep cheeks continuous with the facial surface; no oversized spherical malar implants.
 egg(head,0xe7d9d1,k*.081,.017,.174,.046,.021,.015);egg(head,0x4c342a,k*.081,.017,.189,.016,.017,.009);egg(head,black,k*.081,.017,.196,.008,.010,.004);
 strand(head,0x57423d,[[k*.035,.023,.185],[k*.08,.037,.194],[k*.128,.021,.177]],.006);
 strand(head,shadow,[[k*.04,-.011,.183],[k*.083,-.022,.185],[k*.13,-.006,.168]],.004);
 strand(head,0x51433f,[[k*.037,.069,.175],[k*.08,.081,.182],[k*.13,.066,.164]],.009);
 strand(head,shadow,[[k*.055,-.067,.196],[k*.085,-.102,.18],[k*.10,-.14,.157]],.0035);
 const x=k*.086,z=.211;strand(head,black,[[x-.065,.057,z],[x+.055,.057,z],[x+.071,.04,z],[x+.063,-.025,z],[x+.045,-.037,z],[x-.052,-.037,z],[x-.071,-.018,z],[x-.071,.04,z],[x-.065,.057,z]],.007);
 strand(head,black,[[k*.155,.035,.21],[k*.184,.035,.12],[k*.195,.012,-.025]],.007);
 }
 strand(head,black,[[-.018,.035,.212],[0,.043,.222],[.018,.035,.212]],.007);
 egg(head,face,0,-.023,.185,.035,.064,.040);egg(head,face,0,-.063,.218,.037,.028,.030);
 for(const k of [-1,1]){egg(head,face,k*.028,-.069,.198,.023,.019,.025);egg(head,0x81554b,k*.022,-.081,.218,.011,.006,.008)}
 egg(head,0xb27e72,0,-.132,.174,.052,.012,.016);egg(head,0xc08b7e,0,-.146,.173,.047,.011,.014);strand(head,0x81594e,[[-.052,-.137,.174],[0,-.139,.190],[.052,-.137,.174]],.003);
 for(let j=0;j<3;j++)strand(head,0xc39886,[[-.09,.105+j*.021,.159],[0,.109+j*.021,.178],[.09,.105+j*.021,.159]],.0025);
 for(const l of legs){
 form(l.thigh,beige,[[-.08,.15],[.15,.19],[.50,.18],[.85,.15],[1,.145]],.94);form(l.calf,beige,[[0,.145],[.35,.15],[.75,.13],[.93,.12],[1,.115]],.94);
 for(const g of [l.thigh,l.calf]){strand(g,0xc8c3ba,[[0,.08,.14],[.015,.45,.16],[0,.91,.13]],.004);for(let j=0;j<2;j++)strand(g,0xd5d0c7,[[-.10,.82+j*.07,.09],[0,.79+j*.07,.14],[.10,.84+j*.07,.09]],.004)}
 egg(l.shoe,black,0,.018,.105,.132,.095,.245);egg(l.shoe,0x111111,0,-.055,.105,.141,.035,.255);egg(l.shoe,0x272727,0,.045,.19,.125,.064,.13);for(let j=0;j<3;j++)strand(l.shoe,0x444444,[[-.05,.091,.02+j*.034],[0,.105,.03+j*.034],[.05,.091,.02+j*.034]],.006)
 }
 for(const a of arms){
 form(a.sleeve,face,[[0,.105],[.5,.10],[1,.085]]);form(a.fore,face,[[0,.085],[.6,.072],[1,.059]]);
 shell(a.sleeve,white,[[-.07,.151,.145],[.22,.154,.145],[.65,.139,.135],[1,.13,.13]],[0,0,0,0],1,.017);
 shell(a.fore,white,[[0,.134,.128],[.35,.129,.122],[.75,.112,.11],[.93,.104,.10]],[0,0,0,0],1,.015);
 form(a.fore,blue,[[.92,.087],[1,.084]]);for(let j=0;j<8;j++){const q=j*Math.PI/4;strand(a.fore,white,[[Math.sin(q)*.088,.92,Math.cos(q)*.088],[Math.sin(q)*.085,1,Math.cos(q)*.085]],.004)}
 egg(a.hand,face,0,.045,0,.063,.078,.039);
 for(let j=0;j<4;j++){const x=(j-1.5)*.029,len=[.075,.092,.088,.065][j];egg(a.hand,face,x,.105+len*.3,.004,.014,len*.53,.018);egg(a.hand,0xe7c1ae,x,.105+len*.65,.019,.010,.018,.005)}
 const thumb=egg(a.hand,face,-(a.s||1)*.061,.067,.013,.019,.047,.023);thumb.rotation.z=(a.s||1)*.48;
 }
 beautifyFace(head,face,shadow,black);
 detailedFacialFeatures(head);
 // The new geometry is a single deforming sleeve/leg per limb; remove the
 // previous overlapping lathe segments responsible for rigid elbow/knee seams.
 for(const a of arms){a.sleeve.clear();a.fore.clear()}
 for(const l of legs){l.thigh.clear();l.calf.clear()}
 attachJoints(root,torso.parent,torso,arms,legs,tails,coat,white,beige,skirtCollision);
 root.userData.orchidOutfit='caiyisu';root.userData.coatSkirt=tails;
}
