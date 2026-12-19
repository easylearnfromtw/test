import {polygonBounds} from './tokyo-field.js?v=191';

const {hypot,max,min}=Math;

// Each strip is a solid with the same footprint in the mesh and the ball
// sweep. The clear roof stays at the original playing elevation.
export function roofParapets(lot,height=.88,width=.27){
  const ring=[];
  for(let i=0;i<lot.p.length;i+=2){
    const [x,z]=[lot.p[i],lot.p[i+1]],last=ring.at(-1);
    if(!last||hypot(x-last[0],z-last[1])>.01)ring.push([x,z]);
  }
  if(ring.length>1&&hypot(ring[0][0]-ring.at(-1)[0],ring[0][1]-ring.at(-1)[1])<.01)ring.pop();
  if(ring.length<3)return [];
  const edges=[];
  let area=0;
  const [ox,oz]=ring[0];
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    area+=(x-ox)*(v-oz)-(u-ox)*(z-oz);
    const length=hypot(u-x,v-z);
    edges.push({x:(z-v)/length,z:(u-x)/length,length});
  }
  if(Math.abs(area)<2.4)return [];
  const winding=Math.sign(area);
  const inner=ring.map(([x,z],i)=>{
    const a=edges[(i+edges.length-1)%edges.length],b=edges[i];
    const shift=winding*min(width,a.length*.26,b.length*.26)/max(.63,1+a.x*b.x+a.z*b.z);
    return [x+(a.x+b.x)*shift,z+(a.z+b.z)*shift];
  });
  const color=lot.roofColor??lot.color??lot.wallColor??0xb7b4ab;
  return ring.map((a,i)=>{
    const j=(i+1)%ring.length,p=[...a,...ring[j],...inner[j],...inner[i]];
    return {...polygonBounds(p),p,base:lot.top,top:lot.top+height,color};
  });
}

export function withRoofEdges(lots,low,high){
  let edges;
  for(const lot of lots){
    if(lot.parapets?.length&&lot.top<=high&&lot.parapets[0].top>=low){
      edges??=[];
      edges.push(...lot.parapets);
    }
  }
  return edges?[...lots,...edges]:lots;
}
