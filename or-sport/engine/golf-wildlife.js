import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

const catalog = {
  deer:{body:1.83,walk:1.14},
  sheep:{body:1.38,walk:.68},
  chicken:{body:.54,walk:.48}
};
const farmHoles={iceland:2,central:1,alps:1,kyoto:2,nanjing:4,taroko:17};
const mountainHoles={central:0,alps:0,taroko:0,hongkong:0,kyoto:4,nanjing:3};
const key=(course)=>'orGolfPasture:'+course;
const safeSave=(course,s)=>{try{localStorage.setItem(key(course),JSON.stringify(s))}catch{}};
function loadFarm(course){
  try{
    const state=JSON.parse(localStorage.getItem(key(course))||'null');
    if(state&&Number.isInteger(state.count)&&state.count>=2&&state.count<=6&&Number.isFinite(state.fed))return state;
  }catch{}
  return {count:2,fed:0};
}
const root=new URL('../assets/wildlife-cc0/',import.meta.url);
const cache=new Map(),loader=new GLTFLoader();
async function readAnimal(type){
  if(!cache.has(type)){
    cache.set(type,loader.loadAsync(new URL(type+'.glb?v=191',root).href)
      .catch(e=>{cache.delete(type);throw e}));
  }
  return cache.get(type);
}

