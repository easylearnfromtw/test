(()=>{
'use strict';
const KEY='orchidonWardrobeV1';
const assetBase=new URL('.',document.currentScript?.src||location.href);
const themes={
 bunny:{name:'雲朵兔',base:0xe6dce9,belly:0xfff3f0,tip:0xc9adc9,eye:0xa88b9e,accent:0xe7aebd},
 bear:{name:'焦糖熊',base:0xbc9271,belly:0xf2dcc0,tip:0x95705b,eye:0x926a53,accent:0xe2b99a},
 cat:{name:'霧藍貓',base:0x92aebd,belly:0xe8f0f0,tip:0x697f92,eye:0xc5d8bc,accent:0xdcaeae},
 penguin:{name:'奶霜企鵝',base:0x697787,belly:0xfff7e5,tip:0xd8a16a,eye:0xb4c2cf,accent:0xe7af70},
 panda:{name:'竹林熊貓',base:0xe6e6df,belly:0xfff9ed,tip:0x4f535d,eye:0x454650,accent:0xa4b69a},
 space:{name:'星際布偶',base:0xaaa0c7,belly:0xe8e3f5,tip:0x756d99,eye:0x9bd6d6,accent:0xf3d598}
};
function portraitArt(id,name){
 const palette={default:['#474354','#bd958b'],milkfrog:['#e6c64e','#f8e3a1'],bunny:['#dbbfdb','#f3dce9'],bear:['#ba906d','#e9c7a7'],cat:['#92aebd','#d8e7ef'],penguin:['#647991','#e6ebf0'],panda:['#6a7477','#e1e5df'],space:['#aaa0c7','#e1d8f0'],ace:['#303b62','#b9d9f8'],dailuwei:['#36303a','#dfb18f'],lebronbron:['#b77642','#d7ae77'],duduman:['#f2d54a','#fff3b8']};
 const [b,c]=palette[id]||palette.default;
 const thumb='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="110" rx="28" ry="4" fill="#655c7430"/><path d="M37 85Q18 66 28 49L42 39H78L92 49Q102 66 83 85L78 104H64L60 92L56 104H42Z" fill="'+b+'"/><ellipse cx="60" cy="37" rx="24" ry="27" fill="'+c+'"/><ellipse cx="51" cy="35" rx="3" ry="5" fill="#49434c"/><ellipse cx="69" cy="35" rx="3" ry="5" fill="#49434c"/></svg>';
 const high=id==='milkfrog'?'milkfrog-preview.webp?v=cutout1':id+'-portrait.webp?v='+(id==='dailuwei'?'skin1':id==='duduman'?'2':'studio2');
 const tiny=window.orchidPortraitThumbs?.[id]||'data:image/svg+xml,'+encodeURIComponent(thumb);
 return '<span class="costume-studio" data-look="'+id+'" style="--portrait-thumb:url(&quot;'+tiny+'&quot;)"><img class="costume-portrait portrait-base" src="'+tiny+'" data-sharp="'+high+'" alt="'+name+'" decoding="async"></span>';
}
const catalog={
 default:{name:'經典套裝',art:portraitArt('default','經典套裝')},
 milkfrog:{name:'奶蛙套裝',art:portraitArt('milkfrog','奶蛙套裝'),model:milkfrog}
};
for(const [id,t] of Object.entries(themes))catalog[id]={name:t.name,art:portraitArt(id,t.name),price:window.orchidProgress?.prices[id]||0,model:(rig,egg)=>milkfrog(rig,egg,{...t,kind:id})};
catalog.banana={name:'黃子蕉',art:"<svg class=\"banana-photo\" viewBox=\"0 0 384 384\" role=\"img\" aria-label=\"黃子蕉，兩隻短手與兩隻短腳\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"hzjPeel\" x1=\"0\" y1=\".15\" x2=\"1\" y2=\".8\" gradientUnits=\"objectBoundingBox\"><stop stop-color=\"#a18b19\"/><stop offset=\".22\" stop-color=\"#d8c326\"/><stop offset=\".53\" stop-color=\"#f5e44c\"/><stop offset=\".79\" stop-color=\"#dfc626\"/><stop offset=\"1\" stop-color=\"#a28a1b\"/></linearGradient><radialGradient id=\"hzjFur\"><stop stop-color=\"#cdbda7\"/><stop offset=\"1\" stop-color=\"#97846b\"/></radialGradient><linearGradient id=\"hzjStem\"><stop stop-color=\"#80663b\"/><stop offset=\"1\" stop-color=\"#48391b\"/></linearGradient><clipPath id=\"hzjFaceClip\"><path d=\"M136 162C137 123 170 108 199 113C231 119 254 136 254 165C254 191 226 210 202 219C181 221 139 193 136 162Z\"/></clipPath></defs><ellipse cx=\"194\" cy=\"347\" rx=\"79\" ry=\"8\" fill=\"#52462c\" opacity=\".10\"/><g fill=\"url(#hzjFur)\" stroke=\"#9c8a6d\" stroke-width=\"1.7\" stroke-linejoin=\"round\"><path d=\"M153 302Q143 313 145 328Q139 340 155 342L171 342Q181 338 175 329L177 306Z\"/><path d=\"M214 306L216 329Q210 339 223 342L239 342Q251 339 244 328Q246 314 237 302Z\"/><path d=\"M132 246Q117 252 107 268Q100 282 107 288Q114 292 120 282L145 265Z\"/><path d=\"M255 246Q270 252 280 268Q287 282 280 288Q273 292 267 282L242 265Z\"/></g><path d=\"M178 70L164 31Q163 23 179 22Q188 21 190 28L199 69Z\" fill=\"url(#hzjStem)\" stroke=\"#5a4727\" stroke-width=\"2\"/><ellipse cx=\"176\" cy=\"25\" rx=\"12\" ry=\"5\" fill=\"#9d8150\"/><path d=\"M184 63C221 62 262 101 273 156C288 223 263 297 221 319C196 333 153 318 133 291C105 253 112 203 117 160C122 112 142 72 184 63Z\" fill=\"url(#hzjPeel)\" stroke=\"#8d791b\" stroke-width=\"2.2\"/><path d=\"M164 77C142 122 133 184 138 238Q141 279 165 303\" fill=\"none\" stroke=\"#bca21d\" stroke-width=\"7\" opacity=\".60\" stroke-linecap=\"round\"/><path d=\"M218 83C260 135 269 216 245 270Q229 306 207 315\" fill=\"none\" stroke=\"#b49b20\" stroke-width=\"5\" opacity=\".65\" stroke-linecap=\"round\"/><path d=\"M176 83C162 101 159 113 157 124M178 235Q163 283 186 301\" fill=\"none\" stroke=\"#fff1a1\" stroke-width=\"8\" opacity=\".43\" stroke-linecap=\"round\"/><path d=\"M150 298Q171 322 201 316Q220 314 225 311Q219 330 193 329Q163 326 150 298Z\" fill=\"#7b6525\" opacity=\".8\"/><path d=\"M136 162C137 123 170 108 199 113C231 119 254 136 254 165C254 191 226 210 202 219C181 221 139 193 136 162Z\" fill=\"#a89b89\" stroke=\"#b69d23\" stroke-width=\"6\"/><image href=\"banana-face.webp\" x=\"130\" y=\"107\" width=\"130\" height=\"120\" preserveAspectRatio=\"xMidYMid slice\" clip-path=\"url(#hzjFaceClip)\"/><path d=\"M136 162C137 123 170 108 199 113C231 119 254 136 254 165C254 191 226 210 202 219C181 221 139 193 136 162Z\" fill=\"none\" stroke=\"#d3b92a\" stroke-width=\"3\"/><g stroke=\"#99886f\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\".6\"><path d=\"M154 339l1-4M163 340l1-4M225 339l1-4M234 340l-1-4\"/></g></svg>",price:window.orchidProgress?.prices.banana||0,model:bananaCat};
catalog.xuweini={name:'許維尼',art:"<svg viewBox=\"0 0 200 260\" role=\"img\" aria-label=\"許維尼\"><defs><radialGradient id=\"x5gold\" cx=\".37\" cy=\".25\" r=\".85\"><stop stop-color=\"#ffd361\"/><stop offset=\".62\" stop-color=\"#f6b522\"/><stop offset=\"1\" stop-color=\"#cf8718\"/></radialGradient><linearGradient id=\"x5red\" x2=\".8\" y2=\"1\"><stop stop-color=\"#ee5654\"/><stop offset=\"1\" stop-color=\"#b92d34\"/></linearGradient><linearGradient id=\"x5hair\" x2=\".6\" y2=\"1\"><stop stop-color=\"#47434a\"/><stop offset=\"1\" stop-color=\"#1d1c22\"/></linearGradient></defs><ellipse cx=\"100\" cy=\"249\" rx=\"66\" ry=\"5\" fill=\"#4e3c34\" opacity=\".12\"/><g fill=\"url(#x5gold)\"><path d=\"M59 191Q46 208 51 230Q39 247 60 248H79Q89 246 86 233L91 198Z\"/><path d=\"M109 198L114 233Q111 246 121 248H140Q161 247 149 230Q154 208 141 191Z\"/><ellipse cx=\"100\" cy=\"176\" rx=\"54\" ry=\"49\"/><path d=\"M47 139Q27 155 28 179Q24 198 40 201Q56 203 62 184L73 153Z\"/><path d=\"M153 139Q173 155 172 179Q176 198 160 201Q144 203 138 184L127 153Z\"/><circle cx=\"48\" cy=\"39\" r=\"16\"/><circle cx=\"152\" cy=\"39\" r=\"16\"/></g><path d=\"M52 124Q100 108 148 124L166 148L148 163L138 151Q100 162 62 151L52 163L34 148Z\" fill=\"url(#x5red)\"/><path d=\"M62 151Q100 162 138 151M64 122Q100 135 136 122\" stroke=\"#ad292e\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M39 65Q38 29 100 29Q162 29 161 65L157 97Q164 132 100 136Q36 132 43 97Z\" fill=\"url(#x5gold)\"/><path d=\"M39 88Q20 45 51 23Q83 3 120 18Q159 21 167 54L161 86L151 71L146 50Q114 58 88 45Q58 35 52 62L47 87Z\" fill=\"url(#x5hair)\"/><path d=\"M56 28Q89 6 130 27M61 34Q89 18 133 37\" stroke=\"#6b6570\" stroke-width=\"2\" opacity=\".38\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"108\" rx=\"27\" ry=\"21\" fill=\"#f9c34c\" opacity=\".7\"/><g fill=\"none\" stroke=\"#292027\" stroke-linecap=\"round\"><path d=\"M66 69Q77 81 88 80M112 80Q123 81 134 69\" stroke-width=\"5\"/><path d=\"M65 89L88 90M112 90L135 89\" stroke-width=\"3\"/></g><path d=\"M72 91Q77 104 84 91M116 91Q123 104 128 91\" fill=\"#292027\"/><path d=\"M85 97Q100 91 115 97Q118 105 100 111Q82 105 85 97Z\" fill=\"#292027\"/><path d=\"M84 121Q100 111 116 121\" stroke=\"#492e1e\" stroke-width=\"2.5\" stroke-linecap=\"round\" fill=\"none\"/></svg>",price:window.orchidProgress?.prices.xuweini||0,model:xuWeiniSculpt};
for(const [id,name] of Object.entries({dailuwei:'大尾鱸鰻',ace:'A•C•E',lebronbron:'Le-BronBron'})){
 catalog[id]={name,art:portraitArt(id,name),price:window.orchidProgress?.prices[id]||0,model:(rig,egg)=>tailoredDancer(rig,egg,id)};
}
catalog.duduman={name:'嘟嘟Man',art:portraitArt('duduman','嘟嘟Man'),price:window.orchidProgress?.prices.duduman||0,model:duduMan};

function duduMan({torso,head,legs,arms,actorSide=0},egg){
 const body=torso.parent,root=body.parent,Y=0xf2d54a,C=0xfff3b8,N=0x7a3b1e;
 torso.clear();head.clear();torso.scale.x=1;
 for(const a of arms){a.sleeve.clear();a.fore.clear();a.hand.clear()}
 for(const a of legs){a.thigh.clear();a.calf.clear();a.shoe.clear()}
 const v=(x=0,y=0,z=0)=>body.position.clone().set(x,y,z),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
 const group=(p,x=0,y=0,z=0)=>{const g=new head.constructor();p.add(g);g.position.set(x,y,z);return g};
 const core=group(root),resources=[],mats=new Map();
 function oval(p,c,x,y,z,rx,ry,rz,rot=0,rough=.86){
  const o=egg(p,c,x,y,z,rx,ry,rz);const key=c+':'+rough;
  if(!mats.has(key)){const m=o.material.clone();m.roughness=rough;mats.set(key,m);resources.push(m)}
  o.material=mats.get(key);o.rotation.z=rot;return o;
 }
 // A single smoothly tapered pear-shaped shell, including the forehead and neck.
 const shell=oval(core,Y,0,0,0,1,1,1),Sphere=shell.geometry.constructor,Attr=shell.geometry.attributes.position.constructor;
 const geo=new Sphere(1,64,48),p=geo.attributes.position,colors=new Float32Array(p.count*3);
 const gold=shell.material.color.clone().setHex(Y),cream=gold.clone().setHex(C);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),u=p.getY(i),z=p.getZ(i),y=1.49+1.38*u;
  const width=.86-.25*u-.14*smooth((u-.12)/.7),depth=.79-.16*u-.13*smooth((u-.16)/.75);
  p.setXYZ(i,x*width,y,z*depth+.07*smooth((u-.26)/.6));
  const f=smooth((z-.06)/.37)*smooth((1-((x/.80)**2+((u+.40)/.61)**2))/.24);
  const c=gold.clone().lerp(cream,.91*f);colors.set([c.r,c.g,c.b],3*i);
 }
 geo.setAttribute('color',new Attr(colors,3));geo.computeVertexNormals();shell.geometry=geo;
 shell.material=shell.material.clone();shell.material.vertexColors=true;shell.material.color.setHex(0xffffff);resources.push(geo,shell.material);
 // Long rounded ears with buried roots, a projecting muzzle, and an oval chocolate nose.
 const ears=[];for(const s of [-1,1]){
  const ear=oval(core,Y,s*.39,2.86,-.025,.205,.57,.23,-s*.32);ears.push(ear);
 }
 oval(core,Y,0,1.99,.48,.55,.46,.49);
 oval(core,N,0,2.055,.886,.333,.247,.196,-.025,.66);
 const eyes=[],smiles=[];
 for(const s of [-1,1]){
  const g=group(core,s*.255,2.415,.475);g.rotation.y=s*.20;
  oval(g,0xffffff,0,0,.035,.139,.157,.080,0,.43);
  oval(g,0x39251b,0,.002,.100,.100,.116,.050,0,.34);
  oval(g,0x1e140e,0,.003,.137,.070,.083,.028,0,.30);
  oval(g,0xffffff,.031,.044,.159,.030,.033,.013,0,.25);eyes.push(g);
  const smile=group(core,s*.255,2.415,.565);smile.visible=false;
  for(let j=0;j<11;j++){const t=j/10;oval(smile,0x694223,-.105+.21*t,.045*Math.sin(Math.PI*t),.004,.018,.020,.014)}
  smiles.push(smile)
 }
 const tail=group(core,0,.51,-.57);const tailBase=oval(tail,Y,0,.26,-.21,.22,.49,.215);tailBase.rotation.x=-.56;

 // Continuous rounded limb meshes: each starts well inside the pear shell.
 // Deform a closed sphere along a cubic centerline, with tapered ends.
 const limbs=[],axisZ=v(0,0,1),axisX=v(1,0,0),inv=core.quaternion.clone();
 function makeLimb(kind,a){
  const o=oval(core,Y,0,0,0,1,1,1),g=new Sphere(1,28,22);
  const p=g.attributes.position,rest=Array.from(p.array);
  o.geometry=g;o.frustumCulled=false;resources.push(g);
  limbs.push({kind,a,o,p,rest});
 }
 for(const a of arms)makeLimb('arm',a);
 for(const a of legs)makeLimb('leg',a);
 function sweep(l,A,B,C,D,radii,depths){
  const rows=new Map(),p=l.p;
  function sample(t,values){const x=t*(values.length-1),i=Math.min(values.length-2,Math.floor(x));return mix(values[i],values[i+1],x-i)}
  for(let i=0;i<p.count;i++){
   const k=i*3,rx=l.rest[k],ry=l.rest[k+1],rz=l.rest[k+2];
   let row=rows.get(ry);
   if(!row){
    const t=(ry+1)*.5,q=1-t;
    const center=A.clone().multiplyScalar(q*q*q).addScaledVector(B,3*q*q*t).addScaledVector(C,3*q*t*t).addScaledVector(D,t*t*t);
    const tangent=B.clone().sub(A).multiplyScalar(q*q).addScaledVector(C.clone().sub(B),2*q*t).addScaledVector(D.clone().sub(C),t*t).normalize();
    const side=tangent.clone().cross(Math.abs(tangent.z)<.92?axisZ:axisX).normalize(),normal=side.clone().cross(tangent).normalize();
    row={center,side,normal,r:sample(t,radii),d:sample(t,depths)};rows.set(ry,row);
   }
   const {center,side,normal,r,d}=row;
   p.setXYZ(i,center.x+side.x*rx*r+normal.x*rz*d,center.y+side.y*rx*r+normal.y*rz*d,center.z+side.z*rx*r+normal.z*rz*d);
  }
  p.needsUpdate=true;l.o.geometry.computeVertexNormals();
 }
 const project=(x,y,z)=>v(x,y,z).applyQuaternion(core.quaternion).add(core.position);
 const original=root.updateMatrixWorld;
 root.userData.orchidDispose=()=>resources.forEach(r=>r.dispose());
 root.updateMatrixWorld=function(force){
  const joy=actorSide===0&&laughAmount()>.20;
  for(const e of eyes)e.visible=!joy;for(const e of smiles)e.visible=joy;
  core.rotation.set(body.rotation.x*.78,body.rotation.y,body.rotation.z*.82);
  core.position.set(body.position.x*.83,cl((body.position.y-1.635)*.63,-.53,.29),0);
  const bottom=project(0,.17,0).y;if(bottom<.10)core.position.y+=.10-bottom;
  inv.copy(core.quaternion).invert();
  const local=p=>p.clone().sub(core.position).applyQuaternion(inv);
  tail.rotation.y=body.rotation.y*.33;tail.rotation.x=-body.rotation.x*.25;
  for(let i=0;i<ears.length;i++)ears[i].rotation.z=(i===0?1:-1)*.32+body.rotation.z*.12+head.rotation.z*.13;
  for(const l of limbs){
   const {kind,a}=l,s=a.s;
   if(kind==='arm'){
    const A=v(s*.27,1.63,.09);
    const shoulder=v(s*.48,1.62,.13);
    const upper=a.fore.position.clone().sub(a.sleeve.position).normalize().applyQuaternion(inv);
    const lower=a.hand.position.clone().sub(a.fore.position).normalize().applyQuaternion(inv);
    const dir=upper.clone().multiplyScalar(.65).addScaledVector(lower,.35).normalize(),lift=smooth((dir.y+.24)/.8);
    dir.lerp(v(s*.31,-.79,.56),.65*(1-lift)).normalize();
    const elbow=shoulder.clone().addScaledVector(dir,.39);
    const hand=root.userData.golfGrip?local(a.hand.position):elbow.clone().addScaledVector(dir.clone().lerp(lower,.26).normalize(),.38);
    sweep(l,A,shoulder.clone().addScaledVector(dir,.14),elbow,hand,[.31,.31,.255,.23,.20],[.29,.30,.26,.235,.20]);
   }else{
    // The ankle and foot remain part of the same mesh, even on high kicks.
    const A=v(s*.21,.76,.02),hip=v(s*.35,.53,.04);
    const raw=a.shoe.position;
    const target=v(mix(s*.39,raw.x,.38)+core.position.x*.32,Math.max(.18,.18+Math.max(0,raw.y-.14)*.57),raw.z*.48+.20);
    const foot=local(target),forward=v(0,0,.29).applyQuaternion(inv);
    const toe=foot.clone().add(forward);
    const knee=hip.clone().lerp(foot,.58).add(v(s*.07,.03,-.035));
    const ankle=foot.clone().addScaledVector(forward,-.33);
    sweep(l,A,knee,ankle,toe,[.36,.33,.29,.30,.25],[.30,.29,.26,.25,.20]);
   }
  }
  return original.call(this,force)
 }
}

