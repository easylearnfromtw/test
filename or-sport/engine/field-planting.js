import {filterMappedSurface} from './surface-filter.js?v=204';
import * as T from 'three';
import {hash,segmentDistance} from './tokyo-field.js?v=191';

// Crossed renders of the actual high-resolution specimens. Three different
// azimuths preserve the branch silhouette when seen from above and from the side.
export function treeCrown(tex,fir){
  const vertices=[],uv=[],indices=[];
  const height=fir?1:8,width=height*(fir?1.03:1.13);
  for(let i=0;i<3;i++){
    const a=Math.PI*i/3,dx=width*Math.cos(a)/2,dz=width*Math.sin(a)/2;
    const u=(i%2)*.5+.002,j=vertices.length/3;
    vertices.push(-dx,0,-dz,dx,0,dz,dx,height,dz,-dx,height,-dz);
    uv.push(u,.002,u+.496,.002,u+.496,.998,u,.998);
    indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const material=new T.MeshLambertMaterial({map:tex,alphaTest:.25,side:T.DoubleSide});
  // Prefilter opacity before the cutout. Screen-space dithering breaks up
  // the silhouette when several layers overlap against a bright sky.
  const filterCrown=filterMappedSurface(material).onBeforeCompile;
  // Foliage lighting comes from the crown, not each card's back face.
  material.onBeforeCompile=s=>{
    filterCrown(s);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));');
  };
  return {geometry,material};
}

export function fieldProps(stage,course,field,kit,mobile,trees){
  if(!kit)return null;
  const groups=[],m=new T.Object3D(),points={},limits={grass:360,shrub:96,bench:64,lantern:96,hydrant:52};
  for(const [name,limit] of Object.entries(limits)){
    const root=kit.models[name];
    if(!root)continue;
    const items=points[name]=[],parts=[],max=mobile?Math.ceil(limit*.65):limit;
    root.traverse(o=>{
      if(!o.isMesh)return;
      const geometry=o.geometry.clone().applyMatrix4(o.matrixWorld);
      const material=o.material;
      material.side=T.DoubleSide;
      material.roughness=name==='hydrant'?.55:.88;
      material.metalness=name==='hydrant'||name==='lantern'?.33:0;
      if(name==='grass'||name==='shrub'){
        filterMappedSurface(material);
        material.color.setHex(name==='grass'?0x97a652:0x9ea77b);
        material.transparent=false;material.alphaTest=.28;material.depthWrite=true;
      }
      const mesh=new T.InstancedMesh(geometry,material,max);
      mesh.name='CC0 '+name;mesh.count=0;mesh.castShadow=name!=='grass';mesh.receiveShadow=true;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      stage.add(mesh);parts.push(mesh);
    });
    groups.push({name,items,parts,max});
  }
  function add(name,x,y,z,angle,w=1,h=w,d=w){
    if(!points[name])return false;
    m.position.set(x,y,z);m.rotation.set(0,angle,0);m.scale.set(w,h,d);m.updateMatrix();
    points[name].push({x,z,matrix:m.matrix.clone()});
    return true;
  }
  // Real plants on the verge. No blades on roads, walls, in the cup or
  // inside buildings. Only the woody plants have solid stems.
  for(const [index,h] of course.holes.entries()){
    if(h.bridge)continue;
    const wild=!!points.grass;
    for(let s=7;s<h.length;s+=wild?4:10)for(const side of [-1,1]){
      const seed=hash(index*7403+side*771,s*79);
      const offset=course.rampart?11+seed*26:h.width+3+seed*(wild?41:9);
      const [x,z]=h.at(s,side*offset);
      const lane=field.laneAt(x,z);
      if(!lane||lane.d<lane.l.h.width+1.3||field.openPlaza(x,z)||field.roadDistance(x,z)<1)continue;
      if(segmentDistance(x,z,...h.tee,...h.at(180))<5)continue;
      const y=field.ground(x,z);
      if(y<.5||!['rough','jungle','deepRough','rock'].includes(field.lie(x,z)))continue;
      if(Math.abs(field.ground(x+1,z)-y)>.53)continue;
      if(seed<.39&&points.shrub){
        const k=(wild?.48:.72)+seed;
        add('shrub',x,y-.07,z,seed*17,k);
        trees.add(x,y,z,1.52*k,.07*k,.51*k,.16);
      }else if(wild){
        for(let n=0;n<6;n++){
          const a=hash(n+51,s+side*13)*6.28,b=hash(s+index*3,n*113)*1.7;
          const u=x+Math.sin(a)*b,v=z+Math.cos(a)*b;
          add('grass',u,field.ground(u,v)-.04,v,a,3.5+b,1.5+.8*seed,3.5+b);
        }
      }
    }
  }
  let lastX=Infinity,lastZ=Infinity;
  function focus(x,z){
    if(Math.hypot(lastX-x,lastZ-z)<22)return;
    lastX=x;lastZ=z;
    for(const {items,parts,max,name} of groups){
      const radius=name==='grass'?82:name==='shrub'?150:335;
      const near=[];
      for(const p of items){
        const d=(x-p.x)**2+(z-p.z)**2;
        if(d<=radius*radius){p.distance=d;near.push(p)}
      }
      if(near.length>max)near.sort((a,b)=>a.distance-b.distance);
      for(const mesh of parts){
        mesh.count=Math.min(near.length,max);
        for(let i=0;i<mesh.count;i++)mesh.setMatrixAt(i,near[i].matrix);
        mesh.instanceMatrix.needsUpdate=true;mesh.visible=mesh.count>0;
        if(mesh.count)mesh.computeBoundingSphere();
      }
    }
  }
  return {add,focus,dispose(){
    for(const {parts} of groups)for(const mesh of parts){
      mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose();
    }
  }};
}
