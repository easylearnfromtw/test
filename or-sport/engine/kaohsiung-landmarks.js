// Kaohsiung. Plans in metres. Bearings follow the pond paths, quay edges
// and building outlines in OpenStreetMap. The water structures use y = 0.
const {PI,cos,sin,hypot,abs,max,min}=Math;
const turn=2*PI,sides=[-1,1];
const pearl=0xf5f1de,white=0xf4f6f2,ink=0x192031,iron=0x374856;
const scarlet=0xb32c21,lacquer=0x80251f,jade=0x176757,gilt=0xf5bf5b;
const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
const shift=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz];
const rect=(x,y,z,w,d)=>[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];

// Local u is to the right as seen from outside the wall, v is outwards.
function wall(x,z,a=0){
  const c=cos(a),s=sin(a);
  return (u,y,v=0)=>[x+u*c+v*s,y,z-u*s+v*c];
}
function panel({quad},p,u,y,w,h,v,c){
  quad(p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v),c);
}
function stripe({quad},a,b,[x,y,z],c){
  quad(a,b,shift(b,x,y,z),shift(a,x,y,z),c);
}
function cap({quad},points,c){
  for(let k=1;k<points.length-2;k+=2)quad(points[0],points[k],points[k+1],points[k+2],c);
}
// Even-sided profiles, with the finish of each span specified at its end.
function shell(m,rows,closed=true){
  if(closed)cap(m,rows[0][0],rows[1][1]);
  for(let i=1;i<rows.length;i++)m.loft([rows[i-1][0],rows[i][0]],[rows[i][1]],false);
  if(closed)cap(m,rows.at(-1)[0],rows.at(-1)[1]);
}
function drum(m,x,z,n,rows,closed=true){
  shell(m,rows.map(([y,r,c])=>[m.ring(x,y,z,r,r,n,PI/n),c]),closed);
}

function lantern(m,x,y,z,r,c){
  drum(m,x,z,4,[[y-1.12*r,.47*r],[y-.66*r,1.09*r,c],
    [y+.64*r,1.09*r,c],[y+1.06*r,.51*r,c]],false);
  stripe(m,[x-r*.14,y-1.11*r,z],[x-r*.14,y-2.13*r,z],[.28*r,0,0],scarlet);
  stripe(m,[x,y+r,z],[x,y+2.6*r,z],[.056,0,0],lacquer);
}

// A continuous, mitred deck. The turning points also fix the pile locations.
// Keep the openings beneath the spans and between the two ranks of rails.
function pondWalk(m,points,w,spring=false,branch=false){
  const {quad,box}=m,rail=spring?pearl:0x5e756e,stone=spring?0xb0d5e3:0x9ca99f;
  const normals=points.slice(1).map(([x,z],i)=>{
    const dx=x-points[i][0],dz=z-points[i][1],d=hypot(dx,dz);
    return [dz/d,-dx/d];
  });
  const frames=points.map(([x,z],i)=>{
    const [a,b]=normals[max(0,i-1)],[c,d]=normals[min(i,normals.length-1)];
    const k=1/(1+a*c+b*d);
    return (u,y)=>[x+k*u*(a+c),y,z+k*u*(b+d)];
  });
  for(let i=0;i<frames.length;i++){
    const f=frames[i],[x,z]=points[i];
    if(i||!branch)box(x,-.15,z,.82,2.92,.82,0x86978d);
    if(!i||i===frames.length-1)quad(f(-w,1.22),f(w,1.22),f(w,1.68),f(-w,1.68),rail);
    if(!i)continue;
    const g=frames[i-1];
    for(const y of [1.22,1.68])quad(g(-w,y),g(w,y),f(w,y),f(-w,y),y>1.5?0xbebcae:0x63766e);
    for(const s of sides){
      const e=s*w;
      quad(g(e,1.22),f(e,1.22),f(e,1.68),g(e,1.68),rail);
      // The first bend in the long causeway meets the loop at a T.
      const end=(u,y)=>!spring&&!branch&&i===3&&s<0?mix(g(u,y),f(u,y),.8):f(u,y);
      for(const [lo,hi,col] of [[1.68,1.94,stone],[2.36,2.5,rail],[2.64,2.76,rail]])
        quad(g(e,lo),end(e,lo),end(e,hi),g(e,hi),col);
      quad(g(e,2.76),end(e,2.76),end(.87*e,2.76),g(.87*e,2.76),rail);
      const a=g(e,0),b=end(e,0),n=Math.ceil(hypot(b[0]-a[0],b[2]-a[2])/2.4);
      for(let j=0;j<n;j++){
        const [u,,v]=mix(a,b,j/n);
        if(j===0)box(u,2.28,v,.22,1.3,.22,rail);
        else stripe(m,mix(g(e,1.86),end(e,1.86),j/n),mix(g(e,2.86),end(e,2.86),j/n),
          [(b[0]-a[0])*.09/n,0,(b[2]-a[2])*.09/n],rail);
      }
    }
  }
}

// Two bends in the roof slope, with a separate lift at each flying hip.
// Alternating corner and mid-bay samples let the eaves sag between ridges.
function eaves(m,x,y,r,h,green){
  const {quad}=m;
  const tile=green?0x366758:0xe38a32,edge=green?0x92a899:0xffbf51;
  function point(i,t,rise){
    const a=PI/8+i*PI/8;
    return [x+r*t*cos(a),y+rise,r*t*sin(a)];
  }
  for(let i=0;i<16;i++){
    const section=k=>{
      const tip=k%2===0?1:0;
      return [point(k,.53,-.51),point(k,.92+.08*tip,-.23+.55*tip),
        point(k,.935+.085*tip,-.08+.59*tip),point(k,.724+.061*tip,.21*h+.16*tip),
        point(k,.44+.033*tip,h)];
    };
    const a=section(i),b=section(i+1);
    for(let j=0;j<4;j++)quad(a[j],b[j],b[j+1],a[j+1],[lacquer,edge,tile,green?0x255543:0xc06526][j]);
    if(i%2)continue;
    const hip=point(i,1.055,.72),mid=point(i,.79,.21*h+.33);
    quad(a[4],a[3],mid,shift(a[4],0,.13,0),green?0x95aa85:jade);
    quad(a[3],a[2],hip,mid,green?0x84a485:jade);
    quad(a[2],hip,point(i,1.077,.89),point(i,1.065,.51),gilt);
    stripe(m,point(i,1,.36),point(i,1,-.16),[.13*sin(i*PI/8+PI/8),0,-.13*cos(i*PI/8+PI/8)],gilt);
  }
}

