// Landmark shells and their collision triangles are generated together.
// All dimensions are metres, relative to the site's projected ground point.
import {project} from './world-sites.js?v=201';
import {solid} from './scenery-solid.js?v=201';
const {PI,cos,sin,hypot,abs,max,min,sqrt}=Math;
const stone=0xe2ceb0,ivory=0xf2dfb9,shade=0x987259,brick=0xa2412d,gold=0xd99025,slate=0x475363;
const limestone={style:0,wallColor:0xeed3b0,roofColor:slate};

// The outer ring has a broken upper arcade. Keep one vaulted passage open
// towards the first turn on Via dei Fori Imperiali.
function arena({beam,join}){
  const n=68,span=2*PI/n;
  function point(a,r,y){
    const u=(93+r)*cos(a),v=(78+r)*sin(a);
    return [u*.891+v*.454,y,-u*.454+v*.891];
  }
  for(let i=0;i<n;i++){
    const a=span*i;
    if(cos(a+1.84)>.933)continue;
    const section=(u,v,back,front,y,h,tone)=>{
      const row=t=>[point(t,back,y),point(t,front,y),point(t,front,h),point(t,back,h)];
      join(row(a+u*span),row(a+v*span),tone);
    };
    const levels=sin(a-.5)<-.05?3:i%13<2?1:2;
    for(let j=0;j<levels;j++){
      const base=j*12.8;
      section(-.16,.16,-6,0,j?base:-10,base+12,stone);
      section(-.065,.065,-.5,.57,base,base+11.8,ivory);
      section(-.02,1.02,-6,.78,base+11.8,base+12.8,ivory);
      for(let k=0;k<8;k++){
        const angle=t=>PI*(k+t)/8;
        const arc=(t,r)=>point(a+(.5+.34*cos(angle(t)))*span,r,base+8.1+3.7*sin(angle(t)));
        const row=t=>[arc(t,0),arc(t,-6),point(a+(.5+.34*cos(angle(t)))*span,-6,base+12),
          point(a+(.5+.34*cos(angle(t)))*span,0,base+12)];
        join(row(0),row(1),k%2?0xd9bd99:0xe6c69d);
      }
    }
    if(levels===3){
      section(0,1,-6,0,38.4,46.7,0xc59f79);
      section(.04,.17,-.1,.48,38.4,46.7,stone);
      section(0,1,-6,.8,46.7,48,ivory);
      if(i%2===0)section(.36,.64,-.2,.15,41,44,shade);
    }
    for(let k=0;k<13;k++){
      const r=-43+k*2.75;
      section(0,1,r,r+2.75,-8,2+k*1.29,k%4===0?0xc49c79:0xd0b291);
    }
    if(i%3===0)beam(point(a,-43,2.2),point(a,-10,17.8),1.4,.86,stone);
  }
}

function domed(s,r,h,roof){
  s.drum(0,0,r,-7,h+7,stone);
  for(let i=0;i<14;i++){
    const radius=r*sqrt(1-(i/14)**2);
    s.drum(0,0,radius,h+r*i/14,r/14+.04,i===0?ivory:roof);
  }
  s.drum(0,0,r*.19,h+r,3.7,ivory);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    s.drum(r*cos(a),r*sin(a),r*.04,-4,h+4,ivory);
  }
}

function rome(site){
  const forum=site('圖拉真柱',41.89583,12.48431,13);
  forum.box(0,0,8,8,-5,11,shade);
  forum.drum(0,0,2.2,6,29,stone);
  for(let i=0;i<21;i++)forum.drum(0,0,2.31,6+i*1.38,.22,ivory);
  forum.drum(0,0,3,35,1.1,stone);
  forum.oval(0,0,38,.72,.85,2,0x46624e);
  const temple=site('萬神殿',41.89861,12.47687,37);
  domed(temple,22,20,0x8d8473);
  for(let i=0;i<8;i++){
    const x=4.25*(i-3.5);
    temple.drum(x,-25,.89,-3,18,0xc7ac8b);
    temple.box(x,-25,2.4,2.4,14,1,ivory);
  }
  for(let k=0;k<10;k++)temple.box(0,-23,35-3.3*k,8,15+k*.63,.64,stone);
  const basilica=site('聖彼得大教堂',41.90218,12.45393,112);
  basilica.box(0,0,145,96,-7,42,null,limestone);
  for(let i=-7;i<=7;i++)basilica.drum(73,i*6,1.18,0,36,ivory);
  basilica.box(72,0,6,100,35,5,stone);
  domed(basilica,31,93,0x7c908b);
  basilica.drum(0,0,3,127,8,0xb48848);
  const castle=site('聖天使堡',41.90307,12.46632,60);
  castle.drum(0,0,49,-5,27,shade);castle.drum(0,0,50,22,3,stone);
  castle.drum(0,0,32,25,11,0xb7805c);castle.box(0,0,23,28,36,9,null,limestone);
  for(let i=0;i<38;i++)castle.box(48*cos(i*PI/19),48*sin(i*PI/19),3.3,3.3,25,3,stone);
}