export function createGolfWildlife(stage,{course,ground,surface,solid,obstacles,mobile,reduce}){
  const {id}=course,park=farmHoles[id],mountain=mountainHoles[id];
  if(park==null&&mountain==null)return null;
  const family=loadFarm(id),group=new T.Group(),animals=[];
  group.name='Golf wildlife and pasture';stage.add(group);
  let farm,area=-1,dead=false;
  function station(h,d,offset){
    if(h.at)return h.at(d,offset);
    const dx=h.cup[0]-h.tee[0],dz=h.cup[1]-h.tee[1],l=Math.hypot(dx,dz);
    return [h.tee[0]+(dx*d+dz*offset)/l,h.tee[1]+(dz*d-dx*offset)/l];
  }
  function walkable(x,z){
    const y=ground(x,z);
    return Number.isFinite(y)&&!['water','sand','street','rock','green','tee','deck','roof'].includes(surface(x,z))&&
      Math.abs(y-ground(x+1,z))<.36&&Math.abs(y-ground(x,z+1))<.36&&(!solid||solid(x,z)<y+.48);
  }
  function chooseBed(index,offsets){
    const h=course.holes[index];
    for(const [d,side] of [[21,1],[34,-1],[49,1],[62,-1],[92,1],[109,-1],[138,1],[166,-1]]){
      for(const offset of offsets){
        const [x,z]=station(h,d,side*offset);
        if([-4,0,4].every(u=>[-4,0,4].every(v=>walkable(x+u,z+v))))return {x,z};
      }
    }
    return null;
  }
  if(park!=null){
    // The enclosure is visible from a safe lie near the start of a hole.
    const pastureHoles=[park,...course.holes.map((_,i)=>i).filter(i=>i!==park)];
    for (const index of pastureHoles){
      const bed=chooseBed(index,[24,29,34,43,53]);
      if(bed){farm={...bed,hole:index};break}
    }
  }
  const habitat=mountain!=null?chooseBed(mountain,[26,32,43,55,69]):null;
  const fence=new T.Group();group.add(fence);
  const wood=new T.MeshStandardMaterial({color:0x816343,roughness:.92});
  const box=new T.BoxGeometry(1,1,1);
  const farmBounds=[];
  function log(x,y,z,w,h,d){
    const m=new T.Mesh(box,wood);m.position.set(x,y,z);m.scale.set(w,h,d);
    m.castShadow=m.receiveShadow=true;fence.add(m);
    farmBounds.push({minX:x-w*.5,maxX:x+w*.5,minZ:z-d*.5,maxZ:z+d*.5,base:y-h*.5,top:y+h*.5});
  }
  if(farm){
    for(const side of [-1,1])for(let i=-3;i<=3;i++){
      const x=farm.x+side*5.1,z=farm.z+i*1.8,y=ground(x,z);
      log(x,y+.63,z,.17,1.4,.19);
      if(i<3)for(const h of [.48,1])log(x,ground(x,z+.9)+h,z+.9,.115,.14,1.81);
      if(i>-3&&i<3)continue;
      for(let j=-2;j<=2;j++){
        const a=farm.x+j*1.7;
        log(a,ground(a,z)+.66,z,.19,1.43,.19);
        log(a+.84,ground(a+.84,z)+.97,z,1.7,.13,.12);
      }
    }
    for(const side of [-1,1]){
      const x=farm.x+side*2.34,z=farm.z+3.3;
      log(x,ground(x,z)+.31,z,1.24,.54,.76);
      log(x,ground(x,z)+.61,z,1.28,.083,.8);
    }
    obstacles.push(...farmBounds);
  }
  function add(type,center,index,tame){
    const pivot=new T.Group();group.add(pivot);pivot.visible=false;
    const a={pivot,index,center,tame,type,age:index*.7,x:center.x,z:center.z};
    animals.push(a);
    readAnimal(type).then(gltf=>{
      if(dead)return;
      const model=clone(gltf.scene);
      const bounds=new T.Box3().setFromObject(model);
      const size=bounds.getSize(new T.Vector3()),middle=bounds.getCenter(new T.Vector3());
      const scale=catalog[type].body/Math.max(size.x,size.y,size.z,.0001);
      model.scale.setScalar(scale);
      model.position.set(-middle.x*scale,-bounds.min.y*scale,-middle.z*scale);
      model.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=!mobile}});
      pivot.add(model);
      const idle=gltf.animations.find(c=>/idle|peck|eat/i.test(c.name));
      const step=gltf.animations.find(c=>/walk|slow|trot|run/i.test(c.name));
      if(idle||step){
        a.mixer=new T.AnimationMixer(model);
        if(idle)a.idle=a.mixer.clipAction(idle).play();
        if(step)a.step=a.mixer.clipAction(step).play();
      }
      a.ready=true;
    }).catch(e=>console.warn('Wildlife model unavailable',type,e));
  }
  if(habitat)for(let i=0;i<(mobile?2:4);i++)add('deer',habitat,i,false);
  function sync(){
    if(!farm)return;
    const type=id==='kyoto'||id==='nanjing'?'chicken':'sheep';
    const count=animals.filter(a=>a.tame).length;
    for(let i=count;i<family.count;i++)add(type,farm,i,true);
  }
  sync();
  function update(dt,ball,hole){
    area=hole;
    fence.visible=!!farm&&hole===farm.hole;
    for(const a of animals){
      const visible=a.ready&&hole===(a.tame?farm.hole:mountain)&&
        Math.hypot(ball.x-a.center.x,ball.z-a.center.z)<145;
      a.pivot.visible=!!visible;
      if(!visible)continue;
      const feeding=a.tame&&Date.now()-family.fed<35000;
      const v=catalog[a.type].walk;
      if(!reduce)a.age+=dt*(feeding?.13:v);
      const seed=a.index*2.3999,range=a.tame?2.56:4.9;
      const x=a.center.x+Math.cos(seed+a.age*.42)*range;
      const z=a.center.z+Math.sin(seed+a.age*.37)*range;
      let dx=x-a.x,dz=z-a.z;
      if(!reduce&&walkable(x,z)){
        const len=Math.hypot(dx,dz);
        const k=Math.min(1,dt*v/Math.max(.01,len));
        a.x+=dx*k;a.z+=dz*k;
        if(len>.1)a.pivot.rotation.y=Math.atan2(dx,dz);
      }
      a.pivot.position.set(a.x,ground(a.x,a.z),a.z);
      if(a.mixer){
        const walking=!feeding&&!reduce;
        if(a.idle)a.idle.weight=walking&&a.step?0:1;
        if(a.step)a.step.weight=walking||!a.idle?1:0;
        a.mixer.update(reduce?0:dt);
      }
    }
  }
  return {
    update,visible:()=>!!farm&&area===farm.hole,
    state(){return {count:family.count,animal:id==='kyoto'||id==='nanjing'?'雞隻':'綿羊',fed:family.fed}},
    feed(){family.fed=Date.now();safeSave(id,family)},
    adopt(){
      if(family.count>=6)return;
      family.count++;safeSave(id,family);sync();
    },
    dispose(){
      dead=true;animals.forEach(a=>a.mixer?.stopAllAction());
      // The GLTF cache owns model resources and reuses them at the next farm.
      group.removeFromParent();wood.dispose();box.dispose();
    }
  };
}

