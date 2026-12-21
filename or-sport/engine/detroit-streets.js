import {hash,inside,polygonBounds,spatialGrid,traceWalls} from './tokyo-field.js?v=191';
import {overlapsCorridor} from './city-districts.js?v=201';

const {hypot,min,max,round}=Math;

// Fictional brick service houses beside the island and west riverfront paths.
// These are regular lots, so the ball, camera, shadows and facades all agree.
export function riverfrontHouses({ground,blocks,lanes,roadDistance},addBuilding){
  for(const [x,z] of [[1505,824],[1526,757],[1571,801],[1743,755],[1788,745],[1750,654],
                      [-4817,1263],[-4924,1492],[-4866,1462],[-4918,1534]]){
    const p=[x-7,z-6,x+7,z-6,x+7,z+6,x-7,z+6],ys=[];
    if(blocks.range(x-9,z-8,x+9,z+8).size)continue;
    if(lanes.some(l=>overlapsCorridor(p,[l.a,l.b],[l.x,l.z],l.h.width+1.9)))continue;
    for(let i=0;i<8;i+=2)if(roadDistance(p[i],p[i+1])>=1)ys.push(ground(p[i],p[i+1]));
    if(ys.length!==4||min(...ys)<2||max(...ys)-min(...ys)>1.5)continue;
    const floors=hash(x,z)>.54?4:3;
    addBuilding({...polygonBounds(p),p,base:min(...ys)-.3,top:max(...ys)+3.25*floors,
      style:1,wallColor:0xad705a,roofColor:0x78675c,serviceHouse:true});
  }
}

// Sample once in road coordinates. Both the people and their props stay in
// the same place when a player pans, takes a shot or revisits the street.
export function streetResidents(course,field){
  const sites=spatialGrid(36);
  const {ground,roads,laneAt,roadDistance,solidHeight}=field;
  const w=course.width/2,d=course.depth/2;
  function clear(x,z,y){
    const h=ground(x,z);
    if(h<.45||Math.abs(h-y)>.3||roadDistance(x,z)<.68)return false;
    const lane=laneAt(x,z);
    if(lane&&lane.d<lane.l.h.width+.85)return false;
    const lie=field.surface(x,z,h);
    return (lie==='rough'||lie==='deepRough')&&solidHeight(x,z,h)<=h+.05;
  }
  for(const {p,index} of roads.range(-w,-d,w,d)){
    if(p[0]<1.5||p[0]>23)continue;
    for(let i=3;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],L=hypot(dx,dz);
      if(L<6)continue;
      const ux=dx/L,uz=dz/L;
      for(let j=3+hash(index*43,i*951)*5;j<L-2;j+=16){
        const key=index*173+i*887+round(j*31),seed=hash(key,4793);
        const side=seed<.5?-1:1,offset=p[0]*.5+2.4+hash(1147,key)*1.7;
        const x=p[i-2]+ux*j+uz*side*offset,z=p[i-1]+uz*j-ux*side*offset;
        const q=laneAt(x,z);
        if(!q||q.d>95||q.d<q.l.h.width+1.2||sites.range(x-8,z-8,x+8,z+8).size)continue;
        const y=ground(x,z);
        if(!clear(x,z,y))continue;
        // Test both ends of the walking strip and room for a bedroll or cart.
        const X=ux*side,Z=uz*side;
        const fits=(a,b)=>clear(x+a*X-b*Z,z+a*Z+b*X,y);
        if(!fits(-1.45,0)||!fits(1.45,0)||!fits(0,.55)||!fits(0,-.55))continue;
        const type=hash(key*13,7513);
        const walker=type<.3&&fits(2.6,0)&&fits(-2.6,0);
        const tent=!walker&&type>.935&&[-1,0,1].every(a=>fits(a,-1.6)&&fits(a,-2.49));
        const count=walker?1:hash(51,key)>.56?3:2;
        const site={x,z,y,X,Z,key,count,walker,tent,x0:x,x1:x,z0:z,z1:z};
        sites.add(site);
        if(tent){
          const a=x+1.57*Z,b=z-1.57*X;
          site.floor=ground(a,b);
          field.addStreetSolid(a,site.floor,b,1.9,2.04,.68,Math.atan2(X,Z));
          field.addStreetSolid(a,site.floor+.68,b,.91,2.04,.57,Math.atan2(X,Z));
        }
      }
    }
  }
  return sites;
}

