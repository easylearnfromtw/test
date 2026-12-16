(()=>{
'use strict';
const KEY='orchidonWardrobeV1';
const preview='<img class="milkfrog-photo" src="milkfrog-preview.webp" width="632" height="1264" alt="奶蛙套裝" decoding="async">';
const original='<svg viewBox="0 0 110 132" aria-hidden="true"><circle cx="55" cy="23" r="12" fill="#83777b"/><path d="M43 20Q42 7 55 8Q69 8 68 22L61 17L48 22Z" fill="#252330"/><path d="M42 42L23 71M68 42L87 71" stroke="#252330" stroke-width="13" stroke-linecap="round"/><path d="M42 36Q55 32 68 36L74 76Q55 85 36 76Z" fill="#252330"/><path d="M44 76L35 114M65 76L76 114" stroke="#252330" stroke-width="16" stroke-linecap="round"/><path d="M39 58H71" stroke="#f35d50" stroke-width="4"/><path d="M26 120H41M69 120H84" stroke="#55505b" stroke-width="10" stroke-linecap="round"/></svg>';
const catalog={default:{name:'經典套裝',art:original},milkfrog:{name:'奶蛙套裝',art:preview,model:milkfrog}};
const valid=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(catalog,id);
let state={main:'default',backup:'default'},role='main',revision=0;
let laughStart=-Infinity;
function resetExpression(){laughStart=-Infinity}
function onPerfect(count){if(Number.isInteger(count)&&count>0&&count%3===0)laughStart=performance.now()}
function laughAmount(){const t=performance.now()-laughStart;if(t<0||t>=1700)return 0;const k=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};return k(t/140)*k((1700-t)/240)}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['main','backup'])if(valid(saved?.[k]))state[k]=saved[k]}catch{}
function selected(side){return state[side===0?'main':'backup']}
function choose(who,id){
 if((who!=='main'&&who!=='backup')||!valid(id))return false;
 if(state[who]!==id){state={...state,[who]:id};revision++}
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
 return true;
}
function snapshot(){return {main:state.main,backup:state.backup,revision}}
function applyModel(side,rig,egg){
 const id=selected(side),outfit=catalog[id],actor=rig.torso.parent.parent;
 if(outfit?.model)outfit.model(rig,egg);
 actor.userData.orchidOutfit=id;
 return id;
}
// Milk frog v9: one watertight smooth-union mesh, skinned over the original dance rig.
let milkfrogTemplate;
function milkfrog({torso,head,legs,arms},egg){
 const yellow=0xf1c84d,cream=0xffe6a1,olive=0x91834a,green=0xb3c887,black=0x171c17,mouth=0x79613e;
 const body=torso.parent,root=body.parent;
 torso.clear();head.clear();torso.scale.x=1;
 for(const {thigh,calf,shoe} of legs){thigh.clear();calf.clear();shoe.clear()}
 for(const {sleeve,fore,hand} of arms){sleeve.clear();fore.clear();hand.clear()}
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const mid=.37,height=1.08,depth=.88,N=10;
 function radius(u){const lower=(.81-.15*u)*Math.sqrt(Math.max(0,1-u*u));const dome=.625*Math.sqrt(Math.max(0,1-(Math.max(0,u-.43)/.57)**2));return mix(lower,dome,smooth((u-.12)/.31))}
 function radiusY(y){return radius(clamp((y-mid)/height,-1,1))}
 function front(y,x){const r=radiusY(y);return depth*Math.sqrt(Math.max(0,r*r-x*x))}
 const v=(x=0,y=0,z=0)=>body.position.clone().set(x,y,z);
 const shell=egg(torso,yellow,0,0,0,1,1,1),Sphere=shell.geometry.constructor,Attr=shell.geometry.attributes.position.constructor;
 const material=shell.material.clone(),gold=material.color.clone().setHex(yellow),belly=gold.clone().setHex(cream),dark=gold.clone().setHex(olive);
 const specs=[...arms.map(a=>({kind:'arm',s:a.s,rig:a})),...legs.map(a=>({kind:'leg',s:a.s,rig:a}))];
 function armPath(s,angle,yEnd){
  const points=[];
  for(let j=0;j<=N;j++){
   const t=j/N,y=mix(.74,yEnd,t),ang=angle*smooth(t);
   const r=radiusY(y),thick=limbR('arm',t);
   // Fuse only the upper shoulder. Beyond it, leave a real air gap
   // between the padded sleeve and the torso throughout the dance.
   const envelope=Math.max(radiusY(y-thick),r,radiusY(y+thick));
   const gap=.10+.045*smooth((t-.38)/.62);
   const outer=envelope+(thick+gap)/depth;
   const rr=mix(r*.55,outer,smooth(t/.48));
   points.push(v(s*rr*Math.cos(ang),y,depth*rr*Math.sin(ang)+.025));
  }
  return points;
 }
 function legPath(s,ankle,toe,knee){
  const a=v(s*.27,-.28,.015),b=v(s*.35,-.66,.035).lerp(knee,.35),c=ankle.clone().lerp(toe,.18),d=toe;
  b.x=s*clamp(s*b.x,.24,.76);b.y=clamp(b.y,-1.35,-.49);
  const points=[];
  for(let j=0;j<=N;j++){const t=j/N,k=1-t;points.push(a.clone().multiplyScalar(k*k*k).addScaledVector(b,3*k*k*t).addScaledVector(c,3*k*t*t).addScaledVector(d,t*t*t))}
  return points;
 }
 function limbR(kind,t){return kind==='arm'?mix(.285,.175,smooth((t-.23)/.77)):mix(.34,.185,smooth((t-.20)/.80))}
 const rest=specs.map(({kind,s})=>kind==='arm'?armPath(s,.36,-.38):legPath(s,v(s*.46,-1.43,.035),v(s*.51,-1.45,.28),v(s*.42,-.91,.08)));
 const profile=[];for(let j=0;j<=48;j++){const u=-Math.cos(Math.PI*j/48);profile.push([mid+height*u,radius(u)])}
 function torsoD(x,y,z){
  const rr=Math.hypot(x,z/depth),inside=y>=mid-height&&y<=mid+height&&rr<radiusY(y);
  let best=Infinity;
  // Signed radial-profile distance (in physical coordinates), including both rounded poles.
  for(let j=0;j<profile.length-1;j++){
   const [ay,ar]=profile[j],[by,br]=profile[j+1],dy=by-ay,dr=br-ar;
   const t=clamp(((y-ay)*dy+(rr-ar)*dr)/(dy*dy+dr*dr));
   const d=(y-ay-dy*t)**2+(rr-ar-dr*t)**2;if(d<best)best=d;
  }
  return (inside?-1:1)*Math.sqrt(best)*depth;
 }
 function nearPath(x,y,z,path,kind){
  let best=Infinity,seg=0,frac=0;
  for(let j=0;j<N;j++){
   const a=path[j],b=path[j+1],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
   const u=clamp(((x-a.x)*dx+(y-a.y)*dy+(z-a.z)*dz)/(dx*dx+dy*dy+dz*dz||1));
   const d=Math.hypot(x-a.x-u*dx,y-a.y-u*dy,z-a.z-u*dz)-limbR(kind,(j+u)/N);
   if(d<best){best=d;seg=j;frac=u}
  }
  return {d:best,seg,frac,t:(seg+frac)/N};
 }
 function union(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
 function field(x,y,z){
  let d=torsoD(x,y,z);
  for(let k=0;k<rest.length;k++){const hit=nearPath(x,y,z,rest[k],specs[k].kind);d=union(d,hit.d,specs[k].kind==='arm'?mix(.25,.025,smooth((hit.t-.18)/.30)):.30)}
  return d;
 }
 function build(){
  const step=.095,nx=41,ny=44,nz=29,x0=-1.90,y0=-2.10,z0=-1.14,plane=nx*ny,total=plane*nz;
  const samples=new Float32Array(total);
  const xyz=id=>{const iz=Math.floor(id/plane),r=id-iz*plane,iy=Math.floor(r/nx),ix=r-iy*nx;return [x0+ix*step,y0+iy*step,z0+iz*step]};
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)samples[x+nx*y+plane*z]=field(x0+x*step,y0+y*step,z0+z*step);
  const verts=[],indices=[],edges=new Map(),colors=[],weights=[],which=[],segments=[],fractions=[];
  function vertex(a,b){
   const lo=Math.min(a,b),hi=Math.max(a,b),key=lo*total+hi;
   if(edges.has(key))return edges.get(key);
   const pa=xyz(a),pb=xyz(b),f=clamp(samples[a]/(samples[a]-samples[b])),x=mix(pa[0],pb[0],f),y=mix(pa[1],pb[1],f),z=mix(pa[2],pb[2],f),i=verts.length/3;
   verts.push(x,y,z);edges.set(key,i);
   const td=torsoD(x,y,z);let best={d:Infinity},limb=0;
   for(let k=0;k<rest.length;k++){const r=nearPath(x,y,z,rest[k],specs[k].kind);if(r.d<best.d){best=r;limb=k}}
   const w=smooth((td-best.d+.10)/.30)*smooth(best.t/.30);
   which.push(limb);segments.push(best.seg);fractions.push(best.frac);weights.push(w);
   const patch=(Math.atan2(x,z)/1.13)**2+((y-.045)/.73)**2;
   const creamMix=(1-smooth((patch-.91)/.16))*(1-w),darkMix=w*smooth((best.t-.76)/.20);
   colors.push(mix(mix(gold.r,belly.r,creamMix),dark.r,darkMix),mix(mix(gold.g,belly.g,creamMix),dark.g,darkMix),mix(mix(gold.b,belly.b,creamMix),dark.b,darkMix));
   return i;
  }
  function tri(a,b,c,dir){
   if(a===b||b===c||c===a)return;
   const i=a*3,j=b*3,k=c*3,ux=verts[j]-verts[i],uy=verts[j+1]-verts[i+1],uz=verts[j+2]-verts[i+2],vx=verts[k]-verts[i],vy=verts[k+1]-verts[i+1],vz=verts[k+2]-verts[i+2];
   if((uy*vz-uz*vy)*dir[0]+(uz*vx-ux*vz)*dir[1]+(ux*vy-uy*vx)*dir[2]<0)indices.push(a,c,b);else indices.push(a,b,c);
  }
  const tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
   const id=x+nx*y+plane*z,cube=[id,id+1,id+1+nx,id+nx,id+plane,id+plane+1,id+plane+1+nx,id+plane+nx];
   let mask=0;for(let k=0;k<8;k++)if(samples[cube[k]]<0)mask|=1<<k;if(mask===0||mask===255)continue;
   for(const tet of tets){
    const ins=[],outs=[];for(const k of tet){const q=cube[k];(samples[q]<0?ins:outs).push(q)}
    if(!ins.length||!outs.length)continue;
    const dir=[0,0,0];
    for(const id of outs){const p=xyz(id);for(let k=0;k<3;k++)dir[k]+=p[k]/outs.length}
    for(const id of ins){const p=xyz(id);for(let k=0;k<3;k++)dir[k]-=p[k]/ins.length}
    if(ins.length===1){tri(...outs.map(b=>vertex(ins[0],b)),dir)}
    else if(outs.length===1){tri(...ins.map(a=>vertex(a,outs[0])),dir)}
    else{const a=vertex(ins[0],outs[0]),b=vertex(ins[0],outs[1]),c=vertex(ins[1],outs[0]),d=vertex(ins[1],outs[1]);tri(a,b,c,dir);tri(b,d,c,dir)}
   }
  }
  return {verts:new Float32Array(verts),colors:new Float32Array(colors),indices,weights:new Float32Array(weights),which:new Uint8Array(which),segments:new Uint8Array(segments),fractions:new Float32Array(fractions)};
 }
 const mesh=milkfrogTemplate||(milkfrogTemplate=build()),geometry=new Sphere(1,3,2);
 for(const k of Object.keys(geometry.attributes))geometry.deleteAttribute(k);
 geometry.setIndex(mesh.indices);geometry.setAttribute('position',new Attr(mesh.verts.slice(),3));geometry.setAttribute('color',new Attr(mesh.colors.slice(),3));geometry.computeVertexNormals();
 shell.geometry=geometry;material.color.setHex(0xffffff);material.vertexColors=true;material.roughness=.98;shell.material=material;shell.frustumCulled=false;
 root.userData.orchidDispose=()=>{geometry.dispose();material.dispose()};
 const eyeSets=[];
 for(const s of [-1,1]){
  const x=s*.246,y=1.12,z=front(y,x);
  const eye=egg(torso,green,x,y,z+.025,.122,.127,.064);eye.rotation.y=s*.39;
  const pupil=egg(torso,black,x+s*.020,y,z+.078,.074,.080,.031);pupil.rotation.y=s*.39;
  const shine=egg(torso,0xffffff,x+s*.020-.019,y+.029,z+.108,.015,.015,.009);
  const closed=egg(torso,mouth,x,y,z+.075,.096,.022,.026);closed.rotation.z=-s*.13;closed.rotation.y=s*.25;closed.visible=false;
  eyeSets.push({eye,pupil,shine,closed});
 }
 const neutral=egg(torso,mouth,0,.91,front(.91,0)+.014,.126,.010,.019);
 const grin=new head.constructor();torso.add(grin);grin.position.set(0,.915,front(.915,0)+.037);grin.visible=false;grin.userData.orchidLaughFace=true;
 egg(grin,mouth,0,0,0,.205,.158,.053);
 egg(grin,0x251918,0,.002,.022,.182,.137,.040);
 egg(grin,0xfff3d1,0,.083,.055,.121,.026,.014);
 egg(grin,0xb45b53,0,-.081,.052,.100,.037,.012);
 function updateExpression(){
  const k=laughAmount(),open=k>.025;
  neutral.visible=!open;grin.visible=open;grin.scale.set(1,.08+.92*k,1);
  for(const {eye,pupil,shine,closed} of eyeSets){
   eye.visible=pupil.visible=shine.visible=k<.76;closed.visible=k>=.76;
   eye.scale.y=.127*(1-.76*k);pupil.scale.y=.080*(1-.76*k);shine.scale.y=.015*(1-.76*k);
  }
 }
 const inv=body.quaternion.clone(),local=v(),p=v(),r0=v(),r1=v(),delta=v(),axisA=v(),axisB=v(),bound=v();
 const pos=geometry.attributes.position,normal=geometry.attributes.normal,restNormal=normal.array.slice(),updateWorld=root.updateMatrixWorld;
 const xyz=pos.array,nrm=normal.array;
 function toLocal(point){return point.clone().sub(body.position).applyQuaternion(inv)}
 root.updateMatrixWorld=function(force){
  updateExpression();
  let bottom=Infinity;
  // The torso alone remains above the floor even during the original fall pose.
  for(let j=0;j<profile.length;j++){const [y,r]=profile[j];for(let k=0;k<12;k++){const ang=k*Math.PI/6;bound.set(r*Math.cos(ang),y,r*depth*Math.sin(ang)).applyQuaternion(body.quaternion);bottom=Math.min(bottom,bound.y)}}
  body.position.y=Math.max(body.position.y,.04-bottom);
  inv.copy(body.quaternion).invert();
  const posed=specs.map(({kind,s,rig})=>{
   if(kind==='arm'){
    const h=toLocal(rig.hand.position),e=toLocal(rig.fore.position);
    const angle=clamp(Math.atan2(h.z/depth,Math.max(.18,s*h.x))*.75+Math.atan2(e.z/depth,Math.max(.18,s*e.x))*.25,-.20,.62);
    return armPath(s,angle,clamp(h.y*.78+e.y*.22-.10,-.54,.04));
   }
   const ankle=toLocal(rig.shoe.position),knee=toLocal(rig.calf.position);
   ankle.x=s*clamp(s*ankle.x,.30,1.12);ankle.y=clamp(ankle.y,-1.67,-.66);ankle.z=clamp(ankle.z,-.45,.60);
   const toe=ankle.clone().add(v(s*.035,-.025,.25));
   return legPath(s,ankle,toe,knee);
  });
  const transforms=rest.map((path,k)=>Array.from({length:N+1},(_,j)=>{
   const lo=Math.max(0,j-1),hi=Math.min(N,j+1);
   axisA.copy(path[hi]).sub(path[lo]).normalize();axisB.copy(posed[k][hi]).sub(posed[k][lo]).normalize();
   const q=body.quaternion.clone().identity();if(axisA.lengthSq()>.5&&axisB.lengthSq()>.5)q.setFromUnitVectors(axisA,axisB);
   return [q.x,q.y,q.z,q.w];
  }));
  const bq=body.quaternion,bx=bq.x,by=bq.y,bz=bq.z,bw=bq.w;
  const fx=2*(bx*by+bw*bz),fy=1-2*(bx*bx+bz*bz),fz=2*(by*bz-bw*bx);
  const floor=.035-body.position.y;
  for(let i=0,ix=0;i<pos.count;i++,ix+=3){
   const w=mesh.weights[i],ox=mesh.verts[ix],oy=mesh.verts[ix+1],oz=mesh.verts[ix+2];
   let x=ox,y=oy,z=oz,nx=restNormal[ix],ny=restNormal[ix+1],nz=restNormal[ix+2];
   if(w>.0001){
    const k=mesh.which[i],j=mesh.segments[i],f=mesh.fractions[i],a=rest[k][j],b=rest[k][j+1],c=posed[k][j],d=posed[k][j+1];
    const q0=transforms[k][j],q1=transforms[k][j+1],sign=q0[0]*q1[0]+q0[1]*q1[1]+q0[2]*q1[2]+q0[3]*q1[3]<0?-1:1;
    let qx=mix(q0[0],sign*q1[0],f),qy=mix(q0[1],sign*q1[1],f),qz=mix(q0[2],sign*q1[2],f),qw=mix(q0[3],sign*q1[3],f);
    const ql=1/Math.sqrt(qx*qx+qy*qy+qz*qz+qw*qw);qx*=ql;qy*=ql;qz*=ql;qw*=ql;
    const rx=ox-mix(a.x,b.x,f),ry=oy-mix(a.y,b.y,f),rz=oz-mix(a.z,b.z,f);
    const tx=2*(qy*rz-qz*ry),ty=2*(qz*rx-qx*rz),tz=2*(qx*ry-qy*rx);
    x=mix(ox,rx+qw*tx+qy*tz-qz*ty+mix(c.x,d.x,f),w);
    y=mix(oy,ry+qw*ty+qz*tx-qx*tz+mix(c.y,d.y,f),w);
    z=mix(oz,rz+qw*tz+qx*ty-qy*tx+mix(c.z,d.z,f),w);
    const ux=2*(qy*nz-qz*ny),uy=2*(qz*nx-qx*nz),uz=2*(qx*ny-qy*nx);
    nx+=w*(qw*ux+qy*uz-qz*uy);ny+=w*(qw*uy+qz*ux-qx*uz);nz+=w*(qw*uz+qx*uy-qy*ux);
   }
   const h=floor-(fx*x+fy*y+fz*z);
   if(h>0){x+=h*fx;y+=h*fy;z+=h*fz;const k=smooth(h/.10);nx=mix(nx,-fx,k);ny=mix(ny,-fy,k);nz=mix(nz,-fz,k)}
   xyz[ix]=x;xyz[ix+1]=y;xyz[ix+2]=z;
   const len=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nrm[ix]=nx*len;nrm[ix+1]=ny*len;nrm[ix+2]=nz*len;
  }
  pos.needsUpdate=true;normal.needsUpdate=true;return updateWorld.call(this,force);
 };
}

