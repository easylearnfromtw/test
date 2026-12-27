// Metres along each building's survey axes. In the riverfront group the
// negative Z elevation faces the Jialing and X increases towards Chaotianmen.
const {PI,cos,sin,abs,min,max,hypot}=Math;
const sides=[-1,1],tau=PI*2;
const fir=0x502b20,cedar=0x843f23,lacquer=0xa73523,ink=0x272628;
const clay=0x514945,slate=0x354248,jade=0x22726a,gold=0xd79a48;
const ashlar=0x89817a,pale=0xded3bd,linen=0xf2e5c8,iron=0x35424a;

function rect(x,y,z,w,d){
  return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];
}

function mix(a,b,t){
  return a.map((v,i)=>v+(b[i]-v)*t);
}

// Convex sections have even vertex counts. Pair the cap triangles so there
// are no zero-area faces in the collision index.
function cap({quad},p,color){
  for(let i=1;i<p.length-2;i+=2)quad(p[0],p[i],p[i+1],p[i+2],color);
}

function skin(m,sections,colors){
  cap(m,sections[0],colors[0]);
  for(let i=1;i<sections.length;i++)m.loft([sections[i-1],sections[i]],[colors[i-1]],false);
  cap(m,sections.at(-1),colors.at(-1));
}

function turned(m,x,z,n,levels,angle=PI/n){
  skin(m,levels.map(([y,r])=>m.ring(x,y,z,r,r,n,angle)),levels.slice(1).map(v=>v[2]));
}

// Elevation coordinates, with positive offsets towards the outside.
function wall(x,z,nx=0,nz=1){
  return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}

function pane({quad},p,u,y,w,h,d,color){
  const a=u-w/2,b=u+w/2;
  quad(p(a,y,d),p(b,y,d),p(b,y+h,d),p(a,y+h,d),color);
}

function strip({quad},a,b,[x,y,z],color){
  quad(a,b,[b[0]+x,b[1]+y,b[2]+z],[a[0]+x,a[1]+y,a[2]+z],color);
}

function stroke({quad},p,x,y,u,v,w,d,c){
  const r=w/(2*hypot(u-x,v-y)),a=(y-v)*r,b=(u-x)*r;
  quad(p(x-a,y-b,d),p(x+a,y+b,d),p(u+a,v+b,d),p(u-a,v-b,d),c);
}

function reveal(m,p,u,y,w,h,c,frame=fir){
  pane(m,p,u,y,w,h,.055,c);
  for(const s of sides){
    const a=u+s*w/2,b=a+s*.15;
    m.quad(p(a,y,.055),p(b,y-.09,.24),p(b,y+h+.12,.24),p(a,y+h,.055),s<0?ink:frame);
  }
  pane(m,p,u,y-.12,w+.33,.14,.24,frame);
}

// Flipped corners are part of the load-bearing roof shell. Two pitches
// meet at a break below the ridge. The outer four rafters rise independently.
// A quarter turn puts the gable on the street.
function tileRoof(m,x,y,z,w,d,h,tiles,edge,cross=false,ribs=0){
  const {quad,loft}=m;
  const point=(u,v,t)=>cross?[x+t,y+v,z-u]:[x+u,y+v,z+t];
  const rise=min(h*.35,d*.079),a=w/2,b=d/2;
  const ridge=max(w*.16,a-min(b*.52,a*.6));
  const end=min(.24,h*.08),turn=min(2.4,w*.16);
  function section(l,r,v,e){
    const k=min(turn,l*.45);
    return [[-l,v+e,-r],[-l+k,v,-r],[l-k,v,-r],[l,v+e,-r],
      [l,v+e,r],[l-k,v,r],[-l+k,v,r],[-l,v+e,r]].map(t=>point(...t));
  }
  const bottom=section(a,b,-.26,rise);
  const eave=section(a,b,.04,rise),knee=section(a*.67+ridge*.33,b*.55,h*.29,rise*.31);
  const top=section(ridge,end,h,rise*.45);
  loft([bottom,eave],[edge],false);
  loft([eave,knee,top],[tiles],false);
  // Fold the soffit along the same lines as the fascia.
  for(let i=0;i<3;i++){
    quad(bottom[i],bottom[i+1],bottom[6-i],bottom[7-i],fir);
    quad(top[i],top[i+1],top[6-i],top[7-i],edge);
  }
  for(const i of [0,3,4,7]){
    strip(m,eave[i],knee[i],[0,.19,0],edge);
    strip(m,knee[i],top[i],[0,.19,0],edge);
  }
  for(const [i,j] of [[0,1],[1,2],[2,3],[4,5],[5,6],[6,7]]){
    strip(m,top[i],top[j],[0,.19,0],edge);
  }
  for(let i=1;i<=ribs;i++){
    const t=i/(ribs+1);
    const rib=(s,delta)=>{
      const p=mix(s[1],s[2],t+delta);
      p[1]+=.065;
      return p;
    };
    for(const [s,r] of [[eave,knee],[knee,top]]){
      quad(rib(s,0),rib(r,0),rib(r,.11/w),rib(s,.11/w),i%3?edge:gold);
    }
  }
}

