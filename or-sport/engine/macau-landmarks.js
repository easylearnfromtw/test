import {cotaiLandmarks} from './cotai-landmarks.js?v=210';

// Macau peninsula. The local front of each facade is +Z. Cornices, steps
// and arch voussoirs project from the wall and have their own contact faces.
const {sin,cos,PI}=Math;
const stone=0xb7a18b,ash=0x8e7969,limestone=0xd7c4ac,bronze=0x396356;
const lime=0xffefd0,stucco=0xf4bf64,teal=0x22655d,clay=0xa44d30,iron=0x3d4440;

// Extruded quadrilateral in the facade plane.
function panel(t,points,z,d,c){
  const side=p=>points.map(([x,y])=>[x,y,p]);
  t.join(side(z-d/2),side(z+d/2),c);
}
function arch(t,x,y,z,r,rim,d,c,n=14){
  const pt=(i,w)=>[x+w*cos(PI*i/n),y+w*sin(PI*i/n)];
  for(let i=0;i<n;i++){
    const out=r+rim*(i===n/2?1.24:1);
    panel(t,[pt(i,r),pt(i,out),pt(i+1,out),pt(i+1,r)],z,d,c[i%c.length]);
  }
}
function turned(t,x,z,steps,c,sides=10){
  t.loft(steps.map(([y,r])=>t.ring(x,y,z,r,r,sides)),c);
}
function cross(t,x,y,z,h,c){
  t.box(x,y+.5*h,z,.104*h,h,.115*h,c);
  t.box(x,y+.68*h,z,.59*h,.104*h,.115*h,c);
}
function scroll(t,x,y,z,r,dir,c){
  const point=i=>{
    const a=i*PI/9,rr=r*(1-i/30);
    return [x+rr*dir*cos(a),y+rr*sin(a),z];
  };
  for(let i=0;i<27;i++)t.beam(point(i),point(i+1),r*.18,r*.21,c);
}
function saint(t,x,y,z,h){
  const shape=[[0,.18],[.14,.16],[.5,.108],[.67,.158],[.74,.08],[.8,.056],[.87,.09],[.96,.072],[1,.018]];
  turned(t,x,z,shape.map(([k,r])=>[y+k*h,r*h]),[bronze,0x467062,0x406455],7);
  for(const s of [-1,1]){
    t.beam([x+s*.12*h,y+.655*h,z],[x+s*.16*h,y+.487*h,z+.076*h],.117*h,.092*h,bronze);
    t.beam([x+s*.16*h,y+.487*h,z+.076*h],[x,y+.65*h,z+.163*h],.07*h,.075*h,bronze);
  }
}