function pagoda(m,x,spring){
  const {ring,quad,beam,glass,glow}=m;
  const n=spring?4:7,step=spring?3.24:3.53;
  const oct=(y,r)=>ring(x,y,0,r,r,8,PI/8);
  const foot=spring?4.53:8.13,cream=spring?0xffe7af:0xf2c36d;
  const deck=0x748d80,trim=spring?jade:pearl,shadow=glass(0x241e28);
  drum(m,x,0,8,[[1.05,foot-.32],[1.38,foot,deck],[1.68,foot,0xc4c4af]]);
  for(const [a,,b] of oct(0,foot-.65))m.box(a,-.38,b,.84,3,.84,0x8a9a89);
  for(let j=0;j<n;j++){
    const y=1.68+j*step,r=spring?3.2-j*.23:4.56-max(0,j-1)*.23;
    const low=!spring&&j<2,bal=low?foot:r+.78,roof=low?7.98:r+1.88;
    const apron=oct(y,bal);
    m.loft([oct(y,r),oct(y+step,r)],[cream],false);
    if(j){
      shell(m,[[oct(y-.35,bal-.3)],[oct(y-.21,bal),jade],[apron,trim]]);
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4,p=wall(x,0,a),v=r*cos(PI/8),outer=bal*cos(PI/8);
      const w=spring?.53:.72,top=y+(spring?2.08:2.31);
      // Alternating moon windows and tall, round-headed door openings.
      const door=i%2===1;
      const outline=door?[[-1,0],[1,0],[1,.72],[.71,.92],[.31,1],[-.31,1],[-.71,.92],[-1,.72]]:
        [[-.46,0],[.46,0],[1,.27],[1,.73],[.46,1],[-.46,1],[-1,.73],[-1,.27]];
      const opening=(scale,d)=>outline.map(([u,t])=>p(u*w*scale,top+(t-.5)*(door?2.08:1.42)*scale-(door?1.04:.71),v+d));
      const inner=opening(1,.035),border=opening(1.15,.19);
      cap(m,inner,shadow);
      for(const k of [1,7])quad(inner[k],inner[(k+1)%8],border[(k+1)%8],border[k],spring?lacquer:0xa46032);
      if(door)for(let k=2;k<7;k++)quad(inner[k],inner[k+1],border[k+1],border[k],spring?lacquer:0xb9804b);
      if(spring||j===0){
        panel(m,p,0,y+2.36,1.33,.36,v+.11,spring?ink:jade);
        panel(m,p,0,y+2.45,.97,.12,v+.14,gilt);
        panel(m,p,0,y+(door?.1:.77),.068,door?2:1.39,v+.09,scarlet);
      }
      if(low&&j===0&&((x<0&&i===2)||(x>0&&i===6)))continue;
      const wBal=bal*sin(PI/8),col=low&&!j?deck:spring&&j>1?scarlet:pearl;
      for(const [h,t] of [[.08,.22],[.53,.1],[.85,.13]])panel(m,p,0,y+h,2*wBal,t,outer,col);
      for(let k=0;k<3;k++)panel(m,p,(k/3*2-1)*wBal,y,.14,1.06,outer+.02,col);
      if(low||spring&&!j){
        const base=p(-wBal*.91,y,outer-.41),head=shift(base,0,step-.29,0);
        beam(base,head,.36,.36,low?scarlet:lacquer);
        panel(m,p,0,y+step-.66,wBal*1.81,.29,outer-.23,jade);
        panel(m,p,0,y+step-.57,wBal*1.55,.078,outer-.2,gilt);
      }
      if(spring&&j>0&&i%2===0){
        const [u,,v1]=p(0,y,outer+.15);
        lantern(m,u,y+step-.99,v1,.295,glow(0xffba40));
      }
    }
    if(!j&&!spring)continue;
    eaves(m,x,y+step-.33,roof,j===n-1?2.03:1.09,spring);
    if(!spring&&j===1){
      // Four projecting porches above the double-height vermilion arcade.
      for(let i=0;i<4;i++){
        const p=wall(x,0,i*PI/2),h=y+step-.34;
        const at=(u,v,rise)=>p(u,h+rise,v);
        for(const s of sides){
          const a=at(0,8.5,0),b=at(s*2.8,8.5,.32),c=at(s*2.8,4.8,.4);
          const ridge=at(s*.82,6.28,1.37),end=at(0,6.28,1.37);
          quad(a,b,ridge,end,0xe08631);
          quad(b,c,at(s*.82,4.8,1.37),ridge,0xc9702f);
          stripe(m,a,b,[0,-.19,0],gilt);
          stripe(m,b,ridge,[0,.18,0],jade);
          beam(at(s*2.4,7.29,-step*2+.28),at(s*2.4,7.29,.59),.33,.34,scarlet);
          panel(m,p,s*1.62,h-.61,1.3,.44,7.76,jade);
        }
        beam(at(-1.24,6.28,1.43),at(1.24,6.28,1.43),.2,.19,jade);
      }
    }
  }
  const y=1.68+n*step,r=spring?1.98:2.58;
  shell(m,[[oct(y+.15,r*1.03)],[oct(y+1.72,r),spring?jade:0xab6527],[oct(y+1.96,.86),spring?0x618371:0xb76e32]]);
  const rows=[[y+1.92,.81],[y+2.14,.6,gilt]];
  for(let i=0;i<7;i++){
    const h=y+2.19+i*.47,w=.81-.081*i;
    rows.push([h,w,gilt],[h+.385,w*.55,0x81442b]);
  }
  rows.push([y+5.61,.145,gilt],[y+6.61,.036,iron]);
  drum(m,x,0,6,rows);
}

