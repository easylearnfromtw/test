import {heritageSites} from './heritage-landmarks.js?v=202';
import {atlanticSites} from './atlantic-landmarks.js?v=201';
// Grounded prisms share their footprint with the wall and roof tests.
// Rounded details use horizontal collision slices and a smooth outer skin.
import {polygonBounds} from './tokyo-field.js?v=191';
import {addEastAsianLandmarks} from './east-asia-landmarks.js?v=197';
import {roofParapets} from './building-edges.js?v=197';
import {project} from './world-sites.js?v=201';
const {cos,sin,PI,hypot,max,sqrt}=Math;
function ring(x,z,w,d,n=32){
  const p=[];
  for(let i=0;i<n;i++)p.push(x+w*cos(2*PI*i/n),z+d*sin(2*PI*i/n));
  return p;
}
export function addLandmarks(course,ground,blocks,rect,structures){
  const {id,holes}=course,reserves=[],first=holes[0].tee,last=holes.at(-1).cup;
  const ivory=0xede6d4,brick=0xb34834,slate=0x394552,gold=0xf4b952;
  function site(name,[x,z],radius){
    reserves.push({x,z,radius});
    const y=ground(x,z);
    function add(p,b,h,color,options){
      const lot={...polygonBounds(p),p,base:y+b,top:y+b+h,landmark:name,color,...options};
      if(options?.parapet)lot.parapets=roofParapets(lot,options.parapet,.29);
      blocks.add(lot);
    }
    const box=(a,b,w,d,base,h,color,options)=>add(rect(x+a,z+b,w,d),base,h,color,options);
    const rotated=(a,b,w,d,base,h,angle,color,options)=>{
      const p=rect(0,0,w,d),u=cos(angle),v=sin(angle);
      for(let i=0;i<p.length;i+=2){
        const [px,pz]=[p[i],p[i+1]];
        p[i]=x+a+u*px-v*pz;p[i+1]=z+b+v*px+u*pz;
      }
      add(p,base,h,color,options);
    };
    const drum=(a,b,r,base,h,color)=>add(ring(x+a,z+b,r,r),base,h,color);
    function oval(a,b,c,w,d,h,color){
      const steps=h>.8?12:4;
      for(let i=0;i<steps;i++){
        const t=-1+2*i/steps,r=sqrt(1-(t+1/steps)**2);
        const sphere=i===0?[x+a,y+c,z+b,w,h,d]:null;
        add(ring(x+a,z+b,w*r,d*r,16),c+t*h,2*h/steps,color,{rounded:true,sphere});
      }
    }
    function rail(a,b,u,v,width,base,h,color,options){
      const length=hypot(u-a,v-b),nx=(v-b)/length*width*.5,nz=(a-u)/length*width*.5;
      add([x+a+nx,z+b+nz,x+u+nx,z+v+nz,x+u-nx,z+v-nz,x+a-nx,z+b-nz],base,h,color,options);
    }
    function plaque(a,b,w,base,h,sign,side=false){
      box(a,b,side?.26:w,side?w:.26,base,h,slate,{sign});
    }
    function insetWindow(a,b,w,base,h,glass,frame=ivory,side=false,normal=1){
      // The pane is behind the projecting jambs and sill. The mass behind
      // the window remains a closed building for ball collisions.
      function part(u,n,width,depth,y,height,color){
        n*=normal;
        box(a+(side?n:u),b+(side?u:n),side?depth:width,side?width:depth,y,height,color);
      }
      part(0,.034,w,.059,base,h,glass);
      for(const sign of [-1,1])part(sign*(w*.5+.075),.141,.15,.282,base-.14,h+.28,frame);
      part(0,.151,w+.30,.302,base-.14,.14,frame);
      part(0,.115,w+.30,.23,base+h,.14,frame);
      part(0,.084,.07,.07,base,h,frame);
    }
    function roof(a,b,w,d,base,tile=0x804137){
      for(let i=0;i<8;i++){
        const span=w*(1-.046*i);
        box(a,b,span,d*(1-.117*i),base+i*.45,.46,i===0?gold:tile);
        if(i<4)for(const side of [-1,1])box(a+side*(w*.5+i*.35),b,1,d*.92,base+i*.43,.45,brick);
      }
      box(a,b,w*.76,.64,base+3.6,.58,gold);
      // Upturned swallowtail ridges, carved ends and shadow under the eaves.
      box(a,b,w-.56,d-.45,base-.49,.5,0x215551);
      for(const s of [-1,1]){
        for(let k=0;k<5;k++){
          const v=k/5;
          box(a+s*(w*.35+k*.42),b,.56,.54,base+3.68+2*v*v,.85,gold);
          for(const e of [-1,1])box(a+s*(w*.475+k*.35),b+e*(d*.46+k*.12),.47,.58,base+1.55*v*v,.68,k%2?brick:gold);
        }
      }
    }
    // Match the other site helpers: polygon vertices are local metres.
    const polygon=(points,...args)=>add(points.map((u,i)=>u+(i%2?z:x)),...args);
    return {x,y,z,structures,polygon,box,rotated,drum,oval,roof,plaque,rail,insetWindow};
  }
  function tower(name,p,w,d,h,style){
    const {box}=site(name,p,hypot(w,d)*.56);
    box(0,0,w,d,-5,h+5,null,{style});
    for(let i=1;i<6;i++)box(0,0,w+.46,d+.46,i*h/6,1.15,slate);
    box(0,0,w+.18,d+.18,h-2,2.01,ivory,{parapet:1.08});
  }
  if(id==='taipei'){
    const [x,z]=first,{width,depth,height,companion}=course.tower;
    for(const [a,b,w,d,h,k] of [[x+24,z,width,depth,height,4],[x+100,z-18,50,51,companion,2]]){
      tower('台北雙子星',[a,b],w,d,h,k);
      const {box,plaque}=site('雙子星裙樓',[a,b],60);
      for(let i=0;i<5;i++)box(0,0,w+21-4*i,d+32-6*i,-5+i*11,11,null,{style:i%2?4:6});
      for(const edge of [-1,1])for(let i=0;i<5;i++)
        box(edge*w*.5,-d*.4+i*d*.2,1,.62,48,h-48,ivory);
      for(const side of [-1,1]){
        for(let i=0;i<=8;i++){
          const k=(i/8-.5)*(w-1.6);
          box(k,side*(d*.5+.36),.34,.58,45,h-45,0xa6c6cc);
        }
        plaque(0,side*(d*.5+.84),w*.61,h-19,8.3,0);
        box(0,side*(d*.5+.46),w+1.2,.8,h-2.4,1.7,0xb8d8dc);
      }
      for(let i=0;i<4;i++){
        const base=14+i*8;
        box(0,0,w+26-i*3.5,d+32-i*4.4,base,1.4,ivory);
        for(const side of [-1,1])for(let j=0;j<6;j++)
          box((j-2.5)*9.2,side*(d/2+14-i*2.1),6,2.65,base+1.39,1.68,0x4c7245);
      }
      if(h===height){
        box(-20,0,16,15,h+.01,.08,0x689355);
        for(const side of [-1,1]){
          for(let j=0;j<5;j++)box(-27+j*3.36,side*7.24,2.85,.13,h+.09,.032,ivory);
          box(-23,side*1.91,.58,.14,h+.09,.105,ivory);
        }
        box(9,3,14,16,h,5.6,slate);
        for(let i=0;i<4;i++)box(9,3.2*i-2.3,10,1.46,h+5.61,.65,0x85969e);
      }
    }
    const gate=site('北門',holes[0].at(holes[0].length,30),20);
    for(const side of [-1,1])gate.box(6*side,0,7,11,-4,11,brick);
    gate.box(0,0,5,11,4,3,brick);gate.plaque(0,5.67,4.7,4.8,1.5,1);gate.box(0,0,14,9,7,3,ivory);gate.roof(0,0,19,12,10);
    const {box,roof,plaque,drum,oval}=site('艋舺龍山寺',[last[0]-8,last[1]-44],38);
    box(0,0,55,29,-6,7,ivory);
    for(const a of [-18,0,18]){
      box(a,-3,14,12,1,7,brick);
      for(const i of [-6,-2,2,6])box(a+i,7,.65,.65,1,7,brick);
      roof(a,0,a?19:23,21,8);
      if(!a){roof(a,-1,16,13,12);plaque(0,9.4,9.1,5.04,2.41,3)}
      for(const k of [-5.8,-2.4,2.4,5.8]){
        drum(a+k,7.75,.41,.7,7,brick);drum(a+k,7.75,.52,1,.51,ivory);
        oval(a+k,9,6.38,.54,.77,.54,0xd04127);
        drum(a+k,9,.18,5.08,.72,gold);
      }
      for(let i=0;i<6;i++)box(a,13+i*.72,11,.85,-1,2.4-i*.23,0xa5aaa4);
    }
    for(const side of [-1,1]){
      const west=site('西門紅樓',holes[1].at(holes[1].length-18,side*51),22);
      west.drum(0,0,13,-4,16,side===1?brick:0x815f4c);
      for(let i=0;i<5;i++)west.drum(0,0,14-i*2.3,12+i*1.46,1.5,slate);
      west.plaque(0,13.23,11,6,4,2);
    }
    for(let k=0;k<5;k++){
      const shop=site('萬華街屋',holes[2].at(94+13*k,29),10);
      shop.box(0,0,10,15,-3,16+k%2*4,0xc1ac91);
      shop.plaque(0,7.72,9.8,4,3.4,4+k%4);
      shop.box(0,8.13,10.5,2.74,3.48,.42,brick);
      for(let j=0;j<3;j++)shop.box((j-1)*3,7.54,2.48,.17,8,3,slate);
    }
  }
  if(id==='hongkong'){
    // Front of the figure faces north. Its anatomical left is to the west.
    const {drum}=site('天壇大佛',[first[0]+5.15,first[1]+4.65],26);
    const bronze=0x21574e;
    for(let i=0;i<3;i++){
      drum(0,0,18-i*1.8,i*2.2-4,6.2,0xa27565);
      drum(0,0,18.15-i*1.8,i*2.2+1.86,.36,ivory);
    }
    // Parapets, entrance steps and inset panels around the lotus pedestal.
    const {box,rail}=site('昂坪蓮座',[first[0]+5.15,first[1]+4.65],20);
    for(let i=0;i<30;i++)box(0,-30+i*.57,9,.61,-4,4.1+i*.22,0xbd9e8d);
    for(let i=0;i<62;i++){
      const a=i*2*PI/62;
      if(Math.sin(a)<-.91)continue;
      drum(13.85*cos(a),13.85*sin(a),.16,6.6,1.08,ivory);
      drum(17.95*cos(a),17.95*sin(a),.15,2.2,.9,ivory);
      const b=a+2*PI/62;
      if(sin(b)>=-.91)for(const [r,y] of [[13.85,7.55],[17.95,2.99]]){
        rail(r*cos(a),r*sin(a),r*cos(b),r*sin(b),.14,y,.13,ivory);
        rail(r*cos(a),r*sin(a),r*cos(b),r*sin(b),.11,y-.49,.12,ivory);
      }
      if(i%2===0)for(const [r,y] of [[14.4,4.7],[16.2,2.63],[18,.46]]){
        rail(r*cos(a),r*sin(a),r*cos(b),r*sin(b),.09,y,1.16,0x433f39);
      }
    }
    drum(0,0,11.3,6.6,2.3,bronze);
    const mon=site('寶蓮禪寺',holes[0].at(218,-61),44);
    for(const a of [-20,0,20]){
      mon.box(a,0,19,14,-12,20,brick);
      mon.roof(a,0,24,18,8);mon.roof(a,0,19,14,12);
    }
    mon.plaque(0,7.4,9.2,4,3,0);
    tower('環球貿易廣場',project(course,22.303016,114.16027),58,57,484,4);
    tower('國際金融中心',project(course,22.284993,114.15935),54,54,412,2);
    const clock=site('尖沙咀鐘樓',project(course,22.2936,114.16955),15);
    clock.box(0,0,8,8,-4,40,brick);clock.box(0,0,9,9,36,5,ivory);clock.drum(0,0,3.7,41,3,bronze);
    clock.drum(0,0,1.4,44,2.35,bronze);clock.drum(0,0,.10,46.3,7,gold);
    for(const side of [-1,1]){
      clock.oval(0,4.1*side,32,2.8,.14,2.8,ivory);
      clock.box(0,4.27*side,.13,.12,32,2.21,slate);
      clock.box(.81,4.27*side,1.6,.12,31.95,.15,slate);
      clock.box(side*3.58,4,.51,.5,2,34,ivory);
    }
    const star=site('星光大道',[last[0]+25,last[1]-4],12);
    star.plaque(0,0,11,1.4,3.4,5);
    for(const s of [-1,1])star.box(s*5.35,0,.39,.36,-4,9,slate);
  }
  if(id==='ginza'){
    const [a,b]=first;
    // The illuminated curved corner faces the diagonal scramble crossing.
    const corner=site('澀谷站前街角',[a+35,b-42],24);
    corner.box(0,0,31,32,-6,62,null,{style:3,parapet:1.05});
    corner.drum(-11,12,11,-5,49,0x325263);
    for(let k=0;k<9;k++)corner.drum(-11,12,11.24,k*4.7,1.1,ivory);
    corner.plaque(-11,23.33,20,12,9.4,1);corner.plaque(-22.41,12,18,12,9.4,1,true);
    corner.plaque(3,16.28,22,39,8,2);
    for(const [x,z,side] of [[-23,-27,1],[21,26,-1],[-26,20,1],[25,-18,-1]]){
      const signal=site('澀谷全向交叉口',[a+x,b+z],1);
      signal.drum(0,0,.16,-1,7.27,slate);
      signal.box(side*2.17,0,4.54,.17,6,.2,slate);
      signal.box(side*3.23,0,2.12,.42,5.21,.87,slate);
      for(let k=0;k<3;k++)signal.oval(side*3.23+(k-1)*.64,.26,5.65,.236,.152,.236,[0x52da8a,0xa47436,0x962c28][k]);
      signal.plaque(0,.21,3.2,3.46,1.13,0);
    }
    const mall=site('池袋東口百貨',holes[8].at(80,51),35);
    mall.box(0,0,48,42,-6,57,null,{style:1,parapet:1.03});mall.plaque(0,21.2,37,31,13,3);
    mall.plaque(-24.26,0,29,24,12,4,true);
    tower('澀谷 Scramble Square',project(course,35.65846,139.7021),55,71,230,4);
    tower('池袋 Sunshine 60',project(course,35.72948,139.71786),53,65,240,0);
    const {drum,box,oval}=site('銀座時計台',[last[0]-29,last[1]-16],29);
    box(0,0,35,34,-6,34,null,{style:5});drum(4,3,8,28,7,ivory);
    drum(4,3,6.7,35,1,slate);oval(4,3,36,6,6,3.7,0x60766b);
    for(const side of [-1,1]){
      oval(4,3+side*8,31.5,2.63,.14,2.63,slate);
      oval(4,3+side*8.14,31.5,2.36,.1,2.36,ivory);
      box(4,3+side*8.28,.17,.12,31.5,1.93,slate);
      box(4.69,3+side*8.28,1.44,.12,31.4,.17,slate);
    }
    const dome=site('東京巨蛋',project(course,35.70564,139.75187),117);
    dome.drum(0,0,98,-9,34,slate);dome.oval(0,0,25,100,100,31,ivory);
  }
  if(id==='heping'){
    for(let i=0;i<4;i++){
      const {box}=site('基隆港岸橋',holes[2].at(206+i*65,60),15);
      for(const side of [-1,1])box(side*6,0,1.4,4,-3,29,0xcf6742);
      box(0,0,38,3,25.9,1.4,0xe59056);box(5,0,5,5,27.3,4,ivory);
      for(let j=0;j<3;j++)box(0,11+j*3,12,2.9,-.2,2.7,[0xa3413c,0x467782,0xd89e50][j]);
    }
    const station=site('基隆車站',[first[0]-42,first[1]],35);
    station.box(0,0,32,68,-6,22,null,{style:4});station.oval(0,0,15,19,37,5,ivory);station.plaque(16.34,0,35,6,8,0,true);
    const entrance=site('和平島入口',[last[0]-35,last[1]+8],10);
    entrance.box(0,0,17,8,-6,10,0x867460);entrance.plaque(0,4.24,11,1,3,3);
    const port=holes[3].cup;
    const quay=site('正濱碼頭',[port[0]+86,port[1]-30],65);
    quay.box(0,0,132,24,-5,6.5,0xa99a7f);
    quay.box(0,12,134,.7,1.33,.62,0xd7c9b2);
    for(let i=0;i<13;i++){
      const {box,plaque,insetWindow}=site('正濱漁港',[port[0]+32+9*i,port[1]-30],9);
      box(0,0,8.8,13,0,10+i%3*2,[0xefb43b,0xad5556,0x65bdb7,0xf19b75,0xa9b767][i%5]);
      for(let j=0;j<3;j++)for(let a of [-2,2]){
        insetWindow(a,6.5,2.62,1+j*3,1.88,slate);
      }
      box(0,7.54,8.94,2.4,2.93,.23,i%2?brick:0x438d9d);
      if(i%3===0)plaque(0,6.88,7.9,7.92,2,4+i%4);
      box(0,0,8.95,13.21,10+i%3*2,.27,ivory,{parapet:.66});
      for(const side of [-1,1])box(side*3.46,8.42,.22,.24,-4,7.03,ivory);
    }
  }
  if(id==='penghu'){
    // Fishing village and basalt stacks near the western shore.
    for(let i=0;i<39;i++){
      const p=holes.at(-1).at(holes.at(-1).length-42-i*4,42+Math.sin(i*.48)*12);
      const {drum}=site('玄武岩柱',p,3);
      drum(0,0,2.8,-8,12+3*sin(i*.56),i%2?0x4f5656:0x5f635d);
    }
    const {drum,box,plaque,oval}=site('漁翁島燈塔',[last[0]-18,last[1]+5],13);
    box(0,0,15,15,-5,6,ivory);
    for(let i=0;i<8;i++)drum(0,0,2.64-i*.106,1+i,1.01,ivory);
    plaque(0,7.66,6.5,1.29,2.1,7);
    for(const sign of [-1,1])box(sign*2.85,7.53,.18,.18,1,.47,slate);
    for(let i=0;i<13;i++){
      const a=i*PI*2/13;
      drum(2.31*cos(a),2.31*sin(a),.074,9.47,.93,slate);
      if(i%2===0)drum(1.53*cos(a),1.53*sin(a),.07,9.48,2.56,slate);
    }
    oval(0,0,12.35,1.81,1.81,1.32,slate);drum(0,0,.104,13.61,1.51,slate);
    box(0,2.55,1.13,.32,1,2.92,slate);
    drum(0,0,2.42,9,.63,slate);drum(0,0,1.51,9.63,2.1,gold);drum(0,0,1.77,11.73,.72,slate);
    for(let i=0;i<5;i++){
      const {box,roof}=site('二崁古厝',holes.find(h=>h.name.startsWith('二崁聚落')).at(44+31*i,-38),15);
      box(0,0,19,13,-3,7,0xc99d77);roof(0,0,21,14,4);
    }
  }
  if(id==='taroko'){
    const shrine=site('長春祠',holes.find(h=>h.name.startsWith('長春祠')).at(38,48),29);
    shrine.box(0,0,26,15,-24,31,brick);shrine.roof(0,0,29,18,7);shrine.plaque(0,7.84,9.6,3.7,2.86,4);
    for(const s of [-1,1]){
      shrine.box(18*s,-1,10,12,-16,21,ivory);shrine.roof(18*s,-1,14,14,5);
    }
    const pavilion=site('武嶺觀景臺',holes[0].at(25,-30),18);
    pavilion.box(0,0,24,12,-12,14,0x8a8581);
    for(const a of [-10,0,10])pavilion.box(a,0,.8,.8,2,4,0x5e5449);
    pavilion.box(0,0,25,13,6,.49,slate);
    pavilion.plaque(-12.17,0,10,1.68,3.73,0,true);pavilion.plaque(0,6.44,13,2,4,0);
    for(const code of [2,3,5,7]){
      const h=holes[({2:3,3:17,5:26,7:33})[code]],sign=site('沿線指示牌',h.at(h.length-17,-31),5);
      sign.plaque(0,0,8,1,3,code);
      for(const side of [-1,1])sign.box(side*3.8,0,.19,.31,-5,9.2,slate);
    }
  }
  addEastAsianLandmarks(course,site);
  atlanticSites(course,site);
  heritageSites(course,site);
  return reserves;
}
