// Original OR-SPORT procedural scenery. Not Vision PCG source or exported assets.
import * as T from 'three';
const lerp=T.MathUtils.lerp, clamp=T.MathUtils.clamp;
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const hash=(x,z,seed)=>{let n=Math.imul(x,374761393)^Math.imul(z,668265263)^seed;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
function noise(x,z,seed){const i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);return lerp(lerp(hash(i,j,seed),hash(i+1,j,seed),u),lerp(hash(i,j+1,seed),hash(i+1,j+1,seed),u),v)}
function fbm(x,z,seed){return .55*noise(x,z,seed)+.29*noise(x*2.13,z*2.13,seed+71)+.16*noise(x*4.31,z*4.31,seed+132)}
const palettes={alpine:[0x738a93,0x879b9d,0x64787c],forest:[0x647a40,0x7c8c4f,0x4c643a],mountain:[0x718457,0x8d9b63,0x536949],campus:[0x637f4e,0x8a9b5b,0x728c54]};
function bladeGeometry(){
 const g=new T.BufferGeometry(),v=[],idx=[];
 for(let k=0;k<5;k++){const a=k*2.39996,x=Math.cos(a)*.13,z=Math.sin(a)*.13,dx=Math.cos(a+1.57)*.055,dz=Math.sin(a+1.57)*.055,n=v.length/3;
 v.push(x-dx,0,z-dz,x+dx,0,z+dz,x*.65-dx*.65,.36,z*.65-dz*.65,x*.65+dx*.65,.36,z*.65+dz*.65,x*1.9,.72+.08*(k%3),z*1.9);idx.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4)}
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function rockGeometry(){const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.83+.23*hash(Math.round(x*100),Math.round(z*100)+Math.round(y*100)*101,41);p.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();return g}
export function scatterEnvironment(parent,{seed=93,profile='forest',bounds,ground,accept=()=>true,count=1200,scale=1,chunk=96,mobile=matchMedia('(any-pointer:coarse)').matches}){
 if(!parent||!bounds||typeof ground!=='function')throw Error('PCG requires bounds and a terrain sampler');
 const [xmin,xmax,zmin,zmax]=bounds,random=rng(seed),groups=new Map(),palette=palettes[profile]||palettes.forest;
 const cap=Math.min(3200,Math.floor(count*(mobile?.52:1))),maxTries=cap*5;
 let placed=0;for(let i=0;i<maxTries&&placed<cap;i++){
  const x=lerp(xmin,xmax,random()),z=lerp(zmin,zmax,random());if(!accept(x,z))continue;
  const y=ground(x,z);if(!Number.isFinite(y))continue;
  const e=Math.max(.15,scale*.45),hx=ground(x+e,z),hz=ground(x,z+e);
  if(!Number.isFinite(hx)||!Number.isFinite(hz)||Math.hypot(hx-y,hz-y)>e*.95)continue;
  if(random()> .22+.78*fbm(x/(scale*13),z/(scale*13),seed))continue;
  const isRock=profile==='alpine'||random()<.18,kind=isRock?'rock':'blade',key=Math.floor(x/chunk)+':'+Math.floor(z/chunk)+':'+kind;
  const s=scale*(.42+random()*.78),h=isRock?s*(.10+random()*.13):s*(.25+random()*.31);
  const q={x,y:y+(isRock?-h*.15:-.015*scale),z,s,h,a:random()*Math.PI*2,color:isRock?(profile==='alpine'?0xb3c4cc:0x77786c):palette[Math.floor(random()*palette.length)],shade:.82+random()*.24};
  if(!groups.has(key))groups.set(key,{kind,points:[]});groups.get(key).points.push(q);placed++;
 }
 const root=new T.Group();root.name='OR-SPORT original PCG / '+profile;root.userData.sceneryOnly=true;root.userData.count=placed;
 const geo={rock:rockGeometry(),blade:bladeGeometry()},mat={rock:new T.MeshStandardMaterial({color:0xffffff,roughness:1}),blade:new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide})};
 const obj=new T.Object3D(),col=new T.Color();for(const {kind,points} of groups.values()){
  const mesh=new T.InstancedMesh(geo[kind],mat[kind],points.length);mesh.name='PCG '+kind;mesh.castShadow=false;mesh.receiveShadow=false;
  points.forEach((q,i)=>{obj.position.set(q.x,q.y,q.z);obj.rotation.set(0,q.a,0);obj.scale.set(q.s*(kind==='rock'?.45:1),q.h,q.s*(kind==='rock'?.32:1));obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);col.setHex(q.color).multiplyScalar(q.shade);mesh.setColorAt(i,col)});
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh)
 }
 // Shared resources are intentionally owned by this root; disposal must deduplicate.
 parent.add(root);registerInspector(root);return root;
}
export function addAlpineRidges(parent,{ground,seed=712,mobile=matchMedia('(any-pointer:coarse)').matches}){
 const root=new T.Group();root.name='OR-SPORT original PCG / Alpine ridgelines';
 const rock=new T.Color(0x7e8d98),snow=new T.Color(0xe6f1f5),shade=new T.Color();
 for(const side of [-1,1]){
  const cols=mobile?28:45,rows=mobile?100:160,width=310,length=1100;
  const g=new T.PlaneGeometry(width,length,cols,rows);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=(p.getX(i)+width/2)/width,s=440-p.getZ(i),x=side*(85+u*width);
   const n=fbm(u*4,s/155,seed+side*19),ridge=1-Math.abs(2*noise(u*2.5,s/205,seed+82)-1);
   const rim=ground(side*85,s)+Math.max(0,Math.abs(side*85-(6*Math.sin(s*.012)+3*Math.sin(s*.027)))-23)*.19*Math.sin(s*.071+side*85*.15);
   const relief=smooth(0,.28,u)*(28+155*ridge*ridge+95*n)*(.8+.2*Math.sin(s*.009));
   p.setXYZ(i,x,rim+relief-smooth(.55,1,u)*70,-s)
  }
  // Mirrored strip needs reversed winding.
  if(side<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const v=a[i+1];a[i+1]=a[i+2];a[i+2]=v}g.index.needsUpdate=true}
  g.computeVertexNormals();const norm=g.attributes.normal,colors=[];
  for(let i=0;i<p.count;i++){const slope=1-norm.getY(i),n=fbm(p.getX(i)/48,p.getZ(i)/48,seed),white=1-smooth(.20,.64,slope+.16*(n-.5));shade.copy(rock).lerp(snow,white).multiplyScalar(.9+.15*n);colors.push(shade.r,shade.g,shade.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=false;root.add(m)
 }
 parent.add(root);registerInspector(root);return root;
}
// Attach an independently prepared export as scenery only. Caller must verify
// source/license, transform, bounds and poly budget first; no remote auto-load.
export function attachImportedEnvironment(parent,object,{source,position=[0,0,0],scale=1,rotationY=0}={}){
 if(!object?.isObject3D||!source?.license||!source?.url||!Number.isFinite(scale)||scale<=0)throw Error('Verified imported environment metadata required');
 const root=new T.Group();root.name='Imported scenery';root.userData.source={url:source.url,license:source.license};root.userData.sceneryOnly=true;root.position.fromArray(position);root.scale.setScalar(scale);root.rotation.y=rotationY;root.add(object);parent.add(root);registerInspector(root);return root;
}

