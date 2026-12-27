// Las Vegas Boulevard, south to north. Anchors use WGS84 (OpenStreetMap
// contributors). Dimensions and all decorative geometry below are in metres.
const {PI,sin,cos,hypot}=Math;
const tau=2*PI,sides=[-1,1];
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const rect=(y,w,d=w,x=0,z=0)=>[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]];
const radial=(a,r,y,t=0)=>[r*cos(a)-t*sin(a),y,r*sin(a)+t*cos(a)];

// Two crossed webs give narrow truss members width from either side
// without a pair of caps at every joint.
function web(quad,a,b,width,color){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
  const flat=hypot(x,z),length=hypot(flat,y);
  const u=flat?z/flat:1,v=flat?-x/flat:0;
  for(const [dx,dy,dz] of [[u,0,v],[v*y/length,flat/length,-u*y/length]]){
    const offset=([p,q,r],s)=>[p+s*dx,q+s*dy,r+s*dz];
    const w=width*.5;
    quad(offset(a,w),offset(a,-w),offset(b,-w),offset(b,w),color);
  }
}

// A profile changes material at a course boundary without doubling the faces.
function courses({loft},rings,colors){
  for(let j=1;j<rings.length;j++)loft([rings[j-1],rings[j]],[colors[j-1]],false);
}
function cap(quad,points,c){
  for(let i=2;i<points.length;i+=2)quad(points[0],points[i-1],points[i],points[i+1]??points[0],c);
}
function turn(tools,x,z,profile,n=12){
  const rings=profile.map(([y,r])=>tools.ring(x,y,z,r,r,n));
  courses(tools,rings,profile.map(row=>row[2]));
  cap(tools.quad,rings.at(-1),profile.at(-2)[2]);
}

// Letter skeletons in an eight by twelve drafting grid. The same bends are
// used for the enamel returns and the hot cores of the neon tubes.
const letters={
  L:[[1,12,1,0,8,0]],
  A:[[0,0,3.5,12,4.5,12,8,0],[1.2,4,6.8,4]],
  S:[[7.5,10.5,6,12,2,12,.5,10.5,.5,8,2,6.5,6,5.5,7.5,4,7.5,1.5,6,0,2,0,.5,1.5]],
  V:[[0,12,3.5,0,4.5,0,8,12]],
  E:[[8,12,1,12,1,0,8,0],[1,6,6.5,6]],
  G:[[7.5,9.5,7.5,10.5,6,12,2,12,.5,10.5,.5,1.5,2,0,6,0,7.5,1.5,7.5,5.5,4,5.5]]
};
function marquee({quad,glow,box,loft,beam}){
  const enamel=0x097581,cream=glow(0xffedbc),lamp=glow(0xffce54),ice=glow(0x66fff7);
  for(const s of sides){
    const x=s*1.87;
    box(x,-.15,0,.65,.75,.72,0xc2ae94);
    box(x,2.9,0,.27,5.65,.32,enamel);
    box(x,1.37,0,.075,2.25,.35,ice);
    for(const y of [.31,.45,2.38])box(x,y,0,.34,.095,.38,0xdba24c);
  }
  box(0,5.5,0,4,.22,.31,enamel);
  const bevel=(k,z)=>[[-3.45,-.2],[-3.45,.2],[-2.85,.7],[-.42,1.6],[.42,1.6],
    [2.85,.7],[3.45,.2],[3.45,-.2],[2.85,-.7],[.42,-1.6],[-.42,-1.6],[-2.85,-.7]]
    .map(([x,y])=>[k*x,3.94+k*y,z]);
  loft([bevel(.99,-.2),bevel(1.025,-.14),bevel(1.025,.14),bevel(.99,.2)],[enamel],false);
  beam([-1.38,4.8,0],[-1.38,6.3,0],.13,.13,enamel);
  for(const s of sides){
    const at=(x,y,z)=>[s*x,y,s*z];
    const frame=bevel(1,s*.2),rim=bevel(.87,s*.236),face=bevel(.81,s*.252);
    loft([frame,rim],[0xdb7924],false);
    loft([rim,face],[ice],false);
    for(let i=0;i<frame.length;i++){
      const j=(i+1)%frame.length;
      quad(face[i],face[j],[0,3.94,s*.252],face[i],glow(0xffefcf));
      const a=mix(frame[i],rim[i],.5),b=mix(frame[j],rim[j],.5);
      const count=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.189);
      for(let k=0;k<count;k++){
        const [x,y]=mix(a,b,(k+.5)/count),z=s*.251;
        quad([x-.062,y,z],[x,y+.067,z],[x+.062,y,z],[x,y-.067,z],(k+i)%3?cream:lamp);
      }
    }
    for(const [i,char] of [...'LASVEGAS'].entries()){
      const start=.642*(i-3.5)+(i<3?-.132:.132)-.217;
      for(const path of letters[char])for(let j=2;j<path.length;j+=2){
        const x=start+path[j-2]*.054,y=3.54+path[j-1]*.066;
        const u=start+path[j]*.054,v=3.54+path[j+1]*.066;
        const dx=(u-x)/hypot(u-x,v-y),dy=(v-y)/hypot(u-x,v-y);
        for(const [w,z,c] of [[.077,.268,0x9b1b31],[.048,.284,glow(0xff3024)]]){
          const p=(a,b,q)=>at(a+q*dy,b-q*dx,z+j*.0005+(path===letters[char][0]?0:.003));
          quad(p(x-w*dx*.54,y-w*dy*.54,w),p(u+w*dx*.54,v+w*dy*.54,w),
            p(u+w*dx*.54,v+w*dy*.54,-w),p(x-w*dx*.54,y-w*dy*.54,-w),c);
        }
      }
    }
    for(const h of [-1,1])for(let j=-3;j<=3;j++){
      const x=j*.32,y=3.94+h*(.95-.081*Math.abs(j));
      quad(at(x-.094,y,.27),at(x,y+.12,.27),at(x+.094,y,.27),at(x,y-.12,.27),j?enamel:glow(0xe14d31));
    }
    // Faceted twelve-ray burst mounted above the left standard.
    const star=(a,r,z)=>[-1.38+r*cos(a),6.1+r*sin(a),s*z];
    for(let i=0;i<12;i++){
      const a=i*PI/6,r=i%3?.81:i%2?1.53:1.29,tip=star(a,r,.305);
      for(const h of sides){
        const root=star(a+h*PI/12,.30,.305),c=star(0,0,.435);
        quad(c,root,tip,c,h>0?glow(0xff6030):0xd13325);
        const hot=p=>[p[0],p[1],p[2]+s*.012];
        quad(hot(c),hot(mix(root,c,.68)),hot(mix(tip,c,.12)),hot(c),lamp);
        quad(root,tip,[tip[0],tip[1],0],[root[0],root[1],0],0x9a2828);
      }
    }
  }
}

