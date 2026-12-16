(()=>{
'use strict';
const KEY='orchidonWardrobeV1';
const preview='<img class="milkfrog-photo" src="milkfrog-preview.webp" width="632" height="1264" alt="奶蛙套裝" decoding="async">';
const original='<svg viewBox="0 0 110 132" aria-hidden="true"><circle cx="55" cy="23" r="12" fill="#83777b"/><path d="M43 20Q42 7 55 8Q69 8 68 22L61 17L48 22Z" fill="#252330"/><path d="M42 42L23 71M68 42L87 71" stroke="#252330" stroke-width="13" stroke-linecap="round"/><path d="M42 36Q55 32 68 36L74 76Q55 85 36 76Z" fill="#252330"/><path d="M44 76L35 114M65 76L76 114" stroke="#252330" stroke-width="16" stroke-linecap="round"/><path d="M39 58H71" stroke="#f35d50" stroke-width="4"/><path d="M26 120H41M69 120H84" stroke="#55505b" stroke-width="10" stroke-linecap="round"/></svg>';
const themes={
 bunny:{name:'雲朵兔',base:0xe6dce9,belly:0xfff3f0,tip:0xc9adc9,eye:0xa88b9e,accent:0xe7aebd},
 bear:{name:'焦糖熊',base:0xbc9271,belly:0xf2dcc0,tip:0x95705b,eye:0x926a53,accent:0xe2b99a},
 cat:{name:'霧藍貓',base:0x92aebd,belly:0xe8f0f0,tip:0x697f92,eye:0xc5d8bc,accent:0xdcaeae},
 penguin:{name:'奶霜企鵝',base:0x697787,belly:0xfff7e5,tip:0xd8a16a,eye:0xb4c2cf,accent:0xe7af70},
 panda:{name:'竹林熊貓',base:0xe6e6df,belly:0xfff9ed,tip:0x4f535d,eye:0x454650,accent:0xa4b69a},
 space:{name:'星際布偶',base:0xaaa0c7,belly:0xe8e3f5,tip:0x756d99,eye:0x9bd6d6,accent:0xf3d598}
};
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function art(id,t){
 const b=hex(t.base),c=hex(t.belly),d=hex(t.tip),a=hex(t.accent),e=hex(t.eye);
 let top='',detail='';
 if(id==='bunny')top=[43,67].map((x,i)=>'<g transform="rotate('+(i?13:-13)+' '+x+' 21)"><ellipse cx="'+x+'" cy="21" rx="10" ry="25" fill="'+b+'"/><ellipse cx="'+x+'" cy="19" rx="4" ry="16" fill="'+a+'"/></g>').join('');
 if(id==='bear'||id==='panda')top=[32,78].map(x=>'<circle cx="'+x+'" cy="32" r="14" fill="'+(id==='panda'?d:b)+'"/><circle cx="'+x+'" cy="32" r="7" fill="'+a+'"/>').join('');
 if(id==='cat')top='<path d="M25 48Q23 14 31 15L51 39M59 39L79 15Q87 14 85 48" fill="'+b+'"/><path d="M30 36L32 23L43 36M67 36L78 23L80 36" fill="'+a+'"/>';
 if(id==='space')top='<path d="M55 33V12" stroke="'+d+'" stroke-width="5" stroke-linecap="round"/><circle cx="55" cy="9" r="7" fill="'+a+'"/>';
 detail=id==='penguin'?'<path d="M48 63Q55 58 62 63L55 70Z" fill="'+a+'"/>':'<path d="M51 66Q55 69 59 66" stroke="#64535c" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
 if(id==='space')detail+='<circle cx="55" cy="88" r="9" fill="'+a+'"/><circle cx="55" cy="88" r="3" fill="#fff5d7"/>';
 return '<svg viewBox="0 0 110 144" aria-hidden="true"><ellipse cx="55" cy="137" rx="35" ry="5" fill="#5f526b" opacity=".10"/>'+top+'<path d="M29 73Q9 79 13 105Q18 117 27 106L39 81M81 73Q101 79 97 105Q92 117 83 106L71 81" fill="'+b+'" stroke="'+b+'" stroke-width="4" stroke-linejoin="round"/><ellipse cx="19" cy="102" rx="8" ry="11" fill="'+d+'"/><ellipse cx="91" cy="102" rx="8" ry="11" fill="'+d+'"/><rect x="29" y="108" width="23" height="28" rx="12" fill="'+d+'"/><rect x="58" y="108" width="23" height="28" rx="12" fill="'+d+'"/><path d="M55 32C81 32 89 55 89 79C94 106 79 122 55 122C31 122 16 106 21 79C21 55 29 32 55 32Z" fill="'+b+'"/><ellipse cx="55" cy="95" rx="25" ry="24" fill="'+c+'"/><ellipse cx="42" cy="53" rx="9" ry="10" fill="'+e+'"/><ellipse cx="68" cy="53" rx="9" ry="10" fill="'+e+'"/><ellipse cx="43" cy="54" rx="4" ry="5.5" fill="#282630"/><ellipse cx="67" cy="54" rx="4" ry="5.5" fill="#282630"/><circle cx="41" cy="52" r="1.5" fill="#fff"/><circle cx="65" cy="52" r="1.5" fill="#fff"/>'+detail+'<ellipse cx="42" cy="39" rx="17" ry="5" fill="white" opacity=".13"/></svg>';
}
const catalog={default:{name:'經典套裝',art:original},milkfrog:{name:'奶蛙套裝',art:preview,model:milkfrog}};
for(const [id,t] of Object.entries(themes))catalog[id]={name:t.name,art:art(id,t),price:window.orchidProgress?.prices[id]||0,model:(rig,egg)=>milkfrog(rig,egg,{...t,kind:id})};
catalog.banana={name:'黃子蕉',art:"<svg class=\"banana-photo\" viewBox=\"0 0 384 384\" role=\"img\" aria-label=\"黃子蕉，兩隻短手與兩隻短腳\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"hzjPeel\" x1=\"0\" y1=\".15\" x2=\"1\" y2=\".8\" gradientUnits=\"objectBoundingBox\"><stop stop-color=\"#a18b19\"/><stop offset=\".22\" stop-color=\"#d8c326\"/><stop offset=\".53\" stop-color=\"#f5e44c\"/><stop offset=\".79\" stop-color=\"#dfc626\"/><stop offset=\"1\" stop-color=\"#a28a1b\"/></linearGradient><radialGradient id=\"hzjFur\"><stop stop-color=\"#cdbda7\"/><stop offset=\"1\" stop-color=\"#97846b\"/></radialGradient><linearGradient id=\"hzjStem\"><stop stop-color=\"#80663b\"/><stop offset=\"1\" stop-color=\"#48391b\"/></linearGradient><clipPath id=\"hzjFaceClip\"><path d=\"M136 162C137 123 170 108 199 113C231 119 254 136 254 165C254 191 226 210 202 219C181 221 139 193 136 162Z\"/></clipPath></defs><ellipse cx=\"194\" cy=\"347\" rx=\"79\" ry=\"8\" fill=\"#52462c\" opacity=\".10\"/><g fill=\"url(#hzjFur)\" stroke=\"#9c8a6d\" stroke-width=\"1.7\" stroke-linejoin=\"round\"><path d=\"M153 302Q143 313 145 328Q139 340 155 342L171 342Q181 338 175 329L177 306Z\"/><path d=\"M214 306L216 329Q210 339 223 342L239 342Q251 339 244 328Q246 314 237 302Z\"/><path d=\"M132 246Q117 252 107 268Q100 282 107 288Q114 292 120 282L145 265Z\"/><path d=\"M255 246Q270 252 280 268Q287 282 280 288Q273 292 267 282L242 265Z\"/></g><path d=\"M178 70L164 31Q163 23 179 22Q188 21 190 28L199 69Z\" fill=\"url(#hzjStem)\" stroke=\"#5a4727\" stroke-width=\"2\"/><ellipse cx=\"176\" cy=\"25\" rx=\"12\" ry=\"5\" fill=\"#9d8150\"/><path d=\"M184 63C221 62 262 101 273 156C288 223 263 297 221 319C196 333 153 318 133 291C105 253 112 203 117 160C122 112 142 72 184 63Z\" fill=\"url(#hzjPeel)\" stroke=\"#8d791b\" stroke-width=\"2.2\"/><path d=\"M164 77C142 122 133 184 138 238Q141 279 165 303\" fill=\"none\" stroke=\"#bca21d\" stroke-width=\"7\" opacity=\".60\" stroke-linecap=\"round\"/><path d=\"M218 83C260 135 269 216 245 270Q229 306 207 315\" fill=\"none\" stroke=\"#b49b20\" stroke-width=\"5\" opacity=\".65\" stroke-linecap=\"round\"/><path d=\"M176 83C162 101 159 113 157 124M178 235Q163 283 186 301\" fill=\"none\" stroke=\"#fff1a1\" stroke-width=\"8\" opacity=\".43\" stroke-linecap=\"round\"/><path d=\"M150 298Q171 322 201 316Q220 314 225 311Q219 330 193 329Q163 326 150 298Z\" fill=\"#7b6525\" opacity=\".8\"/><path d=\"M136 162C137 123 170 108 199 113C231 119 254 136 254 165C254 191 226 210 202 219C181 221 139 193 136 162Z\" fill=\"#a89b89\" stroke=\"#b69d23\" stroke-width=\"6\"/><image href=\"banana-face.webp\" x=\"130\" y=\"107\" width=\"130\" height=\"120\" preserveAspectRatio=\"xMidYMid slice\" clip-path=\"url(#hzjFaceClip)\"/><path d=\"M136 162C137 123 170 108 199 113C231 119 254 136 254 165C254 191 226 210 202 219C181 221 139 193 136 162Z\" fill=\"none\" stroke=\"#d3b92a\" stroke-width=\"3\"/><g stroke=\"#99886f\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\".6\"><path d=\"M154 339l1-4M163 340l1-4M225 339l1-4M234 340l-1-4\"/></g></svg>",price:window.orchidProgress?.prices.banana||0,model:bananaCat};
catalog.xuweini={name:'許維尼',art:"<svg viewBox=\"0 0 200 260\" role=\"img\" aria-label=\"許維尼\"><defs><radialGradient id=\"x5gold\" cx=\".37\" cy=\".25\" r=\".85\"><stop stop-color=\"#ffd361\"/><stop offset=\".62\" stop-color=\"#f6b522\"/><stop offset=\"1\" stop-color=\"#cf8718\"/></radialGradient><linearGradient id=\"x5red\" x2=\".8\" y2=\"1\"><stop stop-color=\"#ee5654\"/><stop offset=\"1\" stop-color=\"#b92d34\"/></linearGradient><linearGradient id=\"x5hair\" x2=\".6\" y2=\"1\"><stop stop-color=\"#47434a\"/><stop offset=\"1\" stop-color=\"#1d1c22\"/></linearGradient></defs><ellipse cx=\"100\" cy=\"249\" rx=\"66\" ry=\"5\" fill=\"#4e3c34\" opacity=\".12\"/><g fill=\"url(#x5gold)\"><path d=\"M59 191Q46 208 51 230Q39 247 60 248H79Q89 246 86 233L91 198Z\"/><path d=\"M109 198L114 233Q111 246 121 248H140Q161 247 149 230Q154 208 141 191Z\"/><ellipse cx=\"100\" cy=\"176\" rx=\"54\" ry=\"49\"/><path d=\"M47 139Q27 155 28 179Q24 198 40 201Q56 203 62 184L73 153Z\"/><path d=\"M153 139Q173 155 172 179Q176 198 160 201Q144 203 138 184L127 153Z\"/><circle cx=\"48\" cy=\"39\" r=\"16\"/><circle cx=\"152\" cy=\"39\" r=\"16\"/></g><path d=\"M52 124Q100 108 148 124L166 148L148 163L138 151Q100 162 62 151L52 163L34 148Z\" fill=\"url(#x5red)\"/><path d=\"M62 151Q100 162 138 151M64 122Q100 135 136 122\" stroke=\"#ad292e\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M39 65Q38 29 100 29Q162 29 161 65L157 97Q164 132 100 136Q36 132 43 97Z\" fill=\"url(#x5gold)\"/><path d=\"M39 88Q20 45 51 23Q83 3 120 18Q159 21 167 54L161 86L151 71L146 50Q114 58 88 45Q58 35 52 62L47 87Z\" fill=\"url(#x5hair)\"/><path d=\"M56 28Q89 6 130 27M61 34Q89 18 133 37\" stroke=\"#6b6570\" stroke-width=\"2\" opacity=\".38\" fill=\"none\" stroke-linecap=\"round\"/><ellipse cx=\"100\" cy=\"108\" rx=\"27\" ry=\"21\" fill=\"#f9c34c\" opacity=\".7\"/><g fill=\"none\" stroke=\"#292027\" stroke-linecap=\"round\"><path d=\"M66 69Q77 81 88 80M112 80Q123 81 134 69\" stroke-width=\"5\"/><path d=\"M65 89L88 90M112 90L135 89\" stroke-width=\"3\"/></g><path d=\"M72 91Q77 104 84 91M116 91Q123 104 128 91\" fill=\"#292027\"/><path d=\"M85 97Q100 91 115 97Q118 105 100 111Q82 105 85 97Z\" fill=\"#292027\"/><path d=\"M84 121Q100 111 116 121\" stroke=\"#492e1e\" stroke-width=\"2.5\" stroke-linecap=\"round\" fill=\"none\"/></svg>",price:window.orchidProgress?.prices.xuweini||0,model:xuWeiniSculpt};
catalog.dailuwei={name:'大尾鱸鰻',art:"<svg viewBox=\"0 0 180 225\" role=\"img\" aria-label=\"大尾鱸鰻\"><defs><radialGradient id=\"dlSkin\" cx=\".37\" cy=\".28\"><stop stop-color=\"#f2c7a4\"/><stop offset=\"1\" stop-color=\"#c78965\"/></radialGradient><linearGradient id=\"dlHair\" x2=\".6\" y2=\"1\"><stop stop-color=\"#46404a\"/><stop offset=\".6\" stop-color=\"#24222b\"/><stop offset=\"1\" stop-color=\"#16151c\"/></linearGradient><linearGradient id=\"dlSuit\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#ded9d7\"/></linearGradient></defs><ellipse cx=\"90\" cy=\"216\" rx=\"40\" ry=\"4\" fill=\"#63505e\" opacity=\".13\"/><path d=\"M65 174L64 196L56 209Q56 215 72 215H82L84 176M97 176L99 213Q120 218 124 211L115 198L115 174\" fill=\"#26232c\"/><path d=\"M70 178L66 200L78 200L82 178M98 178L102 200L114 200L110 178\" fill=\"#eeeae7\"/><path d=\"M60 142Q43 153 50 170L65 166M120 142Q137 153 130 170L115 166\" fill=\"none\" stroke=\"#d7a180\" stroke-width=\"15\" stroke-linecap=\"round\"/><path d=\"M65 162L64 183H85L90 176L95 183H116L115 162\" fill=\"#25232d\"/><path d=\"M58 130L80 118H100L122 130L126 150L115 154L117 171Q90 178 63 171L65 154L54 150Z\" fill=\"url(#dlSuit)\" stroke=\"#d5d0ce\" stroke-width=\"1.3\"/><path d=\"M79 120L72 140L87 163L90 140L93 163L108 140L101 120\" fill=\"#353039\"/><path d=\"M80 125L90 130L100 125L99 136L90 132L81 136Z\" fill=\"#bd354b\"/><circle cx=\"94\" cy=\"159\" r=\"2.5\" fill=\"#514b52\"/><circle cx=\"94\" cy=\"167\" r=\"2.5\" fill=\"#514b52\"/><path d=\"M90 13C37 11 20 44 24 91Q24 131 60 139L120 139Q157 131 156 91C160 44 143 11 90 13Z\" fill=\"url(#dlHair)\"/><path d=\"M49 56Q90 30 131 56L127 94Q123 123 91 135Q59 124 53 94Z\" fill=\"url(#dlSkin)\"/><path d=\"M37 64Q33 21 89 16Q146 21 143 64L133 80L129 56Q90 69 51 54L47 79Z\" fill=\"url(#dlHair)\"/><defs><clipPath id=\"dlPreviewFaceClip\" clipPathUnits=\"userSpaceOnUse\"><path d=\"M48 57H132L127 94Q123 123 91 135Q59 124 53 94Z\"/></clipPath></defs><g clip-path=\"url(#dlPreviewFaceClip)\"><image href=\"dailuwei-faces.webp?v=2\" x=\"48\" y=\"57\" width=\"252\" height=\"79\" preserveAspectRatio=\"none\"/></g><path d=\"M49 43Q85 16 128 42\" fill=\"none\" stroke=\"#746774\" stroke-width=\"3\" opacity=\".35\" stroke-linecap=\"round\"/></svg>",price:window.orchidProgress?.prices.dailuwei||0,model:dailuweiModel};
catalog.ace={name:'A•C•E',art:"<svg viewBox=\"0 0 200 252\" role=\"img\" aria-label=\"A•C•E\"><defs><radialGradient id=\"aceBlue\" cx=\".34\" cy=\".22\" r=\".85\"><stop stop-color=\"#d5e9ff\"/><stop offset=\"1\" stop-color=\"#8eb5e3\"/></radialGradient><linearGradient id=\"aceSuit\" x2=\".7\" y2=\"1\"><stop stop-color=\"#4b567d\"/><stop offset=\"1\" stop-color=\"#28314f\"/></linearGradient><linearGradient id=\"aceHair\" x2=\"0\" y2=\"1\"><stop stop-color=\"#74747e\"/><stop offset=\"1\" stop-color=\"#33343d\"/></linearGradient></defs><ellipse cx=\"100\" cy=\"243\" rx=\"60\" ry=\"5\" fill=\"#384354\" opacity=\".15\"/><g fill=\"url(#aceBlue)\"><path d=\"M69 202L68 229Q49 241 68 244H93Q99 243 99 229L98 201ZM102 201L101 229Q101 243 107 244H132Q151 241 132 229L131 202Z\"/><ellipse cx=\"29\" cy=\"160\" rx=\"16\" ry=\"22\"/><ellipse cx=\"171\" cy=\"160\" rx=\"16\" ry=\"22\"/></g><path d=\"M55 106Q29 109 15 128L16 149L42 158L50 149Q52 191 74 209H126Q148 191 150 149L158 158L184 149L185 128Q171 109 145 106Z\" fill=\"url(#aceSuit)\"/><path d=\"M16 149L42 158M158 158L184 149\" stroke=\"#fff\" stroke-width=\"5\"/><path d=\"M67 111L100 147L133 111L114 160H86Z\" fill=\"#fff\"/><path d=\"M93 139L100 131L107 139L105 148L113 174L100 188L87 174L95 148Z\" fill=\"#4a83bf\"/><path d=\"M52 115L76 143L63 149L100 190L100 209M148 115L124 143L137 149L100 190\" fill=\"none\" stroke=\"#202a45\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"100\" cy=\"188\" r=\"4\" fill=\"#84715b\"/><path d=\"M56 178H78M122 178H144\" stroke=\"#536184\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M132 151L140 144L148 151Z\" fill=\"white\"/><path d=\"M44 77Q42 27 100 20Q158 27 156 77Q174 106 142 123Q100 143 58 123Q26 106 44 77Z\" fill=\"url(#aceBlue)\"/><path d=\"M44 74Q29 20 100 15Q170 20 156 74L147 49Q101 43 53 49Z\" fill=\"url(#aceHair)\"/><path d=\"M57 38Q100 21 143 38M62 32Q100 19 138 32\" stroke=\"#a2a1a7\" stroke-width=\"1.5\" fill=\"none\" opacity=\".45\"/><path d=\"M62 62Q72 55 85 60M115 60Q128 55 138 62\" stroke=\"#454653\" stroke-width=\"7\" fill=\"none\" stroke-linecap=\"round\"/><g fill=\"white\" stroke=\"#333944\" stroke-width=\"1.4\"><ellipse cx=\"74\" cy=\"80\" rx=\"19\" ry=\"14\"/><ellipse cx=\"126\" cy=\"80\" rx=\"19\" ry=\"14\"/></g><g fill=\"#191d27\"><circle cx=\"80\" cy=\"83\" r=\"7\"/><circle cx=\"132\" cy=\"83\" r=\"7\"/></g><g fill=\"none\" stroke=\"white\" stroke-width=\"4\"><rect x=\"49\" y=\"65\" width=\"48\" height=\"31\" rx=\"10\"/><rect x=\"103\" y=\"65\" width=\"48\" height=\"31\" rx=\"10\"/><path d=\"M97 73Q100 70 103 73M49 72L39 68M151 72L161 68\"/></g><path d=\"M77 106Q100 99 123 106Q117 121 100 121Q83 121 77 106Z\" fill=\"#42202e\"/><ellipse cx=\"100\" cy=\"117\" rx=\"13\" ry=\"4\" fill=\"#d27086\"/></svg>",price:window.orchidProgress?.prices.ace||0,model:aceModel};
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


// Separate low-poly banana costume with the reference kitten's photographic face.
let bananaFaceImage=null;
if(typeof Image==='function'){bananaFaceImage=new Image();bananaFaceImage.src='banana-face.webp'}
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
    const a=v(.17+s*.33,-.30,.018),end=v(.17+s*(.57+out),-.55+u,.08+z);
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
   if(kind==='arm'){const raw=local(rig.hand.position),el=local(rig.fore.position),a=v(s*.305,.575,.035),end=v(s*clamp(.78+Math.abs(raw.x)*.22,.80,1.12),clamp(raw.y*.69-.61,-.88,.66),clamp(raw.z*.54,-.27,.48)),b=v(s*.69,clamp(.32+el.y*.19,.08,.60),clamp(el.z*.24,-.14,.28));const path=[a,b,end.clone().add(v(s*.045,.27,-.025)),end];sweep(o,kind,path);sweep(sleeve,kind,path,true)}
   else{if(Math.abs(body.rotation.z)<.66&&body.position.y>.93){plantedLeg(o,rig,s);continue}o.userData.wound=false;const a=v(s*.285,-.46,.02),raw=local(rig.shoe.position),k=local(rig.calf.position),p=v(s*clamp(Math.abs(raw.x)*.64,.30,.79),clamp(raw.y,-1.41,-.66),clamp(raw.z,-.28,.56));world.copy(p).applyQuaternion(body.quaternion).add(body.position);if(world.y<.16){world.y=.16;p.copy(world.sub(body.position).applyQuaternion(inv))}const b=v(s*clamp(Math.abs(k.x)*.55,.30,.64),clamp(k.y,-1.13,-.66),clamp(k.z*.35,-.15,.27)),toe=p.clone().add(v(s*.025,-.045,.235));sweep(o,kind,[a,b,p.clone().add(v(0,.045,-.10)),toe])}
  }
  return update.call(this,force)
 };
}