// The CC0 Barn Swallow is a static scan. Bend only the outer wing vertices
// for a fast, shallow wingbeat, preserving the forked tail and body.
export function createSwallows(stage,{mobile,reduce,height,onCall}){
  const count=mobile?4:7,countPhase={value:0},marker=new T.Object3D();
  const toward=new T.Vector3();
  let mesh=null,material=null,dead=false,elapsed=0,pass=null,previousHole=-1,next=3.5,serial=0;
  readAnimal('swallow').then(gltf=>{
    if(dead)return;
    let sample;
    gltf.scene.traverse(node=>{if(node.isMesh&&!sample)sample=node});
    if(!sample)return;
    const g=sample.geometry;g.computeBoundingBox();
    const maxWing=Math.max(Math.abs(g.boundingBox.min.x),Math.abs(g.boundingBox.max.x));
    material=sample.material.clone();
    material.onBeforeCompile=shader=>{
      shader.uniforms.orSwallowWing=countPhase;
      shader.vertexShader='uniform float orSwallowWing;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float hinge=${(maxWing*.23).toFixed(5)};
        float lever=max(0.,abs(position.x)-hinge);
        float opening=orSwallowWing*clamp(lever/${(maxWing*.6).toFixed(5)},0.,1.);
        transformed.y+=sin(opening)*lever;
        transformed.x=sign(position.x)*(abs(position.x)+(cos(opening)-1.)*lever);
      `);
    };
    mesh=new T.InstancedMesh(g,material,count);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.name='Barn swallows';mesh.count=0;mesh.frustumCulled=false;
    mesh.castShadow=!mobile;stage.add(mesh);
  }).catch(e=>console.warn('Swallow model unavailable',e));
  return {
    update(dt,{camera,anchor,hole,weather,active}){
      if(!mesh||!active)return;
      if(hole!==previousHole||['night','rain','snow','mist'].includes(weather)){
        previousHole=hole;next=3.5;elapsed=0;pass=null;mesh.count=0;
        if(['night','rain','snow','mist'].includes(weather))return;
      }
      elapsed+=dt;
      if(!pass&&elapsed>=next){
        camera.getWorldDirection(toward);
        const len=Math.hypot(toward.x,toward.z);
        if(len<.2){next=elapsed+5;return}
        const fx=toward.x/len,fz=toward.z/len;
        const sign=serial++%2?1:-1,dx=fz*sign,dz=-fx*sign;
        const x=anchor.x+fx*28,z=anchor.z+fz*28;
        let y=anchor.y+4.8;
        for(let t=-43;t<48;t+=5){
          for(const s of [-4,3])y=Math.max(y,height(x+dx*t+fx*s,z+dz*t+fz*s)+3.3);
        }
        if(y-anchor.y>20){next=elapsed+10;return}
        pass={x,z,y,dx,dz,fx,fz,age:0};
      }
      if(!pass)return;
      const q=pass,t=q.age+=dt;
      if(t>=8.7){mesh.count=0;pass=null;next=elapsed+18+(serial%3)*11;return}
      if(t>3.8&&!q.called){q.called=true;onCall?.({kind:'swallow',distance:29,pan:.18,variation:.09})}
      for(let i=0;i<count;i++){
        const l=(t-4.35)*10-i*1.22,u=Math.sin(i*1.7)*2.9+Math.sin(t*.62+i*.35)*1.5;
        marker.position.set(q.x+q.dx*l+q.fx*u,q.y+Math.sin(t*1.2+i*1.2)*.57,q.z+q.dz*l+q.fz*u);
        marker.rotation.set(.035*Math.sin(t),Math.atan2(q.dx,q.dz),.30*Math.sin(t*.9+i*.4));
        marker.scale.setScalar(.29+(i%3)*.018);marker.updateMatrix();mesh.setMatrixAt(i,marker.matrix);
      }
      countPhase.value=reduce?0:Math.sin(t*34)*(.42+.18*Math.cos(t*2.8));
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
    },
    dispose(){dead=true;mesh?.removeFromParent();mesh?.dispose();material?.dispose()}
  };
}