// Cross sections of the walk-through beasts follow the actual turns of
// the entrance tunnels. The belly sags between supports, the spine rises.
function serpent(m,path,tiger=false){
  const {quad}=m,n=12;
  const stations=path.map(([x,y,z,r],i)=>{
    const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
    const p=wall(x,z,Math.atan2(b[0]-a[0],b[2]-a[2]));
    return (k,dr=0)=>p((r+dr)*sin(turn*k/n),y+(r+dr)*1.12*cos(turn*k/n));
  });
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    for(let k=0;k<n;k++){
      const under=k>=4&&k<8;
      const c=tiger?(under?0xffddb0:0xe29a45):under?0x9c3531:(k+i)%2?0x279377:0x1d7967;
      quad(a(k),a(k+1),b(k+1),b(k),c);
      if(under)continue;
      const at=(u,t,d)=>mix(a(k+u,d),b(k+u,d),t);
      if(tiger){
        const bend=.37+.13*sin(2*k+i);
        quad(at(.02,bend-.17,.036),at(.02,bend+.21,.037),at(.48,.65,.13),at(.43,.46,.13),0x302528);
        quad(at(.43,.46,.13),at(.48,.65,.13),at(.98,.41,.04),at(.98,.34,.04),0x302528);
      }else{
        // A raised scallop breaks up each course of ceramic scales.
        const tip=at(.5,.9,.092),low=at(.5,.78,.096);
        quad(at(.01,.33,.036),at(.01,.43,.04),tip,low,0xa4e6c6);
        quad(low,tip,at(.99,.43,.04),at(.99,.33,.036),0xe1f2cb);
      }
    }
    if(!tiger){
      const u=a(0),v=b(0),fin=shift(mix(u,v,.32),0,.84,0);
      quad(u,shift(fin,0,.22,0),mix(fin,v,.33),v,scarlet);
      stripe(m,shift(fin,0,.22,0),v,[0,.095,0],pearl);
      for(const k of [3.6,8.4])stripe(m,a(k,.16),b(k,.16),[0,.15,0],gilt);
    }
    if(i%3===1&&path[i][3]>1){
      const [x,y,z]=path[i];
      m.box(x,(y-3.4)/2,z,.71,y+.6,.71,0x527560);
    }
  }
  cap(m,Array.from({length:n},(_,k)=>stations[0](k)),tiger?0xb47532:jade);
}

function guardian(m,p,tiger=false){
  const {quad,loft,glow,beam}=m;
  const body=tiger?0xe79f45:0x138673,line=tiger?0x35232a:0x155188;
  const cheek=tiger?0xffe4ae:0x3cbfa3,nose=tiger?0x462e33:0xeb4535;
  // Longitudinal slices allow a protruding upper lip and a much flatter
  // lower jaw. The red vault runs back into the neck, clear of the fangs.
  const slice=(z,x,y,w,h,n=12)=>Array.from({length:n},(_,k)=>p(x+w*sin(k*turn/n),y+h*cos(k*turn/n),z));
  function oval(x,y,z,w,h,d,col,n=8){
    const front=slice(z+d,x,y,w*.71,h*.74,n);
    if(w>.49||col===nose)loft([slice(z-d*1.8,x,y,w*.67,h*.67,n),slice(z,x,y,w,h,n)],[col],false);
    if(w>.15)loft([slice(z,x,y,w,h,n),front],[col],false);
    cap(m,front,col);
  }
  const mouth=(k,rx,ry,y,z)=>{
    const a=k*turn/16;
    return p(sin(a)*rx,y+cos(a)*ry,z+.62*cos(a)+.32*cos(2*a));
  };
  const end=tiger?3.06:3.34;
  const throat=slice(.25,0,3.39,1.38,1.5,16);
  cap(m,throat,0x341425);
  cap(m,slice(-.98,0,3.95,1.7,2.04,16),body);
  for(let i=0;i<16;i++){
    function edge(k){
      const a=k*turn/16;
      return [throat[k%16],mouth(k,1.25,1.37,3.23,end-.47),mouth(k,1.36,1.31,3.22,end),
        mouth(k,1.57,1.45,3.24,end+.035),mouth(k,1.75,1.72,3.43,end-.29),
        p(2.22*sin(a),4.04+2.42*cos(a),1.22),p(1.7*sin(a),3.95+2.04*cos(a),-.98)];
    }
    const a=edge(i),b=edge(i+1);
    const colors=[0x632037,0xd03948,0xf37b65,tiger?pearl:0xb3ecc7,i>3&&i<12?cheek:body,body];
    for(let k=0;k<6;k++)quad(a[k],b[k],b[k+1],a[k+1],colors[k]);
  }
  // A shallow stepped tongue doubles as the upper end of the ramp.
  m.join([p(-.91,1.55,-.51),p(.91,1.55,-.51),p(.91,2.1,-.51),p(-.91,2.1,-.51)],
    [p(-.86,1.54,3.52),p(.86,1.54,3.52),p(.86,1.75,3.52),p(-.86,1.75,3.52)],0xaf3041);
  function spike(a,b,w,d,col){
    const foot=([x,y,z],r)=>[[x-w*r,y,z],[x,y+d*r*.46,z-d*r],[x+w*r,y,z],[x,y-d*r*.46,z+d*r]];
    loft([foot(a,1),foot(b,.055)],[col],false);
  }
  for(const s of sides){
    const q=(u,y,z)=>p(s*u,y,z);
    for(const [x,y,z,h] of [[1.02,4.19,.12,.84],[.51,4.48,.69,.36],[.18,4.54,.82,.33],
      [1.13,2.47,-.53,-.5],[.84,2.23,-.48,-.26]]){
      spike(q(x,y,end+z),q(x*.93,y-h,end+z+.1),h>.5?.175:.117,.168,pearl);
    }
    // Eyes have an inset dark rim, luminous iris, pupil and ceramic glint.
    const eyeY=tiger?5.53:5.68;
    oval(s*1.08,eyeY,2.31,.69,.49,.29,line);
    oval(s*1.08,eyeY,2.6,.46,.34,.13,glow(tiger?0xffc046:0xffd462));
    oval(s*1.04,eyeY,2.74,.22,.27,.086,ink,6);
    oval(s*.98,eyeY+.1,2.84,.074,.072,.032,white,6);
    quad(q(.42,eyeY+.14,2.77),q(1.69,eyeY+.57,2.42),q(1.97,eyeY+.7,2.1),q(.58,eyeY+.51,2.56),tiger?pearl:gilt);
    oval(s*.56,4.95,end+.39,.74,.41,.41,tiger?pearl:body);
    if(tiger){
      oval(s*1.62,6.01,.76,.57,.71,.35,line);
      oval(s*1.63,6.07,1.14,.36,.44,.15,0xd57960);
      // Cheek bands sweep behind the eyes. Three short rows of whisker roots.
      for(let k=0;k<4;k++){
        const y=4.29+k*.43;
        quad(q(1.39,y,2.9),q(1.7,y+.22,2.31),q(2.22,y+.04,1.3),q(1.66,y+.04,2.35),line);
        quad(q(1.66,y+.04,2.35),q(2.22,y+.04,1.3),q(1.98,y-.14,.38),q(2.23,y-.19,1.24),line);
      }
      for(let k=0;k<3;k++){
        const y=5.09-k*.13;
        stripe(m,q(.54,y,end+.82),q(1.09,y+.04,end+.75),[0,.047,0],0x624236);
        stripe(m,q(.73,y,end+.8),q(2.08,y-.12-k*.18,end+.06),[0,.028,0],pearl);
      }
    }else{
      // Green cheek curls, cobalt mane, two branched porcelain horns.
      for(let k=0;k<7;k++){
        const a=k*.38-.94,u=1.87*cos(a),y=4.73+1.82*sin(a);
        const root=q(u,y,1.6),tip=q(u*1.54,y+1.11*sin(a)+.52,-.59);
        const ridge=q(u*1.37,y+.55*sin(a),.64);
        quad(root,q(u+sin(a)*.4,y-.42,1.47),shift(tip,0,-.24,0),ridge,k%2?0x2183b9:0x154588);
        quad(root,ridge,tip,q(u-sin(a)*.35,y+.44,1.47),k%2?0x55bfc4:0x2b70aa);
      }
      oval(s*1.73,5.91,1.19,.48,.66,.24,0xb32028);
      for(let k=0;k<3;k++){
        const a=q(1.48,4.24+.28*k,2.5),b=q(2.18,4.67+.29*k,1.87);
        quad(a,b,q(2.21,5.02+.29*k,1.49),q(1.61,4.5+.28*k,2.36),0x96e8cc);
      }
      spike(q(.83,5.87,1.31),q(1.53,7.83,-.47),.46,.59,pearl);
      spike(q(1.08,6.62,.57),q(2.09,7.47,-.96),.29,.36,pearl);
      spike(q(.44,5.98,1.95),q(.74,7.38,.57),.28,.41,pearl);
      const curl=[q(.53,4.94,end+.72),q(1.94,4.63,3.65),q(2.8,4.09,2.47),q(3.22,4.33,1.39),q(3.38,4.73,.76)];
      for(let k=1;k<curl.length;k++)beam(curl[k-1],curl[k],.068,.074,gilt);
    }
  }
  if(tiger){
    for(let i=0;i<3;i++){
      const y=5.81+i*.22,u=.42+.13*i,z=2.57-i*.43;
      quad(p(-u,y+.12,z),p(0,y-.08,z+.07),p(u,y+.12,z),p(0,y+.05,z+.04),line);
    }
    quad(p(-.11,5.51,2.98),p(.11,5.51,2.98),p(.07,6.38,1.41),p(-.07,6.38,1.41),line);
  }
  oval(0,5.21,end+.61,.55,.32,.36,nose);
  for(const s of sides)oval(s*.28,5.22,end+.96,.112,.099,.043,ink,6);
}

