// Single source of truth for all OR-SPORT games.
export const KEY='orSportCharacterV1';
export const roster=Object.freeze([
 {id:'default',name:'經典舞者',portrait:'default-portrait.webp'},
 {id:'milkfrog',name:'奶蛙套裝',portrait:'milkfrog-preview.webp'},
 {id:'bunny',name:'雲朵兔',portrait:'bunny-portrait.webp'},
 {id:'bear',name:'焦糖熊',portrait:'bear-portrait.webp'},
 {id:'cat',name:'霧藍貓',portrait:'cat-portrait.webp'},
 {id:'penguin',name:'奶霜企鵝',portrait:'penguin-portrait.webp'},
 {id:'panda',name:'竹林熊貓',portrait:'panda-portrait.webp'},
 {id:'space',name:'星際布偶',portrait:'space-portrait.webp'},
 {id:'banana',name:'黃子蕉',portrait:'banana-preview-hd.webp'},
 {id:'xuweini',name:'許維尼'},
 {id:'dailuwei',name:'大尾鱸鰻',portrait:'dailuwei-portrait.webp'},
 {id:'ace',name:'A•C•E',portrait:'ace-portrait.webp'},
 {id:'lebronbron',name:'Le-BronBron',portrait:'lebronbron-portrait.webp'},
 {id:'duduman',name:'嘟嘟Man',portrait:'duduman-portrait.webp'},
 {id:'caiyisu',name:'菜醫酥',portrait:'caiyisu-portrait.svg',isNew:true},
 {id:'hanyueliang',name:'韓月亮',portrait:'hanyueliang-portrait.svg',isNew:true},
 {id:'zhangshufen',name:'張淑芬',portrait:'zhangshufen-portrait.svg',isNew:true},
 {id:'caijiaming',name:'蔡嘉明',portrait:'caijiaming-portrait.svg',isNew:true},
 {id:'zhangjiahao',name:'張家豪',portrait:'zhangjiahao-portrait.svg',isNew:true},
 {id:'nulijie',name:'努力姐',portrait:'nulijie-portrait.svg',isNew:true},
 {id:'author',name:'作者',portrait:'author-portrait.svg',isNew:true},
 {id:'wangxiaoming',name:'王小明',portrait:'wangxiaoming-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'laimeiling',name:'賴美玲',portrait:'laimeiling-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'zhangzhihao',name:'張志豪',portrait:'zhangzhihao-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'chenshihan',name:'陳詩涵',portrait:'chenshihan-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'linzhewei',name:'林哲緯',portrait:'linzhewei-portrait.svg',family:'ORCHID 路人甲家族',description:'藍色手術服、手術帽、口罩、聽診器與白色手套',isNew:true},
 {id:'yangmiemie',name:'羊咩咩',portrait:'yangmiemie-portrait.svg',family:'ORCHID 路人甲家族',description:'蓬鬆羊毛、金黃色螺旋羊角與小羊蹄',isNew:true},
 {id:'linzhekai',name:'林哲愷',portrait:'linzhekai-portrait.svg',family:'ORCHID 路人甲家族',description:'深藍連帽外套、短褲、赤腳與卡通笑臉',isNew:true}
].map(Object.freeze));
const ids=new Set(roster.map(x=>x.id));
const legacy=['orSportKendoCharacter','orSportBasketballCharacter','orGolfCharacter','orSportBowlingCharacter','orSportTTPlayer','ballAvatarV1'];
let memory='default';
export function getSelected(){try{const id=localStorage.getItem(KEY);if(ids.has(id))return memory=id;for(const key of legacy){const old=localStorage.getItem(key);if(ids.has(old))return memory=old}}catch{}return memory}
export function setSelected(id){if(!ids.has(id))return false;memory=id;try{localStorage.setItem(KEY,id)}catch{}window.dispatchEvent(new CustomEvent('orsport-character',{detail:id}));return true}
export function portrait(id){if(id==='zhangjiahao')return new URL('./zhangjiahao-portrait.svg?v=whitehair-20261219',import.meta.url).href;if(roster.some(x=>x.id===id&&x.family==='ORCHID 路人甲家族'))return new URL('./'+id+'-portrait.svg?v=1',import.meta.url).href;if(id==='caiyisu'||id==='hanyueliang'||id==='zhangshufen'||id==='caijiaming'||id==='zhangjiahao'||id==='nulijie'||id==='author')return new URL('./'+id+'-portrait.svg',import.meta.url).href;const item=roster.find(x=>x.id===id);if(!item)return '';return new URL('../ball/portraits/'+id+(['banana','xuweini'].includes(id)?'.svg':'.webp'),import.meta.url).href}
export function opponents(exclude=getSelected()){const pool=roster.filter(x=>x.id!==exclude).map(x=>x.id);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool}
