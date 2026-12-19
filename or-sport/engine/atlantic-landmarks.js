// The prisms below use the regional renderer's own wall and roof footprints.
// The larger sculpture meshes are also their own swept-ball collision shells.
import {project} from './world-sites.js?v=200';
import {structure} from './bridge.js?v=191';
import {sculptCollider} from './sculpt-collision.js?v=191';
const {PI,cos,sin,hypot}=Math;
const ivory=0xe1d8bd,brass=0xb08042,steel=0x496070,slate=0x353e45,brick=0x964f37;
const glass={style:4,wallColor:0x8eacbd,roofColor:steel};
const stone={style:0,wallColor:0xe1d3b9,roofColor:0x948771};

function fountain(s,large){
  const r=large?16:8;
  s.drum(0,0,r,-3,3.87,ivory);
  s.drum(0,0,r-.52,.87,.08,0x59a9b3);
  for(let j=0;j<3;j++){
    const base=.95+2.11*j;
    s.drum(0,0,r*(.2-.047*j),base,1.83,large?ivory:0x49706a);
    s.drum(0,0,r*(.36-.09*j),base+1.83,.28,large?ivory:0x49655a);
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6,x=cos(a)*r*.82,z=sin(a)*r*.82;
    s.drum(x,z,.55,.95,.51,brass);
    s.oval(x,z,1.65,.4,.41,.42,ivory);
  }
  if(!large){
    s.oval(0,0,8.49,.48,.41,1.24,0x416963);
    s.oval(0,0,9.92,.32,.32,.34,0x416963);
    for(const sign of [-1,1])s.oval(sign*.89,0,9,.97,.18,.47,0x416963);
  }
}

function manhattan(site){
  fountain(site('貝塞斯達噴泉',40.774315,-73.970825,14),false);
  const circle=site('哥倫布紀念柱',40.768116,-73.982135,10);
  circle.drum(0,0,5,-2,4,ivory);circle.drum(0,0,2.7,2,3,brass);
  circle.drum(0,0,1.24,5,14,ivory);circle.drum(0,0,1.94,19,.7,brass);
  circle.oval(0,0,21.15,.67,.69,1.62,ivory);
  // Screens face across Broadway. Projecting frames surround each panel.
  for(const side of [-1,1]){
    for(let k=0;k<3;k++){
      const tower=site('時代廣場劇院街',40.75866-k*.00062,-73.98507+side*.00059-(side<0?k*.00032:0),36);
      const h=62+k*17+(side===1?21:0);
      tower.box(0,0,28,35,-6,h+6,null,glass);
      tower.box(0,0,23,29,h,11,null,stone);
      tower.box(0,0,23.4,29.4,h+11,.63,steel,{parapet:.94});
      for(let j=0;j<3;j++){
        const u=-side*14.52,v=5+j*15;
        tower.box(u,0,1.2,32,v,14.78,slate);
        tower.plaque(u-side*.71,0,30.92,v+.68,13.4,[7,1,3,2,4,0][(j+k+(side>0?3:0))%6],true);
      }
    }
  }
  const steps=site('時代廣場紅階梯',40.75887,-73.98515,17);
  for(let i=0;i<19;i++)steps.box(0,5-i*.76,14,.77,-2,2.26+i*.26,0xba2828);
  const empire=site('帝國大廈',40.74846,-73.98631,52);
  for(const [y,w,d,h] of [[-6,62,53,41],[35,54,45,36],[71,48,37,31],[102,41,32,155],[257,37,28,42],[299,31,24,22]]){
    empire.box(0,0,w,d,y,h,null,stone);
    empire.box(0,0,w+.64,d+.64,y+h-.8,1.14,ivory);
    for(const sign of [-1,1])for(let i=-4;i<=4;i++){
      empire.box(i*w/10,sign*d*.5,.67,.96,y,h,0xcbb898);
      empire.box(sign*w*.5,i*d/10,.96,.68,y,h,0xcbb898);
    }
  }
  for(const [y,r,h] of [[321,11,11],[332,8,14],[346,6,17],[363,2,19],[382,.82,61]]){
    empire.drum(0,0,r,y,h,y>365?0x9c9b96:ivory);
  }
  const flat=site('熨斗大廈',40.741,-73.98989,41);
  for(const [j,y] of [-3,14,68].entries()){
    const p=[-16,-32,14,25,-18,29];
    flat.add(p,y,[17,54,17][j],null,stone);
    flat.add(p.map(n=>n*1.06),[13,67,84][j],1.28,ivory);
  }
  const arch=site('華盛頓廣場拱門',40.7311,-73.99759,14);
  for(const sign of [-1,1]){
    arch.box(sign*6.75,0,4.1,5.3,-2,18,ivory);
    for(const y of [1,11,15.4])arch.box(sign*6.75,0,4.7,5.8,y,.55,0xcfbd97);
    for(let i=0;i<12;i++){
      const width=4.82-Math.sqrt(4.82**2-((i+.5)*.4)**2);
      arch.box(sign*(4.82-width/2),0,width,5,11.2+i*.4,.41,ivory);
    }
  }
  arch.box(0,0,17.55,5.52,16,6,ivory);
  arch.box(0,0,18.43,5.97,21.9,1,0xc0b192);
  arch.box(0,0,17.4,5.48,22.9,.47,ivory);
  const wtc=site('世界貿易中心一號樓',40.712743,-74.01338,55);
  wtc.box(0,0,61,61,-5,63,steel);
  for(let i=0;i<25;i++)wtc.box(0,-30.6+i*2.55,61.5,.38,1,56,0x8d9faa);
  wtc.drum(0,0,6,417,12,steel);wtc.drum(0,0,2.55,429,76,0x96999b);
  wtc.drum(0,0,1.2,505,36,ivory);
}