const valid=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(catalog,id);
let state={main:'default',backup:'default'},role='main',revision=0;
let laughStart=-Infinity,cryStart=-Infinity;
function resetExpression(){laughStart=cryStart=-Infinity}
function onFall(){cryStart=performance.now()}
function onPerfect(count){if(Number.isInteger(count)&&count>0&&count%3===0)laughStart=performance.now()}
function laughAmount(){const t=performance.now()-laughStart;if(t<0||t>=1700)return 0;const k=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};return k(t/140)*k((1700-t)/240)}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of ['main','backup'])if(valid(saved?.[k]))state[k]=saved[k]}catch{}
function owned(id){return id==='default'||id==='milkfrog'||!!window.orchidProgress?.owns(id)}
function selected(side){const id=state[side===0?'main':'backup'];return owned(id)?id:'default'}
function choose(who,id){
 if((who!=='main'&&who!=='backup')||!valid(id)||!owned(id))return false;
 if(state[who]!==id){state={...state,[who]:id};revision++}
 try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
 return true;
}
function snapshot(){return {main:state.main,backup:state.backup,revision}}
function applyModel(side,rig,egg){
 const id=selected(side),outfit=catalog[id],actor=rig.torso.parent.parent;
 if(outfit?.model)outfit.model({...rig,actorSide:side},egg);
 actor.userData.orchidOutfit=id;
 return id;
}
// Milk frog v9: one watertight smooth-union mesh, skinned over the original dance rig.
let milkfrogTemplate;
function milkfrog({torso,head,legs,arms,actorSide=0},egg,theme=null){
 const isXu=theme?.kind==='xuweini';
 const yellow=theme?.base??0xf1c84d,cream=theme?.belly??0xffe6a1,olive=theme?.tip??0x91834a,green=theme?.eye??0xb3c887,black=0x171c17,mouth=0x79613e;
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
  const verts=[],indices=[],edges=new Map(),colors=[],colorMix=[],weights=[],which=[],segments=[],fractions=[];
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
   colorMix.push(creamMix,darkMix);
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
  return {verts:new Float32Array(verts),colors:new Float32Array(colors),colorMix:new Float32Array(colorMix),indices,weights:new Float32Array(weights),which:new Uint8Array(which),segments:new Uint8Array(segments),fractions:new Float32Array(fractions)};
 }
 const mesh=milkfrogTemplate||(milkfrogTemplate=build()),geometry=new Sphere(1,3,2);
 for(const k of Object.keys(geometry.attributes))geometry.deleteAttribute(k);
 geometry.setIndex(mesh.indices);geometry.setAttribute('position',new Attr(mesh.verts.slice(),3));
 const clothColors=new Float32Array(mesh.verts.length);for(let i=0;i<mesh.weights.length;i++){const c=mesh.colorMix[2*i],d=mesh.colorMix[2*i+1];clothColors[3*i]=mix(mix(gold.r,belly.r,c),dark.r,d);clothColors[3*i+1]=mix(mix(gold.g,belly.g,c),dark.g,d);clothColors[3*i+2]=mix(mix(gold.b,belly.b,c),dark.b,d)}
 if(isXu){
  const red=gold.clone().setHex(0xd82e35),hem=gold.clone().setHex(0xb8232d);
  for(let i=0;i<mesh.weights.length;i++){
   const y=mesh.verts[i*3+1],arm=mesh.which[i]<2,part=(mesh.segments[i]+mesh.fractions[i])/N;
   const sleeve=arm?1-smooth((part-.23)/.16):1;
   const band=smooth((y-.27)/.08)*(1-smooth((y-.84)/.075))*mix(1,sleeve,mesh.weights[i]);
   const seam=Math.max(0,1-Math.abs(y-.34)/.035);
   const c=gold.clone().lerp(red,band).lerp(hem,band*.32*seam);
   clothColors.set([c.r,c.g,c.b],i*3);
  }
 }
 geometry.setAttribute('color',new Attr(clothColors,3));geometry.computeVertexNormals();
 shell.geometry=geometry;material.color.setHex(0xffffff);material.vertexColors=true;material.roughness=isXu?.76:.98;shell.material=material;shell.frustumCulled=false;
 root.userData.orchidDispose=()=>{geometry.dispose();material.dispose()};
 if(theme){
  const ac=theme.accent,k=theme.kind;
  if(k==='bunny')for(const s of [-1,1]){
   egg(torso,yellow,s*.25,1.54,0,.145,.30,.12).rotation.z=-s*.20;
   egg(torso,ac,s*.27,1.58,.092,.065,.205,.028).rotation.z=-s*.20;
  }
  if(k==='bear'||k==='panda')for(const s of [-1,1]){
   egg(torso,k==='panda'?olive:yellow,s*.40,1.30,0,.19,.19,.15);
   egg(torso,ac,s*.43,1.32,.13,.10,.10,.026);
  }
  if(k==='cat')for(const s of [-1,1]){
   egg(torso,yellow,s*.37,1.39,0,.14,.23,.12).rotation.z=-s*.30;
   egg(torso,ac,s*.39,1.42,.091,.07,.13,.03).rotation.z=-s*.30;
   for(let j=0;j<2;j++)egg(torso,olive,s*.40,.99+j*.05,front(.99+j*.05,s*.40)+.018,.085,.009,.018).rotation.z=s*(j?.16:-.12);
  }
  if(k==='space'){
   egg(torso,olive,0,1.48,0,.035,.14,.035);egg(torso,ac,0,1.62,0,.09,.09,.09);
   egg(torso,ac,0,.40,front(.40,0)+.012,.16,.15,.026);
   egg(torso,0xfff5d7,0,.40,front(.40,0)+.038,.05,.05,.016);
  }
  if(k==='panda')for(const s of [-1,1])egg(torso,olive,s*.246,1.10,front(1.10,s*.246)+.003,.165,.16,.048).rotation.y=s*.39;
 }
 const eyeSets=[];
 let xuFace=null,xuMosaic=null;
 if(isXu){
  const addGroup=()=>{const g=new head.constructor();torso.add(g);return g};
  const hair=0x222027,fur=yellow,ink=0x2a2225;
  const cy=1.40,cz=.075,rx=.60,ry=.54,rz=.49,resources=[];
  function headPoint(x,y,z){
   const width=1-.035*y-.095*y*y;
   const muzzle=z>0?.065*Math.exp(-((x/.56)**2+((y+.35)/.42)**2))*z:0;
   return [rx*x*width,cy+ry*y,cz+rz*z+muzzle];
  }
  function surface(x,y){
   const u=clamp((y-cy)/ry,-.999,.999),width=1-.035*u-.095*u*u;
   const xx=clamp(x/(rx*width),-.999,.999),z=Math.sqrt(Math.max(.001,1-u*u-xx*xx));
   return headPoint(xx,u,z)[2];
  }
  function sculpt(color,vs,ids){
   const o=egg(torso,color,0,0,0,1,1,1),g=new Sphere(1,3,2);
   for(const k of Object.keys(g.attributes))g.deleteAttribute(k);
   g.setIndex(ids);g.setAttribute('position',new Attr(new Float32Array(vs),3));g.computeVertexNormals();
   o.geometry=g;o.material=o.material.clone();o.material.roughness=.80;resources.push(g,o.material);return o;
  }
  // Single smoothly sculpted head, no separate cheek / apple-muscle spheres.
  const skull=egg(torso,fur,0,0,0,1,1,1),skullGeo=new Sphere(1,48,36),sp=skullGeo.attributes.position;
  for(let i=0;i<sp.count;i++)sp.setXYZ(i,...headPoint(sp.getX(i),sp.getY(i),sp.getZ(i)));
  skullGeo.computeVertexNormals();skull.geometry=skullGeo;skull.material=skull.material.clone();skull.material.roughness=.74;resources.push(skullGeo,skull.material);skull.userData.orchidXuHead=true;
  for(const s of [-1,1]){
   egg(torso,fur,s*.475,1.815,.015,.148,.158,.122);
   egg(torso,0xe5a82b,s*.495,1.827,.105,.076,.081,.029);
  }
  // Fitted continuous hair cap with a curved hairline and slight sculpted sweep.
  const hv=[],hi=[],A=64,B=20;
  for(let j=0;j<=B;j++)for(let k=0;k<=A;k++){
   const a=2*Math.PI*k/A,frontness=Math.sin(a),t=j/B;
   const line=frontness>=0?.18+.48*Math.pow(frontness,.75)+.08*Math.cos(a*2)+.055*Math.cos(a):.18+.54*frontness;
   const phi=t*Math.acos(clamp(line,-.9,.95)),u=Math.cos(phi),r=Math.sin(phi);
   const p=headPoint(r*Math.cos(a),u,r*Math.sin(a)),thick=.021+(.055+.020*Math.sin(3*a+2*t))*Math.sin(Math.PI*t)*Math.max(0,frontness)+.023*Math.sin(Math.PI*t);
   hv.push(p[0]+r*Math.cos(a)*thick,p[1]+u*thick,p[2]+r*Math.sin(a)*thick);
  }
  for(let j=0;j<B;j++)for(let k=0;k<A;k++){const a=j*(A+1)+k,b=a+1,c=a+A+1,d=c+1;hi.push(a,c,b,b,c,d)}
  const hairCap=sculpt(hair,hv,hi);hairCap.material.side=2;hairCap.userData.orchidXuHair=true;
  // The hair is a single fitted cap, without a separate floating hair lump.
  // Surface-fitted brows and mouth use continuous tapered geometry, not beads.
  xuFace=addGroup();xuMosaic=addGroup();xuMosaic.visible=false;
  xuMosaic.userData.orchidXuMosaic=true;xuFace.userData.orchidXuFace=true;
  function line(points,width,color){
   const vs=[],ids=[],N=24,K=8;
   for(let i=0;i<=N;i++){
    const t=i/N,u=1-t,[a,b,c]=points,x=u*u*a[0]+2*u*t*b[0]+t*t*c[0],y=u*u*a[1]+2*u*t*b[1]+t*t*c[1];
    const dx=2*u*(b[0]-a[0])+2*t*(c[0]-b[0]),dy=2*u*(b[1]-a[1])+2*t*(c[1]-b[1]),len=Math.hypot(dx,dy)||1;
    const r=width*(.10+.90*Math.sin(Math.PI*t)**.45);
    for(let j=0;j<K;j++){const a=2*Math.PI*j/K,xx=x-dy/len*r*Math.cos(a),yy=y+dx/len*r*Math.cos(a);vs.push(xx,yy,surface(xx,yy)+.009+r*.72*Math.sin(a))}
   }
   for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K,c=a+K,d=b+K;ids.push(a,b,c,b,d,c)}
   const o=sculpt(color,vs,ids);torso.remove(o);xuFace.add(o);o.material.side=2;
  }
  // Low relief almond eyes with lids, rather than separate spherical eye pieces.
  function patch(points,color,offset=.009){
   const x=points.reduce((n,p)=>n+p[0],0)/points.length,y=points.reduce((n,p)=>n+p[1],0)/points.length;
   const vs=[x,y,surface(x,y)+offset],ids=[];
   for(const [a,b] of points)vs.push(a,b,surface(a,b)+offset);
   for(let i=0;i<points.length;i++)ids.push(0,1+i,1+(i+1)%points.length);
   const o=sculpt(color,vs,ids);torso.remove(o);xuFace.add(o);o.material.side=2;return o;
  }
  for(const s of [-1,1]){
   const cx=s*.206,cy=1.482,pts=[];
   for(let i=0;i<40;i++){const t=i*Math.PI/20,x=Math.cos(t),y=Math.sin(t);pts.push([cx+.104*x,cy+.031*y-.009*s*x])}
   const eye=patch(pts,0x5a3b19,.010);eye.userData.orchidXuEye=true;
   const pupil=[];for(let i=0;i<32;i++){const t=i*Math.PI/16;pupil.push([cx+.047*Math.cos(t),cy-.004+.024*Math.sin(t)])}
   patch(pupil,ink,.013);
   line([[cx-.108,cy+.006],[cx,cy+.055],[cx+.108,cy+.006]],.013,ink);
   line([[s*.105,1.588],[s*.193,1.572],[s*.291,1.64]],.022,ink);
  }
  // Rounded triangular bear nose, with a subtle bridge and a curved frown.
  const nose=egg(xuFace,ink,0,1.334,surface(0,1.334)+.022,1,1,1),ng=new Sphere(1,36,24),np=ng.attributes.position;
  for(let i=0;i<np.count;i++){const x=np.getX(i),y=np.getY(i),z=np.getZ(i);np.setXYZ(i,x*.132*(.81+.19*y),y*.078,z*.075)}
  ng.computeVertexNormals();nose.geometry=ng;nose.material=nose.material.clone();nose.material.roughness=.48;resources.push(ng,nose.material);nose.userData.orchidXuNose=true;
  line([[-.137,1.176],[0,1.236],[.137,1.176]],.010,0x633d17);
  line([[-.085,1.113],[0,1.101],[.085,1.113]],.006,0xc58d29);
  const oldDispose=root.userData.orchidDispose;
  root.userData.orchidDispose=()=>{oldDispose();for(const r of resources)r.dispose?.()};
  // One curved opaque pixel surface, per-cell colors; it replaces face
  // details rather than masking the whole body or changing choreography.
  const verts=[],colors=[],indices=[],nx=12,ny=11;
  const palette=[0xf1b93d,0xe7a82f,0xffd16b,0xeab04d,0xd88a2c,0xf4c45b];
  const C=gold.clone();
  function zAt(x,y){return surface(x,y)+.080}
  for(let row=0;row<ny;row++)for(let col=0;col<nx;col++){
   const x=-.55+(col+.5)*1.10/nx,y=.97+(row+.5)*.86/ny;
   if((x/.58)**2+((y-1.40)/.51)**2>.97)continue;
   const dx=1.10/nx/2,dy=.86/ny/2,base=verts.length/3;
   for(const [xx,yy] of [[x-dx,y-dy],[x+dx,y-dy],[x+dx,y+dy],[x-dx,y+dy]])verts.push(xx,yy,zAt(xx,yy));
   const v=(row*31+col*17+row*col*7)%palette.length;
   let color=palette[v];
   if(row===8&&(col===3||col===8))color=0x554032;
   if(row===5&&(col===3||col===8))color=0x554032;
   if(row===3&&(col===5||col===6))color=0x765033;
   C.setHex(color);for(let k=0;k<4;k++)colors.push(C.r,C.g,C.b);
   indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  const px=egg(xuMosaic,0xffffff,0,0,0,1,1,1),g=new Sphere(1,3,2);
  for(const k of Object.keys(g.attributes))g.deleteAttribute(k);
  g.setIndex(indices);g.setAttribute('position',new Attr(new Float32Array(verts),3));g.setAttribute('color',new Attr(new Float32Array(colors),3));g.computeVertexNormals();
  px.geometry=g;px.material=px.material.clone();px.material.vertexColors=true;px.material.roughness=1;
  const dispose=root.userData.orchidDispose;root.userData.orchidDispose=()=>{dispose();g.dispose();px.material.dispose()};
 }
 if(!isXu)for(const s of [-1,1]){
  const x=s*.246,y=1.12,z=front(y,x);
  const eye=egg(torso,green,x,y,z+.025,.122,.127,.064);eye.rotation.y=s*.39;
  const pupil=egg(torso,black,x+s*.020,y,z+.078,.074,.080,.031);pupil.rotation.y=s*.39;
  const shine=egg(torso,0xffffff,x+s*.020-.019,y+.029,z+.108,.015,.015,.009);
  const closed=egg(torso,mouth,x,y,z+.075,.096,.022,.026);closed.rotation.z=-s*.13;closed.rotation.y=s*.25;closed.visible=false;
  eyeSets.push({eye,pupil,shine,closed});
 }
 const neutral=isXu?new head.constructor():theme?.kind==='penguin'?egg(torso,theme.accent,0,.92,front(.92,0)+.05,.114,.047,.08):egg(torso,mouth,0,.91,front(.91,0)+.014,.126,.010,.019);
 const grin=new head.constructor();torso.add(grin);grin.position.set(0,.915,front(.915,0)+.037);grin.visible=false;grin.userData.orchidLaughFace=true;
 egg(grin,mouth,0,0,0,.205,.158,.053);
 egg(grin,0x251918,0,.002,.022,.182,.137,.040);
 egg(grin,0xfff3d1,0,.083,.055,.121,.026,.014);
 egg(grin,0xb45b53,0,-.081,.052,.100,.037,.012);
 function updateExpression(){
  if(isXu){const t=performance.now()-cryStart,fallen=actorSide===0&&t>=0&&t<3000;xuFace.visible=!fallen;xuMosaic.visible=fallen;grin.visible=false;return}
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
    const path=armPath(s,angle,clamp(h.y*.78+e.y*.22-.10,-.54,.04));if(root.userData.golfGrip){const end=h.clone();for(let j=1;j<path.length;j++)path[j].lerp(end,Math.pow(j/(path.length-1),2));}return path;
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


// Separate low-poly banana costume with the reference kitten's photographic face.
let bananaFaceImage=null;
if(typeof Image==='function'){bananaFaceImage=new Image();bananaFaceImage.src=new URL('banana-face.webp',assetBase).href}
function bananaCat({torso,head,legs,arms,makeTexture,actorSide=0},egg){
 const body=torso.parent,root=body.parent;torso.clear();head.clear();torso.scale.x=1;
 for(const a of arms){a.sleeve.clear();a.fore.clear();a.hand.clear()}
 for(const a of legs){a.thigh.clear();a.calf.clear();a.shoe.clear()}
 const Y=0xe4d11d,F=0xb2a18a,B=0x59441d,BLUE=0x59bde9;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),v=(x=0,y=0,z=0)=>body.position.clone().set(x,y,z);
 const resources=[],group=(p)=>{const g=new head.constructor();p.add(g);return g};
 const shell=egg(torso,Y,0,0,0,1,1,1),Sphere=shell.geometry.constructor,Attr=shell.geometry.attributes.position.constructor;
 function mesh(p,color,verts,inds,uv=null){
  const o=egg(p,color,0,0,0,1,1,1),g=new Sphere(1,3,2);
  for(const k of Object.keys(g.attributes))g.deleteAttribute(k);
  g.setIndex(inds);g.setAttribute('position',new Attr(new Float32Array(verts),3));
  if(uv)g.setAttribute('uv',new Attr(new Float32Array(uv),2));
  g.computeVertexNormals();o.geometry=g;resources.push(g);return o;
 }
 const sg=new Sphere(1,64,44),pos=sg.attributes.position;
 const colors=new Float32Array(pos.count*3),gold=shell.material.color.clone().setHex(Y),shade=gold.clone().setHex(0xa18a14),tip=gold.clone().setHex(0x59441d);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),u=pos.getY(i),z=pos.getZ(i),theta=Math.atan2(z,x),ridge=1+.035*Math.cos(5*theta),cx=.17*(1-u*u)-.15*u;
  pos.setXYZ(i,cx+x*.56*ridge*(.95+.08*u),.35+1.23*u,z*.47*ridge);
  const seam=Math.pow(.5+.5*Math.cos(theta*5),7),speck=Math.pow(Math.max(0,Math.sin(31*theta+37*u)*Math.cos(21*theta-29*u)),13);
  const k=clamp(.08+.20*seam+.13*Math.max(0,-u)+.075*speck,0,.54),m=clamp((-u-.83)/.17,0,1);
  const col=gold.clone().lerp(shade,k).lerp(tip,m*m*.84);colors.set([col.r,col.g,col.b],i*3);
 }
 sg.setAttribute('color',new Attr(colors,3));sg.computeVertexNormals();shell.geometry=sg;resources.push(sg);
 shell.material=shell.material.clone();shell.material.color.setHex(0xffffff);shell.material.vertexColors=true;shell.material.roughness=.83;resources.push(shell.material);
 const stem=egg(torso,B,-.16,1.67,0,.115,.25,.105);stem.rotation.z=.30;
 egg(torso,0x76602d,-.23,1.88,0,.105,.045,.098).rotation.z=.30;
 // The dark banana tip is baked into the peel instead of an attached lump.
 // A curved face patch fitted to the banana hood, UV-mapped to the supplied cat photograph.
 const verts=[],uv=[],ind=[],N=56,R=14,fx=.13,fy=.71;
 function shellFront(x,y){
  const u=clamp((y-.35)/1.23,-.999,.999),cx=.17*(1-u*u)-.15*u;
  const rx=.56*(.95+.08*u)*Math.sqrt(1-u*u),rz=.47*Math.sqrt(1-u*u);
  return rz*Math.sqrt(Math.max(.012,1-((x-cx)/rx)**2));
 }
 function facePoint(dx,dy,r){
  const x=fx+.432*dx*(1-.21*Math.max(0,-dy)),y=fy+.405*dy;
  return [x,y,shellFront(x,y)+.035+.093*(1-r*r)];
 }
 for(let j=0;j<=R;j++)for(let k=0;k<=N;k++){
  const t=2*Math.PI*k/N,r=j/R,dx=r*Math.cos(t),dy=r*Math.sin(t);
  const taper=1-.21*Math.max(0,-dy);
  verts.push(...facePoint(dx,dy,r));
  uv.push(.50+.445*dx*taper,.53+.455*dy);
 }
 for(let j=0;j<R;j++)for(let k=0;k<N;k++){const i=j*(N+1)+k;ind.push(i,i+N+1,i+1,i+1,i+N+1,i+N+2)}
 const face=mesh(torso,0xada092,verts,ind,uv);face.userData.orchidBananaFace=true;
 face.material=face.material.clone();resources.push(face.material);face.material.roughness=1;
 if(makeTexture&&bananaFaceImage){
  const texture=makeTexture(bananaFaceImage);texture.colorSpace='srgb';
  if(bananaFaceImage.complete&&bananaFaceImage.naturalWidth)texture.needsUpdate=true;
  else bananaFaceImage.addEventListener('load',()=>{texture.needsUpdate=true},{once:true});
  face.material.map=texture;face.material.color.setHex(0xffffff);face.material.needsUpdate=true;resources.push(texture);
 }else{
  // Headless or image-load fallback preserves the face silhouette.
  for(const s of [-1,1])egg(torso,0x373026,fx+s*.24,fy-.018,.556,.086,.060,.032);
  egg(torso,0x857266,fx,fy-.16,.568,.056,.035,.025);
 }
 // Narrow rolled fabric edge; it follows the hood rather than floating in front.
 const hv=[],hi=[],HC=56,HK=8;
 for(let i=0;i<HC;i++){
  const th=i*2*Math.PI/HC,dx=Math.cos(th),dy=Math.sin(th),p=facePoint(dx,dy,1);
  for(let k=0;k<HK;k++){
   const t=2*Math.PI*k/HK,r=.021*Math.cos(t);
   hv.push(p[0]+dx*r,p[1]+dy*r,p[2]-.006+.018*Math.sin(t));
  }
 }
 for(let i=0;i<HC;i++)for(let k=0;k<HK;k++){const a=i*HK+k,b=i*HK+(k+1)%HK,c=((i+1)%HC)*HK+k,d=((i+1)%HC)*HK+(k+1)%HK;hi.push(a,c,b,b,c,d)}
 const hem=mesh(torso,0xc1a823,hv,hi);hem.material=hem.material.clone();hem.material.roughness=.92;resources.push(hem.material);
 // Fountain tears remain hidden during ordinary dancing.
 const tears=[];
 // Fountain tears are a single smoothly tapered tube on each side, not sprites.
 for(const s of [-1,1]){
  const vv=[],ii=[],cc=[],M=30,K=10;
  for(let j=0;j<=M;j++){
   const t=j/M,x=fx+s*(.22+1.02*t),y=fy-.095+.33*Math.sin(Math.PI*t)-1.53*t*t,z=.58+.12*Math.sin(Math.PI*t);
   const dx=s*1.02,dy=.33*Math.PI*Math.cos(Math.PI*t)-3.06*t,len=Math.hypot(dx,dy),radius=.042+.065*Math.sin(Math.PI*t*.85);
   for(let k=0;k<=K;k++){
    const ang=2*Math.PI*k/K;vv.push(x-dy/len*radius*Math.cos(ang),y+dx/len*radius*Math.cos(ang),z+.55*radius*Math.sin(ang));
    const col=gold.clone().setHex(BLUE).lerp(gold.clone().setHex(0xc1eeff),.38*Math.max(0,Math.sin(ang)));cc.push(col.r,col.g,col.b);
   }
  }
  for(let j=0;j<M;j++)for(let k=0;k<K;k++){const i=j*(K+1)+k;ii.push(i,i+1,i+K+1,i+1,i+K+2,i+K+1)}
  const tear=mesh(torso,BLUE,vv,ii);tear.geometry.setAttribute('color',new Attr(new Float32Array(cc),3));tear.material=tear.material.clone();tear.material.color.setHex(0xffffff);tear.material.vertexColors=true;tear.material.roughness=.29;resources.push(tear.material);tear.userData.orchidBananaTear=true;tear.visible=false;tears.push(tear);
 }

 // Smooth swept surfaces with submerged roots and graded sleeve-to-paw colours.
 // No visible joint spheres or rigid limb rods; the leg and foot share one mesh.
 const limbs=[],inv=body.quaternion.clone(),world=v(),axisZ=v(0,0,1),axisX=v(1,0,0);
 const S=26,K=18;
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 function profile(t,keys){let i=1;while(i<keys.length-1&&t>keys[i][0])i++;const a=keys[i-1],b=keys[i],u=smooth((t-a[0])/(b[0]-a[0]));return a[1]+(b[1]-a[1])*u}
 const peel=gold.clone().lerp(shade,.22),fur=gold.clone().setHex(F);
 function createLimb(kind,raised){
  const count=(S+1)*K+2,verts=new Float32Array(count*3),colors=new Float32Array(count*3),idx=[];
  for(let i=0;i<S;i++)for(let j=0;j<K;j++){
   const a=i*K+j,b=i*K+(j+1)%K,c=a+K,d=b+K;idx.push(a,b,c,b,d,c);
  }
  for(let j=0;j<K;j++){idx.push(count-2,(j+1)%K,j);idx.push(count-1,S*K+j,S*K+(j+1)%K)}
  for(let i=0;i<count;i++){
   const t=i>=count-2?(i===count-2?0:1):Math.floor(i/K)/S;
   const blend=kind==='leg'?smooth((t-.14)/.24):raised?smooth((t-.73)/.20):smooth((t-.14)/.31);
   const angle=(i%K)*2*Math.PI/K;
   const c=peel.clone().lerp(fur,blend).multiplyScalar(.96+.07*Math.sin(angle)*blend);colors.set([c.r,c.g,c.b],i*3);
  }
  const o=mesh(torso,Y,verts,idx);o.geometry.setAttribute('color',new Attr(colors,3));
  o.material=o.material.clone();o.material.color.setHex(0xffffff);o.material.vertexColors=true;o.material.roughness=.76;
  resources.push(o.material);o.frustumCulled=false;o.userData.orchidBananaLimb=kind;
  return o;
 }
 function sweep(o,controls,radii,depths){
  const p=o.geometry.attributes.position,[a,b,c,d]=controls;
  for(let i=0;i<=S;i++){
   const t=i/S,q=1-t;
   const center=a.clone().multiplyScalar(q*q*q).addScaledVector(b,3*q*q*t).addScaledVector(c,3*q*t*t).addScaledVector(d,t*t*t);
   const tangent=b.clone().sub(a).multiplyScalar(3*q*q).addScaledVector(c.clone().sub(b),6*q*t).addScaledVector(d.clone().sub(c),3*t*t).normalize();
   const side=tangent.clone().cross(Math.abs(tangent.z)<.92?axisZ:axisX).normalize(),normal=tangent.clone().cross(side).normalize();
   const r=profile(t,radii),z=profile(t,depths);
   const paw=o.userData.orchidBananaLimb==='leg';
   for(let j=0;j<K;j++){
    const th=2*Math.PI*j/K,scallop=paw?1-.035*smooth((t-.67)/.16)*(1-smooth((t-.91)/.09))*(.5+.5*Math.cos(th*3)):1;
    const x=r*Math.cos(th)*scallop,y=z*Math.sin(th);
    p.setXYZ(i*K+j,center.x+side.x*x+normal.x*y,center.y+side.y*x+normal.y*y,center.z+side.z*x+normal.z*y);
   }
  }
  p.setXYZ(p.count-2,a.x,a.y,a.z);p.setXYZ(p.count-1,d.x,d.y,d.z);
  p.needsUpdate=true;o.geometry.computeVertexNormals();
 }

 const pawRadius=[[0,.095],[.22,.111],[.50,.105],[.75,.109],[.88,.091],[1,.003]];
 const pawDepth=[[0,.087],[.23,.099],[.55,.093],[.78,.092],[1,.003]];
 const legRadius=[[0,.103],[.24,.113],[.48,.104],[.68,.110],[.83,.117],[.94,.079],[1,.003]];
 const legDepth=[[0,.088],[.25,.104],[.52,.095],[.74,.109],[.89,.109],[1,.003]];
 for(const rig of arms)limbs.push({kind:'arm',s:rig.s,rig,arm:createLimb('arm',false)});
 for(const rig of legs)limbs.push({kind:'leg',s:rig.s,rig,leg:createLimb('leg',false)});
 const update=root.updateMatrixWorld;
 root.userData.orchidDispose=()=>{for(const r of resources)r.dispose?.()};
 // Sample the rigid shell once; the short-leg pose keeps the banana close
 // to the ground without making the feet float or lengthening the calves.
 const shellSamples=[];
 for(let i=0;i<pos.count;i+=4)shellSamples.push(v(pos.getX(i),pos.getY(i),pos.getZ(i)));
 const bound=v();
 root.updateMatrixWorld=function(force){
  const elapsed=performance.now()-cryStart,cry=actorSide===0&&elapsed>=0&&elapsed<1400;
  for(const tear of tears)tear.visible=cry;
  let bottom=Infinity;
  for(const q of shellSamples){bound.copy(q).applyQuaternion(body.quaternion);bottom=Math.min(bottom,bound.y)}
  // Idempotent: repeated matrix updates cannot keep lowering the body.
  body.position.y=clamp(body.position.y,.055-bottom,.30-bottom);
  inv.copy(body.quaternion).invert();
  const local=p=>p.clone().sub(body.position).applyQuaternion(inv);
  for(const l of limbs){
   const s=l.s;
   if(l.kind==='arm'){
    const h=local(l.rig.hand.position);
    const u=clamp((h.y+.15)*.15,-.10,.10),out=clamp(Math.abs(h.x)*.045,0,.07),z=clamp(h.z*.15,-.09,.12);
    const a=v(.17+s*.33,-.30,.018),end=root.userData.golfGrip?h.clone():v(.17+s*(.57+out),-.55+u,.08+z);
    sweep(l.arm,[a,v(.17+s*.45,-.32,.035),end.clone().add(v(-s*.075,.065,-.015)),end],pawRadius,pawDepth);
   }else{
    const a=v(.20+s*.155,-.69,.015);
    const target=l.rig.shoe.position;
    const pWorld=v(body.position.x+s*clamp(Math.abs(target.x-body.position.x)*.55,.18,.36)+.09,clamp(target.y,.11,.30),body.position.z+clamp(target.z-body.position.z,-.13,.24));
    const p=local(pWorld);
    // Keep the foot compact even when the original human rig takes a wide step.
    p.x=clamp(p.x,a.x-.17,a.x+.17);p.y=clamp(p.y,-1.13,-.77);p.z=clamp(p.z,-.16,.26);
    const toe=p.clone().add(v(s*.012,-.010,.13));
    sweep(l.leg,[a,a.clone().add(v(s*.035,-.10,.008)),p.clone().add(v(0,.015,-.045)),toe],legRadius,legDepth);
   }
  }
  return update.call(this,force);
 };
}



