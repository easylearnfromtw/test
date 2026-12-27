import {inside,segmentDistance} from './tokyo-field.js?v=191';

export const hasCityDetail=course=>course.voyage||course.heritageCity||course.usCity||course.id==='shanghai'||course.id==='nanjing';
export function streetCourse(course,hole){
  if(course.paving)return course.paving[hole];
  if(course.id==='colosseum')return [0,5,6,9,10,15,17].includes(hole)?0:2;
  if(course.id==='etoile')return [4,5,6,16,17].includes(hole)?0:1;
  if(course.id==='pyramid')return [0,1,2,3,5,12,13,16,17].includes(hole)?0:2;
  if(course.id==='forbidden')return hole<6||hole>=13?2:0;
  if(course.id==='newyork')return [0,1,7,9,10,17].includes(hole)?0:hole===4||hole===5?2:1;
  if(course.id==='detroit')return hole<3||hole===19?0:hole>=4&&hole<=8?2:1;
  if(course.id==='shanghai')return hole===0||hole===2||hole===3?2:1;
  if(course.id==='nanjing'&&hole<3)return 1;
  return 0;
}
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));

export function neighbourhood(course,x,z){
  if(course.id==='miami')return x>2200?'deco':x< -2100?'brickell':'islands';
  if(course.id==='tainan')return x<0?'anping':z>800?'garden':'fucheng';
  if(course.id==='kaohsiung')return z< -2700?'garden':x< -400?'harbour':'portcity';
  if(course.id==='chongqing')return x>1000&&z<230?'yuzhong':'hills';
  if(course.id==='london')return x< -2050&&z<460&&z> -170?'garden':x> -35?'city':'westminster';
  if(course.id==='capetown')return z< -3190?'waterfront':z< -1150&&x>670?'bowl':z< -1540?'bokaap':'garden';
  if(course.id==='lasvegas')return Math.abs(x+530-Math.max(0,280-z)*.45)<420?'strip':'valley';
  if(course.id==='macau')return z>1930?'cotai':z>0?'taipa':x< -1140&&z< -2300?'senado':'praia';
  if(course.heritageCity)return course.style;
  if(course.id==='newyork')return z< -1570?'garden':z<700?'midtown':z<3800?'downtown':'financial';
  if(course.id==='detroit')return x>1300?'garden':x< -3200?'corktown':'motor';
  if(course.id==='shanghai'){
    if(x>1370)return 'pudong';
    if(x>810&&z<340)return 'bund';
    if(x< -690)return 'jingan';
    if(z>210)return 'lanes';
    return 'shopping';
  }
  if(x>955&&z<280)return 'garden';
  if(x>105)return 'gate';
  if(x< -1940&&Math.abs(z)<610)return 'republic';
  return 'avenue';
}