function mandalay(tools){
  const {quad,beam,glow,glass,loft}=tools;
  const bullion=glass(0xe5aa3e),brass=0xb67a30,trim=glow(0xffc349),white=glow(0xffeba0);
  const plan=[];
  for(let wing=0;wing<3;wing++){
    const a=-PI/2+wing*tau/3;
    const p=(r,y,t)=>radial(a,r,y,t);
    // Three chamfered tips, with a concave return between each pair of slabs.
    for(const [r,t] of [[24,-10],[98,-10],[103,-5],[103,5],[98,10],[24,10]])plan.push(p(r,0,t));
    for(let j=1;j<6;j++){
      const u=j/6,edge=mix(p(24,0,10),radial(a+tau/3,24,0,-10),u);
      plan.push(mix(edge,[0,0,0],.17*sin(PI*u)));
    }
    for(const s of sides){
      function pane(x,y,w,h,d,c){
        const point=(r,v)=>p(r,v,s*d);
        quad(point(x,y),point(x+w,y),point(x+w,y+h),point(x,y+h),c);
      }
      for(let j=0;j<40;j++){
        const y=10+j*3.12;
        pane(24,y,74,.42,10.11,j%5?0x94571c:trim);
        for(let k=0;k<19;k++){
          const t=sin(wing*8+j*981+k*701+s*5+j*k*5.13);
          if(t>.89)pane(24.4+k*3.88,y+.77,3.15,1.88,10.13,t>.97?white:glow(0xf59431));
        }
      }
      for(let j=0;j<=19;j++)pane(24+3.88*j,9,.29,126,10.24,j%5?0xffd77c:brass);
      for(const r of [24,96,98]){
        beam(p(r,4,s*10),p(r,140,s*10),1.06,1.06,brass);
        pane(r-.23,7,.46,132,10.59,white);
      }
      beam(p(103,3,s*5),p(103,141,s*5),.75,.75,trim);
      for(let j=0;j<9;j++){
        const r=27+j*8.5;
        pane(r,-1,1.64,9,11.14,0xdbb677);
      }
      for(const y of [135.5,138,139.5])pane(25,y,70,.67,10.6,white);
      for(let j=0;j<6;j++)pane(28+j*11.6,140.5,8.7,2,10.2,trim);
    }
    for(const h of [9.5,40,71,102,134]){
      for(let j=plan.length-6;j<plan.length;j++){
        const u=plan[j],v=plan[j+1]??radial(a+tau/3,24,0,-10);
        const q=(p,y)=>[p[0]*1.016,y,p[2]*1.016];
        quad(q(u,h),q(v,h),q(v,h+.52),q(u,h+.52),trim);
      }
    }
    loft([rect(143,4),rect(146,4)].map(row=>row.map(([x,y,z])=>p(x+54,y,z))),[brass]);
  }
  const section=(y,k)=>plan.map(([x,,z])=>[x*k,y,z*k]);
  courses(tools,[section(-3,1.1),section(8,1.1),section(9,1.12),section(10,1),
    section(134,1),section(135,1.01),section(142.9,1.01),section(143.5,1.015)],
    [glass(0x583c31),trim,brass,bullion,trim,brass,white]);
  const roof=section(143.5,1.015);
  roof.forEach((a,i)=>quad([0,143.5,0],a,roof[(i+1)%roof.length],[0,143.5,0],0xb29968));
  turn(tools,0,0,[[143,15,brass],[145,15,trim],[146,14]]);
}

function luxor(tools){
  const {quad,glow,glass,beam,loft,box}=tools;
  const ink=glass(0x12243a),steel=0x394558,edge=glow(0x91cbfa);
  loft([rect(-4,92),rect(3,92)],[steel]);
  const half=y=>92-.82*(y-3);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    const p=(t,y,d=0)=>radial(a,half(y)+d,y,t*half(y));
    const tile=(l,r,b,t,d,c)=>quad(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),c);
    for(let j=0;j<30;j++){
      const y=3+j*3.5;
      tile(-1,1,y,y+.22,0,steel);
      tile(-1,1,y+.22,y+3.5,0,j%4?ink:glass(0x1a3048));
      const count=2*(31-j);
      for(let k=1;k<count-1;k++){
        const u=sin(k*482.3+j*277.1+i*29);
        if(u>.9)tile(2*k/count-1,2*(k+.73)/count-1,y+1,y+2.67,.093,
          u>.99?glow(0xffd286):u>.945?glow(0x699bbd):glass(0x465372));
      }
    }
    for(let j=-13;j<=13;j++)tile(j/14-.0014,j/14+.0014,3,108,.15,0x374456);
    beam(p(1,3),p(1,108),1.08,1.08,0x637783);
    for(let j=0;j<32;j++){
      const y=4+j*3.2;
      tile(1-.67/half(y),1,y,y+.85,.76,j%4?edge:glow(0xfff5db));
    }
    // Monumental battered pylons framing each recessed entrance.
    for(const s of sides){
      const portal=(y,w,d)=>rect(y,w,d,s*12,0).map(([x,h,z])=>radial(a,86+z,h,x));
      loft([portal(-2,5,8),portal(13,4,7),portal(14,4.5,7.5)],[0xc4a36d]);
      beam(radial(a,93.65,12,s*8),radial(a,93.65,12,s*16),.4,.53,glow(0xffac45));
    }
    beam(radial(a,92,10,-10),radial(a,92,10,10),4.4,2,0xd4b278);
  }
  loft([rect(108,half(108)),rect(109.8,4.6)],[steel]);
  box(0,110.4,0,8.2,1.2,8.2,glow(0xe9faff));
}

function obelisk({loft,quad,box,glow}){
  const gold=glow(0xffce68),lapis=0x273f5c;
  box(0,1,0,10.2,6,10.2,0xaa7953);
  box(0,4.45,0,10.8,.9,10.8,gold);
  loft([rect(4.9,4.86),rect(57,3.28)],[0xe8c893,0xd7b783],false);
  loft([rect(57,3.28),rect(62,.08)],[gold,glow(0xe9a146)]);
  for(let i=0;i<4;i++){
    const p=(x,y,d)=>radial(i*PI/2,4.86-(y-4.9)*1.58/52.1+d,y,x);
    const band=(a,b,y,h,d,c)=>quad(p(a,y,d),p(b,y,d),p(b,y+h,d),p(a,y+h,d),c);
    band(-1.7,1.7,6,50,.04,lapis);
    for(const s of sides)band(s*2.12-.12,s*2.12+.12,6,50,.04,gold);
    for(let j=0;j<13;j++){
      const y=8.4+j*3.72;
      quad(p(-1.1,y,.1),p(0,y+1,.1),p(1.1,y,.1),p(0,y-.6,.1),gold);
      if(j%2)band(-.24,.24,y-1.6,1.1,.11,gold);
      else band(-1,1,y-1.34,.33,.1,gold);
    }
  }
}