function aceModel({torso,head,legs,arms,actorSide=0},egg){
 const body=torso.parent,root=body.parent;torso.clear();head.clear();torso.scale.set(1,1,1);
 for(const a of arms){a.sleeve.clear();a.fore.clear();a.hand.clear()}
 for(const l of legs){l.thigh.clear();l.calf.clear();l.shoe.clear()}
 const BLUE=0xb9d9f8,NAVY=0x2f355b,LAPEL=0x343d62,WHITE=0xffffff,TIE=0x4a83bf,HAIR=0x4b4b54,INK=0x252631;
 const v=(x=0,y=0,z=0)=>body.position.clone().set(x,y,z),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const seed=egg(torso,BLUE,0,0,0,1,1,1),Sphere=seed.geometry.constructor,Attr=seed.geometry.attributes.position.constructor,base=seed.material.color.clone(),res=[];torso.remove(seed);
 const color=n=>base.clone().setHex(n);
 function mesh(parent,col,vs,ids,cs=null,rough=.8){
  const o=egg(parent,col,0,0,0,1,1,1),g=new Sphere(1,3,2);
  for(const k of Object.keys(g.attributes))g.deleteAttribute(k);
  g.setIndex(ids);g.setAttribute('position',new Attr(new Float32Array(vs),3));
  if(cs)g.setAttribute('color',new Attr(new Float32Array(cs),3));
  g.computeVertexNormals();o.geometry=g;o.material=o.material.clone();o.material.roughness=rough;o.material.side=2;
  if(cs){o.material.color.setHex(0xffffff);o.material.vertexColors=true}
  if(o.material.emissive){o.material.emissive.setHex(col);o.material.emissiveIntensity=.065}
  res.push(g,o.material);return o
 }
 function ell(parent,c,x,y,z,rx,ry,rz,rough=.8){const o=egg(parent,c,x,y,z,rx,ry,rz);o.material=o.material.clone();o.material.roughness=rough;res.push(o.material);return o}
 function group(parent){const g=new head.constructor();parent.add(g);return g}
 // Monotone Hermite interpolation: one smooth silhouette, not a stack of bands.
 function profileAt(p,y){
  let i=1;while(i<p.length-1&&y>p[i][0])i++;
  const a=p[i-1],b=p[i],h=b[0]-a[0],t=clamp((y-a[0])/h),t2=t*t,t3=t2*t;
  const slope=(j,k)=>{if(j===0)return (p[1][k]-p[0][k])/(p[1][0]-p[0][0]);if(j===p.length-1)return (p[j][k]-p[j-1][k])/(p[j][0]-p[j-1][0]);const l=(p[j][k]-p[j-1][k])/(p[j][0]-p[j-1][0]),r=(p[j+1][k]-p[j][k])/(p[j+1][0]-p[j][0]);return l*r<=0?0:2*l*r/(l+r)};
  return [1,2].map(k=>Math.max(.001,(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*slope(i-1,k)+(-2*t3+3*t2)*b[k]+(t3-t2)*h*slope(i,k)))
 }
 function shell(parent,col,p,rows=52,cols=72,shade=0,shape=null){
  const vs=[],ids=[],cs=[];
  for(let i=0;i<=rows;i++){const y=mix(p[0][0],p[p.length-1][0],i/rows),[rx,rz]=profileAt(p,y);
   for(let j=0;j<cols;j++){const a=j*2*Math.PI/cols,c=Math.cos(a),s=Math.sin(a);const z=rz*s;vs.push(rx*c,y,shape?shape(rx*c,y,z):z);const grain=Math.sin(97*a+31*i)*Math.sin(39*a-17*i);const q=color(col).multiplyScalar(1+shade*(.4*s+.13*grain));cs.push(q.r,q.g,q.b)}}
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*cols+j,b=i*cols+(j+1)%cols,c=a+cols,d=b+cols;ids.push(a,b,c,b,d,c)}
  for(const i of [0,rows]){const n=vs.length/3;vs.push(0,mix(p[0][0],p[p.length-1][0],i/rows),0);const q=color(col);cs.push(q.r,q.g,q.b);for(let j=0;j<cols;j++){const a=i*cols+j,b=i*cols+(j+1)%cols;ids.push(...(i===0?[n,b,a]:[n,a,b]))}}
  return mesh(parent,col,vs,ids,cs,.88)
 }
 // Broad padded shoulders taper into a narrow waist: deliberately not a spherical body.
 const jp=[[-.68,.34,.32],[-.65,.40,.35],[-.51,.49,.40],[-.25,.63,.48],[.04,.76,.55],[.36,.89,.56],[.65,.94,.51],[.83,.89,.45],[.97,.75,.36],[1.05,.49,.29],[1.07,.32,.23]];
 const jacket=shell(torso,NAVY,jp,86,112,.075);jacket.userData.orchidAceJacket=true;
 ell(torso,BLUE,0,-.66,.005,.345,.19,.30);
 const jf=(x,y)=>{const [rx,rz]=profileAt(jp,y);return rz*Math.sqrt(Math.max(.004,1-(x/rx)**2))};
 function panel(parent,outline,col,surface,offset=.015){
  const cx=outline.reduce((n,p)=>n+p[0],0)/outline.length,cy=outline.reduce((n,p)=>n+p[1],0)/outline.length,vs=[cx,cy,surface(cx,cy)+offset],ids=[],m=outline.length,Q=8;
  for(let i=1;i<=Q;i++)for(const [x,y] of outline){const X=mix(cx,x,i/Q),Y=mix(cy,y,i/Q);vs.push(X,Y,surface(X,Y)+offset)}
  for(let j=0;j<m;j++){const n=(j+1)%m;ids.push(0,1+j,1+n);for(let i=0;i<Q-1;i++){const a=1+i*m+j,b=1+i*m+n,c=a+m,d=b+m;ids.push(a,b,c,b,d,c)}}
  return mesh(parent,col,vs,ids,null,.82)
 }
 function tube(parent,points,col,r=.02,closed=false){
  const vs=[],ids=[],K=10,N=points.length,axis=v(0,0,1),axisX=v(1,0,0);
  for(let i=0;i<N;i++){const a=points[i],prev=points[closed?(i+N-1)%N:Math.max(0,i-1)],next=points[closed?(i+1)%N:Math.min(N-1,i+1)],tan=next.clone().sub(prev).normalize(),s=tan.clone().cross(Math.abs(tan.z)<.93?axis:axisX).normalize(),n=tan.clone().cross(s).normalize();for(let j=0;j<K;j++){const t=j*2*Math.PI/K,q=a.clone().addScaledVector(s,r*Math.cos(t)).addScaledVector(n,r*Math.sin(t));vs.push(q.x,q.y,q.z)}}
  for(let i=0;i<(closed?N:N-1);i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K,c=((i+1)%N)*K+j,d=((i+1)%N)*K+(j+1)%K;ids.push(a,b,c,b,d,c)}
  return mesh(parent,col,vs,ids,null,.68)
 }
 function line(parent,pts,col,r,surface,offset=.026){const q=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];for(let j=0;j<8;j++){const t=j/8,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t);q.push(v(x,y,surface(x,y)+offset))}}const [x,y]=pts[pts.length-1];q.push(v(x,y,surface(x,y)+offset));return tube(parent,q,col,r)}
 // White shirt front, independent raised lapels, collar, necktie and pocket square.
 panel(torso,[[-.46,1.00],[.46,1.00],[.20,.55],[0,.19],[-.20,.55]],WHITE,jf,.025);
 for(const s of [-1,1]){
  panel(torso,[[s*.49,.98],[s*.70,.76],[s*.51,.60],[s*.61,.54],[0,-.035],[s*.18,.50]],LAPEL,jf,.047);
  line(torso,[[s*.49,.98],[s*.70,.76],[s*.51,.60],[s*.61,.54],[0,-.035]],0x252e4b,.012,jf,.052);
  panel(torso,[[s*.45,1.00],[s*.10,.89],[0,.76],[s*.20,.69]],WHITE,jf,.067);
  panel(torso,[[s*.28,-.22],[s*.54,-.18],[s*.52,-.29],[s*.28,-.31]],0x222c49,jf,.039);
  panel(torso,[[s*.28,-.19],[s*.54,-.15],[s*.52,-.25],[s*.28,-.27]],LAPEL,jf,.055)
 }
 panel(torso,[[-.10,.76],[0,.80],[.10,.76],[.067,.66],[-.067,.66]],TIE,jf,.079);
 panel(torso,[[-.065,.67],[.065,.67],[.115,.39],[0,.19],[-.115,.39]],TIE,jf,.071);
 panel(torso,[[.35,.38],[.45,.44],[.54,.37],[.55,.34],[.35,.34]],WHITE,jf,.045);
 panel(torso,[[.31,.35],[.57,.35],[.56,.29],[.31,.29]],LAPEL,jf,.058);
 line(torso,[[.0,-.035],[.014,-.30],[.008,-.65]],0x222941,.013,jf,.029);
 ell(torso,0x736454,.014,-.035,jf(.014,-.035)+.041,.041,.041,.016,.48);
 ell(torso,0x3e3b3b,.014,-.035,jf(.014,-.035)+.056,.025,.025,.008,.55);
 // A continuous blue head and jaw, no human skin or photographic billboard.
 const hp=[[.78,.015,.025],[.81,.24,.23],[.89,.45,.39],[1.02,.64,.51],[1.19,.73,.56],[1.38,.69,.55],[1.58,.60,.51],[1.78,.54,.46],[1.93,.44,.39],[2.04,.32,.29],[2.11,.18,.17],[2.14,.004,.004]];
 const bell=(x,y,a,b,sx,sy)=>Math.exp(-(((x-a)/sx)**2+((y-b)/sy)**2));
 function faceRelief(x,y,z){
  if(z<=0)return z;
  const cheek=.045*(bell(x,y,-.34,1.29,.20,.19)+bell(x,y,.34,1.29,.20,.19));
  const chin=.072*bell(x,y,0,.99,.34,.16),nose=.051*bell(x,y,0,1.37,.13,.09),muzzle=.029*bell(x,y,0,1.19,.30,.15);
  const socket=.026*(bell(x,y,-.25,1.54,.17,.11)+bell(x,y,.25,1.54,.17,.11)),mouth=.038*bell(x,y,0,1.15,.22,.073);
  return z+(cheek+chin+nose+muzzle-socket-mouth)*smooth(z/.28)
 }
 const skull=shell(torso,BLUE,hp,110,128,.034,faceRelief);skull.userData.orchidAceHead=true;
 const hf=(x,y)=>{const [rx,rz]=profileAt(hp,y);return faceRelief(x,y,rz*Math.sqrt(Math.max(.002,1-(x/rx)**2)))};
 // A continuous blue jaw merges into the collar, with no visible neck cylinder.
 
 // Closely cropped grey hair: irregular strand relief following the curved scalp.
 const hv=[],hi=[],hc=[],A=128,B=48;
 for(let i=0;i<=B;i++)for(let j=0;j<=A;j++){
  const a=j*2*Math.PI/A,t=i/B,front=Math.sin(a),edge=mix(1.38,1.86,smooth((front+.12)/.84)),theta=t*Math.acos(clamp((edge-1.68)/.49,-.98,.98)),y=1.68+.49*Math.cos(theta),[rx,rz]=profileAt(hp,Math.min(y,2.138)),w=Math.sin(theta);
  const strand=.007*Math.sin(83*a+9*t+2*Math.sin(3*a))*w+.004*Math.cos(119*a-17*t)*w,extra=(.034+.018*Math.sin(Math.PI*t))*w;
  hv.push((rx+extra+strand)*Math.cos(a),y+.014*w,(rz+extra+strand)*Math.sin(a));
  const salt=.14*Math.sin(83*a+9*t+2*Math.sin(3*a))+.08*Math.cos(119*a-17*t)+.07*Math.sin(27*a+21*t);
  const q=color(HAIR).multiplyScalar(1.10+salt*w+.13*front);hc.push(q.r,q.g,q.b)
 }
 for(let i=0;i<B;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+1,c=a+A+1,d=c+1;hi.push(a,c,b,b,c,d)}
 mesh(torso,HAIR,hv,hi,hc,.88);
 // Half-lidded, sideways-looking eyes and large white acetate frames.
 for(const s of [-1,1]){
  const x=s*.255,y=1.55,ey=[],lid=[],crease=[];
  for(let i=0;i<=32;i++){const t=i/32;ey.push([x-.203+.406*t,y+.028+.065*Math.sin(Math.PI*t)+s*.012*(t-.5)])}
  for(let i=31;i>=1;i--){const t=i/32;ey.push([x-.203+.406*t,y+.028-.116*Math.sin(Math.PI*t)+s*.012*(t-.5)])}
  panel(torso,ey,0xfffffa,hf,.036);
  const ix=x+.067,iy=y-.018;ell(torso,0x30313c,ix,iy,hf(ix,iy)+.040,.071,.074,.022,.52);
  ell(torso,0x101116,ix+.004,iy-.001,hf(ix+.004,iy-.001)+.061,.050,.054,.011,.48);
  ell(torso,WHITE,ix+.023,iy+.024,hf(ix+.023,iy+.024)+.075,.018,.018,.008,.33);
  for(let i=0;i<=32;i++){const t=i/32;lid.push([x-.203+.406*t,y+.028+.065*Math.sin(Math.PI*t)+s*.012*(t-.5)])}
  for(let i=31;i>=1;i--){const t=i/32;lid.push([x-.203+.406*t,y+.028+.145*Math.sin(Math.PI*t)+s*.012*(t-.5)])}
  panel(torso,lid,0xa6c7e9,hf,.078);
  for(let i=0;i<=32;i++){const t=i/32;crease.push([x-.203+.406*t,y+.028+.065*Math.sin(Math.PI*t)+s*.012*(t-.5)])}
  line(torso,crease,INK,.012,hf,.082);
  const brow=ell(torso,0x454650,x,1.765,hf(x,1.765)+.025,.158,.052,.039,.90);brow.rotation.z=-s*.13;
  const ring=[];for(let i=0;i<80;i++){const a=i*2*Math.PI/80,sg=n=>Math.sign(n)*Math.abs(n)**.55,X=x+.242*sg(Math.cos(a)),Y=y+.159*sg(Math.sin(a));const Z=hf(x,y)+.118-.075*(X*X-x*x);ring.push(v(X,Y,Z))}
  tube(torso,ring,WHITE,.028,true);
  const X=s*.497,Z=hf(x,y)+.118-.075*(X*X-x*x);
  tube(torso,[v(X,y+.045,Z),v(s*.595,y+.055,.37),v(s*.615,y+.071,.08),v(s*.57,y+.082,-.15)],WHITE,.023)
 }
 const bridgeZ=hf(.255,1.55)+.118+.075*.255*.255;
 tube(torso,[v(-.015,1.585,bridgeZ),v(0,1.613,bridgeZ+.006),v(.015,1.585,bridgeZ)],WHITE,.024);
 // Small, rounded blue nose, with an integrated cheek and chin silhouette.
 ell(torso,BLUE,0,1.36,hf(0,1.36)+.008,.118,.064,.036,.86);
 // Three facial states with a curved mouth surface rather than a flat decal.
 const mouths=[];
 function mouthShape(kind){
  const g=group(torso),outline=[],wide=kind===2?.115:kind===1?.285:.255,Y=1.205;
  for(let i=0;i<=24;i++){const t=i/24,x=mix(-wide,wide,t);outline.push([x,Y+(kind===2?.065:.023)*Math.sin(Math.PI*t)])}
  for(let i=23;i>=1;i--){const t=i/24,x=mix(-wide,wide,t);outline.push([x,Y-(kind===0?.117:kind===1?.169:.16)*Math.sin(Math.PI*t)])}
  panel(g,outline,0x351326,hf,.021);
  const tongueY=Y-(kind===0?.083:kind===1?.125:.122);ell(g,0xd7768b,0,tongueY,hf(0,tongueY)+.026,wide*.60,.031,.016,.83);
  const lip=[];for(let i=0;i<=30;i++){const t=i/30;lip.push([mix(-wide,wide,t),Y-(kind===0?.117:kind===1?.169:.16)*Math.sin(Math.PI*t)])}line(g,lip,0x9ebfe5,.018,hf,.027);
  mouths.push(g);g.visible=kind===0
 }
 mouthShape(0);mouthShape(1);mouthShape(2);
 // Separate moving sleeves, white cuffs and blue paws; the sleeve root is embedded in the torso.
 const N=32,K=28,limbs=[],inv=body.quaternion.clone(),axis=v(0,0,1),axisX=v(1,0,0);
 function limb(col){const n=(N+1)*K+2,ids=[];for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K,c=a+K,d=b+K;ids.push(a,b,c,b,d,c)}for(let j=0;j<K;j++){ids.push(n-2,(j+1)%K,j,n-1,N*K+j,N*K+(j+1)%K)}const o=mesh(torso,col,new Float32Array(n*3),ids);o.frustumCulled=false;return o}
 for(const rig of arms){const thumb=ell(torso,BLUE,0,0,0,.091,.131,.092,.91);limbs.push({kind:'arm',rig,sleeve:limb(NAVY),cuff:limb(WHITE),paw:limb(BLUE),thumb})}
 for(const rig of legs){const foot=group(torso);ell(foot,BLUE,0,.075,.105,.248,.153,.295,.91);limbs.push({kind:'leg',rig,o:limb(BLUE),foot})}
 const curve=(p,t)=>{const [a,b,c,d]=p,u=1-t;return a.clone().multiplyScalar(u*u*u).addScaledVector(b,3*u*u*t).addScaledVector(c,3*u*t*t).addScaledVector(d,t*t*t)};
 function sweep(o,p,from,to,rad,depth=1){
  const pos=o.geometry.attributes.position;
  for(let i=0;i<=N;i++){const f=i/N,t=mix(from,to,f),m=curve(p,t),tan=curve(p,Math.min(1,t+.003)).sub(curve(p,Math.max(0,t-.003))).normalize(),s=tan.clone().cross(Math.abs(tan.z)<.94?axis:axisX).normalize(),n=tan.clone().cross(s).normalize(),r=rad(f);
   for(let j=0;j<K;j++){const a=j*2*Math.PI/K,q=m.clone().addScaledVector(s,r*Math.cos(a)).addScaledVector(n,r*depth*Math.sin(a));pos.setXYZ(i*K+j,q.x,q.y,q.z)}
  }
  const a=curve(p,from),b=curve(p,to);pos.setXYZ(pos.count-2,a.x,a.y,a.z);pos.setXYZ(pos.count-1,b.x,b.y,b.z);pos.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 const update=root.updateMatrixWorld;root.userData.orchidDispose=()=>res.forEach(r=>r.dispose?.());
 root.updateMatrixWorld=function(force){
  const elapsed=performance.now()-cryStart,expr=actorSide===0&&elapsed>=0&&elapsed<1600?2:actorSide===0&&laughAmount()>.12?1:0;mouths.forEach((g,i)=>g.visible=i===expr);
  body.position.y=Math.min(body.position.y,1.06-.07*Math.abs(body.rotation.z));
  inv.copy(body.quaternion).invert();const local=p=>p.clone().sub(body.position).applyQuaternion(inv);
  for(const l of limbs){const s=l.rig.s;
   if(l.kind==='arm'){
    const h=local(l.rig.hand.position),e=local(l.rig.fore.position),a=v(s*.53,.79,0),d=v(s*clamp(.96+Math.abs(h.x)*.15,1.00,1.28),clamp(h.y*.70-.32,-.44,1.27),clamp(h.z*.60,-.32,.58)),b=v(s*.86,clamp(.65+e.y*.24,.32,.98),clamp(e.z*.30,-.22,.32)),c=d.clone().add(v(-s*.065,.20,-.04)),p=[a,b,c,d];
    sweep(l.sleeve,p,0,.69,t=>mix(.325,.215,smooth(t))+.019*Math.sin(Math.PI*t),.96);
    sweep(l.cuff,p,.67,.75,t=>.209-.018*t,.94);
    sweep(l.paw,p,.72,1,t=>mix(.175,.004,smooth((t-.70)/.30))+.048*Math.sin(Math.PI*t),1.04);
    const thumbAt=curve(p,.84);l.thumb.position.copy(thumbAt).add(v(-s*.115,.015,.067));l.thumb.rotation.z=s*.35
   }else{
    const shoe=l.rig.shoe.position,raw=local(shoe),a=v(s*.17,-.65,0),worldFoot=v(body.position.x+s*clamp(Math.abs(shoe.x-body.position.x)*.36,.20,.40),Math.max(.080,shoe.y-.12),clamp(shoe.z,-.28,.47)),p=local(worldFoot),ankle=p.clone().add(v(0,.11,0));sweep(l.o,[a,a.clone().lerp(ankle,.33),ankle.clone().add(v(0,.08,0)),ankle],0,1,t=>mix(.205,.174,smooth(t)),1.10);l.foot.position.copy(p);l.foot.quaternion.copy(inv);l.foot.rotation.y+=s*.11
   }
  }
  return update.call(this,force)
 };
}

