import * as T from 'three';

// An irregular canopy, branch forks and clusters of leaves, in metres.
// The high-detail geometry is instanced only around the player.
export function canopyGeometry(detailed){
  const pos=[],color=[],idx=[];
  const {sin,cos,PI}=Math;
  let state=819;
  function rng(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  function vertex(x,y,z,shade){
    pos.push(x,y,z);color.push(shade*.96,shade,shade*.91);
    return pos.length/3-1;
  }
  function crown(x,y,z,r,h,seed){
    const m=detailed?6:3,n=detailed?9:6;
    for(let j=0;j<=m;j++){
      const a=PI*(j/m-.5);
      const start=pos.length/3;
      for(let i=0;i<n;i++){
        const u=PI*2*i/n+seed+.13*j;
        const len=r*(.86+.31*rng())*cos(a);
        const dy=h*(sin(a)+.19*(rng()-.5)*cos(a));
        vertex(x+sin(u)*len,y+dy,z+cos(u)*len,.75+.28*sin(a)+rng()*.19);
        if(!j)continue;
        const p=start+i,q=start+(i+1)%n;
        idx.push(p-n,q-n,p,p,q-n,q);
      }
    }
    if(detailed){
      for(let i=0;i<38;i++){
        const u=i*2.3999,a=Math.asin(2*rng()-1),size=.12+.22*rng();
        const px=x+sin(u)*cos(a)*r,py=y+sin(a)*h,pz=z+cos(u)*cos(a)*r;
        const t=vertex(px+size*cos(u),py,pz-size*sin(u),.92+.41*rng());
        vertex(px+sin(u)*size,py+size*.74,pz+cos(u)*size,1.04+.31*rng());
        vertex(px-size*cos(u),py-.54*size,pz+size*sin(u),.63+.42*rng());
        idx.push(t,t+1,t+2);
      }
    }
  }
  for(let i=0;i<6;i++){
    const a=i*2.3999,d=1.08+.28*rng();
    crown(sin(a)*d,4.5+.75*rng(),cos(a)*d,1.21+.28*rng(),1.49+.34*rng(),a);
  }
  crown(0,5.95,0,1.71,1.91,1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
