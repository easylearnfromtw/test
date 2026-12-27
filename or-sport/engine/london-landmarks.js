// Local survey axes follow the river façades, cathedral nave and bridge deck.
// The Palace dimensions below are measured from the centre of Elizabeth Tower.
const {PI,sin,cos,hypot,min,max}=Math;
const sides=[-1,1],turn=2*PI;
const honey=0xc5a371,cream=0xe3c594,umber=0x94704c,shade=0x644b37;
const slate=0x37444c,lead=0x536165,gold=0xe6ad43,ink=0x102e4b;
const stone=0xcec6b4,trim=0xede4ce,granite=0x9e988c;
const directions=[[0,-1],[1,0],[0,1],[-1,0]];

// u always increases to the viewer's right, including on the reverse dials.
function wall(x,z,nx,nz){
  return (u,y,out=0)=>[x+u*nz+nx*out,y,z-u*nx+nz*out];
}

function panel({quad},p,u,y,w,h,d,color){
  const a=u-w/2,b=u+w/2;
  quad(p(a,y,d),p(b,y,d),p(b,y+h,d),p(a,y+h,d),color);
}

function stripe({quad},a,b,[x,y,z],color){
  quad(a,b,[b[0]+x,b[1]+y,b[2]+z],[a[0]+x,a[1]+y,a[2]+z],color);
}

function rect(x,y,z,w,d=w){
  return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];
}

// Profiles use level, radius, material below that level. Pair adjacent cap
// triangles into quads, even on the ends of the horizontal spindle.
function cap({quad},points,color){
  for(let i=1;i<points.length-2;i+=2)quad(points[0],points[i],points[i+1],points[i+2],color);
}

function profile(m,x,z,n,levels,rot=PI/n){
  let prev;
  for(const [y,r,c] of levels){
    const next=m.ring(x,y,z,r,r,n,rot);
    if(prev)m.loft([prev,next],[c],false);
    else cap(m,next,levels[1][2]);
    prev=next;
  }
  cap(m,prev,levels.at(-1)[2]);
}

function hip({join},x,z,y,w,d,h,ridgeW,ridgeD,c){
  join(rect(x,y,z,w,d),rect(x,y+h,z,ridgeW,ridgeD),c);
}

function lancet(m,p,u,y,w,h,color,frame=cream){
  const a=u-w/2,b=u+w/2,k=y+h-min(w*.48,h*.26),v=y+h;
  const {quad}=m;
  // Splayed jambs, a stone transom and a bifurcated pointed light.
  for(const [edge,s] of [[a,-1],[b,1]]){
    quad(p(edge,y,.05),p(u,y,.05),p(u,v,.05),p(edge,k,.05),color);
    quad(p(edge,y,.05),p(edge+s*.16,y-.1,.22),p(edge+s*.16,k,.22),p(edge,k,.05),s<0?shade:umber);
    quad(p(edge,k,.05),p(u,v,.05),p(u,v+.2,.22),p(edge+s*.16,k+.06,.22),frame);
  }
  panel(m,p,u,y,min(.17,w*.1),h,.13,frame);
  panel(m,p,u,y+h*.61,w,.14,.16,frame);
}

function dial(m,p){
  const {quad,glow}=m;
  const y=54.9;
  const point=(a,r,d,t=0)=>p(r*sin(a)+t*cos(a),y+r*cos(a)-t*sin(a),d);
  function band(r,R,d,c,n){
    for(let i=0;i<n;i++){
      const a=turn*i/n,b=turn*(i+1)/n;
      quad(point(a,r,d),point(a,R,d),point(b,R,d),point(b,r,d),c);
    }
  }
  function mark(a,r,R,w,d,c,offset=0,skew=0){
    quad(point(a,r,d,offset-w/2),point(a,R,d,offset+skew-w/2),
      point(a,R,d,offset+skew+w/2),point(a,r,d,offset+w/2),c);
  }
  panel(m,p,0,y-4.35,8.7,8.7,.04,0x244153);
  for(const s of sides)for(const t of sides){
    const jewel=(u,v,d)=>p(s*u,y+t*v,d);
    quad(jewel(4.26,1.54,.08),jewel(4.26,4.26,.08),jewel(1.54,4.26,.08),jewel(3,3,.08),gold);
    quad(jewel(3.56,2.76,.14),jewel(4.04,3.56,.14),jewel(3.56,4.04,.14),jewel(2.76,3.56,.14),ink);
    quad(jewel(3.54,3.02,.19),jewel(3.85,3.54,.19),jewel(3.54,3.85,.19),jewel(3.02,3.54,.19),gold);
  }
  const circle=Array.from({length:48},(_,i)=>point(i*turn/48,3.56,.16));
  cap(m,circle,glow(0xfff1ce));
  band(3.55,3.94,.18,gold,48);
  band(3.42,3.62,.2,ink,48);
  band(2.13,2.24,.21,ink,36);
  band(.82,.91,.22,ink,24);
  for(let i=0;i<60;i++)mark(i*turn/60,i%5?3.22:3.1,3.46,i%5?.065:.14,.24,ink);
  // Restored Prussian blue ironwork. Roman IV is intentional on these dials.
  const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  hours.forEach((numeral,i)=>{
    const a=i*PI/6;
    mark(a+PI/12,.9,2.16,.052,.23,ink);
    mark(a,.18,.84,.065,.23,ink);
    mark(a,2.32,2.4,numeral.length*.29,.25,ink);
    mark(a,3,3.08,numeral.length*.31,.25,ink);
    [...numeral].forEach((ch,j)=>{
      const u=.306*(j-(numeral.length-1)/2);
      if(ch==='I')mark(a,2.38,3.02,.124,.27,ink,u);
      else for(const s of sides){
        const base=ch==='X'?-.132*s:0;
        mark(a,2.38,3.02,.098,.27,ink,u+base,.132*s-base);
      }
    });
  });
  for(const [a,len,w,d] of [[10.1333*PI/6,2.24,.24,.33],[8*PI/30,3.37,.152,.4]]){
    mark(a,-.54,len*.83,w,d,ink);
    quad(point(a,len*.64,d),point(a,len*.8,d,w),point(a,len,d),point(a,len*.8,d,-w),ink);
  }
  cap(m,Array.from({length:12},(_,i)=>point(i*PI/6,.23,.46)),gold);
}

