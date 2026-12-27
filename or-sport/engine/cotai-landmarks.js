// WGS84 centres from the Macau extract. Metre plans use +Z for the main
// facade, including the east-facing concave elevation on the Cotai Strip.
const {PI,cos,sin,abs,max,min,hypot}=Math;
const tau=2*PI,steel=0xd2d9dd,pearl=0xf4f1e8,bronze=0x815331,gold=0xdeb367;
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=t=>min(1,max(0,t));
const rect=(x,y,z,w,d)=>[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];

// Two facets meeting along a raised ridge. Ends terminate inside frame
// junctions. The ridge catches light even on a very oblique approach.
function rib(quad,a,b,w,depth,normal,color){
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,t]=normal;
  const cross=[y*t-z*v,z*u-x*t,x*v-y*u],k=w/(2*hypot(...cross));
  const edge=(p,s)=>p.map((c,i)=>c+(s?s*k*cross[i]:normal[i]*depth));
  for(const s of [-1,1])quad(edge(a,s),edge(b,s),edge(b,0),edge(a,0),color);
}

function lotus({quad,loft,ring,beam,box,glass,glow}){
  const champagne=glow(0xffbe58),amber=glow(0xff8b29),brass=0xf4cd7c;
  // Faceted lantern. Alternating half-bay offsets create the triangular
  // mirror tessellation and the two interwoven families of diagonal bands.
  const n=72,lantern=[
    [8,40,38],[12,44,41],[16,47,43],[20,50,45],[24,52,46.5],
    [28,54,47],[32,55.7,47],[36,56,46.6],[40,55,45],[44,52,42],
    [47,48,39],[50,42,33],[52,36,27],[54,29,19]
  ];
  const mirrors=[0x947147,0xc3a15e,0xdab975,0x87684f,0xe1c489,0xb58c53].map(c=>glass(c));
  const blue=glass(0x45809a),dark=glass(0x3c353e);
  function jewel(i,j){
    const d=(2*i+j+144)%18,e=(2*i-j+144)%18;
    if(d===0||e===1)return j<3?bronze:glass(0x716584);
    if(d===1||e===2)return blue;
    const k=(i*17+j*31+i*j*7)%61;
    if(k===4)return amber;
    if(k===26)return glass(0x993837);
    return mirrors[k%6];
  }
  function facet(i,j){
    const [y,w,d]=lantern[j],a=tau*(i+.5*j)/n;
    return [w*cos(a),y,7+d*sin(a)];
  }
  for(let j=0;j<lantern.length-1;j++)for(let i=0;i<n;i++){
    const a=facet(i,j),b=facet(i+1,j),c=facet(i,j+1),d=facet(i-1,j+1);
    quad(a,b,c,c,jewel(i,j));
    quad(a,c,d,d,jewel(i+n-1,j+1));
  }
  loft([ring(0,52.4,6,33,24,32),ring(0,54.1,5,30,22,32)],[0x946e47]);
  loft([ring(0,-4,7,43,40,48),ring(0,8,7,40,38,48)],[dark]);
  // Pointed arches under the bowl, drawn on radial planes.
  for(let i=0;i<20;i++){
    const a=tau*i/20;
    const at=(x,y,r)=>[r*sin(a)+x*cos(a),y,7+(r-3)*cos(a)-x*sin(a)];
    for(const s of [-1,1]){
      const foot=at(s*6.69,-.6,44.4),peak=at(0,18.8,50.4);
      beam(foot,peak,1.31,1.05,bronze);
      beam(at(s*5.46,0,44.8),at(0,15.45,49.82),.49,.51,champagne);
    }
  }
  loft([rect(0,-1,53,8,5),rect(0,5,53,11,6),rect(0,14,52,24,9)],[0xd5a453]);
  box(0,14.46,52,24.84,1,10,bronze);
  box(0,14.52,57.12,23.78,.43,.35,champagne);
  for(let j=-3;j<=3;j++)beam([.87*j,0,55.6],[3.27*j,13.9,56.62],.29,.3,brass);

  // The stalk is offset north from the podium. Each of the four pairs
  // of wings has a separate flaring edge, folded return and upswept tip.
  const panes=[0x957345,0xbaa36d,0xd2b778,0x9e895f,0x836947].map(c=>glass(c));
  const tips=[243,220,196,172],widths=[36.5,43,47.4,49];
  function edge(j,y){
    if(j<0)return 0;
    const waist=1-clamp((y-48)/54);
    const stem=[6.6,13.1,20.4,27.9][j]*(1+.125*waist*waist);
    const t=clamp((y-103)/(tips[j]-103));
    return stem+(widths[j]-stem)*t*t*(1.73-.73*t);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    for(let j=0;j<4;j++){
      const tip=tips[j],front=17.6-j*1.42;
      function at(y,t,offset=0){
        const raised=clamp((y-tip+15)/15);
        const u=raised+(1-raised)*t;
        const x=edge(j-1,y)*(1-u)+edge(j,y)*u;
        return [-.7+sx*x,y,-5.72+sz*(front-1.11*u-2.4*(x/49)**2+offset)];
      }
      const back=y=>[-.7+sx*edge(j,y),y,-5.72];
      // Windows share their edges with the gold spandrels, including at
      // the slanted ends. Two strips of light mark the mechanical floors.
      for(let y=45;y<tip;y+=4.5){
        const end=min(y+4.5,tip),sill=min(y+1.81,end);
        const mechanical=(y>=99&&y<108)||(y>=189&&y<194);
        const k=Math.round((y-45)/4.5);
        quad(at(y,0),at(y,1),at(sill,1),at(sill,0),mechanical?bronze:k%3?gold:brass);
        if(end>sill)quad(at(sill,0),at(sill,1),at(end,1),at(end,0),mechanical?dark:panes[(k+j*2)%5]);
        const next=t=>at(end,t,.13),start=t=>at(y,t,.13);
        quad(start(.95),start(1),next(1),next(.95),bronze);
        quad(at(y,1),back(y),back(end),at(end,1),k%3?0xb4874d:0x876139);
        if(y>tip-20){
          const inner=h=>blend(at(h,0),[-.7+sx*atWidth(h),h,-5.72],1);
          function atWidth(h){return abs(at(h,0)[0]+.7);}
          quad(at(y,0),at(end,0),inner(end),inner(y),brass);
        }
      }
      for(let y=46;y<tip;y+=11){
        const end=min(y+11,tip);
        rib(quad,at(y,1,.16),at(end,1,.16),.74,.38,[0,0,sz],champagne);
        if(y>tip-26)rib(quad,at(y,0,.15),at(end,0,.15),.68,.36,[0,0,sz],brass);
        for(const f of [.25,.5,.75]){
          const a=at(y,f,.16),b=at(end,f,.16);
          quad(a,b,[b[0]+.14,b[1],b[2]],[a[0]+.14,a[1],a[2]],0x6d5030);
        }
      }
    }
  }
  const crown=(rows,col)=>loft(rows.map(([y,r])=>ring(-.7,y,-5.72,r,r,16)),[col]);
  crown([[222,13.6],[230,12.3],[237,9.2],[241.8,4.6],[244,2.3]],bronze);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    beam([-.7+12*cos(a),230,-5.72+12*sin(a)],[-.7,245,-5.72],.45,.49,brass);
  }
  crown([[243,2.67],[246,2.67],[248,1.09],[259,.51],[261,.17]],champagne);
  for(let i=0;i<5;i++){
    const r=3.19-.41*i;
    crown([[247+i*2.23,r],[247.49+i*2.23,r]],gold);
  }
}

