import {customRoster,getProfile,portraitSVG} from './studio-data.js?v=11.3';
// Single source of truth for all OR-SPORT games.
export const KEY='orSportCharacterV1';
export const ORIGINAL_SERIES='OR-SPORT ORIGINAL';
const originals=new Set(['caiyisu','hanyueliang','zhangshufen','caijiaming','zhangjiahao','nulijie','author','miaotiansuhu']);
const fixedRoster=Object.freeze([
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
 {id:'caiyisu',name:'菜醫酥',portrait:'caiyisu-studio.webp',description:'白袍貼袋與筆夾、條紋襯衫、紅領帶及深色眼鏡',isNew:true},
 {id:'hanyueliang',name:'韓月亮',portrait:'hanyueliang-studio.webp',description:'深藍斜紋西裝、摺疊口袋巾、紅色條紋領帶及領帶夾',isNew:true},
 {id:'zhangshufen',name:'張淑芬',portrait:'zhangshufen-studio.webp',description:'淡紫花卉刺繡、紅色方框眼鏡、立體短捲髮和金色項鍊',isNew:true},
 {id:'caijiaming',name:'蔡嘉明',portrait:'caijiaming-studio.webp',description:'淺藍連帽上衣、織布口罩、Only-air-conditioner 印花及工裝褲',isNew:true},
 {id:'zhangjiahao',name:'張家豪',portrait:'zhangjiahao-studio.webp',description:'黑色厚絨連帽外套、立體拉鍊、白髮和細框眼鏡',isNew:true},
 {id:'nulijie',name:'努力姐',portrait:'nulijie-studio.webp',description:'藍灰拼接運動外套、滾邊口袋、圓框眼鏡和低馬尾',isNew:true},
 {id:'author',name:'作者',portrait:'author-studio.webp',description:'中分層次長髮、細鬍渣、車縫炭灰西裝和黑色針織上衣',isNew:true},
 {id:'miaotiansuhu',name:'喵天蘇護',portrait:'miaotiansuhu-portrait.svg',description:'寫實黑貓短毛、窄金綠眼、尖耳、自然露齒笑容與擬人前肢',isNew:true,manualOnly:true},
 {id:'wangxiaoming',name:'王小明',portrait:'wangxiaoming-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'laimeiling',name:'賴美玲',portrait:'laimeiling-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'zhangzhihao',name:'張志豪',portrait:'zhangzhihao-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'chenshihan',name:'陳詩涵',portrait:'chenshihan-portrait.svg',family:'ORCHID 路人甲家族',isNew:true},
 {id:'linzhewei',name:'林哲緯',portrait:'linzhewei-portrait.svg',family:'ORCHID 路人甲家族',description:'藍色手術服、手術帽、口罩、聽診器與白色手套',isNew:true},
 {id:'yangmiemie',name:'羊咩咩',portrait:'yangmiemie-portrait.svg',family:'ORCHID 路人甲家族',description:'蓬鬆羊毛、對稱金黃色羊角、巨型肌肉手臂與小羊蹄',isNew:true},
 {id:'linzhekai',name:'林哲愷',portrait:'linzhekai-portrait.svg',family:'ORCHID 路人甲家族',description:'深藍連帽外套、短褲、赤腳與卡通笑臉',isNew:true}
,
 {id:'sanchongwangxinling',name:'三重王心凌',portrait:'sanchongwangxinling-portrait.svg',family:'ORCHID 路人甲家族',description:'黑色短髮、黑衣、巨型二頭肌與前臂、粗壯股四頭肌及小腿、左右獨立活動貓耳',isNew:true},
 {id:'liyunxian',name:'李雲閑',portrait:'liyunxian-portrait.svg',family:'ORCHID 路人甲家族',description:'肌肉身形、粉色洋裝、黃色安全帽與紫色背包',isNew:true},
 {id:'zhangjianguo',name:'張建國',portrait:'zhangjianguo-portrait.svg',family:'ORCHID 路人甲家族',description:'深藍高校制服、紅色蝴蝶結、格紋百褶裙與白襪',isNew:true},
 {id:'wangmeiling',name:'王美玲',portrait:'wangmeiling-portrait.svg',family:'ORCHID 路人甲家族',description:'深藍正式西裝、直筒裙、金色胸針與低跟鞋',isNew:true},
 {id:'newton',name:'牛頓',portrait:'newton-portrait.svg',family:'ORCHID 路人甲家族',description:'長捲髮假髮、歷史風外套與白色領巾',isNew:true}
].map(c=>Object.freeze({...c,series:c.family||(originals.has(c.id)?ORIGINAL_SERIES:'OR-トウォソ ORIGINAL')})));
export let roster=Object.freeze([...fixedRoster,...customRoster()]);
const ids=new Set(roster.map(x=>x.id));
export function refreshRoster(){const next=customRoster(),old=roster.slice(fixedRoster.length);if(next.length!==old.length||next.some((c,i)=>c.id!==old[i].id||c.name!==old[i].name||c.description!==old[i].description)){roster=Object.freeze([...fixedRoster,...next]);ids.clear();for(const c of roster)ids.add(c.id)}return roster}
const legacy=['orSportKendoCharacter','orSportBasketballCharacter','orGolfCharacter','orSportBowlingCharacter','orSportTTPlayer','ballAvatarV1'];
let memory='default';
export function getSelected(){try{const id=localStorage.getItem(KEY);if(typeof id==='string'&&id.startsWith('studio-')&&(!ids.has(id)||!getProfile(id)))refreshRoster();if(ids.has(id))return memory=id;for(const key of legacy){const old=localStorage.getItem(key);if(ids.has(old))return memory=old}}catch{}return ids.has(memory)?memory:'default'}
export function setSelected(id){if(!ids.has(id))refreshRoster();if(!ids.has(id))return false;memory=id;try{localStorage.setItem(KEY,id)}catch{}window.dispatchEvent(new CustomEvent('orsport-character',{detail:id}));return true}
export function portrait(id){
 const custom=getProfile(id);if(custom)return portraitSVG(custom);
 const item=roster.find(x=>x.id===id);
 if(!item)return '';
 if(originals.has(id))return new URL('./'+item.portrait+(id==='miaotiansuhu'?'?v=miaotiansuhu-2':'?v=original-2'),import.meta.url).href;
 if(item.family)return new URL('./'+item.portrait+'?v=1',import.meta.url).href;
 return new URL('../ball/portraits/'+id+(['banana','xuweini'].includes(id)?'.svg':'.webp'),import.meta.url).href;
}
export function opponents(exclude=getSelected()){const pool=roster.filter(x=>x.id!==exclude&&!x.manualOnly).map(x=>x.id);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool}
