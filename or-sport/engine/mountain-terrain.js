// Metres. Each valley has local coordinates u (east) and t (down the hole).
// All three valleys share one continuous, playable heightfield and lake datum.
const SIZE = 160, EDGE = 24, HALF = (EDGE + .5) * SIZE;
const spacing = 2400, startZ = 480;
const {sin, cos, abs, min, max, sqrt, floor} = Math;
const lerp = (a,b,k) => a+(b-a)*k;
const clamp = x => max(0,min(1,x));
const ease = x => x*x*(3-2*x);
export const smooth = (a,b,v) => ease(clamp((v-a)/(b-a)));

const valleys = {
  central: [
    // Name, length, lateral offset, tee & green elevations, fairway bend, river side.
    ['雲海稜線',800,32,91,21, 13,-1],
    ['飛瀑石門',960,-28,65,32,-16, 1],
    ['赤霞峽谷',800, 8,129,74, 18,-1]
  ],
  alps: [
    ['冰鏡湖',960,-32,94, 8,-11, 1],
    ['雙峰冰隘',1120,24,108,41, 17,-1],
    ['銀溪松谷',800,-12,69,13,-14,-1]
  ]
};

export function mountainCourse(original) {
  const alpine = original.id==='alps';
  const holes = valleys[original.id].map(([name,length,dx,top,base,bend,side],i)=>{
    const x=(i-1)*spacing;
    const falls=alpine?(i===1?[-141,867,293,25]:null):[[-137,852,247,19],[127,663,258,32],null][i];
    return {name,length,dx,top,base,bend,side,falls,tee:[x,startZ],cup:[x+dx,startZ-length],par:5};
  });
  const sand=[];
  for (const h of holes) {
    const [x,z]=h.cup;
    sand.push([x+24,z+13,10,7],[x-22,z-9,8,12],[x-19*h.side,z+49,12,8],
      [h.tee[0]+line(h,355)+(alpine&&h===holes[0]?-26:23)*h.side,startZ-355,alpine&&h===holes[0]?8:10,alpine&&h===holes[0]?12:17]);
  }
  return {...original, mountain:true,world:true,type:'sim',holes,sand,
    greens:holes.map(h=>[...h.cup,18,16]), waterAreas:[],waterLevel:0,water:0x348a95,
    en:alpine?'ALPS · GLACIER VALLEYS':'CENTRAL RANGE · SKY RIDGES',
    description:holes.map(h=>h.name).join(' · '),
    width:2*HALF,depth:2*HALF,bounds:{x0:-HALF,x1:HALF,z0:-HALF,z1:HALF},
    weather:alpine?['sun','cloud','sunset','snow','mist']:['sun','wind','sunset','mist','rain','cloud']};
}

function hash(x,z) {
  let n=Math.imul(x,374761393)^Math.imul(z,668265263);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/2147483648-1;
}
export function noise(x,z) {
  const i=floor(x),j=floor(z),u=ease(x-i),v=ease(z-j);
  return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v);
}

function line(h,t) {
  const p=clamp(t/h.length);
  return p*h.dx + h.bend*sin(2*Math.PI*p)*sin(Math.PI*p);
}
const indexAt = x => max(0,min(2,Math.round(x/spacing)+1));
const ellipse = (q,x,z) => ((x-q[0])/q[2])**2+((z-q[1])/q[3])**2;

// Sculpted summits: east, north, height, cross-range and along-range radii,
// summit profile (lower values sharpen the horn), horizontal shear.
const summits = {
  central:[
    [[140,2310,775,1160,1100,1.22,.42],[-630,1760,490,730,810,1.15,-.45],
     [670,1450,435,560,900,1.3,.34],[-110,1430,286,440,540,1.05,.55]],
    [[-210,2640,810,990,1070,.88,-.35],[300,2210,645,690,860,1.12,.35],
     [-610,1550,520,680,960,1.45,.21],[80,1670,385,460,540,1.38,-.38]],
    [[230,2350,690,640,880,.71,-.2],[-380,2110,515,560,680,.87,.45],
     [-810,1710,475,590,890,1.12,.24],[620,1570,395,530,850,.8,-.15]]
  ],
  alps:[
    [[-160,2460,946,915,1010,.76,-.33],[-675,1990,554,750,810,.92,.1],
     [545,2000,518,640,770,.87,.51],[820,1590,382,520,650,1.1,-.25]],
    [[-525,2120,879,820,1120,.86,.18],[455,2350,930,880,1060,.82,-.26],
     [30,3150,880,950,1400,1.08,.15],[-105,1670,444,450,510,1.05,-.45]],
    [[240,2410,846,870,1270,.87,.46],[-455,2140,592,860,950,1.04,-.25],
     [-45,1970,521,560,790,1.02,.08],[740,1690,495,570,700,1.15,.23]]
  ]
};