function motorCity(site){
  fountain(site('詹姆斯史考特紀念噴泉',42.33503,-82.99932,23),true);
  const tower=site('文藝復興中心',42.328989,-83.039767,99);
  // Lower podium and circular winter garden connect the five drums.
  tower.drum(0,0,86,-6,12,0xa8a6a1);
  tower.drum(0,0,81,6,4.2,steel);
  tower.drum(0,0,81.4,10.2,.6,0xd5d5cc);
  tower.drum(0,0,76,10.8,1,0x848684);
  tower.drum(11,46,26,11.8,9,0x487485);
  for(let i=0;i<8;i++)tower.drum(11,46,26-3*i,20.8+i*.76,.77,0x87b4c5);
  for(const [x,z,r,h] of [[0,0,23,222],[-60,-20,18,159],[17,-65,18,159],[64,17,18,159],[-18,62,18,159]]){
    tower.drum(x,z,r,-5,h+5,0x294350);
    for(let y=9;y<h-3;y+=6.3)tower.drum(x,z,r+.15,y,.64,0x668392);
    for(let j=0;j<16;j++){
      const a=PI*j/8;
      tower.rotated(x+cos(a)*r,z+sin(a)*r,.54,.6,0,h,a,0x79909a);
    }
    tower.drum(x,z,r+.58,h-2.1,2.4,0xb4b9b3);
    tower.drum(x,z,r*.84,h+.3,4.3,slate);
  }
  tower.plaque(0,23.3,23,192,8,0);
  const hall=site('密西根中央車站',42.328763,-83.07771,85);
  hall.box(0,0,98,42,-4,74,null,stone);
  hall.box(0,0,100,43,69,2.56,ivory,{parapet:1.1});
  hall.box(0,-24,111,21,-4,25,0xc4ae88);
  for(let j=-5;j<=5;j++){
    hall.box(9.55*j,-34.56,6.35,.31,1,14.24,0x3e494c);
    for(const k of [-1,1])hall.drum(9.55*j+k*3.62,-35,.53,-2,18.71,ivory);
    hall.box(9.55*j,-35.18,9.51,1.49,16.71,.8,ivory);
  }
  hall.plaque(0,-34.81,27,17.94,2.83,5);
  const fox=site('福克斯劇院',42.33888,-83.05576,24);
  fox.box(0,0,30,37,-4,44,null,{...stone,style:1});
  fox.box(15.7,0,1.83,7.7,7.92,27,brick);
  for(const dz of [-3.6,3.6])fox.box(16.69,dz,.47,.44,8.1,26.62,brass);
  fox.plaque(16.78,0,6.6,12,17,4,true);
  fox.box(17,0,5.5,22,5,1.25,brass);fox.plaque(19.8,0,21.4,5.05,1.16,4,true);
  const field=site('福特球場',42.33957,-83.04581,120);
  field.box(0,0,174,123,-4,28,brick);
  for(let i=-7;i<=7;i++){
    const y=24+16*(1-(i/8)**2);
    field.box(i*11.6,0,11.62,126,23,y-23,i%3===0?0x9ebac2:0xbcbfc0);
    field.box(i*11.6,0,.45,126,y,.41,ivory);
  }
  for(const z of [-62,62]){
    field.box(0,z,174,1,7,13,steel);
    for(let k=-8;k<=8;k++)field.box(k*10,z,1.5,2,-4,27,ivory);
  }
  field.plaque(0,63.17,38,8.3,10,0);
}

