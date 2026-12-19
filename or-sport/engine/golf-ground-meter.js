
import * as T from 'three';
import {arcPoint,MAX_POWER} from './broadcast.js?v=124';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const NX=12,NZ=18;
const CLEARANCE=.075;
const blockedKind=new Set(['water','roof','jungle']);
export function sampleMeterPatch({cx,cz,rx,rz,fx,fz,width,depth,height,surface,blocked,ball,player}){
 const points=[];let lo=Infinity,hi=-Infinity;
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){
  const u=(i/NX-.5)*width,v=(j/NZ-.5)*depth,x=cx+rx*u+fx*v,z=cz+rz*u+fz*v;
  if(Math.hypot(x-ball.x,z-ball.z)<.42||Math.hypot(x-player.x,z-player.z)<.85||blocked(x,z)||blockedKind.has(surface(x,z)))return null;
  const y=height(x,z);if(!Number.isFinite(y))return null;lo=Math.min(lo,y);hi=Math.max(hi,y);
  if(i&&Math.abs(y-points.at(-1).y)>width/NX*.8+.015)return null;
  if(j&&Math.abs(y-points[(j-1)*(NX+1)+i].y)>depth/NZ*.8+.015)return null;
  points.push({x,y,z});
 }
 if(hi-lo>Math.max(width,depth)*.55)return null;
 // Detect sharp discontinuities hidden between tessellation vertices.
 let lift=CLEARANCE;
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
  const p=points[j*(NX+1)+i],q=points[j*(NX+1)+i+1],r=points[(j+1)*(NX+1)+i],t=points[(j+1)*(NX+1)+i+1];
  for(const [a,b] of [[p,q],[p,r],[q,r],[q,t],[r,t]]){
   const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
   if(blocked(x,z)||blockedKind.has(surface(x,z)))return null;
   const actual=height(x,z),delta=actual-(a.y+b.y)/2;
   if(!Number.isFinite(delta)||Math.abs(delta)>.085)return null;
   lift=Math.max(lift,CLEARANCE+delta);
  }
 }
 return {points,lift};
}
export function createGroundMeter(stage){
 const canvas=document.createElement('canvas');canvas.width=432;canvas.height=624;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Ground meter canvas unavailable');
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=4;
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((NX+1)*(NZ+1)*3),3).setUsage(T.DynamicDrawUsage),uv=[],idx=[];
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)uv.push(i/NX,1-j/NZ);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,c,b,b,c,d)}
 geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.02,depthTest:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false});
 const mesh=new T.Mesh(geo,mat);mesh.name='OR Golf · terrain-conforming power meter';mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=false;mesh.renderOrder=4;stage.add(mesh);
 let previousKey='',lastCheck=-Infinity,lastBallX=Infinity,lastBallZ=Infinity,lastRX=0,lastRZ=0,lastPlayerX=Infinity,lastPlayerZ=Infinity,lastCameraX=Infinity,lastCameraY=Infinity,lastCameraZ=Infinity,dead=false;
 const view=new T.Vector3();
 function paint({value,limit,mode,locked}){
  const key=[Math.round(value*200),Math.round(limit*100),mode,Math.round(locked*100)].join(':');if(key===previousKey)return;previousKey=key;
  ctx.setTransform(4,0,0,4,0,0);ctx.clearRect(0,0,108,156);
  const v=clamp(value,0,MAX_POWER),a=Math.PI*v/MAX_POWER;
  ctx.lineCap='round';ctx.lineJoin='round';
  const arc=(end,color,width)=>{ctx.beginPath();ctx.arc(24,78,60,Math.PI/2,Math.PI/2-end,true);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
  arc(Math.PI,'rgba(19,34,38,.78)',16);arc(Math.PI,'rgba(97,122,118,.48)',12);
  const grad=ctx.createLinearGradient(0,142,0,14);grad.addColorStop(0,'#61d5cb');grad.addColorStop(.5,'#d2f26b');grad.addColorStop(.82,'#ffb65c');grad.addColorStop(1,'#f36b58');
  if(a>0)arc(a,v>limit+.015?'#ff7059':grad,10);
  const dot=(p,r,fill,stroke,line=1)=>{ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}};
  ctx.textAlign='center';ctx.font='600 7.5px system-ui';ctx.fillStyle='#f0f8ed';
  for(let n=0;n<=5;n++){const p=arcPoint(n*.25),dx=p.x-24,dy=p.y-78;dot(p,1.9,'#fff');ctx.fillStyle='#f0f8ed';ctx.fillText(String(n*25),24+dx*.80,81+dy*.80)}
  dot(arcPoint(limit),5,'#26312e','#ffb270',2);
  if(mode==='return')dot(arcPoint(locked),6,null,'#f3d67f',2);
  const p=arcPoint(v);if(mode==='return'&&value<0){p.x-=Math.min(15,-value*55);p.y-=Math.min(5,-value*15)}
  dot(p,4.5,'#fff','#152a25',1.5);
  ctx.textAlign='left';ctx.font='900 18px system-ui';ctx.lineWidth=3;ctx.strokeStyle='rgba(15,29,27,.65)';ctx.fillStyle='#f0f8e8';const percent=Math.round((mode==='return'?locked:v)*100)+'%';ctx.strokeText(percent,8,75);ctx.fillText(percent,8,75);
  ctx.font='700 8px system-ui';const label=mode==='return'?(Math.abs(value)<=.055?'NOW!':value<0?'LATE':'TIMING'):mode==='rise'?'POWER':'MAX '+Math.round(limit*100)+'%';ctx.strokeText(label,8,88);ctx.fillStyle='#d3e7d7';ctx.fillText(label,8,88);
  tex.needsUpdate=true;
 }
 function hide(){mesh.visible=false;lastCheck=-Infinity}
 function update(opts){
  if(dead)return;
  const {ball,player,camera,height,surface,blocked,value,limit,mode,locked}=opts;
  camera.updateMatrixWorld(true);const e=camera.matrixWorld.elements,mag=Math.hypot(e[0],e[2]);if(mag<.01){hide();return}
  const rx=e[0]/mag,rz=e[2]/mag,fx=-rz,fz=rx;
  // In camera space +v points toward the viewer; canvas top faces into the course.
  const moved=Math.hypot(ball.x-lastBallX,ball.z-lastBallZ)>.045||Math.hypot(player.x-lastPlayerX,player.z-lastPlayerZ)>.10||Math.hypot(rx-lastRX,rz-lastRZ)>.055||Math.hypot(camera.position.x-lastCameraX,camera.position.y-lastCameraY,camera.position.z-lastCameraZ)>.16;
  const now=performance.now();
  if(moved||now-lastCheck>(mesh.visible?500:180)||!Number.isFinite(lastCheck)){
   lastCheck=now;lastBallX=ball.x;lastBallZ=ball.z;lastPlayerX=player.x;lastPlayerZ=player.z;lastRX=rx;lastRZ=rz;lastCameraX=camera.position.x;lastCameraY=camera.position.y;lastCameraZ=camera.position.z;
   let found=null;
   const bp=view.copy(ball).project(camera).x;
   // First choose readable ground on the right; search farther into the
   // scene before shrinking. A near-camera footprint can fall below the screen.
   const candidates=[[1.65,-.45],[1.75,0],[1.65,.65],[2.1,-.8],[1.4,-1.6],[2.15,.8],[2.6,-1.2],[1.25,-2.3],[2.6,.3],[1.75,-3],[3.1,-1.8],[1.05,-3.6],[3.4,-3],[2.1,-4.2],[.9,-4.8]];
   for(const size of [1,.85,.7,.56,.44]){
    const width=1.8*size,depth=2.85*size;
    for(const [right,near] of candidates){
     const cx=ball.x+rx*right+fx*near,cz=ball.z+rz*right+fz*near;
     if(blocked(cx,cz)||blockedKind.has(surface(cx,cz)))continue;
     const y=height(cx,cz);if(!Number.isFinite(y))continue;
     const center=view.set(cx,y+CLEARANCE,cz).project(camera);
     if(center.x<bp+.025||center.x>.90||center.y<-.88||center.y>.88||center.z< -1||center.z>1)continue;
     const patch=sampleMeterPatch({cx,cz,rx,rz,fx,fz,width,depth,height,surface,blocked,ball,player});if(!patch)continue;
     let inView=true;
     for(const k of [0,NX,NZ*(NX+1),patch.points.length-1]){
      const p=patch.points[k],v=view.set(p.x,p.y+patch.lift,p.z).project(camera);
      if(v.x<-.99||v.x>.99||v.y<-.99||v.y>.99||v.z< -1||v.z>1){inView=false;break}
     }
     if(!inView)continue;
     found={...patch,cx,cz,y};break;
    }
    if(found)break;
   }
   if(!found){mesh.visible=false;return}
   mesh.position.set(found.cx,found.y,found.cz);
   found.points.forEach((p,i)=>pos.setXYZ(i,p.x-found.cx,p.y-found.y+found.lift,p.z-found.cz));
   pos.needsUpdate=true;geo.computeBoundingSphere();mesh.visible=true;
  }
  if(mesh.visible)paint({value,limit,mode,locked});
  return mesh.visible;
 }
 return {update,hide,dispose(){if(dead)return;dead=true;mesh.removeFromParent();geo.dispose();mat.dispose();tex.dispose()}};
}
