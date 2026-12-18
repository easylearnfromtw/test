import * as T from 'three'
import {garmentShell,garmentPatch,garmentLimb} from './garment-mesh.js?v=1'
import * as K from './refined-kit.js?v=3'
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
 // v9: smooth Catmull-Rom garment limbs (garment-mesh.js) instead of piecewise-linear tubes, so the
 // shoulder and elbow no longer kink; sleeves enter the chest below the widened coat shoulder.
 const armSurfaces=arms.map(arm=>({arm,cloth:garmentLimb(root,'Soft sleeve '+arm.s,[.118,.136,.128,.112,.096],(u)=>u>.93?0xe9e9ea:coatColor,{thickness:.010,rows:40,cols:30,fold:.009,cuff:true})}));
 const pantSurfaces=legs.map(leg=>({leg,cloth:garmentLimb(root,'Soft trouser '+leg.s,[.125,.176,.150,.132,.112],()=>pantsColor,{thickness:.009,rows:40,cols:30,fold:.011})}));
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
  for(const {arm,cloth} of armSurfaces)cloth.update(K.armPoints(arm,body,{inX:.17,inY:.71,drop:.045}));
  for(const {leg,cloth} of pantSurfaces){
   hip.set(leg.s*.10,.07,0).applyQuaternion(body.quaternion).add(body.position);
   endpoint(leg.calf,tip);
   cloth.update([hip,leg.thigh.position,leg.calf.position,tip.clone()]);
  }
 };
}

// V9 refined head + shirt/collar/lapels (refined-kit.js). Coat shell, skirt collision and
// continuous sleeves/trousers are unchanged from v8.
const SKIN=0xe0b39c;
const SPEC={W:.198,Hu:.245,Hd:.262,Df:.192,Db:.205,jaw:.10,jawStart:-.2,fat:.07,crown:.006,backBulge:.010,
 eyeX:.40,eyeY:.02,eyeSX:.17,eyeSY:.12,socket:.008,brow:.007,browY:.21,foreheadSlope:.02,
 nose:.022,noseY:-.32,noseW:.095,noseTip:.012,alae:.009,noseRoot:.35,
 mouthY:-.58,lip:.0038,lipW:.20,smile:.6,muzzle:.008,chin:.007,chinY:-.87,
 cheekbone:.007,cheek:.012,nlf:.0045,bags:.0035,underJaw:.010,temple:.03};
