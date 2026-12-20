import {structure} from './bridge.js?v=191';
import {sculptCollider} from './sculpt-collision.js?v=191';
const {PI,cos,sin}=Math;
// Loft successive horizontal rings. Sloping faces, caps, beams and gaps are
// identical for rendering, landing queries and camera/ball sweeps.
export function solid(name,x,y,z,build,cell=6){
  const mesh=structure(name,0,0,0);
  function loft(rings,colors,caps=true){
    const n=rings[0].length;
    for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
      const k=(i+1)%n,a=rings[j-1],b=rings[j];
      mesh.quad(a[i],b[i],b[k],a[k],colors[(i+3*j)%colors.length]);
    }
    if(!caps)return;
    for(const end of [rings[0],rings.at(-1)])for(let i=1;i<n-1;i++){
      mesh.quad(end[0],end[i],end[i+1],end[0],colors[0]);
    }
  }
  function ring(u,h,v,w,d,n=8,rotation=0){
    return Array.from({length:n},(_,i)=>{
      const a=rotation+i*2*PI/n;
      return [u+w*cos(a),h,v+d*sin(a)];
    });
  }
  build({...mesh,loft,ring});
  return sculptCollider(mesh.finish(),x,y,z,cell);
}
