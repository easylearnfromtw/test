// Same Quaternius audience rig as BALL volleyball; reusable baked poses for mobile.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),key=n=>n.replace(/[^a-z0-9]/gi,'').toLowerCase();
function bounds(o){o.updateMatrixWorld(true);const b=new T.Box3();o.traverse(n=>{if(n.isSkinnedMesh){n.skeleton.update();n.computeBoundingBox();if(n.boundingBox)b.union(n.boundingBox.clone().applyMatrix4(n.matrixWorld));}});return b.isEmpty()?new T.Box3().setFromObject(o):b;}
function fit(o,h){const b=bounds(o);o.scale.multiplyScalar(h/Math.max(.01,b.max.y-b.min.y));const r=bounds(o);o.position.sub(V((r.min.x+r.max.x)/2,r.min.y,(r.min.z+r.max.z)/2));o.updateMatrixWorld(true);return o;}
function palette(p,i){const shirts=p.team<0?[0x274c79,0x497ca6,0xd8e0e8,0x202e3e]:[0x923f43,0xc1836c,0xe4dfd2,0x394f65],neutral=[0x6c8299,0xd6c7b2,0x6c8270,0x454857,0xb68175,0x54697b,0xd2d6d6,0x886b54];const shirt=(i%5===0?neutral:shirts)[i%(i%5===0?8:4)];return {Shirt:shirt,Shirt2:i%7===0?0xeae6d6:shirt,Pants:[0x30394a,0x53585d,0x516079,0x493e39][i%4],Shoes:0x30343e,Socks:0xe8e4db,Skin:[0xe3b494,0xc68e69,0xefc6a7,0xa97658][i%4],Hair:[0x28252a,0x4b352a,0x242a34,0x776251][i%4],Hair2:[0x28252a,0x4b352a,0x242a34,0x776251][i%4],Eyes:0x26262a};}
function rig(source,clip,time,standing=false){
 const o=fit(clone(source.scene),1.45),root=new T.Group();root.add(o);const mixer=new T.AnimationMixer(o);if(clip){mixer.clipAction(clip).play();mixer.setTime(cl(time,0,Math.max(0,clip.duration-.001)));}root.updateMatrixWorld(true);
 const bones={};o.traverse(n=>{if(n.isBone)bones[key(n.name)]=n;});const hip=bones.hips||bones.body;if(!hip)throw Error('Audience hips missing');const hp=hip.getWorldPosition(V()),kp=bones.lowerlegl?.getWorldPosition(V()),b=bounds(o);
 const facing=standing?1:(kp&&kp.z<hp.z?-1:1);o.position.x-=hp.x;o.position.z-=hp.z;o.position.y+=standing?-b.min.y:.34+.07-hp.y;root.rotation.y=facing<0?Math.PI:0;root.updateMatrixWorld(true);
 return {root,o,bones,mixer};
}
function aimBone(r,n,child,dir){if(!n?.parent||!child)return;n.parent.updateWorldMatrix(true,false);const local=dir.clone().applyQuaternion(n.parent.getWorldQuaternion(new T.Quaternion()).invert()).normalize(),axis=child.position.clone().normalize().applyQuaternion(n.quaternion);n.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(axis,local));n.updateWorldMatrix(false,true);}
function wave(r,variant){for(const s of ['l','r']){const a=r.bones['upperarm'+s],b=r.bones['lowerarm'+s],hand=r.bones['palm'+s],side=s==='l'?1:-1;aimBone(r,a,b,V(side*(variant===1?.35:.57),variant===1?.94:.72,.15));aimBone(r,b,hand,V(side*(variant===1?-.13:.22),.9,.25));}}
function bake(r){const parts=[];r.root.updateMatrixWorld(true);r.o.traverse(n=>{if(!n.isMesh)return;const src=n.geometry,p=src.attributes.position;if(!p)return;const geo=src.clone(),out=geo.attributes.position,pt=V();n.skeleton?.update();for(let i=0;i<p.count;i++){pt.fromBufferAttribute(p,i);if(n.isSkinnedMesh)n.applyBoneTransform(i,pt);pt.applyMatrix4(n.matrixWorld);out.setXYZ(i,pt.x,pt.y,pt.z);}out.needsUpdate=true;geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();const mats=Array.isArray(n.material)?n.material:[n.material],groups=geo.groups.length?geo.groups:[{start:0,count:geo.index?.count||p.count,materialIndex:0}];for(const g of groups){const part=geo.clone();part.clearGroups();part.setDrawRange(g.start,g.count);const m=mats[g.materialIndex]||mats[0];parts.push({geo:part,name:m.name,mat:new T.MeshStandardMaterial({color:0xffffff,roughness:.86,side:m.side})});}geo.dispose();});r.mixer.stopAllAction();return parts;}
export async function buildBowlingAudience(arena,people){
 const gltf=await new GLTFLoader().loadAsync(new URL('../ball/assets/athlete-quaternius.glb',import.meta.url).href),sit=gltf.animations.find(c=>/Man_Sitting$/i.test(c.name)),clap=gltf.animations.find(c=>/Man_Clapping$/i.test(c.name)),idle=gltf.animations.find(c=>/Man_Idle$/i.test(c.name));
 if(!sit)throw Error('Original volleyball sitting clip missing');
 const root=new T.Group();root.name='BOWLING / QUATERNIUS AUDIENCE';
 const mobile=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Five baked poses, shared by the entire crowd; no per-person skeleton on mobile.
 const sitting=rig(gltf,sit,.16),clapping=rig(gltf,clap||sit,(clap||sit).duration*.38,!!clap),raised=rig(gltf,idle||clap||null,.1,true),raised2=rig(gltf,idle||clap||null,.1,true);wave(raised,0);wave(raised2,1);
 const clapping2=rig(gltf,clap||sit,(clap||sit).duration*.67,!!clap);const poses=[sitting,clapping,raised,raised2,clapping2].map(r=>bake(r));
 const dummy=new T.Object3D(),color=new T.Color(),N=people.length,batches=poses.map(parts=>parts.map(p=>{const m=new T.InstancedMesh(p.geo,p.mat,N);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;m.count=0;root.add(m);return {...p,m};}));
 const props=new T.Group();root.add(props);
 const rodGeo=new T.CylinderGeometry(.024,.024,.32,7),flagGeo=new T.PlaneGeometry(.23,.15),phoneGeo=new T.BoxGeometry(.067,.115,.014),propMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.68,side:T.DoubleSide}),phoneMat=new T.MeshBasicMaterial({color:0xd1f1ff});
 const supporters=people.map((p,i)=>({p,i,type:i%17===0?'phone':i%11===0?'flag':i%7===0?'stick':null})).filter(p=>p.type);
 const stickMesh=new T.InstancedMesh(rodGeo,propMat,supporters.length),flagMesh=new T.InstancedMesh(flagGeo,propMat,supporters.length),phoneMesh=new T.InstancedMesh(phoneGeo,phoneMat,supporters.length);for(const m of [stickMesh,flagMesh,phoneMesh]){m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);props.add(m);}
 const palettes=people.map(palette);let clock=0,last=-10,cheerClock=20,energy=0;
 function cheer(v){energy=Math.max(energy,v);cheerClock=0;}
 function update(dt,active=false){clock+=dt;cheerClock+=dt;energy=Math.max(0,energy-dt*(active?.11:.35));if(clock-last<(mobile?.125:.083)&&dt!==0)return;last=clock;const counts=[0,0,0,0,0],propCounts={stick:0,flag:0,phone:0};const reactions=new Float32Array(N);
 for(let i=0;i<N;i++){const p=people[i],phase=i*2.39996,delay=p.row*.085+(i%9)*.024,e=cheerClock>delay?energy:0,threshold=.26+(i%11)*.058;reactions[i]=e;let pose=0;if(e>threshold){pose=e>.73&&i%3!==0?2+(Math.floor(clock*5+phase)%2):(Math.floor(clock*6+phase)%2?1:4);}else if(!reduced&&i%37===0&&Math.sin(clock*.8+phase)>.94)pose=1;
 const jump=(pose===2||pose===3)&&!reduced?.045+.045*Math.max(0,Math.sin(clock*8+phase)):0;dummy.position.set(p.x,p.y+jump,p.z);dummy.rotation.set(pose===0?.016*Math.sin(clock*1.7+phase):0,p.yaw+.035*Math.sin(clock*1.2+phase),0,'YXZ');dummy.scale.setScalar(p.scale);dummy.updateMatrix();const index=counts[pose]++;for(const b of batches[pose]){b.m.setMatrixAt(index,dummy.matrix);b.m.setColorAt(index,color.setHex(palettes[i][b.name]??0xc9c6bd));}}
 for(let k=0;k<5;k++)for(const b of batches[k]){b.m.count=counts[k];b.m.instanceMatrix.needsUpdate=true;if(b.m.instanceColor)b.m.instanceColor.needsUpdate=true;}
 for(const {p,i,type} of supporters){const e=reactions[i];if(e<.42)continue;const yaw=p.yaw,off=.23*Math.sin(clock*5+i),forward=.27,h=.93+(e>.75?.38:0);dummy.position.set(p.x+Math.cos(yaw)*off+Math.sin(yaw)*forward,p.y+h,p.z-Math.sin(yaw)*off+Math.cos(yaw)*forward);dummy.rotation.set(.15*Math.sin(clock*4+i),yaw,.4*Math.sin(clock*5+i));dummy.scale.setScalar(p.scale);dummy.updateMatrix();const m=type==='flag'?flagMesh:type==='phone'?phoneMesh:stickMesh,index=propCounts[type]++;m.setMatrixAt(index,dummy.matrix);if(type!=='phone')m.setColorAt(index,color.setHex(p.team<0?0x4f9be5:0xe59086));}
 for(const [type,m] of [['flag',flagMesh],['phone',phoneMesh],['stick',stickMesh]]){m.count=propCounts[type];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
 }
 update(0);arena.add(root);return {root,cheer,update,count:N};
}
