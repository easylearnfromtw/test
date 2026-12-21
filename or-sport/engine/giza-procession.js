// The same world-space triangles feed the visible relief, camera and ball.
// Coordinates inside a workshop are right, up, forward along the avenue.
import {structure} from './bridge.js?v=191';
import {sculptCollider} from './sculpt-collision.js?v=191';
const {sin,cos,PI,hypot}=Math;
const ochre=0xbc8048,limestone=0xdba569,bronze=0x945422,gilt=0xffbb46,lapis=0x0c3446,
  ivory=0xffd58c,turquoise=0x13716c,onyx=0x181723,flame=0xffdf96;

function workshop(name,x,y,z,ux,uz,build){
  const mesh=structure(name,0,0,0),attributes=[],lamps=[];
  const point=([u,h,v])=>[ux*v-uz*u,h,uz*v+ux*u];
  function face(a,b,c,d,color,repeat=1,offset=0){
    const kind=color===flame?4:color===onyx?3:color===gilt||color===bronze?2:color===ivory?1:0;
    attributes.push(offset,0,kind, offset,1,kind, offset+repeat,1,kind, offset+repeat,0,kind);
    mesh.quad(point(a),point(b),point(c),point(d),color);
  }
  function shell(rows,color,repeat=1){
    const n=rows[0].length;
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j],w=repeat/n;
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        face(a[i],b[i],b[k],a[k],color,w,i*w);
      }
    }
    for(const end of [rows[0],rows.at(-1)])for(let i=1;i<n-1;i++)
      face(end[0],end[i],end[i+1],end[0],color===ivory?ochre:color);
  }
  function box(u,h,v,w,l,d,color,ratio=1){
    const ring=(k,a,b)=>[[u-a,k,v-b],[u+a,k,v-b],[u+a,k,v+b],[u-a,k,v+b]];
    shell([ring(h,w/2,d/2),ring(h+l,w*ratio/2,d*ratio/2)],color,4);
  }
  function lathe(rows,color,n=12,repeat=1){
    shell(rows.map(([x,y,z,a,b=a])=>Array.from({length:n},(_,i)=>{
      const t=i*2*PI/n;return [x+a*cos(t),y,z+b*sin(t)];
    })),color,repeat);
  }
  function oval(x,y,z,w,h,d,color,n=10){
    lathe([-1,-.8,-.39,0,.39,.8,1].map(v=>{
      const k=Math.sqrt(1-v*v);return [x,y+h*v,z,k*w,k*d];
    }),color,n);
  }
  function lamp(u,h,v,k){
    const rows=points=>points.map(([a,b])=>[u,h+a*k,v,b*k]);
    lathe(rows([[0,.8],[.35,.78],[.55,.43],[2.5,.24],[2.8,.69],[3,1.26],[3.25,1.29]]),bronze);
    lathe(rows([[3.15,1.3],[3.38,1.3]]),gilt);
    lathe(rows([[3.34,.92],[3.68,.99],[4.19,.61],[4.31,.45],[5.58,.01]]),flame,9);
    for(const side of [-1,1])lathe([[u+side*.41*k,h+3.48*k,v,.41*k],
      [u+side*.79*k,h+4.34*k,v,.2*k],[u+side*.67*k,h+(4.82+.27*side)*k,v,.01]],flame,6);
    lamps.push([...point([u,h+3.82*k,v]),k]);
  }
  build({box,lathe,oval,lamp});
  const body=mesh.finish();
  body.ornament=new Float32Array(attributes);
  body.lamps=lamps;
  return sculptCollider(body,x,y,z,4);
}

