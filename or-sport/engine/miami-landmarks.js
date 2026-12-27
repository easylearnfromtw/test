// South Beach and Biscayne Bay. All dimensions in metres.
// The landward ramps, open verandas and balconies are physical surfaces.
const {PI,cos,sin,hypot}=Math;
const white=0xf9f4de,cream=0xedd7b4,metal=0xbfc8ca,steel=0x355762;
const aqua=0x19b2b3,lagoon=0x168899,rose=0xf37386,coral=0xf46742,lemon=0xffc54c;
const midnight=0x213647,terra=0xad5037,wood=0xc79767;

function beachHut(t,style){
  const {box,beam,quad,loft,ring,glass,glow}=t;
  const [tone,shade,trim]=[[aqua,rose,lemon],[rose,lagoon,white],[lemon,coral,aqua],[aqua,white,coral]][style];
  const pane=glass(0x305766);
  // Braced timber undercarriage and a shadowed deck.
  for(const x of [-1.47,1.47])for(const z of [-1.32,1.32]){
    box(x,.65,z,.21,3.1,.21,trim);
    beam([x,.15,z],[-x,1.94,z],.14,.16,shade);
    beam([x,1.83,z],[x*1.35,2.01,z*1.42],.19,.17,shade);
  }
  box(0,2.03,.12,5.16,.26,4.65,shade);
  for(let i=-12;i<=12;i++)box(i*.206,2.19,.12,.199,.08,4.66,wood);
  box(0,2.82,-.27,3.33,1.18,2.65,tone);
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      box(0,2.32+i*.14,-.27+s*1.34,3.37,.046,.041,trim);
      box(s*1.67,2.32+i*.14,-.27,.036,.046,2.67,trim);
    }
    for(const u of [-1,1])box(s*1.64,3.48,-.26+1.29*u,.142,2.48,.132,white);
    box(s*1.65,3.99,-.26,.085,1.12,2.43,pane);
    box(s*1.69,3.99,-.23,.093,1.17,.069,white);
    for(const y of [3.39,4.56])box(0,y,-.27,3.56,.11,2.8,trim);
    box(.812*s,3.99,1.025,1.52,1.08,.12,pane);
    box(0,3.99,1.08,.079,1.14,.119,white);
    box(s*.99,4.03,-1.57,1.18,1.03,.131,pane);
    for(let j=0;j<5;j++)box(s*2.47,2.72,2.37-j*1.1,.089,1.05,.091,shade);
    for(const h of [2.61,3.19])box(s*2.47,h,.14,.113,.089,4.56,trim);
    for(const h of [2.61,3.19])box(s*1.56,h,-2.09,1.92,.084,.116,trim);
    for(const y of [2.57,3.19])box(0,y,2.37,4.95,.118,.118,trim);
    for(let i=1;i<=2;i++)box(.86*i*s,2.72,2.37,.09,1.03,.09,trim);
    // Open stairs on the beach side.
    beam([s*.63,2.18,-2.11],[s*.63,.02,-5.42],.114,.21,shade);
    beam([s*.63,3.17,-2.11],[s*.63,1.03,-5.42],.1,.1,white);
    for(let j=0;j<=2;j++)box(s*.63,2.64-1.076*j,-2.11-1.65*j,.095,1.12,.095,white);
  }
  for(let i=0;i<11;i++)box(0,2.1-i*.2,-2.27-i*.3,1.21,.083,.32,wood);
  box(0,3.29,-1.635,1.03,2.13,.13,shade);
  box(0,3.91,-1.73,.81,.69,.08,pane);
  // Curled sun canopy, cantilevered over the binocular window.
  const edge=(i,z,k=0)=>{
    const a=i/12;
    return [-2.31+a*4.62,4.83+.105*z+.32*cos(a*PI*2+style*.84)+k,z];
  };
  for(let i=0;i<12;i++){
    const p=(j,z,y)=>edge(i+j,z,y);
    for(const k of [0,.18])quad(p(0,-2),p(0,2),p(1,2),p(1,-2),k?shade:white);
    for(const z of [-2,2])quad(p(0,z),p(0,z,.18),p(1,z,.18),p(1,z),trim);
  }
  // Life ring, warning flag and roof beacon.
  const point=i=>[1.21+.378*cos(PI*i/9),2.83+.378*sin(PI*i/9),2.49];
  for(let i=0;i<18;i++)beam(point(i),point(i+1),.118,.11,i%5?coral:white);
  box(-1.11,5.84,-.2,.063,2.9,.063,metal);
  quad([-1.11,7.18,-.2],[-.08,7.04,.03],[-.17,6.48,-.04],[-1.11,6.52,-.2],style%2?lemon:0x54bd7a);
  loft([ring(1.22,4.93,1,.124,.124),ring(1.22,5.34,1,.093,.093)],[glow(0xffc251)]);
}