let built=null;
const hairMask=d=>{const ax=Math.abs(d.x);const front=K.smooth(-.02,.08,d.y-(.50+.05*ax*ax)+.30*K.smooth(.55,.95,ax)),back=K.smooth(-.68,-.48,d.y),side=K.smooth(-.02,.10,d.y-.05);return d.z>0?front:Math.max(back*K.smooth(-.05,-.45,d.z),side*K.smooth(.25,-.15,d.z),front*K.smooth(-.2,0,d.z))};
function refinedHead(head){
 if(!built){const H=K.headShape(SPEC),P=K.painter(1536,768);
  K.paintSkin(P,{skin:SKIN,seed:77,blush:.12,warm:0xd07f6c,pores:6,cool:.03});
  K.paintHairline(P,{mask:d=>hairMask(d)*1.3,color:0x161618,alpha:.65,res:2,rows:[0,.8]});
  K.paintEyeArea(P,{x:.40,y:.02,alpha:.17,shadow:0x7a4a3d});
  K.paintBrows(P,{x0:.10,x1:.52,y:.215,arch:.03,th:.050,color:0x262122,alpha:.85,count:230,seed:13,tail:.5});
  K.paintLips(P,{y:-.58,w:.19,up:.026,down:.036,color:0xb06d62,alpha:.62,smile:.6,line:0x6d3a33,gloss:.06});
  const {ctx,px}=P;ctx.lineCap='round';
  for(const [y,al] of [[.48,.11],[.56,.09],[.41,.07]]){ctx.strokeStyle=K.rgba(0x93604f,al);ctx.lineWidth=px*.0055;P.path(Array.from({length:21},(_,i)=>[-.30+.60*i/20,y+.012*Math.sin(i*.8)]));ctx.stroke()}
  for(const s of [-1,1])for(let k=0;k<3;k++){ctx.strokeStyle=K.rgba(0x93604f,.13);ctx.lineWidth=px*.004;P.path([[s*.58,.04-k*.035],[s*.70,.0-k*.055]]);ctx.stroke()}
  built={H,tex:K.skinTexture(P)};}
 const {H,tex}=built;
 K.headMesh(head,H,{texture:tex,NU:200,NV:150,name:'Anatomical head / high resolution sculpted surface'});
 K.addEyes(head,H,{r:.026,sx:1.30,open:.34,lower:-.36,corner:.86,tilt:.03,iris:0x35241d,irisR:.62,lid:0xcd9c86,lash:0x181213,lashW:.0018,lashOuter:1.2,crease:.2,creaseColor:0xa77360,yaw:.38});
 const ears=K.addEars(head,H,{y:-.08,z:-.08,h:.058,w:.036,t:.014,flare:.38,color:0xd9a891});
 K.addGlasses(head,H,ears,{shape:'rect',sq:5,w:.046,h:.031,r:.0036,color:0x121214,gap:.014,wrap:1.4,lens:.09,dy:.003,taper:.08,thick:1.4});
 // thick, black swept-back hair with real volume at the front and crown
 const capT=d=>(.010+.030*K.smooth(.2,.85,d.y)*K.smooth(-.6,.5,d.z)+.010*Math.max(0,-d.z));
 K.hairCap(head,H,{mask:hairMask,base:-.002,thick:(d,m)=>capT(d)*m,color:0x141416,color2:0x34343a,groove:.0016,freq:55,flow:d=>Math.atan2(d.x-.25,d.y*.8+d.z*.2),NU:200,NV:130,rough:.45,name:'Caiyisu realistic swept-back layered hair v5'});
 const b=new K.Batch(),onScalp=(x,y,z,l)=>{const d=V(x,y,z).normalize();return K.scalp(H,d.x,d.y,d.z,capT(d)+l)};
 const out=p=>V(p.x,p.y*.3,p.z).normalize();
 for(let j=0;j<16;j++){const u=j/15,x=-.62+1.24*u+.06,wv=.05*Math.sin(j*1.7);
  const pts=Array.from({length:8},(_,i)=>{const t=i/7;return onScalp(x*(1-.35*t)+wv*t,.42+.55*Math.sin(t*1.9),.85-1.5*t,.003+.009*Math.sin(Math.PI*t))});
  b.sweep(pts,{w:.022+.004*(j%3),d:.008,color:[0x141416,0x1c1c20,0x26262b][j%3],outward:out,sides:10,taper:t=>(.75+.25*K.smooth(0,.2,t))*(1-.85*K.smooth(.7,1,t)),shade:(c,t,a)=>c.multiplyScalar(.85+.25*Math.cos(a*2+j))});}
 for(const s of [-1,1])for(let j=0;j<6;j++){const u=j/5;const pts=Array.from({length:7},(_,i)=>{const t=i/6;return onScalp(s*(.70+.25*Math.sin(t*1.4)),.55-.40*t-.08*u,.55-1.1*t-.2*u,.004)});b.sweep(pts,{w:.018,d:.006,color:0x18181b,outward:out,sides:8,taper:t=>1-.8*K.smooth(.6,1,t)})}
 b.mesh(head,'Swept tapered hair locks',{rough:.45});
}
// striped shirt, proper collar, tie on the shirt surface; lapels conform to the coat
function shirtAndCollar(torso,coatPt){
 const blue=0x2f4c8f,red=0xc62828;
 const prof=[[-.12,.255,.196,0],[.18,.292,.224,0],[.47,.285,.220,0],[.70,.292,.220,0],[.82,.250,.190,0],[.90,.180,.148,0],[.96,.135,.118,0]];
 const sh=garmentShell(torso,'Caiyisu striped shirt',prof,(y,a)=>Math.sin(a*46)>.35?0xf4f4f6:blue,{thickness:.008,rows:40,cols:180,fold:.002});
 const P=(y,a,o=.003)=>sh.point(y,a,o);
 garmentShell(torso,'Caiyisu shirt collar band',[[.90,.172,.146,.30],[.95,.150,.128,.26],[1.0,.142,.122,.24]],(y,a)=>Math.sin(a*46)>.35?0xf4f4f6:blue,{thickness:.007,rows:10,cols:90,fold:.001});
 for(const sgn of [-1,1]){const q=(y,a,o)=>sh.point(y,sgn*a,o).toArray();garmentPatch(torso,'Caiyisu shirt collar point',[q(.95,.30,.02),q(.88,.42,.016),q(.80,.20,.012),q(.86,.10,.014),q(.93,.18,.018)],0xeef0f4,.006)}
 // tie: knot + blade lying on the shirt
 const k=P(.872,0,.016);K.ellipsoid(torso,red,k.x,k.y,k.z,.020,.024,.011,{rough:.55});
 K.surfacePatch(torso,(u,v,o)=>{const y=.85-.40*v,w=v<.82?.045+(.125-.045)*v/.82:.125*(1-(v-.82)/.18);return P(y,(u*2-1)*w,.013+o)},{nu:6,nv:24,color:red,thickness:.007,name:'Caiyisu necktie',rough:.55});
 const b=new K.Batch();b.sweep([P(.84,0,.02),P(.62,0,.02),P(.45,0,.02)],{w:.0016,color:0x9a1d1d,sides:5});b.mesh(torso,'Tie centre seam');
 // folded notch lapels following the open coat edge
 for(const sgn of [-1,1]){const c=(y,a,o=.006)=>coatPt(y,sgn*a,o).toArray();
  K.surfacePatch(torso,(u,v,o)=>{const y=.93-.53*v,g=.50-.14*v,w=v<.26?.10+.20*v/.26:v<.30?.16:.30*(1-(v-.30)/.70);return coatPt(y,sgn*(g+u*w),.007+o)},{nu:6,nv:28,color:0xf7f7f7,thickness:.009,name:'Caiyisu coat lapel'});
  const e=new K.Batch();e.sweep([c(.93,.50,.012),c(.80,.78,.012),c(.74,.62,.012),c(.70,.72,.012),c(.48,.40,.012)],{w:.0018,color:0xd4d3cf,sides:5});e.mesh(torso,'Lapel edge')}
}
export function applyCaiyisu(rig){
 const {torso,head,legs,arms}=rig,root=rig.root||torso.parent.parent;
 const white=0xf5f5f5,lining=0xdadce1,beige=0xe6e2da,face=SKIN,shadow=0xb78472,black=0x1a1a1a,blue=0x2f4c8f,red=0xc62828;
 for(const g of [torso,head,...legs.flatMap(l=>[l.thigh,l.calf,l.shoe]),...arms.flatMap(a=>[a.sleeve,a.fore,a.hand])])g.clear();if(rig.pony)rig.pony.visible=false;
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,cachedGeometry('box'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z);
 form(torso,face,[[.78,.15],[.94,.12],[1.09,.105]],.88);
 const coat=group(torso);coat.name='Independent double-wall lab coat';
 const rings=[[-.08,.375,.308],[.13,.369,.307],[.40,.362,.301],[.68,.385,.287],[.80,.392,.255],[.88,.300,.200],[.96,.140,.122]],gaps=[.32,.32,.33,.37,.41,.45,.46];
 shell(coat,white,rings,gaps);
 const coatPt=(y,a,o=0)=>{let k=0;while(k<rings.length-2&&y>rings[k+1][0])k++;const A=rings[k],B=rings[k+1],t=Math.max(0,Math.min(1,(y-A[0])/(B[0]-A[0])));const rx=A[1]+(B[1]-A[1])*t,rz=A[2]+(B[2]-A[2])*t;return V(Math.sin(a)*(rx+o),y,Math.cos(a)*(rz+o))};
 const tails=group(torso,0,.02,0);tails.name='Independent coat skirt';const skirtFabric=shell(tails,white,[[-.62,.445,.365],[-.43,.424,.349],[-.20,.400,.332],[.02,.375,.305]],[.38,.36,.34,.32]);const skirtCollision=skirtCollisionDeformer(tails,skirtFabric,legs);
 for(const sign of [-1,1]){
  // pocket welt on the coat surface, side seam on the skirt
  const pw=coatPt(.16,sign*.95,.006);const w=box(coat,lining,pw.x,pw.y,pw.z,.140,.010,.006);w.rotation.y=sign*.95;
  strand(tails,lining,[[sign*.342,-.59,.127],[sign*.324,-.32,.144],[sign*.30,-.02,.145]],.002);
 }
 strand(coat,0xd1d0ce,[[.111,.620,.307],[.115,.39,.309],[.125,.13,.314]],.0026);
 strand(coat,0xd1d0ce,[[-.112,.620,.307],[-.114,.39,.309],[-.123,.13,.314]],.0026);
 box(coat,white,0,.08,-.306,.38,.045,.012);
 for(const sign of [-1,1])egg(coat,lining,sign*.158,.08,-.317,.011,.011,.004);
 for(let j=0;j<3;j++){const q=coatPt(.39-j*.123,-.35,.008);egg(coat,0xd4d1ca,q.x,q.y,q.z,.010,.010,.005)}
 shirtAndCollar(torso,coatPt);
 refinedHead(head);
 for(const l of legs){
 form(l.thigh,beige,[[-.08,.15],[.15,.19],[.50,.18],[.85,.15],[1,.145]],.94);form(l.calf,beige,[[0,.145],[.35,.15],[.75,.13],[.93,.12],[1,.115]],.94);
 K.shoe(l.shoe,{type:'derby',color:0x141414,sole:0x0c0c0d,lace:0x262628,shine:true,len:.49,wid:.135,toeH:.068,instep:.13,collar:.12,stitch:0x2a2a2c});
 }
 for(const a of arms){
 egg(a.hand,face,0,.045,0,.063,.078,.039);
 for(let j=0;j<4;j++){const x=(j-1.5)*.029,len=[.075,.092,.088,.065][j];egg(a.hand,face,x,.105+len*.3,.004,.014,len*.53,.018);egg(a.hand,0xe7c1ae,x,.105+len*.65,.019,.010,.018,.005)}
 const thumb=egg(a.hand,face,-(a.s||1)*.061,.067,.013,.019,.047,.023);thumb.rotation.z=(a.s||1)*.48;
 }
 for(const a of arms){a.sleeve.clear();a.fore.clear()}
 for(const l of legs){l.thigh.clear();l.calf.clear()}
 attachJoints(root,torso.parent,torso,arms,legs,tails,coat,white,beige,skirtCollision);
 K.pelvis(torso,beige,{w:.95,d:.95});
 root.userData.orchidOutfit='caiyisu';root.userData.coatSkirt=tails;
}