// Two intersecting vaulted passageways open under the solid belvedere.
function triumph(s){
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=a*14.04,z=b*7.58;
    s.box(x,z,15.3,7.88,-8,40,stone);
    for(const [y,h] of [[.1,1.4],[3,1],[19,1.1],[29,.9]])s.box(x,z,16.1,8.5,y,h,ivory);
    s.box(x,z+b*4,11,.5,5,12,0xb69e82);
    for(let k=-2;k<=2;k++){
      const y=6+abs(k)*1.1;
      s.oval(x+k*1.62,z+b*4.36,y+3,1.52,.75,3,0xdabe99);
      s.oval(x+k*1.62,z+b*4.44,y+6,.9,.7,.88,stone);
    }
    for(let i=0;i<18;i++){
      const t=(i+.5)/18,w=6.42*(1-sqrt(1-t*t)),d=3.72*(1-sqrt(1-t*t));
      s.box(a*(6.43-w/2),z,w,7.85,22.9+i*.39,.4,stone);
      s.box(x,b*(3.76-d/2),15.1,d,14+i*.24,.25,stone);
    }
    s.box(x,b*1.9,15.22,3.8,18.31,13.74,stone);
  }
  // Projecting limestone voussoirs frame both openings. Recessed stone
  // coffers follow the barrel vault down the passage.
  s.structures.push(solid('凱旋門拱券',s.x,s.y,s.z,({join,beam})=>{
    const polar=(a,r,z)=>[r*cos(a),22.9+r*sin(a),z];
    for(let i=0;i<29;i++){
      const a=(i+.03)*PI/29,b=(i+.97)*PI/29;
      for(const side of [-1,1]){
        const arch=t=>[polar(t,6.34,11.41*side),polar(t,7.37,11.41*side),
          polar(t,7.37,11.97*side),polar(t,6.34,11.97*side)];
        join(arch(a),arch(b),i===14?0xe6c598:i%2===0?ivory:0xe5d3b5);
      }
      if(i%2===0)beam(polar(a,6.37,-11.52),polar(a,6.37,11.52),.18,.15,shade);
      for(let k=-4;k<=4;k++)beam(polar(a,6.37,k*2.42),polar(b,6.37,k*2.42),.16,.15,shade);
    }
  },6));
  for(const side of [-1,1])for(const k of [-1,1]){
    s.box(side*6.93,k*11.6,1.12,.57,.2,22.85,ivory);
    s.box(side*7.2,k*11.6,2.1,.85,22.26,.64,stone);
  }
  s.box(0,0,43.42,23.06,29.89,18.6,stone);
  for(const y of [31.6,35.2,40.8,47.5])s.box(0,0,44.96,24.12,y,.81,ivory);
  for(let i=-10;i<=10;i++)for(const side of [-1,1]){
    s.box(i*1.98,side*11.63,.52,.48,41.5,5.98,ivory);
    s.oval(i*1.98,side*11.66,38,.7,.21,1.25,0xc3a986);
  }
  s.box(0,0,45,24.3,48.49,1.51,0xd6c3a3,{parapet:.68});
}

