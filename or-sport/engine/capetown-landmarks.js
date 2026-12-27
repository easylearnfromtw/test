// Cape Town. Local metre plans, with bearings and centres measured against
// the Green Point, harbour and central city footprints in OpenStreetMap.
const {PI,sin,cos}=Math;
const turn=2*PI,white=0xf6f3e9,iron=0x373d46,slate=0x455667;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rect=(x,y,z,w,d)=>[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];

function stadium({quad,box,beam,ring,loft,glass,glow}){
  // The roof is a shallow saddle. The long stands rise above the goal ends.
  // Each spoke runs from a rounded pitch corner out to the oval compression ring.
  const bays=72,steel=0xdce4e7,pearl=0xf7faf8,shadow=0x495663;
  const suites=glass(0x3f5364),lights=glow(0xfff1d6);
  const fabric=[0xafbcca,0xb8c4d0,0xc1cdd7,0xc8d2dc,0xced7df,0xd3dbe2,
    0xd7dee5,0xdbe2e8,0xdfe5ea,0xe3e8eb,0xe5eaed,0xe7edee];
  const seats=[0x91a2b1,0x9babb6,0x8b9eaf,0x97a7b5,0xa1b1bd];
  function section(i){
    const a=turn*i/bays,c=cos(a),s=sin(a),lift=c*c;
    const at=(x,y,z,k=0)=>{
      const r=(c**4+s**4)**(-k/4);
      return [x*c*r,y,z*s*r];
    };
    const height=39+12*lift;
    function skin(t,extra=0){
      const flare=13*t+3*t*t+extra;
      return at(114+flare,5+(height-5)*t,125+flare);
    }
    const eye=at(60,39+5*lift,78,.48);
    function roof(t,dy=0){
      const p=mix(eye,skin(1),t);
      p[1]+=dy-2.2*sin(PI*t);
      return p;
    }
    const bank=[
      at(45,2,64,1),at(72,14.5,89,.7),
      at(70.5,17,88,.68),at(84,23,101,.45),
      at(83,25,100,.42),at(102,30+8*lift,116,.14)
    ];
    return {at,skin,roof,bank};
  }
  const pad=ring(0,1,0,117,128,bays);
  loft([ring(0,-7,0,117,128,bays),pad],[0x878f94]);
  for(let i=0;i<bays;i++){
    const a=section(i),b=section(i+1);
    const band=(p,q,r,s,color)=>quad(p,q,s,r,color);
    // Inset glass gates and raking columns beneath the fabric skirt.
    const foot=p=>p.at(108,1,119),head=p=>p.at(108,5,119);
    band(foot(a),foot(b),head(a),head(b),i%3===0?0x777b7c:suites);
    band(head(a),head(b),a.skin(0),b.skin(0),shadow);
    beam(a.at(112,1,123),a.skin(.012),.7,.82,steel);
    if(i%3===1)band(a.at(109,4,120),b.at(109,4,120),a.at(109,4.38,120),b.at(109,4.38,120),lights);

    // Successive runs of tensioned membrane, each with a projecting bright hem.
    for(let j=0;j<12;j++){
      const t=j/12,u=(j+.884)/12,v=(j+1)/12;
      band(a.skin(t),b.skin(t),a.skin(u,-.28),b.skin(u,-.28),fabric[j]);
      band(a.skin(u,-.28),b.skin(u,-.28),a.skin(v),b.skin(v),pearl);
    }
    for(const [t,u] of [[0,.5],[.5,1]]){
      const seam=v=>mix(a.skin(v,.3),b.skin(v,.3),.033);
      band(a.skin(t,.3),seam(t),a.skin(u,.3),seam(u),pearl);
    }
    // Three rakes of silver seating, separated by the dark hospitality levels.
    band(a.at(45,1,64,1),b.at(45,1,64,1),a.bank[0],b.bank[0],shadow);
    for(let j=0;j<6;j+=2){
      const left=t=>mix(a.bank[j],a.bank[j+1],t);
      const right=t=>mix(b.bank[j],b.bank[j+1],t);
      const rows=j===2?3:6;
      for(let k=0;k<rows;k++){
        const t=k/rows,u=(k+1)/rows,v=j===0?u-.034:u;
        band(left(t),right(t),left(v),right(v),seats[(i*3+k*2+j)%5]);
        if(j===0)band(left(v),right(v),left(u),right(u),0x6e8192);
      }
      if(i%3===0){
        const point=(u,t)=>{const p=mix(left(t),right(t),u);p[1]+=.10;return p;};
        band(point(0,0),point(.19,0),point(0,1),point(.19,1),0xe2dfd7);
        band(point(.44,.49),point(.96,.49),point(.44,.74),point(.96,.74),0x374150);
      }
      if(j<4){
        const x=mix(left(1),a.bank[j+2],.8),y=mix(right(1),b.bank[j+2],.8);
        band(left(1),right(1),x,y,suites);
        band(x,y,a.bank[j+2],b.bank[j+2],steel);
      }
    }
    band(a.bank[5],b.bank[5],a.roof(.68,-2),b.roof(.68,-2),shadow);

    // Glass inner annulus, opaque outer panels and the open triangulated gutter.
    for(let j=0;j<14;j++){
      const t=j/15,u=(j+.92)/15,v=(j+1)/15;
      const panel=j<4?glass(i%2?0x8da4b4:0x829aab):i%3?0xe5ebed:0xdee6ea;
      band(a.roof(t),b.roof(t),a.roof(u),b.roof(u),panel);
      band(a.roof(u),b.roof(u),a.roof(v),b.roof(v),j<4?0x627580:0xbac5ce);
    }
    const edge=14/15;
    band(a.roof(edge,-1.4),b.roof(edge,-1.4),a.roof(edge),b.roof(edge),steel);
    band(a.roof(edge,-1.4),b.roof(edge,-1.4),a.roof(.984,-1.4),b.roof(.984,-1.4),shadow);
    band(a.roof(.984,-1.4),b.roof(.984,-1.4),a.roof(.984),b.roof(.984),steel);
    band(a.roof(.984),b.roof(.984),a.skin(1),b.skin(1),pearl);
    beam(a.roof(edge),b.roof(.984),.65,.62,pearl);
    for(const [t,u] of [[0,.26],[.26,.6],[.6,edge]]){
      const rib=v=>mix(a.roof(v,.18),b.roof(v,.18),.042);
      band(a.roof(t,.18),rib(t),a.roof(u,.18),rib(u),t===0?steel:i%9===0?white:0xbccbd1);
    }
    band(a.roof(0),b.roof(0),a.roof(0,-2.4),b.roof(0,-2.4),steel);
    band(a.roof(0,-2.4),b.roof(0,-2.4),a.roof(.68,-2),b.roof(.68,-2),0xaebcc6);
    beam(a.roof(0,-2.34),b.roof(0,-4.2),.29,.29,white);
    beam(a.roof(0,-4.2),b.roof(0,-4.2),.36,.36,steel);
    band(a.roof(0,-4.32),b.roof(0,-4.32),a.roof(0,-4.73),b.roof(0,-4.73),lights);
  }
  // Mown playing surface and inlaid linework. The centre is open to the sky.
  box(0,1.06,0,90,.12,128,0x49794e);
  for(let j=0;j<14;j++)quad(...rect(0,1.15,(j-6.5)*7.5,68,7.5),j%2?0x5f9455:0x679e5d);
  const line=(x,z,w,d)=>quad(...rect(x,1.2,z,w,d),white);
  line(0,0,68,.19);
  loft([9.05,9.25].map(r=>ring(0,1.2,0,r,r,36)),[white],false);
  for(const s of [-1,1]){
    line(s*34,0,.18,105);line(0,s*52.5,68,.18);
    for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){
      line(0,s*(52.5-d),w,.18);
      for(const u of [-1,1])line(u*w/2,s*(52.5-d/2),.18,d);
    }
    line(0,s*41.5,.4,.4);
    for(const x of [-3.66,3.66]){
      box(x,2.39,s*52.5,.16,2.44,.16,white);
      beam([x,3.61,s*52.5],[x,1.15,s*54.6],.11,.11,steel);
    }
    box(0,3.61,s*52.5,7.5,.16,.16,white);
  }
}