function elizabeth(m){
  const {box,beam,glass,glow}=m;
  const shadow=glass(0x293d46),bright=glow(0xffcb77);
  box(0,23.7,0,11.8,51.4,11.8,honey);
  box(0,1.5,0,12.45,6,12.45,umber);
  for(const y of [4.5,12.2,21.3,30.4,39.5,48.6]){
    box(0,y,0,12.36,.64,12.36,cream);
    box(0,y-.48,0,12.14,.29,12.14,shade);
  }
  box(0,54.78,0,12.94,11.66,12.94,honey);
  for(const [y,w,h,c] of [[49.33,13.68,.84,cream],[49.94,13.25,.39,gold],
    [59.76,13.46,.38,gold],[60.3,13.8,.68,cream],[60.83,13.26,.42,slate],
    [61.25,13.57,.41,gold],[67.24,10.03,.56,gold],[67.88,10.46,.68,slate],
    [68.38,10.22,.36,gold],[73.4,6.53,.52,gold],[78.13,6.8,.37,cream],
    [78.6,6.94,.42,gold],[87.55,2.42,.48,gold]])box(0,y,0,w,h,w,c);
  // Belfry over the clock stage, then the two diminishing iron roofs.
  box(0,64,0,9.35,6.1,9.35,0x24363e);
  hip(m,0,0,68.53,10.28,10.28,4.88,5.8,5.8,slate);
  box(0,75.7,0,5.88,4.5,5.88,lead);
  hip(m,0,0,78.75,6.88,6.88,8.82,2.06,2.06,slate);
  profile(m,0,0,8,[[87.6,1.2],[88.9,1.02,bright],[89.36,1.4,gold],[92.6,.41,slate],
    [93.1,.66,gold],[93.8,.29,gold],[96.3,.065,gold]]);
  for(const [nx,nz] of directions){
    const p=wall(nx*5.9,nz*5.9,nx,nz),face=wall(nx*6.47,nz*6.47,nx,nz);
    const b=wall(nx*4.675,nz*4.675,nx,nz),l=wall(nx*2.94,nz*2.94,nx,nz);
    for(let j=-2;j<=2;j++){
      const u=1.7*j;
      for(const [i,y] of [5.25,13.1,22.2,31.3,40.4].entries()){
        const h=i?7.26:6.1;
        lancet(m,p,u,y,1.15,h,i===3&&j===0?bright:shadow);
        panel(m,p,u,y+.14,.78,h*.28,.18,0x9d8058);
      }
      for(const s of sides){
        const a=u+.79*s;
        panel(m,p,a,4.8,.115,43.6,.14,cream);
      }
      panel(m,b,u,61.65,.32,5.3,.14,gold);
      if(j<2)for(let k=0;k<6;k++)panel(m,b,u+.85,62+k*.73,1.22,.14,.09,lead);
      lancet(m,l,j*1.04,73.87,.68,3.65,j===0?bright:shadow,gold);
    }
    const plinth=wall(nx*6.225,nz*6.225,nx,nz);
    for(const u of [-3.36,-1.68,0,1.68,3.36]){
      panel(m,plinth,u,.54,1.17,3.36,.06,shade);
      panel(m,plinth,u,.65,.92,3.04,.11,honey);
    }
    dial(m,face);
    for(const s of sides){
      for(const offset of [4.56,4.97]){
        panel(m,face,s*offset,50.33,.24,9,.1,shade);
        panel(m,face,s*offset,50.44,.095,8.8,.14,gold);
      }
      beam(face(s*3.94,59.8,.18),face(s*3.94,62.66,.18),.26,.26,gold);
    }
    for(let j=-6;j<=6;j++){
      panel(m,face,j*.77,49.08,.4,.41,.41,umber);
      panel(m,face,j*.77,59.23,.41,.2,.15,gold);
    }
    for(let j=-2;j<=2;j++){
      const r=wall(0,0,nx,nz);
      beam(r(j*1.8,68.58,5.14),r(j*1.02,73.39,2.94),.12,.14,lead);
      beam(r(j*1.23,78.8,3.45),r(j*.37,87.55,1.04),.13,.14,lead);
    }
  }
  for(const i of sides)for(const j of sides){
    const x=i*5.34,z=j*5.34;
    profile(m,x,z,8,[[-1.8,1.46],[48.4,1.46,cream],[49.25,1.92,umber],[60,1.76,cream],
      [61.13,1.85,gold],[62,1.16,slate],[66.7,.43,slate],[67.3,.56,gold],[69.6,.06,gold]]);
    for(const [a,b] of [[i,0],[0,j]]){
      beam([x+a*1.36,4,z+b*1.36],[x+a*1.36,48.6,z+b*1.36],.33,.32,honey);
      beam([x+a*1.62,50,z+b*1.62],[x+a*1.62,60.45,z+b*1.62],.27,.27,gold);
    }
    beam([x*.82,61,z*.82],[x*.82,67.56,z*.82],.67,.67,gold);
    beam([x*.93,68.5,z*.93],[x*.54,73.6,z*.54],.21,.21,gold);
    beam([x*.62,78.8,z*.62],[x*.195,87.66,z*.195],.21,.21,gold);
    beam([x*.57,78.73,z*.57],[x*.57,81.27,z*.57],.2,.2,gold);
  }
}

function victoria(m){
  const {box,glass,glow,beam}=m;
  const window=glass(0x35454a);
  box(0,36,0,19.45,77,19.45,honey);
  box(0,79,0,18.75,10.2,18.75,umber);
  for(const y of [4,16.6,28,40,51,63,74.4,84.3]){
    box(0,y,0,20.7,.8,20.7,cream);
    box(0,y-.68,0,20.12,.41,20.12,shade);
  }
  for(const [nx,nz] of directions){
    const p=wall(nx*9.725,nz*9.725,nx,nz);
    lancet(m,p,0,-.2,10.6,16,0x392f28);
    const q=wall(nx*9.375,nz*9.375,nx,nz);
    for(let i=-2;i<=2;i++){
      const u=i*2.81;
      for(const [j,y] of [18,29.5,41.5,52.5,64.5].entries()){
        const color=(i+j*7)%13===0?glow(0xffc576):window;
        if(j===0||j===4)lancet(m,p,u,y,2.08,8.7,color);
        else{
          panel(m,p,u,y,2.08,8.5,.07,color);
          panel(m,p,u,y,.23,8.5,.16,cream);
          panel(m,p,u,y+5.1,2.08,.2,.19,honey);
        }
      }
      lancet(m,q,u,75.2,2.24,8,shade);
      const [x,,z]=p(u,0);
      m.loft([rect(x,84.6,z,.89),rect(x,86,z,.89),rect(x,88,z,.12)],[honey,cream],false);
    }
  }
  for(const s of sides)for(const t of sides){
    const x=s*9.5,z=t*9.5;
    profile(m,x,z,8,[[-2,2.55],[73.4,2.55,cream],[75,2.86,honey],[84.9,2.23,cream],
      [85.7,2.66,umber],[89,1.87,honey],[95,.57,cream],[96,.1,gold]]);
    for(const y of [17,40,63,84])box(x,y,z,4.99,.81,4.99,honey);
    for(const [a,b] of [[s,0],[0,t]])beam([x+2.34*a,1,z+2.34*b],[x+2.34*a,74,z+2.34*b],.65,.66,honey);
  }
  hip(m,0,0,84,9,9,4.5,5,5,slate);
  profile(m,0,0,8,[[88,2.5],[95,.5,lead],[110,.16,cream],[110.5,.23,gold]]);
}

