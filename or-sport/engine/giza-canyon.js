import {solid} from './scenery-solid.js?v=201';
import {hash} from './tokyo-field.js?v=191';

const {PI,sin,cos,min,max}=Math;
const beds=[0x884229,0x954b2e,0xa45533,0xa95c35,0xb1643c,0xb96b3a,0xcc8448];
const profile=[[-.44,.98],[0,.98],[.14,.82],[.2,.79],[.24,.68],[.29,.74],[.31,.72],
  [.48,.64],[.53,.59],[.57,.63],[.7,.61],[.72,.49],[.76,.55],[.88,.46],[.91,.43],[.94,.47],[1,.4]];

// Radial rock sections keep even the overhanging ledges inside a known
// clearance radius. Use the closest of all lanes, including the return leg.
export function carveCanyon(holes,ground,laneAt,structures){
  let seed=0;
  for(const h of holes.slice(5,9))for(const sign of [-1,1]){
    for(let d=12;d<h.length;d+=39+hash(seed*113,317)*16){
      const i=++seed,random=n=>hash(i*3127+n*4567,n*1803-i*707);
      const offset=h.width+32+random(7)*17;
      const [x,z]=h.at(d,sign*offset);
      if(x> -620&&z<900)continue;
      const gap=laneAt(x,z);
      const r=min(offset-h.width-2,gap.d-gap.l.h.width-3);
      if(r<12)continue;
      const height=(1.18+2.69*random(41))*r,tilt=2*PI*random(13);
      const needle=random(18)>.62;
      structures.push(solid('赤砂岩峽谷',x,ground(x,z),z,({loft,quad})=>{
        const n=27;
        const rays=Array.from({length:n},(_,j)=>{
          const a=tilt+(j+.24*random(j))*2*PI/n;
          const width=.62+.36*random(j+20);
          return [cos(a)*width,sin(a)*width,random(j+70)-.5];
        });
        let previous;
        for(const [k,[t,w]] of profile.entries()){
          const f=max(0,t);
          const ring=rays.map(([u,v,crack],j)=>{
            const radius=r*(w-(needle?.34:.035)*f*f)*(.9+.1*random(j+31*k));
            return [radius*u+f*.16*r, height*(t+.075*u+.024*v+.04*crack+.013*random(k+j)),radius*v-f*.1*r];
          });
          if(previous)loft([previous,ring],[beds[Math.floor(2.3*random(k*13)+4*f)]],false);
          previous=ring;
        }
        const peak=[.16*r,height*1.04,-.1*r];
        for(let j=0;j<n;j++)quad(peak,previous[j],previous[(j+1)%n],peak,0xe4a366);
        // Angular talus at the foot of the cliff, just outside the playing area.
        for(let j=0;j<9;j++){
          const angle=tilt+2*PI*j/9,size=.34+random(91+j)*2.85;
          const dist=r-size*1.5,dx=dist*cos(angle),dz=dist*sin(angle);
          const y=ground(x+dx,z+dz)-ground(x,z);
          const rim=(scale,h)=>Array.from({length:6},(_,k)=>{
            const a=angle+k*PI/3;
            return [dx+size*scale*cos(a),y+size*(h+.19*sin(2*a)),dz+size*.72*scale*sin(a)];
          });
          loft([rim(.91,-.84),rim(1,.18),rim(.68,.63),rim(.16,.79)], [beds[i%7]]);
        }
      },9));
    }
  }
}
