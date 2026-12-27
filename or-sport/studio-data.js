import {fishFields,fishDefaults,fishPortrait} from './fish-studio-data.js?v=12.0';
// OR-SPORT custom athlete schema, storage, and lightweight portrait.
export const CUSTOM_SERIES='OR-SPORT STUDIO';
export const STORAGE='orSportStudioV1';
export const SLOT_COUNT=8;
export const fields=[
 ['face','臉型',['圓臉','橢圓','方臉','瓜子臉']],
 ['skin','膚色',['#f5d7bb','#e8b58e','#c88e64','#a66a4b','#79503b','#51372e']],
 ['hair','髮型',['短髮','側分','中分','寸頭','長髮','捲髮','光頭']],
 ['hairColor','髮色',['#25212a','#51372e','#855335','#d4ac66','#b5b2ba','#ae4557','#4d649a']],
 ['eyes','眼型',['圓眼','杏眼','細眼','下垂眼']],
 ['eyeColor','瞳色',['#28272b','#70472e','#56788d','#577a58']],
 ['eyeSize','眼睛大小',.65,1.35],['eyeSpacing','眼距',.75,1.25],['eyeHeight','眼睛高度',-.045,.045],
 ['brow','眉型',['平眉','挑眉','粗眉','細眉']],['browHeight','眉毛高度',-.025,.04],
 ['nose','鼻型',['小圓鼻','直鼻','寬鼻']],['noseSize','鼻子大小',.65,1.4],
 ['mouth','嘴型',['微笑','自然','大笑','嘟嘴']],['mouthSize','嘴巴大小',.65,1.35],
 ['beard','鬍型',['無','小鬍子','山羊鬍','落腮鬍']],['glasses','眼鏡',['無','圓框','方框','墨鏡']],
 ['shirt','上衣',['#1b435e','#b13c43','#34856e','#e4a63d','#725aaf','#eee9dd','#292d38','#e78d9c']],
 ['pants','褲裝',['#242b39','#48627a','#c1aa86','#eee9dd','#3d6357','#713b45']],
 ['accent','配色',['#eaf2f7','#e96647','#f6c554','#7fd1bf','#89aafa','#20242b']]
];
export const defaults=Object.freeze({name:'我的選手',face:1,skin:1,hair:1,hairColor:0,eyes:1,eyeColor:0,eyeSize:1,eyeSpacing:1,eyeHeight:0,brow:0,browHeight:0,nose:0,noseSize:1,mouth:0,mouthSize:1,beard:0,glasses:0,shirt:0,pants:0,accent:0});
export function normalize(p={}){
 const isFish=p.species==='fish';const out=isFish?{...fishDefaults}:{...defaults,species:'human'};out.name=typeof p.name==='string'?p.name.trim().slice(0,20)||out.name:out.name;
 for(const [k,,options,hi] of (isFish?fishFields:fields)){const n=Number(p[k]);if(p[k]==null||!Number.isFinite(n))continue;
 out[k]=Array.isArray(options)?Math.min(options.length-1,Math.max(0,Math.round(n))):Math.min(hi,Math.max(options,k==='fishNumber'?Math.round(n):n));}
 return out;
}
export function customId(slot){return 'studio-'+slot}
export function slotOf(id){const m=/^studio-([0-7])$/.exec(id||'');return m?Number(m[1]):-1}
export function loadSlots(){try{const a=JSON.parse(localStorage.getItem(STORAGE)||'[]');return Array.from({length:SLOT_COUNT},(_,i)=>a?.[i]&&typeof a[i]==='object'?normalize(a[i]):null)}catch{return Array(SLOT_COUNT).fill(null)}}
export function getProfile(id){return loadSlots()[slotOf(id)]||null}
export function saveSlot(slot,profile){if(!Number.isInteger(slot)||slot<0||slot>=SLOT_COUNT)throw Error('Invalid slot');const a=loadSlots();a[slot]=profile?normalize(profile):null;localStorage.setItem(STORAGE,JSON.stringify(a));return a[slot]}
export function customRoster(){return loadSlots().flatMap((p,i)=>p?[Object.freeze({id:customId(i),name:p.name,series:CUSTOM_SERIES,description:p.species==='fish'?'FISH LAB · 自製路人魚選手':'自行設計的 OR-SPORT 選手 · 可於角色工坊修改',isCustom:true})]:[])}
export const color=(p,k)=>fields.find(f=>f[0]===k)[2][p[k]];
const portraitCache=new Map(),PORTRAIT_CACHE_LIMIT=192;
function cachePortrait(key,value){portraitCache.set(key,value);if(portraitCache.size>PORTRAIT_CACHE_LIMIT)portraitCache.delete(portraitCache.keys().next().value);return value}
export function portraitSVG(input,focus=''){const p=normalize(input),key=focus+'|'+JSON.stringify(p),cached=portraitCache.get(key);if(cached)return cached;if(p.species==='fish')return cachePortrait(key,fishPortrait(p,focus));const sk=color(p,'skin'),ha=color(p,'hairColor'),sh=color(p,'shirt'),ac=color(p,'accent'),ey=color(p,'eyeColor'),rx=[42,36,41,34][p.face],ry=[40,46,42,45][p.face],ex=15*p.eyeSpacing,eyy=64-p.eyeHeight*160,er=5*p.eyeSize;
 const hair=p.hair===6?'':p.hair===4?'<path d="M19 62Q11 13 64 14Q115 13 109 65L107 102H86L89 42H39L42 102H21Z" fill="'+ha+'"/>':p.hair===3?'<path d="M24 49Q29 15 64 17Q100 17 104 49Q64 35 24 49" fill="'+ha+'"/>':'<path d="M22 58Q13 17 64 15Q111 13 106 58L91 40Q71 56 43 37L26 60Z" fill="'+ha+'"/>';
 const glasses=p.glasses?[-1,1].map(s=>'<rect x="'+(64+s*ex-11)+'" y="'+(eyy-8)+'" width="22" height="16" rx="'+(p.glasses===1?8:3)+'" fill="'+(p.glasses===3?'#29313b':'none')+'" stroke="#29313b" stroke-width="2"/>').join('')+'<path d="M59 '+eyy+'H69" stroke="#29313b" stroke-width="2"/>':'';
 const mouth=p.mouth===1?'M55 88H73':p.mouth===3?'M59 88Q64 82 69 88Q64 94 59 88':'M53 85Q64 '+(p.mouth===2?105:97)+' 75 85';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="20" fill="#dbe8ef"/><path d="M14 128Q17 102 50 98H78Q111 102 114 128" fill="'+sh+'"/><path d="M48 104L64 117L80 104" fill="none" stroke="'+ac+'" stroke-width="4"/><ellipse cx="64" cy="62" rx="'+rx+'" ry="'+ry+'" fill="'+sk+'"/>'+hair+[-1,1].map(s=>'<path d="M'+(64+s*ex-8)+' '+(eyy-13-p.browHeight*160)+'q8 -3 16 0" stroke="'+ha+'" stroke-width="'+(p.brow===2?4:2)+'" stroke-linecap="round" fill="none"/><ellipse cx="'+(64+s*ex)+'" cy="'+eyy+'" rx="'+(er*(p.eyes===2?1.25:1))+'" ry="'+(er*(p.eyes===2?.52:1))+'" fill="'+ey+'"/><circle cx="'+(63+s*ex)+'" cy="'+(eyy-1)+'" r="1.4" fill="white"/>').join('')+'<ellipse cx="64" cy="77" rx="'+(3*p.noseSize)+'" ry="2" fill="#965c4a" opacity=".55"/>'+(p.beard?'<path d="M48 91Q64 110 80 91Q64 103 48 91" fill="'+ha+'"/>':'')+'<path d="'+mouth+'" fill="none" stroke="#743e40" stroke-width="2.8" stroke-linecap="round"/>'+glasses+'</svg>';
 return cachePortrait(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
}
