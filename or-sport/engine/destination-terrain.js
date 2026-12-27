// Original scenery around the existing georeferenced tee and pin positions.
const {sin,cos,hypot,min,max,abs,exp}=Math;
const clamp=t=>max(0,min(t,1));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const oval=(x,z,a,b,w,d)=>(1-hypot((x-a)/w,(z-b)/d))*min(w,d);
const inOval=(x,z,[a,b,w,d])=>hypot((x-a)/w,(z-b)/d)<1;

const settings={
  maldives:{description:'珊瑚淺灘 · 白沙環礁 · 水上別墅',weather:['sun','wind','sunset','cloud','rain']},
};

export function dressCourse(c){
  if(c.regional){
    const water={giza:0x357e80,colosseum:0x517868,etoile:0x367c88,pyramid:0x427c8a,forbidden:0x4e817e,mutianyu:0x486663,iceland:0x276578,newyork:0x395c74,detroit:0x2b7782,heping:0x27798a,taipei:0x529493,taroko:0x387e94,penghu:0x1ca6a9,hongkong:0x277986,ginza:0x46788a};
    const coast={london:0x4e716e,capetown:0x257984,lasvegas:0x287880,macau:0x4e8b8b,
      tainan:0x438279,kaohsiung:0x286c80,chongqing:0x48645d,miami:0x13acc1};
    const lake=c.lake;
    return {...c,designed:true,water:coast[c.id]??water[c.id],waterLevel:lake?.level??0,
      waterAreas:lake?[[lake.x,lake.z,lake.rx,lake.rz]]:c.waterAreas,sky:0x99cbe4,
      weather:c.tokyo?['sun','sunset','night','cloud']:c.weather};
  }
  const settingsForCourse=settings[c.id];
  if(!settingsForCourse)return c;
  return {...c,...settingsForCourse,designed:true};
}

export function routeDistance(c,x,z){
  let d=Infinity;
  for(const h of c.holes){
    const a=x-h.tee[0],b=z-h.tee[1],u=h.cup[0]-h.tee[0],v=h.cup[1]-h.tee[1];
    const k=clamp((a*u+b*v)/(u*u+v*v));
    d=min(d,hypot(a-u*k,b-v*k));
  }
  return d;
}

// Positive inland, negative offshore. Low cays surround a sheltered lagoon.
function atoll(x,z,d){
  const r=hypot(x,z),a=Math.atan2(z,x),wave=sin(x*.054+z*.017)*5+cos(z*.09)*2;
  const shell=196-r+14*sin(5*a)+16*cos(3*a)+wave;
  const cay=32-abs(r-535-45*sin(a*4)-21*cos(7*a))+26*sin(9*a)+wave;
  const shore=max(min(shell,-oval(x,z,110,-49,82,95)+wave,
    -oval(x,z,-131,113,70,60)+wave,-oval(x,z,-45,-16,29,31)+wave*.43),cay);
  return max(shore,24-d);
}

// Keelung's exposed headlands, a sheltered fishing basin and tidal channels.
function cape(x,z,d){
  const cut=6*sin(x*.072+z*.024)+3*cos(z*.12)+13*sin(z*.037-x*.031);
  const island=max(oval(x,z,37,-222,369,278),oval(x,z,-126,23,183,140));
  const mainland=z-369-33*sin(x*.019)-69*cos(x*.009);
  const port=max(mainland,oval(x,z,-32,316,119,180),oval(x,z,393,405,253,124));
  const strait=min(max(island,port),-oval(x,z,69,124,73,144),-oval(x,z,-272,-162,182,95),-oval(x,z,197,35,142,206));
  const cliffs=max(oval(x,z,455,-348,61,133),oval(x,z,-524,-133,114,65),oval(x,z,53,-643,68,47));
  return max(max(strait,cliffs)+cut,23-d);
}

export function destinationSurface(c,regions,sample){
  const city=c.id==='ginza',tropical=c.id==='maldives',shore=tropical?atoll:cape;
  const pads=c.holes.flatMap(h=>[{p:h.tee,r:8},{p:h.cup,r:city?13:18,green:true}]);
  function altitude(x,z){
    const measured=sample?.(x,z);
    if(c.tokyo)return 0;
    if(city)return Number.isFinite(measured)?measured:.3*sin(x*.009+z*.012);
    const d=routeDistance(c,x,z),land=shore(x,z,d);
    if(land<=0)return c.waterLevel-2*smooth(0,6,-land);
    const ripple=sin(x*.039+z*.02)*cos(z*.056-x*.015);
    let y;
    if(tropical){
      const dune=exp(-((x+50)**2+(z-140)**2)/1280);
      y=1.9+1.05*ripple+5.9*dune+.63*sin(x*.07)+.55*cos(z*.079);
      if(Number.isFinite(measured))y+=min(2,max(0,measured))*.33;
      y=mix(mix(c.waterLevel,.35,smooth(0,5,land)),max(.9,y),smooth(0,22,land));
    }else{
      const bluff=exp(-(((x-8)/265)**2+((z+332)/143)**2));
      const hills=exp(-(((x-119)/243)**2+((z-40)/190)**2));
      const relief=5+74*bluff+31*hills+smooth(475,992,z)*(110+70*sin(x*.01)+23*cos(z*.031));
      const coast=smooth(22,86,d)*(11+7*ripple+5*sin(z*.061));
      y=relief+coast+3*ripple;
      if(Number.isFinite(measured))y=mix(y,max(2,measured),.32);
      // The two starts share high ground with the return from the harbour.
      const route=9+54*smooth(174,-405,z)+10*exp(-(((z-249)/84)**2))+ripple*1.25;
      y=mix(route,y,smooth(15,94,d));
      y=mix(mix(c.waterLevel,1.6,smooth(0,5,land)),max(2,y),smooth(0,18,land));
    }
    return y;
  }
  for(const pad of pads)pad.y=altitude(...pad.p);
  function ground(x,z){
    let y=altitude(x,z);
    if(!city&&y<=c.waterLevel)return y;
    for(const pad of pads){
      const dx=x-pad.p[0],dz=z-pad.p[1],r=hypot(dx,dz);
      if(r<pad.r+10)y=mix(pad.y+(pad.green?.012*dx+.009*dz:0),y,smooth(pad.r*.95,pad.r+10,r));
    }
    for(const [u,v,w,l] of c.sand){
      if(abs(u-x)<w&&abs(v-z)<l)y-=.51*(1-smooth(.1,1,hypot((x-u)/w,(z-v)/l)));
    }
    return y;
  }
  function surface(x,z){
    if(c.greens.some(q=>inOval(x,z,q)))return 'green';
    if(c.holes.some(h=>hypot(x-h.tee[0],z-h.tee[1])<6))return 'tee';
    const d=routeDistance(c,x,z);
    if(city){
      if(d<12)return 'fairway';
      return regions.at(x,z)==='rough'?'rough':'street';
    }
    const land=shore(x,z,d);
    if(land<=0)return 'water';
    if(c.sand.some(q=>inOval(x,z,q)))return 'sand';
    if(d<15+2.5*sin(z*.057+x*.044))return 'fairway';
    if(land<(tropical?16:10))return tropical?'sand':'rock';
    if(d<26)return 'rough';
    const kind=regions.at(x,z);
    if(['jungle','rough','rock','sand'].includes(kind))return kind;
    const line=sin(x*.037-z*.018)+cos(z*.041+x*.012);
    return line>.63?'jungle':line>-.18?'deepRough':'rough';
  }
  return {surface,ground,regions};
}
