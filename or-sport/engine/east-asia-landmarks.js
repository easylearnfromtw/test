import {project} from './world-sites.js?v=191';
import {segmentDistance} from './tokyo-field.js?v=191';

const vermilion=0xab3726, slate=0x333b42, stone=0xd1c3ab, gold=0xe3ad54, dark=0x403933;

export function addEastAsianLandmarks(course, site) {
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
    // The river-facing elevation uses separate masonry courses,
    // carved surrounds, shadowed window bays and roof profiles.
    const frontage=[
      ['外灘和平飯店',52,31,31,22,0xb4a490,'pyramid'],
      ['外灘沿江街屋',82,23,22,16,0xa3917d,'flat'],
      ['外灘海關大樓',112,36,29,25,0xb7a891,'clock'],
      ['外灘匯豐銀行大樓',149,37,32,25.5,0xc3b5a1,'dome'],
      ['外灘日清大樓',183,24,21,20,0xa79783,'mansard'],
      ['外灘三號',212,27,24,18,0xa98b77,'mansard']
    ];
    for(const [name,along,w,d,h,tone,roofType] of frontage){
      const place=holes[0].at(along,-36-(w-25)*.4);
      if(!clear(place,Math.hypot(w,d)*.35))continue;
      // At this bend the Bund faces east, toward Pudong.
      const building=site(name,place,Math.hypot(w,d)*.51);
      const x=w*.5,bay=5,n=Math.floor(d/bay);
      building.box(0,0,w,d,-3,h+3,null,{style:0,wallColor:tone,levelScale:.77});
      building.box(0,0,w+.55,d+.55,0,1.15,0x9f9584);
      building.box(0,0,w+.58,d+.48,5,.58,0xd0c1a8);
      building.box(0,0,w+.88,d+.73,h-1.19,.18,0x8e8272);
      building.box(0,0,w+1.2,d+.94,h-.78,.58,0xd4c6b0);
      building.box(0,0,w-.51,d-.38,h-.15,.62,0xa89c87);
      for(let floor=0;floor<Math.min(5,Math.floor((h-4)/3.8));floor++){
        const y=3.3+floor*3.76,stained=floor%2?0x5f6969:0x4b5b60;
        for(let j=0;j<n;j++){
          const b=(j-(n-1)*.5)*bay,width=floor===0?2.7:2.28;
          building.box(x+.08,b,.24,width+1.05,y-.27,2.88,0xcebfaa);
          building.box(x+.23,b,.16,width,y+.02,2.19,stained);
          if(floor===0)building.oval(x+.18,b,y+2.2,.11,width*.50,width*.34,stained);
          building.box(x+.32,b,.18,width+1.06,y-.19,.18,0xdfd1bd);
          building.box(x+.35,b,.12,.096,y+.08,1.99,0x999589);
          if(floor===1&&j%2===0){
            building.box(x+.45,b,1.08,width+1.2,y-.26,.21,0xb6ab98);
            building.box(x+.94,b,.15,width+1.2,y+.36,.135,0x827968);
            for(const side of [-1,1])building.box(x+.94,b+side*(width*.5+.54),.14,.14,y-.07,.57,0x827968);
          }
        }
      }
      for(let j=0;j<=n;j++){
        const b=(j-n*.5)*bay;
        if(j%2===0||roofType==='clock'||roofType==='dome'){
          building.box(x+.37,b,.73,.54,1.25,h-2.7,0xc8baa4);
          building.box(x+.39,b,.92,.77,1.19,.43,0xc0b29d);
          building.box(x+.41,b,.91,.76,h-1.98,.51,0xd8cab6);
        }
      }
      if(roofType==='clock'){
        building.box(x-10,0,9.6,10.1,h-1,17.8,0xb7a994);
        building.box(x-10,0,10.3,10.8,h+15.8,1.22,0xccbda7);
        building.box(x-10,0,7.8,8.0,h+17.1,2.3,0x6d6b66);
        for(const side of [-1,1]){
          const a=x-10+side*4.9;
          building.oval(a,0,h+12.39,.12,2.24,2.24,0x423f39);
          building.oval(a+.15*side,0,h+12.39,.09,1.91,1.91,0xe4dac7);
          building.box(a+.25*side,0,.11,.079,h+12.32,1.58,0x363c3d);
          building.box(a+.25*side,.53,.11,.99,h+12.29,.095,0x363c3d);
        }
      }else if(roofType==='dome'){
        building.drum(x-9,0,5.65,h+.13,2.8,0xbeb09b);
        building.oval(x-9,0,h+3.15,5.2,5.2,4.5,0x578278);
        building.drum(x-9,0,.19,h+7.2,1.4,0x7b7666);
      }else if(roofType==='pyramid'||roofType==='mansard'){
        const n=roofType==='pyramid'?14:5,height=roofType==='pyramid'?10.5:2.7;
        for(let i=0;i<n;i++){
          const u=i/n;
          building.box(x-6,0,(roofType==='pyramid'?13:21)*(1-.89*u),d*.72*(1-.9*u),
            h+.1+height*u,height/n+.025,roofType==='pyramid'?0x59786a:0x5d6362);
        }
        if(roofType==='pyramid')building.drum(x-6,0,.23,h+height,2,0xa89b7b);
      }
    }
    const pearl=site('東方明珠',project(course,31.23972,121.49530),36);
    for(const a of [-9,0,9])pearl.drum(a,0,3.1,-4,111,stone);
    pearl.drum(0,0,6.7,23,187,stone);
    pearl.oval(0,0,64,20,20,18,0x9d4e6b);
    pearl.oval(0,0,145,16,16,14,0xa25571);
    pearl.oval(0,0,200,7.7,7.7,7.6,0xb56b83);
    pearl.drum(0,0,.82,200,39,0xda6e69);
    // These three separate silhouettes anchor the view across Huangpu.
    const spiral=site('浦東上海中心',project(course,31.23559,121.50148),26);
    for(let i=0;i<25;i++){
      const t=i/25,size=33*(1-.38*t),angle=t*1.84;
      spiral.rotated(-2*t,1.3*t,size,size*.86,-4+i*14.4,14.48,angle,null,
        {style:4,wallColor:0x9aafba,levelScale:.82});
    }
    const swfc=site('上海環球金融中心',project(course,31.23657,121.50311),32);
    for(let i=0;i<17;i++){
      const t=i/17,d=29-i*.69,w=33-i*.93,y=-4+i*15.4;
      swfc.box(0,0,w,d,y,15.46,null,{style:4,wallColor:0x8e9ea7});
    }
    // The upper aperture is open between the shaft and the header.
    for(const side of [-1,1])swfc.box(side*6.7,0,3.0,13.8,258,21.4,0x7b919b);
    swfc.box(0,0,16.6,13.8,276,10.1,0x9aaeb5);
    const jinmao=site('金茂大廈',project(course,31.23715,121.50144),18);
    for(let i=0;i<13;i++){
      const d=25*(1-i*.053),y=-3+i*18;
      jinmao.box(0,0,d,d,y,17.9,null,{style:2,wallColor:0x8e9ba0});
      jinmao.box(0,0,d+.64,d+.64,y+17.6,.7,0xacaaa6);
    }
    jinmao.drum(0,0,.58,231,12.2,0x8a9192);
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
      shop.box(0,0,13,12,-4,15,null,{style:1,wallColor:i%2?0xad9581:0xb28b76,storefront:true,levelScale:.75});
      shop.box(0,0,13.2,12.3,10.8,.58,0x6c6460);
      shop.box(0,0,13.3,12.1,7.09,.25,0xd2c1ab);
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
    const sun=site('萬博紀念公園太陽之塔',project(course,34.809595,135.5323976),28);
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
    {
      const expo=site('萬博紀念館',project(course,34.8097563,135.5352066),31);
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
    const grey=0x9b9991,white=0xc3bfb2,roof=0x514a42;
    for(const side of [-1,1]){
      palace.box(side*15.3,0,15.6,17,-3,15.7,null,{style:0,wallColor:grey,levelScale:.83});
      palace.box(side*15.3,0,16.1,17.4,12.5,.47,white);
      palace.box(side*15.3,-.2,14.5,15.85,13.4,1.2,roof);
      for(const i of [-1,0,1]){
        const u=side*15.3+i*4.16;
        palace.box(u,8.55,2.14,.14,4.45,3.01,0x485552);
        palace.box(u,8.75,2.67,.31,4.08,.22,white);
        palace.box(u,8.61,.155,.18,4.45,2.98,0xacac9c);
        palace.box(u,8.58,2.20,.13,4.46,1.46,0x7f8477);
        palace.box(u,8.64,2.27,.16,8.47,2.45,0x565d54);
        palace.oval(u,8.56,10.9,1.16,.11,.72,0x565d54);
      }
    }
    // The three entrance bays have real gaps below the lintels.
    for(const u of [-6.9,-2.35,2.35,6.9]){
      palace.box(u,1,2.05,16,-3,11.1,grey);
      palace.box(u,9.4,2.34,.84,.14,7.43,white);
      palace.box(u,9.82,2.52,.69,.12,.74,0xb0aba0);
      palace.box(u,9.70,2.48,.95,6.85,.57,white);
    }
    palace.box(0,0,15.8,17.6,7.1,9.8,null,{style:0,wallColor:0xb1ac9c,levelScale:.88});
    palace.box(0,0,16.6,18,15.9,1.14,white);
    palace.box(0,0,15.5,17.1,16.94,.74,roof);
    palace.box(0,0,9.9,15.8,17.63,.83,0x71695c);
    palace.box(0,.3,6.4,13.5,18.38,.72,roof);
    palace.plaque(0,8.96,6.75,12.18,2.23,0);
    for(let u=-3;u<=3;u++){
      const a=u*1.04;
      palace.box(a,8.94,.46,.15,8.78,2.32,0x4e5450);
      palace.box(a,9.05,.59,.17,8.69,.10,white);
    }
    for(let j=0;j<4;j++)palace.box(0,9.6+j*.37,16+j*.19,.41,.03,.61-j*.125,0xaaa493);
    const gateEnd=holes[2].cup;
    const gatePos=[[-36,-31],[35,31],[36,-33],[-40,21]].map(([a,b])=>[gateEnd[0]+a,gateEnd[1]+b]).find(p=>clear(p,20));
    if(gatePos){
      const gate=site('南京中山門',gatePos,24);
      for(const u of [-13,-4.3,4.3,13]){
        gate.box(u,0,4.1,12,-3,12.7,null,{style:1,wallColor:0x8d8a7e,levelScale:.83});
      }
      gate.box(0,0,31.2,14,6.8,4.45,null,{style:1,wallColor:0x8a887d});
      gate.box(0,0,31.8,14.7,11.07,.60,0xa7a499);
      for(const side of [-1,1])for(let k=-9;k<=9;k++){
        gate.box(k*1.62,side*7.12,1.02,.52,11.64,1.16,0xa49e91);
      }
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