function palace(m){
  const {box,beam,glass,glow}=m;
  const pane=glass(0x3a4c52),lit=glow(0xffca81);
  const X=x=>x-6.8,Z=z=>z-146.5;
  function wing(x,z,w,d,h,rise){
    box(X(x),(h-3)/2,Z(z),w,h+3,d,honey);
    box(X(x),h-.25,Z(z),w+.69,.77,d+.69,cream);
    box(X(x),h-1,Z(z),w+.46,.42,d+.46,umber);
    if(rise)hip(m,X(x),Z(z),h+.07,w-.45,d-.45,rise,max(1,w-min(w,d)*.86),max(1,d-min(w,d)*.86),slate);
  }
  function spire(x,z,y,w,h){
    m.loft([rect(x,y,z,w),rect(x,y+h*.34,z,w),rect(x,y+h,z,.085)],[cream,honey],false);
  }
  // On the long east front each bay has a raised pier and two-storey
  // tracery. The middle range has an extra row above the string course.
  function front(x,z,nx,nz,length,count,h,simple=false){
    const p=wall(X(x),Z(z),nx,nz),pitch=length/count;
    for(const y of [3.7,10.55,17.65,h-2]){
      const [a,,b]=p(0,y,.19);
      box(a,y,b,nx?.68:length,.46,nx?length:.68,cream);
      panel(m,p,0,y-.59,length,.29,.1,shade);
    }
    for(let i=0;i<count;i++){
      const u=pitch*(i+.5-count/2),w=pitch*.61;
      panel(m,p,u,.35,w*.83,2.67,.07,shade);
      panel(m,p,u,.39,.22,2.67,.14,cream);
      for(const [j,y] of [4.31,11.25].entries()){
        const color=(i*7+j*3)%17===2?lit:pane;
        if(simple){
          panel(m,p,u,y,w,5.21,.05,color);
          panel(m,p,u,y,.19,5.21,.14,cream);
        }else{
          lancet(m,p,u,y,w,5.5,color);
          for(const s of sides)panel(m,p,u+s*w*.255,y,.1,4.46,.127,honey);
        }
      }
      for(const s of sides)panel(m,p,u+s*w*.27,18.19,w*.46,h-20.96,.06,i%13===0?lit:pane);
      for(const j of [-1,0,1])panel(m,p,u+j*pitch*.23,h-1.7,.59,.61,.08,umber);
      const [a,,b]=p(u+pitch/2,0,.39);
      const pier=y=>rect(a,y,b,nx?1.27:.7,nx?.7:1.27);
      m.loft([pier(-.4),pier(h+.48),rect(a,h+(i%3===0?4.9:3.3),b,.09)],[cream,honey],false);
    }
  }
  for(const [z0,z1,h] of [[42.5,107,24],[115.5,178,28],[186.5,251,24]]){
    const z=(z0+z1)/2,d=z1-z0;
    wing(45,z,18,d+.18,h,4);
    front(54,z,1,0,d,12,h);
    for(let i=0;i<6;i++){
      const v=Z(z0+(i+.5)*d/6);
      box(X(41),h+2.31,v,1.85,6.4,2.5,umber);
      box(X(41),h+5.3,v,2.21,.64,2.87,cream);
    }
  }
  // Projecting paired pavilions at Speaker's House and the royal apartments.
  for(const [z,dir] of [[28,-1],[265.5,1]]){
    wing(50,z,22,28.88,24.15,4.4);
    front(61,z,1,0,12,3,24.15);
    for(const s of sides){
      const v=z+s*10.14;
      wing(59.5,v,11.6,8.6,30.4,2.82);
      front(65.3,v,1,0,8.6,2,30.4);
      if(s===dir)front(59.5,v+s*4.3,0,s,11.6,2,30.4);
      for(const a of sides)for(const b of sides)
        spire(X(59.5+a*5.25),Z(v+b*3.86),29.8,1.19,6.34);
    }
    const north=dir===-1;
    const w=north?50:64,x=north?26:20,v=north?18:275;
    wing(x,v,w,9,24,3.4);
    front(x,v+dir*4.5,0,dir,w,north?9:12,24);
  }
  for(const z of [111.25,182.25]){
    wing(48.5,z,11.6,8.59,33,3.5);
    front(54.3,z,1,0,8.59,2,33);
    for(const a of sides)for(const b of sides)spire(X(48.5+a*5.45),Z(z+b*3.92),32.5,1.21,6);
  }

  // Keep the courts open to the sky. Transepts, division lobbies and
  // separate ridges distinguish the Commons and Lords from the river side.
  wing(-2.1,31,12.3,56,23.6,3.4);
  wing(-9.1,23.7,7.9,67.6,23.1,3.2);
  front(-13.05,23.7,-1,0,67.6,12,23.1,true);
  const entrance=wall(X(-9.1),Z(-10.1),0,-1);
  lancet(m,entrance,0,0,4.2,6.67,shade);
  for(const y of [7.4,14.6])for(const u of [-1.73,1.73])lancet(m,entrance,u,y,2.19,6.12,pane);
  for(const a of sides)spire(X(-9.1+a*3.36),Z(-9.8),22.6,1.09,5.2);
  for(const [x,z,w,d,h,rise] of [
    [14,61,56,9,24.25,3.5],[7,85,21,44,27.7,6.2],
    [15,110,63,14,25,4],[9,127,18,25,24.4,4.4],
    [29,146.5,30,12,26.4,5],[12,181,62,11,24.3,4.6],
    [6,163,17,31,24,3.75],[6,225,17,79,26,6.1],
    [25,229,28,9.2,23.5,4.2],[-27.5,205.5,9.6,107,24,4.6],
    [-6,266.5,17,12,25,3],[-29,144.4,68,14,26,5],
    [-44,97,24.5,80,18,11.1],[-61,96,10,72,14,4.5]
  ])wing(x,z,w,d,h,rise);
  front(-32.3,205.5,-1,0,106,19,24,true);
  const hall=wall(X(-44),Z(57),0,-1);
  lancet(m,hall,0,4,11,12,pane);
  for(const s of sides){
    lancet(m,hall,s*8.4,.2,3.1,14.5,shade);
    spire(X(-44+s*11.6),Z(57),16,1.4,6.2);
    for(let i=0;i<8;i++){
      const z=Z(63+i*9.3);
      web(m,[X(-44+s*12.06),18,z],[X(-44+s*1.72),29.19,z],.36,lead);
    }
  }
  for(const [x,z,w,top] of [[7,61,4.2,48],[-1.3,181.6,6.5,46],[41.65,146.7,4.9,47],
    [42,39.5,3.4,37],[41,253,3.4,37],[-28,205,7.9,34]]){
    wing(x,z,w,w,top-9,0);
    hip(m,X(x),Z(z),top-9,w,w,8.9,w*.3,w*.3,slate);
    box(X(x),top,Z(z),w*.46,.6,w*.46,cream);
  }

  // Octagonal Central Tower and its open flying buttresses.
  profile(m,0,0,8,[[-2,11.2],[26,11.2,honey],[28,9.4,cream],[46.7,9.4,umber],
    [48.8,10.2,cream],[50,6.3,lead],[59.3,5.15,honey],[60.1,5.69,cream],
    [62,2.9,slate],[76,.54,lead],[78,.09,gold]]);
  for(let i=0;i<8;i++){
    const a=i*PI/4,x=sin(a),z=cos(a);
    const p=wall(8.69*x,8.69*z,x,z);
    for(const u of [-1.54,1.54])lancet(m,p,u,30,2.3,15,pane);
    beam(p(0,48,.15),p(0,58,-3.92),.59,.63,cream);
    spire(x*8.86,z*8.86,47.8,1.39,6.9);
    spire(x*4.72,z*4.72,58.9,.86,5.6);
  }
}

