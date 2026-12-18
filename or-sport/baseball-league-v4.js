// Independent OR-SPORT implementations inspired by the supplied Toy Baseball design notes.
export const PITCHES=Object.freeze([
 {n:'速球',dur:.68,curve:0,drop:.04,rpm:2350,family:'fast'},
 {n:'滑球',dur:.83,curve:.39,drop:.18,rpm:2550,family:'break'},
 {n:'曲球',dur:.99,curve:-.48,drop:.57,rpm:2750,family:'break'},
 {n:'變速球',dur:.96,curve:.16,drop:.30,rpm:1650,family:'break'},
 {n:'伸卡球',dur:.75,curve:-.25,drop:.32,rpm:1950,family:'fast'},
 {n:'指叉球',dur:.91,curve:.06,drop:.51,rpm:1250,family:'break'}
]);
export const LEVELS={easy:{label:'簡單',window:1.35,reach:1.2,aim:.46,swing:.67,take:.38,delay:2.1,field:7.5},normal:{label:'普通',window:1.15,reach:1.08,aim:.32,swing:.78,take:.27,delay:1.75,field:8.8},hard:{label:'困難',window:.88,reach:.87,aim:.20,swing:.90,take:.15,delay:1.35,field:10.2}};
export const TEAMS=[{name:'蘭花藍隊',pitcher:'王牌投手',weights:[3,2,2,2,2,1],fence:100},{name:'赤焰猛虎',pitcher:'速球型・林投手',weights:[6,1,1,1,4,1],fence:103},{name:'銀翼飛鷹',pitcher:'變化型・陳投手',weights:[1,5,4,2,1,3],fence:97},{name:'翠峰巨熊',pitcher:'引誘型・王投手',weights:[2,2,2,5,2,5],fence:101}];
export function choosePitch(team,balls,strikes,last=[],rng=Math.random){const w=TEAMS[team].weights.slice();if(balls>=3){w[0]*=2;w[4]*=1.5}if(strikes===2){w[3]*=1.6;w[5]*=1.8}if(last.length>=2&&PITCHES[last.at(-1)].family===PITCHES[last.at(-2)].family){const f=PITCHES[last.at(-1)].family;w.forEach((v,i)=>{if(PITCHES[i].family===f)w[i]*=.55})}let k=rng()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){k-=w[i];if(k<0)return i}return 5}
export const newSeason=()=>({version:1,played:0,table:TEAMS.map((_,id)=>({id,w:0,l:0,rf:0,ra:0})),games:[],final:null,done:false});
function apply(s,a,b,x,y){const A=s.table[a],B=s.table[b];A.rf+=x;A.ra+=y;B.rf+=y;B.ra+=x;if(x>y){A.w++;B.l++}else if(y>x){B.w++;A.l++}s.games.push({a,b,x,y})}
export function rank(s){return s.table.slice().sort((a,b)=>b.w-a.w||(b.rf-b.ra)-(a.rf-a.ra)||a.id-b.id)}
export function nextOpponent(s){if(s.done)return null;if(s.played<3)return s.played+1;return s.final?.opponent??null}
export function seasonResult(s,x,y,rng=Math.random){if(s.done||x===y)return s;const opponent=nextOpponent(s);if(!opponent)return s;if(s.played<3){apply(s,0,opponent,x,y);const other=[1,2,3].filter(t=>t!==opponent);let a=Math.floor(rng()*7),b=Math.floor(rng()*7);if(a===b)b++;apply(s,other[0],other[1],a,b);s.played++;if(s.played===3){const top=rank(s).slice(0,2);if(top.some(t=>t.id===0))s.final={opponent:top.find(t=>t.id!==0).id};else{s.done=true;s.champion=top[rng()<.5?0:1].id}}}else{s.final={...s.final,x,y};s.done=true;s.champion=x>y?0:opponent}return s}
export const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
export const save=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val))}catch{}};
export function record(level,mode,x,y,dist=0){const key='orSportBaseballCareerV4',all=read(key,{}),r=all[level]||{wins:0,losses:0,streak:0,bestStreak:0,derby:0,distance:0};if(mode==='derby'){r.derby=Math.max(r.derby,x);r.distance=Math.max(r.distance,dist)}else{if(x>y){r.wins++;r.streak++;r.bestStreak=Math.max(r.bestStreak,r.streak)}else{r.losses++;r.streak=0}}all[level]=r;save(key,all);return r}
let ctx;export function unlockAudio(){try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(()=>{})}catch{}}
export function sound(kind){if(!ctx||ctx.state!=='running')return;const now=ctx.currentTime;function tone(freq,end,at,dur,amp,shape='sine'){const o=ctx.createOscillator(),g=ctx.createGain();o.type=shape;o.frequency.setValueAtTime(freq,now+at);o.frequency.exponentialRampToValueAtTime(end,now+at+dur);g.gain.setValueAtTime(amp,now+at);g.gain.exponentialRampToValueAtTime(.001,now+at+dur);o.connect(g).connect(ctx.destination);o.start(now+at);o.stop(now+at+dur)}if(kind==='hit'){tone(1650,430,0,.04,.11,'triangle');tone(220,110,0,.12,.18)}else if(kind==='home'){[392,523,659,784].forEach((f,i)=>tone(f,f,i*.09,.24,.10,'triangle'))}else if(kind==='out')tone(220,140,0,.1,.07);else if(kind==='pitch')tone(420,230,0,.09,.025)}