function tower({loft,ring,beam,glow,glass}){
  const copper=glow(0xff8d52),blue=glow(0x64ceff);
  const turn=(profile,colors,n=32)=>loft(profile.map(([y,r])=>ring(0,y,0,r,r,n)),colors);
  turn([[-6,32],[2,32],[4,25],[6,23]],[0xb7b3ac]);
  turn([[4,16],[17,10.2],[93,8.24],[177,7.02],[219,6.81],[253,5.6]],[steel,0xd2d6d8,0xb6c3ca]);
  turn([[174,7.26],[185,12.86],[191,17.6],[194,18.68]],[steel,pearl]);
  turn([[194,18.73],[197,19.06],[201,19.02],[212.9,16.75],[216,15.3]],[glass(0x336077),glass(0x518097)]);
  turn([[216,15.69],[219.25,14.5],[221,8.1],[227,6.45]],[steel]);
  for(const y of [187,192,194,198,203,207.5,213,216,219,223]){
    const r=y<192?14.94:y<198?19.23:y>219?7.7:y>216?15:19.45-(y-198)*.173;
    turn([[y-.27,r],[y+.29,r]],[y%2?blue:pearl]);
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32,u=sin(a),v=cos(a);
    beam([19.18*u,198,19.18*v],[16*u,216,16*v],.29,.32,i%4?steel:blue);
    if(i%4===0)beam([9.2*u,66,9.2*v],[7.22*u,178,7.22*v],.22,.31,pearl);
  }
  turn([[228,5.74],[241,4.19],[258,3.86],[267,2.89],[300,1.65],[334,.57],[338,.23]],[pearl,steel],16);
  for(let i=0;i<11;i++){
    const y=235+i*8.99,r=5.49-i*.44;
    turn([[y,r],[y+(i<4?2.17:3.88),r]],[i%2?0xc04124:copper],12);
  }
  turn([[336,.74],[338,.33]],[glow(0xff3b30)],10);
}

