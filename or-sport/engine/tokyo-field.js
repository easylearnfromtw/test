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
  for(const {p,top,x0,x1,z0,z1} of items){
    if(min(from.y,to.y)-r>=top-.0001||min(from.x,to.x)>x1+r||max(from.x,to.x)<x0-r||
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
        if(t<=1&&(!best||t<best.t)&&along>=0&&along<=l*l&&from.y+(to.y-from.y)*t-r<top-.0001)
          best={t,nx,nz,push:max(0,r-d)};
      }
      const dot=dx*ax+dz*az,dist=ax*ax+az*az-r*r,disc=dot*dot-len2*dist;
      if(dot>=0||disc<0)continue;
      const t=dist<=0?0:dist/(-dot+sqrt(disc));
      if(t>1||(best&&t>=best.t)||from.y+(to.y-from.y)*t-r>=top-.0001)continue;
      const x=ax+t*dx,z=az+t*dz,n=hypot(x,z);
      if(n>0)best={t,nx:x/n,nz:z/n,push:max(0,r-n)};
    }
  }
  return best;
}

export function tokyoField(course,data){
  const sand=grid(48),blocks=grid(48),water=grid(256),roads=grid(192),routes=grid(128);
  course.holes.forEach((h,i)=>{
    // Pinch the landing zones, with the safer side alternating by district.
    const [sx,sz]=h.tee,angle=Math.atan2(h.cup[1]-sz,h.cup[0]-sx);
    const length=hypot(sx-h.cup[0],sz-h.cup[1]);
    h.traps=[];
    for(let j=0;j<5;j++){
      const t=j===4?length-23:length*(.19+.2*j)+19*Math.sin(i+j);
      const k=((i+j)%2?1:-1)*(6.7+Math.cos(j*3+i)*1.7);
      const x=sx+Math.cos(angle)*t-Math.sin(angle)*k,z=sz+Math.sin(angle)*t+Math.cos(angle)*k;
      const w=4+j%2,d=4.5+.95*Math.sin(j);
      h.traps.push([x,z,w,d]);
      sand.add({x,z,w,d,x0:x-w,x1:x+w,z0:z-d,z1:z+d});
    }
    const [a,b]=h.tee,[x,z]=h.cup;
    routes.add({x0:min(a,x)-55,x1:max(a,x)+55,z0:min(b,z)-55,z1:max(b,z)+55,a,b,x,z,i});
  });
  for(const p of data.water)water.add({...bounds(p),p});
  for(const p of data.roads)roads.add({...bounds(p,1),p});
  function addBlock(p,override){
    const b=bounds(p),k=hash(b.x0,b.z1),area=(b.x1-b.x0)*(b.z1-b.z0);
    const floors=clamp(floor((sqrt(area)*.42+2)*(.44+.79*k)),3,54);
    blocks.add({...b,p,top:override||floors*3.4,style:floor(k*8)});
  }
  for(const p of data.blocks)addBlock(p);
  // Outside the surveyed corridors, fill secondary blocks on demand. Never
  // place them on a mapped arterial, over a waterway or on a playing lane.
  const built=new Set();
  function populate(x,z,span){
    for(let i=floor((x-span)/96);i<=floor((x+span)/96);i++)
      for(let j=floor((z-span)/96);j<=floor((z+span)/96);j++){
        const id=i*65536+j;
        if(built.has(id))continue;
        built.add(id);
        const cx=i*96+48,cz=j*96+48;
        if(course.holes.some(h=>distance(cx,cz,...h.tee,...h.cup)<(data.blocks.length?700:115)))continue;
        const lines=roads.range(cx-70,cz-70,cx+70,cz+70);
        for(const dx of [-21,21])for(const dz of [-21,21]){
          const a=cx+dx,b=cz+dz,k=hash(a,b);
          if(k<.2||wet(a,b))continue;
          let skip=false;
          for(const {p} of lines)for(let l=3;l<p.length;l+=2)
            if(distance(a,b,p[l-2],p[l-1],p[l],p[l+1])<23+p[0]*.5)skip=true;
          if(skip)continue;
          const w=9+floor(8*k),d=9+floor(hash(b,a)*8);
          addBlock([a-w,b-d,a+w,b-d,a+w,b+d,a-w,b+d]);
        }
      }
  }
  const wet=(x,z)=>water.near(x,z).some(q=>inside(q.p,x,z));
  function ground(x,z){
    for(const q of blocks.near(x,z))if(x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1&&inside(q.p,x,z))return q.top;
    return 0;
  }
  function surface(x,z){
    if(ground(x,z)>0)return 'roof';
    let lane=false,tee=false,crossing=false;
    for(const h of routes.near(x,z)){
      if(((x-h.x)/12)**2+((z-h.z)/10)**2<1)return 'green';
      if((x-h.a)**2+(z-h.b)**2<36)tee=true;
      if(distance(x,z,h.a,h.b,h.x,h.z)<12){
        const length=hypot(h.x-h.a,h.z-h.b);
        const along=((x-h.a)*(h.x-h.a)+(z-h.b)*(h.z-h.b))/length;
        const phase=(along-54)%113;
        if(along>=54&&along-phase<=length-38&&phase<=5)crossing=true;
        lane=true;
      }
    }
    if(tee)return 'tee';
    for(const q of sand.near(x,z))if(((x-q.x)/q.w)**2+((z-q.z)/q.d)**2<1)return 'sand';
    if(crossing)return 'street';
    if(lane)return 'fairway';
    return wet(x,z)?'water':'street';
  }
  function collide(s,old,r,impact){
    const roll=s.phase==='roll';
    const hit=traceWalls(blocks.near(old.x,old.z),old,roll?{x:s.x,y:old.y,z:s.z}:s,r);
    if(!hit)return;
    const {t,nx,nz,push}=hit,dot=s.vx*nx+s.vz*nz;
    s.x=old.x+(s.x-old.x)*t+nx*(push+.003);
    s.z=old.z+(s.z-old.z)*t+nz*(push+.003);
    if(roll)s.y=old.y;
    s.vx=.82*s.vx-1.26*dot*nx;s.vz=.82*s.vz-1.26*dot*nz;
    s.vy*=.84;
    impact?.(s,'wall',abs(dot));
  }
  function cameraLimit(p,q){
    const list=blocks.range(min(p.x,q.x),min(p.z,q.z),max(p.x,q.x),max(p.z,q.z));
    const hit=traceWalls(list,p,q,.22);
    return hit?max(0,hit.t-.015):1;
  }
  return {blocks,roads,water,sand,populate,ground,surface,collide,cameraLimit};
}
