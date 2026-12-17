/* Rolling playable terrain, in metres; shared by mesh, physics, contours and props. */
const cap=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
export function smooth(a,b,x){const t=cap((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const hash=(x,z,seed)=>{const q=Math.sin(x*127.1+z*311.7+seed*17.13)*43758.5453123;return q-Math.floor(q)};
function noise(x,z,seed){const a=Math.floor(x),b=Math.floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b);return lerp(lerp(hash(a,b,seed),hash(a+1,b,seed),u),lerp(hash(a,b+1,seed),hash(a+1,b+1,seed),u),v)*2-1}
function lineDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=cap(((x-a[0])*dx+(z-a[1])*dz)/Math.max(1e-6,dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
export const RELIEF={maldives:{amp:1.1,seed:13},central:{amp:2.05,seed:29},alps:{amp:1.9,seed:47},heping:{amp:1.5,seed:61},ginza:{amp:.5,seed:83}};
export function undulation(course,x,z){
 const p=RELIEF[course.id]||RELIEF.central,dist=Math.min(...course.holes.map(q=>lineDistance(x,z,q.tee,q.cup))),rough=smooth(8,18,dist);
 const phase=p.seed*.43,warp=noise(x*.041,z*.038,p.seed)*4;
 const broad=.58*Math.sin((x+warp)*.18+z*.11+phase)+.38*Math.cos(z*.205-x*.072-phase*.7);
 const middle=.32*noise((x+warp)*.15,z*.16,p.seed+3)+.16*Math.sin(x*.31+z*.29+phase);
 const detail=.065*noise(x*.42,z*.40,p.seed+5);
 let offset=p.amp*(broad+middle+detail)*(.72+.66*rough);
 for(const q of course.sand){const r=Math.hypot((x-q[0])/q[2],(z-q[1])/q[3]);offset=lerp(-.24*(1-smooth(.1,1.1,r))+.12*offset,offset,smooth(.72,1.45,r))}
 if(course.id==='ginza')offset*=1-smooth(11,17,Math.abs(x));
 return offset;
}
export function playableHeight(course,x,z,base,surface){
 const s=surface(x,z);if(s==='water')return -1.1;
 const coastal=course.id==='maldives'||course.id==='heping',dry=h=>coastal?Math.max(-.22,h):h;
 if(s==='street')return base(x,z);
 const raw=(a,b)=>dry(base(a,b)+undulation(course,a,b));let h=raw(x,z);
 // Combine overlapping transition zones by normalized weights. A shared tee
 // platform avoids elevation jumps when tees are very close to one another.
 const tees=course.holes.map(q=>q.tee);
 const centerT=tees.reduce((v,q)=>v+raw(...q),0)/tees.length;
 let wT=0;for(const q of tees)wT=Math.max(wT,1-smooth(3.4,7,Math.hypot(x-q[0],z-q[1])));
 h=lerp(h,centerT,wT);
 let weighted=0,weight=0,blend=0;
 for(const q of course.holes){
  const dx=x-q.cup[0],dz=z-q.cup[1],dg=Math.hypot(dx,dz);
  if(dg<10){const w=1-smooth(6.2,10,dg),green=raw(...q.cup)+.021*dx+.014*dz+.0025*Math.sin(dx*.7)*dz;weighted+=green*w;weight+=w;blend=Math.max(blend,w)}
 }
 if(weight>0)h=lerp(h,weighted/weight,blend);
 if(course.id==='ginza'&&s!=='green'&&s!=='tee')h=lerp(base(x,z),h,1-smooth(14,17,Math.abs(x)));
 return dry(h);
}