function lantern(m,x,y,z,r=.42){
  const {glow}=m,red=glow(0xff4421);
  turned(m,x,z,4,[[y-r,.48*r],[y,1.22*r,red],[y+.87*r,.47*r,glow(0xff6727)]],.48);
  strip(m,[x-r*.1,y-r,z],[x+.1*r,y-r,z],[0,-r*.99,0],glow(0xffae42));
}

// Continuous timber balconies cantilever over the previous storey. Window
// lights are broken by mullions, transoms and the shadow of the apron.
function shopHouse(m,x,front,y,w,depth,floors,bays,cross=false,side=0){
  const {box,beam,quad,glow,glass}=m;
  const line=glow(0xffb241),warm=glow(0xffce78),dark=glass(0x372d2b);
  const h=4.3,top=y+h*floors,z=front+depth/2;
  const p=wall(x,front,0,-1),pitch=(w-1)/bays,street=front< -10;
  box(x,(top+y)/2,z,w,top-y,depth,fir);
  for(let i=0;i<floors;i++){
    const v=y+h*i,shop=!i&&y<1;
    const balcony=(i+floors)%2===0||i===floors-1;
    const out=balcony?1.87:.58;
    if(balcony){
      const a=w*.5+.18;
      quad(p(-a,v,.01),p(a,v,.01),p(a,v,out),p(-a,v,out),fir);
    }
    pane(m,p,0,v-.11,w+.32,.28,out,line);
    pane(m,p,0,v+h-.82,w,.36,.28,cedar);
    for(let j=0;j<bays;j++){
      const u=(j-(bays-1)/2)*pitch,k=(j*7+i*5+abs(x))%11;
      const color=k<2?warm:k<5?glow(0xea8c40):dark;
      const sill=v+(shop?.29:1.12),height=shop?3.05:2.18;
      if(street)reveal(m,p,u,sill,pitch-.61,height,color,cedar);
      else pane(m,p,u,sill,pitch-.61,height,.055,color);
      pane(m,p,u,sill,.115,height,.165,fir);
      if(street||k<5)pane(m,p,u,sill+height*.72,pitch-.59,.115,.17,fir);
      if(k>=5)pane(m,p,u-pitch*.26,sill+.08,.17,height-.16,.12,line);
      if(!shop){
        pane(m,p,u,v+.36,pitch-.39,.56,.13,k<6?0xd8b892:0xb96c3f);
        if(street&&i===floors-1)for(const s of sides)stroke(m,p,u,v+.43,u+s*.75,v+.83,.09,.16,fir);
      }
      if(balcony){
        pane(m,p,u-pitch*.5,v+.23,.16,1.21,1.78,line);
        if(street)for(const s of sides)stroke(m,p,u+s*pitch*.45,v+.42,u-s*pitch*.45,v+1.22,.107,1.73,cedar);
      }
    }
    if(balcony){
      pane(m,p,0,v+1.25,w+.32,.14,1.78,cedar);
      pane(m,p,0,v+1.39,w+.29,.095,1.78,line);
    }
    if(i&&i%2===1){
      // Tile skirts above the recessed shop galleries.
      const a=w/2+.42;
      quad(p(-a,v-.19,2.36),p(a,v-.19,2.36),p(a,v+.66,.24),p(-a,v+.66,.24),clay);
      pane(m,p,0,v-.38,w+.84,.2,2.36,line);
    }
    if(side){
      const face=wall(x+side*w/2,z,side,0);
      pane(m,face,0,v+.15,depth,.22,.13,line);
      for(const s of [-1,0,1]){
        const a=s*depth*.297;
        const color=(i+s)%3?dark:warm;
        if(street&&x<0)reveal(m,face,a,v+1,depth*.216,2.3,color,cedar);
        else pane(m,face,a,v+1,depth*.216,2.3,.06,color);
        pane(m,face,a,v+1,.13,2.3,.15,fir);
      }
    }
  }
  for(let j=0;j<=bays;j++){
    const u=(j-bays/2)*pitch;
    if(street)box(x-u,(y+top)/2,front-.34,.39,top-y+.52,.44,cedar);
    else pane(m,p,u,y,.39,top-y,.34,cedar);
    if(!j||j===bays){
      box(x-u,(y+top)/2,front-1.78,.32,top-y+.45,.33,fir);
      pane(m,p,u,y+.4,.12,top-y-.67,1.98,line);
      if(street)beam(p(u,top-1.28,1.76),p(u,top+.04,2.87),.21,.28,cedar);
    }
  }
  const a=w+2.32,b=depth+3.6;
  tileRoof(m,x,top,z-.84,cross?b:a,cross?a:b,min(4.15,(cross?w:depth)*.28),clay,line,cross,cross?0:Math.floor(w*.72));
  if(cross){
    const k=top+min(4.15,w*.28);
    for(const s of sides){
      quad(p(0,top-.1,.15),p(s*w*.46,top-.1,.15),p(s*w*.33,top+.8,.15),p(0,k-.09,.15),0xd4aa77);
      stroke(m,p,0,k-.14,s*w*.42,top,.19,.26,fir);
    }
    pane(m,p,0,top,.2,k-top,.27,fir);
  }
  const u=(w*.5-.73)*(x>0?1:-1);
  for(let i=0;i<(street?3:2);i++)lantern(m,x+u,top-.76-i*1.24,front-2.32,.54);
  pane(m,p,-u,top-(street?3.6:2.36),.07,street?3.8:2.56,2.32,fir);
}