function dragonTiger(m){
  for(const x of [-10.71,10.71])pagoda(m,x,false);
  pondWalk(m,[[-6,-6.5],[.3,-6.9],[6.7,-6.6]],1.01);
  const dragon=[[-4.64,3.56,1.39,1.6],[-3.19,4.19,3.41,1.68],[-3.55,4.61,5.15,1.75],
    [-5.12,4.23,6.91,1.76],[-6.86,3.41,8.63,1.72],[-7.8,3.57,10.34,1.67],[-8,3.98,12.06,1.77]];
  const tiger=[[4.41,3.28,1.42,1.47],[2.82,3.59,3.56,1.52],[3.34,3.96,5.58,1.67],
    [4.29,3.74,7.03,1.57],[5.2,3.68,8.68,1.69],[5.95,3.68,10.21,1.68],[6.26,3.78,11.78,1.69],[6.38,3.94,13.12,1.72]];
  serpent(m,dragon);
  serpent(m,tiger,true);
  guardian(m,wall(-8,12.06));
  guardian(m,wall(6.38,13.12),true);
  pondWalk(m,[[-8,14.72],[-8.1,22.91],[-8.1,25.4],[4,33],[5.6,32.4],[6.1,23.3],[6.38,15.51]],1.22);
  pondWalk(m,[[2.65,33.46],[-7.5,38],[4.5,45.1],[-7.8,50.8],[3.5,57.7],[-8,63.3],[-2.5,67],[-1,70.3]],1.17,false,true);
}

function springAutumn(m){
  for(const x of [-16.33,17.51])pagoda(m,x,true);
  pondWalk(m,[[-16.46,-3.72],[-17,-7.6],[-11.3,-8.1],[-11.6,-11.7],[-5.6,-12.2],
    [-5.9,-15.4],[5.2,-16.3],[5.6,-11.7],[11,-12.1],[11.4,-8],[16.8,-8.4],[17.17,-3.64]],1.19,true);
  pondWalk(m,[[-16.12,3.55],[-15.8,6.6],[-23,13.7],[-21.5,19.7],[-15,26.9],[-14.3,24],[-10,16.5]],1.12,true);
  pondWalk(m,[[17.83,3.46],[18.2,7.4],[24.9,12.7],[24.2,18.6],[23.9,20.8]],1.12,true);
  const path=[[6.45,6.34,-12,.28],[5.24,5.06,-8.71,1.36],[2.6,3.69,-6.82,1.72],
    [-2.8,3.89,-6.4,1.72],[-5.63,4.54,-5.4,1.75],[-6.76,4.93,-2.38,1.74],
    [-5.36,4.34,.54,1.78],[-2.91,3.48,2.2,1.79],[2.72,3.72,2.14,1.8],[5.63,4.12,2.56,1.8],
    [7.3,4.37,4.66,1.82],[7.13,4.05,7.44,1.8],[5.06,3.78,9.6,1.83],[1.12,3.91,10.98,1.77],
    [-2.36,4.39,11.78,1.7],[-5.15,4.05,12.54,1.74],[-7.65,3.92,13.44,1.78]];
  serpent(m,path);
  guardian(m,wall(-7.65,13.44,-.79));
  // Guanyin above the dragon's shoulder. Lotus throne, layered robes,
  // mantle and the small gold tiara are separate silhouettes.
  const x=-4.2,z=12.21,blue=0x4286aa,robe=0xfdf6e4;
  drum(m,x,z,8,[[5.42,.93],[6.16,1.08,0x716e9c],[6.46,1.19,0xe28f96],
    [6.62,.88,gilt],[8.07,.59,robe],[8.92,.42,blue],[9.74,.69,robe],[10,.33,blue],
    [10.29,.37,0xefbc96],[10.68,.34,0xf2c4a1],[10.94,.37,ink],[11.52,.09,gilt]]);
  const p=wall(x,z,-.84);
  for(const s of sides){
    m.quad(p(0,9.64,.43),p(.54*s,9.89,.35),p(.97*s,6.56,.39),p(.25*s,6.55,.94),blue);
    m.beam(p(.54*s,9.57,.18),p(.73*s,8.68,.65),.43,.44,robe);
    m.beam(p(.73*s,8.68,.65),p(.19*s,9.34+.44*s,.74),.31,.29,robe);
    m.quad(p(.26*s,10.78,.28),p(.16*s,11.09,-.18),p(.87*s,9.33,-.6),p(.56*s,9.64,.34),robe);
    stripe(m,p(.2*s,9.19,.58),p(.68*s,6.54,.73),[.069,0,0],gilt);
  }
  for(const [a,b] of [[-16,7],[-21.6,14],[-12.89,23],[18.5,6.52],[23.6,13.1],[5.5,-15],[-5.9,-14.2]]){
    m.box(a,3.74,b,.104,4.23,.104,jade);
    m.box(a,5.79,b,1.68,.12,.12,gilt);
    for(const s of sides)lantern(m,a+s*.69,5.1,b,.29,m.glow(0xffbe43));
  }
}

