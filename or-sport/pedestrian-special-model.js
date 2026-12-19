import * as T from 'three';
// ORCHID family V4 — reference-inspired independent accessories and costumes.
export const SPECIAL=Object.freeze({
 sanchongwangxinling:{name:'三重王心凌',top:0x172426,bottom:0x20292c,shoe:0x192226,sock:0x343e40,hair:0x151b1b,style:'crop',collar:'round',catEars:true,powerLimbs:true},
 liyunxian:{name:'李雲閑',top:0xe96b82,bottom:0xb92e59,shoe:0xeff6fc,sock:0xffffff,hair:0x352a28,style:'bob',collar:'petal',skirt:true,muscular:true},
 zhangjianguo:{name:'張建國',top:0x1c3e59,bottom:0x777984,shoe:0x3c3028,sock:0xf7f7f5,hair:0x34262a,style:'bob',collar:'school',skirt:true,longSleeve:true,school:true},
 wangmeiling:{name:'王美玲',top:0x153b55,bottom:0x153b55,shoe:0x25242b,sock:0xc5a58a,hair:0x36282c,style:'bob',collar:'formal',skirt:true,longSleeve:true,formal:true},
 newton:{name:'牛頓',top:0x5b5240,bottom:0x514636,shoe:0x2d2722,sock:0xf5ead8,hair:0x22201d,style:'crop',collar:'historical',longSleeve:true,longPants:true,newton:true}
});
const V=(x,y,z)=>new T.Vector3(x,y,z),sphere=new T.SphereGeometry(1,32,24),materials=new Map();
function mesh(p,g,c,name){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.88,side:T.DoubleSide}));const o=new T.Mesh(g,materials.get(c));o.name=name;o.castShadow=o.receiveShadow=true;p.add(o);return o}
function oval(p,c,x,y,z,rx,ry,rz,name){const o=mesh(p,sphere,c,name);o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o}
function tube(p,c,pts,r,name){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(18,pts.length*4),r,10,false),c,name)}
function lathe(p,c,pts,d,name){const o=mesh(p,new T.LatheGeometry(pts.map(([y,r])=>new T.Vector2(r,y)),64),c,name);o.scale.z=d;return o}
function panel(p,color,points,name){
 const sh=new T.Shape();points.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();
 const g=new T.ShapeGeometry(sh,12),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setZ(i,.247*Math.sqrt(Math.max(.15,1-(x/.367)**2))-.032*Math.max(0,(y-.73)/.2)+.019)}
 g.computeVertexNormals();return mesh(p,g,color,name)
}
// Pose-driven radial cloth clearance: the leg transforms already contain their length.
// Sample both complete leg capsules in garment-local space; never apply scale.y twice.
export function radialGarmentClearance(mesh,legs,{thigh=.215,calf=.17,margin=.035}={}){
 const g=mesh.geometry,p=g.attributes.position,rest=p.array.slice();
 p.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
 const inv=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3();
 const cell=.025,step=.045;
 function update(){
  mesh.updateWorldMatrix(true,false);inv.copy(mesh.matrixWorld).invert();
  const buckets=new Map(),samples=[];
  for(const leg of legs)for(const [part,radius] of [[leg.thigh,thigh],[leg.calf,calf]]){
   part.updateWorldMatrix(true,false);
   a.set(0,0,0).applyMatrix4(part.matrixWorld).applyMatrix4(inv);
   b.set(0,1,0).applyMatrix4(part.matrixWorld).applyMatrix4(inv);
   const n=Math.max(1,Math.ceil(a.distanceTo(b)/step)),r=radius+margin+step*.5+cell*.5;
   for(let j=0;j<=n;j++){const t=j/n;samples.push({x:T.MathUtils.lerp(a.x,b.x,t),y:T.MathUtils.lerp(a.y,b.y,t),z:T.MathUtils.lerp(a.z,b.z,t),r});}
  }
  function section(y){
   const k=Math.round(y/cell);if(buckets.has(k))return buckets.get(k);
   const yy=k*cell,out=[];
   for(const s of samples){const d=s.y-yy,rr=s.r*s.r-d*d;if(rr>0)out.push({x:s.x,z:s.z,rr});}
   buckets.set(k,out);return out;
  }
  for(let i=0;i<p.count;i++){
   const k=i*3,x=rest[k],y=rest[k+1],z=rest[k+2],r=Math.hypot(x,z);
   if(r<1e-7)continue;
   const ux=x/r,uz=z/r;let target=r;
   for(const c of section(y)){
    const along=c.x*ux+c.z*uz,perp=c.x*uz-c.z*ux,disc=c.rr-perp*perp;
    if(disc>0)target=Math.max(target,along+Math.sqrt(disc));
   }
   // No inward flutter or fixed cap: wide lunges can actually open the fabric.
   p.setXYZ(i,ux*target,y,uz*target);
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 }
 return {update,dispose(){g.dispose();}};
}

// Tailored skirt: coherent elliptical cross-sections follow the combined leg
// envelope, not separate vertex impulses that create two artificial bulges.
function tailoredStraightSkirt(torso,spec,legs){
 const N=96,M=40,length=.75,top=.055,stride=N+1;
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((M+1)*stride*3),3),idx=[],cols=[];
 pos.setUsage(T.DynamicDrawUsage);g.setAttribute('position',pos);
 const color=new T.Color(spec.bottom);
 for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
  const t=i/M,shade=t<.065?.91:t>.98?.96:1;
  cols.push(color.r*shade,color.g*shade,color.b*shade);
  if(i<M&&j<N){const k=i*stride+j;idx.push(k,k+1,k+stride,k+1,k+stride+1,k+stride);}
 }
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);
 const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide}));
 o.name='Tailored continuous straight skirt';o.castShadow=o.receiveShadow=true;o.frustumCulled=false;torso.add(o);
 const inv=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),q=new T.Vector3();
 const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
 const angular=Array.from({length:48},(_,j)=>[Math.cos(j*Math.PI/24),Math.sin(j*Math.PI/24)]);
 let prev='';
 function update(){
  o.updateWorldMatrix(true,false);inv.copy(o.matrixWorld).invert();
  const samples=[],key=[];
  for(const leg of legs)for(const [part,r0,r1] of [[leg.thigh,.184,.133],[leg.calf,.133,.102]]){
   part.updateWorldMatrix(true,false);
   a.set(0,0,0).applyMatrix4(part.matrixWorld).applyMatrix4(inv);
   b.set(0,1,0).applyMatrix4(part.matrixWorld).applyMatrix4(inv);
   key.push(...a.toArray(),...b.toArray());
   const n=Math.max(1,Math.ceil(a.distanceTo(b)/.025));
   for(let j=0;j<=n;j++){
    const u=j/n;q.copy(a).lerp(b,u);
    samples.push({x:q.x,y:q.y,z:q.z,r:T.MathUtils.lerp(r0,r1,u)+.024});
   }
  }
  const pose=key.map(v=>Math.round(v*10000)).join(',');if(pose===prev)return;prev=pose;
  const rows=[];
  for(let i=0;i<=M;i++){
   const t=i/M,y=top-length*t;
   // The neutral outline has a fitted waist, broad hip and restrained hem.
   const rx=.326+.054*smooth(t/.38)-.012*smooth((t-.50)/.50);
   const rz=.248+.029*smooth(t/.36)-.005*smooth((t-.55)/.45);
   const disks=[];let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity;
   for(const s of samples){
    const d=y-s.y,rr=s.r*s.r-d*d;if(rr<=0)continue;
    const r=Math.sqrt(rr);disks.push({x:s.x,z:s.z,r});
    xmin=Math.min(xmin,s.x-r);xmax=Math.max(xmax,s.x+r);
    zmin=Math.min(zmin,s.z-r);zmax=Math.max(zmax,s.z+r);
   }
   const weight=smooth(t/.20);
   const cx=disks.length?(xmin+xmax)*.5*weight:0,cz=disks.length?(zmin+zmax)*.5*weight:0;
   rows.push({t,y,rx,rz,cx,cz,disks});
  }
  // Smooth the shared center line before sizing the ellipse to contain both legs.
  const centers=rows.map((r,i)=>{
   let x=0,z=0,w=0;for(let k=-4;k<=4;k++){const j=Math.max(0,Math.min(M,i+k)),v=5-Math.abs(k);x+=rows[j].cx*v;z+=rows[j].cz*v;w+=v;}
   const hold=smooth(r.t/.14);return {x:x/w*hold,z:z/w*hold};
  });
  const factors=rows.map((r,i)=>{
   const c=centers[i];let fit=1;
   for(const d of r.disks)for(const [u,v] of angular){
    fit=Math.max(fit,Math.hypot((d.x+d.r*u-c.x)/r.rx,(d.z+d.r*v-c.z)/r.rz)*1.012);
   }
   return fit;
  });
  for(let i=0;i<=M;i++){
   const r=rows[i],c=centers[i];let scale=factors[i];
   // Spread expansions across adjacent rows without ever reducing the clearance.
   for(let k=-5;k<=5;k++){const j=Math.max(0,Math.min(M,i+k));scale=Math.max(scale,1+(factors[j]-1)*Math.exp(-k*k/12));}
   for(let j=0;j<=N;j++){const th=j/N*Math.PI*2;pos.setXYZ(i*stride+j,c.x+Math.sin(th)*r.rx*scale,r.y,c.z+Math.cos(th)*r.rz*scale);}
  }
  pos.needsUpdate=true;g.computeVertexNormals();
  const n=g.attributes.normal;
  for(let i=0;i<=M;i++){const a=i*stride,b=a+N;q.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z);}
  n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
 }
 update();return {update,dispose(){o.removeFromParent();g.dispose();o.material.dispose();}};
}

