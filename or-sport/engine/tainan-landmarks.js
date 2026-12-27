// The local front of a building is +Z. Distances and façade stations are in metres.
const {PI,sin,cos,hypot,abs,min,max}=Math;
const signs=[-1,1],directions=[[0,1],[1,0],[0,-1],[-1,0]];
const lime=0xe6ddc6,sandstone=0xbcae97,basalt=0x686864,iron=0x343635;
const brick=0xa55239,clay=0xc66a43,red=0xa02d22,oxblood=0x68251e,wood=0x533428;
const jade=0x2f7165,blue=0x26466a,gilt=0xd9a548,soot=0x302322;

function face(x,z,nx=0,nz=1){
  return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}

function panel({quad},p,u,y,w,h,d,c){
  const l=u-w/2,r=u+w/2;
  quad(p(l,y,d),p(r,y,d),p(r,y+h,d),p(l,y+h,d),c);
}

function line({quad},p,x,y,X,Y,w,d,c){
  const k=w/(2*hypot(X-x,Y-y)),a=(Y-y)*k,b=(x-X)*k;
  quad(p(x-a,y-b,d),p(X-a,Y-b,d),p(X+a,Y+b,d),p(x+a,y+b,d),c);
}

function rect(x,y,z,w,d=w){
  return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];
}

// Convex, even-sided loops. Pair the triangles to avoid degenerate cap faces.
function cap({quad},loop,c){
  for(let i=1;i<loop.length-2;i+=2)quad(loop[0],loop[i],loop[i+1],loop[i+2],c);
}

function profile(m,x,z,n,sections){
  let prev;
  for(const [y,r,c,depth=r] of sections){
    const next=m.ring(x,y,z,r,depth,n,PI/n);
    if(prev)m.loft([prev,next],[c],false);
    else cap(m,next,sections[1][2]);
    prev=next;
  }
  cap(m,prev,sections.at(-1)[2]);
}

// Continuous tapered sections for banyan roots, ceramic beasts and sculpture.
// Project the preceding section axis onto the next normal plane to keep the
// facets from twisting as a branch curves through the vertical.
function tube(m,points,c,n=4){
  let ax=0,ay=0,az=0;
  const loops=points.map(([x,y,z,r],i)=>{
    const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)];
    const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,w=(b[2]-a[2])/l;
    const dot=u*ax+v*ay+w*az;
    ax-=dot*u;ay-=dot*v;az-=dot*w;
    if(hypot(ax,ay,az)<.001){
      if(abs(v)>.9){ax=v;ay=-u;az=0;}
      else{ax=-w;ay=0;az=u;}
    }
    const length=hypot(ax,ay,az);
    ax/=length;ay/=length;az/=length;
    return Array.from({length:n},(_,j)=>{
      const angle=(2*j+1)*PI/n,h=cos(angle)*r,k=sin(angle)*r;
      return [x+ax*h+(v*az-w*ay)*k,y+ay*h+(w*ax-u*az)*k,z+az*h+(u*ay-v*ax)*k];
    });
  });
  m.loft(loops,[c],false);
  cap(m,loops[0],c);cap(m,loops.at(-1),c);
}

function steps(m,p,y,w,h,run,count,c){
  const r=w/2;
  for(let i=0;i<count;i++){
    const a=run*i/count,b=run*(i+1)/count,top=y-h*i/count,bottom=top-h/count;
    m.quad(p(-r,top,a),p(r,top,a),p(r,top,b),p(-r,top,b),c);
    m.quad(p(-r,top,b),p(r,top,b),p(r,bottom,b),p(-r,bottom,b),c===brick?0x994a34:c);
    for(const x of [-r,r])m.quad(p(x,top,a),p(x,top,b),p(x,y-h-.12,b),p(x,y-h-.12,a),c);
  }
}

// A few brush-stroke inscriptions, on a ten-unit grid, read from the top left.
// Draw the actual characters so the plaques work without a font or texture.
const strokes={
  安:'4152 1315 1393 9395 1595 5337 3789 7558 5819',
  平:'1181 2334 8374 0555 5595 5159',
  古:'1292 5055 2529 2575 7579 2878',
  堡:'3113 2225 4142 4181 8182 8242 3393 6265 6335 6395 2777 5559 1999',
  文:'4052 1292 7375 7538 3819 2335 3557 5789',
  昌:'2124 2181 8184 2383 2484 1619 1696 9699 1797 1999',
  閣:'1119 1141 4144 1444 1222 2242 6191 9199 6164 6292 6494 7566 4636 3675 4577 2756 3837 3777 7778 3878',
  海:'1122 1425 2819 5144 4292 4548 4585 8589 3696 3888 5566 5768',
  神:'1122 1333 3316 2529 2536 4347 4393 9397 4595 4797 7179',
  廟:'4152 2393 2319 3444 4148 3537 3555 5557 3757 3858 6367 6393 9399 6595 6797 6769',
  大:'1494 5154 5437 3719 5467 6789',
  成:'2393 2326 2619 2555 5558 5848 6165 6589 8997 7283 8568 6859',
  殿:'1116 1619 1151 5153 1353 2436 4446 2555 2757 3729 4759 6163 6354 6181 8183 8393 6595 9569 6589',
  天:'2181 1494 5155 5528 2819 5589',
  后:'8122 2226 2619 2494 3639 3696 9699 3999',
  宮:'4152 1315 1393 9395 3436 3474 7476 3676 5647 2729 2787 8789 2989',
  茶:'1292 3133 7173 5416 5496 3676 5559 3728 7788',
  米:'2234 8274 1595 5159 5519 5599',
  布:'1292 4144 4417 3538 3585 8588 5459',
  台:'6134 2383 7184 2629 2686 8689 2989',
  南:'1191 5153 1319 1393 9399 3445 7465 3575 3777 5559',
  車:'1292 5159 2326 2383 8386 2484 2686 1898',
  站:'2132 1434 2537 4538 1948 6165 6393 5659 5696 9699 5999',
};
function inscription(m,p,text,u,y,size,d,c,vertical=false){
  [...text].forEach((ch,i)=>{
    const offset=(i-(text.length-1)/2)*size*1.15;
    const x=u+(vertical?0:offset),v=y-(vertical?offset:0),k=size/10;
    for(const s of strokes[ch].split(' ')){
      const [a,b,f,g]=[...s].map(Number);
      line(m,p,x+(a-5)*k,v+(5-b)*k,x+(f-5)*k,v+(5-g)*k,k*.83,d,c);
    }
  });
}

function roundel(m,p,u,y,r,d,rim,pane,n=12){
  const loop=(radius,out)=>Array.from({length:n},(_,i)=>{
    const a=2*PI*i/n;
    return p(u+radius*cos(a),y+radius*sin(a),d+out);
  });
  const glass=loop(.79*r,.026);
  cap(m,glass,pane);
  m.loft([glass,loop(.87*r,.126),loop(r,.09)],[rim],false);
}

