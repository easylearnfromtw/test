import * as T from 'three';
import {hash} from './tokyo-field.js?v=191';
import {structure} from './bridge.js?v=191';
const {sin,cos,PI}=Math;

// One mesh shared by the groves. Each frond bends from its midrib down to
// the tips of paired leaflets. The trunk and crown scale with their collider.
export function datePalm(mobile,avenue=false){
  const {quad,finish}=structure('吉薩・椰棗樹',0,0,0);
  const ring=(j,h,r)=>[cos(j*PI/4)*r,h,sin(j*PI/4)*r];
  for(let i=0;i<32;i++){
    const r=i<2?.39:i>28?.32:.235+.03*sin(i*1.3),h=i*.28-.4;
    for(let j=0;j<8;j++)quad(ring(j,h,r),ring(j,h+.32,r+.058),
      ring(j+1,h+.32,r+.058),ring(j+1,h,r),[0x805138,0x855a39,0x966d47][(i+j)%3]);
  }
  const count=avenue?(mobile?4:6):mobile?7:11;
  const fronds=avenue?14:22;
  for(let i=0;i<fronds;i++){
    const angle=i*2.4,dx=cos(angle),dz=sin(angle),t=i/fronds;
    const color=[0x6d832c,0x49672b,0x728433,0x617a34,0x96a33e][i%5];
    const point=(u,s=0,down=0)=>{
      const r=u*(2.1+1.74*sin(t*3));
      return [r*dx-s*dz,8.45+u*(5.8-t*4.3)-u*u*(2.3+t*1.66)-down,r*dz+s*dx];
    };
    for(let j=0;j<count;j++){
      const a=j/count,b=(j+1)/count;
      const w=.09+.49*sin(a*3.1)**.72;
      for(const s of [-1,1]){
        quad(point(a),point(b),point(b,s*.092),point(a,s*.092),color);
        quad(point(a),point(b-.009),point(b+.085,s*w*.78,w*.75),point(b+.063,s*w,w*.65),color);
      }
    }
  }
  const mesh=finish(),g=new T.BufferGeometry();
  g.setIndex(new T.BufferAttribute(mesh.index,1));
  for(const key of ['position','color'])g.setAttribute(key,new T.BufferAttribute(mesh[key],3));
  g.computeVertexNormals();
  return g;
}

export function dateGroves(stage,c,field,trees,mobile,batches){
  const items=[],m=new T.Object3D();
  function plant(x,z,k,terrace=false){
    const q=field.laneAt(x,z);
    if((q&&q.d<q.l.h.width+4)||field.roadDistance(x,z)<2)return;
    const y=terrace?field.solidHeight(x,z):field.ground(x,z);
    if(field.solidHeight(x,z)>y||items.some(p=>Math.hypot(p.x-x,p.z-z)<4.3))return;
    items.push({x,y,z,k});
    trees.add(x,y,z,10.5*k,.26*k,2.37*k,.68);
  }
  // Leave the axis clear for the moon and keep the crowns outside the capitals.
  const approach=c.holes[0];
  for(const s of [-1,1]){
    for(const [d,u,k] of [[35,37,1.89],[43,40,1.47],[51,44,1.23],[58,36,1.62],[74,37,1.95],[90,39,1.38]]){
      plant(...approach.at(d,-s*u),k);
    }
    for(const [x,k] of [[308,1.24],[327,1.74],[337,1.16]])plant(x,843+s*10,k,true);
  }
  for(const [i,h] of c.holes.entries()){
    if(i===0||i>=3&&i<=10)continue;
    for(const sign of [-1,1]){
      const side=sign*(h.width+10+hash(i*137,sign)*8);
      for(let j=0;j<4;j++)plant(...h.at(23+j*6+hash(i*23,j)*8,side+sin(i*5+j*2)*5),.7+.64*hash(i*41,j*217+sign));
    }
  }
  for(const [x,z,n] of [[477,568,32],[536,364,26],[280,755,20],[382,309,19],[180,669,14]]){
    for(let i=0;i<n;i++){
      const a=i*2.4,r=Math.sqrt(i)*9;
      plant(x+r*cos(a),z+r*sin(a),.75+.75*hash(i*134,x));
    }
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95});
  // Cull whole neighbourhoods together and reuse the same geometry and material.
  const cells=new Map(),geometry=datePalm(mobile);
  for(const p of items){
    const key=Math.floor(p.x/180)+':'+Math.floor(p.z/180);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(p);
  }
  for(const group of cells.values()){
    const grove=new T.InstancedMesh(geometry,mat,group.length);
    group.forEach(({x,y,z,k},i)=>{
      m.position.set(x,y,z);m.rotation.y=i*2.4;m.scale.setScalar(k);m.updateMatrix();
      grove.setMatrixAt(i,m.matrix);
    });
    grove.name='河谷椰棗林';grove.castShadow=grove.receiveShadow=true;
    grove.computeBoundingSphere();stage.add(grove);batches.push(grove);
  }
  return items;
}