export function fashionSkirt(torso,spec,legs){
 if(spec.formal)return tailoredStraightSkirt(torso,spec,legs);
 const N=144,M=30,P=[],C=[],I=[],base=new T.Color(spec.bottom),c=new T.Color();
 const length=spec.formal?.87:spec.school?.66:spec.muscular?.52:.495;
 for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
  const t=i/M,a=j/N*Math.PI*2,r=.325+(spec.formal?.045:.17)*t,fold=(spec.school?.026:spec.muscular?.016:.004)*Math.cos(a*(spec.school?12:8))*Math.sin(t*Math.PI*.5);
  P.push(Math.sin(a)*(r+fold),.055-length*t+(spec.muscular?.016*Math.cos(a*7)*t*t:0),Math.cos(a)*(r+fold)*.76);
  let k=1+.08*Math.cos(a*(spec.school?12:8))*t;
  if(!spec.school&&!spec.formal&&!spec.muscular&&t>.94)k*=.88;
  if(spec.school){const av=Math.floor(j/6)%4,yv=Math.floor(i/3)%4;k*=((av<2)?1.16:.86)*((yv<2)?1.12:.84)}
  c.copy(base).multiplyScalar(k);C.push(c.r,c.g,c.b);
  if(i&&j){const v=i*(N+1)+j;I.push(v,v-1,v-N-1,v-1,v-N-2,v-N-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.91}));o.name=spec.school?'Pleated plaid skirt':spec.formal?'Tailored straight skirt':'Scalloped athletic skirt';o.castShadow=o.receiveShadow=true;torso.add(o);
 lathe(torso,spec.bottom,[[.005,.326],[.05,.329],[.075,.321]],.76,'Separate skirt waistband');
 const clearance=radialGarmentClearance(o,legs);clearance.update();
 return {update:clearance.update,dispose(){o.removeFromParent();clearance.dispose();o.material.dispose();}};
}
function catEarRig(head){
 const ears=[];
 for(const side of [-1,1]){
  const joint=new T.Group();joint.position.set(side*.255,.245,-.005);head.add(joint);joint.name=side<0?'Left mobile cat ear':'Right mobile cat ear';
  const shape=new T.Shape();shape.moveTo(-.122,.014);shape.quadraticCurveTo(-.155,.13,-.122,.27);shape.quadraticCurveTo(-.098,.36,-.056,.34);shape.quadraticCurveTo(.075,.28,.147,.08);shape.quadraticCurveTo(.154,.028,.095,0);shape.quadraticCurveTo(0,-.028,-.122,.014);
  const g=new T.ExtrudeGeometry(shape,{depth:.063,bevelEnabled:true,bevelSize:.020,bevelThickness:.018,bevelSegments:4,curveSegments:18});g.translate(0,0,-.042);
  mesh(joint,g,0x172323,'Cat ear outer cartilage').scale.x=-side;
  const ig=new T.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:true,bevelSize:.012,bevelThickness:.006,bevelSegments:3,curveSegments:18});ig.scale(.69,.71,1);ig.translate(0,.036,.032);
  mesh(joint,ig,0xe88b82,'Pink inner ear').scale.x=-side;
  for(let j=0;j<4;j++){const t=j/3;oval(joint,0xf6b0a5,side*(.045-.038*t),.088+.10*t,.052,.027,.016,.007,'Inner ear fur tuft').rotation.z=side*.3;}
  ears.push({joint,side});
 }
 return (motion={},t=0)=>{
  const speed=Math.min(1,Math.hypot(motion.motionX||0,motion.motionZ||0)/4.6),act=motion.act>0?1:0,fall=!!(motion.fall||motion.dive),lose=motion.resultEmotion==='lose',win=motion.resultEmotion==='win';
  for(const {joint,side} of ears){const phase=t*2.3+side*1.4,twitch=Math.pow(Math.max(0,Math.sin(t*1.8+side*2.1)),12)*.17;
   joint.rotation.set((fall||lose?-.38:win?.13:-.06)+speed*.12*Math.sin(t*13+side)+twitch*.5,side*.10+.09*Math.sin(phase),-side*(.25+(fall||lose?.25:0)-act*.08)+.08*Math.sin(phase)+side*twitch+speed*.07*Math.sin(t*13+side));
  }
 };
}
function schoolFormal(torso,spec){
 const formal=spec.formal,trim=formal?0x102c43:0x142e46;
 panel(torso,formal?0x102a42:0xf8f7f3,[[-.133,.915],[.133,.915],[.09,.69],[0,.42],[-.09,.69]],'Shirt insert');
 for(const side of [-1,1]){
  panel(torso,trim,[[side*.12,.91],[side*.205,.84],[side*.145,.74],[side*.22,.68],[side*.045,.46],[side*.085,.73]],'Folded jacket lapel');
  tube(torso,0x2a4c66,[[side*.12,.90,.184],[side*.205,.84,.20],[side*.145,.74,.242],[side*.22,.68,.213],[side*.045,.46,.264]],.008,'Lapel seam');
  tube(torso,trim,[[side*.19,.23,.207],[side*.27,.23,.175],[side*.27,.17,.175],[side*.19,.17,.207]],.008,'Jacket welt pocket');
 }
 for(let j=0;j<(formal?2:3);j++)oval(torso,formal?0x0d293e:0xbda05e,0,.37-j*.115,.262,.021,.021,.010,'Jacket button');
 if(!formal){
  for(const side of [-1,1]){oval(torso,0xa8232e,side*.081,.822,.251,.096,.064,.031,'Red ribbon bow').rotation.z=side*.36;panel(torso,0xa8232e,[[0,.814],[side*.072,.77],[side*.095,.702],[side*.023,.723]],'Ribbon tail')}
  oval(torso,0x922129,0,.817,.285,.037,.037,.028,'Bow knot');
 }else oval(torso,0xd7ac35,.183,.758,.236,.014,.018,.008,'Gold lapel pin');
}
function muscleDetails(torso,head){
 lathe(head,0xffce12,[[.20,.422],[.25,.428],[.34,.394],[.43,.318],[.49,.208],[.52,.02],[.524,0]],.86,'Yellow safety helmet crown');
 lathe(head,0xf2b600,[[.197,.427],[.20,.487],[.216,.496],[.232,.447]],.86,'Helmet curved brim');
 for(let s of [-1,1])tube(head,0xeab208,[[s*.27,.245,.287],[s*.213,.38,.259],[s*.115,.48,.17],[0,.525,0]],.008,'Helmet ridge');
 oval(torso,0x7756a2,0,.43,-.30,.32,.36,.15,'Purple backpack');
 for(let side of [-1,1]){tube(torso,0x7756a2,[[side*.20,.85,-.20],[side*.29,.86,.014],[side*.30,.73,.23],[side*.30,.49,.29],[side*.27,.28,.26]],.035,'Backpack shoulder strap');for(let j=0;j<4;j++)oval(torso,0x9275bc,side*.30,.68-j*.075,.28,.031,.016,.014,'Strap stitch')}
}
function matureFace(head,newton=false){
 for(const o of head.children)if(/Smiling closed eye|Open happy smile|Smile tongue/.test(o.name))o.visible=false;
 for(const side of [-1,1]){oval(head,0x30272d,side*.124,.012,.313,.025,.032,.012,'Open eye');if(!newton)tube(head,0xd9a47e,[[side*.115,-.12,.293],[side*.14,-.15,.282],[side*.145,-.18,.267]],.007,'Smile line')}
 tube(head,0xb64350,[[-.054,-.165,.294],[0,newton?-.184:-.166,.31],[.054,-.165,.294]],.010,'Lips');
}
function newtonDetails(torso,head){
 for(const o of head.children)if(/Sculpted layered hair cap/.test(o.name))o.visible=false;
 matureFace(head,true);
 oval(head,0x24211f,0,.14,-.09,.445,.40,.30,'Wig crown');
 for(let side of [-1,1])for(let col=0;col<4;col++)for(let k=0;k<2;k++){
  const x=side*(.29+col*.049),z=.17-col*.078,points=[];
  for(let j=0;j<=64;j++){const t=j/64,a=t*Math.PI*8+col*.9+k*.4,rr=.055+.013*Math.sin(t*Math.PI);points.push(V(x+rr*Math.cos(a),.23-t*(.75-col*.05),z+rr*Math.sin(a)-k*.11))}
  mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(points),80,.047,10,false),col%2?0x2b2824:0x201e1c,'Long sculpted wig ringlet');
 }
 for(let side of [-1,1]){panel(torso,0x40382f,[[side*.12,.91],[side*.245,.80],[side*.12,.65],[side*.24,.57],[side*.045,.29]],'Historical coat lapel');panel(torso,0xf9f7ef,[[side*.02,.918],[side*.135,.895],[side*.15,.62],[side*.063,.595],[0,.745]],'White cravat fold');tube(torso,0xd8d6d0,[[side*.04,.88,.244],[side*.06,.75,.27],[side*.09,.63,.25]],.008,'Cravat crease')}
 for(let j=0;j<4;j++)oval(torso,0xb6a077,0,.43-j*.10,.263,.016,.016,.009,'Coat button');
}
export function specialDetails(rig,spec){
 if(spec.catEars)return catEarRig(rig.head);
 if(spec.school||spec.formal)schoolFormal(rig.torso,spec);
 if(spec.formal)matureFace(rig.head);
 if(spec.muscular)muscleDetails(rig.torso,rig.head);
 if(spec.newton)newtonDetails(rig.torso,rig.head);
 return null;
}
export function specialFoot(l,spec){
 if(!(spec.school||spec.formal||spec.muscular||spec.newton))return false;
 if(!spec.newton){const start=spec.school?.27:spec.formal?.04:.76;lathe(l.calf,spec.sock,[[start,.124],[Math.min(.98,start+.045),.129],[.98,.096],[1,.094]],.94,'Stocking or sock');
 if(spec.school)for(let k=0;k<5;k++){let y=.34+k*.12;lathe(l.calf,0xe1e3e5,[[y,.125-.026*k/5],[y+.018,.127-.026*k/5]],.94,'Ribbed sock fold')}}
 oval(l.shoe,spec.shoe,0,.02,.09,.137,.10,.235,'Low shoe');oval(l.shoe,spec.muscular?0x278bd0:0x26252a,0,-.058,.10,.145,.04,.24,'Shoe outsole');
 if(spec.muscular)for(let k=0;k<3;k++)tube(l.shoe,0xd0dce4,[[-.058,.10,.08+k*.045],[0,.12,.08+k*.045],[.058,.10,.08+k*.045]],.006,'Trainer lace');
 return true;
}