function hongyaGrotto(m){
  const {box,glow,beam,quad,ring,loft,glass}=m;
  // The break in the shopfronts is Hongya Dicui. Cut the face back into
  // separate battered stone buttresses, leaving a recess behind the fall.
  const amber=glow(0xffb746);
  for(const [i,x] of [-69,-64,-57,-49,-44].entries()){
    const top=[17,21,19,23,18][i],z=[-11,-5,-2,-5,-12][i];
    const cliff=(h,dx,d,r)=>ring(x+dx,h,z+d,r,7,8,i*.81);
    loft([cliff(-21,0,0,6.5),cliff(1,0,-1,6.2),cliff(8,1,0,4.9),
      cliff(13,-.4,-.7,6),cliff(top,.6,1,4.9)],[0x5a5146,0x77634e,0x655c53,0x48453c],false);
    cap(m,cliff(top,.6,1,4.9),0x5a5842);
  }
  for(let j=0;j<14;j++){
    const x=-61+j*.72,y=16+cos(j*.52)*1.37;
    const a=[x,y,-8.9],b=[x+.16,12,-11-.38*sin(j)],c=[x-.62,-6.4,-14+cos(j)];
    const tint=j%5?glass(j%2?0x81aba9:0x579396):glow(0x98d5d1);
    strip(m,a,b,[.66,0,0],tint);
    strip(m,b,c,[.66,0,0],tint);
  }
  box(-56,-6.6,-16,19,.52,8,glass(0x48868c));
  for(const x of [-67,-45]){
    box(x,5.43,-19.4,6.8,.68,6.1,ashlar);
    for(const u of sides)for(const s of sides){
      box(x+2.3*u,-5.75,-19.4+s*2.1,.37,32.4,.37,cedar);
    }
    tileRoof(m,x,10.24,-19.4,8.4,7.8,2.57,slate,amber,false,5);
    for(let i=0;i<2;i++)lantern(m,x+2.89,9.48-i,-22.21,.43);
  }
  const bridge=(i,side,h)=>[-64+i*2,4.48+1.2*((i-4)/4)**2+h,-20.4+side*1.17];
  for(let i=0;i<8;i++){
    quad(bridge(i,-1,0),bridge(i,1,0),bridge(i+1,1,0),bridge(i+1,-1,0),cedar);
    for(const s of sides){
      strip(m,bridge(i,s,0),bridge(i+1,s,0),[0,-.28,0],fir);
      strip(m,bridge(i,s,1.1),bridge(i+1,s,1.1),[0,.09,0],amber);
      beam(bridge(i,s,0),bridge(i,s,1.25),.12,.12,fir);
    }
  }
}