function hayashi(m){
  const {box,beam,loft,quad,glow,glass}=m;
  const ochre=0xae794d,brown=0x805331,cream=0xe4c895,bronze=0x423a31;
  const pane=glass(0x384448),lit=glow(0xffcd83),light=glow(0xffb656);
  const k=Math.SQRT1_2;
  // The chamfer faces the Zhongyi / Zhongzheng intersection. Independent
  // planes for the two tile façades and the diagonal stack of show windows.
  const corner=face(9.48,-9.98,k,-k),north=face(0,-12.1,0,-1),east=face(11.6,0,1,0);
  const outline=(y,t)=>[[-11.04-t,y,-12.1-t],[7.36+.414*t,y,-12.1-t],
    [11.6+t,y,-7.86-.414*t],[11.6+t,y,12+t],[-10.71-t,y,12+t],[-11.04-t,y,11.58+t]];
  function shell(a,b,t,c){
    const A=outline(a,t),B=outline(b,t);
    loft([A,B],[c],false);cap(m,A,c);cap(m,B,c);
  }
  // Set the ground floor back behind the arcade.
  box(-.76,1.37,1.29,20.54,5.17,21.38,brown);
  shell(3.92,17.91,0,ochre);
  shell(3.87,4.19,.26,brown);
  shell(17.54,17.81,.23,cream);
  shell(17.9,18.08,.075,0x8c6845);
  function window(p,u,y,w,h,d,inside,divisions){
    const a=u-w/2,b=u+w/2;
    panel(m,p,u,y,w,h,d+.029,bronze);
    panel(m,p,u,y+.09,w-.21,h-.18,d+.052,inside);
    for(const [edge,s] of [[a,-1],[b,1]]){
      quad(p(edge,y,d+.028),p(edge+s*.13,y-.11,d+.22),p(edge+s*.13,y+h+.08,d+.22),
        p(edge,y+h,d+.028),s<0?brown:0xc48d57);
    }
    for(let j=1;j<divisions;j++)panel(m,p,a+w*j/divisions,y+.08,.071,h-.16,d+.089,bronze);
    for(const t of [.7,.85])panel(m,p,u,y+h*t,w-.09,.069,d+.108,bronze);
    panel(m,p,u,y-.105,w+.29,.116,d+.16,cream);
  }
  for(const [p,a,length,depth] of [[north,-7.36,18.4,2.7],[east,-12,19.86,2.09]]){
    const pillarWidth=2.58;
    // Local u is reversed on the return wall.
    const q=p===north?p:(u,y,d)=>p(-u+length+2*a,y,d);
    const start=a+pillarWidth,end=a+length,bay=(end-start)/3;
    for(let j=0;j<3;j++){
      const u=start+(j+.5)*bay;
      window(q,u,.46,bay-.4,3.14,-depth,pane,5);
    }
    for(let j=0;j<=3;j++){
      const u=start+j*bay+(j===3?-.36:.1);
      beam(q(u,-.59,-.47),q(u,4,-.47),.72,.76,ochre);
      beam(q(u,-.53,-.47),q(u,.63,-.47),.86,.89,basalt);
      beam(q(u,3.23,-.47),q(u,3.94,-.47),.93,1.04,brown);
      panel(m,q,u,3.42,.37,.34,.052,cream);
      panel(m,q,u,3.5,.21,.18,.076,bronze);
    }
    for(let j=0;j<4;j++){
      const y=4.56+j*3.24;
      for(let i=0;i<3;i++){
        const u=start+(i+.5)*bay;
        window(q,u,y,bay-.77,2.26,0,(i+2*j)%5===1?lit:pane,6);
        for(const t of [-1,1]){
          panel(m,q,u+t*(bay/2-.13),y-.18,.116,2.69,.089,0xc28d58);
        }
      }
      const u=a+1.27;
      roundel(m,q,u,y+1.17,.52,0,cream,pane);
      panel(m,q,u,y+.735,.055,.86,.09,bronze);
      panel(m,q,u,y+1.15,.86,.054,.09,bronze);
      const deep=j===0||j===2;
      beam(q(start,y-.28,.21),q(end,y-.28,.21),deep?1.31:.79,.2,0xcfa974);
      if(deep){
        beam(q(start,y+.48,.804),q(end,y+.48,.804),.086,.083,cream);
        for(let i=0;i<=34;i++)panel(m,q,start+(end-start)*i/34,y-.19,.064,.68,.804,cream);
      }
      for(const t of [a+.23,start-.23,end-.38])panel(m,q,t,y-.29,.22,.141,.136,light);
    }
    for(let j=0;j<12;j++)panel(m,q,start+(j+.5)*(end-start)/12,16.83,.19,.5,.052,cream);
    beam(q(a,18.47,-.28),q(start,18.47,-.28),.62,1.1,ochre);
    beam(q(a,19.36,-.28),q(a+1.65,19.36,-.28),.61,.76,ochre);
    for(const y of [18.97,19.79])beam(q(a,y,-.28),q(y>19.5?a+1.65:start,y,-.28),.81,.15,cream);
  }
  // Tile piers, the cantilevered corner windows, and the small sixth storey.
  beam(corner(-2.76,19.18,-2.29),corner(2.76,19.18,-2.29),4.58,2.41,ochre);
  for(const t of signs){
    const u=t*2.63;
    beam(corner(u,-.46,-.47),corner(u,4,-.47),.81,.72,brown);
    beam(corner(u,4.05,-.05),corner(u,20.49,-.05),.37,.54,0xbb824d);
    panel(m,corner,u,4.09,.094,16.05,.158,cream);
  }
  for(let i=0;i<5;i++){
    const y=4.56+i*3.24,h=i===4?1.21:2.37;
    beam(corner(-2.24,y+h/2,.14),corner(2.24,y+h/2,.14),.52,h+.14,brown);
    window(corner,0,y,4.3,h,.41,i%2===0?lit:pane,7);
    beam(corner(-2.38,y-.23,.32),corner(2.38,y-.23,.32),1.11,.21,cream);
    for(const t of signs)panel(m,corner,t*2.61,y-.15,.26,.14,.227,light);
  }
  beam(corner(-2.8,20.31,-.31),corner(2.8,20.31,-.31),.76,.57,ochre);
  for(const t of signs){
    beam(corner(0,20.98,-.13),corner(2.89*t,20.53,-.13),.85,.2,cream);
    quad(corner(0,20.58,.08),corner(2.64*t,20.54,.08),corner(2.64*t,20.59,.08),corner(0,20.96,.08),ochre);
  }
  beam(corner(0,20.71,-.18),corner(0,24.18,-.18),.069,.075,iron);
  // Roof terrace, lift overrun and the straight lintels of the surviving torii.
  box(-4.43,19.89,5.46,6.63,3.67,6.07,0xb69164);
  box(-4.43,21.81,5.46,7.02,.26,6.43,cream);
  for(const s of signs){
    const x=3.72+s*1.47;
    box(x,19.86,5.84,.24,3.57,.24,sandstone);
    box(x,18.32,5.84,.44,.55,.44,basalt);
  }
  for(const [y,w,h] of [[20.92,3.91,.17],[21.46,4.32,.31]])box(3.72,y,5.84,w,h,.32,lime);
  box(3.72,21.22,5.84,.31,.69,.29,sandstone);
  for(const [p,w] of [[face(-11.04,0,-1,0),23],[face(0,12),21.5]]){
    for(let j=0;j<5;j++)for(let k=0;k<4;k++){
      const u=(j-2)*w/5,y=4.77+k*3.24;
      panel(m,p,u,y,2.75,1.98,.031,brown);
      panel(m,p,u,y+.13,2.52,1.72,.062,pane);
      panel(m,p,u,y+.1,.105,1.84,.09,cream);
    }
    for(let j=0;j<=12;j++){
      const u=w*(j/12-.5);
      beam(p(u,18,-.24),p(u,18.89,-.24),.24,.26,ochre);
    }
    beam(p(-w/2,18.86,-.24),p(w/2,18.86,-.24),.37,.2,cream);
  }
}

// Crossed pierced brickwork between stone piers, seen on both raised forts.
function parapet(m,p,y,from,to,bays,last=false){
  const span=(to-from)/bays;
  for(const h of [0,.93])m.beam(p(from,y+h),p(to,y+h),.35,.15,sandstone);
  for(let i=0;i<=bays;i++){
    const u=from+span*i;
    if(i<bays||last)m.beam(p(u,y-.04),p(u,y+1.11),.34,.33,i%3?brick:lime);
    if(i===bays)break;
    const n=Math.round(span/.94);
    for(let j=0;j<n;j++){
      const a=u+j*span/n,b=u+(j+1)*span/n;
      for(const s of signs)line(m,p,a,y+.47+s*.41,b,y+.47-s*.41,.14,s*.025,clay);
    }
  }
}

