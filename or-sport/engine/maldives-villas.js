import {filterMappedSurface} from './surface-filter.js?v=204';
import * as T from 'three';
import {polygonBounds,spatialGrid,traceWalls} from './tokyo-field.js?v=191';
// Fictional resort layout, in local metres. The island itself remains GIS based.
export const VILLA_GROUPS=[
 {name:'Lagoon Court',angle:1.15,span:1.00,radius:320,count:10,modern:false},
 {name:'Sunset Residences',angle:-1.30,span:1.04,radius:338,count:10,modern:true},
 {name:'Ocean Retreat',angle:3.14,span:.91,radius:342,count:8,modern:false}
];
const polar=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];
const pos=(x,z,a,u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];
export function planVillas(){const villas=[],paths=[];for(const g of VILLA_GROUPS){const arcR=g.radius-33,first=g.angle-g.span/2,last=g.angle+g.span/2,steps=Math.ceil(g.span/.028);const hub=polar(g.angle,arcR),shore=polar(g.angle,168);paths.push({a:shore,b:hub,width:4.8});for(let i=0;i<steps;i++)paths.push({a:polar(first+g.span*i/steps,arcR),b:polar(first+g.span*(i+1)/steps,arcR),width:3.8});for(let i=0;i<g.count;i++){const a=first+g.span*(i+.5)/g.count,r=g.radius+(i%3===1?7:0),[x,z]=polar(a,r),modern=g.modern||i%5===2;villas.push({x,z,a,modern,group:g.name});paths.push({a:polar(a,arcR),b:pos(x,z,a,0,-11),width:2.6})}}return{villas,paths}}
// Solid rim sections sit wholly inside the roof and deck outlines. The
// rear terrace retains a four-metre opening where the boardwalk arrives.
function villaParapets(v){
  if(!v.modern)return [];
  return [
    ...[-1,1].flatMap(s=>[
      [s*6.115,-2,.37,12.60,6.35,.96,'roof'],
      [0,-2+s*6.115,11.86,.37,6.35,.96,'roof'],
      [s*9.32,0,.36,23.40,2.05,.83,'deck'],
      [s*5.66,-11.69,7.20,.36,2.05,.83,'deck']
    ]),
    [0,11.69,18.28,.36,2.05,.83,'deck']
  ];
}
export function makeVillaSurfaces(plan){const cells=new Map(),list=[],cell=32;function add(x,z,a,w,d,y,kind,slope=0,base= -Infinity){const v={x,z,a,w,d,y,kind,slope,base},rad=Math.hypot(w,d)/2;list.push(v);for(let iz=Math.floor((z-rad)/cell);iz<=Math.floor((z+rad)/cell);iz++)for(let ix=Math.floor((x-rad)/cell);ix<=Math.floor((x+rad)/cell);ix++){const k=ix+','+iz;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(v)}return v}
 for(const q of plan.paths){const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1];add((q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,Math.atan2(dx,dz),q.width,Math.hypot(dx,dz)+.7,2.05,'deck')}
 for(const v of plan.villas){add(v.x,v.z,v.a,19,24,2.05,'deck');const [x,z]=pos(v.x,v.z,v.a,0,-2);add(x,z,v.a,12.6,12.6,v.modern?6.35:7.75,'roof',v.modern?0:.34,2.05);
   for(const [u,t,w,d,base,h,kind] of villaParapets(v)){
     const [a,b]=pos(v.x,v.z,v.a,u,t);add(a,b,v.a,w,d,base+h,kind,0,base);
   }
 }
 function at(x,z,ceiling=Infinity){let best=null;for(const q of cells.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]){const dx=x-q.x,dz=z-q.z,u=dx*Math.cos(q.a)-dz*Math.sin(q.a),v=dx*Math.sin(q.a)+dz*Math.cos(q.a);if(q.base>ceiling||Math.abs(u)>q.w/2||Math.abs(v)>q.d/2)continue;const y=q.y-Math.abs(u)*q.slope;if(!best||y>best.y)best={y,kind:q.kind}}return best}
 return{at,list}}
