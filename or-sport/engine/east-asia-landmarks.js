import {project} from './world-sites.js?v=190';
import {segmentDistance} from './tokyo-field.js?v=190';

const vermilion=0xab3726, slate=0x333b42, stone=0xd1c3ab, gold=0xe3ad54, dark=0x403933;

export function addEastAsianLandmarks(course, site, tower) {
  const {id,holes}=course;
  const [x,z]=holes[0].tee, [endX,endZ]=holes.at(-1).cup;
  function clear(point,margin){
    return holes.every(h=>h.path.slice(1).every((p,i)=>
      segmentDistance(...point,...h.path[i],...p)>Math.min(h.width,14)+margin));
  }
  if(id==='ginza'){
    const university=holes.find(h=>h.name.endsWith('東京大學')).cup;
    const delta=[[-59,36],[7,48],[36,55],[-89,-49],[56,-49],[-85,58]]
      .map(([x,z])=>[university[0]+x,university[1]+z]).find(p=>clear(p,29));
    const hall=site('東京大學安田講堂',delta||[university[0],university[1]+65],37);
    hall.box(0,0,48,27,-4,19,0x87483e);
    for(const side of [-1,1]){
      hall.box(side*19.1,1,12,28,-4,23,0x9a5446);
      hall.box(side*22.4,14.23,1.2,1.2,1,20,stone);
      for(let i=0;i<5;i++){
        const u=side*(5+i*3.7);
        hall.box(u,13.7,1.7,.29,5,10,slate);
        hall.oval(u,13.91,15.07,.86,.18,.95,slate);
        hall.box(u,14,2.16,.14,3.2,.26,stone);
      }
    }
    hall.box(0,2,15,19,12,25,0x995447);
    hall.box(0,2,15.6,19.3,36,1.3,stone);
    for(let i=0;i<5;i++)hall.box(0,2,14-i*2.55,17-i*2.8,37+i*.94,.96,slate);
    hall.oval(0,11.54,30,2.8,.18,2.8,stone);
    hall.box(0,11.73,.15,.13,30,1.8,slate);
    hall.box(.65,11.74,1.24,.13,30.23,.14,slate);
    hall.box(0,13.55,9,1,1,5.8,0x59382e);
    hall.plaque(0,14.1,9,11,2.7,8);
    const gate=site('東京大學赤門',holes.find(h=>h.name.startsWith('東京大學')).at(70,-29),20);
    for(const a of [-8,-4.5,4.5,8]){
      gate.drum(a,0,.68,-4,10.1,vermilion);
      gate.box(a,0,2.2,2.1,-.25,1.7,stone);
    }
    gate.box(0,0,18.2,1.6,5.7,1.8,vermilion);
    gate.roof(0,0,21,8,7.3,slate);
    const asakusa=holes.find(h=>h.name.endsWith('淺草寺')).cup;
    const temple=site('淺草寺本堂',[asakusa[0]+21,asakusa[1]-42],36);
    temple.box(0,0,42,33,-4,5,stone);
    temple.box(0,0,37,29,1,11,0xbb4c34);
    temple.roof(0,0,43,34,12,slate);
    temple.roof(0,-1,28,22,16.4,slate);
    for(const a of [-14,-10,-5,5,10,14]){
      temple.drum(a,15.6,.55,1,10.8,vermilion);
      temple.box(a,14.58,2.65,.18,3,7.6,dark);
    }
    temple.plaque(0,15.19,7.6,7.5,2.4,9);
    const lantern=site('淺草寺雷門',holes.find(h=>h.name.startsWith('淺草寺')).at(39,19),20);
    lantern.roof(0,0,16,9,6.4,slate);
    for(const a of [-5.6,5.6]){
      lantern.box(a,0,3.2,6.7,-2.2,8.8,vermilion);
      lantern.box(a,0,3.6,7.1,-.2,1.3,stone);
    }
    lantern.box(0,0,10,4.4,5.5,1,0xa12824);
    lantern.oval(0,1.9,3.9,1.32,.85,1.67,0xc23028);
    for(const y of [2.38,5.37])lantern.drum(0,1.9,.8,y,.25,0x27242b);
    lantern.plaque(0,2.71,1.04,3.2,1.46,9);
    const pagoda=site('淺草寺五重塔',[asakusa[0]-42,asakusa[1]-40],16);
    for(let i=0;i<5;i++){
      const w=13-i*1.32;
      pagoda.box(0,0,w,w,i*6-3,8,vermilion);
      pagoda.roof(0,0,w+5,w+5,i*6+5,slate);
    }
    pagoda.drum(0,0,.18,32,9,gold);
    for(let i=0;i<7;i++)pagoda.drum(0,0,.84-i*.074,33+i*.88,.28,gold);
  }
  if(id==='shanghai'){
    for(let i=0;i<8;i++){
      const p=holes[0].at(29+i*22,-33+3*Math.sin(i)),h=17+4*(i%3);
      const palace=site('外灘歷史建築',p,16);
      palace.box(0,0,25,22,-3,h+3,0xab9582);
      palace.box(0,0,25.8,22.6,h,.86,stone);
      palace.box(0,0,24,21,4,1.23,stone);
      for(let floor=1;floor<=4;floor++){
        const level=3+(h-4)*floor/5;
        palace.box(0,0,25.25,22.26,level,.44,0xcbb8a0);
        for(let j=0;j<5;j++)for(const side of [-1,1]){
          const b=(j-2)*3.6;
          palace.box(side*12.59,b,.22,1.68,level+.43,1.83,0x535966);
          palace.box(side*12.78,b,.31,2.12,level+.18,.20,0xd6c4ab);
        }
      }
      for(let j=0;j<6;j++){
        const u=(j-2.5)*3.8;
        for(const side of [-1,1]){
          palace.box(u,side*11.06,1.92,.19,4.5,h-6.5,slate);
          palace.box(u-1.25,side*11.28,.46,.39,1.1,h-1.1,stone);
          palace.oval(u,side*11.18,h-2.44,.98,.13,1.23,slate);
        }
      }
      if(i===1){
        palace.box(0,0,9,8,h,13,stone);
        palace.drum(0,0,3.5,h+12.7,6,0x4b7466);
        palace.oval(0,0,h+18.6,3.54,3.54,2.4,0x4b7466);
        palace.drum(0,0,.18,h+20.75,4,gold);
      }
      if(i===3){
        palace.box(0,0,10,9,h,25,0xb6a38b);
        for(const side of [-1,1]){
          palace.oval(0,side*4.62,h+20.5,3.25,.17,3.25,0xe4d6bc);
          palace.box(0,side*4.8,.12,.13,h+20.4,2.4,slate);
          palace.box(1,side*4.8,1.9,.13,h+20.4,.14,slate);
        }
        palace.box(0,0,12,11,h+25,2.4,stone);
        palace.roof(0,0,11,9,h+27.4,slate);
      }
    }
    const pearl=site('東方明珠',project(course,31.23972,121.49530),36);
    for(const a of [-9,0,9])pearl.drum(a,0,3.1,-4,111,stone);
    pearl.drum(0,0,6.7,23,187,stone);
    pearl.oval(0,0,64,20,20,18,0x9d4e6b);
    pearl.oval(0,0,145,16,16,14,0xa25571);
    pearl.oval(0,0,200,7.7,7.7,7.6,0xb56b83);
    pearl.drum(0,0,.82,200,39,0xda6e69);
    tower('浦東上海中心',project(course,31.23354,121.50154),27,25,345,4);
    const temple=site('靜安寺',[endX-32,endZ-29],32);
    temple.box(0,0,34,25,-3,6,0xb99f76);
    temple.box(0,0,29,20,3,10,0xcac3a2);
    temple.roof(0,0,37,27,13,0x917143);
    temple.roof(0,0,28,19,17,0xa28246);
    temple.roof(0,0,18,11,21,0xa98546);
    temple.plaque(0,11.14,9,9.2,2.7,7);
    for(let i=-3;i<=3;i++)temple.drum(i*4,11,.7,3,10.9,vermilion);
    for(let k=0;k<8;k++)temple.box(0,13+k*.7,15,.78,0,2.91-k*.32,stone);
    for(let i=0;i<13;i++){
      const h=holes[3],d=28+i*14;
      const p=[-37,37,-52,52].map(s=>h.at(d,s)).find(p=>clear(p,9));
      if(!p)continue;
      const shop=site('上海石庫門街屋',p,9);
      shop.box(0,0,13,12,-4,15, i%2?0x7e7165:0x8e6256);
      shop.box(0,6.09,4,.18,-.2,5,stone);
      shop.box(0,6.22,2.9,.18,.1,4.3,dark);
      shop.plaque(0,6.38,6.9,5.12,1.62,3+i%3);
    }
  }
  if(id==='kyoto'){
    const shrine=site('伏見稻荷大社樓門',[x-29,z-4],26);
    shrine.box(0,0,21,15,-3,8,stone);
    shrine.box(0,0,19,13,4,5,vermilion);
    shrine.roof(0,0,26,19,9,slate);
    shrine.roof(0,0,20,14,13,slate);
    shrine.plaque(0,7.06,7.8,6.33,2.2,0);
    for(const u of [-8,-4.1,4.1,8])shrine.drum(u,7,.64,0,10,vermilion);
    for(let i=0;i<34;i++){
      const gate=site('千本鳥居',holes[0].at(16+i*3.4,-17-3*Math.sin(i*.11)),4);
      const w=4.6+.6*Math.cos(i*.18);
      for(const side of [-1,1]){
        gate.drum(side*w/2,0,.22,-.8,5,vermilion);
        gate.drum(side*w/2,0,.27,-.4,1.35,dark);
      }
      gate.box(0,0,w+1.4,.67,4.02,.32,vermilion);
      gate.box(0,0,w+1.8,.79,4.34,.27,slate);
      gate.box(0,0,w+1.12,.27,3.24,.26,vermilion);
      if(i%7===0)gate.plaque(0,.4,.7,3.44,.61,0);
    }
    const sun=site('萬博紀念公園太陽之塔',[endX-43,endZ-18],28);
    const white=0xede7d6;
    sun.oval(0,0,24,10,9,29,white);
    sun.oval(-12,0,35,16,5,8,white);
    sun.oval(12,0,35,16,5,8,white);
    sun.oval(0,0,52,6,5.5,17.5,white);
    sun.oval(0,5,64,7.9,1.35,7.9,gold);
    sun.oval(0,8.05,43,5.6,.8,5.2,white);
    sun.oval(-2.45,8.76,44.3,.98,.48,.61,slate);
    sun.oval(2.45,8.76,44.3,.98,.48,.61,slate);
    for(let i=0;i<12;i++){
      const u=Math.sin(.85*i)*2.3;
      sun.box(u,8.8,2.4,.99,17+i*1.65,1.9,vermilion);
    }
    sun.plaque(0,11,9,1.5,2.3,7);
    const museumOrigin=[[30,58],[-39,54],[45,-51]].map(([x,z])=>[endX+x,endZ+z]).find(p=>clear(p,27));
    if(museumOrigin){
      const expo=site('萬博紀念館',[...museumOrigin],31);
      expo.box(0,0,35,26,-3,11,0xb35238);
      expo.box(0,0,34,26,8,.83,0x60564d);
      expo.box(0,12.6,29,1.3,1.2,5.7,0x394653);
      expo.box(0,13.8,34,4.4,6.9,.63,0xb87e58);
      for(let i=0;i<8;i++)expo.box((i-3.5)*4,15.4,.51,.54,-1,8.5,0xddd2c0);
      expo.plaque(0,13.4,17,7.62,2.24,6);
    }
  }
  if(id==='nanjing'){
    const palace=site('原中華民國總統府',[x-31,z-1],31);
    palace.box(0,0,46,18,-3,18,0x9a9290);
    palace.box(0,0,48,19,14.8,2.3,stone);
    palace.box(0,0,15,19.6,0,21,0xaaa198);
    palace.box(0,0,15.9,20,20.7,2.25,stone);
    palace.plaque(0,10.14,9,13.1,3.1,0);
    for(const a of [-20,-14,-8,8,14,20]){
      palace.box(a,9.1,3.4,.2,6,5,slate);
      palace.box(a,9.29,3.7,.33,5.65,.3,stone);
    }
    const garden=holes.find(h=>h.name.startsWith('南京中山植物園'));
    const pavilion=site('中山植物園',[garden.tee[0]+25,garden.tee[1]-20],20);
    pavilion.box(0,0,23,13,-4,5,stone);
    for(const a of [-10,-4,4,10])for(const side of [-1,1])pavilion.drum(a,side*5,.32,1,6,vermilion);
    pavilion.roof(0,0,26,16,7,0x4c6547);
    pavilion.plaque(0,8,9,4.25,2.35,4);
    const sacred=holes.at(-1);
    for(let i=0;i<12;i++)for(const side of [-1,1]){
      const statue=site('明孝陵石象路石獸',sacred.at(sacred.length-37-10*i,side*(sacred.width+5)),4);
      statue.box(0,0,4,5,-.44,1,stone);
      statue.oval(0,0,2,1.18,1.6,1.85,0x878678);
      statue.oval(0,1.19,2.4,.91,.96,.87,0x969284);
      if(i<5){
        for(const e of [-1,1])statue.oval(.83*e,1.04,2.35,.39,.48,.84,0x8b887d);
        statue.oval(0,2.12,1.72,.27,.3,1.05,0x8e8b7f);
      }
      for(const a of [-.59,.59])for(const b of [-.82,.72])statue.drum(a,b,.26,.54,1.28,0x7c7b70);
    }
  }
}
