import * as T from 'three';
import {advanceFragment,blastSites,pickBlast,streetResidents} from './detroit-streets.js?v=205';
import {createResidents} from './detroit-residents.js?v=205';

const {min,max,sin,cos,PI,hypot}=Math;
const noise=`
  float hash21(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float cloud(vec2 p){
    vec2 b=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash21(b),hash21(b+vec2(1,0)),f.x),
      mix(hash21(b+vec2(0,1)),hash21(b+1.),f.x),f.y);
  }
  float billow(vec2 p){
    return .56*cloud(p)+.27*cloud(p*2.21)+.13*cloud(p*4.8)+.04*cloud(p*9.);
  }
`;
function smokeLayer(limit){
  const geometry=new T.PlaneGeometry(1,1);
  const heat=new T.InstancedBufferAttribute(new Float32Array(limit*3),3);
  geometry.setAttribute('plume',heat);
  const material=new T.ShaderMaterial({
    depthWrite:false,transparent:true,
    vertexShader:`
      attribute vec3 plume;
      varying vec3 life;
      varying vec2 point;
      void main(){
        life=plume;point=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:noise+`
      varying vec3 life;
      varying vec2 point;
      void main(){
        float age=life.x;
        float n=billow(point*2.8+life.z-vec2(.15,.7)*age);
        float d=length(point)+.85*(.47-n);
        float density=(1.-smoothstep(.38,.94,d))*life.y;
        float hot=(1.-smoothstep(.05,1.23,age))*(1.02-.67*d+.93*(n-.48));
        vec3 soot=mix(vec3(.026,.021,.022),vec3(.18,.167,.154),clamp(.62*n+.24*point.y+.095*age,0.,1.));
        vec3 fire=mix(vec3(.51,.021,.002),vec3(2.25,.55,.024),smoothstep(.27,.88,hot));
        fire+=vec3(1.3,.91,.48)*smoothstep(.91,1.33,hot);
        gl_FragColor=vec4(mix(soot,fire,smoothstep(.11,.45,hot)),density);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.InstancedMesh(geometry,material,limit);
  mesh.renderOrder=5;mesh.frustumCulled=false;
  return {mesh,heat};
}

// A broken outer skin exposes the charred, load-bearing inner wall. The
// unbroken structure retains the same footprint used by shot collision.
function wallDamage(){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
    uniforms:{age:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:noise+`
      uniform float age;
      varying vec2 p;
      void main(){
        float n=billow(p*5.);
        float d=length(p)+.58*(.5-n);
        float a=(1.-smoothstep(.58,.94,d))*(1.-smoothstep(7.,12.,age));
        float cut=step(.4,d);
        vec3 colour=mix(vec3(.008,.006,.007),vec3(.15,.086,.051)*n,cut);
        float edge=1.-smoothstep(.014,.078,abs(d-.4));
        float metal=1.-smoothstep(.016,.045,abs(p.y+.134*p.x-.14));
        colour+=.045*metal;
        colour+=vec3(2.8,.31,.016)*edge*n*exp(-age*.56);
        gl_FragColor=vec4(colour,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  return new T.Mesh(new T.PlaneGeometry(1,1),material);
}

function debris(parent,facade,limit){
  const geometry=new T.BoxGeometry();
  // The outward side of a chunk samples its original facade atlas bay.
  const patch=new T.InstancedBufferAttribute(new Float32Array(limit*4),4);
  geometry.setAttribute('patchUV',patch);
  const material=new T.MeshLambertMaterial({map:facade});
  material.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 patchUV; varying float skin;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      skin=step(.9,normal.z)*step(.0001,abs(patchUV.z));
      vMapUv=patchUV.xy+uv*patchUV.zw;
    `);
    s.fragmentShader='varying float skin;\n'+s.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb*=mix(vec3(1.),texture2D(map,vMapUv).rgb,skin);');
  };
  const pieces=new T.InstancedMesh(geometry,material,limit);
  const sparks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffbf57,toneMapped:false}),limit);
  for(const m of [pieces,sparks]){
    m.frustumCulled=false;m.count=0;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(m);
  }
  return {pieces,sparks,patch};
}