// A wall frame keeps jambs, fins and tracery in the plane of each facade.
function wall(x,z,a=0){
  const c=cos(a),s=sin(a);
  return (u,y,v=0)=>[x+c*u+s*v,y,z-s*u+c*v];
}
function panel(quad,p,x,y,w,h,v,color){
  quad(p(x-w/2,y,v),p(x+w/2,y,v),p(x+w/2,y+h,v),p(x-w/2,y+h,v),color);
}

function arch({quad,glass},p,x,y,w,h,trim,lit=false){
  const pane=lit||glass(0x344759),r=w/2,top=y+h-r;
  const panePoint=(i,t,v)=>p(x+t*cos(PI*i/6),top+t*sin(PI*i/6),v);
  panel(quad,p,x,y,w,top-y,.07,pane);
  for(let i=0;i<6;i++){
    quad(panePoint(i,r,.07),panePoint(i+1,r,.07),p(x,top,.07),p(x,top,.07),pane);
    quad(panePoint(i,r,.19),panePoint(i+1,r,.19),
      panePoint(i+1,1.21*r,.19),panePoint(i,1.21*r,.19),trim);
  }
  for(const s of [-1,1]){
    panel(quad,p,x+s*r*1.1,y,.2*r,top-y,.19,trim);
    quad(p(x+s*r,y,.19),p(x+s*r,top,.19),p(x+s*r,top,.055),p(x+s*r,y,.055),iron);
  }
  panel(quad,p,x,y,r*.11,h,.115,iron);
  panel(quad,p,x,top-.055,w,.09,.12,iron);
  panel(quad,p,x,y-.11,w*1.34,.14,.215,trim);
}

function dial({quad,glow},p,y,r){
  const face=glow(0xffebbc),brass=0xcba064;
  const polar=(a,t,v)=>p(r*t*sin(a),y+r*t*cos(a),v);
  for(let i=0;i<24;i++){
    const a=turn*i/24,b=turn*(i+1)/24;
    quad(polar(a,1.14,.19),polar(b,1.14,.19),polar(b,1,.19),polar(a,1,.19),brass);
    quad(polar(a,1,.15),polar(b,1,.15),p(0,y,.15),p(0,y,.15),face);
    if(i%2===0)quad(polar(a-.05,.95,.21),polar(a+.05,.95,.21),
      polar(a+.05,.72,.21),polar(a-.05,.72,.21),iron);
  }
  for(const [a,t] of [[-1,.64],[1.05,.86]]){
    quad(polar(a-PI/2,.07,.24),polar(a-.04,t,.24),polar(a+.04,t,.24),polar(a+PI/2,.07,.24),iron);
  }
}