function parasols(t,index){
  const {ring,box,beam,quad}=t;
  for(let i=0;i<6;i++){
    const x=i*6.66-16.65,z=2.12*sin(i*4+index),stripe=[aqua,rose,lemon,lagoon][(index+i)%4];
    box(x,1.01,z,.058,2.34,.058,metal);
    const outer=ring(x,1.91,z,1.76,1.76,12),tip=[x,2.55,z];
    for(let k=0;k<12;k++){
      const a=outer[k],b=outer[(k+1)%12],c=k%2?white:stripe;
      quad(a,b,tip,tip,c);
      quad(a,b,[b[0],1.72,b[2]],[a[0],1.72,a[2]],c);
    }
    for(const s of [-1,1]){
      box(x+.51*s,.31,z+.96,.74,.13,1.52,white);
      beam([x+.51*s,.34,z+.21],[x+.51*s,.88,z-.37],.74,.12,stripe);
      for(const j of [.37,1.57])box(x+.51*s,.08,z+j,.68,.39,.055,white);
    }
  }
}

// Horizontally banded Streamline Moderne facades, with recessed windows,
// glazed entrance bays, eyebrow shades and ribbed vertical sign pylons.
function deco(t,width,levels,style){
  const {quad,box,beam,glow,glass}=t;
  const wall=[0xffebbd,0xffd2cd,0xc5e4e0,0xf9efde,0xd5e2e4][style];
  const accent=[aqua,0xd6606a,lagoon,0x418e96,0x22759a][style];
  const neon=glow([0x81f6f9,0xff8294,0xffc677,0xffae51,0x50ccee][style]);
  const w=width/2,h=levels*3.32+3.9,front=18;
  box(0,h*.5-1,0,width,h+2,36,wall);
  box(0,h+.21,0,width+.49,.45,36.66,white);
  box(0,h+1.28,-3,width*.52,2.53,12,cream);
  const n=Math.round(width/3.45);
  for(let j=0;j<levels;j++){
    const y=5.49+j*3.32;
    for(const x of [-w-.07,w+.07])for(let i=0;i<8;i++){
      const z=15.7-i*4.21;
      quad([x,y-.8,z],[x,y+.94,z],[x,y+.94,z-2.5],[x,y-.8,z-2.5],glass(0x4b7480));
    }
    for(let i=0;i<n;i++){
      const x=(i+.5)*width/n-w;
      box(x,y,front+.075,2.49,1.91,.18,white);
      box(x,y,front+.195,2.14,1.72,.086,(j*n+i+style*3)%9?glass(0x457283):glow(0xffbf86));
      box(x,y,front+.29,.073,1.73,.043,metal);
      box(x,y+.36,front+.29,2.21,.063,.048,metal);
    }
    for(const u of [0,.25])box(0,y+1.05+u,front+.38,width+.18,.124,.92,u?accent:white);
    box(0,y+1.03,front+.88,width,.053,.052,neon);
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*width/n-w;
    box(x,1.76,front+.29,width/n-.28,3.35,.65,glass(0x2a5360));
    box(x,1.79,front+.68,.09,3.37,.098,metal);
    box(x,3.18,front+.68,width/n-.26,.17,.1,neon);
  }
  for(const k of [0,1])box(0,3.66+.23*k,front+1.4,width+.44,.21,3.48,k?accent:white);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)box(s*(w-.53-i*.27),h/2+1,front+.42,.19,h-1,.88,i===1?white:accent);
    box(s*(w-1.3),1.43,front+2.37,.52,4.43,.56,white);
  }
  const v=style===4?0:style===2?w*.61:style===1?-w*.38:0;
  box(v,h*.5+3,front+.61,2.32,h-1,1.38,accent);
  for(let i=-2;i<=2;i++){
    const rise=h+2.85-.81*Math.abs(i);
    box(v+i*.54,(rise+3.91)*.5,front+1.32,.38,rise-3.91,.58,i%2?white:neon);
  }
  box(v,h+.37,front+1.74,4.12,.81,.47,white);
  for(let k=0;k<3;k++)box(v,h+.12+.27*k,front+2,3.97,.088,.09,neon);
  if(style===2||style===4){
    // Sweep the balcony bands around one corner.
    const corner=(a,y,r)=>[w-3+r*cos(a*PI/24),y,front-3+r*sin(a*PI/24)];
    for(let j=0;j<=levels;j++)for(let i=0;i<12;i++){
      const y=j*3.32+3.85;
      quad(corner(i,y,2.9),corner(i+1,y,2.9),corner(i+1,y,5),corner(i,y,5),white);
      quad(corner(i,y,5),corner(i+1,y,5),corner(i+1,y+.28,5),corner(i,y+.28,5),accent);
      beam(corner(i,y+.29,5),corner(i+1,y+.29,5),.06,.09,neon);
    }
  }
}