function hongyadong(m){
  const {box,beam,quad,glow,glass}=m;
  const amber=glow(0xffb342),paper=glow(0xffdc8e),red=glow(0xff4921);
  // The stone bays extend below the datum to meet the slope at Binjiang
  // Road. Keep even the projecting shop skirts landward of local z = -29.
  const lower=[
    [-81,-19,19,4,false,-1],[-31,-22,20,4,false,-1],[-13,-24,13,5,true,0],
    [1,-23,13,4,true,0],[19,-24,20,4,false,0],[37,-24.8,15,5,false,1],
    [66,-22,18,3,true,-1],[85,-21,18,4,false,1]
  ];
  for(const [x,z,w,n,cross,side] of lower){
    const bays=Math.round(w/4.15),p=wall(x,z,0,-1);
    box(x,-13.24,z+7.65,w-.17,18.1,15,0x685443);
    for(let i=0;i<bays;i++){
      const u=(i+.5-bays*.5)*w/bays;
      reveal(m,p,u,-9.18,w/bays-.72,4.24,i%3?glass(0x493528):paper,cedar);
      pane(m,p,u,-9.1,.14,4.28,.16,fir);
      pane(m,p,u,-5.62,w/bays-.37,.55,.31,i%2?lacquer:0x235354);
      pane(m,p,u,-5.44,w/bays-1.06,.1,.34,amber);
      strip(m,p(u-w/bays*.49,-4.56),p(u+w/bays*.49,-4.56),[0,-.22,-2.26],fir);
      pane(m,p,u,-4.94,w/bays-.12,.18,2.26,amber);
      if(i%2===0)lantern(m,x-u,-5.23,z-1.67,.51);
    }
    shopHouse(m,x,z,-4.24,w,13.7,n,bays,cross,side);
  }
  // A tall vaulted passage between the two riverside rows, with a glazed
  // lift bank visible through and above it.
  const tunnel=wall(50.7,-22.6,0,-1);
  for(const s of sides)box(50.7+s*5.12,-8,-15.45,2.05,24,14.3,ashlar);
  const arch=(a,r,d)=>tunnel(r*cos(a),-.86+r*sin(a),d);
  for(let i=0;i<12;i++){
    const a=i*PI/12,b=a+PI/12;
    quad(arch(a,4.14,.01),arch(b,4.14,.01),arch(b,4.14,-14.3),arch(a,4.14,-14.3),clay);
    quad(arch(a,4.14,.02),arch(b,4.14,.02),tunnel(4.14*cos(b),4.03),tunnel(4.14*cos(a),4.03),ashlar);
    quad(arch(a,4.17,.08),arch(b,4.17,.08),arch(b,4.67,.08),arch(a,4.67,.08),i%2?pale:0xb4a797);
    quad(arch(a,4.1,.12),arch(b,4.1,.12),arch(b,4.2,.12),arch(a,4.2,.12),amber);
  }
  box(50.7,4.13,-15.45,12.4,.51,14.44,fir);
  box(50.7,4.46,-21.54,12.25,.28,3.25,amber);
  tileRoof(m,50.7,4.7,-15.8,14,16,2.35,clay,amber,false,10);
  hongyaGrotto(m);

  // Offset the upper streets in both plan and section. Substantial timber
  // struts carry the overhanging sections above the cliff.
  const upper=[
    [-78,-2,20,8.6,4,-1],[-33,-5,23,12.95,5,-1],[-10,-4,19,11.6,4,0],
    [12,-6,22,8.65,4,0],[34,-4,19,13.6,4,1],[71,-4,25,8.3,4,1],
    [-57,14,24,22,3,-1],[-32,13,23,27.5,5,-1],[-5,14,28,21.6,5,0],
    [24,14,25,23.7,4,1],[63,14,31,22,4,1]
  ];
  for(const [x,z,w,y,n,s] of upper){
    const d=z>10?17:13;
    box(x,(y-17.5)/2,z+d*.5+1.38,w-.63,y+17.5,d-2.64,z>10?ashlar:0x644638);
    for(const i of sides){
      const a=x+w*.409*i;
      box(a,(y-16)/2,z+.21,.62,y+16,.62,fir);
      if(z<0)beam([a,y-3.8,z+.16],[a,y-.06,z-2.05],.49,.42,cedar);
    }
    shopHouse(m,x,z,y,w,d,n,Math.round(w/5.4),x===-78||x===-10,s);
  }

  // Cangbai Road terrace, its parapet and the lantern pavilion above it.
  box(4,12.28,33.66,144,56.6,4.68,0x706559);
  box(4,40.79,33.43,145,.58,6.65,ashlar);
  box(4,41.29,30.29,145,.37,.54,amber);
  for(let i=-16;i<=16;i++){
    const x=4+i*4.32;
    pane(m,wall(x,30.29),0,41.08,.36,1.35,.01,pale);
    pane(m,wall(x,36.01),0,33.6,3.72,5.11,.04,glass(0x374349));
  }
  box(-32,49.76,20,12.6,5.61,11.7,cedar);
  box(-32,51.02,13.95,11,.51,.51,amber);
  for(const s of sides){
    for(const x of [-36,-32,-28])box(x,49.96,20+s*5.9,2.97,2.2,.21,paper);
  }
  tileRoof(m,-32,52.52,20,17,16.2,4.67,slate,amber,false,12);
  turned(m,-32,20,8,[[56.9,.71],[57.7,.63,gold],[58.22,.38,paper],[59.5,.06,gold]]);
  for(const s of sides){
    const x=-32+8.2*s;
    box(x,39.84,12.62,1.2,15.5,.79,lacquer);
    pane(m,wall(x,12.22,0,-1),0,32.52,.22,14.65,.08,red);
    for(let k=0;k<5;k++)lantern(m,x,46.21-1.37*k,11.6,.55);
  }
  const lift=wall(50.5,3,0,-1);
  box(50.5,13.8,8.2,11,56,10.4,glass(0x294759));
  box(50.5,41.7,7.92,12.7,1.55,12.3,pale);
  box(50.5,42.54,7.85,13.1,.19,12.45,amber);
  for(const u of [-5.4,-1.8,1.8,5.4]){
    box(50.5-u,16,2.87,.58,51.31,.77,ashlar);
    pane(m,lift,u,-6,.13,47,.56,amber);
  }
  for(const y of [2,12,18.6,31.2,40.6]){
    box(50.5,y,2.98,11.23,.4,1.01,iron);
    pane(m,lift,0,y+.1,11,.12,.55,paper);
  }
  // Open skywalks back to the hill, clear of the riverside carriageway.
  for(const y of [17.6,38.6]){
    box(50.5,y,13.34,31,.64,4.7,fir);
    box(50.5,y+.93,11.38,31,.16,.21,amber);
    for(let j=-7;j<=7;j++)pane(m,wall(50.5,11.36),j*2,y+.22,.13,1.04,0,cedar);
  }
}