function lighthouse(tools){
  const {box,quad,loft,ring,beam,glow}=tools;
  const red=0xc12c38,cream=0xfff9e9;
  // The square 1824 tower rises through the keeper's house. Diagonal
  // daymarks meet across corners, independent of the taper of the walls.
  box(0,.4,0,7.84,6.8,20.9,cream);
  for(const s of [-1,1]){
    loft([rect(0,3.77,s*6.95,8.3,7.6),rect(0,5.34,s*5.98,1.7,5.2)],[slate]);
    const p=wall(s*3.92,0,s*PI/2);
    for(const u of [-1,1]){
      for(const x of [5.2,7.2,9.2])arch(tools,p,u*x,.68,1.02,2.12,white);
      for(const y of [.51,1.21,1.91,2.61,3.31])panel(quad,p,u*3.09,y,1.53,.12,.08,white);
      arch(tools,wall(0,10.45*s,s===1?0:PI),u*1.56,.65,1.14,2.17,white);
    }
    arch(tools,p,0,.15,1.4,2.7,white);
    box(s*4.18,.02,0,.55,.25,2.28,0xb6ac9b);
    box(s*3.99,3.44,0,.21,.22,7.94,white);
    box(0,3.67,s*10.47,8.1,.27,.28,white);
  }
  const radius=y=>3.86-(y-3.78)*.053;
  loft([3.78,13.54].map(y=>rect(0,y,0,2*radius(y),2*radius(y))),[red]);
  for(let i=0;i<4;i++){
    const side=wall(0,0,i*PI/2);
    const p=(x,y,v=0)=>side(x,y,radius(y)+v);
    for(const start of [-4.8,4.8,14.4]){
      const edge=(y,sign)=>Math.min(1,Math.max(-1,(y-start+sign*2.4)/4.8));
      const cuts=[3.8,6.2,8.6,11,13.52];
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],b=cuts[j];
        const q=(y,s)=>p(edge(y,s)*radius(y),y,.025);
        if(edge(a,-1)!==edge(a,1)||edge(b,-1)!==edge(b,1))quad(q(a,-1),q(a,1),q(b,1),q(b,-1),cream);
      }
    }
    for(const s of [-1,1])for(const y of [5.15,8.35,11.65])arch(tools,p,1.26*s,y,.48,1.1,white);
    beam(p(-3.43,10.97,.08),p(3.43,10.97,.08),.21,.23,cream);
  }
  loft([rect(0,13.4,0,6.8,6.8),rect(0,13.9,0,7.45,7.45),rect(0,14,0,7.45,7.45)],[red]);
  const drum=(rows,col)=>loft(rows.map(([y,r])=>ring(0,y,0,r,r,16)),[col]);
  drum([[14,1.92],[14.77,1.6]],red);
  drum([[14.77,1.58],[16.61,1.58]],glow(0xffebb6));
  drum([[16.6,1.82],[17.02,1.48],[17.48,.7],[17.56,.2]],cream);
  for(const y of [14.87,15.68,16.54])drum([[y,1.64],[y+.087,1.64]],iron);
  for(const [x,,z] of ring(0,0,0,1.58,1.58,12))box(x,15.64,z,.1,1.85,.1,iron);
  for(const r of [2.27,4.42]){
    const rail=ring(0,14.92,0,r,r,r<3?12:4,PI/4);
    for(let i=0;i<rail.length;i++){
      const [x,y,z]=rail[i];
      beam(rail[i],rail[(i+1)%rail.length],.08,.08,r<3?white:iron);
      box(x,y-.49,z,.08,.99,.08,iron);
    }
  }
  box(0,17.94,0,.09,1.05,.09,iron);
  beam([-.84,18.22,0],[.84,18.22,0],.08,.16,iron);
}

function harbourClock(tools){
  const {ring,loft,beam,box,quad,glass}=tools;
  const red=0xc74649,cream=0xffedd9,metal=0x463d42;
  const oct=(y,r)=>ring(0,y,0,r,r,8,-PI/8);
  const course=(a,b,r,col)=>loft([oct(a,r),oct(b,r)],[col]);
  course(-2,12.28,4.8,red);
  course(.1,.54,4.94,cream);course(3.17,3.52,4.94,cream);
  course(7.58,7.99,5.65,metal);course(11.15,11.38,4.88,cream);
  course(12.17,12.6,5.09,cream);
  loft([oct(12.6,5.34),oct(14.13,2.54),oct(14.94,1.6)],[0xb6afa2,0xc9bdae]);
  const ledge=oct(9.04,5.58),eaves=oct(12.65,5.36),hip=oct(14.18,2.56);
  for(let i=0;i<8;i++){
    const a=i*PI/4,p=wall(4.435*sin(a),4.435*cos(a),a);
    const pointed=(x,y,w,h)=>{
      const r=w/2,t=y+h-r*1.2;
      panel(quad,p,x,y,w,t-y,.06,glass(0x2b3546));
      quad(p(x-r,t,.06),p(x,y+h,.06),p(x+r,t,.06),p(x,t,.06),iron);
      for(const s of [-1,1]){
        panel(quad,p,x+s*(r+.08),y,.16,t-y,.13,cream);
        quad(p(x+s*r,t,.13),p(x,y+h,.13),p(x,y+h+.33,.13),p(x+s*(r+.23),t,.13),cream);
      }
    };
    if(i%2){
      pointed(0,.36,1.44,2.5);
      for(const x of [-.96,0,.96])pointed(x,4.02,.62,2.8);
    }else{
      arch(tools,p,0,.48,1.14,2.04,cream);
      for(const x of [-1,1])panel(quad,p,x,3.75,.12,3.65,.07,0xa1373e);
    }
    pointed(0,8.05,.97,3.07);
    beam(ledge[i],ledge[(i+1)%8],.095,.095,iron);
    for(let j=0;j<8;j++){
      const x=(j-4)*.532;
      panel(quad,p,x,7.94,.071,1.13,.72,iron);
    }
    beam(eaves[i],hip[i],.078,.079,metal);
    beam(hip[i],oct(14.99,1.6)[i],.078,.079,metal);
    for(const s of [-1,1]){
      beam(p(s*1.55,6.85,0),p(s*1.55,7.63,.74),.12,.15,iron);
    }
  }
  box(0,15.85,0,2.34,2.48,2.34,cream);
  for(let i=0;i<4;i++){
    const a=PI*i/2,p=wall(sin(a)*1.17,cos(a)*1.17,a);
    dial(tools,p,16.06,.92);
    quad(p(-1.32,17,.2),p(0,18.2,.2),p(1.32,17,.2),p(0,17,.2),cream);
    for(const s of [-1,1]){
      beam(p(s*1.43,16.94,.19),p(0,18.25,.19),.25,.18,metal);
      beam(p(s*1.12,14.8,.03),p(s*1.12,17.14,.03),.16,.18,metal);
    }
  }
  loft([rect(0,17,0,2.7,2.7),rect(0,18.15,0,.36,.36)],[slate]);
  box(0,18.73,0,.1,1.38,.1,metal);
  box(0,19,0,.87,.11,.11,metal);
}