function freedom(t){
  const {box,beam,quad,loft,ring,glass,glow}=t;
  const sand=0xe3b26d,red=0xa5502f,slate=glass(0x456066),bronze=0x478576;
  const course=(x,z,w,d,a,b,c)=>box(x,(a+b)/2,z,w,b-a,d,c);
  course(0,0,43,36,-4,18.1,sand);
  course(0,0,44,37,18.1,19,cream);
  course(0,0,38,31,19,20.74,red);
  for(const s of [-1,1]){
    for(let j=-6;j<=6;j++){
      const x=j*3.21;
      course(x,s*18.22,1.99,.47,1,5.98,slate);
      course(x,s*18.22,1.45,.43,7.64,10.81,slate);
      course(x,s*18.22,1.45,.43,12.45,15.99,slate);
      const arc=i=>[x+1.09*cos(i*PI/8),5.98+1.09*sin(i*PI/8),s*18.55];
      for(let i=0;i<8;i++)beam(arc(i),arc(i+1),.29,.33,cream);
      for(const y of [7.21,11.48,16.53])course(x,s*18.39,2.2,.6,y,y+.29,cream);
    }
    for(let i=-4;i<=4;i++)for(let j=0;j<3;j++)
      course(s*21.61,i*3.84,.38,1.41,2.2+5.12*j,5.43+5.12*j,slate);
  }
  course(0,0,15.7,15.34,15,52,sand);
  for(let j=0;j<4;j++){
    const p=(x,y,z)=>[[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][j];
    for(let i=-2;i<=2;i++){
      for(let k=0;k<7;k++){
        const y=21.54+k*4.09,x=i*2.71;
        const w=k>4?.62:.78;
        quad(p(x-w,y,7.89),p(x-w,y+2.5,7.89),p(x+w,y+2.5,7.89),p(x+w,y,7.89),
          (i*7+k+22)%6?slate:glow(0xffc37d));
        beam(p(x-.93,y,8.02),p(x+.93,y,8.02),.32,.22,cream);
      }
      if(i!==0)beam(p(i*3.58,20,8),p(i*3.58,52,8),.59,.45,cream);
    }
    for(const x of [-5.2,-2.44,2.44,5.2])beam(p(x,53,5.32),p(x,61,5.32),1.29,1.22,sand);
    for(const x of [-4,4])beam(p(x,63,4),p(x,69.65,4),.91,1.22,cream);
  }
  for(const [y,w,h] of [[20,17.24,.74],[47.71,16.59,.47],[51.9,18.2,1.8],[61,14.27,1.38],[63,11.25,.44],[69.62,10.5,1.41]]){
    course(0,0,w,w,y,y+h,cream);course(0,0,w+.22,w+.22,y+h,y+h+.22,terra);
  }
  const dome=[[70.6,4.68],[72.44,4.61],[74.35,3.74],[75.93,1.64],[76.3,.74],[80,.48],[84.5,.057]];
  loft(dome.map(([y,r])=>ring(0,y,0,r,r,20)),[bronze,0x6b988a,bronze,0x459885]);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    for(let j=1;j<5;j++){
      const p=([y,r])=>[cos(a)*(r+.09),y,sin(a)*(r+.09)];
      beam(p(dome[j-1]),p(dome[j]),.22,.21,0xb99a5c);
    }
  }
}