function massif(c,i,u,t) {
  const alpine=c.id==='alps', canyon=!alpine && i===2;
  const x=u+c.holes[i].tee[0]+637, z=t+357;
  const warp=noise(x/325,z/366)*88+noise(x/92,z/108)*24;
  const a=u+warp,b=t+noise(z/287,x/340)*72;
  const crags=abs(noise(x/193,z/275))*.52+abs(noise(x/80,z/146))*.27+
    abs(noise(x/36,z/74))*.14+abs(noise(x/18,z/33))*.07;
  let peak=0;
  for(const [px,pz,high,rx,rz,power,shear] of summits[c.id][i]) {
    const dz=(b-pz)/rz, dx=(a-px)/rx+dz*shear;
    const d=sqrt(dx*dx+dz*dz);
    if(d<1) peak=max(peak,high*(1-Math.pow(d,power)));
  }
  const rim=max(smooth(820,1590,abs(a)),smooth(2280,3550,b),smooth(-550,-2100,b));
  const outer=(605+268*noise(x/390,z/450)+168*noise(x/170,z/260))*rim;
  const near=abs(a*.74+u*.26+sin(t/222+i*2)*64);
  let flank=(125+noise(x/368,z/361)*98+noise(x/160,z/170)*38)*smooth(100,495,near);
  flank+=smooth(320,1010,near)*(205+noise(x/335,z/490)*160);
  if(canyon) {
    // Flat cap rock, two cliffs and a talus apron at the foot of each mesa.
    flank=flank*.38+smooth(203,249,near)*91+smooth(329,369,near)*85+
      smooth(432,469,near)*85;
  }
  const relief=max(peak,flank,outer);
  const sharp=alpine?.49:canyon?.24:.32;
  return relief*(1+(.32-crags)*sharp)+min(1,relief/140)*(
    18*noise(z/77,x/88)+9*noise(x/41,z/39)+5*noise(z/16,x/13));
}

function carve(c,x,z) {
  const i=indexAt(x),h=c.holes[i],u=x-h.tee[0],t=startZ-z;
  const alpine=c.id==='alps',canyon=!alpine&&i===2;
  const p=clamp(t/h.length),k=sin(Math.PI*p);
  const lateral=u-line(h,t),d=abs(lateral),outside=max(0,-t,t-h.length);
  const edge=sqrt(lateral*lateral+outside*outside);
  const roll=noise(x/87,z/99)*3.4+noise(x/36,z/46)*1.25;
  // A forgiving, undulating landing lane. Long downhill shots crest into a flat green.
  const grade=lerp(h.top,h.base,alpine&&i!==1?1-(1-p)**2.35:lerp(p,1-(1-p)**2,.68));
  const lane=grade+k*(roll+sin(t/57+i)*2.4+lateral*.027*cos(t/91));
  let y=lane;
  if(edge>24) {
    const ridge=massif(c,i,u,t);
    const join=smooth(940,1200,abs(u));
    const next=i+Math.sign(u);
    const rock=next>=0&&next<3&&join>0?lerp(ridge,massif(c,next,x-c.holes[next].tee[0],t),join*.5):ridge;
    const shoulder=smooth(24,120,edge),bank=noise(x/205,z/195);
    const apron=roll*2+bank*14+6*noise(z/66,x/62);
    const hills=max(6,grade*.44+16+apron)+rock+smooth(1150,1640,t)*38;
    y=lerp(lane+smooth(24,68,edge)*roll, hills, shoulder);
    if(canyon)y+=smooth(32,55,edge)*(1-smooth(62,94,edge))*(12+bank*7);
    const away=h.side*lateral;
    // Winding riverbeds widen into tarns and fjords. The rendered shoreline
    // and the hazard both follow the zero contour of the triangulated bed.
    const lake=alpine&&i===0, stream=alpine&&i===2;
    const meander=sin(t/79+i)*31+sin(t/37)*14+sin(t/192)*34;
    const shore=lake?45+meander*.25:stream?65+meander*.43:106+meander*.52;
    const span=lake?430+165*sin(t/211)+100*bank:stream?46+23*sin(t/104):43+22*sin(t/159);
    const end=abs(t-512)-633+sin(x/89)*41+sin(x/33)*17;
    const channel=max(shore-away,away-shore-span,end);
    const bankWidth=canyon?31:lake?66:85;
    const blend=smooth(bankWidth,-6,channel)*smooth(24,46,away);
    y=lerp(y,max(-16,channel*.38),blend);
    // Plunge pools sit directly beneath the falls and open into the creek.
    const falls=h.falls;
    if(falls){
      const basin=Math.hypot((u-falls[0])/61,(t-falls[1]+79)/89);
      y=lerp(y,-6,(1-smooth(.84,1.54,basin))*smooth(30,54,edge));
    }
  }
  if(t<12&&abs(u)<12)y=lerp(h.top,y,smooth(7,12,Math.hypot(u,t)));
  if(t>h.length-33&&t<h.length+33){
    const dx=x-h.cup[0],dz=z-h.cup[1];
    y=lerp(h.base+.013*dx+.009*dz+.05*sin(dx*.21),y,smooth(17,33,Math.hypot(dx,dz)));
  }
  for(let j=i*4;j<i*4+4;j++){
    const q=c.sand[j];
    if(abs(z-q[1])<22)y-=.8*(1-smooth(.15,1.25,ellipse(q,x,z)));
  }
  return y;
}