function xuWeiniSculpt({torso,head,legs,arms,actorSide=0},egg){
 const body=torso.parent,root=body.parent;torso.clear();head.clear();torso.scale.set(1,1,1);
 for(const a of arms){a.sleeve.clear();a.fore.clear();a.hand.clear()}
 for(const l of legs){l.thigh.clear();l.calf.clear();l.shoe.clear()}
 const GOLD=0xffbd25,RED=0xd93637,HAIR=0x252227,INK=0x242026;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const v=(x=0,y=0,z=0)=>body.position.clone().set(x,y,z),res=[],floor=[];
 const seed=egg(torso,GOLD,0,0,0,1,1,1),Sphere=seed.geometry.constructor,Attr=seed.geometry.attributes.position.constructor,base=seed.material.color.clone();torso.remove(seed);
 const C=n=>base.clone().setHex(n),gold=C(GOLD),red=C(RED),cream=C(0xffd16b),dark=C(0xb7252d);
 const group=p=>{const g=new head.constructor();p.add(g);return g};
 function volume(v,i){let s=0;for(let j=0;j<i.length;j+=3){const a=3*i[j],b=3*i[j+1],c=3*i[j+2];s+=(v[a]*(v[b+1]*v[c+2]-v[b+2]*v[c+1])+v[a+1]*(v[b+2]*v[c]-v[b]*v[c+2])+v[a+2]*(v[b]*v[c+1]-v[b+1]*v[c]))/6}return s}
 function mesh(parent,col,verts,ids,colors=null,rough=.74,closed=false){
  if(closed&&volume(verts,ids)<0)for(let j=0;j<ids.length;j+=3){const x=ids[j+1];ids[j+1]=ids[j+2];ids[j+2]=x}
  const o=egg(parent,col,0,0,0,1,1,1),g=new Sphere(1,3,2);
  for(const k of Object.keys(g.attributes))g.deleteAttribute(k);
  g.setIndex(ids);g.setAttribute('position',new Attr(new Float32Array(verts),3));
  if(colors)g.setAttribute('color',new Attr(new Float32Array(colors),3));
  g.computeVertexNormals();o.geometry=g;o.material=o.material.clone();o.material.roughness=rough;
  if(o.material.emissive){o.material.emissive.setHex(col===HAIR?0x15141a:col===RED?0x662023:col===GOLD?0x5e3e08:0x141217);o.material.emissiveIntensity=col===HAIR?.18:.13}
  if(colors){o.material.color.setHex(0xffffff);o.material.vertexColors=true}
  if(!closed)o.material.side=2;
  res.push(g,o.material);return o
 }
 function globe(parent,col,fn,M=64,N=42,shade=null,rough=.74){
  const vs=[],ids=[],cs=[],add=(x,y,z)=>{vs.push(...fn(x,y,z));if(shade){const q=shade(x,y,z);cs.push(q.r,q.g,q.b)}};
  add(0,1,0);for(let j=1;j<N;j++){const t=Math.PI*j/N,y=Math.cos(t),r=Math.sin(t);for(let k=0;k<M;k++){const a=k*Math.PI*2/M;add(r*Math.cos(a),y,r*Math.sin(a))}}
  const bot=vs.length/3;add(0,-1,0);
  for(let k=0;k<M;k++){const n=(k+1)%M;ids.push(0,1+n,1+k);for(let j=0;j<N-2;j++){const a=1+j*M+k,b=1+j*M+n,c=a+M,d=b+M;ids.push(a,b,c,b,d,c)}ids.push(bot,bot-M+k,bot-M+n)}
  return mesh(parent,col,vs,ids,shade?cs:null,rough,true)
 }
 // Broad, low belly and narrower shoulders; separate tailored red shirt shell.
 const radius=y=>[.75-.10*y-.060*y*y,.61-.075*y-.025*y*y];
 function bodyPoint(x,y,z){const r=radius(y);return [r[0]*x,.015+.83*y,r[1]*z+.055*(1-y*y)]}
 const belly=globe(torso,GOLD,bodyPoint,64,42,(x,y,z)=>gold.clone().lerp(cream,.075*Math.max(0,z)),.68);belly.userData.orchidXuBody=true;
 function torsoR(y){const u=clamp((y-.015)/.83,-.999,.999),r=radius(u),t=Math.sqrt(1-u*u);return [r[0]*t,r[1]*t,.055*(1-u*u)]}
 const prof=[[.17,.018],[.18,.047],[.205,.066],[.235,.064],[.28,.048],[.36,.044],[.44,.045],[.55,.055],[.65,.067],[.73,.065],[.80,.055],[.85,.035],[.895,.012]],M=80,sv=[],si=[],sc=[];
 for(let i=0;i<prof.length;i++){const [y,d]=prof[i],r=torsoR(Math.min(y,.812)),t=i/(prof.length-1);
  for(let j=0;j<M;j++){const a=j*2*Math.PI/M,fold=.014*Math.cos(5*a+4*t)*Math.sin(Math.PI*t)*Math.max(0,Math.sin(a));sv.push(Math.cos(a)*Math.max(.25,r[0]+d+fold),y+.012*Math.sin(a)*Math.sin(Math.PI*t),Math.sin(a)*Math.max(.23,r[1]+d+fold)+r[2]);const q=red.clone().lerp(dark,i<3?.28:i>prof.length-3?.12:.03);sc.push(q.r,q.g,q.b)}}
 for(let i=0;i<prof.length-1;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;si.push(a,c,b,b,c,d)}
 for(const i of [0,prof.length-1]){const o=sv.length/3;sv.push(0,prof[i][0],0);sc.push(red.r,red.g,red.b);for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;si.push(...(i===0?[o,a,b]:[o,b,a]))}}
 const shirt=mesh(torso,RED,sv,si,sc,.88,true);shirt.userData.orchidXuShirt=true;
 function ring(y,rx,rz,r,offset){const vs=[],ids=[],A=72,B=12;for(let i=0;i<A;i++){const a=i*2*Math.PI/A;for(let j=0;j<B;j++){const b=j*2*Math.PI/B,q=r*Math.cos(b);vs.push((rx+q)*Math.cos(a),y+r*Math.sin(b),offset+(rz+q)*Math.sin(a))}}for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*B+j,b=i*B+(j+1)%B,c=((i+1)%A)*B+j,d=((i+1)%A)*B+(j+1)%B;ids.push(a,b,c,b,d,c)}return mesh(torso,0xce3035,vs,ids,null,.85,true)}
 const rr=torsoR(.205);ring(.205,rr[0]+.056,rr[1]+.056,.021,rr[2]);ring(.87,.327,.29,.043,.02);
 const neck=globe(torso,GOLD,(x,y,z)=>[x*.347,.855+y*.242,z*.296+.012],48,30,null,.70);neck.userData.orchidXuNeck=true;
 // Independent head sculpt: smooth cheeks, integrated muzzle, slight eye sockets.
 const hg=group(torso);hg.position.set(0,1.325,.027);
 const rx=.704,ry=.628,rz=.55;
 const lat=y=>Math.sign(y)*Math.pow(Math.abs(y),y<0?.69:.92),unlat=y=>Math.sign(y)*Math.pow(Math.abs(y),y<0?1/.69:1/.92);
 const widthAt=y=>1+.23*Math.max(0,-y)-.14*Math.max(0,y)-.045*y*y;
 function facePoint(x,y,z){const width=widthAt(y),f=Math.max(0,z),m=.092*Math.exp(-((x/.61)**2+((y+.37)/.48)**2))*f,e=.026*(Math.exp(-(((x-.32)/.21)**2+((y-.18)/.15)**2))+Math.exp(-(((x+.32)/.21)**2+((y-.18)/.15)**2)))*f;return [rx*x*width,ry*lat(y),rz*z+.020+m-e]}
 function surf(x,y){const u=unlat(clamp(y/ry,-.998,.998)),width=widthAt(u),xx=clamp(x/(rx*width),-.998,.998);return facePoint(xx,u,Math.sqrt(Math.max(.001,1-u*u-xx*xx)))[2]}
 const skull=globe(hg,GOLD,facePoint,80,54,(x,y,z)=>gold.clone().lerp(cream,.80*Math.exp(-((x/.56)**4+((y+.36)/.46)**4))*Math.max(0,z)),.67);skull.userData.orchidXuHead=true;
 for(const s of [-1,1]){const ear=group(hg);ear.position.set(s*.558,.505,-.036);ear.rotation.z=-s*.19;ear.rotation.y=s*.13;globe(ear,GOLD,(x,y,z)=>[x*.171,y*.183,z*.125-(z>0?.047*Math.exp(-((x/.64)**2+(y/.68)**2))*z:0)],36,28,(x,y,z)=>gold.clone().lerp(C(0xd78d1c),.27*Math.max(0,z)*Math.exp(-(x*x+y*y)*3.2)),.71)}
 // Sculpted side-swept pompadour cap, continuous front to back. Fine grooves are actual surface relief.
 const hv=[],hi=[],hc=[],HM=96,HN=38;
 for(let j=0;j<=HN;j++)for(let k=0;k<=HM;k++){
  const a=k*Math.PI*2/HM,f=Math.sin(a),t=j/HN,front=smooth((f-.02)/.73),edge=mix(-.26+.10*f,.73+.035*Math.cos(2*a)-.025*Math.cos(a),front),phi=t*Math.acos(clamp(edge,-.94,.94)),u=Math.cos(phi),r=Math.sin(phi),x=r*Math.cos(a),z=r*Math.sin(a),q=facePoint(x,u,z);
  const sweep=Math.exp(-(((a-1.65)/1.0)**2))*Math.sin(Math.PI*t)**1.2,groove=.0045*Math.cos(30*a+4.7*t+.8*Math.sin(a*3))*Math.sin(Math.PI*t),thick=.026+.034*Math.sin(Math.PI*t)+.026*sweep+groove;
  hv.push(q[0]+x*thick,q[1]+u*thick+.020*sweep,q[2]+z*thick);
  const cc=C(HAIR).multiplyScalar(.94+.09*Math.cos(30*a+4.7*t)*Math.sin(Math.PI*t)+.07*sweep);hc.push(cc.r,cc.g,cc.b)
 }
 for(let j=0;j<HN;j++)for(let k=0;k<HM;k++){const a=j*(HM+1)+k,b=a+1,c=a+HM+1,d=c+1;hi.push(a,c,b,b,c,d)}
 const hair=mesh(hg,HAIR,hv,hi,hc,.64);hair.userData.orchidXuHair=true;
 const quiff=globe(hg,HAIR,(x,y,z)=>{const a=Math.atan2(z,x),r=.007*Math.cos(17*a+5*y)*Math.max(0,z);return [x*(.49+.025*y),.459+y*.213-.061*x+.027*Math.sin(2.9*x)*Math.max(0,z)+r,.235+z*.338+.036*x+r]},72,42,(x,y,z)=>C(HAIR).multiplyScalar(.92+.14*Math.max(0,z)+.06*Math.cos(17*Math.atan2(z,x)+5*y)),.52);quiff.userData.orchidXuQuiff=true;
 const crest=globe(hg,HAIR,(x,y,z)=>[x*.398-.048,.568+y*.124-.061*x,.175+z*.257+.028*x],56,32,(x,y,z)=>C(HAIR).multiplyScalar(.96+.08*Math.max(0,z)),.57);
 const face=group(hg),mosaic=group(hg);face.userData.orchidXuFace=true;mosaic.userData.orchidXuMosaic=true;mosaic.visible=false;
 function patch(outline,col,offset=.009){
  const cx=outline.reduce((n,p)=>n+p[0],0)/outline.length,cy=outline.reduce((n,p)=>n+p[1],0)/outline.length,vs=[cx,cy,surf(cx,cy)+offset],ids=[],M=outline.length,R=6;
  for(let j=1;j<=R;j++)for(const [x,y] of outline){const xx=mix(cx,x,j/R),yy=mix(cy,y,j/R);vs.push(xx,yy,surf(xx,yy)+offset)}
  for(let k=0;k<M;k++){const n=(k+1)%M;ids.push(0,1+n,1+k);for(let j=0;j<R-1;j++){const a=1+j*M+k,b=1+j*M+n,c=a+M,d=b+M;ids.push(a,b,c,b,d,c)}}
  return mesh(face,col,vs,ids,null,.76)
 }
 function curve(points,width,col,offset=.009){
  const vs=[],ids=[],N=28,K=10;
  for(let i=0;i<=N;i++){const t=i/N,u=1-t,[a,b,c]=points,x=u*u*a[0]+2*u*t*b[0]+t*t*c[0],y=u*u*a[1]+2*u*t*b[1]+t*t*c[1],dx=2*u*(b[0]-a[0])+2*t*(c[0]-b[0]),dy=2*u*(b[1]-a[1])+2*t*(c[1]-b[1]),len=Math.hypot(dx,dy)||1,r=width*(.13+.87*Math.sin(Math.PI*t)**.55);
   for(let j=0;j<K;j++){const th=j*Math.PI*2/K,xx=x-dy/len*r*Math.cos(th),yy=y+dx/len*r*Math.cos(th);vs.push(xx,yy,surf(xx,yy)+offset+r*.62*Math.sin(th))}}
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K,c=a+K,d=b+K;ids.push(a,b,c,b,d,c)}
  return mesh(face,col,vs,ids,null,.65)
 }
 for(const s of [-1,1]){
  const x=s*.244,y=.104,outline=[],pupil=[];
  for(let j=0;j<=24;j++){const t=j/24;outline.push([x-.145+.290*t,y+.018+ .004*Math.sin(Math.PI*t)])}
  for(let j=23;j>=1;j--){const t=j/24;outline.push([x-.145+.290*t,y+.018-.093*Math.sin(Math.PI*t)])}
  const eye=patch(outline,0xffdfa4,.018);eye.userData.orchidXuEye=true;
  for(let j=0;j<=20;j++){const t=j/20;pupil.push([x-.068+.136*t,y+.015])}
  for(let j=19;j>=1;j--){const t=j/20;pupil.push([x-.068+.136*t,y+.015-.076*Math.sin(Math.PI*t)])}
  patch(pupil,INK,.032);curve([[x-.151,y+.019],[x,y+.022],[x+.151,y+.018]],.021,INK,.036);
  curve([[s*.104,.248],[s*.214,.241],[s*.362,.335]],.040,INK,.023);
  curve([[s*.087,.273],[s*.060,.241],[s*.080,.212]],.006,0xd39220,.008);
 }
 const nose=globe(face,INK,(x,y,z)=>[x*.216*(.81+.19*y),-.072+y*.116,surf(0,-.072)+.028+z*.105],48,32,null,.43);nose.userData.orchidXuNose=true;
 curve([[-.177,-.303],[0,-.237],[.177,-.303]],.012,0x492e1e,.018);curve([[-.082,-.327],[0,-.337],[.082,-.327]],.006,0xe6a535,.008);
 // The fall reference has a peach/black pixelated human-like face, not a yellow blur.
 const mv=[],mi=[],mc=[],MX=14,MY=13,shades=[0xe6b48c,0xf2c09a,0xd39d76,0xeab792,0xc78d69,0xf5cba7,0xe4aa83];
 for(let row=0;row<MY;row++)for(let col=0;col<MX;col++){
  const x=-.61+(col+.5)*1.22/MX,y=-.55+(row+.5)*1.10/MY;if((x/.64)**2+(y/.61)**2>.99)continue;
  const dx=1.22/MX/2,dy=1.10/MY/2,base=mv.length/3;
  for(const [xx,yy] of [[x-dx,y-dy],[x+dx,y-dy],[x+dx,y+dy],[x-dx,y+dy]])mv.push(xx,yy,surf(xx,yy)+.046);
  let k=shades[(row*31+col*13+row*col*5)%shades.length];if(row>=11||row===10&&(col<4||col>9))k=(row+col)%2?0x302a2d:0x463d3d;else if(row===7&&(col===4||col===9))k=col===4?0x725344:0xf8e4d4;else if(row===3&&col>=5&&col<=8)k=0xb87963;
  const cc=C(k);for(let i=0;i<4;i++)mc.push(cc.r,cc.g,cc.b);mi.push(base,base+1,base+2,base,base+2,base+3)
 }
 mesh(mosaic,0xffffff,mv,mi,mc,1);
 // Continuous, compact arms and legs, with sleeve cuff relief and broad rounded paws.
 const L=32,K=24,limbs=[],inv=body.quaternion.clone(),axisZ=v(0,0,1),axisX=v(1,0,0),world=v();
 function makeLimb(kind,rig,cover=false){
  const n=(L+1)*K+2,vs=new Float32Array(n*3),cs=new Float32Array(n*3),ids=[];
  for(let i=0;i<L;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K,c=a+K,d=b+K;ids.push(a,b,c,b,d,c)}
  for(let j=0;j<K;j++){ids.push(n-2,(j+1)%K,j);ids.push(n-1,L*K+j,L*K+(j+1)%K)}
  for(let i=0;i<n;i++){const t=i>=n-2?(i===n-2?0:1):Math.floor(i/K)/L,th=i%K*Math.PI*2/K;const q=(cover?red.clone().lerp(dark,.30*smooth((t-.83)/.13)):gold.clone()).multiplyScalar(1+.018*Math.cos(th));cs.set([q.r,q.g,q.b],i*3)}
  const o=mesh(torso,cover?RED:GOLD,vs,ids,cs,cover?.88:.71,true);o.frustumCulled=false;if(cover){o.userData.orchidXuSleeve=true;return o}o.userData.orchidXuLimb=kind;const sleeve=kind==='arm'?makeLimb(kind,rig,true):null;limbs.push({kind,rig,o,sleeve});
 }
 arms.forEach(r=>makeLimb('arm',r));legs.forEach(r=>makeLimb('leg',r));
 const ar=[[0,.222],[.13,.242],[.25,.235],[.40,.208],[.55,.192],[.72,.195],[.84,.223],[.94,.155],[1,.004]],lr=[[0,.265],[.24,.28],[.51,.215],[.67,.199],[.80,.245],[.92,.179],[1,.004]];
 function sample(t,a){let j=1;while(j<a.length-1&&t>a[j][0])j++;return mix(a[j-1][1],a[j][1],smooth((t-a[j-1][0])/(a[j][0]-a[j-1][0])))}
 function sweep(o,kind,points,cover=false){
  const [a,b,c,d]=points,p=o.geometry.attributes.position;
  for(let i=0;i<=L;i++){
   const f=i/L,t=cover?f*.425:f,u=1-t,mid=a.clone().multiplyScalar(u*u*u).addScaledVector(b,3*u*u*t).addScaledVector(c,3*u*t*t).addScaledVector(d,t*t*t);
   const tan=b.clone().sub(a).multiplyScalar(3*u*u).addScaledVector(c.clone().sub(b),6*u*t).addScaledVector(d.clone().sub(c),3*t*t).normalize();
   const side=tan.clone().cross(Math.abs(tan.z)<.92?axisZ:axisX).normalize(),norm=tan.clone().cross(side).normalize(),extra=cover?sample(f,[[0,.056],[.28,.064],[.65,.040],[.84,.047],[.91,.052],[.96,.050],[1,.018]]):0,r=sample(t,kind==='arm'?ar:lr)+extra,depth=r*(kind==='arm'?.89:1.05);
   for(let j=0;j<K;j++){const ang=j*Math.PI*2/K,q=mid.clone().addScaledVector(side,r*Math.cos(ang)).addScaledVector(norm,depth*Math.sin(ang));if(kind==='leg'){world.copy(q).applyQuaternion(body.quaternion).add(body.position);if(world.y<.045){world.y=.045;q.copy(world.sub(body.position).applyQuaternion(inv))}}p.setXYZ(i*K+j,q.x,q.y,q.z)}
  }
  p.setXYZ(p.count-2,a.x,a.y,a.z);const ft=.425,fu=1-ft,end=cover?a.clone().multiplyScalar(fu*fu*fu).addScaledVector(b,3*fu*fu*ft).addScaledVector(c,3*fu*ft*ft).addScaledVector(d,ft*ft*ft):d.clone();if(kind==='leg'){world.copy(end).applyQuaternion(body.quaternion).add(body.position);if(world.y<.045){world.y=.045;end.copy(world.sub(body.position).applyQuaternion(inv))}}p.setXYZ(p.count-1,end.x,end.y,end.z);
  if(!o.userData.wound){const ids=o.geometry.index.array;if(volume(p.array,ids)<0){for(let i=0;i<ids.length;i+=3){const t=ids[i+1];ids[i+1]=ids[i+2];ids[i+2]=t}o.geometry.index.needsUpdate=true}o.userData.wound=true}
  p.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 
 function plantedLeg(o,rig,s){
  const pos=o.geometry.attributes.position,a=v(s*.275,-.46,.02).applyQuaternion(body.quaternion).add(body.position);
  const shoe=rig.shoe.position,px=body.position.x+s*clamp(Math.abs(shoe.x-body.position.x)*.73,.31,.68),pz=clamp(shoe.z,-.36,.53);
  const footY=clamp(shoe.y-.11,.045,.65),height=Math.max(.20,a.y-footY),baseZ=pz+.08;
  const rad=[[0,.245],[.23,.251],[.49,.198],[.64,.185],[.76,.224],[.89,.254],[.96,.237],[1,.207]];
  const depth=[[0,.235],[.35,.221],[.60,.189],[.75,.243],[.88,.320],[.96,.300],[1,.261]];
  for(let i=0;i<=L;i++){const t=i/L,k=smooth(t),x=mix(a.x,px,k),y=a.y-height*t,z=mix(a.z,baseZ,k)+.06*smooth((t-.68)/.32),rx=sample(t,rad),rz=sample(t,depth),yaw=s*.13,co=Math.cos(yaw),si=Math.sin(yaw);
   for(let j=0;j<K;j++){const q=j*2*Math.PI/K,X=rx*Math.cos(q),Z=rz*Math.sin(q),p=v(x+co*X+si*Z,y,z-si*X+co*Z);p.sub(body.position).applyQuaternion(inv);pos.setXYZ(i*K+j,p.x,p.y,p.z)}}
  const p0=a.clone().sub(body.position).applyQuaternion(inv),p1=v(px,a.y-height,baseZ+.06).sub(body.position).applyQuaternion(inv);pos.setXYZ(pos.count-2,p0.x,p0.y,p0.z);pos.setXYZ(pos.count-1,p1.x,p1.y,p1.z);
  const ids=o.geometry.index.array;if(volume(pos.array,ids)<0){for(let i=0;i<ids.length;i+=3){const x=ids[i+1];ids[i+1]=ids[i+2];ids[i+2]=x}o.geometry.index.needsUpdate=true}
  o.userData.wound=true;pos.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 for(const o of [belly,shirt,neck]){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=7)floor.push(v(p.getX(i),p.getY(i),p.getZ(i)))}
 for(const o of [skull,hair,quiff,crest]){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=7)floor.push(v(p.getX(i),p.getY(i)+1.325,p.getZ(i)+.027))}
 const bound=v(),update=root.updateMatrixWorld;
 root.userData.orchidDispose=()=>res.forEach(r=>r.dispose?.());
 root.updateMatrixWorld=function(force){
  const t=performance.now()-cryStart,fall=actorSide===0&&t>=0&&t<3000;face.visible=!fall;mosaic.visible=fall;
  let bottom=Infinity;for(const q of floor){bound.copy(q).applyQuaternion(body.quaternion);bottom=Math.min(bottom,bound.y)}
  const ideal=1.29-.16*Math.abs(body.rotation.z)-.10*Math.abs(body.rotation.x);
  body.position.y=Math.max(.055-bottom,Math.min(body.position.y,ideal));
  inv.copy(body.quaternion).invert();const local=p=>p.clone().sub(body.position).applyQuaternion(inv);
  for(const {kind,rig,o,sleeve} of limbs){const s=rig.s;
   if(kind==='arm'){const raw=local(rig.hand.position),el=local(rig.fore.position),a=v(s*.305,.575,.035),end=root.userData.golfGrip?raw.clone():v(s*clamp(.78+Math.abs(raw.x)*.22,.80,1.12),clamp(raw.y*.69-.61,-.88,.66),clamp(raw.z*.54,-.27,.48)),b=v(s*.69,clamp(.32+el.y*.19,.08,.60),clamp(el.z*.24,-.14,.28));const path=[a,b,end.clone().add(v(s*.045,.27,-.025)),end];sweep(o,kind,path);sweep(sleeve,kind,path,true)}
   else{if(Math.abs(body.rotation.z)<.66&&body.position.y>.93){plantedLeg(o,rig,s);continue}o.userData.wound=false;const a=v(s*.285,-.46,.02),raw=local(rig.shoe.position),k=local(rig.calf.position),p=v(s*clamp(Math.abs(raw.x)*.64,.30,.79),clamp(raw.y,-1.41,-.66),clamp(raw.z,-.28,.56));world.copy(p).applyQuaternion(body.quaternion).add(body.position);if(world.y<.16){world.y=.16;p.copy(world.sub(body.position).applyQuaternion(inv))}const b=v(s*clamp(Math.abs(k.x)*.55,.30,.64),clamp(k.y,-1.13,-.66),clamp(k.z*.35,-.15,.27)),toe=p.clone().add(v(s*.025,-.045,.235));sweep(o,kind,[a,b,p.clone().add(v(0,.045,-.10)),toe])}
  }
  return update.call(this,force)
 };
}