function museum({box,beam,quad,glow,glass}){
  // Shaded waterside terrace with hanging columns of tropical planting.
  box(0,1,0,87,6,68,cream);
  box(0,8,-3,65,8,45,glass(0x36606e));
  box(0,13,0,86,2,59,wood);
  for(let k=-8;k<=8;k++){
    box(k*5,14.8,0,1.47,1.61,70,0x896643);
    box(0,15.68,k*4,96,.61,.72,0x745838);
  }
  for(const s of [-1,1]){
    for(let i=-4;i<=4;i++)box(i*10,8.78,29*s,.96,10.22,1.14,white);
    for(let i=-14;i<=14;i++)box(i*2.29,8,22.63*s-3,.122,7.96,.41,metal);
    for(let j=-7;j<=7;j++){
      const x=j*5.38+2*cos(j*89),y=6.37+2.58*cos(j*79),z=s*(30+sin(j*7)*3.12);
      for(let k=0;k<7;k++){
        const a=z+1.52*cos(k*3.42),b=x+1.2*sin(k*3.42);
        beam([b,14,a],[b+.36*cos(k),y+sin(12*k),a+.37*sin(k)],.86,.96,[0x4d722f,0x7a994e,0x315636][k%3]);
      }
    }
  }
  for(let i=0;i<13;i++)box(0,1.92-.16*i,34.1+i*.41,31,4-.32*i,.45,cream);
}

function skylineTower({box,quad,glow,glass,beam,loft,ring}){
  const blue=glass(0x386277),light=glow(0x69ddf9);
  const podium=(y,w,d)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]];
  loft([podium(-4,30,34),podium(32,30,34)],[cream]);
  for(let k=0;k<9;k++)box(0,2.9+k*3.46,0,61,.56,69,white);
  // Three receding crescent-shaped terraces.
  for(let tier=0;tier<3;tier++){
    const s=32+51*tier,r=32-tier*4;
    const crescent=y=>Array.from({length:21},(_,i)=>{
      const a=(i/20-.5)*PI*1.34;
      return [r*sin(a),y,(r-2)*cos(a)-tier*6.52];
    });
    loft([crescent(s),crescent(s+51)],[blue,glass(0x63899a),blue,glass(0x517489)]);
    for(let k=0;k<14;k++){
      const y=s+k*3.58,one=crescent(y);
      for(let i=0;i<20;i++){
        const p=one[i],q=one[i+1],col=k===13?light:(i+k*tier)%9?0x99c4ce:glow(0xffd096);
        const h=k===13?1.23:.19;
        const out=([x,y,z],h)=>[x*1.006,y+h,(z+tier*6.52)*1.006-tier*6.52];
        quad(out(p,0),out(q,0),out(q,h),out(p,h),col);
      }
    }
  }
  box(0,187,-6,16,8,9,steel);
}

