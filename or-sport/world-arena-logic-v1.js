export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const MODES={
 hunting:{name:'狩獵',en:'WILD RESERVE',help:'森林中的虛擬動物目標會移動。用左右鍵移動光學準星，在目標通過準星時標記得分。非真實狩獵教學，無血腥效果。',action:'標記',limit:40},
 football:{name:'足球',en:'PENALTY ARENA',help:'左右瞄準球門，長按射門蓄力、放開射門。五次點球挑戰，守門員會移動。',action:'射門',limit:5},
 baseball:{name:'棒球',en:'DIAMOND PARK',help:'觀察投球，球到打擊區時點擊揮棒。十球打擊挑戰，依揮棒時機判定安打，左右鍵調整出球方向。',action:'揮棒',limit:10},
 fishing:{name:'釣魚',en:'LAKE CLUB',help:'點擊拋竿，等待魚訊；咬餌時按住收線，張力過高時放開，成功釣起魚得分。',action:'拋竿／收線',limit:3},
 skating:{name:'滑冰',en:'ICE RINK',help:'左右滑行，按住加速，穿越交錯標記門。完成十二個門，計算命中與時間。',action:'加速',limit:12},
 tennis:{name:'網球',en:'TENNIS COURT',help:'移動球員接近落點，在球到達擊球區時回擊；每球與 AI 對打，五分獲勝。',action:'回擊',limit:5},
 judo:{name:'柔道',en:'TATAMI DOJO',help:'按住防守調整平衡；觀察對手露出空檔，點擊得分動作。虛擬競技判定，三分獲勝。',action:'得分動作',limit:3},
 curling:{name:'冰壺',en:'CURLING HOUSE',help:'左右調整瞄準方向，按住投壺蓄力、放開。滑行中可按住掃冰降低摩擦力。四壺累積得分。',action:'投壺／掃冰',limit:4}
};
export function createGame(mode){return {mode,t:0,age:0,done:false,score:0,enemy:0,round:0,phase:'ready',x:0,z:0,aim:0,power:0,charging:false,hit:0,progress:0,tension:0,fish:0,target:0,ball:{x:0,y:.18,z:8},vx:0,vz:0,gates:0,rally:0,message:'準備',stones:[],phaseTime:0,result:''}}
function transition(s,p){s.phase=p;s.age=0}
function end(s,reason='挑戰完成'){s.done=true;s.result=reason;s.charging=false}
function next(s){s.round++;s.hit=0;s.power=0;s.charging=false;transition(s,'ready')}
export function press(s,key){if(s.done||key!=='action')return;const p=s.phase;switch(s.mode){
case 'hunting':if(s.age>=.18){const goal=Math.sin(s.t*1.65)*5.5+Math.sin(s.t*.8)*.8;if(Math.abs(s.aim-goal)<.72){s.score+=100;s.hit=1;s.message='標記成功'}else s.message='未命中';s.age=0;s.round++}break;
case 'football':case 'curling':if(p==='ready'){s.charging=true;s.power=.05}break;
case 'baseball':if(p==='pitch'){const error=Math.abs(s.age-1.05);s.score+=error<.14?3:error<.31?1:0;s.hit=error<.31?1:-1;s.message=error<.14?'強力安打':error<.31?'安打':'揮空';transition(s,'result')}break;
case 'fishing':if(p==='ready'){transition(s,'wait');s.message='等待魚訊'}else if(p==='bite'){transition(s,'reel');s.tension=.25;s.progress=0;s.message='收線！'}break;
case 'tennis':if(p==='incoming'&&Math.abs(s.age-1.35)<.27&&Math.abs(s.x-s.target)<1.25){s.rally++;s.hit=1;s.message='漂亮回擊';transition(s,'outgoing')}break;
case 'judo':if(p==='open'&&Math.abs(s.x-s.target)<1.1){s.score++;s.hit=1;s.message='得分';transition(s,'reset');if(s.score>=3)end(s,'勝利')}else if(p==='attack'){s.message='對手進攻中'}break;
}}
export function release(s,key){if(key!=='action'||!s.charging||s.done)return;s.charging=false;if(s.mode==='football'){s.vx=s.aim/6*5.3;s.ball={x:0,y:.18,z:8};s.message='射門';transition(s,'flight')}else if(s.mode==='curling'){s.vx=s.aim*.12;s.vz=-(3+s.power*10);s.ball={x:0,y:.16,z:10};transition(s,'slide');s.message='滑行中'}}
export function step(s,dt,held={}){if(s.done)return;s.t+=dt;s.age+=dt;s.hit*=Math.exp(-dt*3);const dir=(held.right?1:0)-(held.left?1:0);switch(s.mode){
case 'hunting':s.aim=clamp(s.aim+dir*dt*7,-7,7);if(s.t>=40)end(s);break;
case 'football':if(s.phase==='ready'){s.aim=clamp(s.aim+dir*dt*6,-6,6);if(s.charging)s.power=clamp(s.power+dt*.75,0,1)}else if(s.phase==='flight'){const duration=1.35-s.power*.65,k=clamp(s.age/duration,0,1);s.ball.x=s.vx*k;s.ball.z=8-16*k;s.ball.y=.18+Math.sin(k*Math.PI)*(.5+s.power*1.5);if(k===1){const keeper=Math.sin(s.t*1.8)*3.1;const ok=Math.abs(s.ball.x-keeper)>1.05&&s.power>.18;s.score+=ok?1:0;s.message=ok?'GOAL!':'撲救／射門不足';s.hit=ok?1:-1;transition(s,'result')}}else if(s.age>1.2){if(s.round+1>=5)end(s);else{next(s);s.ball={x:0,y:.18,z:8}}}break;
case 'baseball':s.aim=clamp(s.aim+dir*dt*4,-4,4);if(s.phase==='ready'&&s.age>.8){transition(s,'pitch');s.message='投球'}else if(s.phase==='pitch'&&s.age>1.4){s.message='好球／未揮棒';s.hit=-1;transition(s,'result')}else if(s.phase==='result'&&s.age>1.1){if(s.round+1>=10)end(s);else next(s)}break;
case 'fishing':if(s.phase==='wait'&&s.age>2.0+Math.sin(s.round*2.7)*.7){transition(s,'bite');s.message='魚咬餌！'}else if(s.phase==='bite'&&s.age>1.5){transition(s,'ready');s.message='魚逃走了，重新拋竿'}else if(s.phase==='reel'){s.tension=clamp(s.tension+dt*(held.action?.48:-.65)+Math.sin(s.t*3)*dt*.16,0,1.2);if(held.action)s.progress=Math.min(1,s.progress+dt*.25);if(s.tension>1){s.message='線斷了';transition(s,'ready')}else if(s.progress>=1){s.score++;s.round++;s.message='成功釣起！';transition(s,'ready');if(s.score>=3)end(s)}}if(s.t>75)end(s,'時間結束');break;
case 'skating':s.x=clamp(s.x+dir*dt*5,-5.4,5.4);s.z+=(held.action?8:4.6)*dt;while(s.gates<12&&s.z>=(s.gates+1)*9){const target=Math.sin(s.gates*1.7)*3.8;if(Math.abs(s.x-target)<1.35){s.score++;s.hit=1;s.message='通過'}else s.message='漏過標記';s.gates++}if(s.gates>=12)end(s);break;
case 'tennis':s.x=clamp(s.x+dir*dt*6,-5.7,5.7);if(s.phase==='ready'&&s.age>.7){s.target=Math.sin((s.round+s.rally+1)*1.8)*4.3;transition(s,'incoming');s.message='來球'}else if(s.phase==='incoming'&&s.age>1.65){s.enemy++;s.round++;s.rally=0;s.message='AI 得分';transition(s,'ready')}else if(s.phase==='outgoing'&&s.age>1){if(s.rally>=3+(s.round%2)){s.score++;s.round++;s.rally=0;s.message='你得分';transition(s,'ready')}else{s.target=Math.sin((s.round+s.rally+2)*1.8)*4.3;transition(s,'incoming')}}if(s.score>=5||s.enemy>=5)end(s,s.score>s.enemy?'勝利':'落敗');break;
case 'judo':s.x=clamp(s.x+dir*dt*3,-2.5,2.5);s.target=Math.sin(s.t*1.2)*1.7;if(s.phase==='ready'&&s.age>.8){transition(s,'attack');s.message='防守！'}else if(s.phase==='attack'&&s.age>.65){if(held.guard){transition(s,'open');s.message='得分空檔'}else{s.enemy++;transition(s,'reset');s.message='AI 得分'}}else if(s.phase==='open'&&s.age>.8){transition(s,'reset');s.message='空檔結束'}else if(s.phase==='reset'&&s.age>.65)transition(s,'ready');if(s.enemy>=3||s.t>=60)end(s,s.score>s.enemy?'勝利':s.score===s.enemy?'平手':'落敗');break;
case 'curling':if(s.phase==='ready'){s.aim=clamp(s.aim+dir*dt*3,-4,4);if(s.charging)s.power=clamp(s.power+dt*.5,0,1)}else if(s.phase==='slide'){const v=Math.hypot(s.vx,s.vz),nv=Math.max(0,v-dt*(held.action?1.45:2.55));if(v>0){s.vx*=nv/v;s.vz*=nv/v}s.ball.x+=s.vx*dt;s.ball.z+=s.vz*dt;if(nv<.02||s.ball.z<-23||Math.abs(s.ball.x)>5.5){const r=Math.hypot(s.ball.x,s.ball.z+13);const pts=r<.7?5:r<1.5?3:r<3?1:0;s.score+=pts;s.stones.push({...s.ball});s.message='本壺 '+pts+' 分';transition(s,'result')}}else if(s.age>1.0){if(s.round+1>=4)end(s);else{next(s);s.ball={x:0,y:.16,z:10}}}break;
}}
export function stats(s){const n=MODES[s.mode].limit;switch(s.mode){case 'hunting':return s.score+' 分 · '+Math.max(0,Math.ceil(40-s.t))+' 秒';case 'football':return s.score+' 球 · '+Math.min(n,s.round+1)+' / '+n;case 'baseball':return s.score+' 分 · '+Math.min(n,s.round+1)+' / '+n;case 'fishing':return s.score+' / 3 尾 · 張力 '+Math.round(s.tension*100)+'% · 收線 '+Math.round(s.progress*100)+'%';case 'skating':return s.score+' / 12 門 · '+s.t.toFixed(1)+' 秒';case 'tennis':case 'judo':return 'YOU '+s.score+' : '+s.enemy+' AI';case 'curling':return s.score+' 分 · '+Math.min(n,s.round+1)+' / '+n}}