// The road crosses above the metro truss. One plane of stays lands on
// the centre divider. The 88 + 312 + 240 + 80 m spans run south to north.
function qiansimen(m){
  const {box,quad,beam,glow,join}=m;
  const orange=0xb73b21,vermilion=glow(0xf84422),seam=glow(0xffc472);
  const porcelain=0xdad8ce,steel=0x6b747a;
  const tower=-30,half=398;
  box(0,60.94,0,24.2,1.52,2*half,orange);
  box(0,61.78,0,22.4,.21,2*half,0x44444a);
  box(0,62.27,0,1.33,.79,2*half,ashlar);
  box(0,49.1,0,16.6,1.14,2*half,iron);
  for(const s of sides){
    box(11.33*s,62.21,0,1.44,.78,2*half,pale);
    box(11.92*s,62.92,0,.18,.77,2*half,steel);
    box(10.43*s,61.94,0,.16,.095,2*half,linen);
    box(8.86*s,49.23,0,1.6,1.89,2*half,orange);
    const outside=wall(s*12.11,0,s,0);
    pane(m,outside,0,60.4,2*half,1.17,0,vermilion);
    pane(m,outside,0,62.36,2*half,.22,-.026,seam);
    pane(m,wall(s*9.68,0,s,0),0,48.35,2*half,.22,0,seam);
    for(const a of [3,4.7])box(s*a,49.81,0,.26,.32,half*2,steel);
    for(let i=0;i<40;i++){
      const z=i*19.6-387;
      quad([s*5.45,61.92,z],[s*5.62,61.92,z],[s*5.62,61.92,z+7],[s*5.45,61.92,z+7],pale);
    }
    // Warren diagonals are open at the ends buried inside the two chords.
    for(let i=0;i<72;i++){
      const z=-half+i*half/36,Z=z+half/36;
      const chord=(y,k)=>rect(s*8.89,y,k,1.13,1.88);
      const a=chord(49.38,i%2?z:Z),b=chord(60.65,i%2?Z:z);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        quad(a[j],b[j],b[k],a[k],j===(s<0?3:1)?vermilion:orange);
      }
    }
  }
  for(let i=-17;i<=17;i++){
    const z=i*22.1;
    strip(m,[-9.1,48.52,z],[9.1,48.52,z],[0,-.48,.11],steel);
    quad([-8.7,60.15,z-1],[8.7,60.15,z-1],[8.7,59.38,z+1],[-8.7,59.38,z+1],orange);
  }

  // The lens-shaped river pier flares into two curved legs. The opening
  // pinches shut above the deck and becomes the cable anchorage blade.
  function lens(x,y,z,w,d){
    return [[-.5,-.24],[-.29,-.5],[.29,-.5],[.5,-.24],[.5,.24],[.29,.5],[-.29,.5],[-.5,.24]]
      .map(([u,v])=>[x+w*u,y,z+d*v]);
  }
  skin(m,[lens(0,-6,tower,22,21),lens(0,3,tower,23,22),lens(0,31,tower,31,16),
    lens(0,36,tower,32,15)],[steel,0xb5b1ab,porcelain]);
  for(const s of sides){
    const section=(y,x,w,d)=>lens(s*x,y,tower,w,d);
    const arcs=[section(22,10.4,6.4,12.3),section(35,13.83,5.9,12),
      section(53,15.43,5.1,11.45),section(70,15.61,4.98,11),section(88,13.47,4.81,10.23),
      section(112,9.12,4.48,9.3),section(137,4.59,4.04,8.54),section(164,1.89,3.75,7.5)];
    skin(m,arcs,arcs.slice(1).map(()=>porcelain));
    for(let j=1;j<arcs.length;j++){
      const a=arcs[j-1],b=arcs[j],k=s>0?2:0;
      strip(m,a[k],b[k],[.13*s,0,-.26],glow(0xffe4b4));
    }
  }
  join(rect(0,118,tower,15.7,9.1),rect(0,137,tower,6.1,8.8),porcelain);
  join(rect(0,136,tower,6.23,8.15),rect(0,163,tower,2.44,7.31),porcelain);
  for(const s of sides){
    // Anchor block and narrow spine fill only the top of the arch.
    box(0,137,tower+s*4.55,1.24,39.2,1.18,iron);
    for(let i=0;i<9;i++){
      const a=[0,119+i*4.67,tower+s*4.94];
      const b=[0,62.42,tower+s*(71+i*(s>0?26:20.45))];
      beam(a,b,.43,.45,glow(0xea7140));
      beam(b,mix(b,a,.041),1.08,1.05,steel);
    }
  }
  box(0,163.14,tower,6.86,1.1,6.66,porcelain);
  box(0,164.26,tower,.84,1.23,.84,glow(0xff3518));

  // The southern river pier is beyond both carriageways. Neither the
  // abutment nor the pier extends into the strip below the deck at z=330.
  for(const z of [tower-240,tower+312]){
    skin(m,[lens(0,-4,z,12,10),lens(0,3,z,12,10),lens(0,38,z,10,8),
      lens(0,47.9,z,20,9)],[steel,0xc1bcb2,porcelain]);
    box(0,48.02,z,20,.76,9.26,steel);
  }
  for(const z of [tower-320,tower+400]){
    for(const s of sides)box(s*6,21.8,z,5.1,53.5,7,ashlar);
    box(0,47.4,z,21.2,2,8,porcelain);
  }
  for(const s of sides){
    const z=s*(half-6);
    box(0,22,z,23.7,53,11.92,ashlar);
    for(const a of sides)box(a*10.21,54,z,2.63,12.5,11.89,pale);
    box(0,54.31,z,18.1,11.6,2,iron);
  }
}

// Incised characters on the four long faces, drawn as centreline strokes
// on a ten-unit grid. Each pair of digits is one point, read left to right.
function inscription(m,p,glyphs,x,y,size,d,color){
  glyphs.forEach((text,i)=>{
    for(const path of text.split(' ')){
      const u=j=>x+(Number(path[j])-4.5)*size/10;
      const v=j=>y-(Number(path[j+1])+i*14)*size/10;
      for(let j=2;j<path.length;j+=2)stroke(m,p,u(j-2),v(j-2),u(j),v(j),size*.077,d,color);
    }
  });
}