let dailuweiFaceAtlas=null;
if(typeof Image==='function'){dailuweiFaceAtlas=new Image();dailuweiFaceAtlas.src='dailuwei-faces.webp?v=2'}
function dailuweiModel({torso,head,legs,arms,makeTexture,actorSide=0},egg){
 const body=torso.parent,root=body.parent;torso.clear();head.clear();torso.scale.x=1;
 for(const a of arms){a.sleeve.clear();a.fore.clear();a.hand.clear()}
 for(const l of legs){l.thigh.clear();l.calf.clear();l.shoe.clear()}
 const SK=0xe3ac87,HA=0x201d24,SU=0xf5f3f0,BL=0x27252c,RE=0xbf2936;
 const v=(x=0,y=0,z=0)=>body.position.clone().set(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const seed=egg(torso,SU,0,.39,0,.43,.59,.31),Sphere=seed.geometry.constructor,Attr=seed.geometry.attributes.position.constructor,resources=[];
 seed.userData.orchidDailuweiBody=true;
 const gcol=seed.material.color.clone();
 const lerp=(a,b,t)=>a+(b-a)*t;
 function mesh(parent,color,vertices,indices,colors=null,rough=.84){
  const o=egg(parent,color,0,0,0,1,1,1),g=new Sphere(1,3,2);
  for(const k of Object.keys(g.attributes))g.deleteAttribute(k);
  g.setIndex(indices);g.setAttribute('position',new Attr(new Float32Array(vertices),3));
  if(colors)g.setAttribute('color',new Attr(new Float32Array(colors),3));
  g.computeVertexNormals();o.geometry=g;o.material=o.material.clone();o.material.roughness=rough;
  if(colors){o.material.color.setHex(0xffffff);o.material.vertexColors=true}
  resources.push(g,o.material);return o;
 }
 function panel(parent,points,color){const vs=points.flat(),ids=[];for(let i=1;i<points.length-1;i++)ids.push(0,i,i+1);const o=mesh(parent,color,vs,ids);o.material.side=2;return o}
 // A fitted jacket with a slightly flared hem, structured shoulders and a flat front.
 const jacketProfile=[[-.24,.31,.23],[-.215,.385,.267],[-.13,.395,.28],[.08,.37,.272],[.28,.348,.265],[.48,.365,.284],[.67,.425,.29],[.79,.399,.266],[.885,.245,.202],[.93,.167,.15]];
 function radius(y){let j=1;while(j<jacketProfile.length-1&&y>jacketProfile[j][0])j++;const a=jacketProfile[j-1],b=jacketProfile[j],t=smooth((y-a[0])/(b[0]-a[0]));return [lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
 const jv=[],ji=[],jc=[],J=48,R=40;
 for(let i=0;i<=R;i++){const y=lerp(-.24,.93,i/R),r=radius(y);for(let k=0;k<J;k++){const a=k*Math.PI*2/J,x=Math.cos(a),z=Math.sin(a),fold=.006*Math.cos(6*a+i*.29)*Math.sin(Math.PI*i/R);jv.push(x*(r[0]+fold),y,z*(r[1]+fold));const cc=gcol.clone().setHex(SU).multiplyScalar(.96+.04*Math.max(0,z));jc.push(cc.r,cc.g,cc.b)}}
 for(let i=0;i<R;i++)for(let k=0;k<J;k++){const a=i*J+k,b=i*J+(k+1)%J,c=a+J,d=b+J;ji.push(a,b,c,b,d,c)}
 for(const i of [0,R]){const center=jv.length/3;jv.push(0,lerp(-.24,.93,i/R),0);const cc=gcol.clone().setHex(SU);jc.push(cc.r,cc.g,cc.b);for(let k=0;k<J;k++){const a=i*J+k,b=i*J+(k+1)%J;ji.push(...(i===0?[center,b,a]:[center,a,b]))}}
 torso.remove(seed);const jacket=mesh(torso,SU,jv,ji,jc,.85);jacket.material.side=2;jacket.userData.orchidDailuweiBody=true;
 egg(torso,BL,0,-.22,0,.335,.27,.245);
 const front=(x,y)=>{const r=radius(y);return r[1]*Math.sqrt(Math.max(.015,1-(x/r[0])**2))+.021};
 for(const s of [-1,1]){
  const coords=[[s*.11,.89],[s*.30,.72],[s*.19,.61],[s*.25,.54],[s*.075,.16],[s*.035,.58]];
  // Subdivide the lapel triangles onto the tailored jacket rather than leaving flat floating polygons.
  const lv=[],li=[],cx=coords.reduce((n,p)=>n+p[0],0)/coords.length,cy=coords.reduce((n,p)=>n+p[1],0)/coords.length;
  lv.push(cx,cy,front(cx,cy)+.008);
  const M=coords.length,Q=9;for(let j=1;j<=Q;j++)for(const [x,y] of coords){const xx=lerp(cx,x,j/Q),yy=lerp(cy,y,j/Q);lv.push(xx,yy,front(xx,yy)+.008)}
  for(let k=0;k<M;k++){const n=(k+1)%M;li.push(0,1+k,1+n);for(let j=0;j<Q-1;j++){const a=1+j*M+k,b=1+j*M+n,c=a+M,d=b+M;li.push(a,b,c,b,d,c)}}
  const lapel=mesh(torso,0x393039,lv,li,null,.79);lapel.material.side=2;
  const pocket=egg(torso,0xd8d2d0,s*.235,.235,front(s*.235,.235),.095,.013,.013);pocket.rotation.z=s*.14;
 }
 for(const y of [.27,.06,-.105])egg(torso,0x4a4145,.046,y,front(.046,y)+.012,.025,.025,.014);
 const shirtLine=egg(torso,0xd8d2ce,0,.24,front(0,.24)+.008,.006,.40,.007);
 egg(torso,SK,0,.94,.005,.17,.20,.16);
 for(const s of [-1,1]){
  const bow=egg(torso,RE,s*.083,.867,.246,.105,.062,.049);bow.rotation.z=-s*.12;
  const fold=egg(torso,0x9d2532,s*.061,.866,.289,.044,.009,.010);fold.rotation.z=s*.15;
 }
 egg(torso,0xa92432,0,.866,.294,.040,.052,.036);
 // Oversized sculpted head, taper through the jaw. No photograph billboard.
 const face=egg(torso,SK,0,0,0,1,1,1),fg=new Sphere(1,100,72),fp=fg.attributes.position;
 const cy=1.54,cz=.065,rx=.635,ry=.70,rz=.615;
 // A volumetric head with anatomically placed relief. All the features belong
 // to this same curved surface, so the atlas follows them from any angle.
 function width(y){return 1+.10*y-.065*y*y+.085*Math.exp(-(((y+.29)/.38)**2))}
 const bell=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
 function point(x,y,z){
  const X=rx*x*width(y),Y=cy+ry*y,f=Math.max(0,z);
  const bridge=.114*bell(X,Y,0,1.57,.115,.22);
  const tip=.188*bell(X,Y,0,1.395,.112,.105);
  const wings=.052*(bell(X,Y,-.095,1.36,.065,.075)+bell(X,Y,.095,1.36,.065,.075));
  const brow=.041*(bell(X,Y,-.22,1.78,.16,.10)+bell(X,Y,.22,1.78,.16,.10));
  const cheeks=.078*(bell(X,Y,-.31,1.43,.145,.17)+bell(X,Y,.31,1.43,.145,.17));
  const sockets=.064*(bell(X,Y,-.205,1.65,.105,.085)+bell(X,Y,.205,1.65,.105,.085));
  const upperLip=.071*bell(X,Y,0,1.225,.19,.065);
  const lowerLip=.083*bell(X,Y,0,1.162,.17,.061);
  const chin=.094*bell(X,Y,0,1.018,.23,.115);
  const crease=.022*bell(X,Y,0,1.101,.15,.030);
  const folds=.018*(bell(X,Y,-.235,1.24,.040,.12)+bell(X,Y,.235,1.24,.040,.12));
  return [X,Y,cz+rz*z+(bridge+tip+wings+brow+cheeks-sockets+upperLip+lowerLip+chin-crease-folds)*smooth(f/.60)]
 }
 function surf(x,y){const u=clamp((y-cy)/ry,-.998,.998),xx=clamp(x/(rx*width(u)),-.998,.998);return point(xx,u,Math.sqrt(Math.max(0,1-u*u-xx*xx)))[2]}
 for(let i=0;i<fp.count;i++)fp.setXYZ(i,...point(fp.getX(i),fp.getY(i),fp.getZ(i)));
 fg.computeVertexNormals();face.geometry=fg;face.material=face.material.clone();face.material.roughness=.67;resources.push(fg,face.material);face.userData.orchidDailuweiHead=true;face.userData.orchidDailuweiProfile={nose:surf(0,1.395),eye:surf(.205,1.65),chin:surf(0,1.018),forehead:surf(0,1.91)};
 // Full bob: short straight fringe in front, rounded sides down to the jaw.
 const hv=[],hi=[],hc=[],A=100,B=38;
 for(let j=0;j<=B;j++)for(let k=0;k<=A;k++){
  const a=2*Math.PI*k/A,f=Math.sin(a),t=j/B;
  const hairline=f>=0?-.77+1.31*smooth((f-.28)/.55):-.80;
  const phi=t*Math.acos(clamp(hairline,-.94,.96)),u=Math.cos(phi),r=Math.sin(phi),x=r*Math.cos(a),z=r*Math.sin(a);
  const p=point(x,u,z),thick=.043+.090*Math.sin(Math.PI*t)+.011*Math.cos(42*a+2*t)*Math.sin(Math.PI*t);
  hv.push(p[0]+x*thick*(1+.30*Math.max(0,-u)),p[1]+u*thick,p[2]+z*thick);
  const shade=.92+.17*Math.cos(42*a+2*t)*Math.sin(Math.PI*t)+.06*Math.max(0,f);const cc=gcol.clone().setHex(HA).multiplyScalar(shade);hc.push(cc.r,cc.g,cc.b);
 }
 for(let j=0;j<B;j++)for(let k=0;k<A;k++){const a=j*(A+1)+k,b=a+1,c=a+A+1,d=c+1;hi.push(a,c,b,b,c,d)}
 const hair=mesh(torso,HA,hv,hi,hc,.48);hair.material.side=2;hair.userData.orchidDailuweiHair=true;
 for(const s of [-1,1])egg(torso,SK,s*.55,1.40,.155,.075,.103,.076);
 const details=new head.constructor();torso.add(details);
 function line(points,width,color,offset=.012){
  const vs=[],ids=[],N=22;
  for(let i=0;i<=N;i++){const t=i/N,u=1-t,[a,b,c]=points,x=u*u*a[0]+2*u*t*b[0]+t*t*c[0],y=u*u*a[1]+2*u*t*b[1]+t*t*c[1],dx=2*u*(b[0]-a[0])+2*t*(c[0]-b[0]),dy=2*u*(b[1]-a[1])+2*t*(c[1]-b[1]),len=Math.hypot(dx,dy)||1,r=width*(.16+.84*Math.sin(Math.PI*t)**.6);
   for(const s of [-1,1]){const xx=x-s*dy/len*r,yy=y+s*dx/len*r;vs.push(xx,yy,surf(xx,yy)+offset)}
  }
  for(let i=0;i<N;i++){const a=i*2;ids.push(a,a+1,a+2,a+1,a+3,a+2)}
  const o=mesh(details,color,vs,ids);o.material.side=2;return o;
 }
 function eye(s){
  const x=s*.202,y=1.62+s*.018,pts=[];
  for(let i=0;i<40;i++){const a=i*Math.PI/20,xx=x+.111*Math.cos(a),yy=y+.044*Math.sin(a)+s*.022*Math.cos(a);pts.push([xx,yy,surf(xx,yy)+.012])}
  const o=panel(details,pts,0xeedfd1);o.userData.orchidDailuweiEye=true;
  egg(details,0x46352c,x+.022,y+.006,surf(x+.022,y+.006)+.019,.039,.039,.018);
  egg(details,0x27222a,x+.025,y+.009,surf(x+.025,y+.009)+.033,.020,.025,.008);
  line([[x-.116,y],[x,y+.087],[x+.116,y+s*.01]],.013,0x47302b);
  line([[s*.095,1.745],[s*.19,1.80],[s*.315,1.77]],.027,HA);
  line([[s*.10,1.42],[s*.23,1.39],[s*.29,1.22]],.010,0xb27a5c,.009);
  line([[x-.075,y-.077],[x,y-.098],[x+.070,y-.055]],.007,0xb47d62,.009);
 }
 eye(-1);eye(1);
 const nose=egg(details,SK,0,1.43,surf(0,1.43)+.004,.081,.104,.043);nose.material=nose.material.clone();nose.material.roughness=.88;resources.push(nose.material);
 for(const s of [-1,1])egg(details,0xa36e55,s*.066,1.356,surf(s*.066,1.356)+.044,.035,.015,.018);
 line([[-.13,1.215],[.005,1.266],[.145,1.215]],.026,0xbd756c,.016);
 line([[-.135,1.219],[.005,1.238],[.145,1.219]],.008,0x704238,.024);
 line([[-.075,1.13],[0,1.11],[.075,1.13]],.008,0xb17b60);

 // Curved UV surface following the sculpted face, with a feathered reference atlas.
 // The fallback geometry remains active until a real texture has loaded successfully.
 let faceMap=null,faceSurface=null,frame=-1;
 if(makeTexture&&dailuweiFaceAtlas){
  const fv=[],fi=[],uv=[],NX=64,NY=72;
  // Sample real spherical latitude rows, limiting the atlas to the physical
  // silhouette instead of extruding a rectangular sheet beyond the jaw.
  for(let i=0;i<=NY;i++)for(let j=0;j<=NX;j++){
   const t=i/NY,y=.865+1.17*t,Y=clamp((y-cy)/ry,-.998,.998),half=Math.min(.56,rx*width(Y)*Math.sqrt(Math.max(.001,1-Y*Y))*.985);
   const x=(j/NX*2-1)*half,u=.5+x/1.12;
   fv.push(x,y,surf(x,y)+.0065);uv.push(.010+.98*u,.010+.98*t)
  }
  for(let i=0;i<NY;i++)for(let j=0;j<NX;j++){const a=i*(NX+1)+j,b=a+1,c=a+NX+1,d=c+1;fi.push(a,b,c,b,d,c)}
  faceSurface=mesh(torso,0xffffff,fv,fi,null,.66);
  faceSurface.geometry.setAttribute('uv',new Attr(new Float32Array(uv),2));
  faceMap=makeTexture(dailuweiFaceAtlas);faceMap.colorSpace='srgb';faceMap.repeat.set(1/3,1);faceMap.offset.x=0;
  faceSurface.material.map=faceMap;faceSurface.material.transparent=true;faceSurface.material.alphaTest=.035;faceSurface.material.depthWrite=true;faceSurface.material.side=2;
  if(faceSurface.material.emissive){faceSurface.material.emissive.setHex(0xffffff);faceSurface.material.emissiveMap=faceMap;faceSurface.material.emissiveIntensity=.025}
  faceSurface.material.needsUpdate=true;faceSurface.visible=false;faceSurface.userData.orchidDailuweiTexture=true;
  const ready=()=>{if(dailuweiFaceAtlas.naturalWidth>0){faceMap.needsUpdate=true;faceSurface.visible=true;details.visible=false}};
  if(dailuweiFaceAtlas.complete)ready();else dailuweiFaceAtlas.addEventListener('load',ready,{once:true});
  resources.push(faceMap)
 }
 // Four continuous animated limb meshes, with clothing color transitions and rounded ends.
 const N=26,K=20,limbs=[],inv=body.quaternion.clone(),axis=v(0,0,1),axisX=v(1,0,0);
 function makeLimb(kind,rig){
  const count=(N+1)*K+2,vs=new Float32Array(count*3),colors=new Float32Array(count*3),ids=[];
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K,c=a+K,d=b+K;ids.push(a,b,c,b,d,c)}
  for(let j=0;j<K;j++){ids.push(count-2,(j+1)%K,j);ids.push(count-1,N*K+j,N*K+(j+1)%K)}
  const col=x=>gcol.clone().setHex(x);
  for(let i=0;i<count;i++){
   const t=i>=count-2?(i===count-2?0:1):Math.floor(i/K)/N;
   const c=kind==='arm'?col(SU).lerp(col(SK),smooth((t-.32)/.045)):col(BL).lerp(col(SK),smooth((t-.41)/.035)).lerp(col(SU),smooth((t-.73)/.035));
   colors.set([c.r,c.g,c.b],i*3);
  }
  const o=mesh(torso,SU,vs,ids,colors);o.frustumCulled=false;o.userData.orchidDailuweiLimb=kind;limbs.push({kind,rig,o});
 }
 arms.forEach(r=>makeLimb('arm',r));legs.forEach(r=>makeLimb('leg',r));
 // Glossy, layered black shoes; original shoe groups supply step and rotation.
 for(const r of legs){
  const shoe=r.shoe;
  const sole=egg(shoe,0x15141a,0,-.048,.075,.157,.050,.236);
  const upper=egg(shoe,0x211e26,0,.012,.073,.151,.105,.225);
  upper.material=upper.material.clone();upper.material.roughness=.31;resources.push(upper.material);
  const tongue=egg(shoe,0x2b2730,0,.079,.020,.096,.037,.107);
  tongue.rotation.x=.22;
  for(let i=0;i<3;i++)egg(shoe,0x514850,0,.107-i*.008,.025+i*.034,.071,.009,.008);
  shoe.userData.orchidDailuweiShoe=true;
 }
 function sweep(o,points,kind){
  const [a,b,c,d]=points,p=o.geometry.attributes.position;
  for(let i=0;i<=N;i++){
   const t=i/N,q=1-t,mid=a.clone().multiplyScalar(q*q*q).addScaledVector(b,3*q*q*t).addScaledVector(c,3*q*t*t).addScaledVector(d,t*t*t);
   const tan=b.clone().sub(a).multiplyScalar(3*q*q).addScaledVector(c.clone().sub(b),6*q*t).addScaledVector(d.clone().sub(c),3*t*t).normalize();
   const side=tan.clone().cross(Math.abs(tan.z)<.92?axis:axisX).normalize(),normal=tan.clone().cross(side).normalize();
   let r=kind==='arm'?.145-.053*smooth((t-.28)/.43)+.023*smooth((t-.72)/.12):.177-.078*smooth((t-.42)/.31)+.015*smooth((t-.77)/.10);
   r=Math.max(.002,r*(1-smooth((t-.89)/.11)));
   for(let j=0;j<K;j++){const u=j*Math.PI*2/K,rr=r*Math.cos(u),zz=r*Math.sin(u)*(kind==='leg'?1.10:.92);p.setXYZ(i*K+j,mid.x+side.x*rr+normal.x*zz,mid.y+side.y*rr+normal.y*zz,mid.z+side.z*rr+normal.z*zz)}
  }
  p.setXYZ(p.count-2,a.x,a.y,a.z);p.setXYZ(p.count-1,d.x,d.y,d.z);if(!o.userData.orchidWound){const ids=o.geometry.index.array,vs=p.array;let vol=0;for(let i=0;i<ids.length;i+=3){const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3;vol+=(vs[a]*(vs[b+1]*vs[c+2]-vs[b+2]*vs[c+1])+vs[a+1]*(vs[b+2]*vs[c]-vs[b]*vs[c+2])+vs[a+2]*(vs[b]*vs[c+1]-vs[b+1]*vs[c]))/6}if(vol<0){for(let i=0;i<ids.length;i+=3){const t=ids[i+1];ids[i+1]=ids[i+2];ids[i+2]=t}o.geometry.index.needsUpdate=true}o.userData.orchidWound=true}p.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 const update=root.updateMatrixWorld;root.userData.orchidDispose=()=>resources.forEach(r=>r.dispose?.());
 root.updateMatrixWorld=function(force){
  if(faceMap&&faceSurface.visible){const t=performance.now()-cryStart,next=actorSide===0&&t>=0&&t<1600?2:actorSide===0&&laughAmount()>.12?1:0;if(next!==frame){faceMap.offset.x=next/3;faceSurface.userData.orchidExpression=next;frame=next}}
  // Shorter chibi proportions while retaining the original shoe/step trajectory.
  body.position.y=Math.min(body.position.y,1.49-.10*Math.abs(body.rotation.z));
  inv.copy(body.quaternion).invert();const local=p=>p.clone().sub(body.position).applyQuaternion(inv);
  for(const {kind,rig,o} of limbs){
   const s=rig.s;
   if(kind==='arm'){
    const p=local(rig.hand.position),e=local(rig.fore.position),a=v(s*.355,.70,.012);
    const end=v(s*clamp(Math.abs(p.x)*.75,.40,.96),clamp(p.y*.67-.13,-.45,1.1),clamp(p.z*.65,-.25,.52));
    sweep(o,[a,a.clone().lerp(v(s*.54,clamp(e.y,.18,.78),clamp(e.z,-.12,.32)),.75),end.clone().add(v(-s*.055,.12,-.015)),end],kind);
   }else{
    const a=v(s*.19,-.22,.005),p=local(rig.shoe.position),k=local(rig.calf.position);
    const ankle=local(rig.shoe.position.clone().add(v(0,.08,0)));sweep(o,[a,a.clone().lerp(k,.55),ankle.clone().add(v(0,.18,-.025)),ankle],kind)
   }
  }
  return update.call(this,force);
 };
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
 const a=Math.max(.15,aspect),wide=(2*spread+3.35)/a;
 return {...shot,height:Math.max(shot.height,5.05,wide),target:1.78,elevation:Math.max(-.15,Math.min(1.55,shot.elevation))};
}
window.orchidWardrobe={selected,choose,snapshot,applyModel,frameShot,resetExpression,onPerfect,onFall,items:()=>Object.entries(catalog).map(([id,o])=>({id,name:o.name,art:o.art,price:o.price||0,owned:owned(id)}))};
})();