function jackal({lathe:turn,oval:round,box,lamp},s){
  const pivot=(x,y,z)=>[.8*x+.6*s*z,y,.8*z-.6*s*x];
  const lathe=(rows,...rest)=>turn(rows.map(([x,y,z,...r])=>[...pivot(x,y,z),...r]),...rest);
  const oval=(x,y,z,...rest)=>round(...pivot(x,y,z),...rest);
  // Seated, facing down the stairs, with a long muzzle and upright ears.
  box(0,-5,0,11,6,14,ochre);
  box(0,1,0,10.6,2.9,13.6,ivory,.95);
  for(const [h,c] of [[1,gilt],[3.7,lapis],[4,gilt]])box(0,h,0,11,.28,14,c);
  for(let i=0;i<6;i++){
    const top=4.14-i*.66;
    box(0,-1,-7.38-i*.76,9.8,top+1,.8,i%2?ochre:limestone);
    box(0,top,-7.38-i*.76,9.9,.11,.82,i%2?turquoise:gilt);
  }
  for(const u of [-1,1]){
    box(u*5.05,-2,-8.9,1.36,5.48,4.8,ivory);
    box(u*5.05,3.48,-8.9,1.42,.36,4.91,turquoise);
    box(u*5.05,3.84,-8.9,1.45,.23,4.94,gilt);
  }
  for(const side of [-1,1]){
    const x=side*2.03;
    oval(x,6.25,2.35,1.44,2.1,3.24,onyx);
    oval(x,4.87,.24,1.24,.65,2.63,onyx);
    lathe([[x*.65,4.47,-3.8,.63],[x*.68,7.8,-3.42,.47],[x*.72,10.2,-2.82,.87],
      [x*.65,11.2,-2.45,.51]],onyx);
    oval(x*.65,4.81,-4.2,.85,.56,1.58,onyx);
    for(let j=-1;j<=1;j++)oval(x*.65+j*.45,4.61,-5.38,.235,.23,.39,bronze,6);
    for(const h of [5.48,5.9])lathe([[x*.65,h,-3.72,.659],[x*.65,h+.21,-3.72,.65]],gilt);
    lamp(side*4,4.28,-5.1,.55);
  }
  lathe([[0,4.3,2.6,2,2.6],[0,6,1.6,2.47,3.57],[0,8,.1,2.03,4.24],
    [0,10,-1.96,2.04,2.89],[0,11.4,-2.24,1.62,2.07],[0,13,-2.65,1.48,1.71]],onyx,18);
  for(let i=0;i<5;i++){
    const y=10.74+i*.31,r=2.58-.18*i;
    lathe([[0,y,-2.11,r,r+.36],[0,y+.33,-2.19,r-.14,r+.2]],i%2?turquoise:gilt,24);
  }
  oval(0,10.35,-4.92,.41,.63,.19,gilt);
  lathe([[0,11.93,-2.83,1.27,1.3],[0,13.5,-3.36,1.87,2.26],[0,14.9,-3.12,1.79,2.16],
    [0,15.88,-2.85,1.2,1.48],[0,16.15,-2.85,.69,.71]],onyx,18);
  lathe([[0,12.68,-5.4,.5,1.49],[0,13.06,-5.74,.78,2.35],[0,13.45,-5.72,.84,2.48],
    [0,14,-5.34,.77,1.75],[0,14.8,-4.63,.72,.62]],onyx);
  oval(0,13.53,-7.94,.64,.4,.55,onyx);
  oval(0,13.18,-6.61,.83,.063,1.49,bronze);
  for(const t of [-1,1]){
    lathe([[1.02*t,14.96,-2.83,.78,1.1],[1.21*t,16.7,-2.59,.78,.78],
      [1.6*t,19.22,-2.31,.37,.45],[1.83*t,20.5,-2.29,.038,.045]],onyx);
    lathe([[1.12*t,15.66,-3.64,.43,.25],[1.36*t,17.3,-3.18,.36,.27],[1.73*t,19.89,-2.54,.02,.03]],bronze);
    oval(1.15*t,14.16,-4.91,.59,.23,.2,gilt);
    oval(1.14*t,14.17,-5.03,.136,.17,.12,onyx);
    oval(1.1*t,14.2,-5.15,.065,.055,.055,flame,6);
  }
}

