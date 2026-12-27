import {buildSites} from './voyage-kit.js?v=210';
import {miamiLandmarks} from './miami-landmarks.js?v=210';
import {tainanLandmarks} from './tainan-landmarks.js?v=210';
import {kaohsiungLandmarks} from './kaohsiung-landmarks.js?v=210';
import {chongqingLandmarks} from './chongqing-landmarks.js?v=210';
import {londonLandmarks} from './london-landmarks.js?v=210';
import {capetownLandmarks} from './capetown-landmarks.js?v=210';
import {lasvegasLandmarks} from './lasvegas-landmarks.js?v=210';
import {macauLandmarks} from './macau-landmarks.js?v=210';
import {carveCanyon} from './giza-canyon.js?v=207';
import {gizaMonuments} from './giza.js?v=207';
import {riverfrontHouses} from './detroit-streets.js?v=205';
import {districtRoofs} from './district-roofs.js?v=202';
import {heritageStructures} from './heritage-landmarks.js?v=202';
import {atlanticStructures} from './atlantic-landmarks.js?v=201';
import {cityLot,hasCityDetail,neighbourhood,overlapsCorridor,streetCourse} from './city-districts.js?v=210';
import {coastSampler,riverSampler} from './hydrography.js?v=191';
import {bridgeRise,makeBridge} from './bridge.js?v=210';
import {makeBuddha} from './buddha.js?v=191';
import {sculptCollider} from './sculpt-collision.js?v=191';
import {addLandmarks} from './regional-landmarks.js?v=202';
import {noise, smooth} from './mountain-terrain.js?v=167';
import {marbleBelt,marbleExposure,marbleRelief} from './taroko-marble.js?v=195';
import {roofParapets,withRoofEdges} from './building-edges.js?v=197';
import {spatialGrid, polygonBounds, segmentDistance, traceWalls, inside, hash} from './tokyo-field.js?v=191';

const {abs, floor, round, min, max, hypot} = Math;
const mix = (a,b,t) => a+(b-a)*t;
const clamp = (x,lo,hi) => min(hi,max(lo,x));
const sea = 0;
const voyages={london:londonLandmarks,capetown:capetownLandmarks,lasvegas:lasvegasLandmarks,macau:macauLandmarks,
  miami:miamiLandmarks,tainan:tainanLandmarks,kaohsiung:kaohsiungLandmarks,chongqing:chongqingLandmarks};
const tileSize = 500;
const ellipse = (x,z,q) => hypot((x-q[0])/q[2],(z-q[1])/q[3]);

export async function loadRegion(id) {
  const folder = new URL(id==='ginza'?'../assets/tokyo/':'../assets/regions/'+id+'/',import.meta.url);
  const version=voyages[id]?210:id==='giza'?206:['colosseum','etoile','mutianyu','forbidden','pyramid'].includes(id)?201:['iceland','newyork','detroit'].includes(id)?200:id==='shanghai'||id==='nanjing'?194:191;
  const [geometry,dem] = await Promise.all([id==='ginza'?'streets.json':'street.json','elevation.bin'].map(async file => {
    const response = await fetch(new URL(file+'?v='+version,folder));
    if(!response.ok)throw new Error(file+' HTTP '+response.status);
    return file.endsWith('.json')?response.json():response.arrayBuffer();
  }));
  const heights = new Int16Array(dem);
  if(heights.length !== (geometry.nx+1)*(geometry.nz+1))throw new Error('Unexpected elevation raster size');
  return {...geometry,heights};
}