// Build in the same units as the stage (feet at 0, crown at 3.65).
// The stage owns the skeleton. Keep its joint transforms intact and drive a
// shorter articulated figure alongside it, including head turns and falls.
const portraitImage=typeof Image==='function'?new Image():null;
if(portraitImage)portraitImage.src=new URL('dailuwei-skin.webp?v=1',assetBase).href;
function tailoredDancer({torso,head,arms,legs,actorSide,makeTexture},egg,id){
 const ace=id==='ace',bron=id==='lebronbron',body=torso.parent,root=body.parent;
 torso.clear();head.clear();
 for(const a of arms){a.sleeve.clear();a.fore.clear();a.hand.clear()}
 for(const l of legs){l.thigh.clear();l.calf.clear();l.shoe.clear()}
 const V=(x=0,y=0,z=0)=>body.position.clone().set(x,y,z);
 const {sin,cos,PI,sqrt,abs,pow,exp}=Math,TAU=2*PI;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
 const smooth=x=>(x=clamp(x),x*x*(3-2*x)),bell=x=>exp(-x*x);
 const group=(p,x=0,y=0,z=0)=>{const g=new head.constructor();p.add(g);g.position.set(x,y,z);return g};
 const core=group(root),pivot=group(core,0,ace?2.54:bron?1.695:2.12),skull=group(pivot,0,-pivot.position.y);
 const skin=ace?0xb9d9f8:0xf0b18d,suit=ace?0x343b60:0xfff8f4,white=0xfffbff,ink=0x191622;
 const sides=[-1,1],expressions=[],joints=[],resources=[];
 // One indexed batch per joint and finish. Independent ornaments do not
 // require a material or a draw call per stitch, strand or finger.
 const seed=egg(core,white,0,0,0,1,1,1),Geometry=seed.geometry.constructor;
 const Attribute=seed.geometry.attributes.position.constructor,tint=seed.material.color.clone();
 core.remove(seed);
 const batches=new Map(),materials=new Map();
 let skinMap=null;
 const fallbackParts=[],mappedParts=[];
 function batch(parent,rough=.8){
  const key=parent.id+'/'+rough;
  if(!batches.has(key))batches.set(key,{parent,rough,pos:[],index:[],rgb:[]});
  return batches.get(key)
 }
 function finish(){
  for(const {parent,rough,pos,index,rgb,uv} of batches.values()){
   const obj=egg(parent,white,0,0,0,1,1,1),geo=new Geometry(1,3,2);
   for(const key in geo.attributes)geo.deleteAttribute(key);
   geo.setIndex(index);
   geo.setAttribute('position',new Attribute(new Float32Array(pos),3));
   geo.setAttribute('color',new Attribute(new Float32Array(rgb),3));
   geo.computeVertexNormals();obj.geometry=geo;resources.push(geo);
   const finishKey=uv?'portrait':rough;
   if(!materials.has(finishKey)){
    const m=obj.material.clone();m.vertexColors=true;m.roughness=rough;
    materials.set(finishKey,m);resources.push(m)
   }
   obj.material=materials.get(finishKey);
   if(uv){
    geo.setAttribute('uv',new Attribute(new Float32Array(uv),2));
    obj.material.map=skinMap;
    // Blend the cropped ends of the atlas into the skin of the chin
    // and forehead. The middle band keeps the full skin microdetail.
    obj.material.onBeforeCompile=shader=>{
     const map='#include <map_fragment>';
     shader.fragmentShader=shader.fragmentShader.replace(map,map+`

      float row = 1.0 - vMapUv.y;
      float panel = vMapUv.x * 3.0;
      float edge = abs(fract(panel) - .5);
      float temples = smoothstep(.29,.449,edge);
      float jaw = smoothstep(.909, .993, row);
      float hairStart = panel > 2.0 ? .038 : .072;
      if (panel < 1.) hairStart += .043 * (1. - smoothstep(.15,.46,panel));
      hairStart += .138 * temples;
      float hairline = 1.0 - smoothstep(hairStart, hairStart+.061, row);
      vec3 baseSkin = vec3(.675,.294,.182);
      diffuseColor.rgb = mix(diffuseColor.rgb,baseSkin,max(jaw,hairline));
     `)
    };
    mappedParts.push(obj)
   }
  }
  batches.clear()
 }
 // Sample returns x,y,z, optional linear brightness, optional sRGB tint.
 function grid(b,col,n,m,sample,wrap=false){
  const start=b.pos.length/3,w=wrap?n:n+1;
  for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
   const [x,y,z,k=1,c=col,blush=0]=sample(i/n,j/m);
   b.pos.push(x,y,z);tint.setHex(c);
   b.rgb.push(tint.r*k,tint.g*k*(1-.159*blush),tint.b*k*(1-.14*blush));
   if(j<m&&i<n){
    const a=start+j*w+i,d=start+j*w+(i+1)%w;
    b.index.push(a,d,a+w,d,d+w,a+w)
   }
  }
 }
 function oval(b,col,x,y,z,rx,ry,rz,tilt=0,n=16){
  grid(b,col,n,Math.ceil(n*.63),(u,v)=>{
   const a=u*TAU,f=(v-.5)*PI,X=rx*cos(f)*sin(a),Y=ry*sin(f);
   return [x+X*cos(tilt)-Y*sin(tilt),y+X*sin(tilt)+Y*cos(tilt),z+rz*cos(a)*cos(f)]
  },true)
 }
 // Shape-preserving cubic profile for both the solid and fitted clothing.
 function profile(rows){
  const slopes=rows.map((row,i)=>row.map((_,k)=>{
   const rate=j=>(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);
   if(!i)return rate(0);
   if(i===rows.length-1)return rate(i-1);
   const a=rate(i-1),b=rate(i);return a*b<=0?0:2*a*b/(a+b)
  }));
  return y=>{
   let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;
   const a=rows[i-1],b=rows[i],h=b[0]-a[0],t=clamp((y-a[0])/h),s=1-t;
   const val=k=>mix(a[k],b[k],smooth(t))+t*s*h*(s*slopes[i-1][k]-t*slopes[i][k]);
   return [val(1),val(2),a.length>3?val(3):0]
  }
 }
 function shell(b,col,rows,n=36,m=24,shade=()=>1){
  const radius=profile(rows);
  grid(b,col,n,m,(u,v)=>{
   const a=u*TAU,y=mix(rows[0][0],rows.at(-1)[0],v),[w,d,z]=radius(y);
   return [w*sin(a),y,z+d*cos(a),shade(a,y)]
  },true);
  return (x,y)=>{const [w,d,z]=radius(y);return z+d*sqrt(Math.max(.001,1-(x/w)**2))}
 }
 function cord(b,col,fn,r,n=16,k=7){
  let normal=V(0,0,1),binormal,center,rad;
  grid(b,col,k,n,(u,t)=>{
   if(!u){
    center=V(...fn(t));const dir=V(...fn(Math.min(1,t+.001))).sub(V(...fn(Math.max(0,t-.001)))).normalize();
    if(abs(dir.dot(normal))>.995)normal=V(1,0,0);
    binormal=dir.clone().cross(normal).normalize();normal=binormal.clone().cross(dir).normalize();
    rad=typeof r==='function'?r(t):r
   }
   return center.clone().addScaledVector(normal,rad*cos(TAU*u)).addScaledVector(binormal,rad*sin(TAU*u)).toArray()
  },true)
 }
 function seam(b,col,surface,pts,r,offset=.01){
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[X,Y]=pts[i];
   cord(b,col,t=>{const a=mix(x,X,t),h=mix(y,Y,t);return [a,h,surface(a,h)+offset]},r,7,6)
  }
 }
 // Rows define height, inner/outer edge, and stand-off from the body.
 function fabric(b,col,surface,s,rows){
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],d=rows[i];
   // Return both edges to the base so the lapel has a side wall.
   grid(b,col,12,5,(v,t)=>{
    const u=clamp((v*12-1)/10);
    if(!v||v===1){
     const y=mix(a[0],d[0],t),x=s*mix(a[1+u],d[1+u],t);
     return [x,y,surface(x,y)-.002,.51]
    }
    const y=mix(a[0],d[0],t),x=s*mix(mix(a[1],d[1],t),mix(a[2],d[2],t),u);
    return [x,y,surface(x,y)+mix(a[3],d[3],t)+.009*sin(PI*u),.84+.16*sin(PI*u)]
   })
  }
 }
 function button(b,x,y,z,r){
  oval(b,0x9c8573,x,y,z,r,r,r*.42);
  oval(b,0x493936,x,y,z+r*.27,r*.8,r*.8,r*.26);
  for(const s of sides)oval(b,ink,x+s*r*.27,y,z+r*.53,r*.12,r*.12,.003,0,8)
 }
 const coat=batch(core),face=batch(skull),gleam=batch(skull,.35);
 function aceSuit(){
  const front=shell(coat,suit,[[.67,.02,.02],[.70,.54,.39],[.76,.61,.42],[1.1,.86,.55],[1.54,1.1,.66],[2,1.25,.685],[2.32,1.31,.625],[2.49,1.26,.57],[2.62,1.04,.46],[2.72,.63,.32],[2.75,.01,.01]],72,52,
   (a,y)=>.91+.08*cos(a)-.26*bell((y-2.52)/.13));
  oval(coat,skin,0,.714,0,.518,.132,.352);
  const lapel=0x3d456c;
  for(const s of sides){
   fabric(coat,white,front,s,[[2.506,0,.54,.032],[2.29,0,.376,.043],[1.84,0,.005,.04]]);
   fabric(coat,lapel,front,s,[[2.68,.54,.58,.03],[2.34,.36,.89,.058],[2.245,.32,.63,.058],[2.18,.29,.78,.058],[1.63,0,.01,.062]]);
   seam(coat,0x202640,front,[[.89*s,2.34],[.63*s,2.245],[.78*s,2.18],[0,1.63]],.011,.059);
   fabric(coat,white,front,s,[[2.544,.483,.564,.058],[2.373,.065,.383,.078],[2.17,.186,.197,.078]]);
   fabric(coat,lapel,front,s,[[1.48,.47,.88,.036],[1.33,.46,.85,.048]]);
   seam(coat,0x25293f,front,[[.46*s,1.33],[.85*s,1.33]],.01,.044)
  }
  fabric(coat,0x4178b5,front,1,[[2.38,-.088,.088,.094],[2.27,-.128,.128,.105],[2.18,-.075,.075,.102]]);
  fabric(coat,0x4a83bf,front,1,[[2.19,-.073,.073,.078],[2,-.124,.124,.073],[1.72,-.004,.004,.069]]);
  fabric(coat,white,front,1,[[2.09,.765,.773,.042],[1.976,.57,.91,.047]]);
  fabric(coat,lapel,front,1,[[2,.55,.925,.06],[1.903,.545,.919,.06]]);
  seam(coat,0x212641,front,[[0,1.63],[-.035,1.3],[-.033,.72]],.011,.009);
  seam(coat,0x222840,(x,y)=>-front(x,y),[[0,2.56],[0,.71]],.008,-.004);
  button(coat,.025,1.5,front(.025,1.5)+.029,.058);
  // A rolled back collar high enough to cover the nape through a nod.
  grid(coat,lapel,64,12,(u,t)=>{
   const a=(u-.5)*3.28;
   const y=mix(2.265,2.672,t)-.07*sin(a)**2;
   const roll=.042*sin(t*PI)-.096*smooth((t-.786)/.214);
   return [(.89+roll)*sin(a),y,-(.597+.059*t+roll)*cos(a),.62+.38*t]
  })
 }
 function tux(){
  const dark=0x35272b;
  const front=shell(coat,suit,[[1.09,.01,.01],[1.105,.425,.285],[1.14,.447,.302],[1.4,.414,.289],[1.61,.411,.301],[1.9,.47,.302],[2,.407,.26],[2.09,.23,.18],[2.115,.015,.015]],56,48,
   (a,y)=>.96-.31*bell((y-2.05)/.13)-.12*bell((abs(sin(a))-.9)/.1));
  oval(coat,ink,0,1.108,0,.372,.223,.246);
  oval(coat,skin,0,2.14,0,.158,.189,.155);
  for(const s of sides){
   fabric(coat,dark,front,s,[[2.10,.105,.147,.028],[1.954,.076,.31,.035],[1.88,.068,.203,.037],[1.842,.062,.286,.037],[1.48,.035,.04,.033]]);
   seam(coat,0x554043,front,[[.31*s,1.954],[.203*s,1.88],[.286*s,1.842],[.04*s,1.48]],.005,.04);
   fabric(coat,white,front,s,[[2.069,0,.147,.048],[1.899,.075,.08,.056]]);
   fabric(coat,0xe7dcd9,front,s,[[1.46,.239,.389,.018],[1.417,.24,.39,.022]]);
   seam(coat,0xc9bbbb,front,[[.042*s,1.56],[.043*s,1.28],[.115*s,1.11]],.004,.016);
   fabric(coat,ink,front,s,[[1.30,0,.001,.018],[1.105,0,.103,.021]]);
   for(const y of [1.427,1.29])button(coat,.093*s,y,front(.093,y)+.021,.024);
   // Pinched bow with raised satin folds.
   grid(batch(core,.55),0xbe1824,28,16,(u,t)=>{
    const a=TAU*u,r=(.033+.045*t)*sqrt(1-clamp((t-.89)/.11)**2),f=sin(a);
    return [s*(.013+.155*t),2.008+r*f+.009*t,.337+r*.6*cos(a)-.014*bell(f*4)*(1-t),.72+.25*t+.15*cos(5*a)]
   },true)
  }
  oval(coat,0xa81825,0,2.009,.361,.038,.049,.031);
  seam(coat,0xccc2c1,front,[[0,1.96],[0,1.3]],.003,.014);
  fabric(coat,white,front,1,[[1.81,.265,.381,.016],[1.778,.268,.383,.022]])
 }
 // Radial locks run from crown to nape. Roll the fringe inward along
 // the last few percent of each lock so its cut edge has thickness.
 function hair(){
  const b=batch(skull,ace?.72:.42),col=ace?0x484955:0x17121d;
  const point=(a,t,extra=0)=>{
   const c=cos(a),front=smooth((c-(ace?.07:.486))/(ace?.82:.26));
   const cut=ace?mix(2.03,1.016,front):mix(2.87,1.032,front);
   const theta=t*(cut+(ace?1:.66)*(.023*sin(5*a+.6)+.012*sin(27*a)+.008*cos(57*a)));
   const phi=a+.073*(1-t)*sin(2*a+.8)+.047*(1-t);
   const wave=54*a+.4*sin(9*a)+.72*sin(3*t+4*a);
   const ends=smooth((t-.945)/.055);
   const r=((ace?.003:.005)*sin(wave)+.002*sin(97*a+t*5)+extra)*sin(theta)-ends*(ace?.065:.106);
   const width=ace?pow(Math.max(0,sin(theta)),.79):sin(theta);
   const x=((ace?.613:.827)*width+r)*sin(phi);
   const y=(ace?3.054:2.892)+(ace?.594:.778)*cos(theta)+extra*cos(theta)+ends*.015;
   const z=(ace?-.028:-.071)+((ace?.572:.821)*width+r)*cos(phi);
   const shine=bell((theta-1.03+.055*sin(3*a))/.18);
   return [x,y,z,(.88+.23*sin(wave)+.15*cos(89*a+4*t)+.15*sin(115*a)+.28*shine)*(1-.47*ends)]
  };
  grid(b,col,actorSide?136:192,actorSide?21:30,(u,v)=>point(TAU*u,v),true);
  // Tapered flyaways break the smooth silhouette, with shorter salt and
  // pepper strokes for the crew cut and longer highlights on the bob.
  for(let i=0;i<(actorSide?110:ace?700:378);i++){
   const a=i*2.39996,k=.5+.5*sin(i*145.6),h=.5+.5*sin(i*12.257);
   const end=.24+.67*h,start=end*(ace?.835:.14);
   grid(b,ace?(i%4===0?0x858591:0x676675):0x373044,1,ace?4:8,(u,t)=>{
    const angle=a+(u-.5)*((ace?.006:.003)+.011*(1-t))+(ace?.065:.018)*t*sin(i);
    const [x,y,z]=point(angle,mix(start,end,t),ace?.003+.018*t*k:.003+.003*k);
    return [x,y,z,.52+.61*k]
   })
  }
 }
 function blueFace(){
  const shape=[[2.275,.005,.005],[2.352,.34,.505],[2.5,.654,.606],[2.64,.758,.63],[2.81,.721,.604],[3.028,.587,.523],[3.28,.54,.467],[3.475,.383,.343],[3.573,.185,.175],[3.6,.001,.001]];
  const radii=profile(shape);
  const relief=(x,y)=>{
   const g=(cx,cy,w,h)=>bell((abs(x)-cx)/w)*bell((y-cy)/h);
   return .043*g(.375,2.827,.175,.149)+.065*g(0,2.561,.25,.13)+.032*g(0,2.864,.11,.082)
          -.04*g(.2,3.036,.169,.103)-.046*g(0,2.716,.235,.076)
  };
  const front=(x,y)=>{const [w,d]=radii(y);return d*sqrt(Math.max(.002,1-(x/w)**2))+relief(x,y)};
  grid(face,skin,88,56,(u,v)=>{
   const y=mix(2.35,3.6,v),[w,d]=radii(y),x=w*sin(u*TAU),c=cos(u*TAU);
   return [x,y,d*c+smooth(c*3)*relief(x,y),1-.28*bell((y-2.42)/.11)-.16*bell((y-3.357)/.076)-.09*bell((y-3.045)/.19)]
  },true);
  for(const s of sides){
   // Soft square acetate rim, slightly wider at the temple.
   const rim=t=>{
    const sq=a=>Math.sign(a)*pow(abs(a),.58),h=sq(sin(t*TAU));
    const x=s*(.232+(.216+.018*h)*sq(cos(t*TAU))+.012*h);
    return [x,3.02+.145*h,.651-.385*x*x]
   };
   cord(gleam,white,rim,t=>.022+.004*sin(TAU*t),72,10);
   cord(gleam,white,t=>[s*(.453+.147*smooth(t*2.3)),3.092-.052*t,.576-.75*t],.019,24);
   oval(gleam,white,s*.46,3.093,.569,.035,.032,.027);
   cord(face,0x424251,t=>{
    const x=s*(.07+.301*t),y=3.25+.038*sin(PI*t)-.047*t;
    return [x,y,front(x,y)+.014]
   },t=>.052*pow(sin(PI*t),.38)*(1.19-.57*t),24,10)
  }
  cord(gleam,white,t=>[(t-.5)*.087,3.079+.014*sin(PI*t),.651],.022);
  for(let e=0;e<(actorSide?1:3);e++){
   const g=group(skull),b=batch(g);expressions.push(g);
   for(const s of sides){
    const center=s*.186,y=3.026;
    const pt=(u,v)=>{
     const a=PI*(u-.5),x=center+.134*sin(a);
     const lo=y-.102*cos(a)-s*.033*sin(a),hi=y+[.064,.011,.123][e]*cos(a)-s*.033*sin(a);
     const h=mix(lo,hi,v),z=.572-.052*sin(a)**2-.031*s*sin(a)-.031*(2*v-1)**2*cos(a)**2;
     return [x,h,z]
    };
    grid(b,0xfffcf7,26,10,pt);
    cord(b,ink,t=>pt(t,1),t=>.004+.006*sin(PI*t),24);
    cord(b,0x585466,t=>pt(t,0),.004,24);
    const x=center+(e===2?0:e===1?.014:.045),h=y+(e===1?-.041:-.019),r=e===1?.031:.046;
    oval(b,0x151321,x,h,.576-s*(x-center)*.2,r,r,.019);
    oval(b,white,x+.014,h+.013,.595-s*(x-center)*.2,.011,.011,.005,0,10)
   }
   const mouth=(u,v)=>{
    const a=(u-.5)*PI,x=[.224,.263,.101][e]*sin(a),y=2.788+cos(a)*mix(-[.122,.152,.157][e],[.032,.051,.06][e],v);
    return [x,y,front(x,y)+.014,.55+.6*(1-v)]
   };
   grid(b,0x401524,32,12,mouth);
   grid(b,0xe05a79,24,6,(u,v)=>{
    const [x,y,z]=mouth(.5+.46*(u-.5),.027+v*sin(PI*u)**.6*(.38-.056*bell((u-.5)/.16)));
    return [x,y,z+.006,.72+.35*v]
   });
   cord(b,0xa4c9ee,t=>mouth(t,0),t=>.012*sin(t*PI),28)
  }
 }
 // Landmarks in the three 724-unit panels of the skin atlas. The expression
 // controls the brow, lid, cheek, lip and jaw relief as well as the UVs.
 function sculptFace(g,e,radii){
  const smile=e===1,shock=e===2;
  const center=[351,724+363,1448+366][e];
  const rows=profile([
   [2.134,721,590],[2.28,shock?715:687,610],
   [2.52,[569,551,595][e],627],[2.75,[427,406,400][e],649],
   [3.022,[216,213,205][e],685],[3.20,[101,101,90][e],680],
   [3.33,[55,49,31][e],680],[3.605,33,620]
  ]);
  const b=batch(g,.77);
  b.uv=[];
  const faceWidth=actorSide?76:124,faceHeight=actorSide?74:128;
  grid(b,white,faceWidth,faceHeight,(u,t)=>{
   const y=mix(2.134,3.605,t),[w,d,z]=radii(y);
   const angle=(u-.5)*PI,c=cos(angle),x=w*sin(angle),a=abs(x);
   const side=x<0?-1:1;
   const f=(cx,cy,rx,ry)=>bell((a-cx)/rx)*bell((y-cy)/ry);
   const eyeY=3.022+side*[.013,.009,.006][e],eyeX=shock?.204:.223;
   const browY=eyeY+[.127+.049*side,.134,.191][e]-.75*(a-.236)**2;
   const brow=f(.218,browY,.177,.064),furrow=f(.048,3.15,.017,.084);
   const socket=f(eyeX,eyeY,.174,.109),eye=f(eyeX,eyeY,.105,shock?.073:.045);
   const lid=f(eyeX,eyeY+(shock?.071:.041),.11,.016);
   const cheek=f(.336,smile?2.862:2.79,.179,.169);
   const bag=f(eyeX,eyeY-.085,.147,.034);
   const bridge=f(0,2.918,.075+.032*clamp((3-y)*4),.198);
   const alar=smile?.134:.117;
   const fold=bell((a-alar-.203*sin(clamp((2.865-y)*2.51)*1.49))/.023)*bell((y-2.604)/.21);
   const tip=f(0,2.805,.109,.079),wing=f(alar,2.769,.062,.051);
   const nostril=f(.088,2.754,.036,.019),septum=f(0,2.727,.034,.037);
   const width=[.233,.282,.131][e],along=clamp(a/width);
   const lipY=[2.52,2.531,2.469][e]+[-.019,.059,.002][e]*along**2;
   const gap=[.002,.048,.091][e]*sqrt(1-along**2);
   const lips=bell((y-lipY-gap-.025)/.024)+1.26*bell((y-lipY+gap+.034)/.031);
   const mouth=(.022*lips-[.014,.046,.088][e]*bell((y-lipY)/(gap+.015)))*bell((a/width)**4);
   const chin=f(0,shock?2.235:2.272,.205,.118),jowl=f(.346,2.423,.118,.136);
   const dz=.047*brow-.01*furrow-.043*socket+.04*eye+.009*lid+.015*bag
     +(smile?.075:.052)*cheek+.09*bridge+.116*tip+.091*wing+.026*septum
     -.034*nostril-.017*fold+.041*f(.055,2.568,.203,.149)+mouth
     +.051*chin+.034*jowl-.017*f(0,2.395,.145,.041);
   // Limit the UV footprint at the temples and jaw, where hair and the
   // neighbouring expression would otherwise bleed onto the turned face.
   const [py,scale]=rows(y);
   const raised=smooth((x+.16)/.32)*bell((y-3.186)/.151);
   const leftLid=f(.228,3.003,.119,.049);
   const innerBrow=f(.104,3.114,.139,.076);
   const corner=f(.23,2.506,.093,.084);
   const row=e===0?py-12*raised+10*innerBrow-12*corner+
    (x<0?leftLid*(234*(y-3.003)+4):0):py;
   const px=a*scale;
   const limit=338-74*smooth((2.58-y)/.36)-42*smooth((y-3.13)/.175);
   const edge=limit-54;
   const offset=px<edge?px:edge+54*Math.tanh((px-edge)/54);
   b.uv.push((center+side*offset)/2172,1-row/724);
   const shade=1.19-.29*smooth((y-3.16)/.14)-.074*furrow-.06*fold-.11*smooth((2.29-y)/.14);
   return [x,y,z+d*c+smooth(c*2.5)*dz,shade]
  });
 }
 function portrait(){
  if(makeTexture&&portraitImage){
   skinMap=makeTexture(portraitImage);skinMap.colorSpace='srgb';
   resources.push(skinMap)
  }
  const radii=profile([[2.134,.002,.004,.266],[2.156,.16,.18,.259],[2.233,.325,.346,.179],
   [2.383,.466,.483,.09],[2.576,.536,.539,.063],[2.837,.58,.588,.031],
   [3.095,.566,.601,.016],[3.292,.53,.558,.015],[3.475,.4,.41,0],[3.605,.001,.001,0]]);
  for(const s of sides){
   oval(face,0xdc9270,.553*s,2.677,.065,.094,.132,.074,s*.19,20);
   oval(face,0xb57254,.567*s,2.69,.125,.052,.088,.022,s*.17)
  }
  // Share the cranium behind the ears. The whole front surface, including
  // the jaw, cheek pads and fold lines, changes with each expression.
  grid(face,skin,28,34,(u,t)=>{
   const y=mix(2.134,3.605,t),[w,d,z]=radii(y);
   return [w*cos(PI*u),y,z-d*sin(PI*u)]
  });
  for(let e=0;e<(actorSide?1:3);e++){
   const g=group(skull);expressions.push(g);
   if(skinMap){
    sculptFace(g,e,radii);
    if(portraitImage.naturalWidth)continue
   }
   // Keep the procedural features visible on slow or offline connections.
   const fallback=group(g),b=batch(fallback);
   fallbackParts.push(fallback);
   const smile=e===1,wow=e===2,span=[.238,.329,.148][e],lipY=[2.538,2.512,2.477][e];
   const lip=x=>lipY+[ -.051,.061,.006 ][e]*(x/span)**2+.007*sin(x*10);
   const gap=x=>[.001,.062,.128][e]*sqrt(Math.max(0,1-(x/span)**2));
   function relief(x,y){
    const a=abs(x),f=(cx,cy,rx,ry)=>bell((a-cx)/rx)*bell((y-cy)/ry);
    const fold=bell((a-.153-.21*sin(clamp((2.79-y)*3.16)*1.39))/.023)*bell((y-2.58)/.196);
    const socket=f(.226,3,.168,.094),bag=f(.235,2.901,.15,.051);
    const cheek=f(.334,smile?2.83:2.777,.175,.145);
    const furrow=f(.054,3.134,.017,.075);
    const ridge=f(.20,3.118+(wow?.046:0),.185,.066);
    // Bridge broadens gradually into the tip, alar wings and columella.
    const bridge=f(0,2.926,.064+.05*clamp((3.066-y)*3),.19);
    const tip=f(0,2.798,.104,.079),wing=f(.114,2.767,.055,.044);
    const septum=f(0,2.75,.038,.043),nostril=f(.077,2.745,.04,.021);
    const chin=f(0,2.283,.197,.103),muzzle=f(.08,2.558,.188,.127);
    const z=.043*ridge-.014*furrow-.052*socket+.02*bag+(smile?.076:.05)*cheek
        +.088*bridge+.132*tip+.096*wing+.036*septum-.018*nostril
        +.062*muzzle+.012*f(.036,2.66,.017,.057)-.018*fold+.066*chin
        -.023*f(0,2.388,.139,.03)-.022*f(span,lip(span),.026,.041);
    const ao=1-.23*socket-.12*bag-.19*fold-.19*furrow-.28*f(0,2.725,.155,.037)
        -.25*f(0,2.4,.175,.051)-.35*bell((y-3.266)/.074)-.21*bell((a-.534)/.081);
    return [z,ao,skin,clamp(cheek+.52*tip)]
   }
   const front=(x,y)=>{
    const [w,d,z]=radii(y),c=sqrt(Math.max(0,1-(x/w)**2));
    return z+d*c+smooth(c*2.5)*relief(x,y)[0]
   };
   grid(b,skin,actorSide?54:84,actorSide?56:88,(u,t)=>{
    const y=mix(2.134,3.605,t),[w,d,z]=radii(y);
    const a=(u-.5)*PI,c=cos(a),x=w*sin(a),[dz,k,col,blush]=relief(x,y);
    return [x,y,z+d*c+smooth(c*2.5)*dz,k,col,blush]
   });
   const stroke=(col,path,r,offset=.006)=>cord(b,col,t=>{
    const [x,y]=path(t);return [x,y,front(x,y)+offset]
   },t=>r*pow(sin(t*PI),.55),24);
   for(const s of sides){
    stroke(0x572a20,t=>[s*(.045+.078*t),2.757+.01*sin(t*PI)-.004*t],.014,.013);
    stroke(0xc07f62,t=>[s*(.143+.025*sin(PI*t)),2.817-.084*t],.003);
    stroke(0xb87455,t=>[s*(.154+.21*sin(t*1.39)),2.787-t*.352],smile?.005:.003);
    const center=.228,eyeY=3.026+.013*s;
    const lid=(u,v)=>{
     const a=PI*(u-.5),x=center+.106*sin(a),h=cos(a);
     const low=eyeY+.014*sin(a)-[.023,.012,.068][e]*h;
     const high=eyeY+.014*sin(a)+[.038,.027,.073][e]*h;
     const y=mix(low,high,v);
     return [s*x,y,front(s*x,y)+.009+.021*h*(1-.57*(2*v-1)**2),.72+.28*(1-v)]
    };
    grid(b,0xfff0df,22,9,lid);
    // Iris and pupil terminate exactly at the moving lid margins.
    for(const [r,col,offset] of [[.047,0x4c2b20,.004],[.029,0x180f11,.007]]){
     grid(b,col,22,10,(u,v)=>{
      const [x,y]=lid(u,v),distance=Math.hypot(x-s*(center-.011),y-eyeY-.008);
      const q=Math.min(1,r/(distance||1)),xx=s*(center-.011)+(x-s*(center-.011))*q,yy=eyeY+.008+(y-eyeY-.008)*q;
      const uu=.5+Math.asin(clamp((s*xx-center)/.106,-1,1))/PI;
      const bot=lid(uu,0)[1],top=lid(uu,1)[1];
      return [xx,yy,lid(uu,clamp((yy-bot)/(top-bot||1)))[2]+offset]
     })
    }
    const [x,y,z]=lid(.5,.72);
    oval(b,white,x+.009,y,z+.01,.008,.007,.004,0,8);
    for(const j of [0,1]){
     cord(b,j?0x572d26:0xbb765b,t=>lid(t,j),t=>(j?.008:.004)*sin(t*PI)**.5,24);
     stroke(j?0xb46d50:0xd58e69,t=>{
      const [x,y]=lid(t,j);return [x,y+(j?.028:-.034)*sin(PI*t)**.6]
     },j?.004:.002)
    }
    for(const k of [-1,0,1])stroke(0xd0916c,t=>[s*(.317+.118*t),eyeY+.007+k*.042*t-.014*sin(PI*t)],.0028);
    stroke(0xd69972,t=>[s*(.113+.237*t),2.963-.042*sin(PI*t)],.003);
    const brow=t=>[s*(.061+.343*t),3.118+.068*sin(2.66*t)-.032*t+.024*s+(wow?.056:0)+(smile?.008:0)];
    grid(b,0x432b26,36,7,(t,u)=>{
     const [x,h]=brow(t),w=.036*pow(sin(PI*t),.35)*(1.23-.81*t);
     const y=h+w*(2*u-1);
     return [x,y,front(x,y)+.007+.017*sin(PI*u),.8+.21*sin(t*83+u*2)+.25*u]
    });
    stroke(0xc78560,t=>[s*(.041+.027*t),3.1+.128*t],.0035)
   }
   for(const h of [3.201,3.247])stroke(0xda9b75,t=>[(t-.5)*.394,h-.012*sin(PI*t)],.0028);
   const mouth=(t,v)=>{
    const x=span*sin(PI*(t-.5)),y=lip(x)+gap(x)*(2*v-1);
    return [x,y,front(x,y)+.016]
   };
   grid(b,0x431620,44,14,mouth);
   if(smile)grid(b,0xfff7e9,54,7,(t,v)=>{
    const [x,y,z]=mouth(t,.53+.47*v);
    return [x,y,z+.012,.92-.18*bell(sin(x*43)*6)-.28*v**4]
   });
   if(wow)grid(b,0xba5554,28,5,(u,v)=>{
    const [x,y,z]=mouth(.16+.68*u,.22*v*sin(u*PI));return [x,y,z+.004]
   });
   for(const s of sides){
    grid(b,s===1?0xb56059:0xd67a70,46,8,(t,v)=>{
     const [x,Y]=mouth(t,s===1?1:0),f=sin(PI*t);
     const y=Y+s*v*f*((s===1?.029:.044)+(s===1?.011*bell((abs(x)-.055)/.03):0));
     return [x,y,front(x,y)+.009+.013*(1-v)+.021*f*sin(PI*v),.8+.23*sin(v*PI)]
    })
   }
   if(!e)stroke(0x863d36,t=>{const x=(t*2-1)*span;return [x,lip(x)]},.006,.026)
  }
 }
 // One padded shell from the sole through the knee into the coat.
 // Radius and depth are continuous across the ankle. Bending changes
 // the ring centres, never the distance between separate rigid parts.
 function plushLeg(){
  const count=32,rows=27;
  const profileAt=profile([
   [0,.001,.001,.072],[.04,.23,.285,.085],[.09,.294,.357,.09],
   [.19,.302,.365,.086],[.26,.276,.332,.069],[.36,.222,.237,.016],
   [.46,.212,.207,.002],[.69,.237,.226,0],[.88,.271,.256,0],
   [.96,.25,.239,0],[1,.001,.001,0]
  ]);
  const sock=group(root),b=batch(sock);
  const rings=Array.from({length:rows+1},(_,i)=>profileAt(i/rows));
  const circle=Array.from({length:count},(_,j)=>[sin(TAU*j/count),cos(TAU*j/count)]);
  const centre=V(),across=V(),forward=V(),rotation=root.quaternion.clone();
  sock.userData.paddedLeg=true;
  grid(b,skin,count,rows,(u,t)=>{
   const [w,d,z]=rings[Math.round(t*rows)];
   return [sin(TAU*u)*w,t,d*cos(TAU*u)+z,.98-.22*bell(t/.08)-.25*smooth((t-.63)/.26)]
  },true);
  return (hip,foot,knee,yaw)=>{
   const mesh=sock.children[0],geometry=mesh.geometry,p=geometry.attributes.position;
   mesh.frustumCulled=false;
   const axis=hip.clone().sub(foot),length=axis.length();
   const direction=axis.clone().normalize();
   const swing=root.quaternion.clone().setFromUnitVectors(up,direction);
   const lift=smooth((.93-direction.y)/.62);
   const curve=knee.clone().sub(foot).addScaledVector(axis,-.5);
   const c=cos(yaw),s=sin(yaw);
   for(let i=0;i<=rows;i++){
    const t=i/rows,[w,d,z]=rings[i];
    // Keep a flat planted foot, then turn the whole slipper with a kick.
    rotation.identity().slerp(swing,mix(lift,1,smooth((t-.2)/.53)));
    across.set(c,0,-s).applyQuaternion(rotation);
    forward.set(s,0,c).applyQuaternion(rotation);
    const f=smooth((t-.13)/.87);
    const y=mix(-.207,.82,t)+.05*(1-smooth(t/.135))+(length-.64)*f;
    centre.copy(foot).addScaledVector(direction,y).addScaledVector(curve,4*f*(1-f));
    const plant=(1-lift)*(1-smooth((t-.13)/.6));
    centre.x=mix(centre.x,foot.x,plant);
    centre.y=mix(centre.y,foot.y+y,plant);
    centre.z=mix(centre.z,foot.z,plant);
    centre.addScaledVector(forward,z);
    for(let j=0;j<count;j++){
     const x=w*circle[j][0],depth=d*circle[j][1];
     p.setXYZ(i*count+j,centre.x+across.x*x+forward.x*depth,
      Math.max(.003,centre.y+across.y*x+forward.y*depth),centre.z+across.z*x+forward.z*depth)
    }
   }
   p.needsUpdate=true;geometry.computeVertexNormals()
  }
 }
 // Plush rabbit keychain. The hood is a bowl with an open, rolled rim.
 // A deterministic pile of short tufts follows the moving fabric panels.
 function fleece(b,col,n,m,surface,density=1){
  const hash=(i,j)=>{const z=sin(i*127.1+j*311.7)*43758.5453;return z-Math.floor(z)};
  const N=actorSide?Math.round(n*.68):n,M=actorSide?Math.round(m*.68):m;
  function point(u,v){
   const [x,y,z,dx,dy,dz,shade=1]=surface(u,v);
   const k=hash(Math.round(u*N),Math.round(v*M)),h=(k-.42)*.035;
   return [x+h*dx,y+h*dy,z+h*dz,(.58+.74*k)*shade]
  }
  grid(b,col,N,M,point,true);
  const count=Math.round(N*M*density*(actorSide?.86:1.25));
  for(let i=1;i<=count;i++){
   const u=hash(i,21),v=hash(i,17),k=hash(i,7);
   const [x,y,z,dx,dy,dz,shade=1]=surface(u,v);
   const n=V(dx,dy,dz).normalize(),a=V(0,1,0);
   if(abs(n.y)>.93)a.set(1,0,0);
   a.cross(n).normalize().applyAxisAngle(n,TAU*k);
   const side=n.clone().cross(a),size=.013+.013*hash(i,39);
   grid(b,col,1,2,(s,t)=>{
    const p=V(x,y,z).addScaledVector(n,size*(1.85*t-.18))
       .addScaledVector(a,size*(s-.5)*(1-.81*t))
       .addScaledVector(side,size*sin(t*4.1)*.69);
    return [p.x,p.y-t*.016,p.z,shade*(.42+.73*t+.43*k)]
   })
  }
 }
 const cocoa=0x78422a,caramel=0xa7603b,pad=0xf1be85;
 function fluff(b,x,y,z,w,h,d,col=cocoa,n=32){
  fleece(b,col,n,Math.round(n*.69),(u,v)=>{
   const f=PI*(v-.5),a=sin(u*TAU)*cos(f),q=sin(f),r=cos(u*TAU)*cos(f);
   return [x+a*w,y+q*h,z+r*d,a,q,r,.87+.12*q]
  },.72)
 }
 function bronSuit(){
  fleece(coat,0x925333,74,44,(u,v)=>{
   const f=PI*(v-.5),x=sin(TAU*u)*cos(f),y=sin(f),z=cos(TAU*u)*cos(f);
   const w=.678-.149*y;
   return [x*w,1.156+.766*y,z*w*.87,x,y,z,.95-.36*smooth((y-.34)/.42)]
  });
  fluff(coat,0,.815,-.552,.202,.207,.197,caramel,24);
  const center=2.354;
  fleece(face,0x935433,88,44,(u,v)=>{
   const a=u*TAU,f=mix(.81,PI,v),x=sin(a)*sin(f),y=cos(a)*sin(f),z=cos(f);
   return [.827*x,center+.808*y,-.028+.771*z,x,y,z,.93+.14*y]
  });
  fleece(face,caramel,84,13,(u,v)=>{
   const a=TAU*u,f=PI*(v-.18),x=sin(a),y=cos(a),r=.604+.092*cos(f);
   return [r*x,center+r*y,.494+.114*sin(f),x*cos(f),y*cos(f),sin(f),.87+.16*y]
  },1.26);
  for(const s of sides){
   // Cream outer ear, darker velvet inset and piping.
   oval(face,0xffefd2,s*.285,3.274,-.064,.173,.423,.118,-s*.224,26);
   oval(face,0x623325,s*.298,3.302,.003,.10,.325,.066,-s*.224,24);
   oval(face,0x94563d,s*.299,3.318,.045,.064,.261,.026,-s*.224,20)
  }
  const metal=batch(skull,.24);
  cord(metal,0xe3b15b,t=>[.124*sin(TAU*t),3.487+.152*cos(TAU*t),-.023],.023,36,9);
  shell(metal,0xd5a04e,[[3.068,.072,.072],[3.245,.076,.074],[3.283,.055,.054],[3.36,.048,.048]],20,12);
  for(const y of [3.19,3.225,3.257])cord(metal,0xffda7c,t=>[.074*sin(TAU*t),y,.074*cos(TAU*t)],.011,20);
  bronFace(center)
 }
 function bronFace(cy){
  // Continuous inset face with a full beard, broad nose and rounded cheeks.
  const brown=0x7b4331,beard=0x251b1d;
  for(let e=0;e<(actorSide?1:3);e++){
   const g=group(skull),b=batch(g),smiling=e===1,shock=e===2;
   expressions.push(g);
   function front(x,y){
    const a=abs(x),spot=(u,v,r,h)=>bell((a-u)/r)*bell((y-v)/h);
    return .478+.261*sqrt(Math.max(0,1-(x*x+y*y)/.355))
     +.065*spot(.301,-.055,.127,.121)+.037*spot(.208,.177,.163,.075)
     -.058*spot(.219,.099,.134,.083)+.044*spot(0,-.211,.27,.127)
     +.062*spot(0,.046,.079,.162)+.137*spot(0,-.041,.119,.074)
     +.09*spot(.116,-.067,.062,.049)+.076*spot(0,-.393,.288,.15)
   }
   const beardLine=x=>-.166+.338*pow(abs(x)/.55,2.85);
   grid(b,brown,actorSide?60:96,actorSide?32:51,(u,v)=>{
    const a=TAU*u,x=.595*v*sin(a),y=.595*v*cos(a);
    const hair=y<beardLine(x)&&abs(x)>.298||y<-.35-.063*bell(x/.189)||y>.439-.136*(x/.5)**4;
    const ao=.98-.28*smooth((v-.68)/.24)-.33*bell((y+.11)/.032)*bell(x/.137);
    return [x,cy+y,front(x,y),ao,hair?beard:brown]
   },true);
   // Curled beard follows jawline, leaving the mouth and smile lines free.
   grid(b,beard,72,19,(u,v)=>{
    const x=(u-.5)*1.092,h=sqrt(.339-x*x);
    const y=mix(-h,Math.min(h,beardLine(x)-(shock?.24:.203)*bell(x/.305)),v);
    const wave=sin(189*x+v*7)*sin(83*y-3*v);
    return [x,cy+y,front(x,y)+.012+(.021+.011*wave)*sin(PI*v),.88+.33*wave]
   });
   function stroke(col,path,r,off=.009){
    cord(b,col,t=>{
     const [x,y]=path(t);return [x,cy+y,front(x,y)+off]
    },t=>r*pow(sin(t*PI),.46),24,7)
   }
   for(const s of sides){
    const brow=t=>[s*(.074+.293*t),.178+.048*sin(t*2.84)-.025*t+(shock?.049:0)];
    stroke(0x2a191b,brow,.031);
    const eye=(u,v)=>{
     const a=(u-.5)*PI,x=s*(.204+.115*sin(a)),y=.085+.011*sin(a)+cos(a)*mix(shock?-.059:-.026,shock?.078:smiling?.02:.041,v);
     return [x,cy+y,front(x,y)+.013+.026*sin(PI*u),.86+.12*sin(PI*v)]
    };
    grid(b,0xffead8,24,9,eye);
    cord(b,0x321c1a,t=>eye(t,1),t=>.009*sin(PI*t),22);
    const [x,y,z]=eye(.48,.53),h=shock?.052:smiling?.026:.037;
    oval(b,0x351d18,x,y,z,.048,h,.019);
    oval(b,0x120e11,x,y,z+.01,.028,h*.91,.014);
    oval(b,white,x+.009,y+.009,z+.025,.008,.009,.004,0,10);
    stroke(0x5b3023,t=>[s*(.106+.214*t),.065-.042*sin(t*PI)],.005);
    stroke(0x331815,t=>[s*(.037+.098*t),-.082+.012*sin(t*PI)],.015,.012);
    stroke(0x653023,t=>[s*(.151+.172*t),-.065-.166*t+.027*sin(t*PI)],.006);
    stroke(beard,t=>[s*(.005+.31*t),-.134-.068*t*t+.019*sin(PI*t)],.038,.015)
   }
   const mouth=(u,v)=>{
    const a=(u-.5)*PI,x=sin(a)*[.266,.317,.126][e];
    const y=-.237+(shock?0:.067)*sin(a)**2+[.056,.091,.102][e]*cos(a)*(v*2-1);
    return [x,cy+y,front(x,y)+(shock?.04:.024)]
   };
   grid(b,0x41181b,34,9,mouth);
   if(!shock)grid(b,0xfff8eb,50,8,(u,v)=>{
    const [x,y,z]=mouth(u,(smiling?.46:.27)+(smiling?.54:.73)*v);
    return [x,y,z+.016,.97-.14*bell(6*sin(42*x))-.19*v**4]
   });
   else oval(b,0xc56161,0,cy-.3,front(0,-.3)+.045,.067,.028,.012);
   for(const j of [0,1])cord(b,j?0x66302b:0xae5a4e,t=>{
    const [x,y,z]=mouth(t,j);return [x,y,z+.012]
   },t=>(j?.013:.023)*sin(PI*t)**.55,32)
  }
 }
 function bronLimbs(sleeve,forearm,hand,thigh,calf,shoe){
  fluff(batch(sleeve),0,.43,0,.214,1.043,.218);
  fluff(batch(forearm),0,.48,0,.186,.997,.19,0x925435);
  fluff(batch(thigh),0,.53,0,.278,1.089,.26);
  fluff(batch(calf),0,.44,0,.228,1.041,.225,0x814427);
  fluff(batch(shoe),0,.012,.066,.247,.183,.279,cocoa,26);
  const palm=batch(hand),foot=batch(shoe);
  hand.scale.setScalar(1.16);
  oval(palm,pad,0,.083,0,.121,.134,.104);
  oval(palm,pad,-.089,.11,.048,.045,.084,.046);
  oval(foot,pad,0,-.059,.25,.185,.119,.125);
  for(let j=-1;j<=1;j++){
   oval(palm,pad,j*.064,.176,0,.039,.069,.053,0,12);
   oval(foot,pad,j*.091,-.022,.333,.057,.073,.062,0,12)
  }
 }
 function limbs(i){
  const arm=arms[i],leg=legs[i],s=arm.s;
  const sleeve=group(root),forearm=group(root),hand=group(root);
  const thigh=group(root),calf=group(root),shoe=group(root);
  const upper=batch(sleeve),lower=batch(forearm),palm=batch(hand);
  const sock=ace?plushLeg():null;
  if(ace){
   shell(upper,suit,[[-.465,.004,.004],[-.38,.187,.18],[-.15,.297,.295],[.18,.32,.312],[.77,.271,.274],[1.12,.239,.24],[1.35,.01,.01]]);
   shell(lower,suit,[[-.47,.002,.002],[-.2,.23,.23],[.09,.262,.259],[.65,.214,.218],[.89,.222,.219],[.94,.01,.01]]);
   shell(lower,white,[[.895,.175,.175],[.906,.202,.202],[1.04,.201,.201],[1.06,.167,.167]],30,9);
  }else if(bron){
   bronLimbs(sleeve,forearm,hand,thigh,calf,shoe);
   joints.push({s,arm,leg,sleeve,forearm,hand,thigh,calf,shoe});
   return
  }else{
   const shorts=batch(thigh),shin=batch(calf),boot=batch(shoe,.29);
   shell(upper,suit,[[-.325,.001,.001],[-.274,.085,.087],[-.08,.138,.14],[.18,.146,.148],[.63,.127,.126],[.75,.123,.123],[.76,.01,.01]]);
   shell(upper,ink,[[.67,.129,.129],[.759,.128,.128],[.77,.01,.01]],24,6);
   oval(upper,skin,0,.901,0,.104,.37,.103);
   shell(lower,skin,[[-.24,.001,.001],[-.09,.088,.089],[.22,.109,.105],[.75,.083,.08],[1.04,.076,.077],[1.15,.001,.001]]);
   shell(shorts,ink,[[-.335,.001,.001],[-.22,.168,.166],[.27,.196,.19],[.75,.196,.202],[.841,.203,.21],[.86,.001,.001]],36,30,
    (a,y)=>1+.12*cos(6*a+.5*y)-.29*bell((y-.721)/.018));
   oval(shorts,skin,0,.89,0,.127,.363,.129);
   shell(shin,skin,[[-.22,.01,.01],[0,.125,.125],[.27,.125,.124],[.79,.086,.091],[1,.08,.08]]);
   shell(shin,white,[[.373,.11,.11],[.391,.129,.13],[.48,.126,.128],[.51,.119,.121],[.95,.099,.103],[1.09,.095,.094]],32,20,
    (a,y)=>.96+.034*sin(15*a)-.09*bell((y-.496)/.02));
   shell(boot,0x1a141e,[[-.077,.01,.01,.05],[-.06,.15,.254,.069],[.001,.155,.246,.068],[.052,.141,.228,.055],[.087,.134,.164,.019],[.13,.113,.125,-.014],[.132,.01,.01,0]],36,22);
   shell(batch(shoe),0x100e17,[[-.126,.01,.01,.069],[-.121,.154,.259,.069],[-.076,.16,.262,.069],[-.06,.148,.253,.069]],36,10);
   for(let j=0;j<3;j++)cord(boot,0x443340,t=>[(t-.5)*.15,.126-.016*j-.026*(2*t-1)**2,.053+.036*j],.008,10)
  }
  const q=ace?1.48:.94;
  hand.scale.setScalar(q);
  oval(palm,skin,0,.062,0,.109,.134,.084);
  for(let j=0;j<4;j++){
   const a=j-1.5;
   oval(palm,skin,a*.051,.157-.014*abs(a),.016,.035,.099-.014*abs(a),.052,-a*.077,12)
  }
  oval(palm,skin,-s*.094,.067,.049,.047,.091,.05,.45*s);
  joints.push({s,arm,leg,sleeve,forearm,hand,thigh,calf,shoe,sock})
 }
 if(bron)bronSuit();else if(ace){aceSuit();blueFace()}else{tux();portrait()}
 if(ace){skull.position.y+=.022;skull.position.z=.032}
 if(!bron)hair();
 limbs(0);limbs(1);finish();
 const up=V(0,1),origin=V(),rest=ace?.972:bron?1.02:1.39;
 function align(obj,a,b){
  const d=b.clone().sub(a);
  obj.position.copy(a);obj.scale.y=d.length();obj.quaternion.setFromUnitVectors(up,d.normalize())
 }
 const project=(x,y,z)=>V(x,y-rest,z).applyQuaternion(core.quaternion).add(origin);
 const original=root.updateMatrixWorld;
 const showSkin=()=>{
  skinMap.needsUpdate=true;
  for(const o of mappedParts)o.visible=true;
  for(const o of fallbackParts)o.visible=false
 };
 if(skinMap){
  if(portraitImage.naturalWidth)showSkin();
  else{
   for(const o of mappedParts)o.visible=false;
   portraitImage.addEventListener('load',showSkin,{once:true})
  }
 }
 root.userData.orchidDispose=()=>{
  if(skinMap)portraitImage.removeEventListener('load',showSkin);
  resources.forEach(r=>r.dispose())
 };
 root.updateMatrixWorld=function(force){
  const elapsed=performance.now()-cryStart;
  const expression=actorSide!==0?0:elapsed>=0&&elapsed<1600?2:laughAmount()>.12?1:0;
  expressions.forEach((m,i)=>m.visible=i===expression);
  const drop=clamp((1.02-body.position.y)/.68);
  origin.set(body.position.x*.76,rest+(body.position.y-1.635)*(ace?.34:bron?.47:.68)+drop*(ace?.31:bron?.25:.09),0);
  core.rotation.set(body.rotation.x*.77,body.rotation.y,body.rotation.z*.83);
  core.position.copy(project(0,0,0));
  const nod=ace?.13:bron?.58:.75;
  pivot.rotation.set(head.rotation.x*nod,head.rotation.y*nod,head.rotation.z*nod);
  for(const {s,arm,leg,sleeve,forearm,hand,thigh,calf,shoe,sock} of joints){
   const shoulder=project(s*(ace?1.078:bron?.492:.402),ace?2.34:bron?1.48:1.899,0);
   const upper=arm.fore.position.clone().sub(arm.sleeve.position).normalize();
   const lower=arm.hand.position.clone().sub(arm.fore.position).normalize();
   // Keep the heavy jacket relaxed at rest, then fully extend on lifts.
   const relaxed=smooth((.32-upper.y)/.94);
   if(ace){
    upper.lerp(V(.23*s,-.95,.16),.83*relaxed).normalize();
    lower.lerp(V(-.17*s,-.74,.64),.78*relaxed).normalize();
    if(actorSide){
     const reach=smooth((upper.y+.25)/.75);
     upper.lerp(V(s*.54,.79,.23).applyQuaternion(core.quaternion),.46*reach).normalize();
     lower.lerp(V(s*.12,.89,.42).applyQuaternion(core.quaternion),.38*reach).normalize()
    }
   }else if(bron){
    const lift=smooth((upper.y+.26)/.78);
    upper.lerp(V(.86*s,.465,.21).applyQuaternion(core.quaternion),lift).normalize();
    lower.lerp(V(.44*s,.78,.38).applyQuaternion(core.quaternion),lift).normalize();
    lower.lerp(V(-.089*s,-.76,.645),.68*relaxed).normalize()
   }else{
    // Open the lifted arm around the wide bob, even on an inward lean.
    const lift=smooth((upper.y+.19)/.81);
    upper.lerp(V(s*.948,.258,.21).applyQuaternion(core.quaternion),lift).normalize();
    lower.lerp(V(s*.55,.786,.27).applyQuaternion(core.quaternion),lift).normalize();
    lower.lerp(V(-.635*s,-.43,.62),.88*relaxed).normalize()
   }
   const elbow=shoulder.clone().addScaledVector(upper,ace?.49:bron?.392:.397);
   const wrist=root.userData.golfGrip?arm.hand.position.clone():elbow.clone().addScaledVector(lower,ace?.444:bron?.343:.357);
   align(sleeve,shoulder,elbow);align(forearm,elbow,wrist);
   hand.position.copy(wrist);hand.quaternion.copy(root.userData.golfGrip?arm.hand.quaternion:forearm.quaternion);
   const hip=project(s*(ace?.247:bron?.304:.185),ace?.701:bron?.81:1.114,0);
   const foot=leg.shoe.position.clone();
   foot.x=mix(foot.x,body.position.x,ace?.411:bron?.26:.385);
   foot.y=(ace?.157:bron?.196:.129)+Math.max(0,foot.y-.14)*(ace?.61:bron?.65:.86);
   foot.z*=ace?.74:.9;
   const knee=hip.clone().lerp(foot,.5);
   const bend=leg.calf.position.clone().sub(leg.thigh.position.clone().lerp(leg.shoe.position,.5));
   knee.addScaledVector(bend,ace?.1:.214);
   if(sock){sock(hip,foot,knee,leg.shoe.rotation.y*.32);continue}
   align(thigh,hip,knee);align(calf,knee,foot);
   shoe.position.copy(foot);shoe.rotation.set(leg.shoe.rotation.x*.84,leg.shoe.rotation.y*.41,0)
  }
  return original.call(this,force)
 }
}