function monument(m){
  const {glow,quad,glass}=m;
  const stone=0xb4aaa1,shadow=0x75675a,bronze=0x816039,light=glow(0xfff3da);
  const steps=[[-3,9.85]];
  for(let i=0;i<8;i++){
    const y=.2*(i+1),r=9.85-i*.53;
    if(i)steps.push([y-.2,r,stone]);
    steps.push([y,r,i%2?0x999491:0x8c8784]);
  }
  turned(m,0,0,16,steps);
  turned(m,0,0,8,[[1.52,4.67],[1.96,4.67,shadow],[2.24,4.11,stone],
    [2.52,3.68,pale],[6.58,3.49,stone],[6.98,3.1,pale],
    [7.1,2.61,bronze],[7.45,2.37,linen],[21.23,2.14,linen],
    [21.53,2.31,stone],[23.63,2.31,pale],[23.91,2.72,stone],
    [24.12,2.72,light],[24.31,2.5,pale],[24.64,2.33,shadow],
    [24.68,1.89,bronze],[25.98,1.89,glass(0x334449)],[26.24,2.19,pale],
    [26.45,2.23,light],[26.56,1.95,stone],[27.33,.55,linen],[27.5,.46,gold]]);
  for(let i=0;i<8;i++){
    const a=i*PI/4,nx=sin(a),nz=cos(a),corner=a+PI/8;
    const b=wall(nx*3.4,nz*3.4,nx,nz);
    const p=wall(0,0,nx,nz);
    const pillar=(h,r,w)=>rect(0,h,0,w,w).map(([u,y,d])=>
      [(r+d)*sin(corner)+u*cos(corner),y,(r+d)*cos(corner)-u*sin(corner)]);
    m.join(pillar(2.12,3.88,.69),pillar(6.94,3.4,.54),pale);
    pane(m,b,0,2.37,1.74,3.39,.03,shadow);
    pane(m,b,0,2.52,1.53,3.06,.07,i===4?ink:0x948578);
    if(i!==4)for(let j=-3;j<=3;j++)pane(m,b,j*.17,3.15,.04,2.02-.22*abs(j),.11,bronze);
    for(const s of sides){
      quad(p(s*.73,7.45,2.21),p(s*.84,7.45,2.21),p(s*.77,21.35,2.01),p(s*.659,21.35,2.01),pale);
      const u=s*.791;
      strip(m,p(u,24.59,1.84),p(u,26.1,1.84),[.11*nz,0,-.11*nx],linen);
    }
    if(i%2){
      for(const y of [8.33,11.44,14.53,17.69,20.21]){
        const d=2.22-(y-7.45)*.015;
        pane(m,p,0,y,.57,.91,d,stone);
        pane(m,p,0,y+.11,.37,.65,d+.04,glass(0x446173));
        pane(m,p,0,y+.15,.07,.61,d+.07,pale);
        pane(m,p,0,y+.39,.39,.07,d+.07,pale);
      }
      for(const k of [-1,0,1])pane(m,p,k*.35,21.88,.19,1.26-abs(k)*.26,2.15,bronze);
      continue;
    }
    const shaft=(u,y,d)=>p(u,y,2.22-(y-7.45)*.015+d);
    pane(m,shaft,0,7.71,1.22,12.93,0,0xf0e2c6);
    inscription(m,shaft,[
      '4043361809 44668999',
      '1119 11818313 1585 5365788998 1947',
      '2003 114132 131609 13434939 1545 1747 2328 51919383 716354 6556 6696 7479 5898',
      '2031 0242 222609 24444839 7054 6292 827659 647799',
      '200323 41054534 2529 1708 3748 51919555 5458699997',
      '503204 507294 3363 157566 1709 37397987 4657 7798',
      '0141 2106 1434381814 6052 4292964642 4494 727557 3898 6769'
    ],0,19.93,1.15,.046,bronze);

    const dial=(a,r,d)=>p(r*sin(a),22.64+r*cos(a),d);
    const circle=[];
    for(let j=0;j<24;j++){
      const t=tau*j/24,b=t+PI/12;
      circle.push(dial(t,.771,2.21));
      quad(dial(t,.768,2.22),dial(b,.768,2.22),dial(b,.87,2.14),dial(t,.87,2.14),bronze);
      if(j%2===0){
        const r=j%6?.613:.54;
        stroke(m,p,sin(t)*r,22.64+cos(t)*r,sin(t)*.73,22.64+cos(t)*.73,.063,2.235,ink);
      }
    }
    cap(m,circle,light);
    stroke(m,p,.13,22.57,-.42,22.84,.083,2.26,ink);
    stroke(m,p,-.07,22.57,.46,23.07,.058,2.28,ink);
  }
  turned(m,0,0,6,[[27.32,.28],[27.82,.25,gold],[29.16,.065,bronze]]);
  for(const s of sides){
    m.beam([0,28.44,0],[s*.56,28.85,s*.33],.1,.11,gold);
    m.box(s*.56,28.85,s*.33,.27,.27,.27,glow(0xfa5640));
  }
}

