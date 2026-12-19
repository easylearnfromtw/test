import * as T from 'three';
// OR SPORT tailored garment surfaces. Independent two-sided cloth shells,
// sewn edge thickness, UV weave, and pose-driven sleeve/trouser creases.
const TAU=Math.PI*2;
const weaves=new Map();
const fabricProfiles={plain:[.91,.0014,5,7],poplin:[.82,.0010,6,8],
 wool:[.88,.0018,5,6],jersey:[.91,.0023,4,6],fleece:[.985,.0020,4,5],
 nylon:[.62,.0010,6,6],silk:[.59,.0008,5,6]};
function clothWeave(kind){
 if(weaves.has(kind))return weaves.get(kind);
 const N=64,data=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=(y*N+x)*4,warp=Math.sin(x*TAU/8),weft=Math.cos(y*TAU/8);
  const knot=((Math.imul(x+117,3571)^Math.imul(y+31,159733))>>>3&255)/127.5-1;
  const twill=Math.sin((x+y*1.5)*TAU/16),loop=Math.cos(y*TAU/8+warp*.92);
  const relief=kind==='wool'?18*twill+10*weft+7*knot:
    kind==='jersey'?18*warp+22*loop:kind==='fleece'?11*warp*weft+19*knot:
    kind==='nylon'?13*warp+18*weft+16*Math.cos(x*TAU/16)*Math.cos(y*TAU/16):
    kind==='silk'?12*warp+24*twill:25*warp+20*weft+9*warp*weft;
  const v=Math.round(128+relief);
  data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
 }
 const weave=new T.DataTexture(data,N,N,T.RGBAFormat);weave.wrapS=weave.wrapT=T.RepeatWrapping;
 weave.magFilter=T.LinearFilter;weave.minFilter=T.LinearMipmapLinearFilter;
 weave.generateMipmaps=true;weave.repeat.set(...fabricProfiles[kind].slice(2));weave.anisotropy=4;weave.needsUpdate=true;
 weaves.set(kind,weave);
 return weave;
}
export function clothMaterial(fabric='plain',color=0xffffff,vertexColors=true){
 const kind=Object.hasOwn(fabricProfiles,fabric)?fabric:'plain';
 const [roughness,bumpScale]=fabricProfiles[kind];
 const material=new T.MeshStandardMaterial({color,vertexColors,roughness,metalness:0,bumpMap:clothWeave(kind),bumpScale,side:T.DoubleSide});
 material.name=kind+' fabric';return material;
}
function gridIndices(rows,cols,ix,closeSides){
 const stride=cols+1,n=(rows+1)*stride;
 for(let layer=0;layer<2;layer++)for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const a=layer*n+i*stride+j,b=a+stride;
  if(layer===0)ix.push(a,b,a+1,a+1,b,b+1);
  else ix.push(a,a+1,b,a+1,b+1,b);
 }
 for(const row of [0,rows])for(let j=0;j<cols;j++){
  const a=row*stride+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n);
 }
 if(closeSides)for(let i=0;i<rows;i++)for(const col of [0,cols]){
  const a=i*stride+col,b=a+stride;ix.push(a,b,a+n,b,b+n,a+n);
 }
}
function alloc(rows,cols,dynamic=false){
 const n=(rows+1)*(cols+1),p=new Float32Array(2*n*3),colors=new Float32Array(p.length),uv=new Float32Array(2*n*2);
 const g=new T.BufferGeometry();const pos=new T.BufferAttribute(p,3);
 if(dynamic)pos.setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pos);g.setAttribute('color',new T.BufferAttribute(colors,3));
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 return {n,p,colors,uv,g};
}
function paint(a,i,c,shade=1){a[3*i]=c.r*shade;a[3*i+1]=c.g*shade;a[3*i+2]=c.b*shade;}
function profileAt(profile,y){
 let k=0;while(k<profile.length-2&&y>profile[k+1][0])k++;
 const a=profile[k],b=profile[k+1],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1);
 return [T.MathUtils.lerp(a[1],b[1],t),T.MathUtils.lerp(a[2],b[2],t),T.MathUtils.lerp(a[3]||0,b[3]||0,t)];
}
// profile: [height, lateral radius, depth radius, front-opening angle].
// A real inner layer and sewn rims leave the opening and hem visibly thick.
export function garmentShell(parent,name,profile,paintFn,{thickness=.012,rows=54,cols=96,fold=.007,fabric='plain'}={}){
 const a=alloc(rows,cols),ix=[],min=profile[0][0],max=profile[profile.length-1][0];
 function point(y,angle,offset=0){
  const [rx,rz]=profileAt(profile,y),u=(y-min)/(max-min);
  const wave=fold*(.45+.55*Math.pow(1-u,2))*(.62*Math.sin(7*angle+u*7)+.38*Math.sin(11*angle-u*4));
  return new T.Vector3(Math.sin(angle)*(rx+wave+offset),y,Math.cos(angle)*(rz+wave+offset));
 }
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const u=i/rows,v=j/cols,y=T.MathUtils.lerp(min,max,u),gap=profileAt(profile,y)[2],angle=gap+(TAU-2*gap)*v,k=i*(cols+1)+j;
  const c=new T.Color(paintFn(y,angle,u));
  for(let layer=0;layer<2;layer++){
   const l=k+layer*a.n,q=point(y,angle,-layer*thickness);
   a.g.attributes.position.setXYZ(l,q.x,q.y,q.z);paint(a.colors,l,c,layer?.58:1);
   a.uv[2*l]=v;a.uv[2*l+1]=u;
  }
 }
 gridIndices(rows,cols,ix,profile.some(p=>p[3]>0));a.g.setIndex(ix);a.g.computeVertexNormals();
 const m=new T.Mesh(a.g,clothMaterial(fabric));m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);
 return {mesh:m,point,profileAt:y=>profileAt(profile,y)};
}
// Volumetric 3D patch with a back face and edge walls (lapel, pocket welt).
export function garmentPatch(parent,name,points,color,thickness=.009){
 const p=[],ix=[],colors=[],uv=[],c=new T.Color(color),n=points.length;
 const xy=points.map(q=>new T.Vector2(q[0],q[1]));
 const tri=T.ShapeUtils.triangulateShape(xy,[]);
 for(let layer=0;layer<2;layer++)for(const q of points){p.push(q[0],q[1],q[2]-layer*thickness);colors.push(c.r*(layer?.65:1),c.g*(layer?.65:1),c.b*(layer?.65:1));uv.push(q[0]*2,q[1]*2);}
 for(const t of tri){ix.push(...t,t[2]+n,t[1]+n,t[0]+n);}
 for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(i,j,i+n,j,j+n,i+n);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new T.Mesh(g,clothMaterial());m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
// Hollow animated cloth, not a painted limb: full lining and thick rims.
// Wrinkles depend on curvature and follow the skeletal motion, not a physics simulation.
export function garmentLimb(root,name,radii,paintFn,{thickness=.009,rows=36,cols=32,fold=.010,cuff=false,buttons=false,fabric='plain'}={}){
 const a=alloc(rows,cols,true),ix=[];
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const u=i/rows,v=j/cols,angle=v*TAU,k=i*(cols+1)+j,c=new T.Color(paintFn(u,angle));
  for(let layer=0;layer<2;layer++){const l=k+layer*a.n;paint(a.colors,l,c,layer?.60:1);a.uv[2*l]=v;a.uv[2*l+1]=u;}
 }
 gridIndices(rows,cols,ix,false);a.g.setIndex(ix);
 const mat=clothMaterial(fabric),mesh=new T.Mesh(a.g,mat);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
 const studs=[];
 if(buttons){const bg=new T.SphereGeometry(1,12,8),bm=new T.MeshStandardMaterial({color:0x17171a,roughness:.48});
  for(let i=0;i<4;i++){const m=new T.Mesh(bg,bm);m.scale.set(.009,.009,.004);m.name=name+' sleeve button';root.add(m);studs.push(m);}
 }
 const tmp=new T.Vector3(),normal=new T.Vector3(),bin=new T.Vector3(),lastAxis=new T.Vector3(),transport=new T.Quaternion();
 function update(points){
  // Seat the cloth into its adjoining hand/shoe rather than stopping at the joint plane.
  const controls=points.map(q=>q.clone());
  const last=controls.length-1,tail=controls[last].clone().sub(controls[last-1]);
  if(tail.lengthSq()>1e-8)controls[last].addScaledVector(tail.normalize(),.026);
  const path=new T.CatmullRomCurve3(controls,false,'centripetal');
  for(let i=0;i<=rows;i++){
   const u=i/rows,t=T.MathUtils.clamp(u,.001,.999),q=path.getPoint(u),axis=path.getTangent(t);
   if(axis.lengthSq()<.00001)axis.set(0,-1,0);
   if(i===0){
    normal.set(0,0,1).addScaledVector(axis,-axis.z);
    if(normal.lengthSq()<.01)normal.set(1,0,0).addScaledVector(axis,-axis.x);
    normal.normalize();
   }else{
    transport.setFromUnitVectors(lastAxis,axis);normal.applyQuaternion(transport);
    normal.addScaledVector(axis,-normal.dot(axis)).normalize();
   }
   lastAxis.copy(axis);bin.crossVectors(axis,normal).normalize();
   const f=u*(radii.length-1),h=Math.min(radii.length-2,Math.floor(f)),r=T.MathUtils.lerp(radii[h],radii[h+1],f-h);
   const prev=path.getTangent(Math.max(.001,t-.025)),next=path.getTangent(Math.min(.999,t+.025)),bend=T.MathUtils.clamp(1-prev.dot(next),0,.5);
   const envelope=Math.sin(Math.PI*u),crease=fold*(.40+2*bend)*envelope;
   for(let j=0;j<=cols;j++){
    const angle=j/cols*TAU;
    const ripple=crease*(.7*Math.sin(u*33+2*angle)+.3*Math.cos(u*52-3*angle));
    const rib=cuff&&u>.91?.0018*Math.cos(angle*20):0;
    for(let layer=0;layer<2;layer++){
     const radius=Math.max(.014,r+ripple+rib-layer*thickness),k=i*(cols+1)+j+layer*a.n;
     tmp.copy(q).addScaledVector(normal,radius*.93*Math.cos(angle)).addScaledVector(bin,radius*Math.sin(angle));
     a.g.attributes.position.setXYZ(k,tmp.x,tmp.y,tmp.z);
    }
   }
   if(studs.length){for(let j=0;j<studs.length;j++)if(i===Math.round(rows*(.81+j*.043))){
    const outward=bin.clone().multiplyScalar(.83).addScaledVector(normal,.56).normalize();
    studs[j].position.copy(q).addScaledVector(outward,r+.003);
    studs[j].quaternion.setFromUnitVectors(new T.Vector3(0,0,1),outward);
   }}
  }
  a.g.attributes.position.needsUpdate=true;a.g.computeVertexNormals();a.g.computeBoundingBox();a.g.computeBoundingSphere();
 }
 return {g:a.g,material:mat,update,dispose(){a.g.dispose();mat.dispose();for(const m of studs)m.removeFromParent();if(studs.length){studs[0].geometry.dispose();studs[0].material.dispose();}}};
}