const root=document.getElementById('orchid-wardrobe');
if(root){
 const shirt='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 3 6 1 11l5 2 2-3v11h8V10l2 3 5-2-2-5-5-3a4 4 0 0 1-8 0Z"/></svg>';
 root.innerHTML='<button type="button" class="wardrobe-fab" aria-label="開啟衣櫥" aria-expanded="false" aria-controls="wardrobe-panel">'+shirt+'</button><div class="wardrobe-backdrop" hidden></div><section id="wardrobe-panel" role="dialog" aria-modal="true" aria-label="衣櫥" hidden><div class="wardrobe-heading"><h2>衣櫥</h2><button type="button" class="wardrobe-close" aria-label="關閉衣櫥">×</button></div><div class="wardrobe-tabs" role="group" aria-label="選擇舞者"><button type="button" data-role="main">主舞者</button><button type="button" data-role="backup">副舞者</button></div><div class="wardrobe-wallet"><span>嗨幣餘額</span><strong data-wardrobe-balance>0</strong></div><p class="wardrobe-beta" style="font-size:12px;text-align:center;margin:0 0 10px;color:#777783"'+(window.orchidProgress?.betaFree?'':' hidden')+'>DETA 版本免費</p><div class="wardrobe-items" role="group" aria-label="選擇服裝"></div><p class="wardrobe-summary" role="status" aria-live="polite"></p><button type="button" class="wardrobe-done">完成</button></section>';
 const fab=root.querySelector('.wardrobe-fab'),panel=root.querySelector('#wardrobe-panel'),backdrop=root.querySelector('.wardrobe-backdrop'),items=root.querySelector('.wardrobe-items');
 items.innerHTML=Object.entries(catalog).map(([id,o])=>'<button type="button" data-outfit="'+id+'"><span class="wardrobe-art">'+o.art+'</span><strong>'+o.name+'</strong><small class="wardrobe-check"></small></button>').join('');
 let message='';
 function paint(){
  const wallet=window.orchidProgress?.snapshot();
  root.querySelector('[data-wardrobe-balance]').textContent=(wallet?.coins||0).toLocaleString('zh-TW');
  root.querySelector('.wardrobe-summary').textContent=message||'主舞者：'+catalog[selected(0)].name+'　副舞者：'+catalog[selected(1)].name;
  root.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===role)));
  items.querySelectorAll('[data-outfit]').forEach(b=>{const id=b.dataset.outfit,has=owned(id),on=has&&state[role]===id;b.setAttribute('aria-pressed',String(on));b.dataset.locked=String(!has);b.querySelector('.wardrobe-check').textContent=window.orchidProgress?.betaFree?(on?'✓ 已穿戴 · DETA 版本免費':'DETA 版本免費'):on?'✓ 已穿戴':has?'穿戴':'H '+catalog[id].price+' · 解鎖'});
 }
 function setOpen(open,restore=true){
  panel.hidden=!open;backdrop.hidden=!open;fab.setAttribute('aria-expanded',String(open));
  if(open){message='';paint();root.querySelector('[data-role="'+role+'"]')?.focus({preventScroll:true})}else if(restore)fab.focus({preventScroll:true});
 }
 fab.onclick=()=>setOpen(panel.hidden);
 backdrop.onclick=()=>setOpen(false);
 root.querySelector('.wardrobe-close').onclick=()=>setOpen(false);
 root.querySelector('.wardrobe-done').onclick=()=>setOpen(false);
 root.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;message='';paint()});
 items.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.outfit,o=catalog[id];message='';
  if(!owned(id)){
   const wallet=window.orchidProgress?.snapshot();
   if(!wallet||wallet.coins<o.price){message='嗨幣不足，還需要 '+Math.max(0,o.price-(wallet?.coins||0))+' 嗨幣。';paint();return}
   if(!confirm('使用 '+o.price+' 嗨幣解鎖「'+o.name+'」？'))return;
   const r=window.orchidProgress?.purchase(id);
   if(!r?.ok){message=r?.reason==='storage'?'無法保存購買，未扣除嗨幣。':'嗨幣不足，未完成購買。';paint();return}
   message='已解鎖 '+o.name+'！';
  }
  choose(role,id);paint();
 });
 window.addEventListener?.('storage',()=>{if(!panel.hidden)paint()});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();setOpen(false)}else if(e.key==='Tab'&&!panel.hidden){const buttons=[...panel.querySelectorAll('button')],first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 const main=root.closest('main');
 if(main&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(main.hidden)setOpen(false,false)}).observe(main,{attributes:true,attributeFilter:['hidden']});
 paint();
}
function frameShot(shot,aspect,spread){
 if(selected(0)==='default'&&selected(1)==='default')return shot;
 // Keep the full stage in frame in every pose, including slide close-ups.
 // The outer hand of a broad-shouldered backup sweeps beyond the
 // standard margin at the start of an orbit.
 const margin=selected(1)==='ace'?4.88:3.35;
 const a=Math.max(.15,aspect),wide=(2*spread+margin)/a;
 return {...shot,height:Math.max(shot.height,5.05,wide),target:1.78,elevation:Math.max(-.15,Math.min(1.55,shot.elevation))};
}
window.orchidWardrobe={selected,choose,snapshot,applyModel,applyModelById(id,rig,egg,side=0){if(!valid(id))return false;const actor=rig.torso.parent.parent;catalog[id].model?.({...rig,actorSide:side},egg);actor.userData.orchidOutfit=id;return true},frameShot,resetExpression,onPerfect,onFall,items:()=>Object.entries(catalog).map(([id,o])=>({id,name:o.name,art:o.art,price:o.price||0,owned:owned(id)}))};
})();