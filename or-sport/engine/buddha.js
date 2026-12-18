// Original seated figure at Ngong Ping, in local metres, facing -Z.
// The lofts, carved folds and palms share one indexed mesh for display and play.
const {PI,cos,sin,min,max,exp,hypot,abs,pow}=Math,TAU=2*PI;
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=v=>{const d=hypot(...v)||1;return v.map(x=>x/d)};
const sq=x=>x*x;
const bell=x=>exp(-x*x);
const sat=x=>max(0,min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;
function sample(rows,t){
  const i=min(rows.length-2,Math.floor(t)),u=t-i;
  const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)];
  return b.map((v,j)=>{
    const s=(c[j]-a[j])*.5,e=(d[j]-v)*.5;
    return v+u*(s+u*((3-2*u)*(c[j]-v)+(u-2)*s+(u-1)*e));
  });
}
export function makeBuddha(){
  const position=[],index=[],color=[];
  const stone=0xdbd6c3,pearl=0xe8e4d4,shade=0xb9af99,lip=0xb8967a;
  const robe=0x71948a,ridge=0x91aea0,edge=0xbacaba,jade=0x436962;
  const gold=0xd6b26a,dark=0x4d4b45,hair=0x4d615d,base=0x244e49;
  const palette=new Map();
  function ringMesh(n,count,tint,vertex){
    const start=position.length/3;
    for(let j=0;j<=count;j++){
      for(let k=0;k<n;k++){
        const a=TAU*k/n,t=j/count,[x,y,z,light=1,c=tint]=vertex(t,a);
        if(!palette.has(c))palette.set(c,[16,8,0].map(d=>pow(((c>>d)&255)/255,2.2)));
        const [r,g,b]=palette.get(c);
        position.push(x,y,z);
        color.push(r*light,g*light,b*light);
        if(j<count){
          const p=start+j*n+k,q=start+j*n+(k+1)%n;
          index.push(p,p+n,q,q,p+n,q+n);
        }
      }
    }
  }
  function loft(rows,tint,n=48,m=4,detail){
    ringMesh(n,(rows.length-1)*m,tint,(t,a)=>{
      const [y,w,d,z=0,x=0]=sample(rows,(rows.length-1)*t);
      const px=x+max(.002,w)*sin(a),pz=z-max(.002,d)*cos(a);
      return detail?detail(px,y,pz,a,t):[px,y,pz];
    });
  }
  function ell(x,y,z,w,h,d,c,n=14,m=9,roll=0){
    ringMesh(n,m,c,(t,a)=>{
      const b=PI*(t-.5),u=w*cos(b)*sin(a),v=h*sin(b);
      return [x+cos(roll)*u-sin(roll)*v,y+cos(roll)*v+sin(roll)*u,z-d*cos(b)*cos(a),.89+.11*sin(b)];
    });
  }
  // Parallel transport keeps ridges continuous as a sleeve bends around an elbow.
  function cord(rows,tint,n=9,m=3,axis=[0,0,1]){
    const count=(rows.length-1)*m;
    let up=axis,side,o;
    ringMesh(n,count,tint,(t,a)=>{
      if(a===0){
        const u=t*(rows.length-1);
        o=sample(rows,u);
        const tangent=unit(sub(sample(rows,min(rows.length-1,u+.004)),sample(rows,max(0,u-.004))).slice(0,3));
        side=unit(cross(up,tangent));up=cross(tangent,side);
      }
      const w=max(.001,o[3])*cos(a),h=max(.001,o[4]??o[3])*sin(a);
      return [o[0]+w*side[0]+h*up[0],o[1]+w*side[1]+h*up[1],o[2]+w*side[2]+h*up[2]];
    });
  }
  function band(y,xr,zr,r,tint,z=0){
    ringMesh(64,8,tint,(t,a)=>{
      const b=TAU*(t-.5);
      return [(xr+r*cos(b))*sin(a),y+r*sin(b),z-(zr+r*cos(b))*cos(a)];
    });
  }

  // Three tiers of pointed, cupped lotus petals with a fluted central vein.
  for(const [row,num,y,rad,h,c] of [[0,32,7.05,10.1,1.5,jade],[1,28,7.36,9.7,2.31,robe],[2,25,8.1,9.1,2.05,ridge]]){
    for(let k=0;k<num;k++){
      const angle=TAU*(k+row*.5)/num;
      ringMesh(10,8,c,(t,a)=>{
        const f=.005+pow(max(0,sin(PI*pow(t,.88))),.76);
        const u=sin(a)*f*rad*PI*1.26/num;
        const r=rad+1.52*t+(.27+.25*f)*f*cos(a)+.11*f*bell(sin(a)*3.5);
        return [r*sin(angle)+u*cos(angle),y+h*t,r*cos(angle)-u*sin(angle),.52+.56*t];
      });
    }
  }
  band(7.18,11.05,11.05,.13,gold);
  loft([[7.03,10.5,10.5],[8.49,10.42,10.42],[9.54,10.03,10.03],[9.93,9.5,9.5],[10.09,.01,.01]],jade,68,3);
  band(9.48,9.99,9.99,.16,gold);
  band(9.78,9.77,9.77,.18,edge);
  // Crossed legs and a gathered hem. Match each fold to the curved lap.
  loft([[8.82,5,4],[9.34,9.43,7.25],[10.19,10.02,7.87],[11.1,9.68,7.44],[12.6,8.02,6.79],[13.3,4,4]],jade,64,5,
    (x,y,z,a)=>[x,y+.14*sin(11*a),z+.21*(cos(16*a)+sin(7*a))]);
  for(const s of [-1,1]){
    const rows=[[9.73,1.1,1.4,-1.5,s*4.2],[10.08,4.8,4.4,-1.67,s*4.6],
      [11.06,5.8,5.56,-1.78,s*4.24],[12.35,5.93,5.42,-1.7,s*4.12],
      [13.4,5.22,4.71,-1.51,s*4.13],[14.04,3.6,3.6,-1.4,s*3.77],[14.35,.01,.01,-1.5,s*3.92]];
    loft(rows,robe,64,9,(x,y,z,a)=>{
      const u=(y-10.3)*5.96-sin(a)*3*s+.58*cos(a*3);
      const r=(.124*sin(u)-.044*sin(u*2))*sat(14.3-y);
      return [x+r*sin(a),y+.2*s*sin(a),z-r*cos(a),.9+.16*sin(u)];
    });
    // Upturned feet, heels and graduated toes nestled into the opposite thigh.
    const dy=s*.31;
    cord([[-s*4.4,12.51+dy,-3.9,.22],[-s*3.2,12.6+dy,-5.08,.94],[-s*.64,12.95+dy,-5.82,.94],
      [s*1.22,13.33+dy,-5.72,.73],[s*2.85,13.62+dy,-5.56,.36]],ridge,18);
    cord([[s*1.2,13.32+dy,-5.68,.67,.72],[s*2.3,13.6+dy,-5.59,.55,.88],
      [s*3.12,13.95+dy,-5.18,.47,.93],[s*3.66,14.02+dy,-4.94,.16,.57]],stone,18,4);
    for(let i=0;i<5;i++)ell(s*(3.84-i*.116),14.04+dy-i*.074,-5.86+i*.347,.44-i*.041,.23-i*.019,.23-i*.018,pearl,10,6,s*.35);
  }
  const trunk=[[11.7,3.74,2.16,.52],[13,5.28,3.82,.61],[15.7,5.01,3.99,.33],
    [17.8,5.31,4.03,.24],[20.21,5.68,3.68,.32],[21.59,5.94,3.39,.36],
    [22.58,5.18,2.7,.4],[23.28,3.2,2.45,.33],[23.82,1.4,1.3,.27]];
  const line=x=>18.18+.26*x+.101*x*x;
  const fold=(x,y)=>{
    const u=(y-line(x))*(6.35+.22*x);
    const wave=.14*sin(u+.4)-.051*sin(2*u+.3)+.047*sin(.5*u);
    return wave*sat((y-12.3)/1.6)*sat((line(x)-y)*3);
  };
  // Sample horizontal rings following the diagonal neckline. The folding
  // is part of the robe surface, so the folds stay attached at every angle.
  ringMesh(128,108,robe,(t,a)=>{
    const x0=5.35*sin(a),f=sat(cos(a)*3);
    const neckline=lerp(21.94,min(22.9,line(x0)),f),d=t*108-72;
    const y=d<=0?lerp(11.7,neckline,t*1.5):lerp(neckline,23.82,d/36);
    let lo=0,hi=trunk.length-1;
    for(let j=0;j<9;j++){
      const m=(lo+hi)/2;
      if(sample(trunk,m)[0]<y)lo=m;else hi=m;
    }
    const [,w,depth,center]=sample(trunk,(lo+hi)/2);
    const bare=d>0&&f>0;
    const r=bare?-.04+.046*bell((y-21.38)/.91):.04+fold(x0,y)+.14*bell((y-neckline)/.18);
    return [(w+r)*sin(a),y,center-(depth+r)*cos(a),bare?.99:.87+r*.86,bare?stone:d===0?gold:d>=-3?edge:robe];
  });
  // Prayer beads follow the drape from the outside of the right shoulder.
  const beads=[[3.04,22.98,-1.87],[2.51,21.71,-2.86],[2.01,20.34,-3.12],[1.76,19.06,-3.57],
    [2.29,18.16,-3.76],[3.29,18.55,-3.32],[4.03,19.74,-2.83],[4.53,21.44,-2.31],[4.65,22.25,-1.49]];
  cord(beads.map(p=>[...p,.046]),gold,7,4);
  for(let i=0;i<47;i++){
    const [x,y,z]=sample(beads,8*i/46);
    const r=i%8===0?.175:.121;
    ell(x,y,z,r,r,r,i%8===0?gold:0x805d41,8,5);
  }
  ell(2.31,17.75,-3.67,.19,.27,.132,gold);
  // Wide sleeves hang from the shoulders and gather in deep vertical pleats.
  for(const s of [-1,1]){
    const arm=[[12.6,.1,.1,.4,6.1],[13.5,1.8,2.59,.41,6.14],[14.81,2.32,3.23,.09,6.31],
      [16.61,2.16,3.04,.07,6.41],[19.32,2.02,2.61,.05,6.01],
      [21.46,1.94,2.15,.26,5.4],[22.45,1.73,1.54,.39,4.57],[22.99,.05,.05,.36,3.76]];
    loft(arm.map(([a,b,c,d,x])=>[a,b,c,d,x*s]),ridge,64,5,(x,y,z,a)=>{
      const u=a*11+.6*(y-16)*s+sin(y*.93),r=(.14*sin(u)+.056*cos(2*u))*sat(23-y);
      return [x+r*sin(a),y+.09*sin(u),z-r*cos(a),.86+.13*sin(u)];
    });
    for(let j=0;j<4;j++){
      const d=j*.46;
      cord([[s*(2.15+d),23.31-d*.25,.25,.04],[s*(2.77+d),23.14-d*.38,-1.48,.21],
        [s*(3.22+d),22.4-d*.6,-2.02,.16],[s*(3.91+d),20.61-d*.44,-2.64,.18],
        [s*(4.57+d),18.33-d*.85,-2.75,.2],[s*(5.49+d),15.97,-2.83,.07]],j?ridge:edge,10,4);
    }
  }
  // Stacked neck creases merge with the jaw and clavicle.
  loft([[21.79,2.85,2.28,.02],[22.82,2.55,2.12,-.14],[23.43,2.03,1.97,-.16],
    [24.48,1.88,1.91,-.12],[25.68,2.02,1.91,-.03]],stone);
  for(let i=0;i<3;i++)band(23.35+i*.44,2.1-i*.083,1.99-i*.034,.105,stone,-.17);
  // A continuous facial surface, displaced for cheeks, lids, lips, chin and nose.
  const jaw=[[24.33,.03,.03,-1.69],[24.5,1.05,1.47,-.94],[24.86,1.82,2.1,-.53],
    [25.44,2.31,2.53,-.26],[26.46,2.82,2.86,-.09],[27.66,2.97,2.96,-.04],
    [28.71,2.97,2.97,.04],[29.9,2.77,2.7,.18],[30.95,2.16,1.98,.29],[31.8,.04,.04,.24]];
  function relief(x,y){
    const a=abs(x),upper=y-28.55-.23*sin((a-.36)*1.77);
    return .19*bell((a-1.58)/.84)*bell((y-26.8)/.76) // cheeks
      +.21*bell((y-25.56)/.59)*bell(x/1.26)+.21*bell((y-24.86)/.42)*bell(x/1.1)
      +.19*bell(upper/.36)*bell((a-1.13)/1.14)
      -.19*bell((y-27.87)/.41)*bell((a-1.09)/.81)
      +.12*bell((y-27.66)/.207)*bell((a-1.2)/.73)
      +.51*bell(x/.323)*bell((y-27.48)/1.17)
      +.54*bell(x/.405)*bell((y-26.76)/.36)
      +.36*bell((a-.414)/.258)*bell((y-26.57)/.263)
      +.072*bell((a-.145)/.069)*bell((y-26.19)/.27);
  }
  function face(x,y){
    let n=0;while(n<jaw.length-2&&jaw[n+1][0]<y)n++;
    let a=n,b=n+1;
    for(let k=0;k<9;k++){const u=(a+b)/2;if(sample(jaw,u)[0]<y)a=u;else b=u}
    const [,w,d,z]=sample(jaw,(a+b)/2);
    return z-d*Math.sqrt(max(0,1-sq(x/w)))-relief(x,y);
  }
  loft(jaw,stone,112,9,(x,y,z,a)=>{
    const f=sat(cos(a)*3);
    const ao=bell((y-27.89)/.37)*bell((abs(x)-1.22)/.92)+.8*bell((y-26.43)/.145)*bell(x/.66);
    return [x,y,z-relief(x,y)*f,.98-f*.32*ao-.18*sat(25.15-y)];
  });
  function carved(n,profile,c,offset=0){
    const rows=[];
    for(let i=0;i<=n;i++){
      const [x,y,r]=profile(i/n);
      rows.push([x,y,face(x,y)-offset,r]);
    }
    cord(rows,c,8,1);
  }
  for(const s of [-1,1]){
    // Soft almond lids, swept brows and the corners of a restrained smile.
    carved(18,t=>[s*(.395+1.61*t),27.66-.128*sin(PI*t)+.127*t,.012+.118*sin(PI*t)],stone);
    carved(18,t=>[s*(.4+1.62*t),27.615-.191*sin(PI*t)+.128*t,.009+.04*sin(PI*t)],dark,.068);
    carved(18,t=>[s*(.44+1.51*t),27.55-.195*sin(PI*t)+.11*t,.004+.035*sin(PI*t)],stone,.006);
    carved(20,t=>[s*(.245+2.03*t),28.44+.41*sin(PI*t)+.035*t,.005+.091*pow(sin(PI*t),.66)*(1.32-.65*t)],hair,.026);
    carved(10,t=>[s*(.2+.33*t),26.52+.055*sin(PI*t),.006+.041*sin(PI*t)],dark,.02);
    ell(s*2.88,26.86,.04,.44,1.89,.62,stone,20,15,-s*.14);
    ell(s*3.12,27.51,-.25,.46,1.06,.34,shade,20,12,-s*.14);
    cord([[s*2.76,28.13,-.54,.1],[s*3.11,28.46,-.48,.16],[s*3.48,28.22,-.4,.18],
      [s*3.52,27.31,-.37,.162],[s*3.2,26.16,-.43,.174],[s*3.19,25.08,-.44,.14],
      [s*2.92,24.9,-.42,.15],[s*2.73,25.52,-.54,.12],[s*2.79,26.66,-.63,.04]],pearl,10,4);
    cord([[s*2.92,26.28,-.59,.025],[s*3.16,27.21,-.61,.11],[s*3.29,27.63,-.58,.08],[s*3.09,27.99,-.57,.02]],stone);
  }
  carved(24,t=>{const x=1.83*(t-.5);return [x,25.91+.051*bell((abs(x)-.246)/.218)+.114*x*x,.005+.113*sin(PI*t)]},lip,.058);
  carved(24,t=>[1.74*(t-.5),25.723+.23*sq(2*t-1),.006+.15*sin(PI*t)],0xc9a78a,.032);
  carved(24,t=>[1.86*(t-.5),25.817+.159*sq(2*t-1)-.018*cos(4*PI*t),.006+.024*sin(PI*t)],0x765a48,.128);
  ell(0,28.91,face(0,28.91)-.06,.139,.139,.1,gold);
  ell(0,28.92,face(0,28.91)-.138,.082,.082,.049,pearl);
  // Coils are small fluted shells arranged in staggered rings, from the
  // low temple hairline up to the ushnisha, with the ridges turning inward.
  ell(0,29.74,.26,3.08,2.86,3.05,hair,48,20);
  ell(0,32.23,.3,1.57,1.61,1.55,hair,36,16);
  for(const [count,rad,y,r,slant] of [[29,2.99,29.32,.372,.87],[28,2.96,29.96,.38,.69],
    [27,2.87,30.6,.37,.54],[25,2.61,31.15,.361,.37],[22,2.23,31.71,.352,.19],
    [18,1.75,32.14,.34,.11],[17,1.4,32.61,.31,.04],[14,1.16,33.08,.3,0],
    [10,.77,33.49,.273,0],[5,.36,33.78,.266,0],[1,0,33.9,.194,0]]){
    for(let i=0;i<count;i++){
      const a=TAU*(i+(y*1.9)%1)/count,u=sin(a),v=-cos(a);
      const h=y-slant*v-.29*cos(4*a)*slant-.13;
      ringMesh(11,7,hair,(t,b)=>{
        const d=r*(.02+sin(t*PI))*(.91+.08*cos(4*b-t*7)),tilt=sat((y-30)/4);
        const length=r*(t*1.83-.73);
        const out=rad+length*(1-.77*tilt)-d*sin(b)*tilt;
        return [u*out+v*d*cos(b),h+length*tilt+d*sin(b)*(1-.77*tilt),.26+v*out-u*d*cos(b),.62+.66*t+.12*cos(4*b-t*7)];
      });
    }
  }

  // Raised right hand. Fingers narrow across the knuckles, with separate
  // distal pads, nail beds, a low thumb and incised flexion creases.
  cord([[6.43,14,-.62,.91],[6.72,14.9,-1.8,1.51],[6.29,16.21,-3.06,1.34],
    [5.92,18.34,-3.74,1.04],[5.91,19.88,-4.16,.84]],stone,24,5);
  for(let i=0;i<3;i++){
    cord([[7.88,14.23+i*.52,-1.77,.032],[7.34,13.74+i*.52,-2.74,.19],[6.16,13.74+i*.52,-3.2,.2],
      [5.16,14.05+i*.53,-3.06,.17],[4.67,15.23+i*.52,-2.67,.035]],i===1?edge:robe);
  }
  loft([[18.82,.71,.71,-3.97,5.92],[19.56,.96,.61,-4.18,5.89],
    [20.26,1.24,.48,-4.29,5.99],[21.36,1.39,.42,-4.25,6.15],
    [21.94,1.27,.29,-4.24,6.16],[22.11,.98,.17,-4.16,6.09]],stone,40,5,
    (x,y,z,a)=>[x,y,z+sat(cos(a))*(.08*bell((x-6.21)/.6)-.18*bell((x-5.49)/.44)*bell((y-20.19)/.81))]);
  function digit(rows,w,orientation){
    const [a,b,c,d]=rows;
    const tip=d.map((v,i)=>v+(v-c[i])*.14);
    const at=(o,p,t,r)=>[...o.map((v,i)=>lerp(v,p[i],t)),w*r];
    cord([[...a,w*1.13],at(a,b,.68,.94),[...b,w],at(b,c,.68,.887),[...c,w*.934],
      at(c,d,.73,.79),[...d,w*.66],[...tip,.005]],stone,14,3,orientation);
  }
  for(let i=0;i<4;i++){
    const x=5.21+i*.638,d=[.09,.18,.245,.34][i],h=[2.22,2.62,2.34,1.83][i];
    digit([[x,21.61,-4.22],[x+d*.33,21.8+h*.44,-4.23],[x+d*.61,21.76+h*.76,-4.35],[x+d,21.72+h,-4.56]],
      [.335,.337,.31,.275][i],[0,0,1]);
  }
  digit([[5.34,19.96,-4.41],[4.91,20.78,-4.8],[4.58,21.4,-5.07],[4.54,22.04,-5.12]],.39,[0,0,1]);
  cord([[5.23,21.59,-4.56,.006],[5.89,21.17,-4.61,.027],[6.81,21.1,-4.6,.022],[7.31,21.24,-4.42,.003]],shade);
  cord([[5.35,21.15,-4.66,.004],[5.97,20.52,-4.72,.018],[6.22,19.68,-4.78,.003]],shade);

  // Resting left hand. The bowl at x=-5.15,z=-4.65 is the elevated tee.
  // Loft across the wrist and the full width of the metacarpals before
  // separating the fingers. The palm faces the sky, thumb on the outside.
  cord([[-6.59,14.21,-.65,.38],[-6.88,14.88,-1.68,1.27],[-6.57,15.38,-2.42,1.19],
    [-5.9,15.63,-3.45,.89],[-5.32,15.65,-4.26,.73]],stone,24,5);
  for(let i=0;i<3;i++){
    const v=.22*i;
    cord([[-7.53-v,16.41-v,-1.51,.05],[-7.59+v,15.91+v,-2.6-v,.145],[-7.19+v,14.89,-3.21-v,.15],
      [-6.51+v,14.60,-3.15-v,.16],[-5.41+v,14.96,-3.1-v,.145],[-4.84,15.16,-2.78,.03]],i===2?edge:robe);
  }
  const palm=[[-3.24,-6.02,15.61,.78,.81],[-3.72,-5.56,15.68,1.07,.77],[-4.28,-5.29,15.76,1.39,.67],
    [-4.79,-5.08,15.78,1.55,.6],[-5.43,-4.94,15.85,1.56,.5],[-5.94,-4.73,15.83,1.53,.446],
    [-6.22,-4.63,15.82,1.35,.321],[-6.33,-4.61,15.84,.64,.22]];
  function palmPoint(t,a){
    const [z,o,mid,w,h]=sample(palm,t*(palm.length-1));
    const x=o+w*sin(a),u=cos(a);
    const bowl=-.096*bell((x+5.13)/.74)*bell((z+4.67)/.72)
      +.139*bell((x+5.92)/.48)*bell((z+4.34)/.68)
      +.068*bell((x+4.2)/.38)*bell((z+5.14)/1.1);
    const lifeline=x+5.31+.39*(z+4.8)**2;
    const crease=.02*bell((z+5.41-.18*(x+5)+.11*sq(x+5))/.043)+.016*bell(lifeline/.035)*bell((z+4.33)/.84);
    return [x,mid+h*u+(bowl-crease)*sat(u*2),z,.94+.06*u-3.5*crease];
  }
  ringMesh(88,76,stone,palmPoint);
  for(let i=0;i<4;i++){
    const x=-5.91+i*.741,d=[.32,.73,1.01,1.22][i],h=[2.31,2.53,2.16,1.47][i];
    const y=[15.89,15.8,15.75,15.72][i];
    digit([[x,15.79,-5.77],[x+d*.41,y,-6.06-h*.36],[x+d*.78,y+.13,-6.08-h*.76],
      [x+d,y+.34,-6.08-h]],[.382,.375,.337,.297][i],[0,1,0]);
  }
  digit([[-6.14,15.69,-4.2],[-6.71,15.67,-4.93],[-7.39,15.86,-5.53],[-7.53,16.22,-6.18]],.431,[0,1,0]);
  return {position:new Float32Array(position),index:new Uint32Array(index),color:new Float32Array(color)};
}