// Pick a camera-facing piece of a real, currently visible facade. Never
// target landmark meshes, open roadways, the golfer or a populated frontage.
export function blastSites(field,sites,eye,project){
  const list=[],r=330;
  for(const lot of field.blocks.range(eye.x-r,eye.z-r,eye.x+r,eye.z+r)){
    const {p,base,top,wallColor,landmark}=lot;
    if(!wallColor||landmark||top-base<6.2)continue;
    for(let i=0;i<p.length;i+=2){
      const j=(i+2)%p.length,dx=p[j]-p[i],dz=p[j+1]-p[i+1],L=hypot(dx,dz);
      if(L<5.6)continue;
      const ux=dx/L,uz=dz/L;
      const sign=inside(p,p[i]+dx*.5+uz*.14,p[i+1]+dz*.5-ux*.14)?-1:1;
      const nx=uz*sign,nz=-ux*sign;
      const bays=max(1,round(L/10.4));
      for(let b=0;b<bays;b++){
        const t=(b+.5)/bays,x=p[i]+dx*t,z=p[i+1]+dz*t;
        const dist=hypot(eye.x-x,eye.z-z);
        if(dist<24||dist>r||(eye.x-x)*nx+(eye.z-z)*nz<dist*.26)continue;
        const size=min(5.8,L/bays*.48,(top-base)*.39);
        const y=min(top-size*.66,max(base+size+2,eye.y+dist*.115));
        const screen=project(x,y,z);
        if(!screen||Math.abs(screen.x)>.91||Math.abs(screen.y)>.8)continue;
        // Test the expanding front too: a wall can be in frame while the
        // entire burst goes off-screen on a narrow portrait display.
        const front=project(x+nx*size*.89,y+size*.25,z+nz*size*.89);
        if(!front||Math.abs(front.x)>.85||Math.abs(front.y)>.86)continue;
        if(sites.range(x-9,z-9,x+9,z+9).size)continue;
        const aim={x:x+nx*1.4,y,z:z+nz*1.4};
        if(field.cameraLimit(eye,aim)<.99)continue;
        const weight=1/(1+dist/74)**2*(Math.abs(front.x)<.14?.22:1);
        list.push({x,y,z,nx,nz,ux,uz,size,dist,weight,lot,width:L/bays});
      }
    }
  }
  return list;
}

export function pickBlast(list,last,random=Math.random){
  const fresh=list.filter(a=>a.lot!==last?.lot);
  const pool=fresh.length?fresh:list;
  let roll=random()*pool.reduce((n,a)=>n+a.weight,0);
  return pool.find(a=>(roll-=a.weight)<=0);
}

// A bounded swept step prevents fast pieces from crossing thin walls.
// Fragments are scenery and never change the active ball's trajectory.
export function advanceFragment(f,dt,field,people){
  const p={x:f.x+dt*f.vx,y:f.y+dt*(f.vy-4.905*dt),z:f.z+dt*f.vz};
  f.vy-=9.81*dt;
  const hit=traceWalls(field.blocks.near(f.x,f.z),f,p,f.r);
  if(hit){
    const v=1.32*(hit.nx*f.vx+hit.nz*f.vz);
    f.vx-=v*hit.nx;f.vz-=v*hit.nz;
    p.x=f.x+(p.x-f.x)*hit.t+hit.nx*(.012+hit.push);
    p.z=f.z+(p.z-f.z)*hit.t+hit.nz*(.012+hit.push);
  }
  const ground=field.ground(p.x,p.z);
  if(p.y<ground+3.5&&people.range(p.x-4.6,p.z-4.6,p.x+4.6,p.z+4.6).size)return false;
  const floor=field.support(p.x,p.z,f.y+f.r)+f.r;
  if(p.y<=floor){
    if(ground<.1||Math.abs(f.vy)<2.2||f.bounces>=2)return false;
    p.y=floor;f.vy=Math.abs(f.vy)*.32;
    f.vx*=.57;f.vz*=.57;f.spin*=.5;f.bounces++;
  }
  f.x=p.x;f.y=p.y;f.z=p.z;
  return true;
}
