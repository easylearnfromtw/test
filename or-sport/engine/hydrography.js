import {spatialGrid} from './tokyo-field.js?v=191';
import {smooth,noise} from './mountain-terrain.js?v=167';
const {min,max,abs,hypot,floor}=Math;

// OSM coastlines run with land on the left. Z increases toward the south.
// Sort crossings once per sampled row instead of intersecting tens of
// thousands of shoreline segments for each terrain vertex.
export function coastSampler(lines){
  const rows=new Map(),band=new Map(),bucket=z=>floor(z/100);
  for(const p of lines)for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z;
    if(!dz)continue;
    const low=min(z,z+dz),high=max(z,z+dz);
    const edge={x,z,low,high,slope:dx/dz,land:dz>0};
    for(let k=bucket(low);k<=bucket(high);k++){
      if(!band.has(k))band.set(k,[]);
      band.get(k).push(edge);
    }
  }
  return (x,z,raw)=>{
    let row=rows.get(z);
    if(!row){
      row=[];
      for(const e of band.get(bucket(z))||[]){
        if(z>=e.low&&z<e.high)row.push({x:e.x+e.slope*(z-e.z),land:e.land});
      }
      row.sort((a,b)=>a.x-b.x);rows.set(z,row);
    }
    if(!row.length)return raw;
    let a=0,b=row.length;
    while(a<b){const i=(a+b)>>1;if(row[i].x<=x)a=i+1;else b=i}
    const before=row[a-1],after=row[a];
    const land=before?before.land:!after.land;
    // Disconnected extract ends can leave incomplete crossings near the
    // projection boundary. Preserve the source raster beyond the last way.
    if((!before||!after)&&abs((before||after).x-x)>900)return raw;
    if(before&&after&&before.land===after.land)return raw;
    return land?max(1.6,raw):-1.8;
  };
}

export function riverSampler(points){
  const grid=spatialGrid(120);
  for(let i=1;i<points.length;i++){
    const [x,z,a]=points[i-1],[u,v,b]=points[i];
    const dx=u-x,dz=v-z;
    const width=14+13*smooth(.1,.72,i/points.length)+57*smooth(.86,1,i/points.length);
    const radius=width+70;
    grid.add({x,z,dx,dz,a,b,width,l:dx*dx+dz*dz||1,
      x0:min(x,u)-radius,x1:max(x,u)+radius,z0:min(z,v)-radius,z1:max(z,v)+radius});
  }
  // The signed bank distance is interpolated over the same diagonals used
  // for ball contact. The flow follows the descending channel, not sea level.
  return function sample(x,z,flow,y){
    let near=Infinity,level,width;
    flow.bank=-50;
    for(const p of grid.near(x,z)){
      if(x<p.x0||x>p.x1||z<p.z0||z>p.z1)continue;
      const t=min(1,max(0,((x-p.x)*p.dx+(z-p.z)*p.dz)/p.l));
      const d=hypot(x-p.x-p.dx*t,z-p.z-p.dz*t);
      if(d<near){
        near=d;width=p.width;
        level=(p.a+(p.b-p.a)*t)*.25;
      }
    }
    if(!width)return y;
    const bank=width*(1+noise(x/75,z/91)*.17)-near;
    flow.bank=max(-50,bank);
    if(bank>0)return level;
    const bed=level+.12*abs(bank)+.002*bank*bank;
    return bed+(y-bed)*smooth(0,61,-bank);
  };
}