function anping(m){
  const {box,join,beam,glass,quad}=m;
  const white=0xeeeada,roof=0xa4482d,slate=0x495359;
  // The surviving inner terrace tapers towards the north. Leave a gap in
  // its west parapet for the flight of red-brick steps, facing the stele.
  const wall=[[-17.6,-21.6],[14,-22.9],[26.2,25.2],[-17.6,26.7]];
  const level=(y,k)=>wall.map(([x,z])=>[x*k,y,z*k]);
  join(level(-1,1.035),level(5,1),0x99503b);
  join(level(4.96,1.004),level(5.16,1.008),0xb8805e);
  wall.forEach(([x,z],i)=>{
    const [X,Z]=wall[(i+1)%4],l=hypot(X-x,Z-z);
    const p=face(x,z,(Z-z)/l,(x-X)/l);
    const intervals=i===3?[[0,18.9],[25.1,l]]:[[0,l]];
    for(const [a,b] of intervals)parapet(m,p,5.16,-b,-a,Math.round((b-a)/3.4));
    // Brick string courses, putlog holes and scattered dark clinker bricks.
    const inset=x*(Z-z)/l+z*(x-X)/l;
    const out=y=>inset*.035*(5-y)/6+.024;
    for(const y of [1.1,2.62,4.19])panel(m,p,-l/2,y,l,.105,out(y),0x674f41);
    for(let j=1;j<l-1;j+=2.45)for(const y of [2.13,3.76]){
      panel(m,p,-j,y,.19,.16,out(y)+.01,0x482d26);
    }
    for(let j=0;j<l*1.85;j++){
      const y=.32+(j*17%31)*.14;
      panel(m,p,-.42-(j*13.42)%(l-.86),y,j%3?.32:.58,.101,out(y),[0x854435,0xbd7252,0xad6753][j%3]);
    }
  });
  const stair=face(-17.61,4.7,-1,0);
  steps(m,stair,5.16,5.6,5.3,10.6,30,brick);
  for(const s of signs){
    beam(stair(2.86*s,5.33),stair(2.86*s,.02,10.7),.31,.48,clay);
    for(const u of [2.79,3.57])beam(stair(u*s,5),stair(u*s,6.64),.44,.48,sandstone);
    beam(stair(2.79*s,6.39),stair(3.57*s,6.39),.28,.22,lime);
  }
  beam(stair(2,5.99),stair(2,.72,10.65),.08,.09,iron);
  for(const t of [0,.33,.67,1])beam(stair(2,5-5.24*t,10.65*t),stair(2,6-5.24*t,10.65*t),.09,.1,iron);

  // The lookout has a square shaft and a splayed, four-light observation
  // room. Each face of the glass follows the slope of the white concrete.
  const tx=-.3,tz=-11.3;
  box(tx,6.49,tz,8.2,2.68,8.2,brick);
  box(tx,7.84,tz,8.49,.25,8.49,sandstone);
  box(tx,12.05,tz,4.76,8.47,4.76,white);
  box(tx,11.71,tz,4.94,.16,4.94,0xd2cbb7);
  box(tx,16.38,tz,6.3,.42,6.3,white);
  join(rect(tx,16.57,tz,6.26),rect(tx,20.72,tz,8.48),white);
  box(tx,20.79,tz,9,.2,9,0xe6ddca);
  box(tx,20.97,tz,9.22,.2,9.22,wood);
  join(rect(tx,21.06,tz,9.31),rect(tx,25.45,tz,.17),roof);
  beam([tx,25.38,tz],[tx,26.26,tz],.09,.09,iron);
  directions.forEach(([nx,nz],i)=>{
    const p=face(tx,tz,nx,nz);
    for(const y of [8.86+i*.37,13.23-i*.24]){
      panel(m,p,0,y,.67,1.38,2.411,basalt);
      panel(m,p,0,y+.08,.53,1.23,2.435,glass(0x243438));
      panel(m,p,0,y,.064,1.38,2.46,iron);
    }
    const window=(u,y,d)=>p(u,y,3.13+(y-16.57)*1.11/4.15+d);
    panel(m,window,0,17.39,5.43,3.04,.03,iron);
    for(let j=0;j<4;j++){
      const u=(j-1.5)*1.304;
      panel(m,window,u,17.56,1.19,1.94,.061,glass(j%2?0x3e626d:0x507480));
      panel(m,window,u,19.61,1.19,.67,.061,glass(0x82a0a6));
    }
    for(let j=1;j<12;j++){
      const t=j/12,r=4.655-4.57*t,y=21.06+4.39*t;
      quad(p(-r,y,r+.03),p(r,y,r+.03),p(r-.08,y+.08,r-.05),p(-r+.08,y+.08,r-.05),0xcf7149);
    }
    beam(p(4.65,21.11,4.65),p(.08,25.48,.08),.14,.14,clay);
  });
  const entry=face(tx,tz+4.1);
  panel(m,entry,0,5.17,1.65,2.38,.04,wood);
  for(let i=-2;i<=2;i++)panel(m,entry,i*.27,6.4,.2,.88,.065,glass(0x283d3e));

  // Low exhibition hall and return wing. A shaded open veranda separates
  // the white colonnade from the timber shutters.
  function hall(x,z,w,d,h){
    box(x,5.37,z,w,.48,d,sandstone);
    box(x,5.6+h/2,z,w-3.42,h,d-3.42,0xe1d6ba);
    for(const [nx,nz] of directions){
      const p=face(x,z,nx,nz),length=nx?d:w,r=(nx?w:d)/2;
      const count=Math.round((length-.9)/3.5);
      for(let j=0;j<count;j++){
        const u=(j/count-.5)*(length-.9),mid=u+(length-.9)/(count*2);
        beam(p(u,5.57,r-.45),p(u,5.6+h,r-.45),.35,.35,lime);
        beam(p(u,5.53,r-.45),p(u,6.32,r-.45),.51,.51,0xaa6b52);
        panel(m,p,mid,6.08,1.98,h-.96,r-1.68,wood);
        panel(m,p,mid,6.25,1.73,h-1.31,r-1.65,glass(0x314348));
        panel(m,p,mid,6.2,.094,h-1.25,r-1.61,lime);
        panel(m,p,mid,5.6+h-.97,1.86,.075,r-1.6,lime);
        if(j%2===1)panel(m,p,mid,5.62+h-.83,1.65,.24,r-1.62,m.glow(0xffbe74));
      }
    }
    const y=5.52+h;
    box(x,y,z,w+.73,.29,d+.73,wood);
    box(x,y+.19,z,w+1.1,.18,d+1.1,slate);
    const ridge=max(.3,w-d+.7);
    join(rect(x,y+.27,z,w+1.05,d+1.05),rect(x,y+2.62,z,ridge,.24),slate);
    for(const a of signs)for(const b of signs)beam([x+a*(w+.97)/2,y+.34,z+b*(d+.97)/2],
      [x+a*ridge/2,y+2.69,z+b*.12],.17,.14,0x898882);
    box(x,y+2.72,z,ridge+.5,.24,.36,basalt);
  }
  hall(3,6.2,20.1,14.6,3.74);
  hall(11.94,-5.6,7.7,11.3,3.13);
  // Iron guns on the sea and south sides. Bored muzzle, chase and breech.
  for(const [x,z,nx,nz] of [[-14,16,-1,0],[-14,-16,-1,0],[-7,22,0,1],[10,22,0,1]]){
    const p=face(x,z,nx,nz);
    box(x,5.47,z,nx?2.4:1.14,.63,nx?1.14:2.4,0x875240);
    const barrel=(v,r)=>Array.from({length:8},(_,i)=>p(r*cos(i*PI/4),6.17+.13*v+r*sin(i*PI/4),v));
    m.loft([barrel(-1.28,.13),barrel(-.93,.37),barrel(-.21,.34),barrel(2.02,.21),
      barrel(2.09,.27),barrel(2.27,.27),barrel(2.27,.146),barrel(2,.144)],[iron,0x363c39],false);
    cap(m,barrel(-1.28,.13),iron);cap(m,barrel(2,.144),0x181d1c);
  }
  // The small inscribed obelisk below the lookout.
  const p=face(-34.8,-8.1,-1,0);
  box(-34.8,.23,-8.1,2.8,1.07,2.8,basalt);
  box(-34.8,.95,-8.1,2.35,.46,2.35,sandstone);
  box(-34.8,3.19,-8.1,.77,4.1,1.16,0xc5b9a3);
  inscription(m,p,'安平古堡',0,3.17,.8,.417,0x625945,true);
}

