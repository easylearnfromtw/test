// Metres, seconds and wind velocity in world axes. All samples are deterministic
// so an aim preview can run ahead of the clock without advancing the real shot.
const {min,max,hypot,exp,floor}=Math;
const clamp=(v,l,h)=>max(l,min(h,v));

export function terrainWind(wind,height,surface,x,y,z){
  const speed=hypot(wind.x,wind.z);
  if(speed<.001)return {...wind,x:0,y:0,z:0,mag:0,a:0};
  const ux=wind.x/speed,uz=wind.z/speed;
  const base=height(x,z),alt=max(0,y-base);
  const before=height(x-ux*24,z-uz*24);
  const after=height(x+ux*24,z+uz*24);
  const slope=clamp((after-before)/48,-.65,.65);
  const cover=surface(x,z);
  const shelter=cover==='jungle'?.66:cover==='deepRough'?.36:cover==='rough'?.12:0;
  const lee=clamp((before-base)/30,0,.55);
  const exposure=(1-shelter*exp(-alt/9))*(1-lee*exp(-alt/20));
  const mag=speed*exposure*(.84+.39*(1-exp(-alt/19)));
  const lift=clamp(slope*mag*.75*exp(-alt/38),-3.2,3.2);
  return {...wind,x:ux*mag,y:lift,z:uz*mag,mag,a:Math.atan2(ux,-uz)};
}

// Only visit trees within a step of the ball. Index the same trees rendered
// on this device, including leaned palms and the street trees in Ginza.
export function createTreeField(){
  const cells=new Map(),size=16;
  const key=(x,z)=>x+z*4096;
  function add(x,y,z,height,radius,crown,base=.38,dx=0,dz=0){
    const t={x,y,z,height,radius,crown,base,dx,dz};
    const reach=crown+hypot(dx,dz)+1;
    for(let i=floor((x-reach)/size);i<=floor((x+reach)/size);i++)
      for(let j=floor((z-reach)/size);j<=floor((z+reach)/size);j++){
        const id=key(i,j);
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(t);
      }
  }
  function collide(s,old,radius,impact){
    const list=cells.get(key(floor(s.x/size),floor(s.z/size)));
    if(!list)return;
    for(const t of list){
      const k=(s.y-t.y)/t.height;
      if(k<0||k>1)continue;
      const x=t.x+t.dx*k,z=t.z+t.dz*k;
      // Swept cylinder catches fast drives that cross a trunk in one tick.
      const ax=old.x-x,az=old.z-z,ux=s.x-old.x,uz=s.z-old.z;
      const r=t.radius+radius,dist=ax*ax+az*az-r*r;
      const dot=ax*ux+az*uz,len=ux*ux+uz*uz;
      const disc=dot*dot-len*dist;
      if(k<.82&&dot<0&&disc>=0){
        const f=dist<=0?0:dist/(-dot+Math.sqrt(disc));
        if(f<=1){
          const length=dist<=0?hypot(ax,az):r;
          const nx=(ax+f*ux)/length,nz=(az+f*uz)/length;
          const normal=s.vx*nx+s.vz*nz;
          s.x=x+nx*(r+.002);s.z=z+nz*(r+.002);
          s.vx=.69*s.vx-1.08*normal*nx;s.vz=.69*s.vz-1.08*normal*nz;
          s.vy*=.65;
          impact?.(s,'wood',Math.abs(normal));
          return;
        }
      }
      if(s.phase==='flight'&&k>t.base&&s.lastCrown!==t){
        const width=t.crown*Math.sqrt(max(0,1-((k-t.base)/(1-t.base))**2));
        if(hypot(s.x-x,s.z-z)<width){
          s.lastCrown=t;
          const speed=hypot(s.vx,s.vy,s.vz);
          s.vx*=.77;s.vz*=.77;s.vy*=.84;s.spin*=.6;
          impact?.(s,'leaves',speed*.36);
        }
      }
    }
  }
  return {add,collide};
}