function southCoast(site){
  const farm=site('斯科加草頂村',63.52674,-19.49331,39);
  for(let j=-2;j<=2;j++){
    const x=j*9.3,z=3*Math.abs(j);
    farm.box(x,z,8.5,12,-4,7,0xe2d7bf);
    for(let k=0;k<9;k++)farm.box(x,z,9.18-k*.97,13,3+k*.34,.37,k%2?0x708337:0x657431);
    farm.box(x,z+6.06,1.75,.17,0,2.45,slate);
    for(const sign of [-1,1])farm.insetWindow(x+sign*2.5,z+6,1.18,.89,1.22,steel);
  }
  const beacon=site('迪霍拉里燈塔',63.402245,-19.13057,24);
  beacon.box(0,0,11,11,-5,19,ivory);
  beacon.box(0,0,12.7,12.7,14,.87,slate,{parapet:1.16});
  beacon.drum(0,0,3.6,14.87,3.4,0x436469);
  beacon.drum(0,0,4.15,18.27,.65,0xbb3921);
  for(let j=0;j<6;j++)beacon.drum(0,0,4-j*.58,18.92+j*.39,.4,0x9e3422);
  for(const z of [-5.57,5.57])for(const y of [3,7,11])beacon.box(0,z,1.76,.16,y,1.76,slate);
  const church=site('維克紅頂教堂',63.42052,-19.002871,22);
  church.box(0,0,13,23,-4,11,0xf4f2e7);
  for(let i=0;i<14;i++)church.box(0,0,14.7-i*1.03,24,7+.4*i,.41,0xa82521);
  church.box(0,11.9,5.4,5.8,-4,18.94,0xf8f2de);
  for(let j=0;j<17;j++)church.box(0,11.9,6-j*.34,6-j*.34,14.94+j*.51,.52,0xa13222);
  church.box(0,11.9,.18,.18,23.52,2.1,slate);
  church.box(0,11.9,1.56,.18,24.87,.18,slate);
  church.box(0,14.88,2.25,.18,0,3.43,0x693427);
  for(const side of [-1,1])for(let i=-2;i<=2;i++)church.insetWindow(side*6.5,3.61*i,1.53,2,3.26,steel,ivory,true,side);
}

export function atlanticSites(c,create){
  const site=(name,lat,lon,r)=>create(name,project(c,lat,lon),r);
  if(c.id==='newyork')manhattan(site);
  if(c.id==='detroit')motorCity(site);
  if(c.id==='iceland')southCoast(site);
}

// Loft successive horizontal rings. Sloping faces, caps, beams and gaps are
// identical for rendering, landing queries and camera/ball sweeps.
function solid(name,x,y,z,build,cell=6){
  const mesh=structure(name,0,0,0);
  function loft(rings,colors,caps=true){
    const n=rings[0].length;
    for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
      const k=(i+1)%n,a=rings[j-1],b=rings[j];
      mesh.quad(a[i],b[i],b[k],a[k],colors[(i+3*j)%colors.length]);
    }
    if(!caps)return;
    for(const end of [rings[0],rings.at(-1)])for(let i=1;i<n-1;i++){
      mesh.quad(end[0],end[i],end[i+1],end[0],colors[0]);
    }
  }
  function ring(u,h,v,w,d,n=8,rotation=0){
    return Array.from({length:n},(_,i)=>{
      const a=rotation+i*2*PI/n;
      return [u+w*cos(a),h,v+d*sin(a)];
    });
  }
  build({...mesh,loft,ring});
  return sculptCollider(mesh.finish(),x,y,z,cell);
}