// Slender lattice webbing needs a silhouette both from the river and from
// below. Two intersecting ribbons suffice between the solid tubular chords.
function web(m,a,b,width,color){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=hypot(dx,dz),l=hypot(h,dy);
  const x=h?dz/h:1,z=h?-dx/h:0;
  for(const axis of [[x,0,z],[z*dy/l,h/l,-x*dy/l]]){
    const q=axis.map(v=>v*width);
    stripe(m,a.map((v,k)=>v-q[k]/2),b.map((v,k)=>v-q[k]/2),q,color);
  }
}

function eye(m){
  const {loft,beam,box,glass,glow}=m;
  const white=0xe6eff0,steel=0x94aab5,light=glow(0xff5468),window=glass(0x49718a);
  const wheel=(angle,r,x=0)=>[x,69+r*cos(angle),r*sin(angle)];
  const slice=(x,y,z,r,n)=>Array.from({length:n},(_,i)=>[x,y+r*cos(turn*i/n),z+r*sin(turn*i/n)]);
  const spindle=[[-5,1],[-4.4,2],[4.7,2],[5.7,1.52],[8,1.48],[18.8,.8]]
    .map(([x,r])=>slice(x,69,0,r,16));
  loft(spindle,[white,white,0xcedce0],false);
  cap(m,spindle[0],light);
  cap(m,spindle.at(-1),steel);
  for(const s of sides){
    box(35.7,.7,s*12.5,5.6,4.3,4.21,0x8b9393);
    const leg=(t,r)=>Array.from({length:10},(_,i)=>{
      const a=i*turn/10;
      return [35.7-29.1*t+r*cos(a),2+67*t,s*(12.5-11.5*t)+r*sin(a)];
    });
    loft([leg(0,1.02),leg(.09,1.38),leg(.54,1.86),leg(1,1.32)],[white,0xd6e5e7,white],false);
    beam([18.3,69,0],[36.7,2.5,s*12.6],.28,.28,steel);
    beam([18.3,69,0],[35.6,2.5,s*12.3],.23,.23,white);
  }
  // White triangular rim with two outer rails and a single inner chord.
  for(const [x,r,w] of [[0,57.88,.84],[-2.1,62.67,.68],[2.1,62.67,.68]]){
    const sections=Array.from({length:65},(_,i)=>{
      const a=i*turn/64;
      return [wheel(a,r-w/2,x-w/2),wheel(a,r+w/2,x-w/2),
        wheel(a,r+w/2,x+w/2),wheel(a,r-w/2,x+w/2)];
    });
    loft(sections,[white],false);
  }
  for(let i=0;i<64;i++){
    const a=i*turn/64,b=(i+1)*turn/64,mid=(a+b)/2,rib=wheel(mid,57.9);
    for(const s of sides){
      web(m,rib,wheel(a,62.67,s*2.1),.31,white);
      web(m,rib,wheel(b,62.67,s*2.1),.31,white);
    }
    web(m,wheel(a,62.67,-2.1),wheel(b,62.67,2.1),.26,steel);
    web(m,wheel(a,62.67,-2.1),wheel(a,62.67,2.1),.25,light);
    const s=i%2?1:-1;
    web(m,wheel(a+s*.32,1.66,s*4.3),wheel(a,58),.23,0x95acb9);
  }
  // All 32 cabins remain level. The hoops turn in bearings carried on
  // the outside of the rim, leaving an unobstructed view along the axle.
  for(let i=0;i<32;i++){
    const a=(i+.27)*turn/32,[,y,z]=wheel(a,65.5);
    const shell=[[-4.03,.74],[-3.48,1.49],[-2.26,1.97],[2.26,1.97],[3.48,1.49],[4.03,.74]]
      .map(([x,r])=>slice(x,y,z,r,8));
    loft(shell,[window],false);
    cap(m,shell[0],glass(0x88acbc));
    cap(m,shell.at(-1),glass(0x88acbc));
    for(const s of sides){
      loft([slice(s*2.01,y,z,2.03,8),slice(s*2.27,y,z,2.03,8)],[white],false);
      beam(wheel(a,62.55,s*2.1),wheel(a,63.75,s*2.1),.67,.77,steel);
      stripe(m,[-2.25,y-.6,z+s*1.92],[2.25,y-.6,z+s*1.92],[0,.23,0],white);
    }
    box(0,y-1.68,z,4.8,.42,2.1,white);
  }
  box(8.2,1.15,0,9.4,2.5,48,steel);
  box(9.9,4.53,0,6.3,.36,50,white);
  for(let i=-3;i<=3;i++)box(11.9,3.28,i*7,.44,2.3,.44,steel);
  for(const s of sides){
    box(0,.27,s*23.5,16,3.62,10.6,0x848f91);
    for(const j of sides){
      const x=j*6.32;
      box(x,5.24,s*23.5,1.18,6.62,9.7,steel);
      hip(m,x,s*23.5,8.18,4.07,13.1,6,3.1,9.4,white);
    }
  }
}

const blue=0x227eb4,oxford=0x155278,rail=0xe5edeb,red=0xab3235;

// A solid vault between the two piers. The soffit and voussoirs follow
// the same section as the open passage through the tower.
function arch(m,z,depth,r,spring,rise,top,c){
  const {quad}=m;
  const section=(a,s,d)=>[sin(a)*(r+d),spring+cos(a)*(rise+d),z+s*depth/2];
  for(let i=-5;i<5;i++){
    const a=i*PI/10,b=(i+1)*PI/10;
    quad(section(a,-1,0),section(a,1,0),section(b,1,0),section(b,-1,0),granite);
    for(const s of sides){
      const p=section(a,s,0),q=section(b,s,0);
      quad(p,q,[q[0],top,q[2]],[p[0],top,p[2]],c);
      const t=s*(1+.36/depth);
      quad(section(a,t,0),section(b,t,0),section(b,t,.58),section(a,t,.58),i%2?trim:stone);
    }
  }
}