export function makeRegionalTerrain(course,data) {
  const {width,depth,holes,id}=course, {heights,nx,nz}=data;
  const left=-width/2, top=-depth/2;
  const [harbourX,harbourZ]=holes.at(-1)?.cup||[];
  const mountain=id==='taroko',iceland=id==='iceland',cityDetail=hasCityDetail(course);
  const city=course.urban||course.tokyo||id==='taipei';
  const coast=!city;
  const shoreline=data.coast?coastSampler(data.coast):null;
  const channel=data.river?riverSampler(data.river):null;
  const streetSolids=cityDetail?spatialGrid(48):null;
  const parks=spatialGrid(150),roadIndex=spatialGrid(128), playing=spatialGrid(250), water=spatialGrid(150), blocks=spatialGrid(48);

  // Detroit's height grid stores a binary river mask at 32 m spacing.
  // Filter the mask, without smoothing buildings, roads or the inland relief.
  const riverBank=id==='detroit'?new Float32Array(heights.length):null;
  if(riverBank){
    const kernel=[1,4,6,4,1];
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      let dry=0;
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
        if(heights[clamp(j+b,0,nz)*(nx+1)+clamp(i+a,0,nx)]>0)dry+=kernel[a+2]*kernel[b+2];
      }
      riverBank[j*(nx+1)+i]=dry/256;
    }
  }
  function elevation(x,z){
    const sx=clamp((x-left)/width,0,1)*nx, sz=clamp((z-top)/depth,0,1)*nz;
    const i=min(nx-1,floor(sx)),j=min(nz-1,floor(sz)),k=j*(nx+1)+i;
    const raw=mix(mix(heights[k],heights[k+1],sx-i),mix(heights[k+nx+1],heights[k+nx+2],sx-i),sz-j)*.25;
    if(riverBank){
      const v=riverBank;
      const bank=mix(mix(v[k],v[k+1],sx-i),mix(v[k+nx+1],v[k+nx+2],sx-i),sz-j);
      if(bank<.81){
        const quay=clamp((bank-.5)*9,-1.75,2);
        return mix(quay,raw,smooth(.68,.81,bank));
      }
    }
    // Correct the 45 m raster near seawalls. Urban DEMs include roof returns
    // where the promenade is only a few metres above high tide.
    if(id==='hongkong'){
      const d=x-harbourX,shore=z-harbourZ-27+.053*d+4*Math.sin(d/128);
      const blend=(1-smooth(470,760,abs(d)))*smooth(-165,-30,shore)*(1-smooth(500,680,shore));
      if(blend>0)return mix(raw,mix(4,-1.5,smooth(-6,5,shore)),blend);
    }
    return raw;
  }
  for(const p of data.parks||[])parks.add({...polygonBounds(p),p});
  for(const p of data.water)water.add({...polygonBounds(p),p});
  // The hotel lake sits above sea level, on a gently sloping desert floor.
  const lake=course.lake;
  const inLake=(x,z)=>lake&&abs(x-lake.x)<lake.rx&&abs(z-lake.z)<lake.rz;
  // The projected palace walls enclose pedestrian courts. Keep the mapped
  // paths and hard surface, excluding motor traffic and its street furniture.
  const court=id==='forbidden'&&holes.length?{
    x:holes[0].tee[0]-360,z:holes[0].tee[1]-535,w:720,d:918
  }:null;
  const inCourt=(x,z)=>!!court&&x>=court.x&&x<=court.x+court.w&&z>=court.z&&z<=court.z+court.d;
  const streetNames=data.city?.names??[];
  for(const [index,p] of data.roads.entries()){
    const b=polygonBounds(p,1),pad=p[0]/2+3,meta=data.city?.roads[index];
    // Geometry, width and mapped road class remain available to the
    // pavement painter, furniture placement and the playable surface.
    roadIndex.add({p,index,meta,name:streetNames[meta?.[2]],x0:b.x0-pad,z0:b.z0-pad,x1:b.x1+pad,z1:b.z1+pad});
  }
  function roadDistance(x,z,sidewalk=0){
    let d=Infinity;
    for(const {p} of roadIndex.near(x,z))for(let i=1;i<p.length-2;i+=2)
      d=min(d,segmentDistance(x,z,p[i],p[i+1],p[i+2],p[i+3])-p[0]*.5-sidewalk);
    return d;
  }
  // Route legs follow mapped streets where possible. On a mountain or a
  // headland the designer's control points instead skirt the ridge or shore.
  const lanes=[];
  const padIndex=spatialGrid(64);
  for(const [i,h] of holes.entries()){
    const [a,b]=h.tee,[x,z]=h.cup,dx=x-a,dz=z-b,L=hypot(dx,dz);
    const bridge=!!course.route[i][4],side=(i%2?1:-1);
    const edge=(u,k)=>[a+dx*u+dz/L*k,b+dz*u-dx/L*k];
    let bends=data.bends?.[i]||[];
    if(!bends.length){
      const reach=min(104,L*(mountain?.14:.104))*side;
      const turns=bridge?[[.55,reach*.19]]:i%3===0?[[.3,.91*reach],[.66,-reach*.64]]:
        i%3===1?[[.4,reach],[.65,reach*.82]]:[[.22,-reach*.58],[.69,reach]];
      bends=turns.map(q=>edge(...q));
    }
    h.path=[h.tee,...bends,h.cup];
    h.bridge=bridge;
    h.roadPlay=streetCourse(course,i);
    h.width=course.desert&&i===0?9:course.rampart?5:bridge?9:h.roadPlay?8+i%3:city?10+i%4:mountain?18+i%5:14+i%5;
    const legs=[];
    let length=0;
    for(let j=1;j<h.path.length;j++){
      const [a,b]=h.path[j-1],[x,z]=h.path[j],dx=x-a,dz=z-b,L=hypot(dx,dz);
      if(L<.1)continue;
      const leg={h,i,a,b,x,z,dx,dz,L,offset:length,bridge,
        x0:min(a,x)-106,x1:max(a,x)+106,z0:min(b,z)-106,z1:max(b,z)+106};
      playing.add(leg);lanes.push(leg);legs.push(leg);length+=L;
    }
    h.length=length;
    h.at=(d,offset=0)=>{
      const l=legs.find(l=>l.offset+l.L>=d)||legs.at(-1);
      const t=clamp((d-l.offset)/l.L,0,1);
      return [l.a+l.dx*t+l.dz/l.L*offset,l.b+l.dz*t-l.dx/l.L*offset];
    };
    h.traps=[];
    if(!bridge&&!h.roadPlay&&!course.rampart){
      for(let n=0;n<(city?1:2+i%3);n++){
        const t=(.85-.215*n+.036*Math.sin(i+n))*length;
        const p=h.at(t,side*(n%2?1:-1)*(h.width-2));
        h.traps.push([...p,5+(n+i)%5,4+n]);
      }
    }
    // Start with the measured end elevations. A flat 18 m green at each
    // end and two 34 m easing ramps consume 70 m of the effective run.
    const count=Math.ceil(length/56),grades=[],run=length-70;
    const ends=[max(4,elevation(a,b)),max(4,elevation(x,z))];
    for(let n=0;n<=count;n++){
      const t=n/count,raw=elevation(...h.at(length*t));
      const deck=mix(ends[0],ends[1],t)+Math.sin(Math.PI*t)*(bridge?bridgeRise(h):0);
      grades.push(bridge?deck:max(1.6,raw));
    }
    grades[0]=ends[0];grades[count]=ends[1];
    for(let iter=0;iter<4;iter++){
      const copy=grades.slice();
      for(let n=1;n<count;n++)grades[n]=copy[n]*.48+(copy[n-1]+copy[n+1])*.26;
    }
    // Keep a descent playable at a pass or a cliff while preserving the
    // elevations of both ends and the relief away from the landing strip.
    const start=grades[0],end=grades[count];
    const limit=max(mountain?.23:city?.104:.165,abs(end-start)/run+.023)*run/count;
    for(let n=1;n<count;n++){
      const reach=(count-n)*limit;
      grades[n]=clamp(grades[n],max(end-reach,grades[n-1]-limit),min(end+reach,grades[n-1]+limit));
    }
    // Ease high-frequency changes in grade without moving the endpoints.
    for(let j=0;j<2;j++){
      const sample=grades.slice();
      for(let n=1;n<count;n++)grades[n]=.56*sample[n]+.22*(sample[n-1]+sample[n+1]);
    }
    h.grades=grades;
    h.grade=d=>{
      const t=min(d,length-d);
      const along=t<18?0:t<52?(t-18)**2/68:t-35;
      const f=(d<length*.5?along/run:1-along/run)*count,k=min(count-1,floor(f));
      return mix(grades[k],grades[k+1],f-k);
    };
    h.boundary=course.rampart?85:bridge?110:mountain?290:city?185:225;
    for(const [x,z] of [h.cup,h.tee]){
      const y=max(4,elevation(x,z));
      padIndex.add({x,z,y,pin:x===h.cup[0]&&z===h.cup[1],x0:x-43,x1:x+43,z0:z-43,z1:z+43});
    }
  }
  function laneAt(x,z,index){
    let q,d=Infinity;
    for(const l of playing.near(x,z)){
      if(index!=null&&index!==l.i)continue;
      const t=clamp(((x-l.a)*l.dx+(z-l.b)*l.dz)/(l.L*l.L),0,1);
      const e=hypot(x-l.a-l.dx*t,z-l.b-l.dz*t);
      if(e<d){q={l,u:(l.offset+t*l.L)/l.h.length,d:e};d=e}
    }
    return q;
  }
  // Local plunge pool at Skógafoss, well above the sea-level water plane.
  function pool(x,z){return hypot((x+12496)/29,(z+7040)/24)}
  function profile(x,z,flow){
    let raw=elevation(x,z);
    const nearPier=id==='hongkong'&&abs(x-harbourX)<490&&z-harbourZ>-18&&z-harbourZ<530;
    if(shoreline&&!nearPier)raw=shoreline(x,z,raw);
    const wet=raw<=.2||(course.voyage||course.heritageCity||id==='shanghai'||raw<6)&&water.near(x,z).some(q=>inside(q.p,x,z));
    const grain=noise(x/37,z/41)*.9+noise(x/11,z/10)*.28;
    let y=wet?(lake?.level??sea)-1.2:raw+grain*(mountain?2.45:.7);
    if(inLake(x,z)){
      // Sample across the shoreline, including seams between water polygons.
      // The waterline then cuts through a sloping bank instead of alternating
      // between full-height terrace and lake bed at adjacent grid vertices.
      let coverage=0;
      for(let u=x-4;u<=x+4;u+=2)for(let v=z-4;v<=z+4;v+=2){
        if(water.near(u,v).some(q=>inside(q.p,u,v)))coverage++;
      }
      const shore=coverage/25;
      y=mix(raw+.5*grain,lake.level-2.5,shore);
    }
    if(course.desert){
      // Leeward dunes beyond the plateau. Fairways blend back to the surveyed grade below.
      const rim=smooth(0,470,max(-x-660,z-960,-z-370));
      const crest=Math.sin(x*.048+z*.024+noise(x/146,z/178)*2.5);
      y+=rim*(crest*(2.2+.85*crest)+noise(x/73,z/116)*3.7);
    }
    if(riverBank&&raw<1.9&&raw> -1.75)y=raw+grain*.12;
    const q=laneAt(x,z);
    const marble=mountain&&!wet?marbleBelt(x,z,y):0;
    if(iceland&&!wet){
      // Wind-scoured scree, with the lane grade blended back in below.
      const ridge=smooth(12,145,y);
      y+=ridge*(noise(x/114,z/82)*11+grain*2.7);
      if(abs(x+12496)<60)y=mix(30,y,smooth(1,1.75,pool(x,z)));
    }
    if(marble){
      const grade=(abs(elevation(x+20,z)-elevation(x-20,z))+abs(elevation(x,z+20)-elevation(x,z-20)))*.2;
      y+=marbleRelief(marble,x,y,z,grade);
    }
    if(id==='penghu'){
      const [a,b]=holes[0].tee;
      const shore=z-b-30-9*Math.sin((x-a)/55);
      if(shore>-32&&abs(x-a)<350)y=mix(y,max(-1.4,1.8-shore*.135),smooth(-32,1,shore)*(1-smooth(230,350,abs(x-a))));
    }
    if(channel){
      const carved=channel(x,z,flow,y);
      if(q){
        const margin=q.d-q.l.h.width;
        flow.bank=min(flow.bank,margin-5);
        y=mix(y,carved,smooth(0,8,margin));
      }else y=carved;
    }
    if(!q)return y;
    if(q.l.bridge&&q.l.h.name.endsWith('澎湖跨海大橋')){
      const along=min(q.u,1-q.u)*q.l.h.length;
      y=mix(y,-2,smooth(95,270,along)*(1-smooth(120,315,q.d)));
    }
    if(q.d>100)return y;
    const {l,u,d}=q;
    const {length}=l.h;
    const t=min(u,1-u)*length;
    const grade=l.h.grade(u*length);
    // Keep the actual bank below a suspended deck. Only the abutments
    // rise to meet it. Boats and shots can pass below a bridge.
    if(l.bridge&&t>20){
      const base=mix(min(y,grade-3.2),y,smooth(19,46,d));
      if(t>44)return base;
      y=base;
    }
    const gentle=l.bridge?0:smooth(24,76,t);
    const shaped=grade+gentle*(l.h.roadPlay?.045*grain:.3*grain+sinusoidal(u));
    // Use short fairway embankments on tidal flats and the bridge alignment.
    const width=course.rampart?66:l.bridge?22:wet?32:l.h.roadPlay?35:city?41:87;
    const bank=channel?1-smooth(-30,0,flow.bank):1;
    const transition=smooth(l.h.width+2,mix(l.h.width+4,width,bank),d);
    y=mix(shaped,y,l.bridge?max(transition,smooth(19,44,t)):transition);
    // A raised stone causeway stands proud of the mountainside.
    if(course.rampart)y-=6*(smooth(8,17,d)-smooth(19,54,d));
    for(const trap of l.h.traps){
      if(abs(x-trap[0])<trap[2]+2&&abs(z-trap[1])<trap[3]+2)y-=.48*(1-smooth(.3,1.15,ellipse(x,z,trap)));
    }
    for(const pad of padIndex.near(x,z)){
      y=mix(pad.y,y,smooth(17,28,hypot(x-pad.x,z-pad.z)));
    }
    return y;
  }
  function sinusoidal(u){return .45*Math.sin(u*18)}

  const countX=Math.ceil(width/tileSize),countZ=Math.ceil(depth/tileSize);
  const spanX=width/countX, spanZ=depth/countZ, tiles=[];
  for(let j=0;j<countZ;j++)for(let i=0;i<countX;i++){
    const x0=left+i*spanX,z0=top+j*spanZ,cx=x0+spanX/2,cz=z0+spanZ/2;
    let n=id==='capetown'?12:mountain||iceland||course.rampart||course.voyage?6:3;
    for(const l of lanes){
      const d=segmentDistance(cx,cz,l.a,l.b,l.x,l.z);
      if(d<900)n=max(n,16);
      if(d<395)n=max(n,course.rampart?96:48);
      if(min(hypot(cx-l.h.tee[0],cz-l.h.tee[1]),hypot(cx-l.h.cup[0],cz-l.h.cup[1]))<370)n=96;
    }
    if(lake&&abs(cx-lake.x)<spanX/2+lake.rx&&abs(cz-lake.z)<spanZ/2+lake.rz)n=96;
    if((riverBank||course.voyage&&!lake)&&n<48){
      // Keep the river's diagonal embankment smooth beyond the detailed lane.
      let wet=false,dry=false;
      for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){
        const y=elevation(x0+a*spanX/4,z0+b*spanZ/4);
        if(y<1.7)wet=true;
        if(y> -1.6)dry=true;
      }
      if(wet&&dry)n=riverBank?48:24;
    }
    // Every shared edge is sampled at the coarser tile's spacing.
    if(n===16)n=24;
    const step=spanX/n,stepZ=spanZ/n,values=new Float32Array((n+1)**2);
    const banks=channel?new Float32Array(values.length):null,flow={};
    for(let z=0;z<=n;z++)for(let x=0;x<=n;x++){
      const k=z*(n+1)+x;
      values[k]=profile(x0+x*step,z0+z*stepZ,flow);
      if(banks)banks[k]=flow.bank;
    }
    tiles.push({i,j,x0,z0,n,step,stepZ,values,banks});
  }
  function stitch(tile,other,start,stride){
    if(!other||other.n>=tile.n)return;
    const ratio=tile.n/other.n,v=tile.values;
    for(let k=0;k<tile.n;k+=ratio){
      const a=start+k*stride,b=a+ratio*stride;
      for(let m=1;m<ratio;m++){
        v[a+m*stride]=mix(v[a],v[b],m/ratio);
        if(tile.banks)tile.banks[a+m*stride]=mix(tile.banks[a],tile.banks[b],m/ratio);
      }
    }
  }
  for(const tile of tiles){
    const {i,j,n}=tile,k=j*countX+i;
    stitch(tile,i>0&&tiles[k-1],0,n+1);
    stitch(tile,i<countX-1&&tiles[k+1],n,n+1);
    stitch(tile,j>0&&tiles[k-countX],0,1);
    stitch(tile,j<countZ-1&&tiles[k+countX],n*(n+1),1);
  }
  function readTile(x,z,bank=false){
    const i=clamp(floor((x-left)/spanX),0,countX-1),j=clamp(floor((z-top)/spanZ),0,countZ-1);
    const {n,values,banks,x0,z0}=tiles[j*countX+i],v=bank?banks:values;
    const s=clamp((x-x0)/spanX,0,1)*n,t=clamp((z-z0)/spanZ,0,1)*n;
    const a=min(n-1,floor(s)),b=min(n-1,floor(t)),u=s-a,w=t-b,k=b*(n+1)+a;
    return u+w<=1?v[k]*(1-u-w)+v[k+1]*u+v[k+n+1]*w:
      v[k+n+2]*(u+w-1)+v[k+n+1]*(1-u)+v[k+1]*(1-w);
  }
  const ground=(x,z)=>readTile(x,z);
  function surface(x,z,y){
    const onTerrain=y!=null;
    y??=ground(x,z);
    if(padIndex.near(x,z).some(p=>p.pin&&hypot(p.x-x,p.z-z)<13))return 'green';
    const q=laneAt(x,z);
    if(q){
      const {l,d}=q;
      if(course.tokyo&&!l.i&&hypot(x-l.a,z-l.b)<23&&l.offset===0&&hypot(x-l.a,z-l.b)>6)return 'street';
      if(hypot(x-l.h.cup[0],z-l.h.cup[1])<13)return 'green';
      if(!(course.highTee&&l.i===0)&&hypot(x-l.h.tee[0],z-l.h.tee[1])<7)return 'tee';
      if(course.rampart&&d<l.h.width)return 'street';
      if(y>sea&&l.h.traps.some(trap=>ellipse(x,z,trap)<1))return 'sand';
      if(!onTerrain&&l.bridge&&d<l.h.width)return 'deck';
      if(y>sea&&d<l.h.width&&(!l.bridge||min(q.u,1-q.u)*l.h.length<25))return l.bridge?'deck':l.h.roadPlay||roadDistance(x,z)<0?'street':'fairway';
    }
    const bank=channel?readTile(x,z,true):-50;
    if(y<=sea||inLake(x,z)&&y<lake.level||bank>0||iceland&&pool(x,z)<1)return 'water';
    if(id==='penghu'&&hypot(x-holes[0].tee[0],z-holes[0].tee[1])<130)return 'sand';
    // South Beach dunes follow the bend east of Ocean Drive. The water
    // mask, green and mown line of play take precedence over dry sand.
    if(id==='miami'&&z> -1140&&z<1960&&x>3048-.17*z+.000055*z*z+5*noise(x/56,z/42))return 'sand';
    if(roadDistance(x,z,cityDetail?.9:0)<0)return 'street';
    if(course.desert)return 'sand';
    if(id==='capetown'&&y>135){
      const slope=abs(ground(x+5,z)-ground(x-5,z))+abs(ground(x,z+5)-ground(x,z-5));
      return slope>7.6||y>680&&slope>4?'rock':'deepRough';
    }
    if(iceland){
      if(y<4.1||y<29&&z>240&&x< -2000)return 'sand';
      if(y>370||abs(ground(x+6,z)-ground(x-6,z))+abs(ground(x,z+6)-ground(x,z-6))>5.4)return 'rock';
      return noise(x/151,z/110)>.12?'deepRough':'rough';
    }
    const marble=mountain?marbleBelt(x,z,y):0;
    const marbleGrade=marble?abs(ground(x+4,z)-ground(x-4,z))+abs(ground(x,z+4)-ground(x,z-4)):0;
    if(marbleExposure(marble,x,z,marbleGrade,bank)>.55)return 'rock';
    if(parks.near(x,z).some(p=>inside(p.p,x,z)))return 'deepRough';
    const patch=noise(x/77,z/59)+.22*noise(x/16,z/18);
    if(cityDetail&&neighbourhood(course,x,z)!=='garden')return 'rough';
    if(city)return 'rough';
    if(!mountain&&coast&&y<1.9)return id==='heping'?'rock':'sand';
    const grade=marble?marbleGrade:abs(ground(x+4,z)-ground(x-4,z))+abs(ground(x,z+4)-ground(x,z-4));
    if(grade>10+patch*4)return 'rock';
    if(y>2900)return patch>.31?'rock':'rough';
    return patch>.08?'jungle':patch>-.27?'deepRough':'rough';
  }

  function rectangle(x,z,w,d){return [x-w/2,z-d/2,x+w/2,z-d/2,x+w/2,z+d/2,x-w/2,z+d/2]}
  function addBuilding(lot,pitched=false){
    if(!pitched&&lot.top-lot.base>4&&min(lot.x1-lot.x0,lot.z1-lot.z0)>3){
      lot.parapets=roofParapets(lot,lot.top-lot.base>32?1.03:.74);
    }
    blocks.add(lot);
  }
  const roofs=course.heritageCity?districtRoofs(course):null;
  const structures=[];
  const sites=voyages[id]?buildSites(course,ground,structures,voyages[id]):[];
  const reserves=course.voyage?sites:holes.length?addLandmarks(course,ground,blocks,rectangle,structures):[];
  for(const [index,item] of data.blocks.entries()){
    const p=course.tokyo?item:item.slice(1),height=course.tokyo?0:item[0];
    const b=polygonBounds(p),x=(b.x0+b.x1)*.5,z=(b.z0+b.z1)*.5,q=laneAt(x,z);
    const radius=hypot(b.x1-b.x0,b.z1-b.z0)*.5;
    if(cityDetail){
      const paths=playing.range(b.x0-15,b.z0-15,b.x1+15,b.z1+15);
      if([...paths].some(l=>overlapsCorridor(p,[l.a,l.b],[l.x,l.z],l.h.width+1.6)))continue;
    }else if(q&&q.d<radius+max(15,q.l.h.width+1))continue;
    if(reserves.some(r=>hypot(r.x-x,r.z-z)<r.radius+radius))continue;
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<p.length;i+=2){
      const y=ground(p[i],p[i+1]);lo=min(lo,y);hi=max(hi,y);
    }
    if(lo<.1||hi-lo>19||channel&&readTile(x,z,true)>-15)continue;
    const k=hash(round(x*13),round(z*13));
    const rural=course.rampart||iceland||id==='hongkong'&&x<-12000||mountain||id==='penghu';
    const floors=iceland?1+.72*k:rural?2+2*k:city?clamp(4+radius*(.2+k*.5),3,44):id==='hongkong'?3+min(42,k*radius*.9):2+min(9,radius*k*.27);
    const local=cityDetail?cityLot(course,x,z,radius,height,data.city?.buildings[index],k):null;
    const palace=inCourt(x,z);
    if(palace){
      local.height=4.3+2.4*k;
      local.style=7;
      local.wallColor=0xf5e8dd;
      local.roofColor=k>.38?0xb87630:0x5e5a53;
      local.levelScale=(hi+local.height-lo+1)/3.20;
      local.storefront=false;
    }
    const top=hi+(local?.height??(height>3?height:floors*3.25));
    const roofColor=[0xf5f5ec,0xafd2d1,0xbfc1b7,0xa9b2b8,0xe1c1a1][floor(hash(round(z*31),round(x*37))*5)];
    if(iceland&&p.length===8&&radius>3&&radius<23){
      // Low corrugated roofs, inset along the shorter side of mapped cottages.
      const span=i=>hypot(p[i+2]-p[i],p[i+3]-p[i+1]);
      const j=span(0)<span(2)?0:2;
      const color=[0x9c382a,0x405565,0x4c6155,0x893527][floor(4*k)];
      addBuilding({...b,p,base:lo-1,top,style:0,wallColor:0xe7e4da,roofColor:color},true);
      const step=min(.49,span(j)*.04);
      for(let layer=0;layer<6;layer++){
        const roof=p.map((coord,i)=>{
          const next=(i-j+8)%4<2?2:6;
          return mix(coord,p[(i+next)%8],layer*.084);
        });
        blocks.add({...polygonBounds(roof),p:roof,base:top+layer*step,top:top+(layer+1)*step,color});
      }
      continue;
    }
    const pitched=roofs&&radius<62&&top-hi<38&&roofs.add(p,top,k,palace);
    addBuilding({...b,p,base:lo-1,top,style:floor(k*8),roofColor,hip:pitched,...local},pitched||data.city?.buildings[index]?.[4]);
    if((city||id==='hongkong')&&radius>11&&q&&k>.29&&top>hi+12){
      // Setback rooftop equipment has its own contact surface.
      const vent=rectangle(x,z,6,4);
      if(inside(p,x-3,z-2)&&inside(p,x+3,z-2)&&inside(p,x-3,z+2)&&inside(p,x+3,z+2)){
        blocks.add({...polygonBounds(vent),p:vent,base:top,top:top+1.23+k,color:0x728589});
        for(const sign of [-1,1]){
          const stack=rectangle(x+sign*1.4,z,1.73,1.7);
          blocks.add({...polygonBounds(stack),p:stack,base:top+1.23+k,top:top+1.58+k,color:0x37495a});
        }
      }
    }
  }
  // Fill sparse roadside frontages in town with small, setback lots.
  // Reject footprints that overlap the mapped objects or any playing area.
  if(!course.tokyo&&!cityDetail&&!iceland&&!course.rampart&&!course.desert)for(const {p} of roadIndex.range(left,top,-left,-top)){
    if(p[0]<5||p[0]>16)continue;
    for(let i=3;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=hypot(dx,dz);
      const ux=dx/len,uz=dz/len;
      for(let j=12;j<len;j+=26){
        const seed=hash(round(p[i]*81+j),round(p[i+1]*76));
        if(seed>(mountain?.11:id==='penghu'?.28:.68))continue;
        const off=(p[0]/2+12)*(seed>.32?1:-1);
        const x=p[i-2]+ux*j-uz*off,z=p[i-1]+uz*j+ux*off;
        const q=laneAt(x,z);
        const infill=(id==='taipei'||id==='heping')&&seed<.44&&p[0]>=6&&abs(x-holes[0].tee[0])<1900&&abs(z-holes[0].tee[1])<2200;
        if((!q&&!infill)||(q&&(q.d<q.l.h.width+18||q.d>165&&!infill||q.l.bridge))||roadDistance(x,z)<8)continue;
        if(blocks.range(x-12,z-12,x+12,z+12).size||parks.near(x,z).some(t=>inside(t.p,x,z)))continue;
        const poly=[];
        let lo=Infinity,hi=-Infinity;
        for(const [u,v] of [[-7,-7],[7,-7],[7,7],[-7,7]]){
          const a=x+u*ux-v*uz,b=z+u*uz+v*ux,y=ground(a,b);
          if(roadDistance(a,b)<1){lo=-Infinity;break}
          lo=min(lo,y);hi=max(hi,y);poly.push(a,b);
        }
        if(lo<1||hi-lo>3||hi>150)continue;
        const stories=city?4+floor(seed*12):2+floor(seed*3);
        addBuilding({...polygonBounds(poly),p:poly,base:lo-1,top:hi+stories*3.1,style:floor(seed*11)%8});
      }
    }
  }
  if(cityDetail&&!course.usCity&&!course.heritageCity&&!course.voyage){
    // Local gap filling along mapped streets. Limit it to established
    // built-up districts and anchor lots to the actual street orientation.
    const occupancy=spatialGrid(45);
    const namedRoads=roadIndex.range(left,top,-left,-top);
    for(const road of namedRoads){
      const {p,index,name}=road,w=p[0];
      if(w<4.1||w>18||!name)continue;
      for(let i=3;i<p.length;i+=2){
        const x0=p[i-2],z0=p[i-1],dx=p[i]-x0,dz=p[i+1]-z0,length=hypot(dx,dz);
        if(length<20)continue;
        const ux=dx/length,uz=dz/length;
        for(let d=10;d<length-7;d+=15)for(const side of [-1,1]){
          const seed=hash(index*7549+i*709+round(d*3),42835+side*783);
          if(seed>(id==='nanjing'?.73:.44))continue;
          const width=6+seed*8,depth=9+seed*9;
          const off=side*(w*.5+5.8+depth*.5+(seed>.58?4:0));
          const x=x0+d*ux-uz*off,z=z0+d*uz+ux*off;
          if(id==='nanjing'&&x>600||id==='shanghai'&&x>1330)continue;
          const lane=laneAt(x,z);
          if(!lane||lane.d>170||lane.d<lane.l.h.width+depth+1.5)continue;
          const margin=width*.57+2.9;
          if(occupancy.range(x-margin,z-margin,x+margin,z+margin).size||
            blocks.range(x-margin,z-margin,x+margin,z+margin).size||
            parks.near(x,z).some(q=>inside(q.p,x,z)))continue;
          const poly=[];
          let lo=Infinity,hi=-Infinity;
          for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
            const u=x+ux*a*width*.5-uz*b*depth*.5,v=z+uz*a*width*.5+ux*b*depth*.5;
            const y=ground(u,v);
            if(y<.8||roadDistance(u,v,1)<.2){lo=-Infinity;break}
            lo=min(lo,y);hi=max(hi,y);poly.push(u,v);
          }
          if(lo<.8||hi-lo>2.5)continue;
          const options=cityLot(course,x,z,hypot(width,depth)*.5,0,[seed>.35?3:1],seed);
          const lot={...polygonBounds(poly),...options,p:poly,base:lo-.35,top:hi+options.height};
          addBuilding(lot);occupancy.add(lot);
        }
      }
    }
  }
  if(id==='detroit')riverfrontHouses({ground,blocks,lanes,roadDistance},addBuilding);
  if(course.desert){
    gizaMonuments(ground,structures,blocks,data.ruins,holes);
    carveCanyon(holes,ground,laneAt,structures);
  }
  atlanticStructures(course,ground,structures);
  heritageStructures(course,ground,structures,laneAt);
  roofs?.finish(structures);
  for(const h of holes)if(h.bridge){
    const mesh=makeBridge(h);
    structures.push(sculptCollider(mesh,h.tee[0],0,h.tee[1],12));
  }
  if(id==='hongkong'){
    const x=holes[0].tee[0]+5.15,z=holes[0].tee[1]+4.65;
    structures.push(sculptCollider(makeBuddha(),x,ground(x,z),z));
  }
  // Reserve the open arena, courtyards and forecourts when placing trees,
  // cars and street lamps. None should appear on an upper terrace.
  function openPlaza(x,z){
    if(course.voyage)return sites.some(p=>hypot(x-p.x,z-p.z)<p.radius+4);
    if(!course.heritageCity)return false;
    const [a,b]=holes[0].tee;
    const radius=id==='colosseum'?108:id==='etoile'?104:id==='pyramid'?154:113;
    return inCourt(x,z)||hypot(x-a,z-b)<radius||id==='pyramid'&&hypot(x-harbourX,z-harbourZ)<100;
  }
  function addStreetSolid(x,y,z,width,depth,height,angle){
    if(!streetSolids)return;
    const {sin,cos}=Math,ux=sin(angle),uz=cos(angle);
    const p=[];
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(x+uz*a*width*.5+ux*b*depth*.5,z-ux*a*width*.5+uz*b*depth*.5);
    }
    streetSolids.add({...polygonBounds(p),p,base:y,top:y+height});
  }
  function solidHeight(x,z,y=ground(x,z),ceiling=Infinity){
    // Route queries (e.g. relief) refer to the road under a crossbeam.
    // For a moving ball the previous centre supplies an explicit ceiling.
    if(ceiling===Infinity&&structures.length){
      const q=laneAt(x,z);
      if(q?.l.bridge&&q.d<9)ceiling=q.l.h.grade(q.u*q.l.h.length)+1;
      // Riverside play goes under both the metro and road decks at Qiansimen.
      // A ball already in flight supplies its own ceiling and can land on either.
      if(id==='chongqing'&&q?.l.i===0&&q.d<23)ceiling=y+8;
      // The last green lies beneath the Eiffel Tower observation decks.
      // Free-flight sweeps still test all girders at their actual height.
      if(id==='pyramid'&&hypot(x-harbourX,z-harbourZ)<90)ceiling=y+4;
    }
    for(const q of blocks.near(x,z)){
      if(q.base>ceiling||q.top<=y&&!(q.parapets?.[0]?.top>y)||!inside(q.p,x,z))continue;
      y=max(y,q.top);
      if(q.top<=ceiling&&q.parapets)for(const edge of q.parapets){
        if(edge.top>y&&inside(edge.p,x,z))y=edge.top;
      }
    }
    if(streetSolids)for(const q of streetSolids.near(x,z))if(q.top>y&&q.base<=ceiling&&inside(q.p,x,z))y=q.top;
    for(const sculpture of structures)y=sculpture.height(x,z,y,ceiling);
    return y;
  }
  function lie(x,z,ceiling=Infinity){
    const y=ground(x,z),roof=solidHeight(x,z,y,ceiling);
    const q=laneAt(x,z);
    if(q?.l.bridge&&q.d<9.08&&min(q.u,1-q.u)*q.l.h.length>19.1&&
       abs(q.l.h.grade(q.u*q.l.h.length)-roof)<.17)return 'deck';
    if(roof>y+.00001){
      if((course.tower||course.highTee||id==='hongkong')&&hypot(x-holes[0].tee[0],z-holes[0].tee[1])<1.4)return 'tee';
      return 'roof';
    }
    return surface(x,z,y);
  }
  function collide(s,old,r,impact){
    let contact,sculpture;
    for(const item of structures){
      const hit=item.sweep(old,s,r);
      if(hit&&(!contact||hit.t<contact.t)){contact=hit;sculpture=item}
    }
    if(contact){
        const {t,nx,ny,nz,push}=contact;
        // Let the normal floor integrator land the ball on an upward face.
        // Sliding over neighbouring triangles must not bounce on their seams.
        if(ny>.52&&s.vy<=0){
          if(s.phase==='flight'){
            s.x=mix(old.x,s.x,t);s.z=mix(old.z,s.z,t);
            s.y=min(s.y,sculpture.height(s.x,s.z,ground(s.x,s.z),old.y+r)+r);
          }
        }else if(s.phase!=='roll'||ny<.35){
          const dot=s.vx*nx+s.vy*ny+s.vz*nz;
          s.x=mix(old.x,s.x,t)+nx*(push+.001);
          s.y=mix(old.y,s.y,t)+ny*(push+.001);
          s.z=mix(old.z,s.z,t)+nz*(push+.001);
          s.vx=s.vx*.8-dot*nx*1.25;
          s.vy=s.vy*.8-dot*ny*1.25;
          s.vz=s.vz*.8-dot*nz*1.25;
          impact?.(s,'wall',abs(dot));
          return;
        }
    }
    const area=[min(s.x,old.x)-r,min(s.z,old.z)-r,max(s.x,old.x)+r,max(s.z,old.z)+r];
    const lots=abs(s.x-old.x)+abs(s.z-old.z)+r<=2?blocks.near(old.x,old.z):blocks.range(...area);
    const furniture=streetSolids?.range(...area);
    const low=min(s.y,old.y)-r,high=max(s.y,old.y)+r;
    const nearby=withRoofEdges(furniture?.size?[...lots,...furniture]:lots,low,high);
    if(s.phase==='flight'&&s.y>old.y){
      let underside=Infinity;
      for(const q of nearby){
        if(q.base>=underside||q.base<old.y+r||q.base>s.y+r)continue;
        const t=(q.base-old.y-r)/(s.y-old.y);
        if(inside(q.p,mix(old.x,s.x,t),mix(old.z,s.z,t)))underside=q.base;
      }
      if(Number.isFinite(underside)){
        s.y=underside-r-.001;s.vy=-.36*s.vy;
        impact?.(s,'wall',abs(s.vy));
      }
    }
    const hit=traceWalls(nearby,old,s.phase==='roll'?{x:s.x,y:old.y,z:s.z}:s,r);
    if(!hit)return;
    const {t,nx,nz,push}=hit,dot=s.vx*nx+s.vz*nz;
    s.x=mix(old.x,s.x,t)+nx*(push+.003);
    s.z=mix(old.z,s.z,t)+nz*(push+.003);
    if(s.phase==='roll')s.y=old.y;
    s.vx=.83*s.vx-1.27*dot*nx;
    s.vz=.83*s.vz-1.27*dot*nz;
    s.vy*=.82;
    impact?.(s,'wall',abs(dot));
  }
  function cameraLimit(p,q){
    const area=[min(p.x,q.x)-.3,min(p.z,q.z)-.3,max(p.x,q.x)+.3,max(p.z,q.z)+.3];
    const lots=blocks.range(...area);
    if(streetSolids)for(const f of streetSolids.range(...area))lots.add(f);
    const candidates=withRoofEdges(lots,min(p.y,q.y)-.3,max(p.y,q.y)+.3);
    const hit=traceWalls(candidates,p,q,.3);
    let limit=hit?hit.t-.02:1;
    if(q.y!==p.y)for(const item of candidates){
      const t=((q.y>p.y?item.base-.3:item.top+.3)-p.y)/(q.y-p.y);
      if(t>=0&&t<limit&&inside(item.p,mix(p.x,q.x,t),mix(p.z,q.z,t)))limit=t-.018;
    }
    for(const item of structures){
      const carved=item.sweep(p,q,.23);
      if(carved)limit=min(limit,carved.t-.012);
    }
    return max(0,limit);
  }
  function outside(index,x,z){
    const h=holes[index];
    for(let i=1;i<h.path.length;i++)if(segmentDistance(x,z,...h.path[i-1],...h.path[i])<=h.boundary)return false;
    return true;
  }
  const support=(x,z,ceiling)=>solidHeight(x,z,ground(x,z),ceiling);
  return {support,structures,sites,outside,openPlaza,court,ground,surface,solidHeight,lie,tiles,blocks,roads:roadIndex,water,parks,
    roadDistance,addStreetSolid,crossings:data.city?.crossings??[],lanes,laneAt,collide,cameraLimit,followTerrain:true};
}