// Southern Fujian roofs. The four skirts curl up at the corners. Above the
// hip the two long pitches continue to a saddle ridge between inset gables.
// The lower eave of a double roof terminates instead in a balcony floor.
function templeRoof(m,x,z,y,w,d,rise,skirt=false,ornate=false){
  const {quad,join,beam}=m;
  const tile=ornate?0xa6523d:0xb55530,edge=ornate?jade:0xd79257;
  const lift=min(w,d)*.055,halfW=w/2,halfD=d/2;
  const levels=skirt?[[1,1,0,1],[.784,.784,.32,.44],[.59,.59,1,.07]]:
    [[1,1,0,1],[.827,.732,.154,.47],[.66,.485,.41,.31],[.66,.018,1,.85]];
  const stops=[-1,-.78,-.5,0,.5,.78,1];
  const curl=t=>t===1?1:t===.78?.26:t===.5?.055:0;
  for(const [nx,nz] of directions){
    const p=face(x,z,nx,nz),count=nx?2:levels.length-1;
    function vertex(i,t,dy=0,out=0){
      const [a,b,h,k]=levels[i];
      return p(t*(nx?b*halfD:a*halfW),y+rise*h+lift*k*curl(abs(t))+dy,(nx?a*halfW:b*halfD)+out);
    }
    for(let j=1;j<stops.length;j++){
      const a=stops[j-1],b=stops[j];
      for(let i=0;i<count;i++){
        quad(vertex(i,a),vertex(i,b),vertex(i+1,b),vertex(i+1,a),j%2?tile:ornate?0xa85842:0xb95a34);
      }
      // Deep red soffit, glazed tile noses and a stripe of exposed rafter ends.
      quad(vertex(0,a),vertex(0,b),vertex(0,b,-.19),vertex(0,a,-.19),edge);
      quad(vertex(0,a,-.19),vertex(0,b,-.19),vertex(1,b,-.29),vertex(1,a,-.29),oxblood);
      if(nx)continue;
      const n=Math.round((b-a)*halfW/.5);
      const mix=(i,t,h)=>{
        const start=vertex(i,a,h),end=vertex(i,b,h);
        return start.map((v,k)=>v+(end[k]-v)*t);
      };
      for(let k=0;k<n;k++){
        const l=(k+.26)/n,r=(k+.46)/n;
        for(let i=0;i<(nz>0?count:1);i++){
          quad(mix(i,l,.036),mix(i,r,.036),mix(i+1,r,.036),mix(i+1,l,.036),0xda8051);
        }
        quad(mix(0,l,-.207),mix(0,r,-.207),mix(1,r,-.307),mix(1,l,-.307),0xd8ab70);
      }
    }
    if(nx&&!skirt){
      quad(vertex(2,-1),vertex(2,1),vertex(3,1),vertex(3,-1),0x813526);
      const r=halfW*.66;
      panel(m,p,0,y+rise*.53,d*.26,.17,r+.025,lime);
      panel(m,p,0,y+rise*.63,d*.17,.13,r+.025,gilt);
    }
  }
  // Return the soffit into the timber frame.
  const [a,b,h]=levels[1];
  join(rect(x,y+rise*h-.35,z,w*a,d*b),rect(x,y+rise*(skirt?.98:.41),z,w*.59,d*.47),wood);
  if(skirt)m.box(x,y+rise-.02,z,w*.6,.13,d*.6,0x876148);
  for(const i of signs)for(const j of signs){
    const hip=levels.slice(0,3).map(([a,b,h,k])=>[x+i*a*halfW,y+h*rise+lift*k+.065,z+j*b*halfD,.155]);
    tube(m,[[x+i*(halfW+.27),y+lift+.38,z+j*(halfD+.27),.065],...hip],ornate?jade:0xe0ac76);
    if(!skirt){
      beam(hip[2],[x+i*halfW*.66,y+rise+lift*.85,z+j*halfD*.018],.22,.23,edge);
    }
  }
  if(skirt)return;

  const ridge=w*.33,top=y+rise;
  const spine=t=>top+lift*curl(abs(t))*.85;
  const ridgeSections=stops.map(t=>{
    const u=x+ridge*t,v=spine(t);
    return [[u,v-.07,z-.23],[u,v+.51,z-.2],[u,v+.51,z+.2],[u,v-.07,z+.23]];
  });
  m.loft(ridgeSections,[ornate?jade:blue],false);
  for(const section of [ridgeSections[0],ridgeSections.at(-1)])quad(...section,gilt);
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],l=x+ridge*a,r=x+ridge*b;
    const A=spine(a),B=spine(b);
    for(const s of signs){
      const p=face(0,z+s*.24);
      line(m,p,l,A+.4,r,B+.4,.085,0,gilt);
      line(m,p,l,A+.06,r,B+.06,.075,0,lime);
      const u=(l+r)*.5,v=(A+B)*.5+.23;
      quad(p(u-.22,v),p(u,v+.135),p(u+.22,v),p(u,v-.135),0xe1bd67);
    }
  }
  // Split ceramic swallow tails and the central pearl.
  for(const s of signs){
    const u=x+s*ridge,v=spine(1);
    for(const t of signs)tube(m,[[u,v+.17,z+t*.09,.256],[u+s*.53,v+.65,z+t*.16,.15],
      [u+s*.95,v+1.4,z+t*.34,.033]],t===1?edge:blue);
  }
  profile(m,x,z,6,[[top+.46,.29],[top+.7,.32,gilt],[top+.98,.09,blue],[top+1.24,.19,gilt],[top+1.45,.04,gilt]]);
}

// Coiled ridge dragons face the central finial. The ceramic crests on the
// Matsu temple are larger and more elaborate than those on the scholars' halls.
function dragons(m,x,y,z,w){
  for(const s of signs){
    const p=(u,v,d,r)=>[x+s*w*u,y+v,z+d,r];
    tube(m,[p(.33,.76,0,.04),p(.279,.46,0,.12),p(.237,.92,.05,.17),p(.223,1.39,.1,.17),
      p(.18,1.57,.06,.155),p(.149,1.29,-.04,.15),p(.125,.57,-.05,.14),p(.09,.55,.065,.13),
      p(.074,.92,.12,.14),p(.055,1.05,.15,.24),p(.032,.95,.15,.09)],jade,6);
    tube(m,[p(.065,1.1,.14,.11),p(.079,1.35,.19,.066),p(.095,1.45,.25,.02)],gilt);
    for(let i=0;i<5;i++){
      const u=.147+.021*i,v=1.4+.31*sin(PI*i/4);
      m.quad(p(u,v,.09),p(u+.007,v+.24,.07),p(u+.015,v+.34,.05),p(u+.011,v,.09),clay);
    }
  }
}

