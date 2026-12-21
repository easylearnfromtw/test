import {structure} from './bridge.js?v=191';
import {sculptCollider} from './sculpt-collision.js?v=191';
import {inside} from './tokyo-field.js?v=191';

// Only use mapped convex quadrilaterals. The ridge follows the long edges,
// including oblique blocks, and stays within the protected building footprint.
export function districtRoofs(course){
  const paris=course.style==='paris',beijing=course.style==='beijing';
  const mesh=structure('街區坡屋頂',0,0,0);
  const ranges=[];let count=0;
  function add(p,y,seed,palace){
    if(p.length!==8||!palace&&seed<.27)return false;
    const length=i=>Math.hypot(p[i]-p[(i+2)%8],p[i+1]-p[(i+3)%8]);
    const j=length(0)>length(2)?0:2;
    const width=Math.min(length((j+2)%8),length((j+6)%8));
    if(width<3||width>45||length(j)>110)return false;
    const base=Array.from({length:4},(_,k)=>[p[(j+2*k)%8],p[(j+2*k+1)%8]]);
    const interp=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t];
    const [a,b,c,d]=base,midA=interp(a,d,.5),midB=interp(b,c,.5);
    const rise=Math.min(width*(beijing?.26:.20),paris?4.3:5.4);
    const left=interp(midA,midB,.16),right=interp(midA,midB,.84);
    if(!inside(p,...left)||!inside(p,...right))return false;
    for(let i=0;i<4;i++){
      const [x,z]=base[i],[u,v]=base[(i+1)%4],[r,s]=base[(i+2)%4];
      if(((u-x)*(s-v)-(v-z)*(r-u))*((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))<=0)return false;
    }
    const tone=palace?(seed<.37?0xbe7a28:0xd29439):beijing?0x474b50:paris?0x475569:seed>.58?0x9a5241:0xbc6743;
    const row=(t,h)=>base.map((pt,k)=>{
      const [x,z]=interp(pt,k===0||k===3?left:right,t);
      return [x,y+h*rise,z];
    });
    const steps=beijing?[[0,0],[.53,.34],[.99,1]]:paris?[[0,0],[.20,.72],[.98,1]]:[[0,0],[.99,1]];
    let last=row(0,0);
    for(const step of steps.slice(1)){
      const top=row(...step);
      for(let i=0;i<4;i++){
        const q=(i+1)%4;mesh.quad(last[i],last[q],top[q],top[i],tone);
      }
      last=top;
    }
    mesh.quad(...last,tone);
    if(beijing)mesh.beam([left[0],y+rise,left[1]],[right[0],y+rise,right[1]],.38,.38,palace?0xe7ac4c:0x323941);
    const batch={start:count};
    // All faces are independent quads. Keep the identical vertices for
    // render batches and the single regional collision index.
    count+=(4*(steps.length-1)+1+(beijing?6:0))*12;
    batch.end=count;ranges.push(batch);return batch;
  }
  return {add,finish(structures){
    if(!count)return;
    const roof=mesh.finish();
    for(const range of ranges){
      range.vertices=roof.position.subarray(range.start,range.end);
      range.colors=roof.color.subarray(range.start,range.end);
    }
    roof.batched=true;
    structures.push(sculptCollider(roof,0,0,0,14));
  }};
}