function glacier({loft,ring}){
  const blue=[0xb9dbe8,0x749fba,0xdce9ef,0x95c2d8,0xe6f4f9];
  for(let i=-9;i<=9;i++)for(let k=0;k<5;k++){
    const x=19*i+k*10,z=-31*k+7*cos(6*k+i)+Math.abs(i)*3;
    const a=sin(7.37*i-3.7*k),b=cos(4.2*i+13.4*k);
    const h=20+13*k+14*sin(i*13.37+2.61*k);
    const crest=ring(x+6*b,h,z-3,8+3*a,12+5*b,6,a);
    crest.forEach((p,j)=>{p[1]+=6*cos(j+i+2*k)});
    loft([ring(x,-29,z,18,28,6,a),ring(x+4*a,h*.62,z+4*b,14,21,6,a+.29),crest],blue);
    const shard=ring(x+4*b,h*.77,z+14,4,8,6,b);
    loft([ring(x,-20,z+19,11,17,6,b+.23),shard],blue);
  }
}

function waterfall({loft,ring,quad}){
  // Buttresses fan out from the lip into talus. The central water sheet
  // shares vertices along each seam so sky cannot show between the falls.
  const rock=[0x575452,0x68605a,0x41484a,0x514e49,0x454444,0x776e5f];
  const moss=[0x768038,0x98a54e,0x536532,0x677736];
  for(let i=-18;i<=18;i++){
    const a=Math.abs(i),x=i*6.5,z=1+5*sin(i*3.5)+.09*i*i;
    const h=a<3?60:65+4*sin(i*1.8)+5*cos(i*4)-.051*i*i;
    const v=a<3?-8:z;
    const shoulder=ring(x,h-3,v,9,16,7,i);
    loft([ring(x,-16,v+7,14,24,7,i),ring(x+3*sin(i*7),h*(.28+.13*sin(i*6)),v+3,11,19,7,i+.22),
      ring(x-1,h*(.69+.14*cos(i*2)),v-1,9,17,7,i-.13),shoulder],rock);
    loft([shoulder,ring(x,h,v-2,9.5,16,7,i),ring(x+1,h+2,v-9,6,10,7,i)],moss);
    if(a<4)continue;
    const base=ring(x,-9,v+12,16,20,7,i),y=7+4*cos(i*6.89);
    const edge=ring(x+1,y,v+10,13,17,7,i);
    loft([base,edge],rock);
    loft([edge,ring(x,y+10,v-1,11,11,7,i)],moss);
    for(let j=0;j<4;j++){
      const u=x+3*cos(i*6.43+j),w=v+24+5*sin(i*8+j*2.41);
      const r=2.7+2*sin(i*3+j*7.5);
      loft([ring(u,-6,w,r*2,r*1.6,6,j),ring(u+1,r,w,r,r*.7,6,j+.32)],j===2?moss:rock);
    }
  }
  const foam=[0xc5e7ee,0xa1cddd,0xf2f6ef,0xe1eef0,0xb1d1d9];
  function at(i,j){
    const t=j/12;
    return [i*.86*(1+.24*t),62-67*t*t+.34*cos(6*i),12+24*t+sin(4*i)*1.08];
  }
  for(let i=-17;i<17;i++){
    for(let j=0;j<12;j++)quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),foam[(i+17+Math.floor((j+2*sin(i*6.7)+2)/6))%5]);
    const x=i;
    loft([ring(x,-3,38,5,9,7),ring(x,2+1.7*cos(i*7),36,2,5,7)],foam);
  }
}

function basalt({loft,ring}){
  const rock=[0x383d41,0x4b5159,0x656467,0x292f38,0x505355];
  for(let i=-17;i<=17;i++)for(let j=0;j<4;j++){
    const x=i*2.9+(j%2)*1.45,z=j*2.6;
    if(Math.abs(i)<3&&j>0)continue;
    const h=5+(4-j)*4+5*cos(i*.47)+4*sin(i*3.78+j*.13);
    loft([ring(x,-7,z,1.74,1.74,6,PI/6),ring(x,h,z,1.74,1.74,6,PI/6)],rock);
  }
}
function arch({loft,ring,beam}){
  const rock=[0x493e37,0x6e6451,0x393735,0x514b40];
  for(const s of [-1,1])loft([ring(49*s,-12,0,29,33,9),ring(44*s,48,0,20,22,9),ring(39*s,62,0,16,18,9)],rock);
  for(let j=-5;j<=5;j++){
    const x=j*8,base=49-.01*x*x;
    beam([x,base,0],[x,63+3*cos(j*3),0],9.1,33,rock[(5+j)%4]);
    beam([x,63+3*cos(j*3),0],[x,66+3*cos(j*3),0],9.1,33,0x738042);
  }
}
function wreck({beam,quad}){
  const skin=0xc5c3b9;
  const point=(x,j)=>[x,1.63+1.7*cos(j*PI/8),1.67*sin(j*PI/8)];
  for(let i=-8;i<=8;i++){
    for(let j=0;j<16;j++){
      if((j===3||j===12)&&i%2===0||i===-8&&j<4)continue;
      quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),i%2?skin:0xb2b4b4);
    }
  }
  for(const side of [-1,1])beam([1,1,side],[0,.53,side*6.8],3.4,.43,skin);
  beam([8,1.56,0],[11,1.11,0],2.86,1.95,0x8a8885);
}