function timberDoor(m,p,u,y,w,h,d,paint,lit){
  panel(m,p,u,y,w,h,d,paint);
  panel(m,p,u,y+h*.09,w*.76,h*.22,d+.026,oxblood);
  panel(m,p,u,y+h*.35,w*.8,h*.55,d+.03,lit);
  for(const s of signs)panel(m,p,u+s*w*.146,y+h*.35,w*.048,h*.55,d+.055,wood);
  for(const t of [.54,.74])panel(m,p,u,y+h*t,w*.8,.064,d+.056,wood);
  panel(m,p,u,y+h*.33,w*.91,.056,d+.045,gilt);
}

function plaque(m,p,title,u,y,d,background,ink,vertical=false,scale=1){
  const w=(vertical?.97:3.25)*scale,h=(vertical?2.83:1.11)*scale;
  panel(m,p,u,y-h/2,w,h,d,gilt);
  panel(m,p,u,y-h/2+.06,w-.12,h-.12,d+.024,background);
  inscription(m,p,title,u,y,(vertical?.73:.81)*scale,d+.048,ink,vertical);
}

function bracket(m,p,u,y,d,accent){
  // Flared bracket blocks, painted tie and hanging lotus bud.
  const {beam}=m;
  beam(p(u,y-.29,d),p(u,y+.24,d+.61),.28,.23,accent);
  beam(p(u-.48,y+.13,d+.43),p(u+.48,y+.13,d+.43),.29,.23,red);
  panel(m,p,u,y+.094,.83,.064,d+.59,gilt);
  const [x,,z]=p(u,y,d+.57);
  profile(m,x,z,4,[[y-.36,.04],[y-.19,.17,gilt],[y+.13,.2,accent]]);
}

function chihkan(m){
  const {box,beam,glass,glow,quad}=m;
  const deck=3.83;
  function pavilion(x,z,w,d,north){
    const r=w/2,s=d/2,front=face(x,z);
    box(x,1.36,z,w+.35,4.89,d+.43,0x8f4836);
    box(x,deck-.146,z,w+.62,.292,d+.6,0xbba68c);
    box(x,deck+2.11,z,w-4.9,4.34,d-6.2,0xa95938);
    const eave=deck+4.1,balcony=eave+1.44,crown=balcony+3.34;
    templeRoof(m,x,z,eave,w+.96,d+.92,1.44,true);
    box(x,balcony+1.66,z,w*.503,3.45,d*.49,0x813525);
    templeRoof(m,x,z,crown,w*.805,d*.76,north?2.83:2.45);
    if(north)dragons(m,x,crown+3.3,z,w*.792);
    for(const [nx,nz] of directions){
      const p=face(x,z,nx,nz),run=nx?s:r,out=nx?r:s;
      const count=nx?4:3,accent=north?blue:0x354852;
      const frame=nx?out-2.45:out-3.1;
      const outer=out-1.22,top=nx?r*.503:s*.49;
      const rail=out*.575;
      for(const [v,h,o,c] of [[eave-.64,.38,outer,accent],[eave-.25,.22,outer,red],
        [crown-.55,.31,rail,accent],[crown-.23,.17,rail,red]]){
        const a=h>.32||h===.22?run-1.18:run*.59;
        beam(p(-a,v,o),p(a,v,o),.27,h,c);
        panel(m,p,0,v-.04,2*a,.067,o+.156,gilt);
      }
      for(let i=0;i<count;i++){
        const u=(2*i/count-1)*(run-1.22),v=(2*i/count-1)*run*.575;
        beam(p(u,deck,outer),p(u,eave-.13,outer),.39,.39,red);
        beam(p(u,deck-.03,outer),p(u,deck+2.53,outer),.45,.45,0xb6a58a);
        if(nz===1||nx===1)bracket(m,p,u,eave-.61,outer,accent);
        beam(p(v,balcony,rail),p(v,crown-.26,rail),.32,.32,red);
        beam(p(v,balcony-.025,rail),p(v,balcony+.94,rail),.39,.39,lime);
        const mid=v+run*.575/count;
        for(let j=0;j<6;j++){
          const post=v+(j+.5)*run*1.15/(count*6);
          panel(m,p,post,balcony+.07,.14,.66,rail,j%2?jade:0x8f9c64);
          panel(m,p,post,balcony+.28,.226,.21,rail+.025,0x61846c);
        }
        for(let k=-1;k<=1;k++){
          const bw=run*.91/(3*count);
          const center=mid*.79+bw*k;
          panel(m,p,center,balcony+.56,bw-.086,2.01,top+.03,lime);
          panel(m,p,center,balcony+.67,bw-.23,1.73,top+.06,k===0&&i===1?glow(0xffc77b):glass(0x466378));
          panel(m,p,center,balcony+1.89,bw-.132,.078,top+.089,wood);
        }
      }
      beam(p(-run*.58,balcony+.803,rail),p(run*.58,balcony+.803,rail),.19,.18,lime);
      beam(p(-run*.567,balcony+.04,rail),p(run*.567,balcony+.04,rail),.28,.22,accent);
      if(nz===1)continue;
      for(const u of [-2.04,2.04]){
        panel(m,p,u,deck+1,2.33,1.92,frame+.035,0xebcd9c);
        panel(m,p,u,deck+1.16,2.06,1.61,frame+.065,glass(0x223c42));
        for(let i=-3;i<=3;i++)panel(m,p,u+i*.24,deck+1.12,.082,1.7,frame+.09,jade);
        for(const s of signs)line(m,p,u-s*1.1,deck+2.83,u,deck+3.23,.12,frame+.055,lime);
      }
    }
    const inner=s-3.1;
    for(let i=-3;i<=3;i++){
      timberDoor(m,front,i*1.346,deck+.13,1.294,2.7,inner+.04,red,i?glass(0x352826):glow(0xe79950));
    }
    panel(m,front,0,deck+2.56,w*.64,1.35,inner+.15,blue);
    plaque(m,front,north?'文昌閣':'海神廟',0,deck+2.74,inner+.2,lime,soot);
    for(const t of signs){
      const p=face(x,z+s+.15);
      parapet(m,p,deck,t<0?-r:3.1,t<0?-3.1:r,2,t<0);
    }
    const stairs=face(x,z+s+.29);
    for(const s of signs){
      steps(m,face(x+s*1.99,z+d/2+.29),deck,1.8,deck+.13,6.74,22,sandstone);
      beam(stairs(s*2.99,deck+.12),stairs(s*2.99,.04,6.74),.3,.4,basalt);
    }
    beam(stairs(0,deck-.1),stairs(0,-.12,6.74),2.17,.39,lime);
    for(let i=0;i<7;i++){
      const t=(i+.5)/7;
      const relief=(u,v)=>stairs(u,deck+.16-(deck+.02)*(t+v),(t+v)*6.74);
      quad(relief(-.61,0),relief(0,-.058),relief(.61,0),relief(0,.058),0xb7ad95);
    }
  }
  pavilion(7.69,3.56,16.39,18.79,false);
  pavilion(-10.97,-2.62,18.08,18.21,true);
  // The sea temple's south flank, above the nine imperial bixi stelae.
  const p=face(16.05,3.56,1,0);
  parapet(m,p,deck,-9.4,9.4,6,true);
  for(let i=-4;i<=4;i++){
    const x=18.96,z=4.9+i*1.98;
    box(x,.13,z,2.46,.59,1.55,basalt);
    profile(m,x,z,6,[[.4,1.15,null,.78],[.74,1.19,0x877e6b,.73],[1.03,.62,sandstone,.58]]);
    tube(m,[[x+.58,.72,z,.26],[x+1.04,.7,z,.2],[x+1.23,.94,z,.24],[x+1.47,.91,z,.101]],sandstone);
    const corners=(y,d)=>rect(x,y,z,.47,d);
    m.join(corners(.92,1.42),corners(3.31,1.42),0xd2bea0);
    m.join(corners(3.31,1.415),corners(3.62,.83),sandstone);
    const slab=face(x+.235,z,1,0);
    for(let j=-3;j<=3;j++){
      panel(m,slab,j*.134,1.31+.06*(j%3),.042,1.61,.022,0x958166);
    }
  }
  // Exposed counterforts of the Dutch brick substructure on the far side.
  for(let i=0;i<4;i++){
    const x=-20.8-i*1.51,z=-7.3+i*1.17;
    box(x,1.26-i*.27,z,2.09,4.5-i*.59,4.04,0x874436);
    box(x,3.5-i*.565,z,2.18,.14,4.14,0xaf7758);
  }
}