function morpheus({box,quad,glow,glass}){
  const skin=glass(0x53708a),facet=glass(0x35475e);
  const ribs=0xd5c9bc,light=glow(0xffcc98);
  // The paired wings curl around three voids. Each triangular lattice panel
  // has a raised central ridge and a glazed lining inside the cut-out.
  const sections=[
    [-4,0,0],[22,0,0],[33,-7,1],[44,-12,12],[56,-11,15],[65,-6,9],
    [71,1,0],[78,8,0],[86,13,10],[94,11,12],[102,6,6],[108,1,0],
    [112,-5,0],[119,-9,9],[129,-12,11],[139,-9,7],[145,-6,0],[158,0,0],[160,0,0]
  ];
  for(const side of [-1,1]){
    for(let i=1;i<sections.length;i++){
      const point=(k,j,front)=>{
        const [y,x,r]=sections[k],f=j/5;
        return [(x+r*side)*(1-f)+side*51.2*f,y,front*(23.4-r*.39*(1-f)**2)];
      };
      for(const front of [-1,1]){
        for(let j=0;j<5;j++){
          const a=point(i-1,j,front),b=point(i-1,j+1,front),c=point(i,j+1,front),d=point(i,j,front);
          quad(a,b,c,d,(j+i)%4?skin:facet);
          const norm=[0,0,front];
          const raise=v=>[v[0],v[1],v[2]+front*.11];
          const beam=(p,q,w=1.13,col=ribs)=>rib(quad,raise(p),raise(q),w,.41,norm,col);
          beam(a,b);beam(a,d);
          if(j===4)beam(b,c);
          if((i+j)%2)beam(a,c,.94,i%6===0?light:ribs);
          else beam(d,b,.94,i%5===0?light:ribs);
          for(let l=1;l<=2;l++){
            const p=blend(a,d,l/3),q=blend(b,c,l/3);
            beam(p,q,.18,((i*7+j*11+l)%17===3)?light:0x263442);
          }
        }
      }
      for(const j of [0,5]){
        if(!j&&sections[i-1][2]===0&&sections[i][2]===0)continue;
        const a=point(i-1,j,-1),b=point(i-1,j,1),c=point(i,j,1),d=point(i,j,-1);
        quad(a,b,c,d,j?skin:facet);
        for(let k=0;k<5;k++){
          const p=k/5,q=(k+1)/5;
          const n=[j?side:-side,0,0];
          rib(quad,blend(a,b,p),blend(d,c,q),1.12,.4,n,ribs);
          rib(quad,blend(a,b,q),blend(d,c,p),1.12,.4,n,ribs);
        }
      }
    }
  }
  box(0,159.75,0,102.6,.68,47.7,steel);
  for(const s of [-1,1])box(s*29,161,1,23,2.5,14,0x808890);
}

function reel({box,beam,quad,loft,ring,glass,glow}){
  const amber=glow(0xffb436),lit=glow(0xffdb87),dark=0x514544;
  box(0,8,0,198,26,58,0xc4a077);
  for(const s of [-1,1]){
    box(58*s,76,-6,48,144,36,glass(0x495867));
    box(89*s,62,-7,19,119,33,glass(0x334751));
    for(let j=0;j<32;j++){
      const y=22.3+j*3.87;
      box(58*s,y,12.47,48,.6,1.48,j%7?0xc4a677:amber);
      for(let k=0;k<4;k++)if((k*7+j)%5===0)box((41+10*k)*s,y+1.5,12.17,6.76,1.82,.44,lit);
    }
    for(let k=0;k<=6;k++){
      const x=(34+8*k)*s,h=149-abs(k-3)*1.7;
      box(x,h*.5,13.2,1.72,h,2.69,bronze);
      box(x,h*.5,14.57,.39,h,.18,amber);
    }
    for(let k=0;k<5;k++)box(58*s,149+k*2.87,-6,47-k*7,3.51,36-k*5,0xd5bd84);
    beam([58*s,160,0],[58*s,176,0],1,1,lit);
    beam([33*s,136,2],[7*s,149,2],7,5,gold);
    beam([33*s,138,6],[7*s,151,6],.72,.72,lit);
    beam([33*s,26,8],[14*s,37,8],9,3,gold);
  }
  box(0,151,0,77,6.35,21,dark);
  // An upright double loop of rim lights and glazed gondolas.
  for(const y of [59,115]){
    const pt=(i,r,z)=>[r*cos(i*tau/56),y+r*sin(i*tau/56),z];
    for(let i=0;i<56;i++){
      for(const z of [10,17]){
        quad(pt(i,25,z),pt(i+1,25,z),pt(i+1,30,z),pt(i,30,z),gold);
        beam(pt(i,29.84,z),pt(i+1,29.84,z),.66,.67,amber);
        beam(pt(i,25,z),pt(i+1,25,z),.42,.61,lit);
      }
      beam(pt(i,30,10),pt(i+1,25,17),.65,.71,bronze);
      if(i%4===0&&abs(pt(i,28,12)[1]-87)>5){
        const [x,k]=pt(i,28.7,18.7);
        box(x,k,18.71,3.74,3.82,4.04,glass(0x224960));
        for(const dir of [-1,1])box(x,k+dir*1.86,18.71,4.11,.39,4.34,lit);
      }
    }
  }
}

export function cotaiLandmarks(site){
  site('新葡京',22.190945,113.543378,58,lotus);
  site('澳門旅遊塔',22.179813,113.536794,34,tower);
  site('摩珀斯酒店',22.149834,113.566588,59,morpheus,.046);
  site('新濠影滙・影滙之星',22.141009,113.562261,96,reel,PI/2+.06);
}