// East-facing lion. The turned sections of the cheeks are tucked inside
// the striped cloth, so the jaw still has a silhouette in profile.
function sphinx(tools){
  const {loft,ring,beam,quad,glow,glass}=tools;
  const sun=0xf4d39a,skin=0xdeaf73,shade=0xc48b54,lapis=0x244c72,kohl=0x292235;
  const gold=glow(0xffbc5d);
  const carve=(rows,colors=[skin],n=12)=>{
    const profile=rows.map(([x,y,w,d,z=0])=>ring(x,y,z,w,d,n));
    loft(profile,colors,false);
    if(rows[0][1]>0)cap(quad,profile[0],colors[0]);
    cap(quad,profile.at(-1),colors[0]);
  };
  carve([[-13,-3,26,12],[-14,7,25,12],[-14,12,22,10],[-10,14,15,8]],[skin,sun],16);
  carve([[4,-2,14,10],[5,11,13,11],[5,18,11,10],[5,23,9,8]]);
  for(const s of sides){
    carve([[-26,-2,13,7.4,s*6.6],[-26,6,13.5,7.6,s*6.6],[-25,12,12,6,s*6],
      [-25,14,8,4,s*6],[-25,14.7,4,2,s*6]],[skin,0xe5b579]);
    carve([[18,-2,19,5.1,s*8.3],[18,5,19,5,s*8.3],[14,7.8,16,4.9,s*8.3],
      [9,12,10,5.6,s*8.3],[5,15,6,4,s*8.3]]);
    for(let j=0;j<4;j++){
      const z=s*(4.89+j*2.25),l=4-.21*j;
      carve([[35,-1,l,1.12,z],[35,3.85,l+.35,1.13,z],[34,5.28,l,.93,z],[33,6,l-.6,.77,z]],[sun,skin],6);
    }
    // Pleated lappets, gold at the low edges.
    const wing=(y,x,w,d,z)=>ring(x,y,s*z,w,d,8);
    const cloth=[wing(9,10,3,1.7,8),wing(12,10,4,2.6,8.4),wing(18,7,7,3.2,9.5),
      wing(24,5,8.5,4.1,10),wing(28,4,7.5,4.3,8.1),wing(31,5,5,3,5.4)];
    const rows=[];
    for(let j=1;j<cloth.length;j++){
      for(let i=0;i<4;i++)rows.push(cloth[j-1].map((a,k)=>mix(a,cloth[j][k],i/4)));
    }
    rows.push(cloth.at(-1));
    courses(tools,rows,rows.map((_,i)=>i%2?lapis:i%4?sun:gold));
    carve([[10,20,1.4,.9,s*6.65],[10,23.6,1.8,1.38,s*6.7],[10,25.1,1.4,1,s*6.6]],[skin],8);
    // Heavy lined eyes with a winged outer canthus.
    const eye=(x,y,z)=>[x,y,s*z];
    beam(eye(16.14,25.35,.5),eye(15.71,25.69,2.33),.49,.31,kohl);
    beam(eye(15.71,25.69,2.33),eye(14.4,25.32,4.8),.42,.28,kohl);
    quad(eye(16.26,24.1,.63),eye(15.71,24.74,2.4),eye(14.73,24.4,4.12),eye(15.68,23.69,2.5),kohl);
    beam(eye(14.72,24.36,4),eye(13.65,24.91,5.64),.32,.22,kohl);
    beam(eye(15.94,24.27,1.54),eye(15.23,24.25,3.1),.2,.27,glow(0xffedbc));
    beam(eye(15.72,24.02,2.27),eye(15.72,24.49,2.27),.47,.4,kohl);
    beam(eye(16.13,20.02,0),eye(15.51,20.22,1.95),.3,.32,0x8d4430);
    beam(eye(16.09,19.7,0),eye(15.51,20.14,1.95),.27,.29,shade);
  }
  carve([[5,18,7,8],[4,26,10,11],[4,30,9,10],[5,33,6.9,7.4],[5,34,4,5]],[lapis,0xb98946,lapis,sun],20);
  carve([[12,17.2,2.5,2.6],[11.5,18.7,4.45,4.2],[10,21,6,5.75],[9.2,24,6.87,6.79],
    [8.6,27.5,7.14,6.86],[9,29,5,5]],[0xeabb81],20);
  carve([[16,21.3,.63,.8],[16.18,21.87,1.29,1.12],[15.88,23,1,.75],[15.72,25.45,.53,.44]],[sun,skin],10);
  carve([[17.69,12.65,1.71,1.66],[17.67,13.3,1.8,1.76],[15.1,17.88,1.12,1.19]],[lapis,shade]);
  carve([[6,26.88,9.95,9.16],[6,28.33,10.02,9.28]],[gold]);
  carve([[16,27.1,.53,.65],[15.9,29.48,1,1.06],[15.4,30.78,.74,.64]],[gold,shade],8);
  for(let j=0;j<4;j++){
    const row=h=>series(17,i=>{
      const a=(i-8)*PI/21;
      return [5+13.57*cos(a)-h*.11,9+j*1.48+6*(1-cos(a))+h,11.58*sin(a)];
    });
    loft([row(0),row(1.28)],[j%2?gold:lapis],false);
  }
  // Glass doors between the paws.
  quad([18,-1,-3.3],[18,7,-3.3],[18,7,3.3],[18,-1,3.3],glass(0x213544));
  for(const z of [-3.3,0,3.3])beam([18,0,z],[18,7,z],.28,.28,gold);
  beam([18,7,-3.7],[18,7,3.7],1.6,.66,sun);
}