function montmartre(site){
  const theatre=site('加尼葉歌劇院',48.872,2.3316,85);
  theatre.box(0,0,102,96,-7,34,null,limestone);
  theatre.box(0,43,96,25,1,23,stone);
  for(let i=-8;i<=8;i++)theatre.drum(i*5.54,56,1.06,-3,27,ivory);
  for(let j=0;j<10;j++)theatre.drum(0,8,30*cos(j*.14),27+j*1.92,1.94,0x648379);
  for(const sign of [-1,1])theatre.oval(sign*40,44,28,2.4,2.4,4,gold);
  const church=site('蒙馬特聖心堂',48.88672,2.3431,61);
  church.box(0,0,54,67,-8,33,ivory);
  domed(church,18,60,0xf2eee4);
  for(const side of [-1,1])for(const z of [-24,24]){
    church.drum(side*19,z,8,17,23,stone);
    church.oval(side*19,z,40,8,8,10,ivory);
  }
  church.box(0,0,.71,.71,81,4,slate);
  church.box(0,0,3,.71,83.9,.62,slate);
}

function glassPyramid({quad,beam}){
  const half=17.7;
  for(let face=0;face<4;face++){
    const a=face*PI/2;
    function at(i,j){
      const u=(i-j)*half/12,v=(i+j)*half/12;
      return [cos(a)*u-sin(a)*v,21.6*(1-(i+j)/12),sin(a)*u+cos(a)*v];
    }
    for(let i=0;i<12;i++)for(let j=0;j<12-i;j++){
      const p=at(i,j),b=at(i+1,j),d=at(i,j+1);
      // The glazing sits behind intersecting external metal ribs.
      quad(p,b,i+j===11?d:at(i+1,j+1),d,[0x58869b,0x83b4c4,0x669cb0,0x75adba][(i*5+j+face)%4]);
      beam(p,b,.108,.13,ivory);beam(p,d,.108,.13,ivory);
    }
    beam(at(0,0),at(12,0),.32,.32,slate);
    beam(at(12,0),at(0,12),.62,.68,slate);
  }
}

function eiffel({beam,loft,ring}){
  const iron=0x805941,light=0xa47a56;
  const points=[[-10,59,9],[20,49,8],[57,31,6],[86,23,5],[116,17,4],[161,11.4,3.5],[206,7,2.4],[276,4,1.7]];
  for(const a of [-1,1])for(const b of [-1,1]){
    for(let i=1;i<points.length;i++){
      const [h,r,w]=points[i-1],[H,R,W]=points[i];
      const pos=(t,s,u)=>{
        const d=r+(R-r)*t,k=w+(W-w)*t;
        return [a*d+s*k,h+(H-h)*t,b*d+u*k];
      };
      for(const s of [-1,1])for(const u of [-1,1]){
        beam(pos(0,s,u),pos(1,s,u),w*.33,w*.33,iron);
        for(let j=0;j<4;j++){
          const A=pos(j/4,s,u),B=pos((j+1)/4,-s,u);
          beam(A,B,.53,.53,light);
          beam(A,pos((j+1)/4,s,-u),.54,.54,iron);
        }
      }
    }
    for(let i=0;i<12;i++){
      const p=j=>[a*j*3.8,54-31*(j/12)**2,b*(32+17*(j/12)**2)];
      beam(p(i),p(i+1),2.3,3.1,iron);
      beam(p(i),[a*i*3.1,57,b*31],.58,.55,light);
    }
  }
  for(const [y,w] of [[57,38],[115,21],[275,9]]){
    const square=h=>ring(0,h,0,w*1.414,w*1.414,4,PI/4);
    loft([square(y),square(y+4.5)],[iron,light]);
  }
  beam([0,279,0],[0,303,0],6,6,iron);
  beam([0,303,0],[0,330,0],1.7,1.7,slate);
}

