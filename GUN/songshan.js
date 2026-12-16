// @ts-check
// Local metres, +Z north. The compressed street layout and all shop identities are fictional.

// Local-space vehicle meshes. Drive instrument needles from simulation values.
function makeRiderModels({box,quad,color,ellipsoid,loft,sculpt,tube,drawPlayerHand,premiumWheel,worldPart}){
  const black=color('111617'),leather=color('24292b'),steel=color('8f9897'),alloy=color('4b5459');
  const amber=color('fc7136'),bone=color('e9e4cf'),chrome=color('c1c4b8'),glass=color('334955');
  const local={x:0,z:0,a:0};
  const norm=a=>{const length=Math.hypot(...a)||1;return a.map(v=>v/length);};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  function pipe(a,b,r,c,m=9,sides=9){
    const axis=norm(b.map((v,i)=>v-a[i]));
    const u=norm(cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0])),v=cross(axis,u);
    const radial=theta=>u.map((q,i)=>q*Math.cos(theta)+v[i]*Math.sin(theta));
    const point=(p,n)=>p.map((q,i)=>q+r*n[i]);
    for(let j=0;j<sides;j++){
      const t=2*Math.PI/sides,p=radial(t*j),q=radial(t*(j+1));
      quad(point(a,p),point(a,q),point(b,q),point(b,p),radial(t*(j+.5)),c,m);
    }
  }
  function gauge(x,y,z,r,value){
    const circle=(depth,scale,c,m=0)=>{
      const at=a=>[x+r*scale*Math.sin(a),y+r*scale*Math.cos(a),z-depth];
      for(let j=0;j<36;j++)quad(at(j*.174533),at((j+1)*.174533),[x,y,z-depth],[x,y,z-depth],[0,0,-1],c,m);
    };
    tube(x,y,z+.03,r,r,.06,black,'z',36);
    circle(.002,1,steel,9);circle(.004,.956,black);circle(.006,.867,alloy);circle(.008,.84,black);
    const mark=(a,l,w,depth)=>[x+r*(Math.sin(a)*l+Math.cos(a)*w),y+r*(Math.cos(a)*l-Math.sin(a)*w),z-depth];
    for(let i=0;i<=36;i++){
      const a=(i/36-.5)*4.69,inner=i%3?.718:.60;
      quad(mark(a,inner,-.014,.01),mark(a,.8,-.014,.01),mark(a,.8,.014,.01),mark(a,inner,.014,.01),[0,0,-1],i<29?bone:amber,5);
    }
    const a=(value-.5)*4.69;
    quad(mark(a,-.2,-.045,.012),mark(a,.75,-.013,.012),mark(a,.75,.013,.012),mark(a,-.2,.045,.012),[0,0,-1],amber,5);
    circle(.014,.118,chrome,9);
  }
  function ride(v,turn){
    const bike=v.type==='moto',speed=Math.min(1,Math.abs(v.speed)*3.6/120);
    if(bike){
      loft(local,[[.18,.13,-.6,-.28],[.36,.222,-.62,-.249],[.53,.25,-.57,-.303],[.72,.145,-.59,-.414]],v.col,7,24);
      tube(0,-.29,.49,.078,.074,.014,alloy,'y',28);
      tube(0,-.279,.49,.061,.059,.012,chrome,'y',28);
      gauge(-.083,-.298,.878,.119,speed);
      gauge(.111,-.312,.881,.085,v.fuel*.01);
      pipe([-.186,-.375,.698],[.186,-.375,.698],.02,alloy);
      for(const side of [-1,1]){
        const dz=-turn*side*.048,dy=-turn*side*.021;
        const at=(x,y,z)=>[side*x,y+dy,z+dz];
        const rod=(a,b,r,c,m=9)=>pipe(at(...a),at(...b),r,c,m);
        rod([.128,-.392,.71],[.266,-.288,.703],.021,steel);
        rod([.266,-.288,.703],[.53,-.291,.664],.022,steel);
        rod([.321,-.288,.692],[.533,-.291,.664],.032,black,11);
        rod([.278,-.29,.697],[.45,-.15,.826],.011,alloy);
        rod([.45,-.15,.826],[.518,-.135,.826],.011,chrome);
        rod([.313,-.273,.72],[.493,-.267,.737],.009,steel);
        for(let j=0;j<8;j++){
          const cable=t=>[.29-.205*t,-.278-.10*t+.071*Math.sin(t*Math.PI),.74-.116*t];
          rod(cable(j/8),cable((j+1)/8),.006,black,11);
        }
        ellipsoid(local,...at(.554,-.103,.825),.134,.074,.041,black,11,20,10);
        ellipsoid(local,...at(.554,-.103,.8),.121,.061,.019,glass,12,20,8);
        sculpt(local,...at(.297,-.284,.687),.082,.095,.106,leather,11);
        box(...at(.297,-.266,.632),.037,.023,.013,side===1?amber:steel);
        tube(...at(.147,-.388,.66),.046,.045,.074,steel,'y',14);
        tube(...at(.147,-.346,.66),.027,.027,.016,black,'y',6);
        if(!drawPlayerHand(side,...at(.415,-.29,.65),{bank:side*-.18,turn:side*.16,reach:[side*.14,-.19,-.29]}))
          ellipsoid(local,...at(.42,-.287,.66),.091,.069,.085,leather);
      }
    }else{
      // Left-hand drive. The driver sits slightly left of the camera's optical axis.
      const trim=color('b0a898'),pad=color('22232a'),led=color('6dd4ff');
      sculpt(local,.28,-.56,1.13,3.52,.52,.84,pad,11);
      sculpt(local,.27,-.415,.835,3.35,.227,.181,leather,11);
      box(.21,-.447,.735,3.1,.018,.018,trim,9);
      for(const s of [-1,1]){
        const edge=s<0?-.791:1.118;
        pipe([edge,-.402,.798],[edge*.729,.54,.779],.059,pad,11,16);
        pipe([edge+.025,-.412,.793],[edge*.729+.024,.54,.774],.015,steel);
        box(edge,-.364,.604,.172,.23,.48,leather,11);
        box(edge,-.28,.609,.18,.01,.485,trim,9);
        ellipsoid(local,edge*1.07,-.106,.856,.162,.087,.06,pad,11,18,8);
        ellipsoid(local,edge*1.07,-.106,.835,.143,.072,.046,glass,12,18,8);
        gauge(-.108+s*.129,-.284,.882,.111,s===-1?speed:v.fuel*.01);
      }
      box(.09,.51,.731,2.48,.116,.25,leather,11);
      pipe([.268,.423,.78],[.26,.337,.725],.019,pad);
      sculpt(local,.265,.316,.702,.432,.124,.062,black,11);
      sculpt(local,.265,.316,.676,.403,.097,.032,glass,12);
      box(.267,.266,.659,.009,.004,.007,led,5);
      // Passenger display, centre vents and a live speed readout.
      sculpt(local,.55,-.317,.756,.816,.163,.094,alloy,9);
      box(.55,-.317,.704,.796,.139,.015,black);
      for(let j=0;j<5;j++)box(.51,-.42-j*.01,.695,.613,.004,.04,alloy,9);
      for(let j=0;j<3;j++)box(.219+j*.262,-.44,.676,.009,.054,.015,trim,9);
      for(let k=0;k<3;k++){
        const bits=[63,6,91,79,102,109,125,7,127,111][Math.floor(speed*120/10**(2-k))%10];
        for(let j=0;j<7;j++){
          const horiz=j%3===0,x=.224+.044*k+[0,.017,.017,0,-.017,-.017,0][j];
          const y=-.308+[.036,.018,-.018,-.036,-.018,.018,0][j];
          box(x,y,.689,horiz?.031:.005,horiz?.005:.031,.005,bits&(1<<j)?led:alloy,bits&(1<<j)?5:0);
        }
      }
      for(let j=0;j<9;j++)box(.224+j*.012,-.363,.692,.009,.005,.01,speed*9>=j?led:alloy);
      for(let i=0;i<6;i++)for(let j=0;j<2;j++){
        const x=.427+i*.051,y=-.277-j*.059;
        sculpt(local,x,y,.692,.044,.042,.012,j?color('142336'):color('233349'));
        box(x,y,.681,.018,.015,.005,[led,amber,bone][(i+2*j)%3],5);
      }
      for(let j=0;j<8;j++)box(.79+j*.018,-.348,.694,.01,.044+.015*Math.sin(j*1.1+speed*9),.011,led,5);
      const wheel=a=>[-.101+.219*Math.sin(a),-.292+.219*Math.cos(a),.681+.057*Math.cos(a)];
      const angle=turn*1.14;
      for(let j=0;j<48;j++)pipe(wheel(angle+j*Math.PI/24),wheel(angle+(j+1)*Math.PI/24),.026,j===0?amber:leather,11);
      for(const a of [-1.57,1.57,Math.PI]){
        pipe([-.101,-.292,.68],wheel(angle+a),.031,alloy);
        pipe([-.101,-.296,.658],wheel(angle+a),.015,steel);
      }
      ellipsoid(local,-.101,-.292,.644,.112,.092,.047,black,11,22,10);
      ellipsoid(local,-.101,-.289,.601,.036,.032,.007,steel,9,16,6);
      for(const s of [-1,1]){
        const [x,y,z]=wheel(angle*.65+s*1.41);
        if(!drawPlayerHand(s,x,y,z-.024,{bank:s*-.32-angle*.45,turn:-s*.26,size:1.03,reach:[s*.14,-.18,-.265]}))
          ellipsoid(local,x,y,z,.068,.082,.08,leather);
      }
    }
  }
  function parked(o,near){
    const c=Math.cos(o.a),s=Math.sin(o.a);
    const at=(x,y,z)=>[o.x+x*c+z*s,y,o.z-x*s+z*c];
    premiumWheel(o,0,.345,-.725,.33,.18,near);
    premiumWheel(o,0,.345,.725,.33,.144,near);
    loft(o,[[-.92,.122,.69,.787],[-.672,.221,.635,.795],[-.26,.17,.57,.76],[.15,.281,.545,.962],[.41,.237,.62,1.036],[.56,.15,.68,.99]],o.col,7,16);
    ellipsoid(o,0,.8,-.49,.215,.075,.395,leather,11);
    ellipsoid(o,0,.455,.041,.206,.235,.279,alloy,9);
    ellipsoid(o,0,.965,.625,.16,.15,.102,black,11);
    ellipsoid(o,0,.965,.699,.13,.126,.06,bone,5);
    ellipsoid(o,0,.74,-.907,.129,.047,.041,amber,5);
    pipe(at(-.406,1.078,.415),at(.406,1.078,.415),.024,alloy);
    for(const k of [-1,1]){
      pipe(at(k*.106,.34,.725),at(k*.106,1.096,.429),.031,chrome);
      pipe(at(k*.114,.345,-.725),at(k*.114,.54,.051),.046,black);
      if(!near)continue;
      pipe(at(k*.239,1.08,.422),at(k*.362,1.253,.493),.011,steel);
      ellipsoid(o,k*.393,1.277,.493,.089,.055,.037,glass,12);
      pipe(at(k*.23,.32,-.15),at(k*.23,.50,-.793),.069,steel);
      for(let i=0;i<6;i++)worldPart(o,k*.18,.519+i*.028,.05,.078,.016,.208,steel,9);
      pipe(at(k*.29,1.078,.415),at(k*.43,1.078,.415),.035,leather,11);
    }
  }
  return {ride,parked};
}
const shopNames = [
  ['永安藥局','PHARMACY','#196960','#f2edd7'],
  ['林記麵館','NOODLES','#982f1c','#ffe2ad'],
  ['松山旅社','HOTEL','#314655','#ffe3ad'],
  ['復興機車','MOTOR SERVICE','#d98430','#251b15'],
  ['日新電器','ELECTRIC','#274865','#dde9e8'],
  ['阿蓮早餐','BREAKFAST','#d9bb81','#562b21'],
  ['東門茶行','TEA HOUSE','#1b493e','#f7edc5'],
  ['金華銀樓','JEWELRY','#831e14','#ffcf6d'],
  ['大同五金','HARDWARE','#c1bcaa','#21323c'],
  ['民生診所','CLINIC','#b6c9be','#135049'],
  ['三和洗衣','LAUNDRY','#325d70','#f8f3d9'],
  ['合興水電','PLUMBING','#b74126','#fff3d7']
];
const wayfinding = [
  ['↑  松山機場','Songshan Airport    ✈','#145545','#fff7dd'],
  ['民生東路   →','Minsheng E. Rd.','#175c49','#fff7dd'],
  ['臺北松山機場','TAIPEI SONGSHAN AIRPORT','#162527','#fff6ce'],
  ['撤離登機口  01','EVACUATION   /   GATE 01','#f09b32','#182027'],
  ['禁止進入','封鎖區    NO ENTRY','#8e321c','#fff3cd'],
  ['緊急補給站','RELIEF STATION','#a14021','#fff3cc'],
  ['捷運入口','MRT  •  AIRPORT','#115968','#cffffb'],
  ['直升機','RESCUE  HELIPAD','#164d56','#cffffb'],
  ['飛行船','AIRSHIP','#164d56','#cffffb']
];
function songshanAtlas(){
  const atlas=document.createElement('canvas');
  atlas.width=atlas.height=2048;
  const ctx=atlas.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  function panel(x,y,w,h,entry,vertical){
    const [title,sub,bg,ink]=entry;
    ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(x+9,y+9,w-18,h-18);
    ctx.fillStyle=ink;
    if(vertical){
      ctx.font='900 101px "Noto Sans CJK TC",sans-serif';
      Array.from(title).forEach((c,j)=>ctx.fillText(c,x+w/2,y+84+j*115,w-18));
    }else{
      ctx.font='bold 74px "Noto Sans CJK TC",sans-serif';
      ctx.fillText(title,x+256,y+73,447);
      ctx.font='bold 28px sans-serif';
      ctx.fillText(sub,x+256,y+139,451);
    }
    const shade=ctx.createLinearGradient(x,y,x+w*.13,y+h);
    shade.addColorStop(0,'#1810045c');shade.addColorStop(.43,'#fff1c909');shade.addColorStop(1,'#36261652');
    ctx.fillStyle=shade;ctx.fillRect(x,y,w,h);
  }
  shopNames.forEach((e,i)=>panel(i*160,0,160,512,e,true));
  [...shopNames,...wayfinding].forEach((e,i)=>panel(i%4*512,512+192*Math.floor(i/4),512,192,e,false));
  return atlas;
};
function songshan({box,quad,tube,color,solid,metal,dark,concrete,white}){
  const brass=color('a58256'), iron=color('2b3536'), soot=color('191e20');
  const ivory=color('ded4bc'), ruby=color('af3620'), amber=color('ff8c37');
  const homes=[];
  const half=Math.PI/2;
  // The atlas has a gutter to prevent adjacent colours bleeding when mipmapped.
  function board(x,y,z,w,h,id,angle=0,vertical=false){
    const sn=Math.sin(angle),cs=Math.cos(angle);
    const pt=(u,v)=>[x+cs*u*w,y+v*h,z-sn*u*w];
    const a=vertical?id*160:id%4*512,b=vertical?0:512+192*Math.floor(id/4);
    const s=vertical?160:512,t=vertical?512:192;
    quad(pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5),[sn,0,cs],white,24,
      [(a+s-4)/2048,1-(b+t-4)/2048,(a+4)/2048,1-(b+4)/2048]);
  }
  function frontage(x,z,w,d,height,idx){
    const road=Math.round(x/80)*80, side=Math.sign(x-road);
    const wall=x-side*(w*.5+.19),outer=road+side*8.52;
    const depth=Math.abs(wall-outer),mid=(wall+outer)/2;
    const id=Math.abs(Math.round(x*7+z*11)/8+idx);
    const variant=Math.floor(id)%shopNames.length;
    const base=[color('b2a99a'),color('ae7964'),color('9aabac'),color('cbc3a6')][variant%4];
    const n=4,bay=(d-.34)/n;
    const shop=k=>(variant+5*k)%shopNames.length;
    const pos=k=>z+(k-1.5)*bay;
    const h=Math.min(height,4.15+3.12*(variant%3+2));
    // A recessed, continuous pedestrian passage underneath the flats.
    box(mid,3.48,z,depth+.42,.29,d,base,30);
    box(mid,(h+3.6)/2,z,depth,h-3.6,d-.24,base,26);
    box(mid,h,z,depth+.52,.24,d+.12,concrete,30);
    for(let k=0;k<=n;k++){
      const at=pos(k)-bay/2;
      box(outer,1.82,at,.43,3.13,.43,base,26);
      box(outer,.51,at,.52,.47,.52,iron);
      solid(outer,at,.46,.46);
    }
    for(let k=0;k<n;k++){
      const at=pos(k),key=shop(k),closed=key%3!==0;
      box(wall,1.78,at,.11,3,bay-.12,closed?metal:soot,closed?29:27);
      box(outer-side*.28,3.84,at,.23,.94,bay-.09,iron);
      board(outer-side*.404,3.84,at,bay-.28,.85,key,-side*half);
      if(k===1||k===3){
        const y=6.75+(key%3)*.56,offset=at+bay*.29;
        const sx=outer-side*.92;
        for(const dy of [-1.34,1.34])box(outer-side*.51,y+dy,offset,1.35,.11,.115,iron);
        box(sx,y,offset,1.21,3.88,.26,iron);
        for(const dir of [1,-1])board(sx,y,offset+dir*.136,1.12,3.75,key,dir>0?0:Math.PI,true);
      }
      for(let y=5.75;y<h-.75;y+=3.12){
        box(outer-side*.067,y,at,.17,1.81,bay*.78,soot);
        box(outer-side*.16,y,at,.06,1.62,bay*.74,key%7===0?color('bd8950'):color('263840'),key%7===0?5:27);
        box(outer-side*.22,y-.93,at,.6,.14,bay*.86,base,30);
        box(outer-side*.21,y,at,.08,1.77,.072,metal);
      }
    }
    homes.push({x:outer,z,wall,side,h,bay,variant});
  }
  function detail({x,z,side,wall,bay,h,variant}){
    const out=r=>x-side*r;
    const mid=(wall+x)/2;
    for(let k=0;k<4;k++){
      const at=z+(k-1.5)*bay,key=(variant+5*k)%shopNames.length;
      const edge=at+bay*.405;
      box(mid,3.26,at,.18,.11,2.2,key%4===0?iron:ivory,key%4===0?0:5);
      box(out(.19),h*.5+1.67,at-bay*.46,.095,h-3.32,.11,metal,9);
      // Rolled awnings, shop rails and steel frames.
      if(key%3===0){
        for(let i=-2;i<=2;i++)box(wall-side*.12,1.81,at+i*bay*.182,.09,3,.059,metal,9);
        box(wall-side*.13,2.72,at,.085,.11,bay,metal);
        box(wall-side*.18,2.87,at,.08,.06,bay*.66,amber,5);
      }
      if(key%2===0){
        const awning=key%4===0?color('295b55'):ruby;
        for(let q=0;q<6;q++)box(out(.42+q*.185),3.29-q*.06,at,.205,.092,bay-.14,awning);
        box(out(1.39),2.85,at,.09,.26,bay-.1,awning);
        box(out(1.44),2.76,at,.02,.041,bay-.12,ivory);
      }
      for(let y=5.75;y<h-.75;y+=3.12){
        for(const j of [-1,1])box(out(.206),y,at+j*bay*.199,.048,1.75,.04,iron);
        box(out(.22),y+.46,at,.086,.046,bay*.76,iron);
        if((key+Math.floor(y/3))%2===0){
          box(out(.42),y-.16,at,.072,.066,bay*.81,metal);
          for(let j=-7;j<=7;j++)box(out(.42),y-.55,at+j*bay*.057,.025,.79,.025,iron);
        }
        if(key%4!==1){
          const az=edge-.57,ay=y-.5;
          box(out(.42),ay,az,.54,.72,1.02,ivory,30);
          tube(out(.707),ay,az,.288,.288,.05,iron,'x',14);
          tube(out(.74),ay,az,.071,.071,.035,metal,'x',10);
          for(let j=-2;j<=2;j++)box(out(.75),ay+j*.092,az,.013,.02,.51,metal);
          box(out(.43),ay-.405,az,.71,.085,1.15,iron);
        }
      }
    }
  }
  function junction(x,z){
    // Road markings stop short of crossing lanes.
    for(const side of [-1,1]){
      box(x+side*6.76,.031,z+40,.115,.011,61,ruby,25);
      box(x+side*5.21,.032,z+40,.1,.01,58,ivory,25);
      box(x+side*.16,.036,z+40,.094,.01,60,brass,25);
      for(let j=0;j<8;j++)box(x+side*3.4,.035,z+15+j*7,.1,.01,2.2,ivory,25);
    }
    box(x+3.55,.041,z+69.6,6.51,.012,.34,ivory,25);
    for(let j=-6;j<=6;j++)box(x+j,.05,z+71.85,.58,.012,2.54,ivory,25);
    // Cantilever wayfinding. The support sits outside the drivable road.
    const end=x+7.65,at=z+65.6;
    tube(end,3.21,at,.135,.1,6.42,metal);
    for(let k=0;k<2;k++){
      const y=5.26+k*.94;
      box(x+3.56,y,at,8.4,.105,.112,metal,9);
    }
    box(x+2.66,5.75,at-.12,5.85,1.67,.14,iron);
    board(x+2.66,5.75,at-.197,5.76,1.59,12,Math.PI);
    board(x+2.66,5.75,at-.043,5.76,1.59,13);
  }
  function tower(){
    const x=5,z=236,glass=color('356366');
    box(x,15,z,20,30,20,glass,1);
    for(let i=0;i<8;i++){
      const y=30+i*11.8;
      for(let j=0;j<6;j++){
        const w=13+j*.86;
        box(x,y+1.02+j*1.96,z,w,2.05,w,glass,27);
        box(x,y+1.95+j*1.96,z,w+.43,.19,w+.43,metal);
      }
      box(x,y+11.6,z,18.44,.63,18.44,iron);
    }
    box(x,130,z,6.3,12,6.3,glass,1);
    tube(x,145,z,1.31,.25,19,metal);
    box(x,155,z,.54,.57,.54,amber,5);
  }
  function gate(){
    // A column-free walk from the roadway to the lit passenger canopy.
    for(const x of [116,124,132,140,148,154]){
      tube(x,3.38,154,.32,.21,6.24,metal);
      box(x,6.48,153,.19,.38,7,iron);
      solid(x,154,.52,.52);
    }
    box(135,6.87,153,40,.21,7.4,concrete,30);
    box(135,8.03,156.53,40,2.22,.51,iron);
    board(135,8.04,156.81,16,2.07,14);
    for(let j=-9;j<=9;j++){
      box(135+j*2.05,3.45,150.4,.082,6.1,.13,iron);
      box(135+j*2.05,6.62,153,.085,.06,5.9,ivory,5);
    }
    box(151,4.89,156,7.1,1.43,.32,iron);
    for(let x of [148,154])box(x,5.94,156,.087,1.54,.09,iron);
    board(151,4.89,156.18,7,1.34,15);
    box(154.56,4.89,156,.16,1.38,3.25,iron);
    board(154.65,4.89,156,3.15,1.28,15,half);
    for(let j=0;j<5;j++)box(158-j*1.35,.059,160,.85,.014,.24,amber,25);
  }
  // Keep this obstacle in the parking lane, away from the signal queue.
  const wreck=[-5.28,-128.1];
  function incident(loft){
    const [x,z]=wreck;
    const o={x,z:z-1.15,a:-.19};
    loft(o,[[-2,.8,.23,.72],[-1.38,.98,.23,.95],[.93,1,.22,.84],[2,.88,.23,.58]],color('765b39'),30);
    loft(o,[[-1.7,.79,.63,.9],[-1,.77,.79,1.5],[.28,.8,.78,1.56],[1,.83,.63,.84]],soot,27);
    for(const k of [-1,1]){
      for(const j of [-1,1]){
        tube(x+k*.91-j*.26,.34,o.z+j*1.3,.34,.34,.26,soot,'x',20,o.a);
        tube(x+k*.91-j*.26,.34,o.z+j*1.3,.19,.19,.28,metal,'x',12,o.a);
      }
      box(x+.35+k*.59,.65,o.z-2,.36,.14,.12,ruby,5);
    }
    solid(x,o.z,2.42,4.25);
    for(let j=0;j<4;j++){
      const cx=x+.35+j*.45,cz=o.z-3.2+j*.96;
      box(cx,.06,cz,.38,.08,.38,soot);
      tube(cx,.37,cz,.17,.041,.59,ruby);
      tube(cx,.44,cz,.104,.082,.095,ivory);
    }
    for(let i=0;i<78;i++){
      const px=x+1+Math.sin(12.1*i)*2.8,pz=z-3+Math.sin(4.1*i)*5.4;
      box(px,.049,pz,.05+i%7*.033,.044,.09+(i%4)*.05,i%7?iron:ivory,30,i);
    }
  }
  function relief(){
    const wall=(x,z,w,d,h=3,c=concrete,m=30)=>{
      box(x,.18+h/2,z,w,h,d,c,m);
      solid(x,z,w,d);
    };
    box(-32,.116,-152.3,10,.21,4.9,metal,28);
    wall(-32,-150,10,.17);
    box(-32,3.18,-152.7,10.4,.28,5.8,concrete,30);
    box(-32,3.39,-155.42,10.3,.91,.27,iron);
    board(-32,3.4,-155.57,5.64,.8,17,Math.PI);
    for(const s of [-1,1]){
      wall(-32+s*4.92,-152.35,.18,4.66);
      wall(-32+s*3.14,-154.57,3.75,.16,2.96,metal,29);
      box(-32+s*1.24,1.58,-154.57,.132,2.95,.32,ruby);
      box(-32+s*2.5,2.93,-152.2,2.1,.1,.23,ivory,5);
      box(-32+s*2.5,3.4,-155.58,.56,.15,.04,ivory,5);
      box(-32+s*2.5,3.4,-155.58,.15,.56,.04,ivory,5);
      for(let j=0;j<3;j++){
        const x=-32+s*(1.6+j*1.2);
        for(let k=0;k<4;k++){
          box(x,.38+.52*k,-150.57,1.2,.052,.79,iron);
          for(let i=0;i<4;i++){
            if((i+j+k)%3===0)continue;
            const px=x+(i-1.5)*.28;
            box(px,.55+k*.52,-150.58,.23,.26,.36,[brass,metal,ivory,ruby][(j+i)%4]);
            box(px,.54+k*.52,-150.768,.168,.067,.013,ivory);
          }
        }
        box(x+.59,1.23,-150.9,.04,2.17,.05,iron);
      }
      solid(-32+s*2.8,-150.57,3.65,.82);
    }
    wall(-29.6,-152.65,2.54,.78,.84,iron,26);
    box(-29.6,1.04,-152.65,2.69,.1,.84,ivory,30);
    box(-29.3,1.28,-152.65,.51,.37,.21,soot);
    box(-29.3,1.31,-152.762,.46,.26,.03,color('66b7a3'),5);
    board(-32,1.81,-150.1,1.95,.78,12,Math.PI);
  }
  function sheltered(x,z){
    if(Math.abs(x+32)<5&&z> -155.53&&z< -150)return true;
    if(x>115&&x<155&&z>150&&z<156.68)return true;
    return homes.some(b=>Math.abs(z-b.z)<b.bay*2&&(x-b.x)*b.side>0&&(b.wall-x)*b.side>0);
  }
  return {board,frontage,detail,junction,gate,tower,homes,wreck,incident,relief,sheltered};
};