function yacht({box,beam,quad,loft,glow,glass},scale){
  const hull=(h,w,d)=>[[-w,h,-d*.74],[0,h,-d],[w,h,-d*.74],[w,h,d*.44],[0,h,d],[-w,h,d*.44]];
  const k=scale;
  loft([hull(-1,1.8*k,6.8*k),hull(.6*k,2.57*k,8.4*k)],[0x34586a]);
  loft([hull(.6*k,2.57*k,8.4*k),hull(1.27*k,2.69*k,8.73*k)],[white]);
  box(0,1.67*k,-1,3.6*k,1.16*k,6.2*k,glass(0x395560));
  box(0,2.31*k,-1,3.8*k,.31*k,6.54*k,white);
  beam([0,k,0],[0,21*k,0],.185,.211,metal);
  box(0,21*k,0,.15,.18,.15,glow(0xff6644));
  for(const side of [-1,1]){
    const point=(u,v)=>[k*1.48*sin(PI*u)*(1-v),k*(2.75+v*(side>0?17:15)),k*side*(.18+6.72*u*(1-v))];
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const p=(a,b)=>point((i+a)/8,(j+b)/8);
      quad(p(0,0),p(1,0),p(1,1),p(0,1),j===2&&side>0?aqua:j===6&&side<0?coral:white);
    }
    beam([0,21*k,0],[0,k,side*8.11*k],.047,.047,metal);
  }
}

function bayWheel({box,beam,glow,glass}){
  for(const s of [-1,1]){
    for(const dir of [-1,1])beam([dir*9,0,s*6.87],[0,30.26,s*3],1.03,1.07,white);
  }
  beam([0,30,-4],[0,30,4],3.41,3.42,white);
  for(let i=0;i<42;i++){
    const point=(j,z,r=25.2)=>[r*cos(j*PI/21),30.26+r*sin(j*PI/21),z];
    for(const s of [-1,1]){
      beam(point(i,1.45*s),point(i+1,1.45*s),.31,.31,glow(i%3?0x42bced:0xe784bd));
      beam(point(i,1.45*s),point(i+1,-1.45*s),.13,.14,metal);
      beam([0,30,s*2],point(i,-1.45*s),.069,.069,white);
    }
    const [x,y]=point(i,0,26);
    box(x,y-.36,0,2.16,2.26,3.42,glass(0x356684));
    box(x,y+.73,0,2.44,.214,3.78,white);
  }
}

export function miamiLandmarks(site){
  const east=PI/2-.157;
  const huts=[[25.77440,-80.13019],[25.77685,-80.12962],[25.77973,-80.12932],[25.78211,-80.12889],[25.78489,-80.12840],[25.78883,-80.12794]];
  huts.forEach(([lat,lon],i)=>site('南灘救生塔 '+(i+1),lat,lon,6,t=>beachHut(t,i%4),east-.14));
  for(const [i,[lat,lon]] of [[25.77519,-80.12989],[25.78062,-80.12909],[25.78361,-80.12863]].entries())
    site('南灘遮陽傘',lat,lon,19,t=>parasols(t,i),east);
  const avenue=[
    [25.776954,-80.131707,24,2,1],[25.77716,-80.131658,20,3,0],
    [25.77747,-80.131593,21,3,4],[25.780731,-80.130883,37,4,2],
    [25.783788,-80.13028,29,2,3],[25.78416,-80.130227,31,2,2],
    [25.784372,-80.130194,16,3,0],[25.786504,-80.129869,32,3,1]
  ];
  avenue.forEach(([lat,lon,w,n,k],i)=>site('海洋大道・裝飾藝術旅館 '+(i+1),lat,lon,21,t=>deco(t,w,n,k),east));
  site('佩雷斯美術館',25.786034,-80.186324,51,museum,1.56);
  site('自由塔',25.780293,-80.189713,25,freedom,PI/2-.053);
  site('海灣摩天輪',25.777155,-80.18558,26,bayWheel,PI/2-.15);
  site('邁阿密塔',25.772267,-80.191535,37,skylineTower,.6);
  [
    [25.77504,-80.12755],[25.78025,-80.12556],[25.79106,-80.12648],
    [25.79005,-80.15136],[25.79251,-80.15731],[25.78936,-80.16602],
    [25.79177,-80.18101],[25.77782,-80.18531],[25.77539,-80.18488]
  ].forEach(([lat,lon],i)=>site('比斯坎帆船',lat,lon,8,t=>yacht(t,.79+.14*(i%4)),i*2.1,0));
}