function wheel({box,beam,quad,loft,ring,glass,glow}){
  const steel=0xf6f5ed,blue=0x377d9f,bulbs=glow(0xc0ecff);
  const n=30,h=21.68;
  const at=(i,r,z)=>[r*sin(turn*i/n),h+r*cos(turn*i/n),z];
  const strip=(a,b,x,y,color)=>{
    const shift=p=>[p[0]+x,p[1]+y,p[2]];
    quad(a,b,shift(b),shift(a),color);
  };
  box(0,-.95,0,22.3,3.6,16.68,0x97949a);
  box(0,.87,0,22.44,.25,16.82,steel);
  for(const s of [-1,1]){
    for(const x of [-9,9]){
      box(x,1.54,s*6.8,2.3,1.1,2.4,blue);
      beam([x,1.55,s*6.8],[0,h,s*3.4],.93,.95,steel);
      beam([x,1.55,s*6.8],[x*.12,h-3.4,s*3.5],.32,.32,0xb0c3d4);
    }
    beam([-6,8.17,s*5.66],[6,8.17,s*5.66],.36,.45,steel);
    for(let i=0;i<n;i++){
      const a=turn*i/n;
      // Two independent rim trusses with staggered spoke roots.
      const z=s*1.46;
      beam(at(i,18.04,z),at(i+1,18.04,z),.26,.26,steel);
      quad(at(i,16.4,z),at(i+1,16.4,z),at(i+1,16.63,z),at(i,16.63,z),bulbs);
      for(const j of [i,i+1]){
        strip(at(j,18,z),at(i+.5,16.46,z),.13*cos(a),-.13*sin(a),steel);
        strip(at(i+.5,1.5,s*2.7),at(j,16.5,z),.14*cos(a),-.14*sin(a),steel);
      }
      if(i%2===0)beam(at(i,1.3,s*2.5),at(i,16.5,z),.17,.19,steel);
    }
    // Flanged hub and axle, with a luminous outer boss.
    const hub=(z,r)=>Array.from({length:16},(_,i)=>at(n*i/16,r,s*z));
    loft([hub(0,1.36),hub(2.7,2.02),hub(3.6,2.02),hub(4.14,1.38)],[steel],false);
    loft([hub(4.15,1.25),hub(4.24,1.25)],[bulbs]);
  }
  for(let i=0;i<n;i++){
    const [x,y]=at(i,18.02,0);
    beam([x,y,-1.56],[x,y,1.56],.2,.22,steel);
    box(x,y-.26,0,.28,.55,.29,iron);
    const cabin=(dy,w,d)=>ring(x,y+dy,0,w,d,8,PI/8);
    const sill=cabin(-2.03,1.09,1.39),top=cabin(-.64,1.08,1.38);
    const base=cabin(-2.59,.77,1.09),cap=cabin(-.4,.88,1.24);
    loft([base,sill],[i===0?iron:blue],false);
    loft([sill,top],[glass(0x315574)],false);
    loft([top,cap],[steel],false);
    for(const s of [-1,1]){
      const z=s*1.287;
      const p=wall(x,z);
      panel(quad,p,0,y-2.03,.079,1.41,0,steel);
      panel(quad,p,0,y-2.18,.86,.12,0,bulbs);
    }
    for(let k=1;k<7;k+=2){
      quad(cap[0],cap[k],cap[k+1],cap[k+2],steel);
      quad(base[0],base[k],base[k+1],base[k+2],iron);
    }
  }
  for(const s of [-1,1]){
    box(0,1.57,s*3.07,9.2,1.15,2.56,0xb9bfc1);
    for(let j=0;j<5;j++)box(4.99+.72*j,1.48-.12*j,s*3.07,.72,1.2-.24*j,2.49,steel);
    box(0,1.93,s*7.36,12.8,1.85,1.67,glass(0x48738c));
    box(0,3.02,s*7.36,13.1,.42,2.02,blue);
  }
}