function louvre(site){
  const palace=site('羅浮宮拿破崙庭院',48.86061,2.33764,165);
  // Continuous slate mansards, dormers and projecting limestone cornices.
  const wings=[];
  for(const [x,z,n] of [[0,94,7],[0,-94,5],[103,0,3]]){
    for(let i=-n;i<=n;i++){
      const pavilion=i%3===0,w=pavilion?25:22,h=pavilion?26:19;
      const u=x+i*22;
      palace.box(u,z,w,26,-7,h+7,null,limestone);
      wings.push({u,z,w,h,pavilion});
      for(const k of [-1,1]){
        palace.box(u,z+k*13.33,w,.93,h-.31,.6,stone);
        for(let a=-2;a<=2;a++)palace.box(u+a*4.6,z+k*13.18,.53,.79,-3,h+3,ivory);
      }
    }
  }
  palace.structures.push(solid('羅浮宮閣樓',palace.x,palace.y,palace.z,({loft,beam})=>{
    for(const {u,z,w,h,pavilion} of wings){
      const layer=(a,b,y)=>[[u-a,h+y,z-b],[u+a,h+y,z-b],[u+a,h+y,z+b],[u-a,h+y,z+b]];
      loft([layer(w/2+.43,13.87,0),layer(w/2-1.28,11.9,4.75),layer(w/2-2.9,7.1,6.72)],[slate,0x414e61,0x48556b]);
      for(const sign of [-1,1]){
        const v=z+sign*13.26;
        for(let j=-2;j<=2;j++){
          const x=u+j*4.11,y=h+.41;
          beam([x,y,v],[x,y+1.98,v],1.39,.85,0x2f3f52);
          for(const a of [-1,1]){
            beam([x+a*.79,y,v],[x+a*.79,y+2.17,v],.23,1.1,stone);
            beam([x+a*1.06,y+2.13,v],[x,y+2.94,v],.34,1.1,ivory);
          }
        }
        if(pavilion)for(const a of [-1,1]){
          const x=u+a*7.8;
          beam([x,h+5,z+sign*7],[x,h+8.42,z+sign*7],1.36,1.5,stone);
        }
      }
    }
  },11));
  const basilica=site('巴黎聖母院',48.85296,2.34978,68);
  basilica.box(0,0,114,44,-7,36,null,limestone);
  for(const sign of [-1,1]){
    basilica.box(-46,sign*15,21,16,20,48,null,limestone);
    for(let i=0;i<12;i++)basilica.box(8*i-26,24*sign,1.7,12,-6,32,stone);
  }
  for(let i=0;i<13;i++)basilica.box(0,0,113,35-2.5*i,29+i*1.18,1.2,slate);
  basilica.drum(16,0,1.15,44,51,slate);
  const invalides=site('榮軍院金頂',48.85504,2.31254,57);
  invalides.box(0,0,67,68,-6,41,null,limestone);
  domed(invalides,21,65,0xdba13e);
  invalides.drum(0,0,1.42,89,16,gold);
}