function ruins(t){
  const {box,beam,quad,join,glow}=t;
  const base=8.25,first=base+6.82,second=first+6.09,third=second+5.06,top=third+4.37;
  // Three flights with two flat landings and splayed stone stringers.
  box(0,base-5,-.6,23.3,10,13.4,ash);
  for(let i=0;i<62;i++){
    const y=base-(i+1)*.129,z=6.1+i*.456+Math.floor(i/21)*1.46;
    const d=i%21===20?1.916:.456,w=22.5+i*.071;
    box(0,y*.5-1,z+d*.5,w,y+2,d,0x988e82);
    box(0,y-.049,z+d*.5,w+.04,.099,d+.038,i%3?0xc5b9a9:0xd1c3ad);
    for(const side of [-1,1])box(side*w*.5,y*.5-.59,z+d*.5,.57,y+2.64,d+.02,0xaa9984);
  }
  for(const side of [-1,1])for(const i of [0,21,42,61]){
    const x=side*(11.25+i*.0355),y=base-i*.129,z=6.1+i*.456+Math.floor(i/21)*1.46;
    box(x,y+.39,z,.79,1.26,.85,ash);
    box(x,y+1.01,z,.94,.2,1,limestone);
  }
  // Wall panels meet the intrados exactly. There are no invisible faces
  // behind any of the three entrances or the three upper windows.
  for(const x of [-7.24,0,7.24]){
    const r=x?1.45:1.93,spring=base+(x?3.32:3.77);
    const lower=x===-7.24?-10.85:x?3.62:-3.62,upper=x===7.24?10.85:x?-3.62:3.62;
    for(const [left,right] of [[lower,x-r],[x+r,upper]]){
      box((left+right)/2,(base+first)/2,0,right-left,first-base,1.63,stone);
    }
    const point=i=>[x+r*cos(i*PI/16),spring+r*sin(i*PI/16)];
    for(let i=0;i<16;i++){
      const a=point(i),b=point(i+1);
      panel(t,[a,[a[0],first],[b[0],first],b],0,1.63,stone);
    }
    arch(t,x,spring,.9,r,.39,.64,[limestone,stone,0xb8a590],16);
    for(const side of [-1,1]){
      box(x+side*(r+.2),(base+spring)/2,.92,.4,spring-base,.56,limestone);
      box(x+side*(r+.2),spring,.99,.64,.26,.74,ash);
    }
    const a=x-1.06,b=x+1.06;
    for(const [u,v] of [[lower,a],[b,upper]])box((u+v)/2,(first+second)/2,0,v-u,second-first,1.56,stone);
    box(x,first+.62,0,2.12,1.24,1.56,stone);
    box(x,second-.775,0,2.12,1.55,1.56,stone);
    for(const s of [-1,1])box(x+s*1.18,first+2.91,.89,.26,3.62,.48,limestone);
    for(const h of [1.09,4.66])box(x,first+h,.99,2.92,.29,.61,limestone);
    for(const s of [-1,1])beam([x,first+5.39,1.05],[x+s*1.52,first+4.84,1.05],.27,.2,ash);
    box(x,first+.61,1.04,2.58,.44,.14,ash);
    for(let i=-4;i<=4;i++)box(x+i*.277,first+.62,1.14,.122,.34,.12,limestone);
  }
  // Freestanding shafts, plinths, capitals and double cornices.
  function column(x,y,h,r){
    box(x,y+.4,1.18,1.02,.81,1.14,ash);
    for(const k of [.14,.75,.96,h-.82,h-.43,h-.18])box(x,y+k,1.19,2.94*r,.16,3.24*r,limestone);
    turned(t,x,1.26,[[y+.78,r*1.21],[y+1.18,r],[y+h-.98,r*.87],
      [y+h-.81,r*1.06],[y+h-.48,r*1.38]],[limestone,0xcbbaa6,0xc2b29e],10);
  }
  for(const s of [-1,1]){
    for(const x of [2.79,4.74,9.59,10.55]){
      column(s*x,base,first-base,.34);column(s*x,first,second-first,.29);
    }
    for(const x of [3.72,8.64]){
      const u=x*s;
      box(u,first+2.92,.85,1.08,2.52,.19,0x5a5047);
      box(u,first+1.55,1,1.34,.23,.61,limestone);
      saint(t,u,first+1.66,1.03,2.14);
      arch(t,u,first+3.77,1.04,.49,.15,.35,[limestone],8);
    }
    for(const x of [2.4,5.5])column(x*s,second,third-second,.245);
    column(2.72*s,third,top-third,.22);
  }
  const tier=(y,w)=>{
    box(0,y-.38,0,w,.52,2.28,ash);
    box(0,y-.21,0,w+.45,.16,2.64,limestone);
    box(0,y,0,w+.81,.237,3.13,limestone);
    box(0,y+.165,0,w+.19,.15,2.48,stone);
    for(let i=-Math.floor(w/.91);i<=Math.floor(w/.91);i++)box(i*.445,y-.4,1.24,.215,.235,.33,stone);
  };
  tier(first,22);tier(second,22.4);tier(third,12.08);tier(top,6.18);
  // Stepped gable, reliefs, bronze figures and scrollwork.
  for(const s of [-1,1]){
    panel(t,[[0,second],[10.95*s,second],[5.8*s,third-.41],[0,third-.41]],0,1.51,stone);
    panel(t,[[0,third],[5.8*s,third],[3*s,top-.37],[0,top-.37]],0,1.34,stone);
    panel(t,[[0,top],[3.32*s,top],[0,top+1.99],[0,top]],0,1.28,stone);
    for(const [u,v,w,h] of [[11,second,5.88,third],[6,third,3,top],[3.47,top,0,top+2.15]]){
      beam([s*u,v+.1,.05],[s*w,h-.06,.05],1.88,.22,limestone);
    }
    scroll(t,7.58*s,second+1.18,.88,.824,s,limestone);
    scroll(t,3.93*s,third+.85,.85,.563,s,limestone);
    for(const [u,v] of [[10.56,second],[5.67,third],[2.97,top]]){
      turned(t,s*u,0,[[v,.31],[v+.55,.24],[v+.83,.36],[v+1.44,.04]],[ash,stone],7);
    }
    for(let j=0;j<2;j++){
      const x=s*(3.31+j*1.28);
      box(x,second+2.42,.856,.96,1.67,.21,ash);
      saint(t,x,second+1.71,1.04,1.55);
    }
    for(let j=0;j<7;j++){
      const a=.32+j*.31;
      beam([s*.89*sin(a),second+2.53+.94*cos(a),1],[s*1.53*sin(a),second+2.53+1.52*cos(a),1],.142,.124,limestone);
    }
  }
  for(const [y,h] of [[second,2.84],[third,2.32]]){
    box(0,y+.64+h/2,.83,1.78,h,.15,0x635747);
    arch(t,0,y+h+.1,.956,.86,.22,.31,[limestone,stone],12);
    box(0,y+.66,1.1,2.15,.29,.75,limestone);saint(t,0,y+.8,1.07,h-.27);
  }
  cross(t,0,top+1.98,0,1.95,iron);
  // Warm recessed floodlights at the stair landing.
  for(const x of [-10,-5,5,10])box(x,base+.1,4.17,.53,.185,.28,glow(0xffc36d));
}