const root=document.getElementById('orchid-wardrobe');
if(root){
 const shirt='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 3 6 1 11l5 2 2-3v11h8V10l2 3 5-2-2-5-5-3a4 4 0 0 1-8 0Z"/></svg>';
 root.innerHTML='<button type="button" class="wardrobe-fab" aria-label="開啟衣櫥" aria-expanded="false" aria-controls="wardrobe-panel">'+shirt+'</button><div class="wardrobe-backdrop" hidden></div><section id="wardrobe-panel" role="dialog" aria-modal="true" aria-label="衣櫥" hidden><div class="wardrobe-heading"><h2>衣櫥</h2><button type="button" class="wardrobe-close" aria-label="關閉衣櫥">×</button></div><div class="wardrobe-tabs" role="group" aria-label="選擇舞者"><button type="button" data-role="main">主舞者</button><button type="button" data-role="backup">副舞者</button></div><div class="wardrobe-items" role="group" aria-label="選擇服裝"></div><p class="wardrobe-summary" role="status" aria-live="polite"></p><button type="button" class="wardrobe-done">完成</button></section>';
 const fab=root.querySelector('.wardrobe-fab'),panel=root.querySelector('#wardrobe-panel'),backdrop=root.querySelector('.wardrobe-backdrop'),items=root.querySelector('.wardrobe-items');
 items.innerHTML=Object.entries(catalog).map(([id,o])=>'<button type="button" data-outfit="'+id+'"><span class="wardrobe-art">'+o.art+'</span><strong>'+o.name+'</strong><small class="wardrobe-check"></small></button>').join('');
 function paint(){
  root.querySelector('.wardrobe-summary').textContent='主舞者：'+catalog[state.main].name+'　副舞者：'+catalog[state.backup].name;
  root.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===role)));
  items.querySelectorAll('[data-outfit]').forEach(b=>{const on=state[role]===b.dataset.outfit;b.setAttribute('aria-pressed',String(on));b.querySelector('.wardrobe-check').textContent=on?'✓ 已穿戴':'穿戴'});
 }
 function setOpen(open,restore=true){
  panel.hidden=!open;backdrop.hidden=!open;fab.setAttribute('aria-expanded',String(open));
  if(open){paint();root.querySelector('[data-role="'+role+'"]')?.focus({preventScroll:true})}else if(restore)fab.focus({preventScroll:true});
 }
 fab.onclick=()=>setOpen(panel.hidden);
 backdrop.onclick=()=>setOpen(false);
 root.querySelector('.wardrobe-close').onclick=()=>setOpen(false);
 root.querySelector('.wardrobe-done').onclick=()=>setOpen(false);
 root.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;paint()});
 items.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{if(choose(role,b.dataset.outfit))paint()});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();setOpen(false)}else if(e.key==='Tab'&&!panel.hidden){const buttons=[...panel.querySelectorAll('button')],first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 const main=root.closest('main');
 if(main&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(main.hidden)setOpen(false,false)}).observe(main,{attributes:true,attributeFilter:['hidden']});
 paint();
}
function frameShot(shot,aspect,spread){
 if(state.main==='default'&&state.backup==='default')return shot;
 // Keep the full stage in frame in every pose, including slide close-ups.
 const a=Math.max(.15,aspect),wide=(2*spread+3.35)/a;
 return {...shot,height:Math.max(shot.height,4.85,wide),target:1.70,elevation:Math.max(-.15,Math.min(1.55,shot.elevation))};
}
window.orchidWardrobe={selected,choose,snapshot,applyModel,frameShot,resetExpression,onPerfect};
})();