// The long axis of the podium runs NNW. Two independent legs flank the
// open slot, with the underside of the transfer storeys visible from port.
function skyTower(m){
  const {box,quad,beam,glass,glow}=m;
  const dark=glass(0x123342),sea=glass(0x16535c),blue=glass(0x236174);
  const rose=0xa07b6c,copper=0xc6a18b,sand=0xd0aa8c,bronze=0x75574c;
  const lamps=glow(0xffd29c),aqua=glass(0x489595);
  const at=(x,z,s)=>wall(x,z,s===1?0:PI);
  const end=(x,z,s)=>wall(x,z,s*PI/2);
  function fins(p,w,lo,hi,count,col,v){
    for(let i=0;i<=count;i++)panel(m,p,w*(i/count-.5),lo,.24,hi-lo,v,col);
  }
  // Polished sandstone base, shadow slots, and tall glazed entrance bays.
  box(0,17.6,0,134,43.2,64.4,sand);
  box(0,39.42,0,135.14,.92,65.42,copper);
  box(0,4,0,135,11.3,64.86,dark);
  for(let i=0;i<4;i++){
    const s=i<2?1:-1,long=i%2===0;
    const p=long?at(0,32.2*s,s):end(67*s,0,s),w=long?134:64.4;
    for(let j=0;j<6;j++){
      const y=11.39+j*4.6;
      panel(m,p,0,y,w-1,.98,.1,bronze);
      for(const u of sides)panel(m,p,u*w*.277,y+.11,w*.318,.75,.18,dark);
      panel(m,p,0,y+2.46,w,.18,.13,0xe5c6ac);
    }
    const n=long?14:7;
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5);
      beam(p(u,.22,.39),p(u,9.91,.39),1.21,1.08,copper);
      panel(m,p,u,8.4,w/n-.6,.29,.67,lamps);
      if(j%3===0)panel(m,p,u,10.12,1.13,27,.23,0xe1c0a3);
    }
    panel(m,p,0,10.15,22.54,17.5,.46,rose);
    panel(m,p,0,12.04,20.76,13.87,.58,sea);
    for(let j=0;j<4;j++)panel(m,p,0,13.1+3.94*j,21,1.41,.67,copper);
    beam(p(-13.14,8.28,1.37),p(13.14,8.28,1.37),2.91,.82,bronze);
    for(const u of sides)beam(p(u*12,8.28,2),p(10.85*u,13.61,.6),.3,.41,rose);
  }
  const glassTints=[sea,glass(0x226371),aqua,glass(0x327c80),blue,glass(0x1a4758)];
  // Projecting window walls with bronze returns, a raking coping and
  // a comb of brackets below. Rows occupy the same planes on both legs.
  function curtain(p,w,seed){
    panel(m,p,0,52,w,84,1.29,dark);
    for(const s of sides){
      const u=w*.5*s;
      quad(p(u,52,1.29),p(u,136,1.29),p(u,138.4),p(u,49.6),rose);
      panel(m,p,u,52,.62,84,1.38,copper);
    }
    quad(p(-w/2,136,1.29),p(w/2,136,1.29),p(w/2,138.4),p(-w/2,138.4),rose);
    quad(p(-w/2,52,1.29),p(w/2,52,1.29),p(w/2,50),p(-w/2,50),bronze);
    for(let j=0;j<21;j++){
      const y=52.54+3.95*j;
      panel(m,p,0,y,w-.49,3.11,1.37,glassTints[(j*7+seed)%6]);
      const u=w*((j*7+seed)%11-5)/13;
      panel(m,p,u,y+.06,w*.146,2.99,1.46,(j+seed)%9===0?lamps:glassTints[(j*3+seed+1)%6]);
    }
    fins(p,w-.55,52,135.8,14,iron,1.55);
    panel(m,p,0,51.7,w+.51,1.16,1.63,copper);
    for(let i=-3;i<=3;i++){
      const u=i*w/7;
      quad(p(u-.42,51.7,1.34),p(u+.42,51.7,1.34),p(u+.42,47,.14),p(u-.42,47,.14),rose);
    }
  }
  // Turned-up parapets echo the small tiled roofs in the old city.
  function crown(p,w,y,h,central=false){
    const spans=central?[0,.075,.18,.32,.39,.45,.5,.55,.61,.68,.82,.925,1]:[0,.2,.42,.63,.77,.85,.92,1];
    const rise=central?[0,.17,.22,.15,.26,.71,.86,.71,.26,.15,.22,.17,0]:[0,.035,.16,.43,.88,1,.9,.93];
    for(let j=1;j<spans.length;j++){
      const u=(spans[j-1]-.5)*w,v=(spans[j]-.5)*w;
      const a=p(u,y+h*rise[j-1],.12),b=p(v,y+h*rise[j],.12);
      quad(p(u,y-1.3,.12),p(v,y-1.3,.12),b,a,dark);
      stripe(m,a,b,[0,1.12,0],copper);
      stripe(m,shift(a,0,1.12,0),shift(b,0,1.12,0),[0,.29,0],bronze);
      quad(a,b,p(v,y+h*rise[j],-1.24),p(u,y+h*rise[j-1],-1.24),rose);
    }
  }
  for(const s of sides){
    const x=39.6*s;
    box(x,105.14,0,50,131.24,56.8,dark);
    box(x+15.02*s,174.42,0,19.83,8.16,56.66,sea);
    const face=end(s*64.6,0,s);
    curtain(face,36,s+3);
    fins(face,55.2,40,170,16,iron,.18);
    panel(m,face,0,149.7,36.2,7.42,.32,ink);
    fins(face,35.8,149.7,157.22,14,rose,.49);
    panel(m,face,0,166.46,37.2,4.8,.3,sea);
    crown(face,56.8,177.1,6,true);
    const inside=end(s*14.6,0,-s);
    for(let j=0;j<23;j++)panel(m,inside,0,40.2+3.93*j,54,2.27,.18,j%3?sea:blue);
    fins(inside,50,40,132.4,12,iron,.32);
    for(const d of sides){
      const p=at(x,28.4*d,d);
      curtain(p,30,3*s+d+5);
      fins(p,49,40,170,16,iron,.24);
      for(let j=0;j<25;j++){
        panel(m,p,-20.2,41+j*3.82,8.56,2.23,.17,j%3?blue:sea);
        panel(m,p,20.2,41+j*3.82,8.56,2.23,.17,j%4?sea:dark);
      }
      for(let j=0;j<6;j++)panel(m,p,0,138.82+j*4.58,27,2.29,.32,j===0?ink:blue);
      panel(m,p,0,169,49.84,2.18,.39,copper);
      const edge=wall(s*54.61,28.4*d,d===1?0:PI);
      crown((u,y,v)=>edge(u*s*d,y,v),20,177.1,8.12);
      panel(m,edge,0,170.04,19.94,8.16,.115,sea);
    }
  }
  box(0,151.6,0,29.2,38,56.6,dark);
  for(let i=-3;i<=3;i++)box(i*4.08,132.21,0,.59,.88,56.84,iron);
  for(const s of sides){
    const link=at(0,28.3*s,s);
    panel(m,link,0,132.64,28.8,1.74,.12,copper);
    panel(m,link,0,135.06,28.74,2.6,.13,sea);
    panel(m,link,0,138.22,28.8,2.34,.17,rose);
    for(let j=-3;j<=3;j++)panel(m,link,j*4.28,141.22,2.02,7.5,.16,iron);
  }
  // Hotel shaft. The salmon mullions stop at the open mechanical bands.
  box(0,236.34,0,54,166.32,58.1,sea);
  for(let i=0;i<4;i++){
    const s=i<2?1:-1,long=i%2===0,w=long?54:58.1;
    const p=long?at(0,29.05*s,s):end(27*s,0,s);
    const bottom=long?153.27:171.1;
    panel(m,p,0,bottom,30.6,319.58-bottom,.16,rose);
    for(const u of sides){
      panel(m,p,15.45*u,bottom,.68,319.64-bottom,.3,copper);
      for(let k=0;k<5;k++)panel(m,p,u*(16.6+k*(w-33.8)/8),bottom,.23,319-bottom,.12,iron);
      panel(m,p,u*(w/2-.3),bottom,.41,319.74-bottom,.32,bronze);
    }
    for(let j=0;j<40;j++){
      const y=154.05+j*4.08;
      if(y<bottom)continue;
      if([1,17,18,30,31,37].includes(j)){
        panel(m,p,0,y,29.57,4,.28,ink);
        for(let k=-3;k<=3;k++)panel(m,p,4.49*k,y,.7,4,.39,bronze);
        panel(m,p,0,y,w,.79,.41,copper);
      }else{
        panel(m,p,0,y,29.5,2.46,.21,glassTints[(j+3*i)%6]);
        const slot=((j*5+i*4)%6-2.5)*4.81;
        panel(m,p,slot,y+.1,4.41,2.23,.28,(i*3+j)%11===0?lamps:blue);
      }
      for(const d of sides)panel(m,p,d*(w+31)/4,y+(j<31?3.41:2.35),(w-31)/2,j<31?.34:1.45,.19,j<31?iron:rose);
    }
    fins(p,29.38,bottom,319,12,bronze,.46);
    crown(p,29.7,319,5.07,true);
    for(const u of sides){
      const wing=(w-30)/2;
      crown((x,y,v)=>p(u*(x+15+wing/2),y,v),wing,324.9,6.65);
      panel(m,p,u*(15+wing/2),319,wing,6.12,.09,sea);
    }
  }
  for(const x of sides)for(const z of sides)box(x*21,322.1,z*23.02,11.95,6.06,12.02,dark);
  box(0,323.1,0,33.49,8.22,34,sea);
  for(const h of [322.1,325.6,327.5])box(0,h,0,34.24,.56,34.67,copper);
  const roof=(y,w)=>rect(0,y,0,w,w);
  m.join(roof(327.5,35),roof(347.5,7.28),glass(0x26746d));
  for(let k=0;k<4;k++){
    const f=wall(0,0,k*PI/2);
    for(let i=-4;i<=4;i++)stripe(m,f(i*3.74,327.6,17.62),f(i*.77,347.5,3.78),
      [cos(k*PI/2)*.26,0,-sin(k*PI/2)*.26],0x769b90);
  }
  drum(m,0,0,10,[[347.38,3.54],[349,3.88,copper],[352,2.59,dark],[353.18,3.68,white],
    [356.41,2.19,dark],[357.57,3.02,white],[360.6,1.81,dark],[362,2.37,copper],[365.4,.86,white]]);
  for(const s of sides)beam([1.36*s,362,0],[.09*s,377.75,0],.29,.25,white);
  box(0,370,0,.46,15.32,.46,iron);
  box(0,377.7,0,.78,.6,.78,glow(0xff3e2b));
}