/** Large, deliberately visible scenery trees; no collision or navigation change. */
export function forestBelt(parent,{seed=87,bounds,ground,accept=()=>true,count=400,minHeight=9,maxHeight=18,chunk=160,mobile=matchMedia('(any-pointer:coarse)').matches,style='forest'}){
 const r=rng(seed),[a,b,c,d]=bounds,groups=new Map(),limit=Math.floor(count*(mobile?.65:1));let n=0;
 for(let i=0;i<limit*12&&n<limit;i++){const x=lerp(a,b,r()),z=lerp(c,d,r());if(!accept(x,z))continue;const y=ground(x,z);if(!Number.isFinite(y)||Math.hypot(ground(x+1,z)-y,ground(x,z+1)-y)>.9)continue;
 if(r()>.35+.65*fbm(x/38,z/38,seed))continue;
 const h=lerp(minHeight,maxHeight,r()),key=Math.floor(x/chunk)+':'+Math.floor(z/chunk);if(!groups.has(key))groups.set(key,[]);groups.get(key).push({x,y,z,h,a:r()*6.283,t:r()});n++}
 const root=new T.Group();root.name='PCG2 / visible forest belt';root.userData.sceneryOnly=true;
 const g=[new T.CylinderGeometry(.09,.16,1,6),new T.ConeGeometry(1,1,9),new T.IcosahedronGeometry(1,1)],m=[new T.MeshStandardMaterial({color:0x695344,roughness:1}),new T.MeshStandardMaterial({color:0xffffff,roughness:1})],o=new T.Object3D(),col=new T.Color();
 for(const pts of groups.values()){
 const trunk=new T.InstancedMesh(g[0],m[0],pts.length),pine=new T.InstancedMesh(style==='alpine'||style==='mountain'?g[1]:g[2],m[1],pts.length*3);
 pts.forEach((q,i)=>{const h=q.h;o.position.set(q.x,q.y+h*.34,q.z);o.scale.set(h*.12,h*.74,h*.12);o.rotation.set(0,q.a,0);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);
 for(let k=0;k<3;k++){const conifer=style==='alpine'||style==='mountain',w=h*(conifer?.27-k*.057:.22-k*.025);o.position.set(q.x+(conifer?0:Math.cos(q.a+k*2.4)*h*.12),q.y+h*(.54+k*.17),q.z+(conifer?0:Math.sin(q.a+k*2.4)*h*.12));o.scale.set(w,h*(conifer?.50:.27),w);o.updateMatrix();pine.setMatrixAt(i*3+k,o.matrix);col.setHex(style==='alpine'?[0x234c4a,0x406a62,0xc4d9dd][k]:[0x244c37,0x46754b,0x72955c][k]).multiplyScalar(.87+q.t*.25);pine.setColorAt(i*3+k,col)}});
 for(const o of [trunk,pine]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.computeBoundingSphere();o.raycast=()=>{};root.add(o)}
 }
 parent.add(root);registerInspector(root);return root;
}

