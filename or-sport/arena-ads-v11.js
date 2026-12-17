import * as T from 'three';
// OR-AD house creatives only. No external requests, tracking, rewarded clicks or real sponsors.
const CREATIVE=[['OR-SPORT','PLAY THE WORLD','#142e3e','#b9e3d1'],['ORCHID','SPORTS DIVISION','#264b50','#e4e9bd'],['SPORTS CITY','18 VENUES · ONE WORLD','#233c60','#c8e3ff'],['OR-AD','DISCOVER MORE SPORTS','#3c3d52','#f5d8a8']];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let palette=null,frameMat=null,boxGeo=null,planeGeo=null;
function resources(){if(palette)return;boxGeo=new T.BoxGeometry(1,1,1);planeGeo=new T.PlaneGeometry(1,1);frameMat=new T.MeshStandardMaterial({color:0x253a45,roughness:.58,metalness:.25});palette=CREATIVE.map(([title,sub,bg,fg],i)=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,1024,256);c.strokeStyle=fg;c.globalAlpha=.24;for(let j=0;j<8;j++){c.beginPath();c.moveTo(820+j*32,0);c.lineTo(650+j*32,256);c.stroke()}c.globalAlpha=1;c.fillStyle=fg;c.fillRect(24,24,7,208);c.font='800 76px system-ui';c.fillText(title,60,118);c.font='500 30px system-ui';c.fillText(sub,64,174);c.font='600 17px system-ui';c.fillText('OR-AD  /  HOUSE PROMOTION',64,220);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.FrontSide})})}
const registry=new WeakMap();
function build(parent,plans){resources();const root=new T.Group();root.name='OR-AD · house advertising';parent.add(root);const faces=[];for(let i=0;i<plans.length;i++){const p=plans[i],g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.rot||0;root.add(g);const frame=new T.Mesh(boxGeo,frameMat);frame.scale.set(p.w+.12,p.h+.12,.18);g.add(frame);for(const side of p.double?[-1,1]:[1]){const face=new T.Mesh(planeGeo,palette[i%palette.length]);face.position.z=side*.102;face.rotation.y=side===-1?Math.PI:0;face.scale.set(p.w,p.h,1);g.add(face);faces.push({face,offset:i%palette.length})}if(p.post){for(const side of [-1,1]){const pole=new T.Mesh(boxGeo,frameMat);pole.scale.set(.16,p.post,.16);pole.position.set(side*p.w*.37,-p.h/2-p.post/2,0);g.add(pole)}}}return {root,faces,last:-1}}
export function updateAdWalls(state,time){if(!state||reduced)return;const phase=Math.floor(time/9);if(phase===state.last)return;state.last=phase;for(const a of state.faces)a.face.material=palette[(phase+a.offset)%palette.length]}
const P=(x,y,z,w,h,rot=0,post=0,double=false)=>({x,y,z,w,h,rot,post,double});
export function addCampusAdWalls(stage,venues,scale,heightScale){const plans=[];for(const v of venues){const a=v.w*scale/2,b=v.d*scale/2;const dir=v.zone==='north'?-1:1;plans.push(P(v.x-a*.55,3.2,v.z+dir*(b+6),7.4,2.0,dir===-1?Math.PI:0,2.2,true));plans.push(P(v.x+a*.55,1.5+v.y*heightScale,v.z+b*.78,4.8,1.0,0,.8,true))}for(const [x,z,rot] of [[-62,43,0],[62,43,0],[-235,160,Math.PI/2],[185,-164,-Math.PI/2]])plans.push(P(x,5.4,z,13,3.25,rot,3.7,true));return build(stage,plans)}
export function arenaAdPlans(id,options={}){switch(id){
case 'bowling':return [P(-10,5.8,-18.9,5.5,1.35),P(10,5.8,-18.9,5.5,1.35),P(-12.9,2.2,10,5,1.1,Math.PI/2)];
case 'basketball':return [P(-9,1,-6,4.8,1.1,Math.PI/2,.4),P(9,1,-6,4.8,1.1,-Math.PI/2,.4),P(6,3,-13.5,4.4,1.1)];
case 'badminton':case 'pickleball':return [P(-4.6,1,-3,4,1.0,Math.PI/2,.4),P(4.6,1,3,4,1.0,-Math.PI/2,.4),P(0,1.25,-9,5,1.25,0,.55)];
case 'tabletennis':return options.villa!==false?[P(-2.25,.68,-1.95,1.7,.42,Math.PI/2,.25),P(2.25,.68,1.95,1.7,.42,-Math.PI/2,.25)]:[P(-3,.82,0,2.2,.54,Math.PI/2,.4),P(3,.82,0,2.2,.54,-Math.PI/2,.4)];
case 'fencing':return [P(0,2.6,-3.5,6,1.1,0,.5),P(-10,1.3,2.6,4,1,Math.PI,.6)];
case 'rowing':return [P(-12.8,1.6,-10,5.5,1.2,Math.PI/2,.8),P(12.8,1.6,-48,5.5,1.2,-Math.PI/2,.8),P(-12.8,1.6,-160,5.5,1.2,Math.PI/2,.8)];
case 'sky':return [P(-4.8,-3.3,-11,3.8,.85),P(4.8,-3.3,-11,3.8,.85)];
case 'hunting':return [P(-10,1.7,-9,4,1.1,0,1),P(10,1.7,-9,4,1.1,0,1)];
case 'football':return [P(-8.8,1,-5,4.8,1,Math.PI/2,.4),P(8.8,1,-5,4.8,1,-Math.PI/2,.4),P(0,1.2,-11.2,5.5,1.1,0,.6)];
case 'baseball':return [P(-13,1.8,-15,5,1.25,0,.8),P(13,1.8,-15,5,1.25,0,.8)];
case 'fishing':return [P(-9,1.65,12,4,1,Math.PI,.8),P(9,1.65,12,4,1,Math.PI,.8)];
case 'skating':return [P(-7.75,1.8,-10,5,1,Math.PI/2,.4),P(7.75,1.8,-45,5,1,-Math.PI/2,.4),P(-7.75,1.8,-85,5,1,Math.PI/2,.4)];
case 'tennis':return [P(-7.5,1,-5,4.8,1,Math.PI/2,.4),P(7.5,1,5,4.8,1,-Math.PI/2,.4),P(0,1.2,-13,5,1.1,0,.5)];
case 'judo':return [P(-7.3,1,-3,3.6,1,Math.PI/2,.4),P(7.3,1,3,3.6,1,-Math.PI/2,.4),P(0,1.25,-7,4.5,1.1,0,.5)];
case 'curling':return [P(-6,1,-6,4,1,Math.PI/2,.4),P(6,1,-12,4,1,-Math.PI/2,.4)];
case 'volley':return [P(-11,1.4,7,4.5,1.05,Math.PI/2,.7),P(11,1.4,7,4.5,1.05,-Math.PI/2,.7)];
case 'golf':return [P(-1,2,0,4,1.1,0,1.35)];default:return []}}
export function syncArenaAds(scene,id,time,options={}){let r=registry.get(scene);if(!r){r=build(scene,arenaAdPlans(id,options));registry.set(scene,r)}if(id==='golf'&&options.tee&&options.ground){const [x,z]=options.tee;const cup=options.cup||[x,z-1],dx=cup[0]-x,dz=cup[1]-z,L=Math.max(1,Math.hypot(dx,dz)),nx=dx/L,nz=dz/L;const px=x-nz*10-nx*3,pz=z+nx*10-nz*3;r.root.position.set(px,options.ground(px,pz),pz);r.root.rotation.y=Math.atan2(-nx,-nz)}updateAdWalls(r,time);return r}
