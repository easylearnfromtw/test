import {applyFish,installStudioLimbs,studioPigment} from './fish-studio-model.js?v=11.4';
import {normalize,color} from './studio-data.js?v=11.3';
// Build on the stock articulated rig. Only cosmetic geometry and materials change.
export function applyStudio(T,r,input){
 const p=normalize(input);if(p.species==='fish')return applyFish(T,r,p);const sk=color(p,'skin'),ha=color(p,'hairColor'),sh=color(p,'shirt'),pa=color(p,'pants'),ac=color(p,'accent'),iris=color(p,'eyeColor');
 const {head,pony,torso,legs,arms,root}=r;
 // Keep the pony joint alive for existing animation code, but remove its geometry.
 for(const child of [...head.children])if(child!==pony)head.remove(child);
 pony.clear();
 const ownedG=new Set(),ownedM=new Set(),mats=new Map();
 const mat=c=>{if(!mats.has(c)){const m=new T.MeshStandardMaterial({color:c,roughness:.78});mats.set(c,m);ownedM.add(m)}return mats.get(c)};
 const sphere=new T.SphereGeometry(1,40,28);ownedG.add(sphere);
 const mesh=(g,c,x,y,z,parent=head)=>{ownedG.add(g);const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m};
 const egg=(c,x,y,z,a,b,d,parent=head)=>{const m=mesh(sphere,c,x,y,z,parent);m.scale.set(a,b,d);return m};
 const line=(c,pts,radius)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),16,radius,8,false),c,0,0,0);
 const box=(c,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
 const shape=[[.211,.222,.190],[.185,.247,.181],[.205,.225,.185],[.179,.244,.177]][p.face];
 const [rx,ry,rz]=shape;
 if(p.face===2){const g=new T.SphereGeometry(1,48,32);const a=g.attributes.position;for(let i=0;i<a.count;i++){for(const [j,v] of [a.getX(i),a.getY(i),a.getZ(i)].entries()){const n=Math.sign(v)*Math.pow(Math.abs(v),.72);if(j===0)a.setX(i,n);if(j===1)a.setY(i,n);if(j===2)a.setZ(i,n)}}g.computeVertexNormals();const m=mesh(g,sk,0,0,0);m.scale.set(rx,ry,rz)}else if(p.face===3){const g=new T.SphereGeometry(1,48,32),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);a.setX(i,a.getX(i)*(y<0?1+y*.31:1))}g.computeVertexNormals();const m=mesh(g,sk,0,0,0);m.scale.set(rx,ry,rz)}else egg(sk,0,0,0,rx,ry,rz);
 // Separate pigment material for the main face; preserve original hair and face proportions.
 const faceMesh=head.children.find(n=>n.isMesh);if(faceMesh){const g=faceMesh.geometry.clone();ownedG.add(g);studioPigment(T,g,sk,(x,y,z)=>1+.055*y+.045*Math.max(0,z)-.035*Math.abs(x));const m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.7});ownedM.add(m);faceMesh.geometry=g;faceMesh.material=m}
 for(const s of [-1,1]){egg(sk,s*rx,-.025,0,.039,.065,.042);egg(new T.Color(sk).multiplyScalar(.88).getHex(),s*(rx+.021),-.027,.024,.015,.038,.011);egg(sk,s*(rx+.025),-.047,.027,.010,.016,.008)}
 const surface=(x,y)=>rz*Math.sqrt(Math.max(.08,1-(x/rx)**2-(y/ry)**2));
 const ex=.075*p.eyeSpacing,ey=.035+p.eyeHeight,ew=.044*p.eyeSize,eh=[.039,.029,.017,.027][p.eyes]*p.eyeSize;
 for(const s of [-1,1]){
  const x=s*ex,z=surface(x,ey);
  const e=egg('#fff8ee',x,ey,z-.002,ew,eh,.022);e.rotation.z=s*(p.eyes===3?-.24:p.eyes===1?.12:0);
  egg(new T.Color(iris).multiplyScalar(.64).getHex(),x,ey,z+.017,ew*.49,eh*.85,.009);egg(iris,x,ey,z+.020,ew*.43,eh*.76,.007);
  egg('#181721',x,ey,z+.025,ew*.24,eh*.48,.007);
  egg('#ffffff',x-.008,ey+.007,z+.031,.006,.006,.003);
  const by=ey+eh+.035+p.browHeight,bz=surface(x,by)+.012,bw=.043;
  line(ha,[[x-bw,by+s*(p.brow===1?-.016:0),bz],[x,by+(p.brow===1?.016:.004),bz+.006],[x+bw,by+s*(p.brow===1?.016:0),bz]],p.brow===2?.012:p.brow===3?.004:.007);
 }
 const ns=p.noseSize;egg(sk,0,-.035,rz+.012,[.025,.020,.037][p.nose]*ns,[.031,.058,.029][p.nose]*ns,.044*ns);
 const mw=.061*p.mouthSize,my=-.115,mz=surface(0,my)+.012;
 if(p.mouth===2){egg('#713d43',0,my-.007,mz,mw,.032,.014);egg('#fff7e8',0,my+.006,mz+.012,mw*.8,.009,.004)}
 else if(p.mouth===3){egg('#9c5659',0,my,mz,.027*p.mouthSize,.021,.012)}
 else line('#79474a',[[-mw,my+(p.mouth===0?.014:0),surface(-mw,my)+.009],[0,my-(p.mouth===0?.013:0),mz],[mw,my+(p.mouth===0?.014:0),surface(mw,my)+.009]],.008);
 if(p.beard===1){for(const s of [-1,1])egg(ha,s*.031,my+.027,mz,.033,.013,.011).rotation.z=s*.22}
 if(p.beard===2)egg(ha,0,-.178,surface(0,-.178),.045,.034,.019);
 if(p.beard===3){egg(ha,0,-.174,surface(0,-.174)-.01,.115,.051,.034);for(const s of [-1,1])egg(ha,s*.124,-.099,surface(s*.124,-.099),.033,.073,.025)}
 if(p.hair!==6){
  egg(ha,0,.094,-.042,rx*1.06,ry*.79,rz*1.04);
  if(p.hair===0){for(let i=0;i<7;i++){const x=(i-3)*.047;egg(ha,x,.192+Math.cos(x*7)*.02,.081,.048,.086,.105).rotation.z=-.22}}
  if(p.hair===1){egg(ha,-.052,.191,.105,.156,.083,.095).rotation.z=.38;egg(ha,.131,.117,.051,.071,.126,.103).rotation.z=-.28}
  if(p.hair===2){for(const s of [-1,1])egg(ha,s*.088,.175,.10,.094,.112,.087).rotation.z=s*.5}
  if(p.hair===3){egg(ha,0,.158,-.005,rx*.97,.082,rz*.96)}
  if(p.hair===4){for(const s of [-1,1])egg(ha,s*(rx*.88),-.018,-.052,.065,.255,.115);egg(ha,0,-.018,-.125,rx,.24,.073)}
  if(p.hair===5){for(let i=0;i<14;i++){const a=i*Math.PI*2/14;egg(ha,Math.cos(a)*rx*.77,.145+Math.sin(i*2.4)*.025,Math.sin(a)*rz*.76,.072,.085,.073)}egg(ha,0,.23,-.02,.104,.06,.11)}
 }
 if(p.glasses){const frame='#29303d';for(const s of [-1,1]){const x=s*ex,z=rz+.043;
  if(p.glasses===1||p.glasses===3){const m=mesh(new T.TorusGeometry(.052,.006,8,24),frame,x,ey,z);m.scale.y=.76}
  else{const w=.05,h=.036;line(frame,[[x-w,ey-h,z],[x-w,ey+h,z],[x+w,ey+h,z],[x+w,ey-h,z],[x-w,ey-h,z]],.006)}
  if(p.glasses===3)egg('#313b4d',x,ey,z-.004,.049,.037,.006);
  line(frame,[[x+s*.052,ey,z],[s*rx,ey,.035],[s*(rx+.01),ey,-.035]],.006);
 }line(frame,[[-ex+.052,ey,rz+.043],[0,ey+.007,rz+.051],[ex-.052,ey,rz+.043]],.005)}
 // Repaint stock clothing without changing shared materials or joints.
 const repaint=(g,main)=>g.traverse(n=>{if(!n.isMesh||!n.material?.color)return;const h=n.material.color.getHex();const c=h===0x7b7172?sk:h===0x171620?main:h===0xff3d24?ac:h===0xfaf6ef?ac:null;if(c)n.material=mat(c)});
 repaint(torso,sh);for(const a of arms){repaint(a.sleeve,sh);repaint(a.fore,sh);repaint(a.hand,sh)}for(const l of legs){repaint(l.thigh,pa);repaint(l.calf,pa);repaint(l.shoe,pa)}
 root.userData.orSportStudio=true;root.userData.orchidDispose=()=>{for(const g of ownedG)g.dispose();for(const m of ownedM)m.dispose()};
 for(const a of arms){a.sleeve.clear();a.fore.clear();egg(sk,0,-.015,0,.059,.075,.048,a.hand)}
 for(const l of legs){l.thigh.clear();l.calf.clear();egg(pa,0,.018,0,.096,.075,.093,l.shoe)}
 egg(sk,0,1.075,.015,.108,.17,.096,torso);
 const band=(c,pts,depth)=>{const m=mesh(new T.LatheGeometry(pts.map(([y,r])=>new T.Vector2(r,y)),40),c,0,0,0,torso);m.scale.z=depth;return m};
 band(sh,[[.970,.145],[1.005,.141],[1.020,.122],[1.024,.107]],.90);
 installStudioLimbs(T,r,{shoulderSeat:.255,armRadii:[.147,.154,.145,.139,.132,.112,.091,.074,.066],armPaint:u=>u>.85&&u<.92?ac:sh,armFold:.003,armFabric:'jersey',legFabric:'jersey',legRadii:[.19,.223,.216,.21,.235,.15,.098],legPaint:(u,a)=>Math.abs(Math.sin(a))<.065?ac:pa,legFold:.003});
}