function bridgeTower(m,z){
  const {box,beam,glass,glow,quad}=m;
  const dark=glass(0x243b49),roof=0x394e5d;
  // Pointed granite cutwaters and the projecting machinery houses.
  function pier(y,w){
    return [[-16,-10.5],[16,-10.5],[21,-8.8],[25,-5.6],[28.2,-1.3],
      [28.2,1.3],[25,5.6],[21,8.8],[16,10.5],[-16,10.5],[-21,8.8],
      [-25,5.6],[-28.2,1.3],[-28.2,-1.3],[-25,-5.6],[-21,-8.8]]
      .map(([x,v])=>[x*w,y,z+v*w]);
  }
  const end=pier(8,1.01);
  m.loft([pier(-5,1),pier(3,1),pier(3.7,.97),pier(7.45,.97),end],[granite,0xada99e],false);
  cap(m,end,stone);
  for(const s of sides){
    box(13.1*s,10.7,z,6.6,5.43,8.21,stone);
    hip(m,13.1*s,z,13.3,7.22,9,2.4,3.2,4.6,roof);
    const p=wall(16.4*s,z,s,0);
    for(const u of [-2.76,0,2.76])lancet(m,p,u,9.2,1.65,3.25,dark,trim);
    box(7.93*s,24.05,z,4.14,32.2,10.4,stone);
    for(const y of [10,17.7,24.3,32.5,38.6]){
      box(7.93*s,y,z,4.7,.54,10.89,trim);
      box(7.93*s,y-.42,z,4.48,.25,10.7,granite);
    }
  }
  arch(m,z,10.4,5.86,15.7,4.4,24,stone);
  box(0,24.1,z,20.4,.91,10.81,trim);
  box(0,43.48,z,20,8.04,10.4,stone);
  box(0,39.26,z,20.81,.81,11.12,trim);
  box(0,47.42,z,21.18,1.04,11.58,trim);
  hip(m,0,z,47.89,20.44,10.58,15.72,14.86,.62,roof);
  box(0,63.73,z,15.28,.5,.88,granite);
  for(const s of sides){
    const p=wall(0,z+s*5.2,0,s);
    // Open upper span with paired blue lattice girders between the legs.
    for(const h of [24.88,34.62,38.05]){
      beam(p(-6,h),p(6,h),.91,.66,blue);
      for(let j=-2;j<=2;j++){
        const u=j*2.18;
        web(m,p(u-1.09,h),p(u,h+1.14),.26,rail);
        web(m,p(u+1.09,h),p(u,h+1.14),.26,rail);
      }
      beam(p(-6,h+1.24),p(6,h+1.24),.8,.44,blue);
    }
    for(const t of sides){
      web(m,p(5.84*t,26.1),p(-5.84*t,34.6),.47,blue);
      const u=t*7.82;
      for(const y of [11,18.6,25.45,33.3,40.4])
        lancet(m,p,u,y,1.88,y===18.6?4.35:4.96,dark,trim);
      beam(p(t*5.9,10,.2),p(t*5.9,17.4,.2),.55,.55,trim);
      beam(p(t*5.94,25,.15),p(t*5.94,38.8,.15),.58,.58,granite);
      if(s>0)beam(p(t*7.48,63.74,-5.2),p(t*7.48,65.35,-5.2),.3,.3,gold);
    }
    for(let i=-2;i<=2;i++){
      lancet(m,p,i*2.28,40.39,1.58,5.42,i===0?glow(0xffce87):dark,trim);
      panel(m,p,i*2.2,21.5,1.31,1.14,.11,granite);
    }
    // Steep central gables overlap the long hipped ridge.
    const a=p(-3.6,47.93,.23),b=p(3.6,47.93,.23),c=p(.13,56.89,.23),d=p(-.13,56.89,.23);
    quad(a,b,c,d,stone);
    for(const t of sides){
      const q=p(t*3.6,47.93,.23),v=p(t*.13,56.89,.23);
      quad(q,v,p(t*.13,56.89,-3.4),p(t*3.6,47.93,-3.4),roof);
      beam(q,v,.47,.47,trim);
    }
    const g=wall(0,z+5.43*s,0,s);
    lancet(m,g,0,48.7,2.87,5.03,dark,trim);
    const side=wall(s*10,z,s,0);
    for(const y of [16.3,25.33,33.3,40.4])for(const u of [-2,0,2])
      lancet(m,side,u,y,1.12,y===16.3?6:4.75,dark,trim);
    for(const u of [-3.5,3.5])beam(side(u,8,.22),side(u,37,.22),.85,1.13,granite);
    for(const t of sides){
      const x=s*9.86,v=z+t*5;
      profile(m,x,v,8,[[35.3,.2],[37.6,1.56,granite],[40.1,1.31,trim],
        [46.9,1.31,stone],[47.65,1.66,trim],[48.3,1.55,granite],[56.1,.28,roof],[58,.08,gold]]);
      for(const [nx,nz] of [[s,0],[0,t]]){
        const k=wall(x+nx*1.22,v+nz*1.22,nx,nz);
        panel(m,k,0,41,.62,4.33,.07,dark);
      }
    }
  }
}

function towerBridge(m){
  const {box,beam,loft,glass,glow}=m;
  const lamp=glow(0xffdb91);
  // Two fixed decks, a pair of bascules and a clear channel at midspan.
  box(0,8.2,0,18.6,1.54,82.84,0x545b61);
  for(const s of sides){
    const z=41.4*s;
    bridgeTower(m,z);
    box(0,8.19,s*93.7,18.6,1.56,104.6,0x555c61);
    box(0,3.32,138.5*s,22,11,9,granite);
    // Gatehouses on the two abutments.
    const gate=138.5*s;
    arch(m,gate,7.1,5.97,15.5,3.82,22,stone);
    box(0,22,gate,21.5,.65,8.03,trim);
    hip(m,0,gate,22.29,21,7.77,6.93,13.3,1.32,slate);
    for(const t of sides){
      box(t*8.13,15.14,gate,4.32,13.83,7.1,stone);
      const p=wall(t*10.29,gate,t,0);
      for(const u of [-1.55,1.55])lancet(m,p,u,12,2,7,glass(0x354b59),trim);
      profile(m,t*9.53,gate,8,[[19,1.24],[21.63,1.72,stone],[22.45,2,trim],[30,.09,slate]]);
      box(t*7.54,9.08,s*93.8,3.49,.29,104.8,granite);
      for(const d of sides){
        const q=wall(0,gate+d*3.55,0,d);
        lancet(m,q,8.05*t,11,2.3,6.9,glass(0x294350),trim);
      }
      // Paired curved suspension chains with white lattice, hangers and
      // a stiffening truss just below the footway.
      const link=(i,dy=0)=>{
        const f=i/16;
        return [t*9.15,11.95+26.1*(1-f)**2+7.45*f+dy,s*(46.4+88.6*f)];
      };
      const deck=i=>[t*9.15,8.09,link(i)[2]];
      const chord=([x,y,z])=>[[x-.415,y-.34,z],[x+.415,y-.34,z],[x+.415,y+.34,z],[x-.415,y+.34,z]];
      for(const dy of [0,2.28])loft(Array.from({length:17},(_,i)=>chord(link(i,dy))),[blue],false);
      for(let i=0;i<16;i++){
        const a=link(i),b=link(i+1),c=link(i,2.28),d=link(i+1,2.28);
        stripe(m,a,d,[0,.43,0],rail);
        stripe(m,[t*9.25,c[1],c[2]],[t*9.25,b[1],b[2]],[0,.43,0],rail);
        web(m,deck(i),a,.42,blue);
        stripe(m,deck(i),[t*9.15,6.19,b[2]],[0,.35,0],rail);
        stripe(m,[t*9.25,8.09,b[2]],[t*9.25,6.19,a[2]],[0,.35,0],rail);
        if(i%3===1){
          beam(deck(i),[t*9.15,12.61,a[2]],.2,.2,oxford);
          box(t*9.15,12.9,a[2],.5,.68,.5,lamp);
        }
      }
      for(const y of [6.17,8.21])box(t*9.15,y,s*90.7,.69,.5,89.3,blue);
    }
    // The two enclosed high walks share neither glazing nor structure.
    box(s*7.15,42.51,0,3.92,4.99,72.6,glass(0x597587));
    for(const y of [40.22,44.81])box(s*7.15,y,0,4.44,.58,72.61,blue);
    for(const x of [s*5.12,s*9.18]){
      for(let i=-9;i<9;i++){
        stripe(m,[x,40.25,4*i],[x,44.32,4*i+4],[0,.41,0],rail);
        stripe(m,[x+s*.03,44.32,4*i],[x+s*.03,40.25,4*i+4],[0,.41,0],rail);
        stripe(m,[x+s*.06,40.42,4*i],[x+s*.06,44.51,4*i],[0,0,.21],blue);
      }
    }
    box(s*7.54,9.08,0,3.49,.29,82.77,0x93908a);
    box(s*9.18,8.44,0,.62,.51,82.8,blue);
    for(const t of sides){
      beam([s*9.1,7.53,0],[s*9.1,5.69,30.6*t],.79,.71,blue);
      for(let i=0;i<7;i++){
        const v=t*i*4.3;
        web(m,[s*9.1,8.48,v],[s*9.1,7.53-.26*i,v+t*4.3],.27,rail);
        web(m,[s*9.1,8.48,v+t*4.3],[s*9.1,7.53-.26*i,v],.27,rail);
      }
    }
    box(s*9.05,10.17,0,.19,.2,291.63,red);
    box(s*9.05,9.44,0,.23,.38,291.63,rail);
    for(let i=-36;i<=36;i++)stripe(m,[s*9.05,9.21,i*4],[s*9.05,10.22,i*4],[0,0,.18],blue);
    for(let i=-14;i<14;i++)m.quad(...rect(s*2.1,9.016,i*10+5,.14,4.3),rail);
  }
}