// Flush end walls and a curved ridge over the smaller tiled galleries.
function saddle(m,x,y,z,w,d,h,tile,trim){
  const {beam,quad}=m;
  const section=(u,v)=>[[u,y+v*.42,z-d/2],[u,y+h+v,z-.11],[u,y+h+v,z+.11],[u,y+v*.42,z+d/2]];
  const rise=min(.75,h*.37);
  const loops=[-1,-.74,.74,1].map(t=>section(x+w*t/2,abs(t)===1?rise:0));
  m.loft(loops,[tile],false);
  for(const end of [loops[0],loops[3]]){
    m.quad(...end,trim);
    const u=end[0][0];
    for(const s of signs)beam([u,y+rise*.42,z+s*d/2],[u,y+h+rise,z],.21,.21,trim);
  }
  for(let i=1;i<4;i++){
    const a=loops[i-1][1],b=loops[i][1];
    beam([a[0],a[1]+.063,z],[b[0],b[1]+.063,z],.36,.22,trim);
    for(const j of [0,3]){
      const l=loops[i-1][j],r=loops[i][j];
      quad(l,r,[r[0],y-.03,r[2]],[l[0],y-.03,l[2]],trim);
    }
  }
  m.box(x,y-.09,z,w,.21,d,wood);
}

// Tainan Confucius temple. The sacred terrace and the gate are 34 m apart.
// Keep the central court open between its two low red galleries.
function confucius(m){
  const {box,beam,glass,glow}=m;
  const z=-14,p=face(0,z),vermilion=0xab3728;
  box(0,.08,z,15.04,2.05,16.55,0x9d8671);
  box(0,1.12,z,15.39,.27,16.82,sandstone);
  box(0,.19,-2.58,8.55,1.92,6.72,0xab9a7f);
  box(0,1.17,-2.58,8.76,.2,6.85,lime);
  steps(m,face(0,.79),1.27,6.24,1.35,2.22,7,sandstone);
  beam([0,1.2,.8],[0,-.12,3.11],3.05,.31,lime);
  box(0,3.56,z-.94,13.42,4.7,12.28,vermilion);
  box(0,5.32,z,11.7,.96,11.6,oxblood);
  box(0,6.87,z,11.94,2.21,12.32,0x813025);
  templeRoof(m,0,z,5.36,18.75,19.15,.96,true);
  templeRoof(m,0,z,7.62,15.34,15.53,3.28);
  dragons(m,0,11.36,z,15.34);
  // Nine rings on the ridge finial, with paired fish tails above the gables.
  for(let i=0;i<5;i++)box(0,11.76+i*.16,z,.37-i*.034,.079,.39-i*.034,i%2?soot:gilt);
  for(const x of [-6.58,-4.06,-1.57,1.57,4.06,6.58]){
    beam(p(x,1.19,7.49),p(x,5.54,7.49),.44,.44,red);
    beam(p(x,1.23,7.49),p(x,1.57,7.49),.56,.56,sandstone);
    beam(p(x,4.94,7.23),p(x,5.32,8.58),.3,.29,oxblood);
  }
  for(const h of [4.92,5.18])beam(p(-7,h,7.5),p(7,h,7.5),.33,.23,h>5?red:oxblood);
  panel(m,p,0,4.94,13.8,.052,7.69,gilt);
  for(let j=-5;j<=5;j++){
    timberDoor(m,p,j*1.095,1.38,1.02,3.48,5.24,oxblood,j===-2?glow(0xfbba6e):glass(0x281d1a));
    panel(m,p,j*.987,6.48,.81,.77,6.19,wood);
    panel(m,p,j*.987,6.53,.715,.66,6.22,0x512825);
  }
  box(0,6.58,-7.55,.55,1.53,.63,wood);
  plaque(m,p,'大成殿',0,6.58,6.79,0x411e19,gilt,true,.53);
  for(const s of signs){
    const x=s*4.04;
    box(x,1.69,-2.48,.46,1.07,6.74,vermilion);
    for(const a of [-5.52,.49]){
      box(x,1.79,a,.7,1.22,.72,red);
      profile(m,x,a,4,[[2.39,.32],[2.6,.24,basalt],[2.73,.29,sandstone],[2.95,.086,basalt]]);
    }
    // Clay galleries face inward. Their shallow pitched roofs run north-south.
    const gx=16.42*s;
    box(gx,-.31,3,4.66,1.06,36,brick);
    box(gx+s*.77,1.88,3,2.97,3.42,35.76,vermilion);
    const q=face(gx-s*.715,3,-s,0);
    for(let i=-5;i<=5;i++){
      const v=i*3.22;
      beam(q(v,.19,1.44),q(v,3.45,1.44),.26,.26,red);
      panel(m,q,v,1,2.17,1.79,.055,oxblood);
      panel(m,q,v,1.13,1.9,1.56,.09,glass(0x49312b));
      panel(m,q,v,1.07,.085,1.7,.115,red);
    }
    box(gx,3.47,3,5.89,.3,36.76,wood);
    m.join(rect(gx,3.61,3,5.91,36.79),rect(gx,4.72,3,.32,36.79),0xaa5236);
    box(gx,4.79,3,.4,.18,37.12,0xebbd85);
    box(gx-2.91*s,3.63,3,.11,.12,36.91,lime);
  }
  const gate=face(0,20);
  box(0,-.22,20,23.64,1.06,8.11,0xa38466);
  steps(m,face(0,24.07),.31,10.92,.43,1,3,sandstone);
  for(const s of signs){
    box(s*8.65,2.25,20,6.1,4.17,6.62,vermilion);
    box(s*1.9,2.27,20,.84,4.2,4.59,oxblood);
    for(let j=0;j<6;j++)panel(m,gate,s*(6.19+j*.91),.52,.82,3.48,3.344,red);
    for(const x of [-11.24,-5.51,-2.02,2.02,5.51,11.24]){
      beam(gate(x,.29,s*3.57),gate(x,4.4,s*3.57),.42,.42,red);
      beam(gate(x,.24,s*3.57),gate(x,.67,s*3.57),.52,.52,basalt);
    }
  }
  box(0,4.03,20,23.67,.56,7.69,oxblood);
  box(0,4.19,20,24,.12,7.76,gilt);
  saddle(m,0,4.47,20,24.35,9.25,2.46,clay,lime);
}

function lantern(m,x,y,z,r,lit){
  const start=y-r*1.2;
  profile(m,x,z,6,[[start,r*.46],[y-r*.75,r*.83,lit],[y+r*.63,r,lit],
    [y+r*1.1,r*.54,lit],[y+r*1.29,r*.56,gilt]]);
  m.beam([x,start+.035,z],[x,start-r*.56,z],.073,.073,gilt);
}