function column({box,lathe,lamp},s,large){
  const k=large?1.22:1;
  const section=(a,b,r,t,c)=>lathe([[0,a*k,0,r*k],[0,b*k,0,t*k]],c,24,3);
  box(0,-6,0,10,6.8,10,ochre);
  section(.8,1.5,4.36,4.3,gilt);
  section(1.5,2.4,4,3.76,lapis);
  section(2.4,3.2,3.75,3.2,turquoise);
  section(3.2,4,3.3,3.3,bronze);
  for(let j=0;j<2;j++){
    const a=4+10*j,r=3.25-j*.18;
    section(a,a+9.6,r,r-.18,ivory);
    section(a+9.6,a+10,r-.06,r-.08,gilt);
  }
  for(let j=0;j<6;j++)section(24+j*.31,24+(j+1)*.31,3,3.05,[lapis,turquoise,gilt][j%3]);
  section(25.86,29,3.1,4.64,turquoise);
  for(let i=0;i<20;i++){
    const a=PI*i/10;
    lathe([[3.1*k*cos(a),26*k,3.1*k*sin(a),.14],
      [4.58*k*cos(a),29*k,4.58*k*sin(a),.44]],gilt,6);
  }
  section(29,29.57,5,5.1,gilt);
  section(29.57,30,4.9,4.9,lapis);
  section(30,31,4.9,4.5,bronze);
  box(0,31*k,0,10.7*k,2*k,10.7*k,ivory);
  lamp(-s*4.18,.8,-4.1,.91);
}