function castle(tools){
  const {box,beam,glow,glass,quad}=tools;
  const ivory=0xffedcd,wall=0xe2cdaa,red=0xbd1c37,blue=0x20549e,gold=glow(0xffcb62);
  // Towers of the eastern keep, offsets from its centre facing the Strip.
  const towers=[[22,13,38,8.7],[13,-7,44,9.2],[-12,-7,51,8.6],[-27,-9,43,9.3],
    [-27,-36,46,8.5],[16,-31,39,8.2],[31,-20,30,5.1],[-3,19,41,6.6]];
  for(let i=0;i<towers.length;i++){
    const [x,z,h,r]=towers[i],roof=i%2?red:blue;
    turn(tools,x,z,[[-3,r,wall],[h-9,r,ivory],[h-7,r+.7,wall],[h-1,r+.7,gold],
      [h,r+1.2,roof],[h+3,r-.3,roof],[h+16,.66,gold],[h+17,.34]],10);
    for(let j=0;j<10;j++){
      const a=j*tau/10+PI/10;
      const point=(y,t)=>[x+(r+.45)*cos(a)-t*sin(a),y,z+(r+.45)*sin(a)+t*cos(a)];
      quad(point(h-6,-.81),point(h-2,-.81),point(h-2,.81),point(h-6,.81),j%3?glass(0x434462):gold);
    }
    for(let j=0;j<10;j++){
      const a=j*tau/10+PI/10;
      const p=(t,y)=>[x+(.952*r+.04)*cos(a)-t*sin(a),y,z+(.952*r+.04)*sin(a)+t*cos(a)];
      const y=h-16;
      quad(p(-.51,y-4.6),p(.51,y-4.6),p(.51,y),p(-.51,y),glass(0x364158));
      quad(p(-.51,y),p(0,y+1.3),p(.51,y),p(-.51,y),gold);
      if(j%2)continue;
      quad(p(-1.49,5),p(1.49,5),p(1.49,12),p(-1.49,12),i%2?blue:red);
      quad(p(-1.49,12),p(-.68,13.7),p(.68,13.7),p(1.49,12),gold);
    }
    web(quad,[x,h+16,z],[x,h+20,z],.22,0xffcf74);
    quad([x,h+20,z],[x+4,h+19,z-1],[x+1.6,h+18.8,z-.41],[x,h+18,z],glow(i%2?0x498afa:0xff3543));
  }
  for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[0,7],[7,3],[2,7]]){
    const [x,z]=towers[a],[u,v]=towers[b];
    beam([x,13,z],[u,13,v],11,30,wall);
    beam([x,28,z],[u,28,v],11.5,.69,gold);
    const span=hypot(x-u,z-v),n=Math.ceil(span/3.5);
    for(let j=1;j<n;j++){
      if(j/n*span<towers[a][3]||(1-j/n)*span<towers[b][3])continue;
      box(x+(u-x)*j/n,29,z+(v-z)*j/n,1.93,1.56,1.93,ivory);
    }
  }
}

function liberty(tools){
  const {ring,loft,quad,beam,box,glow,glass}=tools;
  const copper=0x66ac95,fold=0x48897d,light=0x91c7a6,fire=glow(0xffb336),stone=0xc7ae93;
  loft([rect(-3,7.3),rect(4,7.3),rect(6,5.5),rect(9,5),rect(18,4.2),rect(20,5.1),
    rect(21,5.1),rect(22.2,4),rect(23,4)],[stone,0xdabe9e,0xe7cbaa,0xbda081]);
  for(const y of [5.5,9,18.3,20.3])box(0,y,0,y<6?12.8:10.5,.48,y<6?12.8:10.5,y===20.3?fire:0xf0d5b5);
  for(let i=0;i<4;i++){
    const point=(t,y)=>radial(i*PI/2,5.07-.089*(y-9),y,t);
    for(let j=-2;j<=2;j++){
      const a=j*1.66;
      quad(point(a-.48,11),point(a+.48,11),point(a+.48,16.7),point(a-.48,16.7),glass(0x564944));
      beam(point(a-.54,10),point(a-.54,17.6),.28,.34,0xe6cca9);
    }
  }
  const drape=(rows,n=10,colors=[copper,light,fold,copper])=>{
    const profile=rows.map(([x,y,z,w,d])=>ring(x,y,z,w,d,n));
    loft(profile,colors,false);
    cap(quad,profile[0],colors[0]);
    cap(quad,profile.at(-1),colors[0]);
  };
  // The weight rests on the left leg, with a twist running up from the hem.
  loft([[23,3.52,2.71],[24.4,3.31,2.57],[28,2.54,2.09],[31,2.28,1.7],
    [34,2.08,1.44],[36,2.41,1.51],[37,1.22,.95]].map(([y,w,d],j)=>
    series(24,i=>{
      const a=i*tau/24-.115*j,r=i%2?1:.85;
      return [w*r*cos(a)+.42*sin(j*.59),y,d*r*sin(a)];
    })),[fold,copper,0x569d88,light]);
  for(let i=0;i<5;i++){
    const a=i*.53;
    beam([-1.88,36.74-a,1.05],[1.87,34.23-a,1.44],.35,.38,i%2?fold:copper);
  }
  drape([[-2,34,.1,1.38,1.34],[-2.54,37,0,1.21,1.05],[-2.81,38.2,.12,.81,.84]]);
  drape([[-2.7,37,.1,.79,.76],[-3.26,40.2,.27,.65,.61],[-3.4,43,.5,.42,.51],
    [-3.4,43.8,.5,.57,.54]],8,[copper,light]);
  drape([[2.3,30,.41,.94,1],[2.74,33,.19,1.27,1.25],[1.88,36,0,1.29,1.27]]);
  beam([2.13,32.5,1.65],[3.48,35.84,1.95],1.72,.67,fold);
  beam([3.2,32.85,.9],[2.39,34.15,2.41],.85,.95,copper);
  drape([[0,36,0,1,.86],[0,37.5,.21,.8,1.02],[0,38.9,0,1.21,1.19],[0,40,0,1.08,1.12]],12,[copper,0x77b69a]);
  for(const s of sides){
    beam([s*.16,38.9,1.16],[s*.81,38.96,.91],.16,.11,0x294f45);
    beam([s*.78,39.53,.58],[s*1.22,37.1,.16],.72,.59,fold);
  }
  beam([0,38.18,1.28],[0,39,1.06],.31,.32,light);
  turn(tools,0,0,[[39.36,1.42,fold],[39.65,1.46,copper],[40.16,1.12,light],[40.4,.58]]);
  for(let j=-3;j<=3;j++){
    const a=j*.46;
    const spike=(t,r)=>[r*sin(t),39.68+r*cos(t),.24];
    quad(spike(a-.18,1),spike(a,2.96),spike(a+.18,1),[1.25*sin(a),39.68+cos(a),-.22],copper);
  }
  turn(tools,-3.4,.5,[[42.8,.31,fold],[44,.41,copper],[44.47,1.13,fire],[44.89,1.12]],10);
  drape([[-3.4,44.89,.5,.52,.52],[-3.37,45.53,.49,.72,.61],[-3.78,46.68,.5,.06,.06]],8,[fire,glow(0xffec89)]);
}