function matsu(m){
  const {box,beam,quad,glass,glow}=m;
  // The narrow entrance steps out of a longer, asymmetric series of halls.
  const x=-4.39,p=face(x,32.34),lamp=glow(0xff7338);
  box(x,-.13,27.51,14.59,1.62,9.7,sandstone);
  box(x,3.03,25.64,14.41,4.83,5.98,oxblood);
  templeRoof(m,x,27.56,5.46,15.34,10.63,2.47,false,true);
  dragons(m,x,8.4,27.56,15.34);
  for(const h of [4.85,5.28])box(x,h,31.55,14.5,.34,.49,h<5?jade:blue);
  for(let i=-8;i<=8;i++){
    const u=i*.82;
    quad(p(u-.3,4.87,-.528),p(u,5.01,-.528),p(u+.3,4.87,-.528),p(u,4.72,-.528),gilt);
    panel(m,p,u,5.18,.7,.065,-.53,0x9cbd8c);
  }
  for(const u of [-6.89,-2.42,2.42,6.89]){
    const col=x+u;
    box(col,1.12,31.52,.83,.94,.83,basalt);
    profile(m,col,31.52,8,[[1.54,.46],[1.82,.36,sandstone],[4.31,.34,0x847e70],[4.51,.45,red],[4.82,.5,gilt]]);
    bracket(m,p,u,4.93,-.73,jade);
    if(abs(u)>3)continue;
    const path=Array.from({length:16},(_,i)=>{
      const t=PI*i/5;
      return [col+.36*cos(t),1.65+i*.162,31.52+.36*sin(t),.1+i*.004];
    });
    tube(m,path,0x586659);
    for(let i=0;i<5;i++){
      const [a,b,c]=path[i*3+1];
      tube(m,[[a,b,c,.095],[a+.2,b+.1,c+.1,.065],[a+.25,b+.24,c+.16,.02]],sandstone);
    }
    // Stone dogs below the carved columns, each with a red ceremonial bib.
    box(col,.12,33.12,1,.95,1.08,basalt);
    box(col,.67,33.12,1.11,.21,1.14,sandstone);
    profile(m,col,33.11,6,[[.75,.46],[1.05,.43,0x6c7068],[1.33,.34,basalt],[1.41,.39,red],
      [1.67,.48,0x707b6e],[1.88,.33,basalt]]);
    box(col,1.58,33.51,.47,.19,.25,sandstone);
    for(const s of signs){
      box(col+s*.245,1.01,33.45,.19,.46,.25,0x88877a);
      panel(m,p,u+s*.14,1.7,.078,.055,1.196,soot);
    }
  }
  for(const u of [-4.53,0,4.53]){
    const w=u?1.98:2.84;
    steps(m,face(x+u,32.34),.68,w,.82,1.36,4,sandstone);
    panel(m,p,u,.69,w,3.6,-3.675,soot);
    panel(m,p,u,.72,w-.23,3.04,-3.604,glass(0x39241f));
    panel(m,p,u,3.53,w-.28,.23,-3.555,glow(0xe89244));
    for(const s of signs){
      const v=u+s*(w/2+.36);
      panel(m,p,v,1.12,.67,3.13,-3.645,blue);
      panel(m,p,v,1.23,.55,2.86,-3.62,gilt);
      panel(m,p,v,1.28,.44,2.74,-3.594,jade);
      for(let i=0;i<6;i++){
        const y=1.29+i*.45;
        quad(p(v,y,-3.565),p(v+.188,y+.21,-3.565),p(v,y+.44,-3.565),p(v-.188,y+.21,-3.565),gilt);
      }
    }
    lantern(m,x+u,4.12,31.48,.34,lamp);
    beam(p(u,4.54,-.86),p(u,4.99,-.86),.043,.044,iron);
  }
  box(x,5.96,32.23,.72,1.81,.46,red);
  plaque(m,p,'天后宮',0,5.98,.154,blue,gilt,true,.64);
  for(const [u,v,w,d,y] of [[-3.93,9.4,15.34,14.36,6.27],[-3.31,-7.58,15.53,11.34,5.6],
    [-3.03,-22.02,15.61,12.54,5.28],[9.14,7.25,8.54,21.34,4.15],[9.26,-14.77,8.3,17.37,4.03]]){
    box(u,(y-1)/2,v,w,y+1,d,brick);
    box(u,.4,v,w+.12,1.05,d+.13,0x726d63);
    saddle(m,u,y,v,w+.34,d+1.26,2.32,0xad583d,jade);
    const q=face(u,v+d/2);
    for(let i=-2;i<=2;i++){
      panel(m,q,i*w*.185,.88,w*.126,y-1.35,.03,oxblood);
      panel(m,q,i*w*.185,1.67,w*.091,y-2.86,.071,glass(0x45372f));
    }
  }
  for(const t of signs){
    box(x+t*6.63,1.71,19.64,1.08,4.96,6.65,0xb26a50);
    box(x+t*6.63,4.19,19.64,1.41,.32,6.72,jade);
  }
}