function column(m,x,z,y,h,r,c=trim){
  const ring=t=>m.ring(x,t,z,r,r,6);
  m.loft([ring(y),ring(y+h)],[c],false);
  m.box(x,y+h-.27,z,2.63*r,.61,2.63*r,c);
}

function pediment(m,p,w,y,rise){
  const {quad,beam}=m;
  quad(p(-w,y),p(w,y),p(.15,y+rise),p(-.15,y+rise),stone);
  for(const s of sides)beam(p(s*w,y,.2),p(0,y+rise+.17,.2),.74,.62,trim);
  beam(p(-w-.4,y),p(w+.4,y),.8,.57,trim);
}

function cathedral(m){
  const {box,beam,ring,loft,glass,glow}=m;
  const dark=glass(0x354956),lamp=glow(0xffd48b);
  function church(x,z,w,d,h){
    box(x,h/2-1.5,z,w,h+3,d,stone);
    box(x,h-.3,z,w+.88,1.05,d+.88,trim);
    box(x,h-1.6,z,w+.49,.5,d+.49,granite);
  }
  church(-5,0,132,34.3,24.8);
  church(-6,0,140,17.4,31.3);
  hip(m,-5,0,31.42,140,17,4.02,130,.62,lead);
  church(0,0,33.9,72,24.91);
  church(0,0,16.83,74,31.17);
  hip(m,0,0,31.31,16.7,73.7,3.89,.73,67,lead);
  profile(m,59.7,0,16,[[-1,10],[23,10,stone],[24.8,10.4,trim],[31.1,7.73,stone],[34.8,1.4,lead]]);
  for(const s of sides){
    const p=wall(0,17.15*s,0,s);
    for(const x of [-66,-59,-52,-45,-38,-31,30,37,44,51,58]){
      const u=x*s;
      panel(m,p,u,4,3.76,10,.06,granite);
      panel(m,p,u,4.31,3.22,9.46,.1,dark);
      panel(m,p,u,4.31,.24,9.46,.16,trim);
      panel(m,p,u,16.2,3.48,5,.08,granite);
      panel(m,p,u,16.63,2.67,4.2,.14,stone);
      box(x-3.1,12,s*17.41,.94,23.4,1.39,trim);
    }
    // Semicircular transept porches facing the river and the churchyard.
    const z=s*35.33;
    profile(m,0,z,16,[[-1,7.86],[2.21,7.86,granite]]);
    profile(m,0,z,16,[[15,7.12],[16.42,7.28,stone],[17,7.71,trim]]);
    for(let i=-3;i<=3;i++){
      const a=i*PI/7;
      column(m,6.5*sin(a),z+s*6.5*cos(a),2,13.2,.62);
    }
    for(const x of [-6,0,6]){
      const q=wall(x,37*s,0,s);
      panel(m,q,0,18,3.11,9.5,.08,dark);
      panel(m,q,0,18,.28,9.5,.17,trim);
    }
    pediment(m,wall(0,37.53*s,0,s),9.21,31.1,4.45);
    const x=-77.4,v=s*20.34;
    church(x,v,13.8,13.1,38.93);
    for(const [nx,nz] of [[-1,0],[0,s],[1,0]]){
      const q=wall(x+nx*6.9,v+nz*6.55,nx,nz);
      for(const a of [-4.3,4.3])beam(q(a,2,.24),q(a,36,.24),1.13,1.13,trim);
      for(const h of [4,18,30]){
        panel(m,q,0,h,5.83,h===30?6:10.36,.11,granite);
        panel(m,q,0,h+.5,4.11,h===30?5:9.36,.17,h===30?dark:stone);
      }
      if(nx===-1&&s===1){
        cap(m,Array.from({length:20},(_,i)=>q(3.25*cos(i*PI/10),32.9+3.25*sin(i*PI/10),.3)),slate);
        for(let i=0;i<12;i++){
          const a=i*PI/6;
          panel(m,q,2.68*cos(a),32.68+2.68*sin(a),.25,.52,.35,gold);
        }
        for(const a of [-.6,1.13])beam(q(0,32.9,.41),q(2.15*sin(a),32.9+2.15*cos(a),.41),.18,.19,gold);
      }
    }
    profile(m,x,v,10,[[38.74,5.62],[41,6.19,trim],[41.3,3.62,granite],[50,3.62,granite],
      [51,5.21,trim],[52.1,4.5,stone],[55.1,3.1,stone],[59.4,2.3,lead],[61,.68,trim],[65,.13,gold]]);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      column(m,x+4.5*sin(a),v+4.5*cos(a),41,9.69,.57);
    }
  }

  // Wren's two orders on the west front.
  church(-75,0,10.7,26.9,30.8);
  for(const [y,h,w,n] of [[2,13,12.6,12],[16.3,13.6,10.1,8]]){
    box(-82.3,y+h+.35,0,7,1.54,2*w+3.4,trim);
    for(let i=0;i<n;i++)column(m,-84.66,w*(2*i/(n-1)-1),y,h,.69);
  }
  box(-82.72,.15,0,7.2,3.85,28.2,granite);
  pediment(m,wall(-85.87,0,-1,0),11.66,30.74,5.21);
  church(0,0,46.2,46.2,35.3);
  profile(m,0,0,32,[[34.8,20],[40.82,20,stone],[41.52,21.21,trim],
    [41.68,16.86,stone],[51.57,16.86,granite],[52.1,20.55,stone],[53.45,20.96,trim],
    [55.87,19.6,stone],[56.36,20.53,trim],[56.45,16.68,granite],
    [64.16,16.68,stone],[64.7,17.19,trim],[65.85,16.46,lead]]);
  for(let i=0;i<32;i++){
    const a=(i+.5)*PI/16,x=sin(a),z=cos(a);
    column(m,19.42*x,19.42*z,41.36,10.76,.71);
    const p=wall(16.68*x,16.68*z,x,z);
    panel(m,p,0,57.81,1.56,5.33,.12,dark);
    const b=i*PI/16;
    panel(m,wall(16.86*sin(b),16.86*cos(b),sin(b),cos(b)),0,42.39,1.85,8.27,.09,i%8===0?lamp:dark);
  }
  // Raised seams follow the curved lead shell all the way to the lantern.
  const dome=[[65.71,16.4],[69.7,16.21],[73.46,15.31],[77.12,13.53],[80.51,10.58],[83.05,7.19],[84.65,3.8]];
  loft(dome.map(([y,r])=>ring(0,y,0,r,r,32)),[lead,0x647277,0x616d71,0x556269],false);
  for(let i=0;i<16;i++){
    const a=i*PI/8,edge=dome.map(([y,r])=>[(r+.08)*cos(a),y+.045,(r+.08)*sin(a)]);
    for(let j=1;j<edge.length;j++)web(m,edge[j-1],edge[j],.36,0x869396);
  }
  profile(m,0,0,12,[[83.97,4.21],[85.86,4.47,trim],[86.31,2.44,stone],[94.38,2.44,slate],
    [94.88,3.41,trim],[95.7,3.62,stone],[98.4,2.52,lead],[100.24,1.03,lead],
    [101.76,.62,stone],[102.61,1.12,gold],[103.8,.47,gold]]);
  for(let i=0;i<8;i++)column(m,2.83*sin(i*PI/4),2.83*cos(i*PI/4),86,8.56,.39);
  box(0,107.17,0,.5,7.86,.49,gold);
  box(0,108.52,0,.55,.47,4.72,gold);
}