function silos({quad,box,ring,loft,glass,glow}){
  const concrete=0xc3b8a6,trim=0xdcd3c5;
  const panes=[0x52738a,0x7494a5,0x395369,0x64899e,0x90a4ab].map(v=>glass(v));
  // Six rows of seven concrete grain bins. Only perimeter bins carry
  // full-height fluting. The glass covers on the roof trace all 42 tubes.
  box(10.65,12.32,-1.2,40.23,30,27.5,concrete);
  for(let j=0;j<6;j++)for(let i=0;i<7;i++){
    const x=10.65+(i-3)*5.78,z=-1.2+(j-2.5)*5.39;
    const circle=(y,r)=>ring(x,y,z,r,r*.94,12);
    if(i===0||i===6||j===0||j===5){
      loft([circle(-3,2.98),circle(27.5,2.98)],[0xc0b5a3,0xbfb6a8,0xccc2ac],false);
    }
    loft([circle(30.47,2.23),circle(30.66,2.23)],[trim],false);
    const cap=circle(30.66,2.23);
    for(let k=0;k<12;k+=2)quad([x,30.7,z],cap[k],cap[k+1],cap[(k+2)%12],panes[(i+j)%3]);
  }
  box(10.65,28.91,-1.2,41.09,3.19,32.95,trim);
  for(const s of [-1,1]){
    box(10.65,29,-1.2+s*16.51,40.1,1.49,.14,panes[2]);
    for(let j=-3;j<=3;j++)box(10.65+j*5.78,29,-1.2+s*16.65,.24,1.73,.24,concrete);
  }
  const x=-20.93,z=.97;
  box(x,25.05,z,17.6,57.9,36.6,concrete);
  box(x,3.1,z,17.77,5.83,36.77,panes[2]);
  box(x,6.34,z,19.49,.53,38.25,trim);
  // Glazed link between the elevator and the bin block, with a recessed
  // entrance framed by the first three scallops of the south elevation.
  box(-10.83,13.56,-1.16,4.58,33.56,32.68,panes[2]);
  box(-10.83,30.4,-1.16,4.91,.36,32.9,trim);
  box(-.85,2.76,15.14,17.49,5.79,.45,panes[2]);
  box(-.85,5.74,15.53,17.74,.38,3.11,trim);
  for(let j=0;j<4;j++)box(-9.53+j*5.78,2.65,15.55,.51,5.97,.5,concrete);
  for(let j=-3;j<=3;j++){
    panel(quad,wall(-.85,15.46),j*2.18,.11,.1,5.53,0,iron);
    panel(quad,wall(-.85,15.46),j*2.18,4.6,1.64,.16,.02,glow(0xffcd81));
  }
  // Project each diamond out of its reveal. Neighbouring facets see
  // different swatches of sky even at a distance.
  for(let i=0;i<4;i++){
    const a=i*PI/2,n=i%2?8:4,d=i%2?8.8:18.3;
    const p=wall(x+d*sin(a),z+d*cos(a),a);
    const step=(i%2?36.6:17.6)/n;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*step;
      panel(quad,p,u,6.67,.15,20.1,.05,0xa69c8e);
      panel(quad,p,u,0,.52,6.4,.14,trim);
      for(let k=0;k<5;k++){
        const y=28.18+k*5.07;
        panel(quad,p,u,y-.21,step-.32,4.96,.095,iron);
        if(n===8&&(j===3||j===4)){
          for(const s of [-1,1])panel(quad,p,u+.73*s,y+.37,1.21,3.49,.16,panes[2]);
          continue;
        }
        const w=step*.405,h=2.22;
        const corner=(dx,dy,v)=>p(u+dx*w,y+h+dy*h,v);
        const back=[corner(-1,-1,.14),corner(1,-1,.14),corner(1,1,.14),corner(-1,1,.14)];
        const front=[corner(0,-.78,.86),corner(.76,0,.86),corner(0,.78,.86),corner(-.76,0,.86)];
        for(let l=0;l<4;l++){
          const b=(l+1)%4;
          const color=panes[(l+j+2*k)%5];
          quad(back[l],back[b],front[l],front[l],color);
          quad(front[l],back[b],front[b],corner(0,0,1.12),panes[(l+3)%5]);
        }
      }
      const post=u-step/2;
      const [px,,pz]=p(post,0,.02);
      box(px,56.05,pz,.41,4.76,.41,trim);
    }
    panel(quad,p,0,26.98,n*step-.4,.22,.09,glow(0xffd296));
  }
  box(x,54,z,18.12,.64,37.15,trim);
  box(x,54.79,z,11,1.43,13,slate);
  for(const s of [-1,1]){
    box(x+8.8*s,58.4,z,.53,.51,37.12,trim);
    box(x,58.4,z+18.3*s,17.4,.51,.52,trim);
  }
}