function hall(s,w,d,h){
  for(let i=0;i<3;i++)s.box(0,0,w+7-i*1.9,d+6-i*1.67,-9,10+i*1.13,ivory);
  s.box(0,0,w-5,d-4,3,h-3,0x983a25);
  // Terraced marble balustrades and deep painted eaves.
  for(const side of [-1,1]){
    for(let k=-7;k<=7;k++){
      if(abs(k)<2)continue;
      const u=k*(w+1)/14;
      s.box(u,side*(d/2+1),.42,.42,3.26,1.49,ivory);
      s.box(u,side*(d/2+1),.61,.61,4.75,.21,stone);
    }
    for(const a of [-1,1])s.box(a*(w+1)*.32,side*(d/2+1),w*.37,.28,4.26,.2,stone);
    s.box(0,side*(d/2+.12),w+1,.96,h-1.87,1.02,0x25655f);
    for(let k=-11;k<=11;k++)s.box(k*w/22,side*(d/2+.62),.48,1.26,h-1.77,.68,0x26506b);
  }
  const tile=0xe4a333;
  for(const side of [-1,1]){
    for(let i=-5;i<=5;i++){
      const u=i*(w-2)/10;
      s.drum(u,side*(d*.5-.48),.59,3,h-3,0xb5311f);
      s.box(u,side*(d*.5-.48),1.61,1.4,h-1.05,.97,0x367568);
      if(abs(i)<5)s.insetWindow(u,side*(d*.5-2),w/14,4,h-6,0x512723,gold,false,side);
    }
    s.box(0,d*.5*side,w+1,1.4,h-1,.44,0x334f63);
  }
  // A painted clerestory between the two tiers, and three marble stairs.
  s.box(0,0,w*.84,d*.57,h+1,5.3,0x932821);
  for(const side of [-1,1])for(let i=-1;i<=1;i++)for(let j=0;j<10;j++){
    s.box(w*.29*i,side*(d/2+6.9-j*.59),w*.115,.61,-4,4.32+j*.32,j%2?ivory:stone);
  }
  s.structures.push(solid('琉璃重簷',s.x,s.y,s.z,({quad,beam})=>{
    for(const [y,width,depth] of [[h,w+7,d+8],[h+6,w,d]]){
      // Curved hip roof. Each of the four hips meets its neighbour at
      // precisely the same upturned corner, including the underside.
      const n=16,levels=8,ridge=width*.33;
      function section(t){
        const x=width*.5*(1-t)+ridge*t,z=depth*.5*(1-t)+.26*t;
        const corners=[[-x,-z],[x,-z],[x,z],[-x,z]];
        const loop=[];
        for(let k=0;k<4;k++){
          const [u,v]=corners[k],[a,b]=corners[(k+1)%4];
          for(let j=0;j<n;j++){
            const f=j/n,wing=Math.pow(abs(2*f-1),5)*Math.pow(1-t,3);
            const rise=5.6*(.36*t+.64*t*t)+wing*1.7;
            loop.push([(u+(a-u)*f)*(1+.055*wing),y+rise,(v+(b-v)*f)*(1+.107*wing)]);
          }
        }
        return loop;
      }
      const under=([x,y,z])=>[x,y-.42,z];
      let prev=section(0);
      for(let k=1;k<=levels;k++){
        const row=section(k/levels);
        for(let i=0;i<row.length;i++){
          const j=(i+1)%row.length;
          quad(prev[i],row[i],row[j],prev[j],tile);
          quad(under(prev[j]),under(row[j]),under(row[i]),under(prev[i]),0x763a22);
          if(k===1)quad(prev[i],prev[j],under(prev[j]),under(prev[i]),gold);
          if(i%n===0)beam(prev[i],row[i],.56,.61,0xf4b843);
        }
        prev=row;
      }
      beam([-ridge,y+5.64,0],[ridge,y+5.64,0],1.03,.78,0xf0ac34);
      for(const sign of [-1,1]){
        beam([ridge*sign,y+5.64,0],[(ridge+.79)*sign,y+6.88,0],1.04,.86,0xda8e2b);
      }
    }
  },8));
}

function beijing(site){
  const throne=site('太和殿',39.92122,116.39718,54);
  hall(throne,62,33,15);
  // A projecting central eave carries the tee clear of the upper roof.
  // Both the player and the follow camera need a level patch behind the ball.
  for(let j=0;j<7;j++)throne.box(0,12.5,18-1.16*j,15-j*.61,16.3+j,1.01,gold);
  throne.box(0,12.5,11.1,11.2,23.31,.63,0xe3a437);
  hall(site('中和殿',39.92197,116.39715,29),25,25,12);
  hall(site('保和殿',39.92254,116.39712,41),58,28,13);
  for(const sign of [-1,1]){
    const side=site('太和門兩翼',39.91978,116.39727+sign*.00085,48);
    hall(side,63,18,10);
    side.box(0,0,94,12,-4,13,brick);
    const gate=site('午門雁翅樓',39.91756,116.39734+sign*.00086,62);
    gate.box(0,0,88,77,-7,18,brick);
    hall(gate,64,28,18);
  }
  hall(site('萬春亭',39.92916,116.39593,22),18,18,11);
  hall(site('鼓樓',39.94004,116.39661,44),48,31,26);
  hall(site('鐘樓',39.94419,116.39627,30),31,26,23);
  hall(site('雍和宮',39.94714,116.4165,42),46,28,14);
  const stupa=site('北海白塔',39.92564,116.38924,27);
  stupa.box(0,0,19,19,-7,17,ivory);
  stupa.oval(0,0,13,8,8,9,0xefe8d9);
  for(let i=0;i<12;i++)stupa.drum(0,0,4.6-i*.23,20+i,1.03,ivory);
  stupa.drum(0,0,3.2,32,1.7,gold);
  stupa.drum(0,0,.44,33,4,gold);
}