function buckingham(m){
  const {box,glass,glow,beam,quad}=m;
  const portland=0xddd5c1,roof=0x565f65,window=glass(0x354c58),lit=glow(0xffd38c);
  // The quadrangle is the origin. The projecting balcony is on the
  // northeast elevation, normal to the long sightline up The Mall.
  function range(x,z,w,d,h,rise){
    box(x,h/2-1.5,z,w,h+3,d,portland);
    for(const y of [5.42+h*.021,h-1.25,h])box(x,y,z,w+.9,.47,d+.9,trim);
    if(rise)hip(m,x,z,h+.16,w-1,d-1,rise,max(w-12,3),max(d-12,3),roof);
  }
  range(-51,0,31,107.7,20.4,4.6);
  range(-.4,-45.78,71,17.8,19.38,4.8);
  range(-.46,48.63,70.48,23.29,19.96,4.31);
  range(41.81,0,13.98,107.36,21.53,2.47);
  function sash(p,u,y,w,h,c){
    panel(m,p,u,y,w+.52,h+.46,.06,granite);
    panel(m,p,u,y+.2,w,h,.11,c);
    panel(m,p,u,y+.18,.11,h,.16,trim);
    panel(m,p,u,y+.51*h,w,.14,.19,trim);
  }
  for(const s of sides){
    const z=46.91*s;
    range(43.63,z,13.35,13.43,23.19,2.48);
    for(const [v,x,d,n,h] of [[z,50.305,13.43,3,23.19],[25.27*s,48.8,29.98,7,21.53]]){
      const p=wall(x,v,1,0);
      for(let j=0;j<n;j++){
        const u=(j-(n-1)/2)*d/n;
        sash(p,u,.96,1.83,3.52,window);
        sash(p,u,6.82,2.19,5.29,j===3&&s===-1?lit:window);
        sash(p,u,14.3,1.79,3.23,window);
        const [a,,b]=p(u,0,.41);
        box(a,6.56,b,.64,.42,2.86,trim);
        if(j%2===0)pediment(m,wall(a,b,1,0),1.33,12.84,.72);
        else box(a,12.89,b,.7,.41,2.94,trim);
        for(const k of [-1,0,1])panel(m,p,u+.94*k,h-.95,.56,.63,.1,granite);
      }
      for(let j=0;j<=n;j++){
        const u=(j-n/2)*d/n,[a,,b]=p(u,0,.27);
        box(a,12.67,b,.64,12.92,.74,trim);
        box(a,18.96,b,.97,.78,1.16,portland);
      }
      for(let j=0;j<6;j++)panel(m,p,0,.86*j+.42,d,.09,.065,granite);
      box(x+.35,19.58,v,1.1,.68,d+.38,trim);
    }
    for(const [x,v,nx,nz,d,n] of [[42,53.68*s,0,s,12.1,3],[-.4,s<0?-54.68:60.275,0,s,67,14],
      [-.45,s<0?-36.88:36.985,0,-s,66,14]]){
      const p=wall(x,v,nx,nz);
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*d/n;
        for(const y of [1.1,7.16,14.04])panel(m,p,u,y,2.1,y===7.16?4.4:3,.09,window);
        panel(m,p,u,7.16,.17,4.4,.17,trim);
      }
    }
    for(let j=-3;j<=3;j++){
      box(39.6,24.39,j*13.7+s*1.56,1.65,3.36,1.35,granite);
      box(39.6,26.06,j*13.7+s*1.56,2,.47,1.61,stone);
    }
  }
  const rear=wall(-66.5,0,-1,0);
  for(let i=-10;i<=10;i++)for(const y of [1.15,7.4,14.11])sash(rear,i*4.96,y,2.28,3.74,window);
  profile(m,-66,0,12,[[-2,8.4],[17,8.4,stone],[18,9,trim],[21,5,roof]]);
  // Rusticated entrance storey, paired giant columns and a deep balustrade.
  range(41.73,0,18.94,19.47,23.67,2.01);
  const p=wall(51.2,0,1,0);
  for(const u of [-4.72,0,4.72]){
    const door=wall(51.16,-u,1,0);
    panel(m,door,0,0,3.21,3.91,.09,shade);
    for(let j=0;j<6;j++){
      const pt=i=>door(1.605*cos(i*PI/6),3.91+1.39*sin(i*PI/6),.09);
      quad(door(0,3.91,.09),pt(j),pt(j+.5),pt(j+1),shade);
    }
    sash(p,u,6.52,2.68,6.02,window);
    sash(p,u,14.13,2.15,3.86,window);
  }
  for(const s of sides)for(const z of [2.35,7.24,8.88])column(m,51.65,z*s,6.1,13.4,.59);
  box(52.3,6.1,0,4.2,.69,15.31,trim);
  box(54.19,7.63,0,.44,.3,15.33,trim);
  for(let i=-12;i<=12;i++)box(54.19,6.98,i*.615,.24,1.13,.27,stone);
  box(51.61,19.94,0,2.07,.96,19.94,trim);
  pediment(m,wall(52.48,0,1,0),8.21,20.26,3.71);
  box(42.8,33.4,0,.22,16.68,.22,stone);
  beam([42.8,41.6,0],[42.8,42.26,0],.39,.39,gold);
}