function cityHall(tools){
  const {box,beam,quad,loft,ring,glass,glow}=tools;
  const stone=0xd4b995,carved=0xf1dabc,rustic=0xaa947e,roof=0x394e61;
  const sash=glass(0x38485a),lamp=glow(0xffc87b);
  // Grand Parade front. The three projecting pavilions have their own
  // roof masses. The auditorium returns along the back of the block.
  function wing(x,z,w,d,h){
    box(x,2.72,z,w,12.28,d,rustic);
    box(x,(h+8.8)/2,z,w,h-8.8,d,stone);
    for(const [y,t,e] of [[.56,.65,.44],[4.8,.25,.25],[9,.48,.86],[h-.86,.28,.44],[h,.61,1.1]])
      box(x,y,z,w+e,t,d+e,y<1?rustic:carved);
  }
  wing(-1,-8.8,61.29,20,15.8);
  wing(-5.25,15.1,74.5,26.9,14.6);
  box(-5.34,5.4,1.42,73.68,17.37,2.84,stone);
  loft([rect(-5.25,14.86,15.1,74.8,27.2),rect(-5.25,21.3,15.1,58,3.3)],[roof]);
  for(const s of [-1,1]){
    const x=-1+36.2*s;
    wing(x,-11.5,13.3,26,16.32);
    loft([rect(x,16.48,-11.5,13.4,26.3),rect(x,21.65,-11.5,5.1,17.8),
      rect(x,23,-11.5,.32,13.1)],[roof]);
    loft([rect(-1+20*s,16,-8.8,20.6,20.3),rect(-1+20*s,19.73,-8.8,20.6,1.4)],[slate]);
    box(x,17.43,-23.04,5.37,2.34,3.77,stone);
    loft([rect(x,18.53,-23.04,5.84,4.01),rect(x,20.72,-23.04,.28,4.01)],[stone]);
    for(const u of [-1,1]){
      box(x+u,17.61,-24.98,.91,1.62,.16,sash);
      beam([x+u*3.05,18.85,-25.2],[x,20.75,-25.2],.52,.48,carved);
      box(x,22.94,-11.5+u*7.12,.27,2.03,.27,iron);
      box(x+u*2.4,9.76,-24.96,3.23,.4,1.46,carved);
    }
    box(x-s*8.34,19.21,-7.3,1.33,5.18,3.24,stone);
    box(x-s*8.34,21.75,-7.3,1.68,.52,3.61,carved);
    const side=wall(x+s*6.65,-11.5,s*PI/2);
    for(let k=-2;k<=2;k++){
      arch(tools,side,k*4.9,10.1,1.98,4,carved);
      for(const y of [1.2,5.4])panel(quad,side,k*4.9,y,1.8,2.76,.1,sash);
    }
    for(let j=0;j<6;j++){
      const end=j>3,bay=end?33.15+6.1*(j-4):12.84+j*4.66;
      const u=-1+s*bay,z=end?-24.5:-18.8;
      const p=wall(u,z,PI);
      for(const y of [1.39,5.36,10.12]){
        arch(tools,p,0,y,1.9,y>10?3.85:2.74,end?carved:stone,(j*s+Math.floor(y))%7===0?lamp:false);
      }
      box(u-2.19*s,12.19,z-.25,.54,5.94,.58,stone);
      box(u-2.19*s,14.96,z-.36,.94,.47,.81,carved);
      box(u-2.19*s,4.61,z-.12,.88,8.11,.38,rustic);
      if(!end){
        box(u,17.12,-17.02,2.07,1.54,2.73,sash);
        box(u,17.88,-17.02,2.39,.28,3.14,roof);
      }else{
        for(const v of [-1,1])beam(p(v*1.78,14.41,.35),p(0,15.36,.35),.32,.32,carved);
        for(let k=-3;k<=3;k++)panel(quad,p,k*.41,9.84,.17,.66,1.04,carved);
        box(u,10.52,z-1.04,3.12,.18,.23,carved);
      }
      for(let k=-2;k<=2;k++)panel(quad,p,.84*k,16.11,.24,.93,.36,carved);
    }
    box(x,17.24,-24.6,13.61,.34,.84,carved);
    box(-1+20*s,17.11,-18.92,20.68,.36,.81,carved);
  }
  const rear=wall(-5.25,28.55);
  for(const s of [-1,1]){
    const flank=wall(-5.25+s*37.25,15.1,s*PI/2);
    for(let j=-2;j<=2;j++){
      const u=j*5.12;
      for(const y of [1.25,5.5,10.25]){
        panel(quad,flank,u,y,2.58,2.94,.08,stone);
        panel(quad,flank,u,y+.14,2.19,2.57,.13,sash);
        panel(quad,flank,u,y+.1,.16,2.66,.19,carved);
        panel(quad,flank,u,y+1.94,2.18,.13,.2,carved);
      }
    }
  }
  for(let i=-5;i<=5;i++){
    const u=i*6.48;
    panel(quad,rear,u,9.91,2.42,3.34,.13,sash);
    for(const s of [-1,1]){
      panel(quad,rear,u+s*.9,1.26,1.42,2.71,.15,sash);
      panel(quad,rear,u+s*.9,5.4,1.42,2.68,.15,sash);
    }
    box(u-8.46,7,28.68,.57,13.74,.66,stone);
    box(u-5.25,17.5,24.3,2.7,1.55,3.6,slate);
  }
  // Entrance loggia, coupled Corinthian shafts and a deep triangular pediment.
  wing(-1,-14.1,21.05,19.8,18.5);
  const front=wall(-1,-24,PI);
  for(let i=-2;i<=2;i++){
    arch(tools,front,i*3.11,10.11,1.92,4.49,carved);
    arch(tools,front,i*3.11,2.04,2.16,5.08,stone,i===0?lamp:false);
    panel(quad,front,i*3.11,15.25,.85,.91,.12,lamp);
  }
  for(const s of [-1,1]){
    for(const u of [1.52,4.6,8.26,9.46]){
      const x=-1+s*u;
      box(x,6.1,-24.57,1,8.68,1.14,rustic);
      box(x,10.07,-24.57,1.26,.6,1.41,carved);
      loft([[10.37,.47],[16.91,.39],[17.39,.68]].map(([y,r])=>ring(x,y,-24.62,r,r,8)),[carved],false);
    }
    for(let j=0;j<3;j++)box(-1+s*(2.2+j*2),10.92,-25.07,.14,5.74,.14,white);
  }
  box(-1,.45,-24.86,20.15,3.04,1.91,rustic);
  for(let j=0;j<7;j++)box(-1,1.06-.15*j,-25.96-.35*j,15+j*.35,1.95-.3*j,.38,stone);
  box(-1,8.39,-25.27,10.56,.6,2.48,carved);
  box(-1,9.64,-26.31,10.38,.21,.31,carved);
  for(let j=-8;j<=8;j++)panel(quad,front,j*.61,8.63,.26,.93,2.36,carved);
  box(-1,17.82,-24.81,21.63,1.02,2.18,stone);
  box(-1,18.54,-24.81,22.31,.38,2.59,carved);
  loft([rect(-1,18.56,-21.43,22,8.46),rect(-1,22.93,-21.43,.19,8.46)],[stone]);
  for(let j=-12;j<=12;j++)box(-1+.84*j,17.89,-25.99,.31,.4,.34,carved);
  for(const s of [-1,1]){
    beam(front(11*s,18.65,1.82),front(0,23,1.82),.79,.57,carved);
    for(let i=1;i<8;i++)panel(quad,front,i*s,19.1,.42,(8-i)*.28,1.76,carved);
  }
  panel(quad,front,0,19.59,1.36,1.78,1.85,rustic);

  // The carillon stands behind the portico, centred on the hall's cross axis.
  const tower=(y,w,h,col)=>box(-1,y,-3,w,h,w,col);
  tower(22.6,8.15,12,stone);
  tower(28.67,9.41,.89,carved);
  tower(30.87,7.32,4.23,stone);
  tower(33.14,7.79,.52,carved);
  for(let i=0;i<4;i++){
    const a=i*PI/2,p=wall(-1+4.08*sin(a),-3+4.08*cos(a),a);
    const face=wall(-1+3.67*sin(a),-3+3.67*cos(a),a);
    for(const s of [-1,1]){
      arch(tools,p,s*1.82,21.71,1.14,4.63,carved);
      beam(p(s*3.66,19.13,.04),p(s*3.66,27.99,.04),.68,.81,carved);
      beam(face(s*2.84,32.61,.29),face(0,34.24,.29),.52,.42,carved);
      panel(quad,face,s*2.24,29.12,.44,3.57,.14,carved);
    }
    dial(tools,face,30.92,1.36);
  }
  loft([[33.39,3.78],[34.29,3.3],[36.16,2.89],[37.26,2.09],[38.06,.83],[39.58,.61],
    [39.91,.84],[40.74,.12]].map(([y,r])=>ring(-1,y,-3,r,r,12)),[slate,roof]);
  box(-1,41.45,-3,.17,1.66,.17,iron);
}