// Narrow shophouses on the north side of the old Five Channels trading street.
// Each lot gets its own roof line, recessed folding doors and projecting sign.
function shophouses(m,variant=0){
  const {box,beam,glass,glow,quad}=m;
  const lots=[
    [4.35,6.29,5.83,0xb76a46,0x315d60,0x653b2b,'茶'],
    [4.79,7.04,5.54,0xe1c394,0x713f2b,0x505457,''],
    [4.06,3.92,5.78,0x9d4939,0x88442d,0xab533c,'米'],
    [5.16,6.64,5.59,0xb2936b,0x33594d,0xa85237,''],
    [4.14,6.17,5.96,0x944530,0x633c2a,0x514641,'布'],
    [4.84,7.38,5.73,0xd9ceae,0x315450,0x805345,''],
  ];
  // Vary the sequence, parapets and plaster along the two sides of Anping.
  if(variant)lots.push(...lots.splice(0,variant));
  let edge=-13.67;
  lots.forEach(([w,h,z,wall,trim,tile,sign],i)=>{
    if(variant){
      h+=(i+variant)%3===0?-.52:.22;
      if((i+variant)%2===0)wall=variant===1?0xe7c59c:0xb9684e;
    }
    const x=edge+w/2,p=face(x,z),r=w/2;
    edge+=w;
    box(x,(h-.83)/2,z-6.13,w-.035,h+.83,12.26,wall);
    box(x,-.22,z-.42,w-.02,.85,2.03,basalt);
    box(x,.22,z+.17,w-.12,.16,.86,0xc3a884);
    const fenestration=glass(i%2?0x273738:0x514139);
    const warm=glow(i===1?0xffd89a:0xffb351);
    if(i===1||i===5){
      // Molded stucco street parapets with a high central tablet.
      box(x,h+.1,z-6.13,w+.04,.24,12.41,basalt);
      for(const [y,a,b,c] of [[.11,w,.74,wall],[.54,w+.14,.22,lime],[.76,w*.53,.34,wall],
        [.98,w*.57,.17,sandstone]])box(x,h+y,z-.03,a,b,.41,c);
      for(const s of signs)for(let j=0;j<3;j++){
        const u=s*(.32+.63*j);
        quad(p(u-.17,h+.14,.2),p(u,h+.31,.2),p(u+.17,h+.14,.2),p(u,h-.03,.2),trim);
      }
    }else{
      m.join(rect(x,h,z-5.86,w,13.08),rect(x,h+1.66,z-5.86,w,.17),tile);
      box(x,h+1.72,z-5.86,w+.04,.24,.28,0x695449);
      box(x,h-.02,z,w,.17,1.43,trim);
      for(let j=-6;j<=6;j++){
        const u=j*w/14;
        quad(p(u-.04,h+.023,.67),p(u+.04,h+.023,.67),p(u+.04,h+1.69,-5.78),p(u-.04,h+1.69,-5.78),0x85523d);
      }
    }
    panel(m,p,0,.31,w-.29,2.71,.025,soot);
    const bays=i%2?4:5;
    for(let j=0;j<bays;j++){
      const bw=(w-.59)/bays,u=(j+.5-bays/2)*bw;
      timberDoor(m,p,u,.33,bw-.052,2.52,.065,trim,j===i%bays?warm:fenestration);
      panel(m,p,u,2.91,bw-.1,.32,.055,j%2?warm:wood);
    }
    for(const t of signs){
      box(x+t*(r-.174),1.75,z+.17,.23,3.27,.36,trim);
      box(x+t*(r-.174),.46,z+.2,.33,.72,.43,sandstone);
      panel(m,p,t*(r-.174),1.34,.168,1.58,.37,red);
      for(let j=0;j<5;j++){
        const u=t*(r-.174),y=1.5+.28*j;
        quad(p(u-.06,y,.387),p(u,y+.1,.387),p(u+.06,y,.387),p(u,y-.1,.387),gilt);
      }
    }
    box(x,3.32,z+.12,w,.17,.36,trim);
    const balcony=i===0||i===3;
    if(balcony){
      box(x,3.48,z+.55,w,.19,1.32,wood);
      for(const s of signs){
        const u=(r-.24)*s;
        beam(p(u,3.46,1.06),p(u,h+.08,1.06),.145,.145,trim);
        beam(p(u,2.62,.19),p(u,3.44,1.06),.115,.15,wood);
      }
      for(let j=0;j<17;j++)panel(m,p,(j-8)*(w-.53)/16,3.55,.082,.86,1.084,trim);
      for(const a of [3.68,4.39])box(x,a,z+1.07,w-.23,.104,.14,wood);
      box(x,h-.06,z+.74,w,.16,1.31,tile);
    }else{
      const awning=i===4?0x356b65:i===1?0xb68754:oxblood;
      for(let j=0;j<8;j++){
        const a=(j/8-.5)*w,b=a+w/8;
        const c=j%2&&i===1?lime:awning;
        quad(p(a,3.6),p(b,3.6),p(b,3.17,1.13),p(a,3.17,1.13),c);
        panel(m,p,(a+b)/2,2.99,w/8,.18,1.13,c);
      }
    }
    if(h>5){
      const n=i===1?2:3;
      for(let j=0;j<n;j++){
        const a=(w-.53)/n,u=(j+.5-n/2)*a;
        panel(m,p,u,3.88,a-.11,h-4.31,.037,trim);
        panel(m,p,u,4.03,a-.29,h-4.63,.065,(i+j)%4===0?warm:fenestration);
        for(const s of signs){
          const l=u+s*(a-.11)/2;
          quad(p(l,3.88,.035),p(l-s*.1,4.03,.066),p(l-s*.1,h-.61,.066),p(l,h-.43,.035),wood);
        }
        for(let k=-1;k<=1;k++)panel(m,p,u+k*a*.18,3.91,.05,h-4.34,.095,trim);
        panel(m,p,u,h-1.12,a-.12,.08,.106,trim);
        box(x+u,3.87,z+.12,a-.046,.12,.35,0x966447);
      }
    }
    const lampX=x-r+.64;
    beam([lampX,2.82,z+.88],[lampX,3.36,z+.88],.041,.041,iron);
    lantern(m,lampX,2.49,z+.88,.296,glow(i%2?0xff5629:0xff9d41));
    if(sign){
      const u=x+r-.48;
      beam([u,3.27,z+.09],[u,3.27,z+1.37],.1,.115,wood);
      box(u,2.65,z+.86,.18,1.19,.86,0x784433);
      for(const t of signs){
        const side=face(u+.09*t,z+.86,t,0);
        panel(m,side,0,2.17,.696,.96,.019,0xecc87c);
        inscription(m,side,sign,0,2.65,.686,.04,wood);
      }
    }
  });
}

function chimei({box,beam,quad,ring,loft,glass,glow}){
  const stone=0xe4d6bd,trim=0xfaf4da,patina=0x497674,window=glass(0x425966);
  box(0,7,0,149,20,61,stone);
  box(0,16.9,0,151,1.2,63,trim);
  for(const s of [-1,1]){
    box(s*64,8,4,24,21,75,stone);
    box(s*64,18.6,4,25,.95,76,trim);
    for(let k=0;k<8;k++){
      const x=s*(20.4+4.24*k);
      box(x,9,30.69,2.91,10,.48,window);
      box(x,9,31.1,.18,10,.21,trim);
      for(const y of [3.8,9,14.22])box(x,y,31.12,3.65,.32,.51,trim);
    }
    for(const x of [56,60,64,68,72])box(x*s,9.4,41.63,2.4,10,.51,window);
    for(let j=0;j<4;j++)box(s*64,19.31+j*.93,4,23-j*4,1,74-j*4,patina);
  }
  for(let k=0;k<12;k++)box(0,.13*k,44.1-k*.52,38,.3,.62,trim);
  box(0,9,31,34,18,4,window);
  for(let j=0;j<8;j++){
    const x=(j-3.5)*4.53;
    loft([[1,1.37],[2.13,1.37],[2.6,.91],[15.63,.77],[16.36,1.19],[16.89,1.29]].map(([y,r])=>ring(x,y,37,r,r,12)),[trim,stone]);
    box(x,16.97,37,2.75,.57,2.75,trim);
  }
  box(0,18,35,37,2.06,11.6,trim);
  for(const s of [-1,1]){
    quad([0,19,40.3],[s*18.46,19,40.3],[0,24,40.3],[0,19,40.3],stone);
    beam([s*19,19,35],[0,24.8,35],12.57,.6,trim);
  }
  const dome=[[16,14],[20,14],[21,13],[25,13],[26,13.7],[27,12.91],[31,11.8],[34.9,8.55],[37.42,4],[38,1.5]];
  loft(dome.map(([y,r])=>ring(0,y,5,r,r,40)),[patina,0x5c8a84]);
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    const pt=([y,r])=>[(r+.1)*Math.cos(a),y,5+(r+.1)*Math.sin(a)];
    for(let j=6;j<dome.length;j++)beam(pt(dome[j-1]),pt(dome[j]),.25,.29,stone);
    beam(pt(dome[2]),pt(dome[3]),.91,.91,trim);
  }
  loft([[37,1],[39.5,.84],[41,.44],[43,.11]].map(([y,r])=>ring(0,y,5,r,r,10)),[glow(0xe8b94e)]);
}

export function tainanLandmarks(site){
  site('安平古堡',23.001579,120.160632,45,anping,-.16);
  site('安平老街・西街屋',23.0003923,120.1600778,16,m=>shophouses(m,1),1.895);
  site('安平老街・東街屋',23.0005450,120.1604445,16,m=>shophouses(m,3),-1.247);
  site('安平老街・北街屋',23.0006780,120.1599535,16,m=>shophouses(m,2),1.895);
  site('神農街燈廊',22.99794,120.19621,16,shophouses,-.27);
  site('赤崁樓',22.99758,120.202624,38,chihkan,.27);
  site('祀典大天后宮',22.996536,120.201742,27,matsu,1.15);
  site('林百貨',22.991732,120.202527,16,hayashi);
  site('台南孔廟',22.99038,120.20416,39,confucius,-.2);
  site('奇美博物館',22.934473,120.226462,84,chimei);
}