function shophouses(t,east){
  const {box,beam,quad,glow,glass}=t;
  const colors=[0xe3ae60,0x9cc9bf,0xe7c9aa,0xe4a383,0xb9bc9b,0xf4cc8a,0xc4d2cf,0xcc8f67];
  for(let j=0;j<8;j++){
    const x=(j-3.5)*8.7,h=9.25+(j%3===0?3.3:0),y=(east?-x:x)*.033,front=5.5;
    box(x,y+h*.5-2.5,-.5,8.67,h+5,12,colors[(east?7-j:j)]);
    box(x,y+h-.11,0,8.93,.36,11.95,lime);
    for(const s of [-1,1]){
      quad([x-4.45,y+h,s*6.18],[x+4.45,y+h,s*6.18],[x+4.45,y+h+1.73,0],[x-4.45,y+h+1.73,0],clay);
      box(x+s*4.04,y+h/2,front+.115,.46,h,.32,lime);
    }
    for(let level=1;level<(h>10?3:2);level++){
      const k=y+level*3.32+.6;
      box(x,k-.05,front+.7,8.54,.23,1.72,lime);
      box(x,k+.95,front+1.46,8.4,.074,.064,iron);
      for(let i=-14;i<=14;i++)box(x+i*.288,k+.45,front+1.47,.04,.91,.05,iron);
      for(const dx of [-2.65,0,2.65]){
        box(x+dx,k+1.24,front+.08,1.53,2.48,.23,lime);
        box(x+dx,k+1.23,front+.23,1.28,2.15,.09,glass(0x446164));
        box(x+dx,k+1.24,front+.315,.09,2.17,.095,lime);
        for(const s of [-1,1])box(x+dx+s*.89,k+1.24,front+.36,.44,2.36,.25,teal);
      }
    }
    for(const i of [-1,0,1]){
      const u=x+i*2.53;
      box(u,y+.65,front+.14,2.16,4.54,.31,glass(0x394646));
      box(u,y+1.81,front+.35,1.9,.142,.125,glow(0xf9d39b));
      box(u,y+1.19,front+.39,.09,3.49,.105,teal);
    }
    for(let i=0;i<16;i++){
      const x0=x-4+i*.5;
      quad([x0,y+3.46,5.72],[x0+.5,y+3.46,5.72],[x0+.5,y+2.8,7.48],[x0,y+2.8,7.48],i%2?lime:teal);
    }
    beam([x-4,y+2.8,7.48],[x+4,y+2.8,7.48],.06,.12,teal);
  }
}