// Setback shafts on the New York skyline. Pairs of narrow recessed lights
// alternate with the deep vertical stone ribs at each corner.
function manhattan(tools,spire){
  const {loft,glow,glass,quad,beam}=tools;
  const limestone=spire?0xdac0a0:0xc2bcb2,opal=glow(0xffdc91),steel=glass(0x466072);
  const steps=spire?[[0,14,33],[33,12,98],[98,10,115],[115,7.9,127],[127,5.7,133]]:
    [[0,10,28],[28,8.9,90],[90,7.5,100]];
  for(const [y,w,h] of steps){
    loft([rect(y||-3,w),rect(h-.8,w),rect(h,w+.19)],[limestone]);
    for(let j=0;j<4;j++){
      const p=(x,b,d=0)=>radial(j*PI/2,w+d,b,x);
      const n=Math.floor(w*.45);
      for(let i=-n;i<=n;i++){
        const x=i*(w-1.55)/n;
        const window=(b,t,d,c)=>quad(p(x-.8,b,d),p(x+.8,b,d),p(x+.8,t,d),p(x-.8,t,d),c);
        window(y+1,h-1,.08,steel);
        for(let b=y+2;b<h-3;b+=3.4)if(sin(i*790+j*7+b*20+i*b*.49)>.59)window(b,b+1.76,.14,opal);
      }
      web(quad,p(-w+.35,y),p(-w+.35,h),.89,0xe5cfac);
      beam(p(-w,h-.57),p(w,h-.57),.52,.55,h>89?opal:0xb69975);
    }
  }
  if(spire){
    turn(tools,0,0,[[133,4.1,opal],[138,4.1,limestone],[141,2.9,steel],[147,2.7,opal],
      [148,3,0xededda],[150,1.1,opal],[160,.41,glow(0xff4146)],[161,.33]]);
  }else{
    // Nested sunbursts of stainless steel, pierced by triangular lights.
    for(let j=0;j<4;j++){
      for(let k=0;k<6;k++){
        const p=(a,r,d)=>radial(j*PI/2,7.3-k*.95+d,96+4*k+r*cos(a),r*sin(a));
        const r=7.36-k*.62;
        for(let i=-5;i<5;i++){
          const a=PI*i/10,b=a+PI/10;
          quad(p(a,0,0),p(a,r,0),p(b,r,0),p(b,0,0),glass(0xb4d4df));
          quad(p(a+.034,r-.38,.1),p(b-.034,r-.38,.1),p((a+b)/2,r-2.6,.1),p(a+.034,r-.38,.1),opal);
        }
      }
    }
    turn(tools,0,0,[[99,6,steel],[110,4,steel],[118,1.9,opal],[129,.15]]);
  }
}

function balloon(tools){
  const {loft,ring,quad,glow,glass}=tools;
  const gilt=glow(0xffc640),ruby=glow(0xff4166),blue=glow(0x254ab8),azure=glow(0x278bec);
  turn(tools,0,0,[[-2,3.8,0xa67546],[3,3.4,glass(0x364268)],[11,3.4,gilt],[12,3.9,0x56234a],[14,3.8]],16);
  for(const y of [4,10,14.3])loft([ring(0,y,0,4,4,16),ring(0,y+.54,0,4,4,16)],[ruby]);
  const rows=[[17,3.6],[20,5],[25,8.52],[29,10.53],[33,11],[37,10.46],[40.5,8.8],[43,6],[44.6,2.63]];
  const hoops=rows.map(([h,r])=>ring(0,h,0,r,r,32));
  loft(hoops,[blue,blue,azure,blue],false);
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    web(quad,radial(a,3.78,14),radial(a,4.34,19),.29,gilt);
    for(let j=1;j<rows.length;j++){
      const [y,r]=rows[j-1],[h,t]=rows[j];
      quad(radial(a-.019,r+.12,y),radial(a+.019,r+.12,y),radial(a+.019,t+.12,h),radial(a-.019,t+.12,h),gilt);
    }
    const b=a+PI/16;
    quad(radial(b,10.31,28),radial(b-.124,11.15,33),radial(b,10.32,37.9),radial(b+.124,11.15,33),ruby);
    quad(radial(b,10.9,30),radial(b-.065,11.27,33),radial(b,10.99,36),radial(b+.065,11.27,33),gilt);
    for(const s of sides){
      const u=b+s*PI/16;
      quad(radial(b,8.82,25.2),radial(u,10.54,28.55),radial(u,10.67,29.06),radial(b,9.09,25.7),gilt);
    }
  }
  turn(tools,0,0,[[44.6,2.68,gilt],[45,2.74,ruby],[46,.7]],16);
}

