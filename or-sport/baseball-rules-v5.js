// Original OR-SPORT baseball rule engine; no rendering dependencies.
export const makeGame=(innings=9)=>({innings,inning:1,half:0,runs:[0,0],hits:[0,0],errors:[0,0],order:[0,0],line:[[],[]],bases:[null,null,null],balls:0,strikes:0,outs:0,over:false,log:[],serial:0,pitches:[0,0]});
export const batting=g=>g.half,defending=g=>1-g.half;
const note=(g,x)=>{g.log.unshift(x);g.log=g.log.slice(0,20);return x};
const resetCount=g=>{g.balls=g.strikes=0;g.order[g.half]=(g.order[g.half]+1)%9};
export function finishCheck(g){if(g.inning>=g.innings&&g.half===1&&g.runs[1]>g.runs[0])g.over=true;return g.over}
export function run(g,n=1){if(!n)return;const h=g.half;g.runs[h]+=n;g.line[h][g.inning-1]=(g.line[h][g.inning-1]||0)+n;finishCheck(g)}
function change(g){g.line[g.half][g.inning-1]??=0;g.bases=[null,null,null];g.outs=g.balls=g.strikes=0;if(g.half===0){if(g.inning>=g.innings&&g.runs[1]>g.runs[0]){g.over=true;return}g.half=1}else{if(g.inning>=g.innings&&g.runs[0]!==g.runs[1]){g.over=true;return}g.half=0;g.inning++}if(g.inning>g.innings)g.bases[1]={team:g.half,id:(g.order[g.half]+8)%9,serial:++g.serial};}
function out(g,n=1){g.outs+=n;if(g.outs>=3&&!g.over)change(g)}
const batter=g=>({team:g.half,id:g.order[g.half],serial:++g.serial});
export function walk(g,label='四壞球保送'){const b=batter(g),a=g.bases;if(a[0]){if(a[1]){if(a[2])run(g);a[2]=a[1]}a[1]=a[0]}a[0]=b;resetCount(g);return note(g,label)}
export function pitchResult(g,kind){if(g.over)return '';switch(kind){case 'ball':g.balls++;return g.balls===4?walk(g):note(g,'壞球');case 'hbp':return walk(g,'觸身球保送');case 'foul':if(g.strikes<2)g.strikes++;return note(g,'界外球');case 'buntfoul':if(g.strikes===2){resetCount(g);out(g);return note(g,'兩好球觸擊界外・三振')}g.strikes++;return note(g,'觸擊界外');case 'strike':case 'swing':g.strikes++;if(g.strikes===3){resetCount(g);out(g);return note(g,'三振出局')}return note(g,kind==='swing'?'揮棒落空':'好球');default:return ''}}
export function hit(g,n,extra=false){const b=batter(g),old=g.bases.slice();g.bases=[null,null,null];g.hits[g.half]++;let score=0;for(let i=2;i>=0;i--){if(!old[i])continue;const dest=i+n+(extra&&n<3?1:0);if(dest>=3)score++;else g.bases[dest]=old[i]}if(n===4)score++;else g.bases[n-1]=b;resetCount(g);run(g,score);return note(g,['','一壘安打','二壘安打','三壘安打','全壘打'][n]+(score?'・'+score+' 分打點':''))}
export function caught(g,tag=false){resetCount(g);if(tag&&g.outs<2&&g.bases[2]){g.bases[2]=null;run(g);out(g);return note(g,'高飛犧牲打・1 分')}out(g);return note(g,'飛球接殺')}
export function forceTargets(g){const a=[1];if(g.bases[0])a.push(2);if(g.bases[0]&&g.bases[1])a.push(3);if(g.bases.every(Boolean))a.push(4);return a}
export function ground(g,target=1,success=true,double=false,tag=false){if(!success)return hit(g,1);const forced=forceTargets(g);if(!forced.includes(target)&&!tag)return hit(g,1);const b=batter(g),old=g.bases.slice(),outsBefore=g.outs;let scored=0;const next=[null,null,null];if(target===1){for(let i=2;i>=0;i--){if(!old[i])continue;const dest=i+1;if(dest===3)scored++;else next[dest]=old[i]}}else{for(let i=2;i>=0;i--){if(!old[i])continue;if(i===target-2)continue;const forcedRunner=i===0&&old[0]||i===1&&old[0]&&old[1]||i===2&&old.every(Boolean);const dest=forcedRunner?i+1:i;if(dest>=3)scored++;else next[dest]=old[i]}next[0]=b}
const n=double&&target===2&&old[0]&&outsBefore<2?2:1;if(n===2)next[0]=null;g.bases=next;resetCount(g);if(outsBefore+n<3)run(g,scored);out(g,n);return note(g,n===2?'雙殺守備':target===1?'一壘封殺':tag?'觸殺出局':target+' 壘封殺')}
export function error(g){const h=defending(g);g.errors[h]++;const hits=g.hits[batting(g)];hit(g,1);g.hits[batting(g)]=hits;return note(g,'守備失誤・打者上壘')}
export function steal(g,success){let i=g.bases[1]&&!g.bases[2]?1:g.bases[0]&&!g.bases[1]?0:-1;if(i<0)return note(g,'無可盜壘跑者');const r=g.bases[i];g.bases[i]=null;if(success){g.bases[i+1]=r;return note(g,'盜壘成功')}out(g);return note(g,'盜壘刺殺')}