const silver=0xc8d3d4,alloy=0x93a5ac;
function sail(m,x,z,h,w,d,tall){
  const {glow,glass,quad}=m;
  const steel=0xbfc6c5,blue=glass(tall?0x38607a:0x42728a);
  const base=24,n=tall?5:4;
  // The straight front spandrels turn into deep vertical fins on the
  // flanks. The bowed centreline is shared by glazing and external frames.
  const levels=Array.from({length:n+1},(_,i)=>{
    const t=i/n;
    return [base+t*(h-base),z+(tall?14:8)*(1-t)**2];
  });
  const sections=levels.map(([y,v])=>rect(x,y,v,w,d));
  skin(m,sections,levels.slice(1).map(()=>blue));
  const warm=glow(0xffd699),shine=glow(0xb4dcec);
  for(const s of sides){
    for(let i=0;i<n;i++){
      const [y,v]=levels[i],[Y,V]=levels[i+1],floors=tall?15:13;
      const bow=t=>v+(V-v)*(t-y)/(Y-y);
      const front=(u,t,l=0)=>[x+s*u,t,bow(t)+s*(d*.5+l)];
      const side=(u,t,l=0)=>[x+s*(w*.5+l),t,bow(t)-s*u];
      const pitch=(Y-y)/floors;
      for(let j=0;j<floors;j++){
        const bottom=y+j*pitch;
        pane(m,front,0,bottom,w,pitch*.52,.12,j===0?alloy:steel);
        const k=(j*7+i*9+x*s)%13;
        if(abs(k)<5)pane(m,front,k*w*.067,bottom+pitch*.56,w*.17,pitch*.39,.16,j%4?warm:shine);
      }
      for(const a of sides){
        pane(m,front,a*(w/2-1.32),y,2.62,Y-y,.18,silver);
        pane(m,front,a*(w/2-.33),y,.37,Y-y,.25,shine);
      }
      const bays=tall?6:5;
      for(let j=0;j<=bays;j++){
        const u=d*(j/bays-.5);
        pane(m,side,u,y,j===0||j===bays?1.55:.89,Y-y,.16,steel);
        if(j===bays)break;
        const a=i%2?u:u+d/bays,b=i%2?u+d/bays:u;
        stroke(m,side,a,y,b,y+6,.78,.22,silver);
      }
      pane(m,side,0,y+6,d,.61,.23,silver);
      pane(m,side,0,y+.19,d,.42,.24,i%2?shine:alloy);
      if(!tall)for(let j=1;j<6;j++)pane(m,side,0,y+j*(Y-y)/6,d,.72,.1,alloy);
    }
    const p=wall(x,z+s*d/2,0,s);
    pane(m,p,0,h-5,w,5,.32,steel);
    pane(m,p,0,h-.48,w,.45,.37,shine);
    const q=wall(x+s*w/2,z,s,0);
    for(let i=-4;i<4;i++){
      const a=i/4,b=(i+1)/4;
      quad(q(a*d/2,h,.41),q(b*d/2,h,.41),q(b*d/2,h-2.05-5.2*(1-b*b),.41),
        q(a*d/2,h-2.05-5.2*(1-a*a),.41),silver);
    }
  }
  m.box(x,h+.29,z,w-3,.64,d-3,iron);
  m.box(x,h+1.29,z,w*.62,1.47,d*.55,alloy);
}

function raffles(m){
  const {box,glass,glow,quad}=m;
  const chalk=0xd8cbb9,ribbon=glow(0xffdfab),blue=glass(0x335a70);
  // Splayed mall wings follow the two banks. The split at the rear leaves
  // the access road between them open.
  function wing(x,z,w,X,Z,W,y){
    const floor=(v,inset)=>[[x-w/2+inset,v,z],[x+w/2-inset,v,z],[X+W/2-inset,v,Z],[X-W/2+inset,v,Z]];
    const tiers=[floor(-35,3),floor(4,3),floor(6,0),floor(y-2,0),floor(y,1)];
    skin(m,tiers,[ashlar,chalk,blue,chalk]);
    for(let j=0;j<4;j++){
      const [u,,v]=tiers[2][j],[a,,b]=tiers[2][(j+1)%4];
      const len=hypot(a-u,b-v);
      const p=wall((a+u)/2,(b+v)/2,(b-v)/len,(u-a)/len);
      for(const t of [6,13,y-6])pane(m,p,0,t,len,3.5,.14,chalk);
      pane(m,p,0,y-2.65,len,.46,.14,ribbon);
      for(let i=1;i<len/11;i++)pane(m,p,11*i-len/2,6,.58,y-8,.21,silver);
    }
  }
  wing(2,-134,164,4,22,302,30);
  wing(-81,21,135,-131,100,121,27);
  wing(124,20,53,170,109,69,26);
  box(-3,30.14,-108,149,1.41,41,slate);
  for(const s of sides){
    sail(m,46*s,-104,353,43,44,true);
    sail(m,37*s,-44,241,41,40,false);
    sail(m,113*s,-32,241,42,40,false);
    sail(m,152*s,43,213,39,39,false);
    // Glazed links from the two high-rise cores to the conservatory.
    box(s*43,249,-73,14.3,7.6,28,blue);
    box(s*43,245.21,-73,15,1.06,28,silver);
    box(s*43,252.9,-73,15,.77,28,ribbon);
  }
  // The Crystal is a curved, barrel-vaulted sky garden. Expose the rings
  // all the way around the cantilevers, including the underside.
  const arc=(x,r=0)=>Array.from({length:12},(_,i)=>{
    const a=i*PI/6;
    return [x,252+(13.2+r)*sin(a),-45+15*(x/124)**2+(16.2+r)*cos(a)];
  });
  const sky=glass(0x76adbe),deep=glass(0x3b697b),white=glow(0xc7edfb);
  for(let i=-15;i<15;i++){
    const x=i*10,a=arc(x),b=arc(x+10);
    for(let j=0;j<12;j++){
      const k=(j+1)%12;
      const c=j<6?(i%5===0&&j%2?white:sky):deep;
      quad(a[j],b[j],b[k],a[k],c);
    }
    const ring=arc(x,1.19);
    m.loft([a,ring],[i%3?alloy:white],false);
    for(const j of [0,6,10]){
      const u=a[j],v=b[j],offset=j===6?-.38:.38;
      strip(m,[u[0],u[1],u[2]+offset],[v[0],v[1],v[2]+offset],[0,.62,0],white);
    }
  }
  for(const s of sides){
    const rim=arc(s*150,1.22);
    m.loft([arc(s*150),rim],[silver],false);
    cap(m,arc(s*150),sky);
    for(let i=-2;i<=2;i++){
      const z=-23.05+i*5.4;
      strip(m,[s*150.18,243,z],[s*150.18,261,z],[0,0,.29],silver);
    }
  }
}