export function createDetroit(stage,course,field,facade,mobile,reduce,onBlast){
  const sites=streetResidents(course,field),residents=createResidents(stage,field,sites,mobile,reduce);
  const group=new T.Group(),limit=mobile?48:78;
  group.name='Detroit · facade burst';group.visible=false;stage.add(group);
  const {pieces,sparks,patch}=debris(group,facade,limit);
  const {mesh:smoke,heat}=smokeLayer(mobile?13:20);
  smoke.count=0;
  const scar=wallDamage();
  const flare=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({
    color:0xffb139,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
  }));
  group.add(smoke,flare,scar);
  const obj=new T.Object3D(),projected=new T.Vector3(),tint=new T.Color(),axis=new T.Vector3(0,0,1);
  const fragments=[],clouds=[],embers=[];
  let timer=3.5+Math.random()*3.5,age=0,time=0,last=null,hole,heard=false;
  function start(source){
    const {x,y,z,nx,nz,size,lot,ux,uz,width}=source;
    last=source;timer=13+Math.random()*14;age=0;heard=false;group.visible=true;
    const yaw=Math.atan2(nx,nz),direction=nz*ux-nx*uz;
    scar.position.set(x+nx*.045,y,z+nz*.045);scar.rotation.y=yaw;
    scar.scale.set(size*2.22,size*1.81,1);
    flare.position.set(x+nx*size*.55,y,z+nz*size*.55);
    fragments.length=embers.length=clouds.length=0;
    const floor=lot.base+(lot.storefront&&lot.top-lot.base>7?min(4.3*lot.levelScale,(lot.top-lot.base)*.41):0);
    const height=102.4*(lot.levelScale||1);
    const cols=mobile?5:7,rows=mobile?4:5;
    for(let i=0;i<limit;i++){
      const tile=i<rows*cols,frame=!tile&&i%3===0;
      const dx=tile?((i%cols+.5)/cols-.5)*size:(Math.random()-.5)*size;
      const dy=tile?((Math.floor(i/cols)+.5)/rows-.5)*size*.8:(Math.random()-.5)*size;
      const w=tile?size/cols:frame?.095:.17+Math.random()*.31;
      const h=tile?size*.8/rows:frame?.95+Math.random()*1.1:w*.57;
      const r=tile?.27:.14,v=4+Math.random()*12,lateral=dx*2+(Math.random()-.5)*9;
      const u=((lot.style||0)+.5+.976*dx/width)/8;
      const du=tile?.976*w*direction/(8*width):0;
      const colour=tile?lot.wallColor:frame?0x32363d:[0x94bbc9,0x944e36,0x846455,0xd6b18e][i%4];
      fragments.push({
        x:x+ux*dx+nx*(r+.07),y:y+dy,z:z+uz*dx+nz*(r+.07),
        vx:nx*v+ux*lateral,vy:1+dy+Math.random()*12,vz:nz*v+uz*lateral,
        r,w:w*(.74+Math.random()*.26),h:h*(.72+Math.random()*.28),d:tile?.185:frame?.087:.135,yaw,spin:(Math.random()-.5)*16,bounces:0,
        colour,uv:[u-du/2,(y+dy-h*.5-floor)/height,du,h/height]
      });
      const angle=Math.random()*2*PI,speed=8+Math.random()*20;
      embers.push({vx:nx*speed+ux*cos(angle)*14,vy:sin(angle)*15+7,vz:nz*speed+uz*cos(angle)*14,life:.48+Math.random()*1.06});
    }
    const num=smoke.instanceMatrix.count;
    for(let i=0;i<num;i++){
      const angle=i*2.4;
      clouds.push({dx:cos(angle),dy:sin(angle),spin:Math.random()*4,
        delay:i===0?0:Math.random()*.31,seed:Math.random()*23,life:2+Math.random()*4.7});
    }
  }
  function advance(dt,camera,wind,ball){
    const {x,y,z,nx,nz,ux,uz,size,dist}=last;
    age+=dt;
    if(!heard&&age>=dist/343){heard=true;onBlast(dist)}
    scar.material.uniforms.age.value=age;
    flare.visible=age<.47;
    flare.scale.setScalar(size*(.3+min(1,age*6)*.68));
    flare.material.opacity=.78*max(0,1-age/.4)**2;
    pieces.count=0;
    for(const f of fragments){
      if(f.done)continue;
      for(let t=dt;t>0;t-=1/45){
        if(!advanceFragment(f,min(1/45,t),field,sites)){f.done=true;break}
      }
      if(f.done||age>5.2||hypot(f.x-ball.x,f.z-ball.z)<4||hypot(f.x-camera.position.x,f.z-camera.position.z)<4){f.done=true;continue}
      const n=pieces.count++,spin=f.spin*age;
      obj.position.set(f.x,f.y,f.z);obj.rotation.set(spin,f.yaw+spin*.56,spin*.88);
      obj.scale.set(f.w,f.h,f.d).multiplyScalar(min(1,(5.2-age)*2.5));obj.updateMatrix();
      pieces.setMatrixAt(n,obj.matrix);pieces.setColorAt(n,tint.setHex(f.colour));
      patch.setXYZW(n,...f.uv);
    }
    pieces.instanceMatrix.needsUpdate=true;patch.needsUpdate=true;
    if(pieces.instanceColor)pieces.instanceColor.needsUpdate=true;
    sparks.count=0;
    for(const e of embers){
      if(age>e.life)continue;
      const t=age*(1-.27*age),s=.08*(1-age/e.life);
      obj.position.set(x+t*e.vx,y+t*e.vy-4.9*age*age,z+t*e.vz);
      if(obj.position.y<field.ground(obj.position.x,obj.position.z)+1.9)continue;
      obj.lookAt(obj.position.x+e.vx,obj.position.y+e.vy-9.81*age,obj.position.z+e.vz);
      obj.scale.set(s,s,s*8);obj.updateMatrix();sparks.setMatrixAt(sparks.count++,obj.matrix);
    }
    sparks.instanceMatrix.needsUpdate=true;
    smoke.count=0;
    for(const a of clouds){
      const t=age-a.delay;
      if(t<0||t>=a.life)continue;
      const f=1-Math.exp(-5*t),u=a.dx*f*size*.82,n=(.27+.65*f)*size;
      obj.position.set(x+nx*n+ux*u+wind.x*t*.39,y+size*a.dy*f*.62+t*2.37,z+nz*n+uz*u+wind.z*t*.39);
      obj.quaternion.copy(camera.quaternion).multiply(rotation.setFromAxisAngle(axis,a.spin+t*.27));
      obj.scale.setScalar(size*(.26+1.15*f+.29*t));obj.updateMatrix();
      const i=smoke.count++;
      smoke.setMatrixAt(i,obj.matrix);
      heat.setXYZ(i,t,max(0,1-t/a.life)**1.47*(.82-.52*f),a.seed);
    }
    smoke.instanceMatrix.needsUpdate=true;heat.needsUpdate=true;
  }
  const rotation=new T.Quaternion();
  function update(dt,camera,ball,index,wind,allowStart){
    if(index!==hole){
      hole=index;group.visible=false;last=null;timer=3.5+Math.random()*3.5;
    }
    time+=dt;residents.update(time,ball);
    if(reduce||dt<=0)return;
    if(group.visible){
      if(age<7)advance(dt,camera,wind,ball);
      else{
        age+=dt;scar.material.uniforms.age.value=age;
        if(age>=12)group.visible=false;
      }
    }
    timer-=dt;
    if(timer>0||!allowStart)return;
    camera.updateMatrixWorld();
    const list=blastSites(field,sites,camera.position,(x,y,z)=>{
      projected.set(x,y,z).project(camera);
      return projected.z>=-1&&projected.z<=1?projected:null;
    });
    const source=pickBlast(list,last);
    if(!source){timer=1.6;return}
    start(source);advance(dt,camera,wind,ball);
  }
  return {update,dispose(){
    residents.dispose();group.removeFromParent();
    for(const mesh of group.children){
      mesh.geometry.dispose();mesh.material.dispose();
      if(mesh.isInstancedMesh)mesh.dispose();
    }
  }};
}