// Resolve safe live-ball runner destinations, highest runner first.
export function liveHit(g,plan,isError=false){if(g.over)return '';const old=g.bases.slice(),b=batter(g),next=[null,null,null],h=g.half;let score=0,ceiling=4,batterBase=1;for(const r of plan.slice().sort((a,b)=>b.start-a.start)){const id=r.start===0?b:old[r.start-1];if(!id)continue;let dest=Math.max(1,Math.min(4,Math.floor(r.end)));if(dest<4)dest=Math.min(dest,ceiling===4?3:ceiling-1);if(dest<1)throw new Error('invalid live base order');if(dest===4)score++;else{next[dest-1]=id;ceiling=dest}if(r.start===0)batterBase=dest}g.bases=next;if(isError)g.errors[1-h]++;else g.hits[h]++;resetCount(g);run(g,score);return note(g,(isError?'守備失誤・打者上壘':['','一壘安打','二壘安打','三壘安打','全壘打'][batterBase])+(score?'・'+score+' 分':''))}

// Settle a player-directed live play after the actual advances, returns and defensive throws.
export function decisionPlay(g,plan,{caughtBall=false,forceThird=false,errorPlay=false}={}){
 if(g.over)return '';const h=g.half,old=g.bases.slice(),b=batter(g),next=[null,null,null],before=g.outs;let runs=0,outs=0,batEnd=0,scoreEvents=[];
 for(const r of plan){const id=r.start===0?b:old[r.start-1];if(!id)continue;if(r.out){outs++;continue}const end=Math.max(r.start?1:0,Math.min(4,Math.floor(r.end)));if(r.start===0)batEnd=end;if(end===4){scoreEvents.push(r);continue}if(end>0){if(!next[end-1])next[end-1]=id;else if(before+plan.filter(q=>q.out).length<3)throw Error('duplicate occupied base')}}
 const third=before+outs>=3;if(!third)runs=scoreEvents.length;else if(!forceThird){const ordered=plan.filter(r=>r.out).sort((a,b)=>(a.outAt??Infinity)-(b.outAt??Infinity)),thirdAt=ordered[Math.max(0,2-before)]?.outAt??Infinity;runs=scoreEvents.filter(r=>(r.arrivedAt??Infinity)<thirdAt).length}
 g.bases=next;if(errorPlay)g.errors[1-h]++;else if(!caughtBall&&batEnd>0&&!plan.some(r=>r.out&&r.start>0&&r.forced))g.hits[h]++;resetCount(g);if(runs)run(g,runs);if(outs)out(g,Math.min(3-before,outs));
 const label=caughtBall?(outs>1?'飛球接殺・跑者出局':'飛球接殺'):outs>1?'雙殺守備':outs?'跑者出局':errorPlay?'守備失誤':(['安全上壘','一壘安打','二壘安打','三壘安打','全壘打'][batEnd]||'安全上壘');return note(g,label+(runs?'・'+runs+' 分':''))
}