// The king sits above the eastern end of the valley approach.
function throne({lathe,oval,box,lamp}){
  for(let i=0;i<10;i++){
    box(0,-7,-i*.82,36-i*.6,15-i*.78,17,limestone);
    box(0,7.95-i*.78,-8.19-i*.82,36-i*.6,.112,.7,i%2?bronze:gilt);
  }
  // The courtyard spans a sloping bank. Carry the lamps and runner on a
  // common landing instead of letting the natural grade cut through them.
  box(0,-4,-26,33,5.53,26,limestone);
  box(0,1.53,-27,7,.06,24,lapis);
  for(const s of [-1,1]){
    box(s*3.6,1.53,-27,.27,.08,24,gilt);
    box(s*14.82,1.53,-27,2.4,.76,24,ivory);
  }
  for(let i=0;i<5;i++)box(0,-5,-39.5-i,31,6.05-.55*i,1,ochre);
  // Split roof over the side galleries. A central light well remains open.
  for(const side of [-1,1]){
    const p=side*19;
    box(p,-10,-21,5,52,37,ivory);
    for(const z of [-35,-20]){
      box(p,-8,z,8,49,6,ivory);
      for(const [y,c] of [[2,bronze],[3,turquoise],[36,gilt],[37,lapis],[38,gilt]])
        box(p,y,z,8.5,1,6.5,c);
      lamp(side*12.7,1.53,z+3,1.3);
    }
    box(p,40,-21,15,2,37,turquoise);
    box(p,42,-21,16,3,37,ivory);
    box(p,45,-21,17,1.1,37,gilt);
  }
  for(const v of [-36,-20]){
    box(0,40,v,34,1,5,gilt);
    box(0,41,v,34,3,5,ivory);
    box(0,44,v,34,.7,5,lapis);
  }
  for(let i=-3;i<=3;i++)box(i*4,44.8,-22,1,1,35,bronze);
  box(0,8,6,25,31,6,lapis);
  box(0,8,1,11,9,7,bronze);
  box(0,8,-1,12,1,10,gilt);
  for(const s of [-1,1]){
    box(s*14,-5,3,12,46,14,ivory,.85);
    for(const [y,c] of [[38,turquoise],[39,gilt],[40,lapis]])box(s*14,y,3,13,1,15,c);
    for(const [d,h] of [[6,8.38],[11,5.67],[15,2.54]]){
      box(s*9,-1,-d,2.2,h+1,2.2,bronze);
      lamp(s*9,h,-d,1.1);
    }
    const a=s*1.66;
    box(a,9,-4.88,3.36,.36,5.12,bronze);
    for(let j=0;j<5;j++)oval(a+(j-2)*.48,9.7,-7,.254,.32,.54,gilt);
    for(const h of [10.5,11.17])lathe([[a,h,-4.22,1.32],[a,h+.43,-4.22,1.34]],lapis);
    oval(a,9.74,-5,1.45,1.1,2.48,gilt);
    lathe([[a,9,-4.2,1.14],[a,16,-3.64,1.69],[a,18,-3.52,1.39]],gilt);
    lathe([[s*4.15,17,-2,1],[s*5,23,.1,1.27],[s*4.27,25,.4,1.14]],gilt);
    oval(s*3.79,17.1,-4.25,1,.81,1.32,gilt);
    for(const y of [18,18.6])lathe([[s*4.27,y,-1.7,1.17],[s*4.27,y+.34,-1.69,1.17]],turquoise);
    oval(a*1.76,17,-2,1.13,1.12,2.65,gilt);
    lathe([[s*4.29,22,-1,2.12,1.37],[s*3.14,29,0,1.51,2.5],[s*2.75,34,0,2.54,2.51]],lapis);
    for(let i=0;i<9;i++)box(s*(4.33-i*.15),22.6+i*1.09,-2.41,3.24,.32,.33,gilt);
  }
  box(0,41,3,43,4,16,ivory);box(0,45,3,45,1.2,17,gilt);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)box(s*11,39+j*.47,-4.61,18,.44,1,j%2?turquoise:gilt);
    box(s*11,1,-6,6,2,4,bronze);
    lamp(s*11,3,-6,1.48);
  }
  // Pleated royal kilt and an inset enamel pectoral.
  box(0,13.6,-2.67,8.5,4.55,7.8,ivory,.92);
  for(let j=-8;j<=8;j++)box(j*.48,13.6,-6.54,.088,4.46,.22,bronze);
  for(const [y,c] of [[13.3,lapis],[13.72,gilt],[17.8,turquoise],[18.18,gilt]])
    box(0,y,-2.68,8.66,.42,8.06,c);
  box(0,11.3,-6.87,1.68,7.3,.48,lapis);
  for(let j=0;j<8;j++)box(0,11.48+j*.9,-7.15,1.68,.27,.14,gilt);
  box(0,9.6,-2,2.4,6,4,bronze);
  oval(0,22.32,-3.33,.94,1.24,.34,lapis);
  oval(0,22.32,-3.68,.64,.91,.22,gilt);
  lathe([[0,18,.2,3.24,2.1],[0,24,0,5.3,3.1],[0,25.9,0,3.52,2.62],[0,26,0,2,2]],gilt,20);
  for(let i=0;i<6;i++)lathe([[0,23+i*.54,-1,5-i*.48,2.44],[0,23.6+i*.54,-1,4.6-i*.48,2.52]],i%2?gilt:turquoise,18);
  oval(0,29.48,-1.5,3.13,4.23,2.96,gilt,20);
  oval(0,29,-4.38,.51,1.12,.6,bronze);
  for(const s of [-1,1]){
    oval(s*1.22,30,-4.22,.81,.21,.24,onyx);
    oval(s*1.24,30.53,-4.18,.97,.09,.26,bronze);
    oval(s*1.22,30,-4.43,.32,.17,.095,bronze);
    oval(s*2.96,29.17,-2.76,.53,1.17,.51,gilt);
  }
  oval(0,27.74,-4.22,1.1,.17,.17,bronze);
  box(0,23.51,-4.1,1.51,3.33,1.3,lapis);
  lathe([[0,31.5,-1,4.3,3.96],[0,34,-1,5,4],[0,35,-1,4,3]],lapis,20);
  lathe([[0,31.48,-1,4.39,4],[0,32,-1,4.51,4.11]],gilt,20);
  oval(0,32.9,-5,.61,1.62,.58,gilt);
  oval(0,37.1,2.7,3.14,3.14,.45,gilt,24);
}

