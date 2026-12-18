import * as T from 'three';
// Ambient migratory flocks with directional shadow casting and spatial call events. No collision bodies or network assets.
const PROFILES={
 maldives:{kind:'tern',span:.92,body:0xe7e9df,wing:0xdce5e3,tip:0x4a555a,count:9,alt:17,distance:65,speed:10,flap:3.1},
 heping:{kind:'gull',span:1.18,body:0xe7e8dd,wing:0xbac4c4,tip:0x42494f,count:8,alt:22,distance:76,speed:11,flap:2.25},
 central:{kind:'raptor',span:1.38,body:0x655143,wing:0x776551,tip:0x3d3936,count:5,alt:25,distance:82,speed:12,flap:1.65},
 alps:{kind:'alpine',span:1.48,body:0x665c50,wing:0x887963,tip:0x393936,count:5,alt:29,distance:92,speed:12,flap:1.5},
 ginza:{kind:'urban',span:.88,body:0x697581,wing:0x8d969e,tip:0x3e4952,count:9,alt:24,distance:86,speed:11,flap:3.4}
};
export function flockOffset(i,spacing,kind){
 if(!i)return {side:0,back:0};
 const row=Math.ceil(i/2),sign=i%2?1:-1;
 // Loose soaring groups rather than rigid V formations in mountains.
 return {side:sign*row*spacing*(kind==='raptor'||kind==='alpine'?1.4:.72),back:row*spacing*(kind==='urban'?.56:1)};
}
export function flightPoint(f,t){
 const u=t/f.duration,curve=Math.sin(u*Math.PI*2)*f.curve;
 return {x:f.x+f.dx*f.speed*t+f.rx*curve,z:f.z+f.dz*f.speed*t+f.rz*curve,y:f.y+Math.sin(u*Math.PI*2+.4)*1.2};
}
function wingGeometry(sign,p){
 // Tapered, swept airfoil, with separate dark primary feather tips.
 const v=[[0,0,.075],[.13,.045,.09],[.30,.015,.035],[.50,-.035,-.08],[.46,-.025,-.14],[.27,-.012,-.13],[.12,0,-.10],[0,0,-.07]];
 const g=new T.BufferGeometry(),positions=[],colors=[],base=new T.Color(p.wing),tip=new T.Color(p.tip);
 const center=[.17,.025,-.025];
 for(let i=0;i<v.length;i++){
  const q=v[i],r=v[(i+1)%v.length];
  for(const a of [center,q,r]){positions.push(a[0]*sign,a[1],a[2]);const c=base.clone().lerp(tip,Math.max(0,Math.min(1,(a[0]-.31)/.17)));colors.push(c.r,c.g,c.b)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
}
export function createMigratoryBirds(stage,{id,mobile=false,reduce=false,height,obstacles=()=>[],onCall=()=>{}}){
 const p=PROFILES[id]||PROFILES.heping,capacity=Math.min(p.count,mobile?7:11);
 const group=new T.Group();group.name='OR Golf / natural migratory birds';stage.add(group);
 const bodyMat=new T.MeshStandardMaterial({color:p.body,roughness:.84}),wingMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87});
 const bodyGeo=new T.SphereGeometry(1,10,7),wingR=wingGeometry(1,p),wingL=wingGeometry(-1,p);
 const tailGeo=new T.BufferGeometry();tailGeo.setAttribute('position',new T.Float32BufferAttribute([-.025,0,.02,.025,0,.02,.1,-.015,-.20,-.025,0,.02,.1,-.015,-.20,-.1,-.015,-.20],3));tailGeo.computeVertexNormals();
 const tailMat=new T.MeshStandardMaterial({color:p.tip,side:T.DoubleSide,roughness:.9});
 const make=(g,m)=>{const mesh=new T.InstancedMesh(g,m,capacity);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=false;group.add(mesh);return mesh};
 const body=make(bodyGeo,bodyMat),head=make(bodyGeo,bodyMat),left=make(wingL,wingMat),right=make(wingR,wingMat),tail=make(tailGeo,tailMat),parts=[body,head,left,right,tail];
 const root=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4(),view=new T.Vector3(),forward=new T.Vector3(),listenerRight=new T.Vector3(),delta=new T.Vector3();
 const seed=(id.charCodeAt(0)||1)*951;let serial=0,flight=null,elapsed=0,next=1.0,dead=false,activeHole=-1;
 function hide(){for(const mesh of parts)mesh.count=0}
 function reset(hole){activeHole=hole;flight=null;elapsed=0;next=1.0;hide()}
 function clearance(x,z,base,nearby){
  const h=height(x,z);let top=Number.isFinite(h)?h:base;
  for(const o of nearby)if(x>=o.minX-2&&x<=o.maxX+2&&z>=o.minZ-2&&z<=o.maxZ+2&&Number.isFinite(o.top))top=Math.max(top,o.top);
  return top;
 }
 function spawn(camera,anchor,weather,quality){
  if(weather==='night'||weather==='snow'||weather==='rain')return null;
  camera.getWorldDirection(forward);const n=Math.hypot(forward.x,forward.z);if(n<.2)return null;
  const fx=forward.x/n,fz=forward.z/n,rx=-fz,rz=fx;serial++;
  const sign=(serial+seed)%2?1:-1,closePass=serial%3===1&&id!=='ginza',distance=(closePass?Math.max(34,p.distance*.57):p.distance)+((serial*17+seed)%13)-6;
  const dx=rx*sign*.985+fx*.17,dz=rz*sign*.985+fz*.17;
  const duration=13+(serial%4),speed=p.speed,half=duration*speed*.5,curve=3+(serial%4);
  const count=Math.max(3,Math.min(capacity,quality==='eco'?5:capacity,weather==='mist'?4:capacity));
  const centerX=anchor.x+fx*distance,centerZ=anchor.z+fz*distance;
  const f={x:centerX-dx*half,z:centerZ-dz*half,dx,dz,rx:-dz,rz:dx,duration,speed,curve,y:anchor.y+(closePass?Math.max(11,p.alt*.58):p.alt),count,age:0,nextCall:duration*.34,calls:0};
  const nearby=obstacles().filter(o=>o.maxX>centerX-half-35&&o.minX<centerX+half+35&&o.maxZ>centerZ-half-35&&o.minZ<centerZ+half+35);
  // Sample the entire route and formation envelope once at spawn. The birds
  // do not snap up and down as the player or camera moves.
  let high=anchor.y-1;
  for(let t=0;t<=duration;t+=.45){
   const q=flightPoint(f,t);
   for(const offset of [-9,0,9])high=Math.max(high,clearance(q.x+f.rx*offset,q.z+f.rz*offset,anchor.y,nearby));
  }
  f.y=Math.max(f.y,high+(id==='ginza'?16:closePass?9:12));
  // On a tall ridge or skyscraper district, choose a later pass if the
  // complete flight would be invisible above the current camera.
  view.set(centerX,f.y,centerZ).project(camera);
  if(!Number.isFinite(view.y)||view.y>1.65)return null;
  return f;
 }
 function put(mesh,i,x,y,z,sx,sy,sz,rz=0,rx=0){
  part.position.set(x,y,z);part.scale.set(sx,sy,sz);part.rotation.set(rx,0,rz);part.updateMatrix();matrix.multiplyMatrices(root.matrix,part.matrix);mesh.setMatrixAt(i,matrix);
 }
 function update(dt,{camera,anchor,hole,weather,quality='auto',active=true}){
  if(dead)return;if(hole!==activeHole)reset(hole);
  if(!active)return;
  if(weather==='night'||weather==='rain'||weather==='snow'){flight=null;hide();next=elapsed+5;return}
  elapsed+=Math.min(.06,Math.max(0,dt));
  if(!flight){if(elapsed<next)return;flight=spawn(camera,anchor,weather,quality);if(!flight){next=elapsed+6;return}if(serial===1||next===1)flight.age=flight.duration*.27}
  const f=flight;f.age+=dt;if(f.age>f.duration+2){flight=null;hide();next=elapsed+15+(serial*13%21);return}
  const q=flightPoint(f,f.age),yaw=Math.atan2(f.dx,f.dz),spacing=2.0;
  if(f.age>=f.nextCall&&f.calls<3){f.calls++;f.nextCall=f.age+3.4+((serial+f.calls*7)%5)*.5;camera.updateMatrixWorld();listenerRight.setFromMatrixColumn(camera.matrixWorld,0).normalize();delta.set(q.x-camera.position.x,q.y-camera.position.y,q.z-camera.position.z);const distance=delta.length();if(distance>0)onCall({kind:p.kind,distance,pan:delta.dot(listenerRight)/distance,variation:Math.sin(serial*1.7+f.calls)*.075})}
  for(let i=0;i<f.count;i++){
   const o=flockOffset(i,spacing,p.kind),phase=i*1.71+serial*.3;
   const drift=Math.sin(f.age*.65+phase)*.38,scale=p.span*(.88+.16*((i*17%11)/10));
   const glide=p.flap<2?Math.sin(f.age*.65+phase)<.45:Math.sin(f.age*.8+phase)<-.62;
   const flap=reduce?0:glide?.065*Math.sin(f.age*2+phase):.52*Math.sin(f.age*p.flap*Math.PI*2+phase);
   const bank=.13*Math.sin(f.age*.62+phase*.25);
   root.position.set(q.x+f.rx*(o.side+drift)-f.dx*o.back,q.y+.32*Math.sin(f.age*1.4+phase)+i*.11,q.z+f.rz*(o.side+drift)-f.dz*o.back);
   root.rotation.set(.035*Math.sin(f.age+phase),yaw,bank,'YXZ');root.scale.setScalar(scale);root.updateMatrix();
   put(body,i,0,0,0,.071,.064,.18);
   put(head,i,0,.019,.17,.045,.047,.066);
   put(tail,i,0,0,-.12,1,1,1);
   put(right,i,.035,.008,.045,1,1,1,flap);
   put(left,i,-.035,.008,.045,1,1,1,-flap);
  }
  for(const mesh of parts){mesh.count=f.count;mesh.instanceMatrix.needsUpdate=true}
 }
 return {update,reset,dispose(){if(dead)return;dead=true;group.removeFromParent();for(const m of parts)m.dispose();for(const g of [bodyGeo,wingL,wingR,tailGeo])g.dispose();for(const m of [bodyMat,wingMat,tailMat])m.dispose()}};
}