function greatHall(m){
  const {box,beam,ring,loft,glow}=m;
  const vermilion=0xb33421,roof=0x216055,light=glow(0xffcc69);
  for(const s of sides){
    box(s*56,5,1,38,27,33,0xb4593c);
    for(let i=0;i<7;i++){
      const x=s*(41+5*i);
      box(x,8,17.8,2.41,14,.7,glow(0xffb24d));
      box(x+1.84,9,18.4,.87,21,.93,vermilion);
    }
    tileRoof(m,56*s,19,1,42,38,7,roof,light,false,20);
  }
  const rows=[[-16,39],[3.7,39],[4,36],[18.4,36],[19,39],[22,32],[24,31],
    [30,31],[31,34],[34,28],[35,30],[39,28],[45,23],[49,17],[52,8],[53,2],[56,1.3],[60,.18]];
  for(let i=1;i<rows.length;i++){
    const p=rows.slice(i-1,i+1).map(([h,r])=>ring(0,h,0,r,r,48));
    loft(p,[i===3||i===7?vermilion:i>15?gold:[4,8,10].includes(i)?light:i<=2?pale:roof],false);
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32,pt=(y,r)=>[cos(a)*r,y,sin(a)*r];
    beam(pt(4,36.36),pt(18.9,36.36),1.08,1.06,vermilion);
    const q=(da,y)=>[cos(a+da)*36.32,y,sin(a+da)*36.32];
    for(let j=0;j<2;j++){
      const y=6+j*6;
      m.quad(q(.043,y),q(.15,y),q(.15,y+4),q(.043,y+4),light);
    }
    for(let j=11;j<=15;j++)beam(pt(...rows[j-1]),pt(...rows[j]),.32,.39,j%4===0?gold:jade);
  }
  for(let i=0;i<13;i++)box(0,i*.31-1,52-i*.8,31,2.32+i*.22,.9,pale);
  for(let k=-3;k<=3;k++)box(k*4.3,10.7,42,1.38,14.82,1.41,vermilion);
  tileRoof(m,0,18,39,34,16,5.64,roof,light,false,16);
}

function liziba(m){
  const {box,beam,glow,glass}=m;
  const facade=0xdeccb1,rail=0xa4b1b6;
  // Both sides of the track slot are open through the apartment block.
  box(0,-4,0,43,29,24,facade);
  box(0,39,0,43,44,24,facade);
  for(const s of sides){
    box(0,13.5,s*10.8,43,9,2.4,glass(0x677981));
    for(let j=0;j<12;j++)for(let i=0;i<10;i++){
      const x=-18.6+4.1*i,y=19+j*3.44;
      box(x,y,s*12.12,2.74,1.88,.41,(j*7+i)%5?glass(0x476179):glow(0xffcf90));
      box(x,y-1.07,12.37*s,3.48,.28,.87,pale);
    }
    for(const x of [-59,-30,31,59])box(x,-5,2*s,1.3,29,1.37,rail);
    box(0,10.51,s*2,138,1.64,1.17,rail);
  }
  for(let j=0;j<3;j++){
    const x=-27-j*14;
    box(x,13.3,2,13.81,3.7,3,pale);
    box(x,12.45,2,13.84,.71,3.07,0x389fbc);
    for(const s of sides)for(let i=0;i<6;i++)box(x-5.6+i*2.21,13.98,2+s*1.54,1.88,1.19,.11,glass(0x263947));
    for(const s of sides)box(x+s*6.93,13.74,2,.14,1.66,2.85,glass(0x273949));
  }
}
export function chongqingLandmarks(site){
  site('洪崖洞',29.565073,106.575296,91,hongyadong,.339);
  site('千廝門嘉陵江大橋',29.568615,106.574985,21,qiansimen,.375,0);
  site('解放碑',29.560101,106.573357,12,monument,.25);
  site('朝天門來福士',29.5677634,106.5834826,152,raffles,-.396);
  site('人民大禮堂',29.5643464,106.5502775,74,greatHall,-1.797);
  site('李子壩輕軌穿樓',29.555673,106.5339364,39,liziba,.874);
}