function church(t){
  const {box,beam,quad,glass,glow}=t;
  box(0,5.1,-3,18,16.2,43,stucco);
  for(const s of [-1,1]){
    quad([0,16.95,-25],[s*9.42,13.21,-25],[s*9.42,13.21,18.5],[0,16.95,18.5],clay);
    for(let i=0;i<10;i++){
      const z=i*4.46-23;
      box(9*s,7,z,.6,12.95,.57,lime);
      if(i<9)box(9.05*s,8,z+2,.21,4.28,1.84,glass(0x425752));
    }
    panel(t,[[s*10.4,12.62],[s*5.4,16.25],[0,18.31],[0,12.62]],19,.87,stucco);
    beam([s*10.4,12.82,19],[s*4.09,16.52,19],1.12,.47,lime);
    beam([s*4.09,16.52,19],[0,18.53,19],1.12,.47,lime);
    scroll(t,s*5.05,14.15,19.63,.833,s,lime);
    for(const i of [3.44,8.76]){
      box(i*s,6.12,19,.92,13.26,1.16,lime);
      for(const y of [1.1,5.68,6.48,11.87,12.41])box(i*s,y,19.2,1.33,.31,1.51,lime);
    }
  }
  for(const y of [6.08,6.67,12.51,12.98])box(0,y,19.01,20,.3,1.68,lime);
  for(const x of [-6.17,0,6.17]){
    box(x,1.5,18.68,2.69,4.8,.25,teal);
    box(x,8.83,18.68,2.33,3.08,.23,teal);
    for(const side of [-1,1]){
      for(const y of [1.97,8.86])box(x+1.48*side,y,18.91,.37,3.91,.63,lime);
      beam([x,11.6,19],[x+side*1.94,10.64,19],.49,.31,lime);
    }
    arch(t,x,3.89,18.91,1.27,.44,.51,[lime],12);
    for(let i=0;i<8;i++)box(x,7.77+i*.31,18.877,2.23,.05,.12,0x569288);
    if(!x)box(0,4.09,18.68,2.18,.39,.25,glow(0xffbd66));
  }
  arch(t,0,15.09,19.66,.9,.36,.37,[lime],12);
  box(0,14.67,19.67,1.77,1.25,.2,teal);
  cross(t,0,18.36,19.02,2.04,iron);
}