// The door faces the summit path on the NE side of the keeper's house.
// Model the black plinth as a deep footing on the sloping side of Cihou.
function lighthouse(m){
  const {box,beam,quad,ring,loft,glass,glow}=m;
  const plaster=0xf4f2e9,trim=0xfffdf3,stone=0xb9b5ac,metal=0x252d39;
  const pane=glass(0x345469),x=4.05,z=-.37;
  for(const [u,w,d,h] of [[x,15.84,11.96,6.29],[-7.88,8.13,10.24,5.52]]){
    box(u,-2.21,0,w+.22,6.84,d+.18,metal);
    box(u,(h+1.17)/2,0,w,h-1.17,d,plaster);
    box(u,h-.09,0,w+.49,.18,d+.54,stone);
    box(u,h+.11,0,w+.75,.23,d+.72,trim);
    box(u,h+.37,0,w-.1,.36,d-.12,plaster);
    box(u,h+.57,0,w-.72,.05,d-.74,0xb1afa3);
  }
  function sash(p,u,y,height){
    panel(m,p,u,y-.13,1.34,height+.31,.065,trim);
    panel(m,p,u,y,1.07,height,.12,pane);
    for(const s of sides){
      const k=u+.54*s;
      quad(p(k,y,.12),p(k,y+height,.12),p(k+.11*s,y+height+.09,.24),p(k+.11*s,y-.09,.24),stone);
    }
    panel(m,p,u,y,.046,height,.18,plaster);
    for(let j=1;j<6;j++)panel(m,p,u,y+j*height/6,1.07,j===3?.11:.044,.19,plaster);
    beam(p(u-.72,y-.15,.19),p(u+.72,y-.15,.19),.25,.19,trim);
  }
  for(const s of sides){
    const p=wall(x,s*5.98,s===1?0:PI);
    for(const d of sides){
      for(const u of [3.66,5.68])sash(p,d*u,2.13,2.87);
      for(const u of [2.11,6.79]){
        beam(p(u*d,1.08,.14),p(u*d,6.19,.14),.27,.32,trim);
        panel(m,p,d*u,1.26,.53,.31,.36,stone);
      }
      panel(m,p,4.45*d,5.24,4.7,.13,.18,0xd3cfc7);
    }
    if(s<0)sash(p,0,2.13,2.87);
    const q=wall(s*11.96,0,s*PI/2);
    for(const u of [-3.18,0,3.18])sash(q,u,2.1,2.62);
    for(const d of sides)sash(wall(-7.89,s*5.12,s===1?0:PI),d*1.73,1.93,2.42);
  }
  // Classical portico with a deep arched fanlight and a diamond grille.
  box(x,3.73,6.06,3.91,5.17,.81,plaster);
  const p=wall(x,6.465),paneTop=5.13;
  panel(m,p,0,1.21,1.62,3.36,.06,metal);
  panel(m,p,0,2.81,1.21,1.33,.12,glass(0x252f3c));
  panel(m,p,0,4.66,1.6,.48,.12,pane);
  panel(m,p,0,4.55,1.82,.11,.23,trim);
  for(const s of sides){
    beam(p(s*.97,1.17,.17),p(s*.97,paneTop,.17),.31,.37,trim);
    quad(p(.8*s,1.21,.06),p(.8*s,paneTop,.06),p(.85*s,paneTop,.33),p(.85*s,1.21,.33),stone);
    quad(p(0,6.27,.12),p(2.04*s,6.27,.12),p(1.18*s,6.91,.12),p(0,7.59,.12),plaster);
    beam(p(0,7.59,.27),p(2.21*s,6.23,.27),.52,.22,trim);
    beam(p(1.26*s,6.29,.26),p(2.44*s,6.29,.26),.52,.2,trim);
    beam(p(1.38*s,.22,2.04),p(1.38*s,1.42,0),.29,.51,plaster);
    for(let i=-1;i<2;i++){
      const u=i*.45;
      stripe(m,p(u-.34*s,4.72,.19),p(u+.31*s,5.41,.19),[.049,0,0],stone);
    }
  }
  const arch=(i,r,v)=>p(cos(PI*i/12)*r,paneTop+sin(PI*i/12)*r,v);
  for(let i=0;i<12;i++){
    quad(arch(i,.81,.12),arch(i+1,.81,.12),arch(i+1,1.13,.31),arch(i,1.13,.31),trim);
    if(i%2===0)quad(p(0,paneTop,.12),arch(i,.81,.12),arch(i+1,.81,.12),arch(i+2,.81,.12),pane);
    if(i%2)quad(arch(i-.12,.81,.17),arch(i+.12,.81,.17),arch(i+.2,.08,.17),arch(i-.2,.08,.17),stone);
  }
  for(let i=0;i<7;i++)box(x,.37-i*.09,6.58+i*.32,2.45,1.68-i*.18,.32,0xa8a299);
  // The octagonal balcony steps out over individual stone corbels.
  drum(m,x,z,8,[[5.8,2.3],[8.59,2.17,plaster],[8.97,2.52,stone],[9.28,3.13,plaster],
    [9.44,3.18,trim],[9.53,3.09,stone]]);
  for(let i=0;i<8;i++){
    const q=wall(x,z,turn*i/8);
    for(const u of [-.6,0,.6])beam(q(u,8.48,1.97),q(u,9.21,2.67),.19,.24,trim);
  }
  const balcony=ring(x,9.45,z,2.68,2.68,32);
  for(let i=0;i<32;i++){
    const a=balcony[i],b=balcony[(i+1)%32];
    stripe(m,a,shift(a,0,1.22,0),[.075*cos(turn*i/32),0,.075*sin(turn*i/32)],metal);
    for(const h of [.73,1.22])stripe(m,shift(a,0,h,0),shift(b,0,h,0),[0,.056,0],metal);
  }
  const lens=glow(0xffecab);
  drum(m,x,z,16,[[9.52,1.85],[10.93,1.84,plaster],[11.13,1.98,metal],[11.29,1.67,iron],
    [12.92,1.59,lens],[13.08,1.81,plaster],[13.27,1.68,metal],[13.86,1.37,metal],
    [14.29,.77,0x354150],[14.38,.44,metal],[14.66,.29,iron],[14.85,.38,metal],[15.2,.077,metal]]);
  const paneR=(i,y)=>[x+1.68*sin(i*PI/8),y,z+1.68*cos(i*PI/8)];
  for(let i=0;i<16;i++){
    const a=paneR(i,11.25),b=paneR(i+1,12.99);
    stripe(m,a,b,[.074*cos(i*PI/8),0,-.074*sin(i*PI/8)],white);
    stripe(m,paneR(i+1,11.25),paneR(i,12.99),[.064*cos(i*PI/8),0,-.064*sin(i*PI/8)],iron);
  }
  loft([12.04,12.11].map(y=>ring(x,y,z,1.73,1.73,16)),[trim],false);
  for(const s of sides)beam([x+1.78,9.55,z+s*.24],[x+1.75,13.22,z+s*.24],.048,.048,metal);
  for(let j=0;j<10;j++)stripe(m,[x+1.79,9.84+j*.35,z-.25],[x+1.79,9.84+j*.35,z+.25],[0,.042,0],metal);
  box(x,15.62,z,.051,1.01,.051,metal);
  box(x,15.79,z,1.32,.052,.051,metal);
  quad([x-.65,15.65,z],[x-.28,15.74,z],[x-.28,15.87,z],[x-.65,15.97,z],metal);
}