// Untagged OSM heights are inferred by building type and district.
// Tagged heights and storey counts always take precedence.
export function cityLot(course,x,z,radius,height,tags=[],seed){
  const [use=0,levels=0,historic=0,material=0,pitched=0]=tags;
  const area=neighbourhood(course,x,z),shanghai=course.id==='shanghai';
  let storeys,style;
  if(course.voyage){
    const tower=height>42||levels>12;
    if(course.id==='london'){
      storeys=area==='city'&&radius>18?5+Math.floor(seed*6):3+Math.floor(seed*3);
      style=tower?4:area==='city'&&seed>.68?2:seed>.57?1:0;
    }else if(course.id==='capetown'){
      storeys=area==='bowl'?4+Math.floor(seed*7):area==='waterfront'&&radius>19?4:1+Math.round(seed);
      style=tower?2:area==='bokaap'?3:seed>.64?1:7;
    }else if(course.id==='lasvegas'){
      storeys=area==='strip'&&radius>28?3+Math.floor(seed*3):1+Math.round(seed);
      style=tower?seed>.44?4:2:radius>30?0:seed>.7?5:7;
    }else if(course.id==='miami'){
      storeys=area==='brickell'?clamp(radius*.33+seed*12,6,30):area==='islands'?2:2+Math.floor(seed*4);
      style=tower?seed>.41?4:6:area==='deco'?3:7;
    }else if(course.id==='tainan'||course.id==='kaohsiung'){
      storeys=area==='portcity'?3+Math.round(seed*8):area==='harbour'?3:2+Math.floor(seed*3);
      style=tower?4:area==='anping'&&seed<.56?1:seed>.74?3:6;
    }else if(course.id==='chongqing'){
      storeys=area==='yuzhong'?clamp(radius*.43+seed*19,6,34):4+Math.round(seed*11);
      style=tower||radius>26?seed>.53?2:4:seed>.47?6:7;
    }else{
      storeys=area==='senado'?2+Math.floor(seed*4):area==='cotai'?4:4+Math.floor(seed*9);
      style=tower?seed>.42?4:6:area==='senado'?seed>.36?3:0:6;
    }
    if(historic||use===6){storeys=2;style=0}
  }else if(course.heritageCity){
    storeys=area==='beijing'?1+Math.floor(seed*3):area==='paris'?5+Math.floor(seed*3):3+Math.floor(seed*3);
    style=area==='beijing'?seed>.5?1:5:seed>.63?3:0;
    if(historic||use===6)style=0;
  }else if(course.usCity){
    const dense=area==='financial'||area==='midtown',loft=area==='corktown'||area==='downtown';
    storeys=dense?clamp(radius*.65+12*seed,5,39):area==='motor'?3+Math.floor(seed*9):loft?4+Math.floor(seed*4):2;
    if(historic||use===6)storeys=3;
    style=historic||use===6?0:loft||use===3?1:dense||height>50?(seed>.57?4:2):seed>.55?0:1;
  }else if(historic||use===6){
    storeys=2+Math.floor(seed*3);style=0;
  }else if(area==='pudong'){
    storeys=radius>26?clamp(9+radius*.46+15*seed,13,52):3+Math.floor(seed*6);
    style=seed>.58?4:seed<.22?7:2;
  }else if(area==='bund'){
    storeys=radius<9?2+Math.floor(3*seed):clamp(4+Math.floor(radius*.15+seed*2),4,11);
    style=use===1&&levels>=10?2:seed<.78?0:1;
  }else if(area==='garden'){
    storeys=1+Math.floor(seed*2);style=seed>.46?5:1;
  }else if(area==='republic'||area==='lanes'){
    storeys=clamp((radius<13?2:4)+Math.floor(seed*3),2,9);
    style=use===1&&radius>25?7:seed>.7?0:1;
  }else{
    storeys=radius<12?2+Math.floor(seed*4):clamp(4+Math.floor(radius*.27+seed*8),4,26);
    style=use===2?6:use===3?1:seed<.24?3:seed<.48?7:seed<.70?6:2;
  }
  if(use===3||pitched){storeys=Math.min(storeys,4);style=area==='garden'?5:1}
  if(use===4){storeys=radius>23?3:2;style=5}
  if(use===5&&material!==3&&!course.voyage){storeys=Math.min(5,storeys);style=3}
  if(material===1)style=1;
  if(material===2)style=0;
  if(material===3)style=height>74?4:2;
  const densityScale=shanghai?.86:1;
  const h=height>2.5?height:Math.max(2.8,(levels||storeys)*3.25*densityScale);
  if(h>59&&style===1&&!historic)style=6;
  const palette=[0xc0b6a9,0x9d8170,0x7c8e96,0xbcac97,0x718695,0xa49986,0xc3beb1,0x918f86];
  const roofs=[0xa79c8a,0x655e56,0x637478,0x968f85,0x53666c,0x857f6f,0x8e8d81,0x7f8077];
  if(course.id==='london'){
    palette[0]=0xe4d5ba;palette[1]=seed>.71?0xb56d51:0x9b735c;
    palette[2]=0x8ca4ae;roofs.fill(seed>.59?0x57606a:0x716e69);
  }
  if(course.id==='capetown'){
    palette[7]=0xe3d4bc;palette[1]=0xbf7961;palette[2]=0x96abad;
    if(area==='bokaap'&&h<16)palette[style]=[0xe58464,0xedb040,0x59bea7,0xc6a1c6,0x6eabc6,0xe8cf93][Math.floor(seed*6)];
    roofs[3]=0x986556;
  }
  if(course.id==='lasvegas'){
    palette[0]=0xf4dbb4;palette[7]=0xd8bb99;palette[2]=0xd2aa78;
    palette[4]=seed>.61?0x7699b3:0x839ba3;roofs[7]=0xbeaa99;
  }
  if(course.id==='macau'){
    palette[0]=0xffe0ae;palette[3]=seed>.60?0xffcc81:0xc2dfcc;
    palette[6]=seed>.62?0xdeb9a3:0xded7c0;palette[4]=area==='cotai'?0xc5a476:0x7c9da4;
    if(area==='senado'&&h<24)roofs.fill(0xb35e3b);
  }
  if(course.id==='miami'){
    palette[2]=0xaae1e2;palette[4]=0x87bac7;palette[7]=0xe8dad0;
    palette[3]=[0xffe1c8,0xffbdbb,0xa6dfd8,0xcbe0e9,0xf7f3db][Math.floor(seed*5)];
    roofs.fill(seed>.71?0xb79172:0xdacfbd);
  }
  if(course.id==='tainan'||course.id==='kaohsiung'){
    palette[1]=0xb77055;palette[3]=0xefe1c2;palette[6]=seed>.58?0xc1cebc:0xe0d0b5;
    if(h<20)roofs.fill(area==='anping'?0xa64e33:seed>.75?0x56867b:0x998c79);
  }
  if(course.id==='chongqing'){
    palette[4]=0x73879a;palette[2]=0x98a3a9;palette[6]=0xcdb79d;
    roofs.fill(0x63666d);
  }
  if(course.heritageCity){
    const paris=area==='paris',rome=area==='rome';
    palette[0]=paris?0xf9e5c8:rome?0xedbe89:0xc8a385;
    palette[3]=paris?0xe8d5b9:0xe7ab7f;
    roofs.fill(paris?0x677381:rome?0xab5b40:0x55524f);
  }
  if(course.usCity){
    palette[1]=course.id==='detroit'?0xa1654e:0xba8775;
    palette[2]=0x879dad;palette[4]=0x7992ab;
  }
  return {
    style,height:h,wallColor:palette[style],roofColor:roofs[style],
    storefront:area!=='beijing'&&(use===1||!use&&area!=='garden'&&radius>8&&style!==4&&seed>.33),
    levelScale:clamp(levels>0?h/(levels*3.25):densityScale,.62,1.35)
  };
}

function cross(a,b,x,z){
  return (b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);
}

// Use the polygon rather than its enclosing circle. Long blocks can sit
// close to a street without clipping the playable route.
export function overlapsCorridor(p,a,b,width){
  if(inside(p,...a)||inside(p,...b))return true;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const x=p[j],z=p[j+1],u=p[i],v=p[i+1];
    if(segmentDistance(x,z,...a,...b)<width||
       segmentDistance(a[0],a[1],x,z,u,v)<width||
       segmentDistance(b[0],b[1],x,z,u,v)<width)return true;
    if(cross(a,b,x,z)*cross(a,b,u,v)<0&&cross([x,z],[u,v],...a)*cross([x,z],[u,v],...b)<0)return true;
  }
  return false;
}