function watchtower(s,i){
  const wall=0x817970;
  s.box(0,0,17,17,-23,26,wall);
  s.box(0,0,17.6,17.6,3,.75,0xbbb09e);
  s.box(0,0,14,14,3.75,8.5,0x938875);
  for(const sign of [-1,1])for(let k=-1;k<=1;k++){
    for(const side of [true,false]){
      s.insetWindow(side?7*sign:k*4,side?k*4:7*sign,2.14,5.38,3.33,0x373333,0xb1a38a,side,sign);
    }
  }
  s.box(0,0,15,15,12.25,.8,0xa49885,{parapet:.7});
  for(let k=-3;k<=3;k++)for(const sign of [-1,1]){
    s.box(k*2.08,7.1*sign,1.13,.8,13,1.48,wall);
    s.box(7.1*sign,k*2.08,.8,1.13,13,1.48,wall);
  }
  if(i%2===0){
    s.box(0,0,8,8,13,3.2,wall);
    for(let k=0;k<8;k++)s.box(0,0,11-k,11-k,16.2+k*.42,.43,slate);
  }
}

export function heritageSites(c,create){
  const site=(name,lat,lon,r)=>create(name,project(c,lat,lon),r);
  switch(c.id){
    case 'colosseum':
      create('羅馬競技場',c.holes[0].tee,105);
      rome(site);break;
    case 'etoile':
      triumph(create('凱旋門',c.holes[0].tee,37));montmartre(site);break;
    case 'pyramid':
      louvre(site);break;
    case 'forbidden':
      beijing(site);break;
    case 'mutianyu':
      for(const [i,h] of c.holes.entries()){
        const p=h.at(48,i%2&&i!==7?21:-21);
        watchtower(create('長城敵樓',p,19),i);
      }
  }
}

// Build the parapets from the same sampled terrain as the ball. At tight
// corners omit blocks on the inside if they would close off the next leg.
function parapets(h,ground,laneAt){
  const [x,z]=h.tee;
  return solid(h.name,x,0,z,({join})=>{
    const n=Math.ceil(h.length/5);
    for(const side of [-1,1]){
      function section(d){
        const [u,v]=h.at(d),[a,b]=h.at(d-5),[e,f]=h.at(d+5);
        const len=hypot(e-a,f-b)||1;
        const dx=(f-b)/len*side,dz=(a-e)/len*side;
        const off=6.7+8*max(0,1-min(d,h.length-d)/33);
        const X=u+dx*off,Z=v+dz*off;
        const y=max(ground(X,Z),ground(u,v)-.35);
        const point=(k,rise)=>[X+dx*k-x,y+rise,Z+dz*k-z];
        return {X,Z,row:(base,top)=>[point(0,base),point(1.16,base),point(1.16,top),point(0,top)]};
      }
      let a=section(0);
      for(let j=0;j<n;j++){
        const b=section((j+1)*h.length/n);
        const distance=t=>laneAt(a.X+(b.X-a.X)*t,a.Z+(b.Z-a.Z)*t)?.d??0;
        if(min(distance(0),distance(.25),distance(.5),distance(.75),distance(1))>5.96){
          join(a.row(-13,.88),b.row(-13,.88),j%3===0?0x807568:0x998b79);
          const start=a.row(.88,1.82),end=b.row(.88,1.82);
          const sample=t=>start.map((p,i)=>p.map((u,k)=>u+(end[i][k]-u)*t));
          join(start,sample(.29),0xa09380);
          join(sample(.5),sample(.79),0x988b77);
        }
        a=b;
      }
    }
  },14);
}

export function heritageStructures(c,ground,structures,laneAt){
  const place=(name,[x,z],build,cell)=>structures.push(solid(name,x,ground(x,z),z,build,cell));
  if(c.id==='colosseum')place('羅馬競技場拱廊',c.holes[0].tee,arena,10);
  if(c.id==='pyramid'){
    place('玻璃金字塔',project(c,48.86061,2.33764),glassPyramid,5);
    place('艾菲爾鐵塔',project(c,48.85832,2.29449),eiffel,12);
  }
  if(c.rampart)for(const h of c.holes)structures.push(parapets(h,ground,laneAt));
}
