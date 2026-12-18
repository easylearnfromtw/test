import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
export function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function hash(x,z){const q=Math.sin(x*127.1+z*311.7)*43758.5453;return q-Math.floor(q)}
function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return mix(mix(hash(a,b),hash(a+1,b),s),mix(hash(a,b+1),hash(a+1,b+1),s),t)}
function fbm(x,z){let sum=0,w=.55;for(let i=0;i<5;i++){sum+=w*noise(x,z);const a=x*1.8-z*.7;z=x*.7+z*1.8;x=a;w*=.48}return sum}
export function ridgeElevation(x,z,alps,layer){const u=clamp(1-Math.abs(z)/88,0,1),warp=fbm(x*.019+layer*4,z*.021)*20,r1=1-Math.abs(2*noise((x+warp)*.018+layer*5,z*.025)-1),r2=1-Math.abs(2*noise(x*.062,z*.059+layer*4)-1),r3=fbm(x*.17,z*.16+layer*12),ridge=r1*.68+r2*.23+r3*.09;return Math.max(0,Math.pow(u,.78)*(12+(alps?106:74)*ridge)*(.78+.22*fbm(x*.013+7,z*.017))+u*(r3-.48)*9)}
export function buildRidge(alps,mobile,layer){
 const g=new T.PlaneGeometry(520,176,mobile?156:248,mobile?64:104);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,colors=[],c=new T.Color(),snow=new T.Color(0xe0e6e5),rock=new T.Color(0x858980),green=new T.Color(alps?0x4d7156:0x315d44);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=ridgeElevation(x,z,alps,layer),slope=Math.hypot(ridgeElevation(x+.5,z,alps,layer)-ridgeElevation(x-.5,z,alps,layer),ridgeElevation(x,z+.5,alps,layer)-ridgeElevation(x,z-.5,alps,layer)),f=fbm(x*.13,z*.11+layer);p.setY(i,y);c.copy(green).lerp(rock,clamp((slope-.26)*.8+(y-36)*.009,0,1));if(alps)c.lerp(snow,clamp((y-47+f*18)*.045-slope*.12,0,1));c.multiplyScalar(.76+f*.38);colors.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g
}
class Builder{
 constructor(){this.p=[];this.c=[];this.i=[]}
 point(v,c){const k=this.p.length/3;this.p.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b);return k}
 tri(a,b,c,col){this.i.push(this.point(a,col),this.point(b,col),this.point(c,col))}
 tube(a,b,r0,r1,color,n=7){
  const d=b.clone().sub(a);if(d.lengthSq()<1e-9)return;d.normalize();
  const u=V().crossVectors(d,Math.abs(d.y)>.9?V(1,0,0):V(0,1,0)).normalize(),v=V().crossVectors(d,u),k=this.p.length/3;
  for(let row=0;row<2;row++){for(let i=0;i<n;i++){const t=i/n*2*Math.PI,r=row?r1:r0,center=row?b:a;this.point(center.clone().addScaledVector(u,Math.cos(t)*r).addScaledVector(v,Math.sin(t)*r),color.clone().multiplyScalar(.83+.17*Math.cos(t*2)))}}
  for(let i=0;i<n;i++){const x=k+i,y=k+(i+1)%n;this.i.push(x,x+n,y,y,x+n,y+n)}
 }
 leaf(a,b,w,col){
  const d=b.clone().sub(a);if(d.lengthSq()<1e-9)return;const side=V().crossVectors(d,V(0,1,0)).normalize();if(side.lengthSq()<.1)side.set(1,0,0);side.multiplyScalar(w);
  const mid=a.clone().lerp(b,.48),crest=mid.clone().add(V(0,w*.24,0)),l=mid.clone().add(side),r=mid.clone().sub(side);
  this.tri(a,l,crest,col);this.tri(a,crest,r,col);this.tri(crest,l,b,col);this.tri(crest,b,r,col);
 }
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeVertexNormals();return g}
}
export function treeDetail(species,seed=187){
 const r=seeded(seed),bark=new Builder(),fol=new Builder(),palm=species==='palm',pine=species==='pine',brown=new T.Color(palm?0x92836a:0x6b5844),leaf=new T.Color(pine?0x335e40:palm?0x458647:0x4b7946),color=()=>leaf.clone().multiplyScalar(.72+r()*.58);
 let old=V();
 for(let i=1;i<=14;i++){
  const t=i/14,next=V((palm?.065:.022)*Math.sin(t*1.8),t*(palm?.80:.96),.022*t*t),radius=palm?.025*(1-.42*t):.028*(1-t*.91);
  bark.tube(old,next,radius*1.08,Math.max(.002,radius),brown,10);
  if(palm&&i<14)bark.tube(next.clone().add(V(0,-.005,0)),next.clone().add(V(0,.005,0)),radius*1.15,radius*1.13,brown.clone().multiplyScalar(.69),10);
  old=next;
 }
 if(palm){
  for(let k=0;k<12;k++){
   const ang=k*2.399963+r()*.13,d=V(Math.cos(ang),0,Math.sin(ang)),side=V(-d.z,0,d.x),len=.37+r()*.17;let prev=old.clone();
   for(let i=1;i<=22;i++){
    const t=i/22,cur=old.clone().addScaledVector(d,len*t).add(V(0,.19*Math.sin(t*Math.PI)-.21*t*t,0));bark.tube(prev,cur,.004*(1-t)+.0005,.0035*(1-t)+.0004,brown,5);prev=cur;
    for(const sign of [-1,1]){const end=cur.clone().addScaledVector(side,sign*(.095*Math.sin(Math.PI*t)**.7+.012)).addScaledVector(d,.040+.028*t).add(V(0,-.042-.042*t,0));fol.leaf(cur,end,.011*(1-t*.55),color())}
   }
  }
 }else{
  for(let k=0;k<(pine?38:27);k++){
   const t=(k+.8)/(pine?39:28),ang=k*2.399963+r()*.22,d=V(Math.cos(ang),0,Math.sin(ang)),side=V(-d.z,0,d.x),a=V(.012,pine?.16+t*.79:.40+t*.43,0),len=pine?(.31*(1-t)**.78+.024)*(.72+r()*.4):(.15+.22*Math.sin(t*Math.PI))*(.75+r()*.35),end=a.clone().addScaledVector(d,len).add(V(0,pine?-.035+.03*t:.13,0));
   bark.tube(a,end,.009*(1-t)+.002,.0016,brown,7);
   for(let q=1;q<=7;q++){
    const f=q/8,base=a.clone().lerp(end,f);
    for(const sign of [-1,1]){
     const tip=base.clone().addScaledVector(d,len*.23).addScaledVector(side,sign*len*.25*(1-f*.5)).add(V(0,pine?.026:.064,0));bark.tube(base,tip,.0018,.0007,brown,5);
     for(let u=0;u<(pine?7:10);u++){
      const p=base.clone().lerp(tip,u/(pine?7:10)),theta=r()*Math.PI*2,length=pine?.022+r()*.025:.04+r()*.04,to=p.clone().add(V(Math.cos(theta)*length,(r()-.2)*length,Math.sin(theta)*length));
      fol.leaf(p,to,pine?.0025:.013+r()*.009,color());
     }
    }
   }
  }
 }
 const group=new T.Group();
 group.add(new T.Mesh(bark.geometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide})),new T.Mesh(fol.geometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})));
 return group;
}
function release(root){const g=new Set(),m=new Set(),t=new Set();root.traverse(o=>{if(o.geometry)g.add(o.geometry);if(o.material)for(const a of Array.isArray(o.material)?o.material:[o.material])m.add(a)});for(const a of m){for(const v of Object.values(a))if(v?.isTexture)t.add(v);a.dispose()}for(const a of g)a.dispose();for(const a of t)a.dispose()}
function rigBounds(root){root.updateMatrixWorld(true);const b=new T.Box3();root.traverse(n=>{if(n.isSkinnedMesh){n.skeleton.update();n.computeBoundingBox();if(n.boundingBox)b.union(n.boundingBox.clone().applyMatrix4(n.matrixWorld))}});return b.isEmpty()?new T.Box3().setFromObject(root):b}
function boneAim(b,child,rest,target){
 b.parent.updateWorldMatrix(true,false);const origin=b.getWorldPosition(V()),d=target.clone().sub(origin);if(d.lengthSq()<1e-10)return;
 const local=d.normalize().applyQuaternion(b.parent.getWorldQuaternion(new T.Quaternion()).invert()),axis=child.position.clone().normalize().applyQuaternion(rest);
 b.quaternion.copy(new T.Quaternion().setFromUnitVectors(axis,local).multiply(rest));b.updateWorldMatrix(false,true);
}
export function createGolferRig({golfer,clubRig,bodyFallback,armFallback,onStatus}){
 let root=null,dead=false,bones=null;const ctrl=new AbortController();
 async function load(){
  let model=null;
  try{
   const url=new URL('../../ball/assets/athlete-quaternius.glb',import.meta.url).href,r=await fetch(url,{signal:ctrl.signal});if(!r.ok)throw Error('athlete asset '+r.status);
   model=(await new GLTFLoader().parseAsync(await r.arrayBuffer(),new URL('.',url).href)).scene;if(dead){release(model);return}
   const box=rigBounds(model),s=1.78/(box.max.y-box.min.y);if(!Number.isFinite(s)||s<=0)throw Error('Invalid athlete height');
   model.scale.multiplyScalar(s);const fit=rigBounds(model);model.position.sub(V((fit.min.x+fit.max.x)/2,fit.min.y,(fit.min.z+fit.max.z)/2));const nodes=new Map();
   // GLTFLoader removes punctuation from Object3D.name but keeps the original node name.
   model.traverse(o=>{nodes.set(o.userData.name||o.name,o);if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;for(const mat of Array.isArray(o.material)?o.material:[o.material]){const palette={Shirt:0xd9ded2,Shirt2:0x5d7267,Pants:0x333e48,Socks:0xdce1da,Shoes:0x343b40,Skin:0xd4a786,Hair:0x2a2726,Hair2:0x2a2726};if(palette[mat.name]!==undefined&&mat.color)mat.color.setHex(palette[mat.name]);mat.roughness=.76;mat.metalness=0}}});
   bones=['L','R'].map(side=>{const upper=nodes.get('UpperArm.'+side),lower=nodes.get('LowerArm.'+side),palm=nodes.get('Palm.'+side);if(!upper||!lower||!palm)throw Error('Missing arm chain');return {upper,lower,palm,u:upper.quaternion.clone(),l:lower.quaternion.clone(),side:side==='L'?1:-1}});
   root=model;golfer.add(root);onStatus?.('骨架角色已載入');
  }catch(e){if(model&&!root)release(model);if(!dead)console.warn('Golfer fallback',e)}
 }
 load();
 return {
  update(){
   if(!root||dead||!root.visible)return;
   try{
    golfer.updateMatrixWorld(true);
    for(const q of bones){
     q.upper.quaternion.copy(q.u);q.lower.quaternion.copy(q.l);q.upper.updateWorldMatrix(true,true);
     const a=q.upper.getWorldPosition(V()),b=q.lower.getWorldPosition(V()),c=q.palm.getWorldPosition(V()),target=clubRig.localToWorld(V(.06,-.46+q.side*.038,.24)),d=target.clone().sub(a),dist=d.length(),l1=a.distanceTo(b),l2=b.distanceTo(c);
     if(dist<1e-6||Math.min(l1,l2)<.03)throw Error('Invalid arm reach');
     d.normalize();const reach=clamp(dist,Math.abs(l1-l2)+.005,l1+l2-.005),along=(l1*l1-l2*l2+reach*reach)/(2*reach),out=V(q.side*.7,-.65,-.2).applyQuaternion(golfer.getWorldQuaternion(new T.Quaternion()));
     out.addScaledVector(d,-out.dot(d));if(out.lengthSq()<1e-5)out.copy(V(0,-1,0)).addScaledVector(d,d.y);out.normalize();
     const elbow=a.clone().addScaledVector(d,along).addScaledVector(out,Math.sqrt(Math.max(0,l1*l1-along*along)));boneAim(q.upper,q.lower,q.u,elbow);boneAim(q.lower,q.palm,q.l,target);
    }
    bodyFallback.visible=false;armFallback.visible=false;
   }catch(e){root.visible=false;bodyFallback.visible=true;armFallback.visible=true;onStatus?.('角色備援')}
  },
  dispose(){dead=true;ctrl.abort();if(root){root.removeFromParent();release(root);root=null}}
 };
}