function texture(kind){const size=256,c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');let seed=739;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};x.fillStyle=kind==='wood'?'#a38c70':'#867655';x.fillRect(0,0,size,size);for(let i=0;i<1800;i++){const a=r()*size,b=r()*size;x.strokeStyle=r()<.5?'#3b302824':'#f5e6bd28';x.lineWidth=.5+r()*1.2;x.beginPath();x.moveTo(a,b);x.lineTo(a+(kind==='wood'?r()*38:r()*8),b+(kind==='wood'?r()*2:r()*23));x.stroke()}if(kind==='wood'){x.strokeStyle='#4c4136a0';for(let y=0;y<size;y+=32){x.beginPath();x.moveTo(0,y);x.lineTo(size,y);x.stroke()}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
export function buildMaldivesVillas({stage,mobile}){const plan=planVillas(),surfaces=makeVillaSurfaces(plan),group=new T.Group();group.name='MALDIVES / 28 OVERWATER RESIDENCES';stage.add(group);
 const solid=spatialGrid(24);
 const mats={wood:new T.MeshStandardMaterial({color:0xd0b89b,map:texture('wood'),roughness:.88}),darkwood:new T.MeshStandardMaterial({color:0x6b5140,roughness:.86}),wall:new T.MeshStandardMaterial({color:0xece7da,roughness:.78}),glass:new T.MeshStandardMaterial({color:0x5b8997,metalness:.39,roughness:.38}),frame:new T.MeshStandardMaterial({color:0x344147,metalness:.35,roughness:.46}),thatch:new T.MeshStandardMaterial({color:0xc2ad83,map:texture('thatch'),roughness:.96}),roof:new T.MeshStandardMaterial({color:0xddd9cb,roughness:.74}),water:new T.MeshStandardMaterial({color:0x29a8b3,roughness:.15,metalness:.35}),fabric:new T.MeshStandardMaterial({color:0xf7f0dd,roughness:.93}),light:new T.MeshStandardMaterial({color:0xffe8ac,emissive:0xfacb77,emissiveIntensity:.45,roughness:.5}),steel:new T.MeshStandardMaterial({color:0xb9c5c3,metalness:.65,roughness:.34})};
 filterMappedSurface(mats.wood);filterMappedSurface(mats.thatch);
 const geos={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,mobile?6:10),cone:new T.ConeGeometry(.5,1,mobile?12:20)},batches=new Map(),dummy=new T.Object3D();
 function emit(k,x,y,z,w,h,d,a=0,rz=0,rx=0,shape='box'){const id=k+':'+shape;if(!batches.has(id))batches.set(id,{k,shape,matrices:[]});dummy.position.set(x,y,z);dummy.rotation.set(rx,a,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();batches.get(id).matrices.push(dummy.matrix.clone())}
 function bridge(q){const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],len=Math.hypot(dx,dz),a=Math.atan2(dx,dz),x=(q.a[0]+q.b[0])/2,z=(q.a[1]+q.b[1])/2;emit('wood',x,1.88,z,q.width,.34,len+.7,a);const count=Math.max(1,Math.ceil(len/3.2));for(let i=0;i<=count;i++){const v=-len/2+len*i/count;for(const u of [-q.width*.38,q.width*.38]){const [xx,zz]=pos(x,z,a,u,v);emit('darkwood',xx,-.2,zz,.29,4.0,.29,a,0,0,'cyl')}for(const u of [-q.width/2+.07,q.width/2-.07]){const [xx,zz]=pos(x,z,a,u,v);emit('darkwood',xx,2.43,zz,.095,.76,.095,a);if(i%3===0)emit('light',xx,2.83,zz,.18,.18,.18,a)}}for(const u of [-q.width/2+.07,q.width/2-.07]){const [xx,zz]=pos(x,z,a,u,0);emit('darkwood',xx,2.83,zz,.10,.085,len+.25,a);emit('steel',xx,2.43,zz,.035,.035,len+.1,a)}}
 for(const q of plan.paths)bridge(q);
 function collider(v,u,t,w,d,base,top){
   const p=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([x,z])=>pos(v.x,v.z,v.a,u+x*w/2,t+z*d/2));
   solid.add({p,...polygonBounds(p),base,top});
 }
 function collide(s,old,r,impact){
   const lots=solid.range(Math.min(s.x,old.x)-r,Math.min(s.z,old.z)-r,Math.max(s.x,old.x)+r,Math.max(s.z,old.z)+r);
   const hit=traceWalls(lots,old,s,r);
   if(!hit)return;
   const {t,nx,nz,push}=hit,dot=s.vx*nx+s.vz*nz;
   s.x=old.x+(s.x-old.x)*t+nx*(push+.003);
   s.z=old.z+(s.z-old.z)*t+nz*(push+.003);
   s.y=s.phase==='roll'?old.y:old.y+(s.y-old.y)*t;
   s.vx=.82*s.vx-1.26*dot*nx;s.vz=.82*s.vz-1.26*dot*nz;s.vy*=.82;
   impact?.(s,'wall',Math.abs(dot));
 }
 for(const v of plan.villas){const {x,z,a,modern}=v;const b=(k,u,y,s,w,h,d,rz=0,rx=0,shape='box')=>{const [xx,zz]=pos(x,z,a,u,s);emit(k,xx,y,zz,w,h,d,a,rz,rx,shape)};b('wood',0,1.82,0,19,.46,24);for(const u of [-8,-3,3,8])for(const s of [-10,-3,4,10])b('darkwood',u,-.15,s,.38,4,.38,0,0,'cyl');
 // Build the window opening from the knee wall, lintel and corner piers.
 // The pane sits 26 cm behind the outer cladding.
 const cladding=modern?'wall':'darkwood';
 b(cladding,0,2.49,-2,12,.88,12);
 b(cladding,0,5.73,-2,12,.64,12);
 for(const u of [-5.64,5.64])for(const t of [-7.64,3.64])b(cladding,u,4.14,t,.72,2.43,.72);
 for(const side of [-1,1]){
   const u=side*5.72,t=-2+side*5.72;
   b('glass',u,4.145,-2,.09,2.43,10.70);
   b('glass',0,4.145,t,10.70,2.43,.09);
   for(let k=-2;k<=2;k++){
     b('frame',u+side*.065,4.14,-2+k*2.13,.12,2.45,.072);
     b('frame',k*2.13,4.14,t+side*.065,.072,2.45,.12);
   }
   b(cladding,side*5.91,2.98,-2,.18,.11,11.97);
   b(cladding,0,2.98,-2+side*5.91,11.97,.11,.18);
 }
 if(modern){b('roof',0,6.18,-2,12.6,.34,12.6);b('wall',0,6.32,-2,8,.06,8);}else{const sl=Math.atan(.34),half=6.3;for(const sign of [-1,1]){b('thatch',sign*half/2,7.75-.34*half/2-.10,-2,half/Math.cos(sl),.19,12.6,-sign*sl);b('darkwood',sign*6.24,5.58,-2,.15,.20,12.8)}b('darkwood',0,7.75,-2,.13,.13,12.8);for(const s of [-8.18,4.18])for(let k=0;k<12;k++){const u=-5.8+k*1.05,H=1.48-.18*Math.abs(u);if(H>.12)b('wall',u,6.05+H/2,s,1.06,H,.12)}}
 // Private infinity pool, terrace furniture and railings.
 b('roof',0,2.13,8.1,7.4,.16,5.5);b('water',0,2.24,8.1,6.9,.06,5.0);for(const u of [-3.6,3.6])b('roof',u,2.30,8.1,.19,.25,5.5);
 for(const u of [-6.8,6.8]){b('darkwood',u,2.26,7.5,1.20,.27,2.45);b('fabric',u,2.48,7.25,1.06,.16,2.0);b('fabric',u,2.75,6.52,1.06,.16,.80,0,-.45);b('steel',u,3.13,9.9,.07,2.16,.07,0,0,'cyl');b('fabric',u,4.30,9.9,2.8,.62,2.8,0,0,'cone')}
 if(!modern){
 for(const s of [-11.6,11.6])for(let k=0;k<=9;k++){if(s<0&&k>=4&&k<=5)continue;const u=-9+k*2;b('darkwood',u,2.5,s,.10,.90,.10);if(k%3===0)b('light',u,2.98,s,.16,.14,.16)}for(const u of [-9.2,9.2]){b('darkwood',u,2.92,0,.10,.10,23);for(let k=0;k<=10;k++)b('darkwood',u,2.5,-11+k*2.2,.10,.90,.10)}
 b('darkwood',0,2.92,11.6,18,.10,.10);for(const u of [-5.6,5.6])b('darkwood',u,2.92,-11.6,7.2,.10,.10);
 }
 collider(v,0,-2,12,12,2.05,6.05);
 if(modern)collider(v,0,-2,12.6,12.6,6.01,6.35);
 for(const [u,t,w,d,base,h,kind] of villaParapets(v)){
   b(kind==='roof'?'roof':'wall',u,base+h/2,t,w,h,d);
   collider(v,u,t,w,d,base,base+h);
 }
 }
 let instances=0;for(const {k,shape,matrices} of batches.values()){const mesh=new T.InstancedMesh(geos[shape],mats[k],matrices.length);for(let i=0;i<matrices.length;i++)mesh.setMatrixAt(i,matrices[i]);mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=k!=='water'&&k!=='light';mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);instances+=matrices.length}return{plan,surfaces,group,collide,instances,count:plan.villas.length}}
