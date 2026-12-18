import * as T from 'three';
// 張淑芬 / Zhang Shufen — photograph-informed micro-Q figure on OR SPORT's shared pose rig.
// Three-dimensional scalp, curled hair, translucent red rectangle glasses and embroidered lavender blouse.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SKIN=0xdbac95, SKINL=0xefc4a8, SHADOW=0xae7e69, HAIR=0x272528, HAIRLIGHT=0x444046;
const PURPLE=0xa973b9, PURPLELIGHT=0xc494ce, PURPLEDARK=0x86579d, PANTS=0xe4d5c6, SHOES=0xe1d5c6, RED=0x8f1c2a, GOLD=0xb9a17c;
const sphere=new T.SphereGeometry(1,36,28),cache=new Map(),materials=new Map();
const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.81,side:T.DoubleSide}));return materials.get(c)};
function geometry(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));p.add(m);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
function ell(p,c,x,y,z,rx,ry,rz){const o=mesh(p,sphere,c,x,y,z);o.scale.set(rx,ry,rz);return o}
function curve(p,c,pts,r=.004){if(pts.length<2)return null;return mesh(p,geometry('tube'+JSON.stringify([pts,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(14,pts.length*7),r,7,false)),c)}
function lathe(p,c,rings,d=1){const m=mesh(p,geometry('lathe'+JSON.stringify(rings),()=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),48)),c);m.scale.z=d;return m}
function panel(p,c,pts,z){const g=geometry('panel'+JSON.stringify(pts),()=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)s.lineTo(...pts[i]);s.closePath();return new T.ShapeGeometry(s)});const m=mesh(p,g,c);m.position.z=z;return m}
function deformTube(root,name,color,radii){const M=28,N=24,arr=new Float32Array((M+1)*(N+1)*3),idx=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));g.setIndex(idx);const m=mesh(root,g,color);m.name=name;m.frustumCulled=false;return {g,update(pts){const path=new T.CatmullRomCurve3(pts,false,'centripetal'),attr=g.attributes.position;for(let j=0;j<=M;j++){const u=j/M,p=path.getPoint(u),axis=path.getTangent(Math.max(.001,Math.min(.999,u)));let n=V(0,0,1).addScaledVector(axis,-axis.z);if(n.lengthSq()<.001)n=V(1,0,0).addScaledVector(axis,-axis.x);n.normalize();const binormal=new T.Vector3().crossVectors(axis,n).normalize(),s=Math.min(radii.length-2,Math.floor(u*(radii.length-1))),t=u*(radii.length-1)-s,r=T.MathUtils.lerp(radii[s],radii[s+1],t);for(let k=0;k<=N;k++){const theta=k/N*Math.PI*2,wrinkle=1+.015*Math.sin(theta*4+u*28)*Math.sin(Math.PI*u);const q=p.clone().addScaledVector(n,r*.93*wrinkle*Math.cos(theta)).addScaledVector(binormal,r*wrinkle*Math.sin(theta));attr.setXYZ(j*(N+1)+k,q.x,q.y,q.z)}}attr.needsUpdate=true;g.computeVertexNormals()}}}
function facePoint(x,y,z){const low=Math.max(0,-y-.1),width=1-.18*low,px=x*.243*width,py=y*.251-.014;let pz=z*.218-.018;if(z>0){const q=(xx,yy,rx,ry)=>Math.exp(-Math.pow((x-xx)/rx,2)-Math.pow((y-yy)/ry,2));pz+=z*(.019*q(0,-.46,.46,.26)+.015*q(.53,-.2,.3,.31)+.015*q(-.53,-.2,.3,.31)+.012*q(0,.36,.61,.45))}return V(px,py,pz)}
function modelFace(head){const fg=geometry('zhangshufen-face-v1',()=>{const g=new T.SphereGeometry(1,88,60),a=g.attributes.position;for(let i=0;i<a.count;i++){const q=facePoint(a.getX(i),a.getY(i),a.getZ(i));a.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g});mesh(head,fg,SKIN);
 for(const s of [-1,1]){ell(head,SKIN,s*.236,-.028,-.01,.044,.074,.036);ell(head,SHADOW,s*.255,-.032,.019,.016,.038,.008);ell(head,SKIN,s*.247,-.071,.022,.020,.032,.015);
 // almond eyes remain visible through true glass-free lenses
 ell(head,0xfff3e6,s*.092,.018,.204,.060,.019,.015);ell(head,0x392823,s*.094,.018,.217,.019,.017,.006);ell(head,0x17191b,s*.094,.018,.224,.011,.012,.004);
 curve(head,0x765347,[[s*.045,.021,.213],[s*.081,.034,.224],[s*.124,.029,.218],[s*.151,.014,.195]],.004);
 curve(head,0x554440,[[s*.039,.063,.213],[s*.083,.081,.224],[s*.126,.070,.206]],.008);
 curve(head,0xbd8e7b,[[s*.123,-.008,.210],[s*.159,-.016,.190],[s*.177,-.031,.167]],.0028);
 curve(head,0xbd8e7b,[[s*.050,-.038,.211],[s*.095,-.058,.217],[s*.141,-.058,.195]],.003);
 curve(head,0xbc8c7a,[[s*.105,-.088,.200],[s*.143,-.119,.173],[s*.163,-.157,.145]],.0035);
 }
 ell(head,SKIN,0,-.021,.214,.032,.058,.035);ell(head,SKIN,0,-.064,.241,.044,.027,.033);
 for(const s of [-1,1]){ell(head,SKIN,s*.026,-.073,.224,.023,.019,.025);ell(head,0x926052,s*.025,-.082,.240,.010,.005,.007)}
 // Open soft smile, subtle teeth, lips follow the curved cheeks.
 ell(head,0x744448,0,-.135,.198,.079,.031,.017);ell(head,0xf2e6db,0,-.132,.216,.060,.012,.008);
 curve(head,0xb26f6c,[[-.082,-.124,.201],[-.043,-.123,.217],[0,-.127,.224],[.043,-.123,.217],[.082,-.124,.201]],.006);
 curve(head,0xb77d76,[[-.078,-.149,.197],[0,-.158,.213],[.078,-.149,.197]],.008);
 // Bespoke red rectangular acetate frames. All rims follow the face curvature.
 for(const s of [-1,1]){const x=s*.099,y=.021,z=.249,w=.090,h=.060,pts=[
  [x-s*w,y+h,z-.018],[x+s*w,y+h,z-.018],[x+s*(w+.006),y-h*.77,z-.013],[x+s*(w-.015),y-h,z-.009],[x-s*(w-.012),y-h,z-.009],[x-s*w,y+h,z-.018]
 ];curve(head,RED,pts,.009);ell(head,0xb94948,x+s*w,y+h-.011,z-.018,.010,.010,.010);curve(head,RED,[[x+s*w,y+h-.012,z-.018],[s*.228,.05,.124],[s*.239,.006,-.038]],.008)}
 curve(head,RED,[[-.013,.060,.253],[0,.068,.259],[.013,.060,.253]],.011);
}
// Distinctive side-parted, voluminous grey-black short perm, curls sculpted as overlapping clumps.
function modelHair(head){const base=ell(head,HAIR,0,.132,-.038,.262,.219,.231);base.rotation.z=-.04;
 const top=ell(head,HAIR,0,.221,-.056,.235,.095,.170);
 let seed=167;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<116;j++){const a=rnd()*Math.PI*2,t=rnd(),theta=.20+t*1.83;const sa=Math.sin(theta),ca=Math.cos(theta);const px=Math.sin(a)*.252*sa,py=.135+.243*ca,pz=-.039+Math.cos(a)*.197*sa;const front=Math.cos(a);if(front>.60&&py<.157)continue;
 const radius=.019+rnd()*.026;const col=(j%9===0)?HAIRLIGHT:(j%5===0?0x39353a:HAIR);const curl=ell(head,col,px,py,pz,radius*1.12,radius*.79,radius*1.05);curl.rotation.y=a;curl.rotation.z=(rnd()-.5)*1.25}
 for(const s of [-1,1]){for(let j=0;j<13;j++){const a=j/12*Math.PI-.24;const x=s*(.211+.020*Math.sin(a)),y=.14-.12*j/12,z=.045-.17*j/12;ell(head,j%4?HAIR:HAIRLIGHT,x,y,z,.042,.058,.049).rotation.z=s*.26} }
 // A lifting bang across the right forehead, instead of a flat helmet.
 for(let j=0;j<11;j++){const t=j/10,x=-.185+t*.32;ell(head,j%4?HAIR:HAIRLIGHT,x,.252-.030*Math.sin(t*Math.PI),.085-.030*t,.052,.038,.060).rotation.z=-.35}
}
export function applyZhangshufen(rig){const {root,body,torso,head,arms,legs,pony}=rig;
 for(const part of [torso,head,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])part.clear();
 if(pony)pony.visible=false;
 head.position.y=1.17;head.scale.set(1.06,1.08,1.02);
 lathe(torso,SKIN,[[.80,.138],[.91,.120],[1.025,.111],[1.095,.119]],.9);
 // Loose V-neck purple blouse, natural rounded shoulder transition and fabric folds.
 lathe(torso,PURPLE,[[-.22,.290],[-.16,.318],[.14,.329],[.41,.350],[.66,.351],[.77,.336],[.84,.252],[.92,.161]],.90);
 const bib=panel(torso,PURPLELIGHT,[[-.145,.905],[0,.705],[.145,.905],[.120,.92],[0,.757],[-.120,.92]],.301);
 for(const s of [-1,1]){curve(torso,PURPLEDARK,[[s*.149,.904,.292],[s*.102,.831,.325],[0,.752,.324]],.006);for(let j=0;j<6;j++){const x=s*(.065+j*.025),y=.845-.028*(j%3);ell(torso,j%2?PURPLEDARK:PURPLELIGHT,x,y,.316,.004,.007,.003)}}
 // Neckline embroidery and cloth drape.
 for(let j=0;j<9;j++){const y=.62-j*.091;curve(torso,j%3===0?PURPLELIGHT:PURPLEDARK,[[-.26,y,.248],[-.08,y-.012,.289],[.12,y,.282],[.27,y-.016,.224]],.0017)}
 ell(torso,PURPLELIGHT,0,.739,.327,.017,.013,.007);
 modelFace(head);modelHair(head);
 const strips=[];
 for(const a of arms){const sleeve=deformTube(root,'ZhangShufen blouse sleeve '+a.s,PURPLE,[.115,.151,.151,.133,.100]);strips.push({a,sleeve});
 ell(a.hand,SKIN,0,.043,0,.067,.086,.046);
 for(let j=0;j<4;j++){const x=(j-1.5)*.029,len=[.067,.082,.078,.063][j];ell(a.hand,SKIN,x,.101+len*.21,0,.015,len*.53,.021)}ell(a.hand,SKIN,-a.s*.059,.063,.015,.019,.043,.026).rotation.z=a.s*.4;
 const cuff=lathe(a.fore,PURPLELIGHT,[[.88,.095],[.97,.084]],1);cuff.rotation.z=0;
 // Thin bracelet, not floating above sleeve.
 if(a.s===1)lathe(a.hand,GOLD,[[.005,.068],[.019,.068]],1);
 }
 for(const l of legs){const trouser=deformTube(root,'ZhangShufen cream trousers '+l.s,PANTS,[.159,.171,.148,.127,.107]);strips.push({l,trouser});
 ell(l.shoe,SHOES,0,.005,.111,.138,.092,.242);ell(l.shoe,0xc4b6a3,0,-.049,.105,.145,.031,.25);ell(l.shoe,0xf4e8d9,0,.045,.19,.129,.054,.110)}
 const oldDispose=root.userData.orchidDispose;
 root.userData.orchidDispose=()=>{strips.forEach(e=>(e.sleeve||e.trouser).g.dispose());oldDispose?.()};
 root.userData.caiyisuSync=()=>{for(const e of strips){if(e.a){const a=e.a,s=V(a.s*.254,.765,-.004).applyQuaternion(body.quaternion).add(body.position),shoulder=a.sleeve.position.clone().lerp(s,.33);e.sleeve.update([s,shoulder,a.fore.position,a.hand.position])}else{const l=e.l,hip=V(l.s*.165,.032,0).applyQuaternion(body.quaternion).add(body.position);e.trouser.update([hip,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='zhangshufen';root.userData.caiyisuSync();
}
