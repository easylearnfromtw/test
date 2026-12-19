import {inside,segmentDistance} from './tokyo-field.js?v=191';

export const hasCityDetail=course=>course.id==='shanghai'||course.id==='nanjing';
export function streetCourse(course,hole){
  if(course.id==='shanghai')return hole===0||hole===2||hole===3?2:1;
  if(course.id==='nanjing'&&hole<3)return 1;
  return 0;
}
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));

export function neighbourhood(course,x,z){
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
  if(historic||use===6){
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
  if(use===5&&material!==3){storeys=Math.min(5,storeys);style=3}
  if(material===1)style=1;
  if(material===2)style=0;
  if(material===3)style=height>74?4:2;
  const densityScale=shanghai?.86:1;
  const h=height>2.5?height:Math.max(2.8,(levels||storeys)*3.25*densityScale);
  if(h>59&&style===1&&!historic)style=6;
  const palette=[0xc0b6a9,0x9d8170,0x7c8e96,0xbcac97,0x718695,0xa49986,0xc3beb1,0x918f86];
  const roofs=[0xa79c8a,0x655e56,0x637478,0x968f85,0x53666c,0x857f6f,0x8e8d81,0x7f8077];
  return {
    style,height:h,wallColor:palette[style],roofColor:roofs[style],
    storefront:use===1||!use&&area!=='garden'&&radius>8&&style!==4&&seed>.33,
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
