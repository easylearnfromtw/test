import * as T from 'three';
// Original miniature displays; purely decorative, not the playable simulation.
export const LIVE_IDS=['volley','golf','bowling','badminton','pickleball','tabletennis','basketball','fencing','rowing','sky','hunting','football','baseball','fishing','skating','tennis','judo','curling'];
export function addVenueDetail(v,K){
 const {M,box,ball,rod,V,ring,tree,sign}=K,{x,y,z,w,d,id}=v;
 const B=(a,b,c,W,H,D,m,rot=0)=>box(x+a,y+b,z+c,W,H,D,m,rot),P=(a,b,c)=>V(x+a,y+b,z+c);
 const bar=(a,b,r,m)=>rod(P(...a),P(...b),r,m);
 const seat=(a,b,c,rot=0)=>{B(a,b+.32,c,1.55,.16,.62,M.wood,rot);B(a,b+.61,c-.28,1.55,.38,.10,M.wall,rot);for(const side of [-1,1])B(a+side*.56,b+.13,c,.13,.26,.55,M.steel,rot)};
 const rack=(a,b,c,count=3)=>{B(a,b+.08,c,2.8,.16,.85,M.dark);for(const side of [-1,1])B(a+side*1.35,b+.75,c,.1,1.5,.75,M.steel);B(a,b+1.5,c,2.8,.12,.85,M.white);for(let i=0;i<count;i++)ball(x+a-1+i*2/Math.max(1,count-1),y+b+.36,z+c,.22,.22,.22,i%2?M.red:M.yellow)};
 const light=(a,b,c)=>{B(a,b,c,.85,.09,.32,M.light);B(a,b+.12,c,.95,.15,.43,M.steel)};
 const board=(a,b,c,code,sub)=>{B(a,b,c,5.3,1.8,.27,M.dark);sign(code,sub,v.color,x+a,y+b,z+c+.16,5.0,1.6)};
 // Unique details live in existing free side areas, not over playing surfaces.
 switch(id){
 case 'volley':for(const side of [-1,1]){seat(side*8,.9,12.8);rack(side*10,.9,-12,4)}board(0,4,-13,'COURT 01','VOLLEY');break;
 case 'golf':{B(-12,4.1,-7.7,5,.25,1.7,M.wood);for(let i=0;i<3;i++){const a=-13.8+i*1.8;B(a,4.9,-7.7,.50,1.5,.46,M.dark);bar([a,5.3,-7.7],[a+.25,6.15,-7.7],.035,M.steel)}break}
 case 'bowling':for(let i=0;i<7;i++){const a=(i-3)*3.9;B(a,.91,11.7,1.7,.24,.75,M.dark);B(a,1.08,12.0,1.5,.10,.55,M.wood);for(let j=0;j<3;j++)ball(x+a-.45+j*.45,y+1.27,z+12,.19,.19,.19,[M.red,M.yellow,M.blue][j])}for(const a of [-9,0,9])light(a,6.9,0);break;
 case 'badminton':for(const side of [-1,1]){seat(side*16,.85,9);rack(side*16,.85,-8,4)}board(0,3,-13.8,'COURT 02','SHUTTLE');break;
 case 'pickleball':for(const a of [-9,0,9]){seat(a,.85,11.7);B(a,1.12,-9.2,1.35,.4,.55,M.dark);B(a,1.45,-9.2,1.45,.2,.65,M.white)}break;
 case 'tabletennis':for(const side of [-1,1]){seat(side*12,.85,10);rack(side*12,.85,-10,4)}for(const a of [-6,6])light(a,6.9,0);break;
 case 'basketball':for(const side of [-1,1]){seat(side*6,1.85,8.6);rack(side*10,1.85,-8.6,4)}for(const a of [-9,9])B(a,3.25,11.7,2.7,.12,.48,M.light);break;
 case 'fencing':for(const a of [-12,12]){rack(a,.90,3.5,2);seat(a,.9,-3.5)}board(0,3.3,-4.2,'PISTE 01','ÉPÉE');break;
 case 'rowing':for(const a of [-23,23]){for(let i=0;i<4;i++){B(a,1.16,-9+i*6,.28,.20,.95,M.dark);bar([a,1.35,-9+i*6],[a,1.35,-6+i*6],.05,M.steel)}}board(0,6.0,-14,'REGATTA','START');break;
 case 'sky':for(let i=0;i<8;i++){const a=i*Math.PI/4;B(Math.cos(a)*10,.89,Math.sin(a)*10,1.2,.22,.38,M.light,a)}break;
 case 'hunting':for(const a of [-5,5]){seat(a,.72,-7.8);B(a,1.12,-6,1.6,.45,.55,M.wood)}break;
 case 'football':for(const side of [-1,1]){for(let i=0;i<7;i++)bar([-6+i*2,.85,side*13.8],[-6+i*2,3.35,side*13],.022,M.line);bar([-6,.85,side*13.8],[6,.85,side*13.8],.045,M.white);seat(side*12,.8,12);rack(side*13,.8,-11,3)}break;
 case 'baseball':for(const a of [-12,12]){B(a,1.05,9,6,.30,2.5,M.wood);B(a,2.7,9,6.5,.18,2.8,M.white);for(const t of [-2.9,2.9])bar([a+t,1.2,10],[a+t,2.65,10],.07,M.steel)}break;
 case 'fishing':for(const a of [-12,-4,4,12]){B(a+1.05,1.2,13,.55,.34,.55,M.dark);B(a+1.05,1.40,13,.6,.08,.6,M.white)}break;
 case 'skating':for(const side of [-1,1]){seat(side*15,.83,11.7);B(side*15,1.4,-10,1.2,1.15,.65,M.white)}break;
 case 'tennis':for(const a of [-10,10]){seat(a-4,.85,13.8);B(a+5,.99,-13.8,1.5,.4,.6,M.dark);B(a+5,1.25,-13.8,1.6,.09,.65,M.white)}break;
 case 'judo':for(const a of [-12,12]){seat(a,.86,10.6);B(a,1.28,-10.6,2.8,.8,.65,M.wood)}board(0,3.4,-11.8,'TATAMI','DOJO');break;
 case 'curling':for(const a of [-10,0,10]){B(a,.94,13.1,5,.15,1.2,M.dark);for(let i=0;i<3;i++)bar([a-1.5+i*1.5,1.05,13.1],[a-1.2+i*1.5,2.6,13.1],.045,M.steel)}break;
 }
}
export function createVenueLife(stage,venues,M,scale,heightScale,mobile){
 const geometries={ball:new T.SphereGeometry(1,12,8),box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,12)};
 const records=[],dummy=new T.Object3D(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
 const loop=(t,p)=>((t%p)+p)%p/p,osc=(t,p)=>Math.sin(t*tau/p);
 const arc=(t,p,a,b,h)=>{const u=loop(t,p);return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+4*h*u*(1-u),a[2]+(b[2]-a[2])*u]};
 const ping=(t,p,a,b,h)=>{const u=loop(t,p),q=u<.5?u*2:(1-u)*2;return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+4*h*q*(1-q),a[2]+(b[2]-a[2])*q]};
 for(const v of venues){
  const group=new T.Group();group.position.set(v.x,v.y*heightScale,v.z);group.scale.set(scale,heightScale,scale);stage.add(group);const parts=[];
  function part(g,m,size,sample){parts.push({g,m,size,sample})}
  function player(path,shirt,phase=0,skates=false){const body=(t)=>path(t),walk=t=>osc(t+phase,.78)*.13;part('ball',shirt,[.25,.39,.19],t=>{const p=body(t);return [p[0],p[1]+.93,p[2],0,0,walk(t)*.6]});part('ball',M.skin,[.16,.17,.16],t=>{const p=body(t);return[p[0],p[1]+1.46,p[2]]});for(const side of [-1,1]){part('box',M.dark,[.14,.57,.16],t=>{const p=body(t);return[p[0]+side*.13,p[1]+.33,p[2]+side*walk(t),0,walk(t)*side*2,0]});part('box',shirt,[.13,.43,.14],t=>{const p=body(t);return[p[0]+side*.34,p[1]+1.02,p[2]+side*walk(t),0,side*walk(t)*2,-side*.22]});if(skates)part('box',M.steel,[.12,.07,.36],t=>{const p=body(t);return[p[0]+side*.13,p[1]+.035,p[2]+side*walk(t)]})}}
  const b=(m,size,path)=>part('ball',m,size,path),p=(m,size,path)=>part('box',m,size,path);
  switch(v.id){
   case 'volley':b(M.white,[.24,.24,.24],t=>ping(t,4.3,[-4,2.7,-6],[4,2.7,6],3.1));player(t=>[-4+osc(t,4)*1.2,1.19,-6],M.red);player(t=>[4+osc(t+1,4)*1.2,1.19,6],M.blue,1);break;
   case 'golf':b(M.white,[.12,.12,.12],t=>arc(t,5.5,[-13,4.3,0],[0,3.7,0],5));break;
   case 'bowling':for(let i=0;i<3;i++)b([M.blue,M.red,M.yellow][i],[.26,.26,.26],t=>{const u=loop(t+i*1.1,4.8);return [(i-1)*3.9,1.13,7-15*u]});break;
   case 'badminton':b(M.white,[.13,.24,.13],t=>ping(t,3.4,[-7,2.5,-8],[-7,2.5,8],3.2));player(t=>[-7+osc(t,3.4),.83,8],M.blue);break;
   case 'pickleball':b(M.yellow,[.19,.19,.19],t=>ping(t,3.1,[-6,1.75,-7],[-6,1.75,7],1.35));break;
   case 'tabletennis':b(M.white,[.13,.13,.13],t=>ping(t,1.9,[-7,2.1,-7.8],[-7,2.1,-2.2],.7));break;
   case 'basketball':b(M.yellow,[.28,.28,.28],t=>arc(t,3.9,[0,3.25,0],[12.6,4.9,0],4.2));player(t=>[osc(t,4)*1.3,1.86,0],M.blue);break;
   case 'fencing':player(t=>[-2.6+osc(t,3)*.65,.94,0],M.white);player(t=>[2.6-osc(t,3)*.65,.94,0],M.blue);break;
   case 'rowing':for(let i=0;i<4;i++){const xx=-12+i*8,c=[M.blue,M.red,M.yellow,M.white][i],path=t=>[xx,1.08+.035*osc(t+i,1.4),osc(t+i*.4,13)*9];b(c,[.64,.23,3.5],path);b(M.dark,[.24,.36,.24],t=>{const a=path(t);return[a[0],a[1]+.35,a[2]]});for(const side of [-1,1])p(M.steel,[2.3,.055,.055],t=>{const a=path(t);return[a[0]+side*1.4,a[1]+.18,a[2],side*osc(t+i,1.1)*.55,0,0]})}break;
   case 'sky':b(M.light,[.34,.34,.34],t=>[osc(t,4)*1.5,3+loop(t,7)*19,0]);break;
   case 'hunting':{const path=t=>[-4+osc(t,9)*3,1.16,-2];b(M.wood,[.58,.35,.24],path);b(M.wood,[.2,.22,.19],t=>{const a=path(t);return[a[0]+.54,a[1]+.25,a[2]]});for(const side of [-1,1])p(M.wood,[.10,.55,.10],t=>{const a=path(t);return[a[0]+side*.32,.83,a[2],0,osc(t,1)*side*.2,0]});break}
   case 'football':b(M.white,[.23,.23,.23],t=>arc(t,4.5,[0,1,6],[osc(t,8)*3,1,-12],1.1));player(t=>[osc(t,4.8)*2,.8,5],M.blue);player(t=>[osc(t+1,4.8)*3,.8,-12],M.red);break;
   case 'baseball':b(M.white,[.14,.14,.14],t=>arc(t,3.9,[0,1.9,0],[0,1.7,9],.35));player(t=>[0,.91,0],M.red);player(t=>[1.4,.88,9],M.blue);break;
   case 'fishing':for(const x of [-11.5,-3.5,4.5,12.5])b(M.red,[.15,.20,.15],t=>[x,.77+.10*osc(t+x,2.3),4+.19*osc(t+x,3)]);break;
   case 'skating':for(let i=0;i<2;i++)player(t=>[Math.cos(t*.42+i*Math.PI)*10,1.04,Math.sin(t*.42+i*Math.PI)*7],i?M.red:M.blue,i,true);break;
   case 'tennis':b(M.yellow,[.17,.17,.17],t=>ping(t,3.4,[-10,1.6,-10],[-10,1.6,10],2));player(t=>[-10+osc(t,3.4)*1.4,1.01,10],M.white);break;
   case 'judo':player(t=>[-1.8+osc(t,3)*.45,.96,0],M.white);player(t=>[1.8-osc(t,3)*.45,.96,0],M.blue);break;
   case 'curling':part('cyl',M.dark,[.36,.22,.36],t=>[0,1.06,10-18*loop(t,7)]);p(M.red,[.34,.10,.14],t=>[0,1.23,10-18*loop(t,7)]);break;
  }
  const by=new Map();for(const q of parts){const key=q.g+':'+q.m.uuid;if(!by.has(key))by.set(key,[]);by.get(key).push(q)}const batches=[];for(const items of by.values()){const mesh=new T.InstancedMesh(geometries[items[0].g],items[0].m,items.length);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);batches.push({mesh,items})}records.push({id:v.id,group,batches,last:-Infinity,x:v.x,z:v.z,parts:parts.length})
 }
 function update(t,camera,selected,reduce=false,force=false){for(const r of records){const distance=Math.hypot(camera.position.x-r.x,camera.position.z-r.z),near=selected?.id===r.id||distance<(mobile?230:330);const interval=near?1/30:1/9;if(!force&&t-r.last<interval)continue;r.last=t;const tt=reduce?0:t;for(const {mesh,items} of r.batches){for(let i=0;i<items.length;i++){const q=items[i],a=q.sample(tt);dummy.position.set(a[0],a[1],a[2]);dummy.rotation.set(a[4]||0,a[3]||0,a[5]||0,'YXZ');dummy.scale.set(...q.size);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)}mesh.instanceMatrix.needsUpdate=true}}}
 return {update,stats:records.map(r=>({id:r.id,parts:r.parts,batches:r.batches.length}))}
}