function nelson(m){
  const {box,beam,loft,ring}=m;
  const bronze=0x494940,coat=0x817e73;
  for(const [y,w,h,c] of [[-.56,15,2.1,granite],[.78,13.9,.61,stone],[1.35,12.86,.56,granite],
    [1.98,9.13,.81,stone],[4.6,7.56,4.66,granite],[7.08,8.4,.58,stone],[7.64,6.49,.64,granite]])
    box(0,y,0,w,h,w,c);
  profile(m,0,0,16,[[7.81,2.71],[8.47,2.71,bronze],[8.78,2.1,stone],[9.2,2.26,granite],
    [9.6,1.96,stone],[42.3,1.55,0xb1aba0],[42.65,1.88,granite],[43,1.65,bronze],
    [44.97,2.38,bronze],[45.66,2.52,0x716952],[46.31,2.07,granite]]);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    beam([1.66*sin(a),43,1.66*cos(a)],[2.47*sin(a),44.86,2.47*cos(a)],.39,.36,0x696451);
  }
  for(const [nx,nz] of directions)panel(m,wall(nx*3.78,nz*3.78,nx,nz),0,2.89,5.98,3.33,.05,bronze);
  for(const s of sides)for(const t of sides){
    const point=(r,h)=>[s*r,h,t*r];
    beam(point(4.84,.35),point(10.94,.35),2.71,1.71,granite);
    beam(point(6.4,1.53),point(9.14,1.87),1.42,1.14,bronze);
    loft([ring(8.92*s,1.21,8.92*t,.9,.86,6),ring(9.08*s,2.91,9.08*t,.86,.86,6),
      ring(9.15*s,3.44,9.15*t,.42,.4,6)],[bronze],false);
    beam(point(9.18,2.78),point(9.85,2.65),.64,.51,bronze);
    for(const j of sides)beam(point(8.9,1.26),[(10.18+j*.34)*s,1.32,(10.18-j*.34)*t],.47,.54,bronze);
  }
  for(const s of sides)beam([s*.46,46.29,s*.18],[s*.27,48.81,0],.54,.58,coat);
  loft([ring(0,47.19,-.35,.98,.61),ring(0,49.4,0,.61,.45),ring(0,50.48,0,.78,.45),
    ring(0,50.69,0,.38,.36)],[coat,granite],false);
  beam([-.71,50.38,0],[-.86,49.1,.29],.39,.43,coat);
  beam([-.86,49.1,.29],[-1.01,46.29,.54],.12,.14,bronze);
  profile(m,0,.07,8,[[50.55,.29],[51.1,.42,stone],[51.51,.39,stone],[51.62,.58,coat],[51.93,.31,coat]]);
  hip(m,0,0,51.5,1.68,.76,.48,.65,.27,coat);
}

function shard(m){
  const {quad,glass,glow,loft}=m;
  // Separate inclined panes taper to uneven blades. The structural core
  // stops at the viewing gallery, exposing the steelwork in the spire.
  const plan=[[-2,-30],[15,-18.8],[28.4,-5],[27.8,8],[19.8,28],[3,38],[-17,25],[-34,13],[-25,-12]];
  const heights=[287,310,269,290,255,305,282,265,309.6];
  const colors=[0x7da0b3,0x93b3c3,0x7295ae,0x97bace,0x678fa6,0x7194a5,0x63849d,0x88aabb,0x9ebacc];
  const section=(y,f)=>plan.map(([x,z])=>[x*f,y,2.2+(z-2.2)*f]);
  loft([section(-3,.99),section(241,.211),section(245,.185)],[glass(0x39586b)],false);
  cap(m,section(245,.185),lead);
  for(let j=0;j<plan.length;j++){
    const a=plan[j],b=plan[(j+1)%plan.length],h=heights[j];
    function pane(t,y,d=0){
      const f=1-y/318;
      const u=t*(f+.009)+(j%2?.047:-.029)*y/310;
      return [a[0]*(f+d)+(b[0]-a[0])*u,y,2.2+(a[1]-2.2)*(f+d)+(b[1]-a[1])*u];
    }
    const tip=h-(j%2?11:6);
    quad(pane(-.019,-2),pane(1.018,-2),pane(1.018,tip),pane(-.019,h),glass(colors[j]));
    for(let i=0;i<=7;i++){
      const t=i/7;
      const y=h+(tip-h)*t;
      web(m,pane(t,0,.004),pane(t,y,.004),i===0||i===7?.39:.125,0xb3c9d3);
    }
    for(let i=1;i<=68;i++){
      const y=i*3.57;
      const c=i%22===0?0x364e5f:i%11===0?0xa8bdc8:0x57798d;
      const k=i%22===0?1.56:.38;
      quad(pane(0,y,.003),pane(1,y,.003),pane(1,y+k,.003),pane(0,y+k,.003),c);
      if((j*19+i)%7===1){
        const t=(j+i*3)%5/7;
        quad(pane(t,y+.57,.006),pane(t+.14,y+.57,.006),pane(t+.14,y+2,.006),pane(t,y+2,.006),glow(0xffcf92));
      }
    }
    for(let y=245;y<tip-6;y+=6){
      web(m,pane(0,y,.005),pane(1,y+6,.005),.19,0xb8cbd3);
      web(m,pane(1,y+6,.005),pane(0,y+6,.005),.17,lead);
    }
  }
}

export function londonLandmarks(site){
  site('伊麗莎白塔（大笨鐘）',51.500701,-.124574,10,elizabeth,-.118);
  site('西敏宮',51.499386,-.124725,78,palace,-.118);
  site('維多利亞塔',51.498325,-.125360,17,victoria,-.118);
  site('倫敦眼',51.503342,-.119676,28,eye,-.128,0);
  site('倫敦塔橋',51.505516,-.075365,52,towerBridge,-.4,0);
  site('聖保羅大教堂',51.513786,-.098311,57,cathedral,.108);
  site('白金漢宮',51.501108,-.142375,66,buckingham,.584);
  site('納爾遜紀念柱',51.507759,-.127930,13,nelson,.264);
  site('碎片大廈',51.504500,-.086500,35,shard);
}