const inspectorRoots=new Set();
let inspector=null,inspectorEnabled=true;
function registerInspector(root){
 if(!new URLSearchParams(location.search).has('pcgcheck'))return;
 inspectorRoots.add(root);
 if(!inspector){
  const panel=document.createElement('section');panel.setAttribute('role','status');panel.style.cssText='position:fixed;z-index:2147483647;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 65px);max-width:220px;background:#101d2bea;color:white;padding:10px;border:1px solid #fff7;border-radius:11px;font:12px/1.4 system-ui;box-shadow:0 3px 15px #0005;pointer-events:auto';
  const title=document.createElement('strong');title.textContent='PCG V3 · 執行檢查';panel.append(title);
  const status=document.createElement('div');status.style.margin='4px 0';panel.append(status);
  const btn=document.createElement('button');btn.type='button';btn.style.cssText='background:#edf5fb;color:#142c3a;border:0;border-radius:7px;padding:6px 10px;font:600 12px system-ui';panel.append(btn);
  inspector={panel,status,btn};btn.onclick=()=>{inspectorEnabled=!inspectorEnabled;updateInspector()};document.body.append(panel)
 }
 updateInspector()
}
function updateInspector(){
 if(!inspector)return;let instances=0,meshes=0;
 for(const root of inspectorRoots){root.visible=inspectorEnabled;root.traverse(o=>{if(o.isMesh){meshes++;instances+=o.isInstancedMesh?o.count:1}})}
 inspector.status.textContent=inspectorRoots.size+' 組 · '+meshes+' 批次/網格 · '+instances+' 個實例';
 inspector.btn.textContent=inspectorEnabled?'隱藏新增景物':'顯示新增景物';
}
