import * as T from 'three'
const V=(...args)=>new T.Vector3(...args),up=V(0,1,0)
const vec=(x,y,z=0)=>V(x,y,z)
const ink=0x171620,trim=0xfaf6ef,skin=0x7b7172,red=0xff3d24,hair=0x100e18
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const sphere=new T.SphereGeometry(1,32,24)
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
 const m=mesh(p,cachedGeometry('lathe'+JSON.stringify(points),()=>new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),32)),c)
 m.scale.z=depth;return m
}
function strand(p,c,points,r){
 return mesh(p,cachedGeometry('tube'+JSON.stringify([points,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),12,r,6,false)),c)
}


function shell(p,c,rings,opening,depth=1,thickness=.025){
 const key=JSON.stringify([rings,opening,depth,thickness]);
 const geo=cachedGeometry('cloth'+key,()=>{const pos=[],idx=[],N=40,L=rings.length;
 for(let layer=0;layer<2;layer++)for(let j=0;j<L;j++){const [y,rx,rz]=rings[j],gap=opening[j];for(let i=0;i<=N;i++){const a=gap+(Math.PI*2-2*gap)*i/N;const fold=1+.025*Math.cos(a*7+j*.7);pos.push(Math.sin(a)*(rx-layer*thickness)*fold,y,Math.cos(a)*(rz-layer*thickness)*depth*fold)}}
 const stride=N+1,off=L*stride;for(let l=0;l<2;l++)for(let j=0;j<L-1;j++)for(let i=0;i<N;i++){const a=l*off+j*stride+i,b=a+stride;idx.push(a,b,a+1,a+1,b,b+1)}
 for(let j=0;j<L-1;j++)for(const i of [0,N]){const a=j*stride+i,b=a+stride;idx.push(a,a+off,b,b,a+off,b+off)}
 for(const j of [0,L-1])for(let i=0;i<N;i++){const a=j*stride+i;idx.push(a,a+1,a+off,a+1,a+off+1,a+off)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g});return mesh(p,geo,c)
}
export function applyCaiyisu(rig){
 const {torso,head,legs,arms}=rig,root=rig.root||torso.parent.parent;
 const white=0xf5f5f5,lining=0xdadce1,beige=0xe6e2da,face=0xe0b49f,shadow=0xb78472,black=0x1a1a1a,blue=0x2f4c8f,red=0xc62828;
 for(const g of [torso,head,...legs.flatMap(l=>[l.thigh,l.calf,l.shoe]),...arms.flatMap(a=>[a.sleeve,a.fore,a.hand])])g.clear();if(rig.pony)rig.pony.visible=false;
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,cachedGeometry('box'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z);
 form(torso,face,[[.78,.15],[.94,.12],[1.09,.105]],.88);
 form(torso,blue,[[-.12,.26],[.18,.31],[.47,.30],[.72,.32],[.87,.30],[.96,.13]],.77);
 for(let j=-5;j<=5;j++)strand(torso,white,[[j*.043,.35,.24],[j*.043,.65,.25],[j*.025,.91,.19]],.006);
 const coat=group(torso);coat.name='Independent double-wall lab coat';
 shell(coat,white,[[-.08,.365,.29],[.13,.35,.285],[.40,.345,.28],[.68,.385,.29],[.84,.36,.26],[.96,.145,.14]],[.08,.07,.09,.36,.57,.58]);
 const tails=group(torso,0,.02,0);tails.name='Independent coat skirt';shell(tails,white,[[-.62,.41,.33],[-.43,.39,.31],[-.20,.365,.30],[.02,.355,.29]],[.23,.19,.12,.08]);
 for(const k of [-1,1]){
 const lap=box(coat,white,k*.155,.73,.275,.13,.40,.045);lap.rotation.z=k*.40;
 const collar=box(torso,white,k*.076,.91,.225,.12,.13,.025);collar.rotation.z=k*.42;
 box(coat,lining,k*.235,.12,.253,.19,.17,.023);box(coat,white,k*.235,.13,.27,.18,.15,.025);
 strand(coat,lining,[[k*.29,.20,.28],[k*.29,.06,.28],[k*.16,.06,.28]],.004);
 strand(tails,lining,[[k*.34,-.60,.13],[k*.32,-.32,.15],[k*.30,-.02,.15]],.004);
 }
 box(coat,white,-.22,.58,.26,.15,.10,.025);box(coat,blue,-.23,.64,.277,.08,.012,.005);
 box(coat,white,0,.08,-.293,.43,.075,.035);
 for(const k of [-1,1])egg(coat,lining,k*.16,.08,-.315,.019,.019,.009);
 const tie=group(torso,0,.83,.275);egg(tie,red,0,0,0,.052,.047,.026);const blade=box(tie,red,0,-.19,.012,.076,.31,.025);blade.rotation.z=.025;const tip=box(tie,red,0,-.35,.012,.053,.053,.024);tip.rotation.z=Math.PI/4;
 for(let j=0;j<4;j++)egg(coat,0xd2d0cb,.032,.42-j*.145,.30,.018,.018,.009);
 form(head,face,[[-.235,.035],[-.212,.092],[-.17,.132],[-.105,.166],[-.035,.182],[.055,.185],[.13,.173],[.20,.135],[.24,.055],[.25,0]],1.02);
 egg(head,face,0,-.17,.115,.105,.058,.065);
 egg(head,black,0,.15,-.065,.203,.155,.19);
 for(const k of [-1,1]){
 egg(head,black,k*.13,.18,.025,.105,.15,.145).rotation.z=-k*.35;
 for(let j=0;j<8;j++){const a=j/7;strand(head,j%3===0?0x343033:0x201e20,[[k*.045,.275-a*.04,.095],[k*(.12+a*.055),.28-a*.06,.06],[k*(.19+a*.01),.19-a*.07,.015],[k*.19,.10-a*.045,-.06]],.013)}
 egg(head,face,k*.184,-.045,-.005,.037,.067,.032);egg(head,shadow,k*.196,-.045,.012,.014,.039,.012);
 egg(head,face,k*.105,-.069,.144,.073,.060,.042);
 egg(head,0xe7d9d1,k*.081,.017,.174,.046,.021,.015);egg(head,0x4c342a,k*.081,.017,.189,.016,.017,.009);egg(head,black,k*.081,.017,.196,.008,.010,.004);
 strand(head,0x57423d,[[k*.035,.023,.185],[k*.08,.037,.194],[k*.128,.021,.177]],.006);
 strand(head,shadow,[[k*.04,-.011,.183],[k*.083,-.022,.185],[k*.13,-.006,.168]],.004);
 strand(head,0x51433f,[[k*.037,.069,.175],[k*.08,.081,.182],[k*.13,.066,.164]],.009);
 strand(head,shadow,[[k*.055,-.067,.196],[k*.085,-.102,.18],[k*.10,-.14,.157]],.0035);
 const x=k*.086,z=.211;strand(head,black,[[x-.065,.057,z],[x+.055,.057,z],[x+.071,.04,z],[x+.063,-.025,z],[x+.045,-.037,z],[x-.052,-.037,z],[x-.071,-.018,z],[x-.071,.04,z],[x-.065,.057,z]],.007);
 strand(head,black,[[k*.155,.035,.21],[k*.184,.035,.12],[k*.195,.012,-.025]],.007);
 }
 strand(head,black,[[-.018,.035,.212],[0,.043,.222],[.018,.035,.212]],.007);
 egg(head,face,0,-.023,.185,.035,.064,.040);egg(head,face,0,-.063,.218,.037,.028,.030);
 for(const k of [-1,1]){egg(head,face,k*.028,-.069,.198,.023,.019,.025);egg(head,0x81554b,k*.022,-.081,.218,.011,.006,.008)}
 egg(head,0xb27e72,0,-.132,.174,.052,.012,.016);egg(head,0xc08b7e,0,-.146,.173,.047,.011,.014);strand(head,0x81594e,[[-.052,-.137,.174],[0,-.139,.190],[.052,-.137,.174]],.003);
 for(let j=0;j<3;j++)strand(head,0xc39886,[[-.09,.105+j*.021,.159],[0,.109+j*.021,.178],[.09,.105+j*.021,.159]],.0025);
 for(const l of legs){
 form(l.thigh,beige,[[-.08,.15],[.15,.19],[.50,.18],[.85,.15],[1,.145]],.94);form(l.calf,beige,[[0,.145],[.35,.15],[.75,.13],[.93,.12],[1,.115]],.94);
 for(const g of [l.thigh,l.calf]){strand(g,0xc8c3ba,[[0,.08,.14],[.015,.45,.16],[0,.91,.13]],.004);for(let j=0;j<2;j++)strand(g,0xd5d0c7,[[-.10,.82+j*.07,.09],[0,.79+j*.07,.14],[.10,.84+j*.07,.09]],.004)}
 egg(l.shoe,black,0,.018,.105,.132,.095,.245);egg(l.shoe,0x111111,0,-.055,.105,.141,.035,.255);egg(l.shoe,0x272727,0,.045,.19,.125,.064,.13);for(let j=0;j<3;j++)strand(l.shoe,0x444444,[[-.05,.091,.02+j*.034],[0,.105,.03+j*.034],[.05,.091,.02+j*.034]],.006)
 }
 for(const a of arms){
 form(a.sleeve,face,[[0,.105],[.5,.10],[1,.085]]);form(a.fore,face,[[0,.085],[.6,.072],[1,.059]]);
 shell(a.sleeve,white,[[-.07,.151,.145],[.22,.154,.145],[.65,.139,.135],[1,.13,.13]],[0,0,0,0],1,.017);
 shell(a.fore,white,[[0,.134,.128],[.35,.129,.122],[.75,.112,.11],[.93,.104,.10]],[0,0,0,0],1,.015);
 form(a.fore,blue,[[.92,.087],[1,.084]]);for(let j=0;j<8;j++){const q=j*Math.PI/4;strand(a.fore,white,[[Math.sin(q)*.088,.92,Math.cos(q)*.088],[Math.sin(q)*.085,1,Math.cos(q)*.085]],.004)}
 egg(a.hand,face,0,.045,0,.063,.078,.039);
 for(let j=0;j<4;j++){const x=(j-1.5)*.029,len=[.075,.092,.088,.065][j];egg(a.hand,face,x,.105+len*.3,.004,.014,len*.53,.018);egg(a.hand,0xe7c1ae,x,.105+len*.65,.019,.010,.018,.005)}
 const thumb=egg(a.hand,face,-(a.s||1)*.061,.067,.013,.019,.047,.023);thumb.rotation.z=(a.s||1)*.48;
 }
 root.userData.orchidOutfit='caiyisu';root.userData.coatSkirt=tails;
}