// The two reef-like towers at the mouth of the Love River. Assemble
// adjacent hexagonal bays, boxing in only the exposed edges of the comb.
// Keep the diagonal public passage clear all the way through the site.
function musicCenter(m){
  const {quad,loft,glass,glow,box}=m;
  const steel=0xc5cdd1,alloy=0xe6e5da,rib=0x86909c,shade=glass(0x263747);
  const lights=[0xffc678,0x6ed9eb,0xf298b2,0xc1afff].map(c=>glow(c));
  function comb(high){
    const r=high?6.23:5.86,h=Math.sqrt(3)*r;
    const rows=high?[3,5,6,7,6,5,4]:[3,4,5,4,3],mid=(rows.length-1)/2;
    const cells=[];
    for(let i=0;i<rows.length;i++){
      const col=i-mid;
      for(let j=0;j<rows[i];j++){
        const x=2+col*r*1.5,y=2+(j+.5+.5*(abs(col)%2))*h;
        cells.push({x,y,i,j});
      }
    }
    for(const {x,y,i,j} of cells){
      const seed=i*7+j*3,deep=seed%5===0,light=lights[(i+j)%4];
      const face=(u,v,d)=>[u,v,high?-9-d:88+d];
      const back=(u,v)=>[u,v,(high?8:43)-.33*u];
      const hex=(fn,R)=>Array.from({length:6},(_,k)=>fn(x+R*cos(k*PI/3),y+R*sin(k*PI/3)));
      const outer=hex(faceAt(0),r),inner=hex(faceAt(deep?2.1:.81),r*.87);
      function faceAt(d){return (u,v)=>face(u,v,d);}
      const rear=hex(back,r),window=hex(faceAt(-.96),r*.76);
      loft([outer,inner],[deep?light:alloy],false);
      loft([inner,window],[deep?steel:rib],false);
      cap(m,window,deep?glass(0x616880):shade);
      cap(m,rear,glass(seed%2?0x385065:0x425b67));
      // Three crossing mullions divide each projecting cell into six lights.
      for(let k=0;k<3;k++){
        const a=k*PI/3;
        const u=.36*sin(a),v=-.36*cos(a),dx=.8*r*cos(a),dy=.8*r*sin(a);
        const q=(s,t)=>face(x+s*dx+t*u,y+s*dy+t*v,-.64);
        quad(q(-1,-1),q(-1,1),q(1,1),q(1,-1),deep?light:steel);
      }
      for(let k=0;k<6;k++){
        const a=outer[k],b=outer[(k+1)%6],A=rear[k],B=rear[(k+1)%6];
        const shared=cells.some(c=>hypot(c.x-(a[0]+b[0]-x),c.y-(a[1]+b[1]-y))<.02);
        if(shared){
          if(k<3)stripe(m,A,B,[.32,.51,high?.31:-.31],alloy);
          continue;
        }
        quad(a,b,B,A,glass(k%2?0x455363:0x354151));
        // Recessed louvres, framed at each step by the exposed zigzag truss.
        const out=[.32*cos((k+.5)*PI/3),.32*sin((k+.5)*PI/3),0];
        const q=(t,u)=>shift(mix(mix(a,b,t),mix(A,B,t),u),...out);
        for(let j=0;j<4;j++)quad(q(j/4,0),q(j/4+.057,0),q(j/4+.057,1),q(j/4,1),j===0?alloy:rib);
        quad(q(0,0),q(.13,0),q(1,1),q(.87,1),steel);
        quad(q(.87,0),q(1,0),q(.13,1),q(0,1),steel);
        quad(q(0,.94),q(1,.94),q(1,1),q(0,1),alloy);
      }
    }
    for(let i=-2;i<=2;i++){
      const x=i*10+2,z=high?-5:61;
      box(x,2.45,z,3.38,9.9,high?6:14,iron);
    }
  }
  comb(true);comb(false);
  // The concert hall widens out over the waterside foyer. Half-bay offsets
  // between the sill and cornice produce the alternating triangular reveals.
  const n=24,x=-2,z=-48;
  const at=(i,w,d,y)=>[x+w*cos(i*turn/n),y,z+d*sin(i*turn/n)];
  const ring=(w,d,y)=>Array.from({length:n},(_,i)=>at(i,w,d,y));
  shell(m,[[ring(34,32,-4)],[ring(34,32,4.24),shade],[ring(37,34,4.63),iron]]);
  for(let i=0;i<n;i++){
    const a=at(i,37,34,4.63),b=at(i+1,37,34,4.63);
    const u=at(i,50,45,24.15+1.95*sin(i*PI/4)),v=at(i+1,50,45,24.15+1.95*sin((i+1)*PI/4));
    const top=at(i,38,34,28.2),next=at(i+1,38,34,28.2);
    const p=(s,t)=>mix(mix(a,b,s),mix(u,v,s),t);
    quad(a,b,v,u,glass(i%3?0x354855:0x598197));
    quad(u,v,next,top,i%2?steel:0xcfd5d9);
    quad(top,next,at(i+1,10,8,30.8),at(i,10,8,30.8),i%3?0xdee0df:steel);
    stripe(m,u,v,[0,-.48,0],alloy);
    const out=[.16*cos((i+.5)*turn/n),0,.16*sin((i+.5)*turn/n)];
    for(let j=1;j<9;j++)stripe(m,shift(p(0,j/9),...out),shift(p(1,j/9),...out),[0,.135,0],rib);
    const q=(s,t)=>shift(p(s,t),...out.map(v=>v*2));
    quad(q(.46,0),q(.51,0),q(.055,1),q(0,1),steel);
    quad(q(.49,0),q(.54,0),q(1,1),q(.945,1),steel);
    quad(q(.445,0),q(.555,0),q(.52,.094),q(.48,.094),lights[i%4]);
    if(i%2)stripe(m,mix(top,u,.23),mix(next,v,.23),[0,.26,0],glow(0xffe2a6));
  }
  cap(m,ring(10,8,30.8),alloy);
}

export function kaohsiungLandmarks(site){
  site('蓮池潭龍虎塔',22.6804765,120.2924795,19,dragonTiger,-1.909,0);
  site('春秋閣',22.682255,120.292829,22,springAutumn,-1.8,0);
  site('高雄流行音樂中心',22.618018,120.288869,92,musicCenter,-.671);
  site('旗後燈塔',22.615186,120.264914,13.4,lighthouse,PI-.76);
  site('高雄85大樓',22.611616,120.300160,74,skyTower,PI/2+.326);
}