function parisTower(tools){
  const {loft,quad,beam,glow,glass,box}=tools;
  const copper=0xb17545,iron=0x774537,light=glow(0xffa345),spark=glow(0xffe19b);
  // X bracing between the four chords of a tapering truss. Keep the
  // centres open so both the boulevard and the sky show through.
  function truss(lower,upper,gauge,slats){
    for(let i=0;i<4;i++){
      const j=(i+1)%4,a=lower[i],b=lower[j],c=upper[i],d=upper[j];
      web(quad,a,c,gauge*1.25,i%2?light:copper);
      const tie=(u,v,w,z,color)=>quad(u,mix(u,v,slats),w,mix(w,z,slats),color);
      tie(a,b,d,c,copper);
      tie(b,a,c,d,light);
      quad(a,b,mix(b,d,.073),mix(a,c,.073),iron);
    }
  }
  const legs=[[2.8,19.2,4.06],[9,16.9,3.68],[15.5,14.61,3.32],[22,12.6,3.01],[29,10.81,2.8],
    [35.4,9.03,2.47],[41,7.75,2.27],[47,6.44,1.98],[53,5.36,1.8],[59,4.39,1.49]];
  for(const x of sides)for(const z of sides){
    const stack=legs.map(([y,r,w])=>rect(y,w,w,x*r,z*r));
    loft([rect(-3,5.15,5.15,x*19.5,z*19.5),stack[0]],[0xb89878]);
    for(let i=1;i<stack.length;i++)truss(stack[i-1],stack[i],i<5?.76:.54,.118);
  }
  for(let j=0;j<4;j++){
    const p=(x,y,d=0)=>radial(PI*j/2,20.1-y*.336+d,y,x);
    const arch=(a,d)=>p(16.75*sin(a),4.6+21.7*cos(a),d);
    for(let i=-10;i<10;i++){
      const a=i*PI/20,b=a+PI/20;
      beam(arch(a,0),arch(b,0),.94,1.1,light);
      const top=x=>p(11.4*sin(x),28.9);
      if(i%2===0)web(quad,arch(a,0),top(a),.48,copper);
      quad(arch(a,-.56),arch(b,-.56),mix(arch(b,-.56),top(b),.18),mix(arch(a,-.56),top(a),.18),iron);
    }
    for(const s of sides)for(let i=4;i<9;i++){
      const [y,r]=legs[i],[h,t]=legs[i+1];
      web(quad,radial(j*PI/2,r,y,r*s),radial(j*PI/2,t,h,-t*s),.6,s===1?light:copper);
    }
  }
  for(const [y,w] of [[29,14.9],[59,6.91],[137.3,4.91]]){
    loft([rect(y-1.35,w*.91),rect(y,w),rect(y+.55,w)],[copper]);
    box(0,y+.68,0,w*2+.27,.3,w*2+.27,spark);
    const h=y===29?4:2.85;
    box(0,y+.9+h/2,0,1.86*w,h,1.86*w,glass(0x563942));
    box(0,y+1.11+h,0,w*2,.49,w*2,light);
    for(let j=0;j<4;j++){
      const a=j*PI/2;
      for(let k=-5;k<=5;k++){
        const t=k*w*.17;
        quad(radial(a,.94*w,y+1.19,t),radial(a,.94*w,y+1.19,t+w*.066),
          radial(a,.94*w,y+.58+h,t+w*.066),radial(a,.94*w,y+.58+h,t),k%2?spark:light);
      }
    }
  }
  let prev=rect(62,5.44);
  for(let j=1;j<=16;j++){
    const t=j/16,top=rect(62+75.4*t,2.11+3.33*(1-t)**2);
    truss(prev,top,.44,.129);
    prev=top;
  }
  turn(tools,0,0,[[141,3.4,iron],[144,3.4,light],[146,2.11,copper],[150,1.29,spark],
    [151,1.55,copper],[160,.51,spark],[164,.34,glow(0xff3438)],[165,.3]],8);
}

function bellagio(tools){
  const {loft,quad,beam,ring,glow,glass}=tools;
  const cream=0xf3ddb3,ochre=0xc79765,rose=0xd6a577,slate=0x527071;
  const light=glow(0xffcb77),amber=glow(0xffa44b),shade=glass(0x51424a);
  // The two lake-facing wings change direction halfway out. Mitred
  // cross-sections carry the cornices across the bend.
  function wing(spine){
    const section=(j,y,w)=>{
      const [x,z,a]=spine[j];
      return [x+w*cos(a),y,z+w*sin(a)];
    };
    for(let j=1;j<spine.length;j++){
      const slab=(h,w)=>[section(j-1,h,-w),section(j,h,-w),section(j,h,w),section(j-1,h,w)];
      const wall=[slab(-4,15.5),slab(12,15.5),slab(15,13.2),slab(109,13.2),slab(112,14.35),
        slab(115,14.35),slab(120,5)];
      for(let i=1;i<wall.length;i++){
        const a=wall[i-1],b=wall[i],c=i===6?slate:i===4?ochre:cream;
        quad(a[0],a[1],b[1],b[0],c);
        quad(a[2],a[3],b[3],b[2],c);
        if(j===spine.length-1)quad(a[1],a[2],b[2],b[1],c);
        if(j===1)quad(a[3],a[0],b[0],b[3],c);
      }
      quad(...wall.at(-1),slate);
      const distance=hypot(spine[j][0]-spine[j-1][0],spine[j][1]-spine[j-1][1]);
      const bays=Math.round(distance/5.7);
      for(const s of sides){
        const p=(r,y,w)=>mix(section(j-1,y,s*w),section(j,y,s*w),r/distance);
        const panel=(x,w,y,h,d,c)=>quad(p(x,y,d),p(x+w,y,d),p(x+w,y+h,d),p(x,y+h,d),c);
        for(const h of [13,36,72,99,108,113.9]){
          const d=h===13?15:h>110?14.8:13.8;
          panel(0,distance,h-.59,1.16,d,h===13||h===113.9?light:rose);
          panel(0,distance,h+.62,.46,d+.16,h===99?light:ochre);
        }
        for(let i=0;i<27;i++){
          const y=15.5+i*3.45;
          panel(0,distance,y,2.48,13.28,shade);
          for(let k=0;k<bays;k++){
            const t=sin(732.45*k+i*834.8+s*64+j*128+k*i*3.93);
            if(t>.52)panel((k+.18)*distance/bays,3.35,y+.28,1.91,13.39,t>.88?light:t>.63?amber:glass(0x827570));
          }
        }
        for(let k=0;k<bays;k++){
          const x=k*distance/bays;
          panel(x,1.05,15,93,13.55,cream);
          if(k%3===0){
            web(quad,p(x+.46,14,13.85),p(x+.46,110,13.85),1.45,cream);
            panel(x+.14,.67,100,8,14.91,light);
          }
          panel(x+.69,3.95,2,8.9,15.61,glass(0x584540));
          panel(x+.69,3.92,103,3.41,13.62,light);
          quad(p(x+.69,106.41,13.62),p(x+1.46,107.38,13.62),p(x+3.85,107.38,13.62),p(x+4.61,106.41,13.62),light);
        }
      }
    }
    const last=spine.length-1;
    for(const s of sides){
      beam(section(last,0,s*13),section(last,114,s*13),2.61,2.61,rose);
    }
    const [x,z,a]=spine[last],s=z<0?-1:1;
    const dx=-s*sin(a),dz=s*cos(a);
    const end=(t,y,r)=>[x+dx*r+t*cos(a),y,z+dz*r+t*sin(a)];
    for(let j=0;j<27;j++){
      const y=15.5+3.45*j;
      quad(end(-10,y,.16),end(10,y,.16),end(10,y+2.48,.16),end(-10,y+2.48,.16),j%3?shade:light);
    }
    for(let j=-2;j<=2;j++)beam(end(4*j,14,.2),end(4*j,109,.2),1.16,1.16,cream);
    for(const y of [14,36,72,99,113.9]){
      quad(end(-13,y,.91),end(13,y,.91),end(13,y+1.11,.91),end(-13,y+1.11,.91),light);
    }
    turn(tools,x-11*dx,z-11*dz,[[109,11,cream],[116,11,light],[117,11.5,slate],[121,7,slate],[122,2.5]],8);
  }
  wing([[-10,0,PI/2],[-127,0,PI/2]]);
  for(const s of sides)wing([[-12,s*3,-s*.19],[0,s*63,-s*.31],[21,s*112,-s*.42]]);
  // Cylindrical central belvedere and the lantern above its copper dome.
  turn(tools,0,0,[[-3,12.8,cream],[112,12.8,ochre],[116,13.5,cream],[119,12,shade],[131,12,
    light],[132.2,13.3,cream],[134,12,slate],[139,10.7,slate],[143,7.9,slate],[145.3,3.26,
    light],[148.7,3.26,slate],[151,.91,light],[155,.15]],20);
  for(let j=0;j<20;j++){
    const a=j*tau/20;
    web(quad,radial(a,12.04,118),radial(a,12.04,132),1.44,cream);
    if(cos(a)<.15)continue;
    web(quad,radial(a,12.89,12),radial(a,12.89,113),1.12,rose);
    for(let k=0;k<27;k++){
      const y=15.5+3.45*k;
      quad(radial(a+.04,13,y),radial(a+.268,13,y),radial(a+.268,13,y+2.42),
        radial(a+.04,13,y+2.42),k%5===0||k%7===j%7?light:shade);
    }
  }
  for(const y of [13,36,72,99,113])loft([ring(0,y,0,13.7,13.7,20),ring(0,y+1,0,13.7,13.7,20)],[light],false);
  // Colonnaded terrace at the foot of the tower.
  for(const s of sides){
    const a=[17,7,0],b=[27,7,s*68];
    beam(a,b,19,18,rose);
    beam([17,16.3,0],[27,16.3,s*68],20,.78,light);
    for(let j=s<0?0:1;j<10;j++){
      const [x,,z]=mix(a,b,j/10);
      beam([x+10,-2,z],[x+10,16,z],2.31,2.31,cream);
      quad([x+10,2,z+s],[x+10,13,z+s],[x+11,13,z+6*s],[x+11,2,z+6*s],shade);
    }
  }
}