function freedomTower({loft}){
  // A square base narrows to the rotated square at the crown.
  const outline=(y,s,t)=>[[t,y,-s],[s,y,-t],[s,y,t],[t,y,s],[-t,y,s],[-s,y,t],[-s,y,-t],[-t,y,-s]];
  const colors=[0x65889d,0xacc4cf,0x56798b,0x87a6bc];
  for(let i=0;i<60;i++){
    const r=30.42-i*.47,h=58+i*6;
    loft([outline(h,30.5,r),outline(h+5.7,30.5,r-.45)],colors,false);
    loft([outline(h+5.7,30.5,r-.45),outline(h+6,30.5,r-.47)],[0x657785],i===59);
  }
}
function ambassador({beam}){
  const teal=0x427581;
  const p=(s,x,y)=>[.493*s+.87*x,y,.87*s-.493*x];
  const road=s=>44+8*cos(s*PI/930),cable=s=>58+61*(s/282)**2;
  for(const side of [-1,1]){
    for(const s of [-282,282]){
      beam(p(s,12*side,-8),p(s,12*side,120),4.55,4.55,teal);
      for(let j=0;j<4;j++){
        const h=54+15*j;
        beam(p(s,side*12,h),p(s,-side*12,h+15),1.14,1.14,teal);
      }
      beam(p(s,12*side,119),p(649*Math.sign(s),12*side,33),1.24,1.25,teal);
    }
    for(let s=-282;s<282;s+=12){
      beam(p(s,12*side,cable(s)),p(s+12,12*side,cable(s+12)),1.15,1.16,teal);
      beam(p(s,12*side,road(s)),p(s,12*side,cable(s)),.39,.4,teal);
    }
  }
  for(const s of [-282,282])beam(p(s,-13,116),p(s,13,116),4.24,4.24,teal);
  for(let s=-870;s<870;s+=15){
    beam(p(s,0,road(s)),p(s+15,0,road(s+15)),24,3.2,slate);
    for(const side of [-1,1]){
      beam(p(s,12*side,road(s)),p(s+15,12*side,road(s+15)),.7,6.8,teal);
      if(Math.abs(s)>315&&s%105===0)beam(p(s,10*side,-8),p(s,10*side,road(s)),3.2,3.2,steel);
    }
  }
}

export function atlanticStructures(c,ground,structures){
  function place(name,lat,lon,build,cell,base){
    const [x,z]=project(c,lat,lon);
    structures.push(solid(name,x,base??ground(x,z),z,build,cell));
  }
  if(c.id==='newyork')place('世貿一號樓玻璃塔身',40.712743,-74.01338,freedomTower,14);
  if(c.id==='detroit')place('大使橋',42.31185,-83.07399,ambassador,24,0);
  if(c.id==='iceland'){
    place('斯科加瀑布',63.532104,-19.511292,waterfall,8,31);
    place('索爾黑馬冰舌',63.53211,-19.3706,glacier,14);
    place('飛機殘骸',63.45912,-19.36503,wreck,2);
    place('迪霍拉里海拱',63.398833,-19.12663,arch,12,0);
    place('玄武岩柱',63.40471,-19.04642,basalt,5);
    for(let i=0;i<3;i++){
      place('雷尼斯海蝕柱',63.401-i*.00052,-19.043+i*.00139,({loft,ring})=>{
        const h=[55,39,64][i];
        loft([ring(0,-12,0,18,15),ring(3,14,2,10,8),ring(-2,h,0,2,2)],[0x494648,0x393a3d,0x343633]);
      },8,0);
    }
  }
}
