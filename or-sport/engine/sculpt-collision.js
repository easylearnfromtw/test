// Triangle queries in local coordinates. Keeping a metre-scale origin avoids
// losing small carved details when the mesh is 20 km from the world origin.
const {min,max,abs,hypot,sqrt,floor}=Math;
export function sculptCollider(mesh,x0,y0,z0,size=.5){
  const {position:p,index:ix}=mesh,cols=new Map();
  const boxes=new Float32Array(ix.length*2);
  const key=(u,v)=>u*65536+v;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,low=Infinity,high=-Infinity;
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
    const x=min(p[a],p[b],p[c]),X=max(p[a],p[b],p[c]);
    const y=min(p[a+1],p[b+1],p[c+1]),Y=max(p[a+1],p[b+1],p[c+1]);
    const z=min(p[a+2],p[b+2],p[c+2]),Z=max(p[a+2],p[b+2],p[c+2]);
    left=min(left,x);right=max(right,X);low=min(low,y);high=max(high,Y);top=min(top,z);bottom=max(bottom,Z);
    const k=i*2;
    boxes[k]=x;boxes[k+1]=X;boxes[k+2]=y;boxes[k+3]=Y;boxes[k+4]=z;boxes[k+5]=Z;
    for(let u=floor(x/size);u<=floor(X/size);u++)for(let v=floor(z/size);v<=floor(Z/size);v++){
      const id=key(u,v);
      if(!cols.has(id))cols.set(id,[]);
      cols.get(id).push(i);
    }
  }
  function height(x,z,ground,ceiling=Infinity){
    x-=x0;z-=z0;
    if(x<left||x>right||z<top||z>bottom||ceiling<low+y0)return ground;
    const list=cols.get(key(floor(x/size),floor(z/size)));
    if(!list)return ground;
    let y=ground-y0;
    for(const i of list){
      const k=2*i;
      if(y>=boxes[k+3]||boxes[k+2]>ceiling-y0||x<boxes[k]||x>boxes[k+1]||z<boxes[k+4]||z>boxes[k+5])continue;
      const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const d=u*t-v*s;
      if(abs(d)<1e-10)continue;
      const f=((x-p[a])*t-(z-p[a+2])*s)/d,g=((z-p[a+2])*u-(x-p[a])*v)/d;
      if(f< -1e-7||g< -1e-7||f+g>1.0000001)continue;
      const q=p[a+1]*(1-f-g)+p[b+1]*f+p[c+1]*g;
      if(q>y&&q<=ceiling-y0)y=q;
    }
    return y+y0;
  }
  // Earliest contact with a triangle face, an edge capsule, or a vertex.
  // Handle both windings because the hand has an underside and overhangs.
  const seen=new Uint32Array(ix.length/3);
  let stamp=0;
  function sweep(from,to,r){
    const x=from.x-x0,y=from.y-y0,z=from.z-z0;
    const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,dd=dx*dx+dy*dy+dz*dz;
    const x1=min(x,x+dx)-r,x2=max(x,x+dx)+r,z1=min(z,z+dz)-r,z2=max(z,z+dz)+r;
    const y1=min(y,y+dy)-r,y2=max(y,y+dy)+r;
    if(x1>right||x2<left||z1>bottom||z2<top||y1>high||y2<low||dd<1e-13)return null;
    stamp++;
    let best=1.0000001,hit=null;
    function record(t,nx,ny,nz,push){
      if(t>=best||t<0||t>1||dx*nx+dy*ny+dz*nz>=-1e-9)return;
      best=t;hit={t,nx,ny,nz,push:max(0,push)};
    }
    function edge(a,b){
      const ax=x-p[a],ay=y-p[a+1],az=z-p[a+2];
      const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],l=ux*ux+uy*uy+uz*uz;
      const dot=ax*dx+ay*dy+az*dz,d2=ax*ax+ay*ay+az*az-r*r;
      for(let mode=0;mode<2;mode++){
        if(mode&&l<1e-10)break;
        const u=mode?(ax*ux+ay*uy+az*uz)/l:0,v=mode?(dx*ux+dy*uy+dz*uz)/l:0;
        const k=dd-v*v*l,h=dot-u*v*l,c=d2-u*u*l,disc=h*h-k*c;
        if(h>=0||disc<0||k<1e-12)continue;
        const t=c<=0?0:c/(-h+sqrt(disc)),s=u+v*t;
        if(t>=best||t>1||s<0||s>1)continue;
        const nx=ax+dx*t-ux*s,ny=ay+dy*t-uy*s,nz=az+dz*t-uz*s;
        const d=hypot(nx,ny,nz);
        if(d>.000001)record(t,nx/d,ny/d,nz/d,r-d);
      }
    }
    for(let u=floor(max(left,x1)/size);u<=floor(min(right,x2)/size);u++)
      for(let v=floor(max(top,z1)/size);v<=floor(min(bottom,z2)/size);v++){
        const list=cols.get(key(u,v));
        if(!list)continue;
        for(const i of list){
          const k=i*2;
          if(seen[i/3]===stamp||boxes[k+2]>y2||boxes[k+3]<y1||boxes[k]>x2||boxes[k+1]<x1||boxes[k+4]>z2||boxes[k+5]<z1)continue;
          seen[i/3]=stamp;
          const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
          const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2];
          const vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
          const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
          const l2=nx*nx+ny*ny+nz*nz;
          if(l2<1e-16)continue;
          const ax=x-p[a],ay=y-p[a+1],az=z-p[a+2];
          const dist=ax*nx+ay*ny+az*nz,rate=nx*dx+ny*dy+nz*dz,L=sqrt(l2);
          if(abs(dist)>L*r+abs(rate))continue;
          if(dist*rate<0){
            const sign=dist>0?1:-1,t=max(0,(sign*r*L-dist)/rate);
            if(t<best&&t<=1){
              const px=ax+t*dx,py=ay+t*dy,pz=az+t*dz;
              const f=(py*vz-pz*vy)*nx+(pz*vx-px*vz)*ny+(px*vy-py*vx)*nz;
              const g=(uy*pz-uz*py)*nx+(uz*px-ux*pz)*ny+(ux*py-uy*px)*nz;
              if(f>=0&&g>=0&&f+g<=l2){
                record(t,sign*nx/L,sign*ny/L,sign*nz/L,r-abs(dist)/L);
                continue;
              }
            }
          }
          edge(a,b);edge(b,c);edge(c,a);
        }
      }
    return hit;
  }
  return {mesh,x:x0,y:y0,z:z0,height,sweep};
}