// Both the permanent lamp mesh and the animated water use these nozzles.
export function forEachJet(add){
  for(let i=-26;i<=26;i++)add(0,i*4,i%3===0);
  for(const [z,r,n] of [[0,33,54],[-67,17,30],[67,17,30]]){
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      add(r*cos(a),z+r*sin(a),i%2===1);
    }
  }
}

function fountains({quad,glow}){
  const warm=glow(0xffe8a8),cool=glow(0x83eaff);
  forEachJet((x,z,blue)=>quad(...rect(.078,.31,.31,x,z),blue?cool:warm));
}

function roller(tools){
  const {beam,quad,box,ring,loft,glow,glass}=tools;
  const porcelain=0xe5e7db,alloy=0xb3c2d2,neon=glow(0x69e8ff);
  const leds=[0x28dbff,0x4481ff,0x9166ff,0xff4bc7,0xff7e6f,0xffdb79,0x59fff4].map(c=>glow(c));
  // Wheel plane is north-south. The spindle, cables and legs share a hub.
  const point=(a,r,x)=>[x,85+r*cos(a),r*sin(a)];
  const axle=(x,r)=>series(16,j=>point(tau*j/16,r,x));
  for(const s of sides){
    for(const k of sides){
      const foot=[s*23,0,k*31];
      box(foot[0],.5,foot[2],7.45,6,8.6,0x8b9295);
      beam(foot,[s*11.6,85,0],3.27,3.66,porcelain);
      beam([foot[0]+s*1.64,0,foot[2]],[s*13.24,85,0],.37,.42,neon);
    }
    loft([axle(s*7,4.3),axle(s*12,4.3),axle(s*14,3.1)],[alloy,porcelain]);
    loft([axle(s*14,2.78),axle(s*14.4,2.67)],[neon]);
    box(s*6.1,-.55,0,6.2,5.03,33,0x687387);
    box(s*6.1,2.06,0,6.52,.26,33.31,neon);
  }
  loft([axle(-7,3.38),axle(7,3.38)],[porcelain],false);
  beam([13,85,0],[43,-2,0],2.83,3.14,alloy);
  for(let i=0;i<112;i++){
    const a=tau*i/112,b=tau*(i+1)/112,s=i%2?1:-1;
    const lamp=leds[Math.floor(i/8)%7];
    web(quad,point(a+(i%4<2?.12:-.12),3.3,s*7),point(a,77.6,0),.23,alloy);
    const rim=t=>[point(t,77,-.72),point(t,77,.72),point(t,78.64,.72),point(t,78.64,-.72)];
    loft([rim(a),rim(b)],[lamp,porcelain],false);
    if(i%4)continue;
    const [x,y,z]=point(a,80.22,0);
    const cabin=(h,r)=>ring(x,y+h,z,r*1.34,r,8,PI/8);
    courses(tools,[cabin(-2.44,1.18),cabin(-1.78,2.11),cabin(-1.44,2.24),cabin(.94,2.37),
      cabin(1.84,1.91),cabin(2.36,.83)],[porcelain,lamp,glass(0x2b496f),glass(0x537897),porcelain]);
    quad(...rect(y-2.44,1.48,1.14,0,z),alloy);
    quad(...rect(y+2.36,1.13,.83,0,z),lamp);
    for(const k of sides){
      const strip=(h,u)=>[k*2.93,y+h,z+u];
      quad(strip(-1.39,-.6),strip(.81,-.6),strip(.81,.6),strip(-1.39,.6),lamp);
      web(quad,point(a,77.82,k*.72),point(a,80.22,k*2.62),.5,porcelain);
    }
  }
}