export function processionalCourts(holes,ground,structures){
  for(const i of [0,10]){
    const h=holes[i],[a,b]=h.tee,[u,v]=h.at(208),l=hypot(u-a,v-b),ux=(u-a)/l,uz=(v-b)/l;
    function place(name,d,offset,create){
      const x=a+ux*d-uz*offset,z=b+uz*d+ux*offset;
      structures.push(workshop(name,x,ground(x,z),z,ux,uz,create));
    }
    for(const s of [-1,1]){
      const distance=i===0?49:65;
      place('阿努比斯守像',distance,s*(i===0?17.7:26),obj=>jackal(obj,s));
      for(const d of i===0?[12,31,66,89,115]:[24,42,85,110]){
        place('金蓮柱',d,s*(i===0?25:32),obj=>column(obj,s,d===66||d===85));
      }
    }
  }
  caravan(holes[0],ground,structures,75,-33,5);
  caravan(holes[9],ground,structures,55,3,6);
  caravan(holes[13],ground,structures,65,-35,5);
  const x=354,z=843;
  structures.push(workshop('法老王座',x,ground(x,z),z,1,0,throne));
}

// Dromedaries at rest on the shoulder, clear of the tee and landing strips.
// Hooves sample the grade separately so the caravan follows the side slope.
function caravan(h,ground,structures,d,start,count){
  const [a,b]=h.tee,[u,v]=h.at(208),l=hypot(u-a,v-b),ux=(u-a)/l,uz=(v-b)/l;
  const x=a+d*ux-start*uz,z=b+d*uz+start*ux,y=ground(x,z);
  const floor=(w,t)=>ground(x+ux*t-uz*w,z+uz*t+ux*w)-y;
  structures.push(workshop('月下駝隊',x,y,z,ux,uz,({lathe,oval})=>{
    for(let i=0;i<count;i++){
      const p=i*4.36,q=sin(i*1.42)*.48,h=floor(p,q),fur=[0x875334,0xad7041,0x694134][i%3];
      oval(p,h+1.5,q,1.15,.518,.46,fur);
      oval(p-.14,h+1.89,q,.67,.55,.37,fur);
      // Neck, poll, tapered muzzle, ears and rope halter.
      lathe([[p+.73,h+1.28,q,.4,.26],[p+1.04,h+1.49,q,.34,.24],[p+1.33,h+1.76,q,.24,.2],
        [p+1.51,h+2.28,q,.17,.144],[p+1.63,h+2.51,q,.19,.155]],fur,9);
      oval(p+1.67,h+2.5,q,.31,.21,.17,fur);
      oval(p+1.98,h+2.39,q,.256,.14,.138,fur);
      oval(p+1.87,h+2.435,q,.047,.157,.159,lapis);
      for(const side of [-1,1]){
        oval(p+1.51,h+2.69,q+side*.11,.058,.144,.05,fur,6);
        oval(p+1.74,h+2.53,q+side*.165,.039,.045,.027,onyx,6);
        for(const front of [-1,1]){
          const leg=p+.71*front,t=q+.23*side;
          const foot=leg+.21*side*sin(i+front*.73),base=floor(foot,t);
          lathe([[foot,base-.04,t,.135,.083],[foot,base+.13,t,.11,.073],
            [leg-front*.11,h+.63,t,.095,.079],[leg,h+1.21,t,.145,.14],[leg,h+1.56,t,.24,.19]],fur,7);
        }
      }
      lathe([[p-.1,h+1.34,q,.72,.53],[p-.1,h+1.96,q,.71,.43],[p-.15,h+2.45,q,.43,.31]],i%2?0x832820:lapis);
      lathe([[p-.1,h+1.33,q,.74,.55],[p-.1,h+1.42,q,.73,.54]],bronze);
      oval(p-.09,h+2.47,q,.35,.105,.32,0x612621);
    }
    for(let j=0;j<2;j++){
      const p=(count-1)*4.36+3.21+1.41*j,t=-.41+j*.8,h=floor(p,t);
      lathe([[p,h,t,.36],[p,h+1.1,t,.204],[p,h+1.46,t,.31],[p,h+1.6,t,.13]],j?0x493134:0x2b2330);
      oval(p,h+1.71,t,.151,.2,.137,0x77412d);
      oval(p,h+1.84,t,.19,.11,.171,limestone);
      for(const s of [-1,1])lathe([[p+s*.19,h+.86,t+.3*s,.067],[p,h+1.4,t+.2*s,.115]],bronze,7);
    }
  },2));
}