function terrace(tools,plots){
  const {box,beam,quad,glass,glow}=tools;
  const chalk=0xfff7df,teak=0x754432;
  for(const [x,w,floors,color,shutter,step] of plots){
    const h=1.06+3.31*floors+step,d=10.6+step*2,z=7.58;
    const p=wall(x,z);
    box(x,(h-4)/2,z-d/2,w,h+4,d,color);
    box(x,.12+step,z+.04,w,.88,.19,0x868683);
    box(x,h+.06,z-d/2,w-.28,.15,d-.41,0x968e85);
    box(x,h+.32,z-.08,w,.7,.36,color);
    box(x,h+.69,z-.03,w+.06,.15,.53,chalk);
    box(x,h-.02,z,.99*w,.21,.32,chalk);
    for(const s of [-1,1])box(x+s*(w-.22)/2,h+.19,z-d/2,.22,.45,d,chalk);
    box(x-w*.27,h+.73,z-d+.82,.85,1.49,.88,color);
    box(x-w*.27,h+1.47,z-d+.82,1.01,.21,1.08,chalk);
    // Divided sashes, folding shutters and a fanlight over the panelled door.
    const xDoor=floors===1?0:-2.01;
    for(let floor=0;floor<floors;floor++){
      const y=step+floor*3.31;
      for(const u of [-2.01,0,2.01]){
        if(!floor&&u===xDoor)continue;
        panel(quad,p,u,y+1.12,1.23,1.97,.055,chalk);
        panel(quad,p,u,y+1.26,.97,1.69,.09,u===0?glow(0xffd495):glass(0x426379));
        panel(quad,p,u,y+1.24,.06,1.71,.12,chalk);
        for(const v of [1.84,2.36])panel(quad,p,u,y+v,1,.068,.13,chalk);
        box(x+u,y+1.1,z+.14,1.46,.14,.34,chalk);
        for(const s of [-1,1]){
          panel(quad,p,u+s*.76,y+1.23,.29,1.78,.105,shutter);
          for(let i=0;i<3;i++)panel(quad,p,u+s*.76,y+1.39+i*.65,.32,.069,.14,teak);
        }
      }
    }
    const door=x+xDoor;
    panel(quad,p,xDoor,.57+step,1.46,2.59,.06,chalk);
    panel(quad,p,xDoor,.6+step,1.17,2.16,.1,shutter);
    panel(quad,p,xDoor,2.8+step,1.19,.31,.13,glass(0x334952));
    for(const s of [-1,1])for(const y of [1,1.91]){
      panel(quad,p,xDoor+s*.27,y+step,.42,.7,.15,teak);
      panel(quad,p,xDoor+s*.27,y+.06+step,.35,.58,.18,shutter);
    }
    box(door,3.21+step,z+.16,1.84,.21,.55,chalk);
    box(x,step-.48,z+.67,w-.12,2.05,1.32,0x97918b);
    for(let j=0;j<4;j++)box(door,step-.09-.14*j,z+1.47+.3*j,1.8,1.29-.28*j,.31,0xd8d1c0);
    for(const s of [-1,1]){
      const end=x+s*(w/2-.08),start=door+s*.93;
      if(Math.abs(end-start)<.6)continue;
      beam([start,step+1.41,z+1.21],[end,step+1.41,z+1.21],.086,.09,iron);
      for(let j=0;j<6;j++)box(start+(end-start)*j/6,step+.94,z+1.21,.059,.95,.059,iron);
    }
  }
}