// An original desert aurora for the Exosphere. Sample along the light trails
// instead of painting a rectangular grid of pixels across the curved display.
// Both longitudes share the same seam and waves die away towards the pole.
function sphere(tools){
  const {ring,beam,quad,glow,glass,loft}=tools;
  const n=72;
  const palette=[
    [0x071339,0x240e47,0x071339],[0x143b8e,0x671da9,0x233195],
    [0x007aff,0xd727bf,0x7147f8],[0x0de9ff,0xff6562,0xee45d4],
    [0xc2ffff,0xfff496,0xffc6f1],[0x02b6fd,0xff593f,0xac3ff9]
  ];
  const blend=(x,y,k)=>{
    const ch=b=>Math.round((x>>b&255)*(1-k)+(y>>b&255)*k)<<b;
    return ch(16)|ch(8)|ch(0);
  };
  function tint(a,j,k){
    const [u,v,w]=palette[k];
    const t=1+sin(a*2+j*1.35+.4*sin(5*a-j));
    return glow(t<1?blend(u,v,t):blend(v,w,t-1));
  }
  const latitude=(a,t)=>-.202+(PI/2+.202)*(t+sin(PI*t)*(
    .093*sin(3*a+3.65*t)+.037*cos(5*a-3*t)+.028*sin(a-5*t)));
  const point=(a,t,r=87)=>{
    if(t===1)return [0,112,0];
    const b=latitude(a,t);
    return radial(a,r*cos(b),25+r*sin(b));
  };
  const bands=[[0,0],[.18,0],[.32,1],[.45,2],[.56,3],[.596,4],[.636,5],[.75,2],[.84,1],[.90,3],[.925,0]];
  let bottom=series(n,i=>point(i*tau/n,0));
  for(let j=0;j<4;j++)for(let k=0;k<bands.length;k++){
    const [f,key]=bands[k],g=bands[k+1]?.[0]??1;
    const top=series(n,i=>point(i*tau/n,(j+g)/4));
    for(let i=0;i<n;i++){
      const next=(i+1)%n,a=(i+.5)*tau/n;
      quad(bottom[i],top[i],top[next],bottom[next],tint(a,j,key));
      // Pick a few dark panels for small four-point flashes. Interpolate
      // within their actual facets so even the grazing highlights stay clear.
      if(key===0&&f===0&&j<3&&sin(i*i*3.72+j*831)>.46){
        const spark=(u,v)=>{
          v+=.24*sin(73*i+j);
          const p=mix(mix(bottom[i],bottom[next],u),mix(top[i],top[next],u),v);
          return mix([0,25,0],p,1.006);
        };
        quad(spark(.23,.5),spark(.5,.61),spark(.77,.5),spark(.5,.39),glow(0x80c9ff));
        quad(spark(.43,.5),spark(.5,.92),spark(.57,.5),spark(.5,.08),glow(0xeefaff));
      }
    }
    bottom=top;
  }
  const edge=87*cos(.202),height=25-87*sin(.202);
  const rim=(y,r)=>ring(0,y,0,r,r,n);
  courses(tools,[rim(-4,78),rim(5.85,78),rim(6.4,79),rim(6.9,edge-.5),rim(height,edge)],
    [glass(0x213044),glow(0x348ceb),0x233045,glow(0x91ecff)]);
  for(let i=0;i<n;i++){
    const a=i*tau/n;
    web(quad,radial(a,78.6,-.76),radial(a,81,6.7),.81,0x95b1c3);
    if(i%6)continue;
    const p=(r,y,t)=>radial(a,r,y,t);
    const canopy=(h,r)=>[p(77,h,-10),p(r,h,-9),p(r,h,9),p(77,h,10)];
    loft([canopy(4.6,84.8),canopy(5.1,85.4)],[0x7e97aa]);
    beam(p(84.94,4.7,-9),p(84.94,4.7,9),.27,.31,glow(0xffc084));
    for(let j=-2;j<=2;j++)web(quad,p(78.6,-1,3.3*j),p(78.6,4.6,3.3*j),.4,glow(0x86ddff));
  }
}

function strat(tools){
  const {beam,quad,glow,glass}=tools;
  const ivory=0xe1dace,steel=0x8c9aa5,snow=glow(0xe1f8ff),red=glow(0xff3131);
  turn(tools,0,0,[[-4,8.3,ivory],[220,8.3,steel],[226,11.7,ivory],[235,20.3,snow],[237,22,
    glass(0x234264)],[242,23.47,ivory],[245,24.3,snow],[246,24.6,glass(0x4d728c)],
    [251,26,steel],[253,26,snow],[254,25,glass(0x304556)],[259,24.6,ivory],[262,23,
    steel],[266,15,ivory],[270,13,snow],[271,12,steel],[278,6.5]],24);
  for(let j=0;j<3;j++){
    const a=j*tau/3;
    beam(radial(a,20.7,-3),radial(a,8.4,104),6.81,8,ivory);
    beam(radial(a,8.4,104),radial(a,8.4,218),6.83,8,ivory);
    beam(radial(a,8.4,218),radial(a,18.2,235),6.83,7.2,ivory);
    beam(radial(a,12.52,104),radial(a,12.52,218),.72,.76,snow);
    for(let k=0;k<8;k++){
      const b=a+k*tau/24;
      web(quad,radial(b,22,237),radial(b,26,251),.62,steel);
      quad(radial(b,24.81,255),radial(b+.13,24.81,255),radial(b+.13,24.81,258),radial(b,24.81,258),snow);
    }
  }
  turn(tools,0,0,[[276,5,ivory],[291,4,snow],[295,4,steel],[305,2.83,red],
    [309,2.73,ivory],[330,1.81,snow],[334,1.8,steel],[347,.91,red],[350,.88]],10);
}

export function lasvegasLandmarks(site){
  // Structural anchors include the Mandalay Bay junction, Bellagio rotunda
  // and High Roller spindle. Reserves cover the main structures at grade.
  site('拉斯維加斯迎賓星牌',36.0820593,-115.1727735,4,marquee);
  site('曼德勒灣飯店',36.0918104,-115.1748145,104,mandalay);
  site('盧克索金字塔',36.0954709,-115.1758043,130,luxor,.006);
  site('盧克索獅身人面像',36.0954726,-115.1742623,41,sphinx);
  site('盧克索方尖碑',36.0954840,-115.1733167,8,obelisk);
  site('石中劍城堡',36.0991611,-115.1749938,52,castle);
  site('紐約紐約自由女神像',36.1012975,-115.1735546,11,liberty,PI/4);
  site('紐約紐約帝國大廈',36.1019144,-115.1751981,20,t=>manhattan(t,true),PI/4);
  site('紐約紐約克萊斯勒大廈',36.1029277,-115.1745290,14,t=>manhattan(t,false));
  site('巴黎熱氣球',36.1114043,-115.1725333,12,balloon);
  site('巴黎艾菲爾鐵塔',36.1124630,-115.1721684,35,parisTower,PI/4);
  site('百樂宮音樂噴泉',36.1128057,-115.1741094,34,fountains,0,91.5);
  site('百樂宮飯店',36.1131137,-115.1763555,129,bellagio);
  site('豪客摩天輪',36.1176850,-115.1681660,44,roller);
  site('拉斯維加斯巨型球幕',36.1212436,-115.1620684,88,sphere);
  site('雲霄塔',36.1474087,-115.1555206,27,strat);
}
