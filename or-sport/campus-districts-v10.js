import * as T from 'three';
export const DISTRICT_INFO={
 volley:{title:'COASTAL ARENA',tag:'09 VENUES',meta:'3D 對戰 · 海灣競技場',h:9},
 golf:{title:'TERRAIN RESERVE',tag:'05 COURSES',meta:'五座世界球場 · 地形導覽',h:9},
 bowling:{title:'LANE DISTRICT',tag:'10 FRAMES',meta:'十局計分 · 旋球挑戰',h:12},
 badminton:{title:'SKY PAVILION',tag:'AI SINGLES',meta:'單打 · 空中庭園',h:15},
 pickleball:{title:'GARDEN CLUB',tag:'AI SINGLES',meta:'單打 · 社區球場',h:7},
 tabletennis:{title:'SPIN LAB',tag:'AI SINGLES',meta:'反彈與旋球 · 訓練工坊',h:10},
 basketball:{title:'SIGNATURE DOME',tag:'10 SHOTS',meta:'十球挑戰 · 主場巨蛋',h:18},
 fencing:{title:'ÉPÉE CLUB',tag:'FIRST TO 5',meta:'五分制 AI 對戰',h:11},
 rowing:{title:'REGATTA BASIN',tag:'4 BOATS',meta:'四艇競速',h:8},
 sky:{title:'SKY PORTAL',tag:'12 GATES',meta:'虛構闖關 · 安全警示',h:27},
 hunting:{title:"WILD RESERVE",tag:"40 SEC",meta:"森林移動目標・40 秒挑戰",h:8},
 football:{title:"PENALTY ARENA",tag:"5 SHOTS",meta:"五次點球・AI 守門員",h:11},
 baseball:{title:"DIAMOND PARK",tag:"9 INNINGS",meta:"九局攻守・完整棒球對戰",h:12},
 fishing:{title:"LAKE CLUB",tag:"3 FISH",meta:"咬餌・張力・收線",h:7},
 skating:{title:"FIGURE SKATING",tag:"FREE PROGRAM",meta:"90秒自由滑・技術與演出評分",h:10},
 inline:{title:"INLINE ARENA",tag:"RACE & STYLE",meta:"500公尺・四人競速技巧",h:10},
 tennis:{title:"TENNIS COURT",tag:"FIRST TO 5",meta:"五分制・AI 回擊",h:13},
 judo:{title:"TATAMI DOJO",tag:"FIRST TO 3",meta:"三分制・AI 防守對戰",h:9},
 skiing:{title:'ALPINE RESORT',tag:'14 GATES',meta:'800 公尺高山下坡 · 計時賽',h:20},
 curling:{title:"CURLING HOUSE",tag:"4 STONES",meta:"四壺挑戰・蓄力與掃冰",h:10}
};
export function buildDistrict(v,K){
 const {M,V,geometry,box,ball,cyl,rod,tube,ellipse,ring,slab,tree,planter,railing,deck,courtLines,net,person,sportsInterior,sign,mat,roof}=K;
 const {x,z,y,w,d,id,color}=v,accent=mat('district-'+id,color,.56),F=y+.75;
 const p=(a,b,c)=>V(x+a,y+b,z+c);
 const B=(a,b,c,W,H,D,m= M.white,angle=0)=>box(x+a,y+b,z+c,W,H,D,m,angle);
 const E=(a,b,c,R,S,m,H=.5)=>ellipse(x+a,z+c,y+b,R,S,m,H);
 const R=(a,b,c,RX,RZ,r,m)=>ring(x+a,z+c,y+b,RX,RZ,r,m);
 const path=(pts,r,m,closed=false)=>tube(pts.map(q=>p(...q)),r,m,closed);
 const P=(a,b,c,s=1,pink=false)=>tree(x+a,y+b,z+c,s,pink);
 const pole=(a,b,c,h,m=M.steel)=>rod(p(a,b,c),p(a,b+h,c),.09,m);
 const arc=(rx,rz,H,a=0,b=Math.PI*2,N=48)=>Array.from({length:N+1},(_,i)=>{const t=a+(b-a)*i/N;return [Math.cos(t)*rx,H,Math.sin(t)*rz]});
 const plaque=(height,front=d/2+1,W=w*.69)=>sign(DISTRICT_INFO[id].title,v.name,color,x,y+height,z+front,W,2.4);
 const bench=(a,c,b=.8)=>{B(a,b+.38,c,2.6,.15,.62,M.wood);for(const t of [-.95,.95])B(a+t,b+.17,c,.11,.34,.58,M.steel)};
 const support=()=>{if(y<1)return;for(const a of [-w*.33,w*.33])for(const c of [-d*.32,d*.32])rod(V(x+a,0,z+c),p(a,.15,c),.65,M.white)};
 function volley(){
  E(0,.12,0,w*.62,d*.72,M.poolEdge,1.0);E(0,.67,0,w*.59,d*.69,M.water,.035);E(0,.87,0,w*.48,d*.54,M.sand,.34);
  B(0,1.12,0,24,.12,19,M.court);courtLines(x,z,y+1.21,22,16);net(x,y+1.21,z,22,2.55);
  for(let i=0;i<5;i++){const radius=13+i*1.4;for(const side of [-1,1]){B(side*radius,1.2+i*.56,0,1.35,.52,19+i*1.0,i%2?M.white:accent);for(let j=-3;j<=3;j++)B(side*radius,1.53+i*.56,j*2.7,.9,.22,1.8,M.wood)}}
  for(const side of [-1,1]){const a=side*18;pole(a,.8,-12,10.5);pole(a,.8,12,10.5);B(a,11.3,-12,3,.38,.8,M.light);B(a,11.3,12,3,.38,.8,M.light)}
  path(arc(21,16,7,Math.PI,2*Math.PI,40),.46,accent);path(arc(19,14,7.5,Math.PI,2*Math.PI,40),.23,M.white);for(let i=0;i<9;i++){const t=Math.PI+i*Math.PI/8;rod(p(Math.cos(t)*20,.8,Math.sin(t)*15),p(Math.cos(t)*20,7,Math.sin(t)*15),.16,M.white)}
  for(let i=0;i<5;i++)person(x-8+i*4,y+1.18,z+(i%2?4:-4),i%2?M.blue:M.red,i);
  deck(p(0,.9,17),p(0,.9,22),6);plaque(4,16,24);return 12;
 }
 function golf(){
  // sculpted terrain, nested contour terraces and miniature playable landscapes
  support();E(0,-.15,0,23,18,M.soil,1.5);E(0,.65,0,22.5,17.5,M.grass,.30);
  const G=new T.PlaneGeometry(43,33,60,46);G.rotateX(-Math.PI/2);const a=G.attributes.position,col=[],c=new T.Color();
  const ht=(u,t)=>1.05+1.4*Math.exp(-((u+11)**2+(t+5)**2)/75)+2.1*Math.exp(-((u-11)**2+(t-6)**2)/90)+.18*Math.sin(u*.55+t*.41);
  for(let i=0;i<a.count;i++){const u=a.getX(i),t=a.getZ(i);a.setY(i,ht(u,t));const near=Math.abs(t-3*Math.sin(u*.19));c.setHex(near<3.7?0x8fbb67:0x567b42);c.multiplyScalar(.93+.065*Math.sin(u*.7+t*.42));col.push(c.r,c.g,c.b)}
  G.setAttribute('color',new T.Float32BufferAttribute(col,3));G.computeVertexNormals();const terrain=mat('golfTerrain',0xffffff,.98,0,{vertexColors:true});geometry(G,terrain,x,y,z);G.dispose();
  for(let i=0;i<3;i++){const u=-13+i*13,t=3*Math.sin(u*.19),h=ht(u,t);E(u,h+.19,t,3.8,2.8,M.green,.14);pole(u,h+.24,t,2.4,M.white);B(u+.5,h+2.35,t,1,.5,.06,M.red);E(u+3.4,ht(u+3.4,t+4)+.15,t+4,2.3,1.25,M.sand,.09)}
  for(let i=0;i<5;i++){const a=i*1.17;const pts=Array.from({length:30},(_,k)=>{const t=k/29*Math.PI*2;const u=Math.cos(t)*(3+i*.9)-10,zz=Math.sin(t)*(2+i*.8)-5;return [u,ht(u,zz)+.045,zz]});path(pts.map(q=>[q[0],q[1]+.065,q[2]]),.037,M.line)}
  /* terrain-following pond: use a small flat basin on the highest point of its footprint */ const pondY=Math.max(...Array.from({length:33},(_,i)=>{const t=i*Math.PI/16;return ht(11+3.2*Math.cos(t),-10+2.2*Math.sin(t))}),ht(11,-10))+.12;E(11,pondY-.06,-10,3.4,2.4,M.poolEdge,.24);E(11,pondY+.085,-10,3.1,2.1,M.water,.025);for(let i=0;i<10;i++){const u=-18+i*4,t=-12;P(u,ht(u,t),t,.65)}
  for(let i=0;i<7;i++){const u=-17+i*5,t=12;P(u,ht(u,t),t,.65,i===1)}
  // narrow hilltop clubhouse, not a duplicate of the other halls
  B(-12,5.3,-11,11,3,4.5,M.wall);B(-12,6.95,-11,12,.45,5.6,M.white);B(-12,5.3,-8.66,9.6,2.25,.055,M.glass);plaque(4,16,24);return 9;
 }
 function bowling(){
  slab(x,y,z,40,33,.65,M.dark,2.2);sportsInterior(v);
  for(const s of [-1,1]){B(s*18,4,0,1.0,7,30,M.wall);for(let i=0;i<9;i++)B(s*18.76,4,-13+i*3.25,.40,6.8,.14,accent)}
  B(0,4,-15,36,7,.55,M.dark);for(let i=0;i<6;i++){const xx=-15+i*6;B(xx,7.8,0,4.5,.52,30,roof(i%2?accent:M.white));B(xx,7.3,0,.10,.1,29,roof(M.light))}
  B(0,6.1,15.5,37,2,.32,accent);plaque(6.2,15.8,29);for(const a of [-15,15]){B(a,3.5,15.85,4.85,5,.13,M.glass);for(let i=0;i<5;i++)B(a-2+i,3.5,15.96,.08,5,.12,M.steel)}
  // urban arcade and linear terrace
  for(let i=0;i<5;i++){const xx=-14+i*7;B(xx,.9,19,6,.23,4,M.paving);bench(xx,20,.9);B(xx,2.8,18.5,5,.15,3.4,accent);for(const t of [-2.2,2.2])pole(xx+t,1,18.5,1.8)}
  return 11;
 }
 function badminton(){
  support();slab(x,y,z,43,35,.65,M.white,5);sportsInterior(v);
  for(let j=0;j<9;j++){const zz=-14+j*3.5;const pts=Array.from({length:25},(_,k)=>{const t=k/24*Math.PI;return [Math.cos(t)*20,2+Math.sin(t)*13,zz]});path(pts,.27,M.white);if(j%2===0)path(pts.map(q=>[q[0]*.95,q[1]-.35,q[2]]),.07,accent)}
  // alternating curved glass ribbons, open skylight strips
  for(let i=0;i<12;i++){const points=[],uv=[],idx=[];for(let k=0;k<=8;k++){const t=(i+.12+.76*k/8)*Math.PI/12;for(const zz of [-13.6,13.6]){points.push(Math.cos(t)*20.38,2+Math.sin(t)*13.38,zz);uv.push(k/8,zz<0?0:1)}if(k){const n=k*2;idx.push(n-2,n,n-1,n-1,n,n+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();geometry(g,roof(M.roofGlass),x,y,z);g.dispose()}
  for(const side of [-1,1]){B(side*20.2,1.45,0,.16,2.3,28.7,M.glass);for(let i=0;i<6;i++)P(side*19,.85,-12+i*5,.62)}
  slab(x,y+3.0,z+17,25,5,.45,M.white,2);for(let i=0;i<5;i++)P(-10+i*5,3.55,17,.60,i===2);plaque(5,15.8,27);return 16;
 }
 function pickleball(){
  support();slab(x,y,z,34,32,.63,M.grass,4);sportsInterior(v);
  // low club house and separate outdoor courts with pergola
  B(0,2.5,-13,27,3.8,5.3,M.wood);B(0,4.6,-13,29,.5,6.6,M.white);B(0,2.9,-10.27,22,2.6,.055,M.glass);
  for(const a of [-13,13])for(let i=0;i<9;i++){const t=-9+i*2.3;pole(a,.75,t,2.4);if(i<8)B(a,2.1,t+1.15,.035,.9,2.15,M.clear)}
  for(let i=0;i<6;i++){const xx=-12+i*4.8;B(xx,3.1,14,3.8,.18,4.2,accent);pole(xx-1.6,.75,15.8,2.35);bench(xx,15.6,.75);if(i%2===0)P(xx,.75,10.5,.72,true)}
  plaque(5.8,-9.5,23);return 8;
 }
 function tabletennis(){
  support();slab(x,y,z,33,32,.60,M.dark,2);sportsInterior(v);
  for(const side of [-1,1]){B(side*15,4,0,.65,7,27,M.wall);for(let i=0;i<5;i++){const t=-11+i*5.4;B(side*15.42,4,t,.10,5.55,4.4,M.glass);B(side*15.6,6.9,t,.25,.14,4.5,accent)}}
  B(0,4,-14,29,7,.6,M.dark);for(let i=0;i<4;i++){const a=-9+i*6;B(a,7.9,0,5.4,.8,28,roof(i%2?M.white:accent));B(a,7.4,0,4.4,.12,22,roof(M.light))}
  for(const a of [-9,9]){B(a,3,14,7,4.5,.2,M.glass);B(a,5.5,14.2,8,.25,.25,accent)}
  for(const a of [-9,9]){cyl(x+a,y+1.0,z+17,1,.5,M.dark);rod(p(a,1.25,17),p(a,3.2,16),.22,M.steel);rod(p(a,3.2,16),p(a+1.3,4.4,16),.18,accent);ball(x+a+1.3,y+4.4,z+16,.31,.31,.31,M.dark)}
  plaque(7.8,14.3,24);return 10;
 }
 function basketball(){
  support();E(0,.1,0,27,22,M.white,1.1);E(0,.8,0,25,20,accent,.45);E(0,1.2,0,21,17,M.dark,.65);B(0,1.7,0,30,.28,17,M.wood);courtLines(x,z,y+1.89,28,15);R(0,1.87,0,2,2,.025,M.line);
  for(const t of [-1,1]){pole(t*14,1.85,0,3.7);B(t*13.5,5.2,0,.16,1.2,2.1,M.glass);R(t*12.6,4.9,0,.45,.45,.085,M.red)}
  for(let k=0;k<5;k++){const rx=16.8+k*1.7,rz=10.5+k*1.5,H=2+k*.68;R(0,H,0,rx,rz,.028,k%2?accent:M.white);for(let i=0;i<48;i++){const t=i*Math.PI/24,xx=Math.cos(t)*rx,zz=Math.sin(t)*rz;B(xx,H,zz,2.1,.54,1.5,k%2?accent:M.white,-t+Math.PI/2)}}
  // dome as open crown: ribs and translucent partial roof keep the court visible
  for(let i=0;i<18;i++){const t=i*Math.PI/9;const pts=Array.from({length:13},(_,j)=>{const f=j/12;const r=1-.48*f;return [Math.cos(t)*25*r,3+Math.sin(f*Math.PI/2)*12,Math.sin(t)*20*r]});path(pts,.34,M.white)}
  path(arc(13,10.5,15),.70,accent,true);path(arc(14.3,11.5,14.4),.16,M.light,true);
  for(let i=0;i<6;i++)person(x-10+i*4,y+1.9,z+(i%2?3:-3),i%2?M.red:M.blue,i);
  B(0,10,-12.35,10,3,.25,M.dark);B(0,10,-12.18,9.8,2.8,.055,M.screen);plaque(8.2,20.8,29);return 18;
 }
 function fencing(){slab(x,y,z,w+4,d+4,.65,M.paving,3);B(0,.79,0,28,.15,6,M.dark);B(0,.89,0,24,.09,3.4,M.steel);for(let i=-11;i<=11;i++)B(i,.955,0,.045,.015,3.35,M.line);for(const side of [-1,1]){for(let r=0;r<4;r++){B(0,1+r*.53,side*(4.4+r*.75),29,.45,.72,r%2?accent:M.white)}for(let i=0;i<6;i++){const a=-15+i*6;pole(a,.6,side*10,8.7);B(a,9.4,side*10,.24,.2,1,M.light)}}for(let i=0;i<7;i++){const a=-15+i*5;path(Array.from({length:17},(_,k)=>{const t=k/16*Math.PI;return[a,3+Math.sin(t)*8,Math.cos(t)*11]}),.25,M.white)}/* athletes animated by venue life */plaque(5,12.6,26);return 12}
function rowing(){slab(x,y,z,w+5,d+5,.55,M.white,4);B(0,.86,0,42.8,.025,29.5,M.water);for(const side of [-1,1]){B(side*23,.91,0,3,.35,32,M.wood);for(let i=0;i<8;i++){const zz=-13+i*3.7;pole(side*24,.8,zz,2.4);B(side*24,3.2,zz,.35,.15,.28,M.light)}B(side*23,1.02,0,.12,.2,31,M.steel)}for(let lane=0;lane<5;lane++)for(let i=0;i<12;i++)ball(x-16+lane*8,y+.96,z-13+i*2.4,.13,.10,.13,lane%2?M.line:accent);for(const side of [-1,1]){pole(side*18,.75,-14,5);B(side*18,5.8,-14,1,.3,1,accent)}B(0,5.4,-14,36,.65,.24,accent);plaque(5.4,16,30);return 7}
function sky(){E(0,.2,0,15,15,M.white,.65);E(0,.64,0,13.9,13.9,M.dark,.24);for(let k=0;k<5;k++){const h=4+k*4.4,r=11-k*.95;path(arc(r,r,h),.36,k%2?accent:M.white,true);for(let i=0;i<8;i++){const t=i*Math.PI/4;rod(p(Math.cos(t)*r,h,Math.sin(t)*r),p(Math.cos(t)*(r-.95),h+4.4,Math.sin(t)*(r-.95)),.13,M.steel)}}for(let i=0;i<12;i++){const a=i*Math.PI/6;rod(p(Math.cos(a)*13,.8,Math.sin(a)*13),p(Math.cos(a)*8.2,25.8,Math.sin(a)*8.2),.17,M.white)}E(0,25.5,0,8.0,8.0,M.white,.55);E(0,25.93,0,6.7,6.7,M.glass,.24);E(0,26.22,0,7.15,7.15,M.white,.22);for(let i=0;i<6;i++){const yy=3+i*3.8;const g=new T.TorusGeometry(2.2,.14,10,48);geometry(g,i%2?accent:M.light,x+Math.sin(i)*2,y+yy,z+.3,1,1,1);g.dispose()}plaque(3.8,13,22);return 28}

 
 function hunting(){E(0,.12,0,22,18,M.soil,.55);E(0,.50,0,21.5,17.5,M.grass,.18);for(let i=0;i<22;i++){const t=i*2.399,r=9+(i%5)*2.4;P(Math.cos(t)*r,.62,Math.sin(t)*r*.78,.8+(i%4)*.15)}for(let i=0;i<6;i++){const a=-13+i*5.2;B(a,.72,4,.8,.2,.8,M.wood);B(a,1.5,4,.12,1.5,.12,M.steel);ball(x+a,y+2,z+4,.48,.48,.1,accent)}B(0,2.1,-13,12,3.2,5.5,M.wood);B(0,4,-13,13,.45,6.4,M.white);plaque(4.5,17.6,28);return 8}
 function football(){E(0,.18,0,24,21,M.white,.7);B(0,.65,0,33,.16,27,M.grass);for(let i=0;i<6;i++)B(-13.75+i*5.5,.745,0,5.45,.025,27,i%2?M.grass:M.green);courtLines(x,z,y+.79,31,25);R(0,.80,0,2.5,2.5,.024,M.line);for(const side of [-1,1]){for(let j=0;j<4;j++)B(side*(17+j*1.6),1+j*.65,0,1.55,.55,28, j%2?accent:M.white);for(const a of [-6,6])rod(p(a,.8,side*13),p(a,3.4,side*13),.09,M.white);rod(p(-6,3.4,side*13),p(6,3.4,side*13),.09,M.white);for(const t of [-14,14]){pole(side*21,.6,t,9.5);B(side*21,10.1,t,2,.3,.5,M.light)}}plaque(4.8,19.3,29);return 11}
 function baseball(){E(0,.2,0,24,21,M.white,.75);E(0,.68,0,22,19,M.grass,.15);B(0,.79,1,15,.06,15,M.sand,Math.PI/4);for(const [a,b] of [[0,10],[-9,1],[0,-8],[9,1]])B(a,.85,b,.65,.12,.65,M.white);E(0,.86,0,1.4,1.4,M.sand,.08);for(let r=0;r<4;r++)path(arc(17+r*1.5,14+r,1.3+r*.65,Math.PI,2*Math.PI,36),.50,r%2?accent:M.white);for(const side of [-1,1]){pole(side*20,.6,-8,10.5);B(side*20,11,-8,2,.25,.6,M.light)}plaque(4.5,19.4,30);return 12}
 function fishing(){E(0,.12,0,22,18,M.sand,.65);E(0,.53,0,20,15.6,M.water,.035);for(let i=0;i<12;i++){const t=i*Math.PI/6;P(Math.cos(t)*20,.5,Math.sin(t)*15,.82,i%5===0)}for(let i=0;i<4;i++){const a=-12+i*8;B(a,.9,12,4,.25,10,M.wood);for(const side of [-1,1])rod(p(a+side*1.5,.2,9),p(a+side*1.5,.77,9),.14,M.steel);person(x+a,y+1.06,z+9,M.blue,i);rod(p(a,2.25,9),p(a+.5,4,6),.035,M.dark);/* floats animated by venue life */}plaque(4.5,18.5,28);return 7}
 function skating(){slab(x,y,z,44,38,.6,M.white,6);slab(x,y+.65,z,35,30,.15,M.ice,5);R(0,.85,0,4,4,.045,accent);for(const side of [-1,1]){B(side*18,2,0,1.2,2.3,31,M.white);for(let k=0;k<4;k++)B(side*(18+k*.75),2.4+k*.5,0,.7,.45,31,k%2?accent:M.wall)}for(const c of [-14,14])B(0,1.42,c,35,.65,.35,M.white);plaque(5.5,18.6,28);return 10}
 function inline(){slab(x,y,z,42,34,.6,M.dark,6);E(0,.84,0,18,14,accent,.14);E(0,.94,0,13.4,9.4,M.dark,.09);for(let k=0;k<3;k++)path(arc(14.7+k*1.25,10.7+k*1.25,1.02),.05,M.white,true);for(const side of [-1,1]){B(side*19,1.45,0,.45,1.15,28,M.white);for(let k=0;k<3;k++)B(side*(19+k*.7),2+k*.50,0,.65,.4,26,k%2?accent:M.wall)}plaque(5.5,17.8,28);return 10}
 function tennis(){slab(x,y,z,46,38,.65,M.paving,4);for(const side of [-1,1]){const a=side*10;B(a,.86,0,18,.15,29,accent);B(a,.965,0,13,.04,25,M.court);courtLines(x+a,z,y+1.02,12,24);net(x+a,y+1.02,z,12,1.05);for(let i=0;i<4;i++)B(side*(20+i*.7),1+i*.45,0,.64,.4,28,i%2?accent:M.white)}for(let i=0;i<6;i++){const a=-18+i*7.2;const pts=Array.from({length:17},(_,k)=>{const t=k/16*Math.PI;return[a,2+Math.sin(t)*10,Math.cos(t)*17]});path(pts,.19,M.white)}plaque(4.7,19,28);return 13}
 function judo(){slab(x,y,z,44,37,.65,M.wood,3);B(0,.77,0,22,.18,22,accent);B(0,.89,0,18,.07,18,M.sand);for(let i=-8;i<=8;i+=2){B(i,.95,0,.025,.02,18,M.wood);B(0,.952,i,18,.02,.025,M.wood)}for(const side of [-1,1]){B(side*18,3.7,0,.35,6.5,32,M.wood);for(let i=0;i<7;i++)B(side*17.76,3.8,-13+i*4.4,.1,5.2,3.8,M.clear)}B(0,7,-10,36,.8,13,roof(M.dark));B(0,7.5,-10,38,.35,14,roof(M.white));/* athletes animated by venue life */plaque(5.5,18.1,27);return 9}
 function curling(){slab(x,y,z,44,37,.65,M.white,3);B(0,.85,0,34,.045,29,M.ice);for(let i=0;i<3;i++){const a=-10+i*10;courtLines(x+a,z,y+.90,8,27);for(const [i,r,ma] of [[0,2.7,accent],[1,1.8,M.white],[2,.85,M.red]])E(a,.92+i*.035,-8,r,r,ma,.025);for(let j=0;j<3;j++){E(a-2+j*2,.95,5-j*2,.35,.35,M.dark,.25);B(a-2+j*2,1.10,5-j*2,.35,.1,.12,M.red)}}for(const side of [-1,1]){B(side*19,3,0,1,5,30,M.wall);for(let i=0;i<5;i++)B(side*19,5.7,-12+i*6,3,.35,4.5,accent)}plaque(5.3,18.5,29);return 10}

 function skiing(){
 const snow=mat('ski-snow',0xf3faff,.95,0,{side:T.DoubleSide,noEdge:true}),pine=mat('ski-pine',0x355a59),rock=mat('ski-rock',0x82939e);snow.userData.noEdge=true;
 slab(x,y,z,w,d,.65,M.white,3);const H=(a,c)=>.8+(c+d/2)*.38+Math.max(0,Math.abs(a)-9)*.24;
 const g=new T.PlaneGeometry(w-2,d-2,20,20);g.rotateX(-Math.PI/2);const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,H(q.getX(i),q.getZ(i)));g.computeVertexNormals();geometry(g,snow,x,y,z);g.dispose();
 for(const side of [-1,1]){for(let j=0;j<7;j++){const a=side*(w*.40),c=-d*.40+j*d*.12,h=H(a,c);for(let k=0;k<3;k++){const cone=new T.ConeGeometry(1.3-k*.28,2.2,8);geometry(cone,pine,x+a,y+h+1.1+k*.65,z+c);geometry(cone,snow,x+a,y+h+1.35+k*.65,z+c,.74,.78,.74);cone.dispose()}}for(let j=0;j<5;j++){const c=-d*.39+j*d*.17,a=side*7+Math.sin(j*1.8)*2,h=H(a,c);pole(a,h,c,1.5,j%2?accent:M.red);B(a-side*.35,h+1.2,c,.7,.45,.06,j%2?accent:M.red)}}
 for(const a of [-6,6]){const c=d*.39;pole(a,H(a,c),c,2.3,accent)}B(0,H(0,d*.39)+2.15,d*.39,12,.5,.4,accent);plaque(3,-d*.50-1,27);return 20;
 }
 const builders={volley,golf,bowling,badminton,pickleball,tabletennis,basketball,fencing,rowing,sky,hunting,football,baseball,fishing,skating,inline,tennis,judo,curling,skiing};const H=builders[id]();
 // Bespoke streetscape details per venue. Static, shared geometry.
 if(id==='volley'){for(const side of [-1,1])for(let i=0;i<8;i++){const t=i/7*Math.PI,a=side*(19+Math.sin(t)*2),zz=-11+i*3;B(a,.91,zz,1.15,.13,.75,M.wood);pole(a,.95,zz,.8,M.steel)}for(let i=0;i<7;i++){const a=-9+i*3;B(a,1.28,14,.13,.85,.13,M.steel);B(a,2.0,14,.75,.55,.07,i%2?M.white:accent)}}
 if(id==='golf'){for(let i=0;i<8;i++){const a=-16+i*4,zz=15;B(a,.99,zz,.1,.85,.1,M.steel);B(a,1.43,zz,.55,.28,.06,accent)}for(const a of [-16,16]){B(a,1.05,0,.9,.12,4.5,M.wood);B(a,1.2,0,.09,.24,4.5,M.white)}}
 if(id==='bowling'){for(let i=0;i<7;i++){const a=-12+i*4;B(a,5.35,15.95,.20,.58,.12,M.light);B(a,6.85,15.97,2.8,.07,.08,M.light)}for(const a of [-17,17]){B(a,2.2,18,1.4,2.9,.5,M.dark);B(a,2.4,18.28,1.05,2.3,.07,M.screen);B(a,3.85,18,1.6,.16,.55,accent)}}
 if(id==='badminton'){for(let i=0;i<9;i++){const a=-16+i*4;B(a,3.65,19,.09,1.0,.09,M.steel);B(a,4.14,19,3.8,.07,.08,M.steel)}for(const a of [-13,13]){B(a,3.7,16,2.2,.18,.7,M.wood);B(a,4.22,15.68,2.2,.8,.12,M.white)}}
 if(id==='pickleball'){for(let i=0;i<6;i++){const a=-10+i*4;B(a,1.1,12,.48,.68,.48,i%2?accent:M.white);B(a,1.48,12,.7,.08,.7,M.wood)}for(const a of [-11,11]){B(a,1.7,-9,.6,1.8,.24,M.dark);B(a,1.95,-8.85,.48,1.15,.05,M.screen)}}
 if(id==='tabletennis'){for(let i=0;i<5;i++){const a=-12+i*6;B(a,1.15,16,1.7,.55,.8,M.dark);B(a,1.46,16,1.4,.10,.6,M.glass);B(a,1.75,16,.12,.45,.12,M.light)}for(const a of [-14,14])for(let i=0;i<4;i++)B(a,3.0,-10+i*6,.08,3.1,.13,M.light)}
 if(id==='basketball'){for(let i=0;i<16;i++){const t=i*Math.PI/8,a=Math.cos(t)*24,zz=Math.sin(t)*19;B(a,1.9,zz,.14,2.1,.14,M.steel);B(a,3.05,zz,.52,.42,.12,i%2?accent:M.white,-t+Math.PI/2)}for(let i=0;i<8;i++){const a=-10+i*3;B(a,1.15,21,.16,.9,.16,M.steel);B(a,1.6,21,.3,.12,.3,M.light)}}
 return H;
}