function cableStation(tools,upper){
  const {box,beam,loft,ring,glass,quad,glow}=tools;
  const concrete=upper?0x99938a:0xdbd5bc,trim=0xe8e3d7,pane=glass(0x35495a);
  // Short sections of rope terminate at the guide sheaves. Both stations
  // can follow the sampled mountainside without a kilometre-long collider.
  const x=upper?0:-11.52,sign=upper?-1:1,z=upper?-12.6:11;
  const y=upper?11.45:13.24;
  const deck=(cx,cz,w,d,h,col)=>{
    box(cx,(h-12)/2,cz,w,h+12,d,col);
    box(cx,h+.09,cz,w+.33,.29,d+.32,trim);
  };
  if(upper){
    deck(0,-.49,16.25,24.22,8.74,concrete);
    deck(0,-3.24,14,18.74,12.24,0x8e8981);
    deck(0,.13,6.2,19.3,14.06,concrete);
    deck(0,12.31,9.28,5.62,4.17,0xa09b91);
    for(const s of [-1,1]){
      deck(s*5.8,10.33,4.8,5.02,5.09,concrete);
      box(s*6.2,9.69,6.23,1.06,1.91,.12,pane);
      box(s*2.71,15.21,8,.081,3.72,.081,iron);
      for(let i=0;i<7;i++)panel(quad,wall(s*8.125,0,s*PI/2),i*3.4-10,5.36,2.64,2.39,.07,pane);
    }
    for(let i=-1;i<=1;i++)beam([i*.88,10.75,9.74],[i*.88,5.42,15.05],.11,.11,iron);
    box(0,5.1,14.91,3.6,1.58,1.16,slate);
  }else{
    deck(-3.53,3.76,30.61,14.2,8.17,concrete);
    deck(-3,-7.58,22.48,9.11,5.31,0xb8ab95);
    deck(x,3.44,14.1,15.12,14.12,0xbdb8ab);
    deck(1.67,2.01,11.17,11.76,10.68,concrete);
    deck(14.21,.07,9.86,9.9,5.16,concrete);
    for(let i=-3;i<=3;i++)panel(quad,wall(-3,-12.135,PI),i*2.87,1,2.48,3.34,.07,pane);
    for(let i=-1;i<=2;i++)panel(quad,wall(2.57,10.86),i*3.54,4.86,2.99,2.41,.07,pane);
    for(let i=-2;i<=2;i++)panel(quad,wall(x,11),i*2.65,2.16,2.24,3.53,.09,pane);
    box(-3,4.7,-12.68,23.63,.52,2.24,trim);
    for(const s of [-1,1])box(-3+10.49*s,1.55,-13.26,.32,6.52,.32,concrete);
  }
  for(const s of [-1,1]){
    const u=x+s*3.21;
    const slope=upper?-.64:.17;
    const platform=y+2.57*slope-5.62;
    box(u,(y+platform)/2,z+sign*.09,5.79,y-platform,.27,0x262d32);
    box(u,y+.41,z+.21*sign,5.96,.37,.71,trim);
    box(u,y-.04,z+.44*sign,2.33,.35,.44,iron);
    box(u,platform-.26,z+.83*sign,6.1,.52,2.24,concrete);
    beam([u,y,z],[u,y+slope*5,z+sign*5],.21,.22,slate);
    box(u,y+slope*5,z+5*sign,1.46,.43,.59,iron);
    for(const t of [-1,1])beam([u+t*2.78,y+.51,z],[u+t*.51,y+slope*5,z+5*sign],.16,.19,slate);
    for(const t of [-1,1]){
      const rx=u+t*.49;
      beam([rx,y,z],[rx,y+slope*5,z+sign*5],.102,.102,iron);
    }
    if(s<0)continue;
    // Round rotating cabin parked just clear of the portal.
    const v=z+2.57*sign,h=y+2.57*slope;
    box(u,h-.14,v,1.47,.49,2.16,iron);
    beam([u,h,v],[u,h-2.05,v],.38,.38,iron);
    const c=(dy,r)=>ring(u,h+dy,v,r,r,12);
    loft([c(-5.34,1.88),c(-4.57,2.26)],[0xb92f32],false);
    loft([c(-4.57,2.26),c(-2.71,2.26)],[glass(0x30526a)],false);
    loft([c(-2.71,2.26),c(-2.21,2.06),c(-1.98,.76)],[0xe24c42]);
    for(const [a,,b] of c(0,2.23))box(a,h-3.62,b,.084,2.02,.084,iron);
    loft([c(-5.42,1.91),c(-5.25,1.94)],[iron]);
    box(u,y-.33,z+sign*.31,2.46,.1,.26,glow(0xffe3ab));
  }
}

export function capetownLandmarks(site){
  site('開普敦體育場',-33.9034473,18.4111472,141,stadium,-.213);
  site('綠點燈塔',-33.9014222,18.3999212,11,lighthouse,.605);
  site('維多利亞與阿爾弗雷德碼頭鐘樓',-33.9064795,18.4221627,5.7,harbourClock,.089-PI/8);
  site('開普敦摩天輪',-33.9026833,18.4192895,14,wheel,.687);
  site('蔡茨非洲當代藝術博物館',-33.9084083,18.4229938,34,silos,.1);
  site('開普敦市政廳',-33.9253984,18.4237738,47,cityHall,-.714);
  // Keep the alley between the two groups of Chiappini Street houses.
  site('波卡普彩屋南段',-33.9206665,18.4143907,10,t=>terrace(t,[
    [-3.12,6.74,2,0x26b9b2,0x214b57,.12],[3.57,6.57,1,0xffbe39,0x205b50,.21]
  ]),.824);
  site('波卡普彩屋北段',-33.9205165,18.4145576,15,t=>terrace(t,[
    [-10.78,7.03,1,0xf47e98,0x623445,.12],[-3.91,6.59,2,0x91c453,0x314b47,.26],
    [3.83,6.65,2,0x559dda,0x254872,.03],[10.54,6.67,1,0xf88252,0x7c3132,.18]
  ]),.824);
  site('桌山纜車山下站',-33.9483928,18.4032055,20,t=>cableStation(t,false),-.01);
  site('桌山纜車山頂站',-33.9573686,18.4029618,16,t=>cableStation(t,true),-.01);
}
