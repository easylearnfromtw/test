// The renderer, minimap, camera and continuous collision test share these footprints.
// Stored coordinate pairs are metres east/south of the Tokyo projection origin.
const {floor,min,max,hypot,abs,sqrt}=Math;
const clamp=(x,a,b)=>min(b,max(a,x));
export const hash=(x,z)=>((Math.imul(x,18557389)^Math.imul(z,3492127))>>>0)/4294967296;
function bounds(p,start=0){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(let i=start;i<p.length;i+=2){
    x0=min(x0,p[i]);x1=max(x1,p[i]);z0=min(z0,p[i+1]);z1=max(z1,p[i+1]);
  }
  return {x0,x1,z0,z1};
}
export function inside(p,x,z){
  let hit=false;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>z)!==(p[j+1]>z)&&x<p[i]+(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1]))hit=!hit;
  }
  return hit;
}
function grid(size){
  const cells=new Map(),key=(x,z)=>x*65536+z;
  function add(item){
    const {x0,x1,z0,z1}=item;
    for(let i=floor((x0-2)/size);i<=floor((x1+2)/size);i++)
      for(let j=floor((z0-2)/size);j<=floor((z1+2)/size);j++){
        const k=key(i,j);
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(item);
      }
  }
  function near(x,z){return cells.get(key(floor(x/size),floor(z/size)))||[]}
  function range(x0,z0,x1,z1){
    const out=new Set();
    for(let i=floor(x0/size);i<=floor(x1/size);i++)
      for(let j=floor(z0/size);j<=floor(z1/size);j++)
        for(const q of cells.get(key(i,j))||[])if(q.x0<=x1&&q.x1>=x0&&q.z0<=z1&&q.z1>=z0)out.add(q);
    return out;
  }
  return {add,near,range};
}
function distance(x,z,a,b,u,v){
  const dx=u-a,dz=v-b;
  const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
  return hypot(x-a-dx*t,z-b-dz*t);
}

// Sweep a disk horizontally against segment faces and their rounded endpoints.
// High shots clear a roof. The ground sampler handles descending roof contacts.
export function traceWalls(items,from,to,r){
  const dx=to.x-from.x,dz=to.z-from.z,len2=dx*dx+dz*dz;
  if(len2<1e-12)return null;
  let best=null;
  for(const {p,top,base=-Infinity,x0,x1,z0,z1} of items){
    if(max(from.y,to.y)+r<=base||min(from.y,to.y)-r>=top-.0001||min(from.x,to.x)>x1+r||max(from.x,to.x)<x0-r||
       min(from.z,to.z)>z1+r||max(from.z,to.z)<z0-r)continue;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const ax=from.x-p[j],az=from.z-p[j+1],ux=p[i]-p[j],uz=p[i+1]-p[j+1];
      const l=hypot(ux,uz);
      if(l<.00001)continue;
      let nx=uz/l,nz=-ux/l;
      if(nx*dx+nz*dz>0){nx=-nx;nz=-nz}
      const d=nx*ax+nz*az,v=-(nx*dx+nz*dz);
      if(d>=0&&v>1e-8){
        const t=max(0,(d-r)/v),along=(ax+t*dx)*ux+(az+t*dz)*uz;
        if(t<=1&&(!best||t<best.t)&&along>=0&&along<=l*l&&from.y+(to.y-from.y)*t+r>base&&from.y+(to.y-from.y)*t-r<top-.0001)
          best={t,nx,nz,push:max(0,r-d)};
      }
      const dot=dx*ax+dz*az,dist=ax*ax+az*az-r*r,disc=dot*dot-len2*dist;
      if(dot>=0||disc<0)continue;
      const t=dist<=0?0:dist/(-dot+sqrt(disc));
      if(t>1||(best&&t>=best.t)||from.y+(to.y-from.y)*t+r<=base||from.y+(to.y-from.y)*t-r>=top-.0001)continue;
      const x=ax+t*dx,z=az+t*dz,n=hypot(x,z);
      if(n>0)best={t,nx:x/n,nz:z/n,push:max(0,r-n)};
    }
  }
  return best;
}

export {grid as spatialGrid,bounds as polygonBounds,distance as segmentDistance};