function guia(t){
  const {box,beam,loft,ring,glow}=t;
  turned(t,0,0,[[-5,4.21],[1.16,4.21],[10.79,3.18],[11.63,3.61],[11.88,3.85]],[lime,0xfff8e9],22);
  for(const [y,r] of [[.76,4.26],[10.89,3.44],[11.67,3.91]])turned(t,0,0,[[y-.26,r],[y,r]],[stucco],22);
  turned(t,0,0,[[11.9,2.51],[12.79,2.02],[14.8,2.02],[15.22,2.36]],[glow(0xffd98a)],16);
  turned(t,0,0,[[15.15,2.42],[16.04,1.82],[16.62,.24],[17.82,.08]],[iron,bronze],16);
  for(let i=0;i<18;i++){
    const a=i*PI/9,b=(i+1)*PI/9;
    beam([3.73*sin(a),11.89,3.73*cos(a)],[3.73*sin(a),12.98,3.73*cos(a)],.085,.085,iron);
    beam([2.04*sin(a),12.48,2.04*cos(a)],[2.04*sin(a),15.5,2.04*cos(a)],.085,.085,iron);
    for(const h of [12.28,12.96])beam([3.73*sin(a),h,3.73*cos(a)],[3.73*sin(b),h,3.73*cos(b)],.083,.083,iron);
  }
  box(-10,1,0,8.86,10,15,lime);
  panel(t,[[-14.44,6],[-10,8.71],[-5.56,6],[-10,6]],0,15,stucco);
  box(-10,1,7.56,2.14,5.43,.25,teal);cross(t,-10,8.31,7.3,1.56,iron);
  for(const s of [-1,1]){
    beam([-10+s*4.62,5.92,0],[-10,8.74,0],15.55,.37,clay);
    box(-10+s*3.86,1,7.56,.66,10,.27,stucco);
  }
}
function bastion(t){
  const {box,beam,quad,loft}=t;
  const corners=[[-56,-30],[-33,-30],[-16,-37],[23,-37],[52,-25],[54,12],[33,26],[-33,26],[-54,14]];
  const row=(y,k)=>corners.map(([x,z])=>[x*k,y,z*k]);
  loft([row(-14,1.04),row(11,.96),row(12,.96)],[0x75695a,0x766756,0x857661]);
  loft([row(12,.97),row(12.35,.97)],[0x777846]);
  for(let j=0;j<corners.length;j++){
    const a=row(12.6,.95)[j],b=row(12.6,.95)[(j+1)%corners.length];
    beam(a,b,1.88,1.03,ash);
    const n=Math.floor(Math.hypot(a[0]-b[0],a[2]-b[2])/6);
    for(let i=0;i<n;i++){
      const f=(i+.5)/n;
      const x=a[0]+f*(b[0]-a[0]),z=a[2]+f*(b[2]-a[2]);
      box(x,13.53,z,1.63,1.31,1.46,0x92816d);
    }
  }
  for(let x=-30;x<=30;x+=12){
    box(x,12.94,21,2,1.07,3.55,0x604b36);
    beam([x,13.58,20],[x,14.32,28],.86,.84,iron);
    beam([x,14.2,27],[x,14.33,28.11],1.02,1.02,bronze);
  }
  box(0,14,-5,36,4.2,22,0xb7987a);
  for(let i=-3;i<=3;i++)box(i*4.9,14.3,6,2.85,2.69,.43,0x504e3b);
}

function temple(t){
  const {box,beam,glow,loft,ring}=t;
  const red=0x9d3620,tile=0x47665d;
  for(const [z,y,w] of [[-5,1,21],[7,0,14]]){
    box(0,y-1,z,w,9,8.96,0xdfb981);
    box(0,y+1.28,z+4.51,w*.67,3.45,.11,red);
    for(let i=-2;i<=2;i++){
      const x=i*w*.194;
      turned(t,x,z+5.17,[[y-3,.34],[y+4.12,.34]],[red],8);
      if(i)turned(t,x-.84,z+5.43,[[y+2.16,.1],[y+2.57,.41],[y+3.12,.39],[y+3.41,.13]],[glow(0xff5522)],8);
    }
    for(const s of [-1,1]){
      const a=i=>i/20*2-1;
      const point=(i,f)=>[a(i)*(w/2+1.21+f),y+6.18-2.26*f+Math.pow(a(i),6)*1.35,z+f*s*6.17];
      for(let i=0;i<20;i++){
        t.quad(point(i,0),point(i,1),point(i+1,1),point(i+1,0),tile);
        beam(point(i,1),point(i+1,1),.27,.26,red);
        beam(point(i,0),point(i,1),.104,.13,0x66806d);
        beam(point(i,0),point(i+1,0),.44,.52,0xca773a);
      }
    }
  }
}

export function macauLandmarks(site){
  site('大三巴牌坊',22.197457,113.54086,27,ruins,.014);
  site('大三巴街西廊',22.19602,113.540426,35,t=>shophouses(t,false),PI/2-.27);
  site('大三巴街東廊',22.19599,113.54091,35,t=>shophouses(t,true),-PI/2-.27);
  site('大炮台',22.19703,113.54237,57,bastion,-.04);
  site('玫瑰聖母堂',22.194836,113.540377,27,church,-.21);
  site('東望洋燈塔',22.196434,113.549706,13,guia,.22);
  site('媽閣廟',22.186068,113.531269,16,temple,-1.015);
  cotaiLandmarks(site);
}
