import * as T from 'three'
const V=(...args)=>new T.Vector3(...args),up=V(0,1,0)
const vec=(x,y,z=0)=>V(x,y,z)
const ink=0x171620,trim=0xfaf6ef,skin=0x7b7172,red=0xff3d24,hair=0x100e18
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const sphere=new T.SphereGeometry(1,16,12)
const sharedMaterials=new Map(),sharedGeometry=new Map()
function cachedGeometry(key,create){if(!sharedGeometry.has(key))sharedGeometry.set(key,create());return sharedGeometry.get(key)}
function mesh(p,g,c,x=0,y=0,z=0){
 if(!sharedMaterials.has(c))sharedMaterials.set(c,new T.MeshStandardMaterial({color:c,roughness:.74,side:T.DoubleSide}))
 const m=new T.Mesh(g,sharedMaterials.get(c))
 p.add(m);m.position.set(x,y,z);return m
}
function egg(p,c,x,y,z,w,h,d){
 let m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m
}
function form(p,c,points,depth=1){
 const m=mesh(p,cachedGeometry('lathe'+JSON.stringify(points),()=>new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),18)),c)
 m.scale.z=depth;return m
}
function strand(p,c,points,r){
 return mesh(p,cachedGeometry('tube'+JSON.stringify([points,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),12,r,6,false)),c)
}

export function applyCaiyisu(rig){const {torso,head,legs,arms}=rig;const root=rig.root||torso.parent.parent;
 const white=0xf0efed,beige=0xd9d3c8,face=0xc99d83,black=0x242124,blue=0x344c78;
 for(const g of [torso,head,...legs.flatMap(l=>[l.thigh,l.calf,l.shoe]),...arms.flatMap(a=>[a.sleeve,a.fore,a.hand])])g.clear();
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 form(torso,white,[[-.45,.32],[-.15,.34],[.25,.33],[.65,.38],[.85,.36],[.97,.13]],.76);
 box(torso,blue,0,.70,.275,.23,.48,.035);for(let j=-3;j<=3;j++)box(torso,0xe1e4eb,j*.032,.70,.296,.009,.45,.008);
 box(torso,0xa51f29,0,.64,.315,.085,.36,.025);egg(torso,0xa51f29,0,.84,.32,.065,.055,.025);
 for(const k of [-1,1]){const lap=box(torso,white,k*.15,.69,.32,.13,.48,.035);lap.rotation.z=k*.28;box(torso,0xe0dfdc,k*.22,.06,.255,.19,.18,.035)}
 for(let j=0;j<4;j++)egg(torso,0xc8c5bf,.035,.37-j*.17,.27,.022,.022,.012);
 form(head,face,[[-.23,.04],[-.19,.115],[-.08,.178],[.08,.19],[.19,.145],[.23,0]],1.03);
 egg(head,black,0,.15,-.055,.218,.18,.20);for(let j=0;j<12;j++){const a=j/11*Math.PI;egg(head,0x292629,Math.cos(a)*.16,.16+Math.sin(a)*.09,.045,.085,.115,.13).rotation.z=Math.cos(a)*.5}
 for(const k of [-1,1]){egg(head,face,k*.184,-.035,0,.037,.063,.035);egg(head,0xe7d8cc,k*.082,.015,.176,.052,.027,.016);egg(head,black,k*.082,.015,.192,.018,.019,.009);box(head,black,k*.082,.064,.181,.095,.018,.017);for(const yy of [-.027,.055])box(head,black,k*.085,yy,.208,.145,.012,.013);for(const xx of [-.071,.071])box(head,black,k*.085+xx,.014,.208,.012,.082,.013);box(head,black,k*.18,.022,.115,.012,.014,.18)}
 box(head,black,0,.024,.211,.035,.012,.012);egg(head,face,0,-.046,.192,.045,.063,.045);egg(head,0x94665b,0,-.135,.164,.065,.013,.012);
 for(const l of legs){form(l.thigh,beige,[[0,.17],[.4,.18],[.85,.16],[1,.14]],.9);form(l.calf,beige,[[0,.15],[.55,.145],[1,.11]],.92);egg(l.shoe,black,0,.015,.10,.14,.10,.25);egg(l.shoe,0x171717,0,-.05,.1,.15,.04,.26)}
 for(const a of arms){form(a.sleeve,white,[[0,.15],[.5,.15],[1,.12]]);form(a.fore,white,[[0,.13],[.65,.12],[1,.09]]);egg(a.hand,face,0,.045,0,.065,.10,.05);for(let j=-2;j<=2;j++)egg(a.hand,face,j*.025,.12,0,.016,.065,.023)}
 root.userData.orchidOutfit='caiyisu';
 
}
