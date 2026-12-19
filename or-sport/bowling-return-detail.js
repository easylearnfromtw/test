// Shared visible and physical geometry for the central lane, gutters and return chute.
export const BOWL_RETURN={lane:1.65,channelX:1.99,halfWidth:.34,outer:2.33,maxCenter:2.075,deck:.055,entry:-13.65,rampEnd:-15.45,exit:-19.35,floor:-1.05};
const C=BOWL_RETURN;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function gutterSurface(x){
 const u=Math.min(C.halfWidth,Math.abs(Math.abs(x)-C.channelX));
 return C.deck+Math.sqrt(.40*.40-C.halfWidth*C.halfWidth)-Math.sqrt(.40*.40-u*u);
}
export function returnSurface(x,z){
 const entryHeight=Math.abs(x)<=C.lane?C.deck:gutterSurface(x);
 const t=clamp((C.entry-z)/(C.entry-C.rampEnd),0,1);
 return entryHeight+(C.floor-entryHeight)*t;
}
// A rolling sphere must clear the entire curved surface, not just the point under its center.
export function ballSupport(x,z,r,laneHeight){
 const surface=(a,b)=>b<=C.entry?returnSurface(a,b):Math.abs(a)<=C.lane?C.deck+laneHeight(a,b):gutterSurface(a);
 if(z>C.entry+r&&Math.abs(x)<C.lane-r)return C.deck+laneHeight(x,z)+r;
 let height=-Infinity;
 const nx=24,nz=z<C.entry+r&&z>C.rampEnd-r?12:2;
 for(let i=0;i<=nx;i++){
  const dx=r*(2*i/nx-1),span=Math.sqrt(Math.max(0,r*r-dx*dx));
  for(let j=0;j<=nz;j++){const dz=span*(2*j/nz-1);height=Math.max(height,surface(x+dx,z+dz)+Math.sqrt(Math.max(0,r*r-dx*dx-dz*dz)));}
 }
 return height+.002;
}
export function buildChannelSurface(T,x0,x1,z0,z1,height,material,nx=32,nz=1){
 const geo=new T.PlaneGeometry(x1-x0,z0-z1,nx,nz);geo.rotateX(-Math.PI/2);geo.translate((x0+x1)/2,0,(z0+z1)/2);
 const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)));
 pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;return mesh;
}