// Higher resolution at tees, cups and landing areas. Snap finer tile edges
// to the adjacent coarse triangles so rendering and physics meet at seams.
export function makeMountainSurface(c,mobile=false) {
  const tiles=[], count=2*EDGE+1;
  const tile=(i,j)=>tiles[(j+EDGE)*count+i+EDGE];
  for(let j=-EDGE;j<=EDGE;j++)for(let i=-EDGE;i<=EDGE;i++){
    const x=i*SIZE,z=j*SIZE,h=c.holes[indexAt(x)],t=startZ-z,d=abs(x-h.tee[0]);
    let n=4;
    if(d<=1280 && t>=-640 && t<=3040)n=8;
    if(d<=640 && t>=-160 && t<=1600)n=mobile?8:16;
    if(d<=160 && t>=-160 && t<=h.length+160)n=mobile?16:32;
    if(!d && t>=0 && t<=h.length)n=(t===0||t===h.length)?(mobile?64:128):64;
    const values=new Float32Array((n+1)**2),step=SIZE/n,x0=x-SIZE/2,z0=z-SIZE/2;
    for(let b=0;b<=n;b++)for(let a=0;a<=n;a++)
      values[b*(n+1)+a]=carve(c,x0+a*step,z0+b*step);
    tiles.push({i,j,x0,z0,n,step,values});
  }
  for(const {i,j,n,values} of tiles) {
    function stitch(other,start,stride){
      if(!other||other.n>=n)return;
      const ratio=n/other.n;
      for(let r=0;r<n;r+=ratio){
        const a=start+stride*r,b=a+ratio*stride;
        for(let m=1;m<ratio;m++)values[a+m*stride]=lerp(values[a],values[b],m/ratio);
      }
    }
    if(i>-EDGE)stitch(tile(i-1,j),0,n+1);
    if(i<EDGE)stitch(tile(i+1,j),n,n+1);
    if(j>-EDGE)stitch(tile(i,j-1),0,1);
    if(j<EDGE)stitch(tile(i,j+1),n*(n+1),1);
  }
  function ground(x,z) {
    const ix=max(-EDGE,min(EDGE,Math.round(x/SIZE))),iz=max(-EDGE,min(EDGE,Math.round(z/SIZE)));
    const {n,values:v,x0,z0}=tile(ix,iz);
    const s=clamp((x-x0)/SIZE)*n,t=clamp((z-z0)/SIZE)*n;
    const a=min(n-1,floor(s)),b=min(n-1,floor(t)),u=s-a,w=t-b,k=b*(n+1)+a;
    return u+w<=1?v[k]*(1-u-w)+v[k+1]*u+v[k+n+1]*w:
      v[k+n+2]*(u+w-1)+v[k+n+1]*(1-u)+v[k+1]*(1-w);
  }
  function surface(x,z,y=ground(x,z)) {
    if(y<=0)return 'water';
    const i=indexAt(x),h=c.holes[i],u=x-h.tee[0],t=startZ-z;
    if(ellipse(c.greens[i],x,z)<1)return 'green';
    if(u*u+t*t<49)return 'tee';
    if(abs(u)<100)for(let j=i*4;j<i*4+4;j++)if(ellipse(c.sand[j],x,z)<1)return 'sand';
    const d=abs(u-line(h,t));
    if(t>=-6 && t<h.length && d<21+3*sin(t*.036)+3*cos(t*.013))return 'fairway';
    const woods=noise(x/95,z/107)+.43*noise(x/43,z/32);
    if(d<36&&t>-25&&t<h.length+29)return 'rough';
    if(c.id==='central'&&x>1280)return woods>.52 && y<120?'deepRough':'rock';
    if(y>335+woods*116 || y<2)return 'rock';
    return woods>.21?'jungle':woods>-.23?'deepRough':'rough';
  }
  return {ground,surface,tiles};
}

// Lightweight shared sampling of the same sculpted golf mountain field.
// Consumers that render only a backdrop need not allocate the entire golf tile grid.
export function sampleMountainHeight(course,x,z){return carve(course,x,z);}
