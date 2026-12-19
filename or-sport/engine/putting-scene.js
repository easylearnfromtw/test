import * as T from 'three';

const {sin,cos,PI,abs,hypot,max,min}=Math;
const tau=PI*2;
const M=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.87,...props});
const pebble=0xc4b096,gold=0xca9833,brick=0x913e34,roofGrey=0x545762;
let rand;
function randomSeed(){
  let state=951067;
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
}
function texturedStone(color=0xb29c84){
  const c=document.createElement('canvas');c.width=256;c.height=256;
  const g=c.getContext('2d'),noise=randomSeed();
  g.fillStyle='#696664';g.fillRect(0,0,256,256);
  for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
    const x=i*38+(j%2)*19,v=Math.round(161+noise()*64);
    g.fillStyle='rgb('+v+','+(v-3)+','+(v-10)+')';g.fillRect(x+1,j*32+1,37,31);
    for(let k=0;k<60;k++){
      g.fillStyle=k%2?'#ffffff26':'#1a131326';
      g.fillRect(x+1+noise()*35,j*32+1+noise()*29,1+noise()*4,1+noise()*2);
    }
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  return M(color,{map});
}
function blocks(group){
  const records=[];
  function box(x,y,z,w,h,d,color,ry=0,rx=0,rz=0){records.push({x,y,z,w,h,d,color,ry,rx,rz})}
  function commit(){
    if(!records.length)return;
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),M(0xffffff),records.length);
    const d=new T.Object3D(),color=new T.Color();
    records.forEach((b,i)=>{
      d.position.set(b.x,b.y,b.z);d.rotation.set(b.rx,b.ry,b.rz);
      d.scale.set(b.w,b.h,b.d);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);
      mesh.setColorAt(i,color.setHex(b.color));
    });
    mesh.receiveShadow=mesh.castShadow=true;group.add(mesh);
  }
  return {box,commit};
}
function arch(x,y,z,width,height,thick,depth,mat,yaw,group){
  const r=width*.5,h=height-r;
  const s=new T.Shape();
  s.moveTo(-r-thick,0);s.lineTo(-r-thick,h);
  s.absarc(0,h,r+thick,PI,0,true);
  s.lineTo(r+thick,0);s.lineTo(r,0);s.lineTo(r,h);
  s.absarc(0,h,r,0,PI,false);
  s.lineTo(-r,0);s.closePath();
  const mesh=new T.Mesh(new T.ExtrudeGeometry(s,{depth,curveSegments:11,bevelEnabled:false}),mat);
  mesh.position.set(x-sin(yaw)*depth*.5,y,z-cos(yaw)*depth*.5);
  mesh.rotation.y=yaw;mesh.receiveShadow=mesh.castShadow=true;group.add(mesh);
}
function ground(group,color,ridge,basement=false){
  const g=new T.PlaneGeometry(620,620,138,138);g.rotateX(-PI/2);
  const pos=g.attributes.position,cols=[],c=new T.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=ridge?.(x,z)??-.18;
    pos.setY(i,y);
    const shade=.88+.11*sin(x*.14+sin(z*.073))+.095*sin(z*.27+x*.36)+.09*rand();
    c.setHex(color).multiplyScalar(shade);cols.push(c.r,c.g,c.b);
  }
  if(basement){
    const faces=[];
    for(let i=0;i<g.index.count;i+=3){
      const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2);
      const x=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3,z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;
      if(abs(x)>16||z< -9||z>26)faces.push(a,b,c);
    }
    g.setIndex(faces);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,M(0xffffff,{vertexColors:true}));mesh.receiveShadow=true;group.add(mesh);
}
function grove(group,points,colors){
  if(!points.length)return;
  const trunk=new T.InstancedMesh(new T.CylinderGeometry(.16,.35,3.55,7),M(0xffffff),points.length);
  const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),M(0xffffff),points.length*3);
  const d=new T.Object3D();
  for(const [i,[x,y,z,scale]] of points.entries()){
    d.position.set(x,y+1.7*scale,z);d.scale.set(scale,scale,scale);d.rotation.set(0,rand(),0);
    d.updateMatrix();trunk.setMatrixAt(i,d.matrix);trunk.setColorAt(i,new T.Color(0x67503b));
    for(let j=0;j<3;j++){
      d.position.set(x+scale*sin(i+j)*.88,y+(3.21+j*.71)*scale,z+cos(i+j)*scale*.91);
      d.scale.set((2.0-j*.26)*scale,(1.5+j*.29)*scale,(2.0-j*.29)*scale);
      d.rotation.set(rand()*.38,rand()*tau,rand()*.57);d.updateMatrix();
      leaf.setMatrixAt(i*3+j,d.matrix);leaf.setColorAt(i*3+j,new T.Color(colors[(i+j*3)%colors.length]).multiplyScalar(.82+rand()*.34));
    }
  }
  trunk.castShadow=leaf.castShadow=true;trunk.receiveShadow=leaf.receiveShadow=true;
  group.add(trunk,leaf);
}
// Never lay a second full-width strip under the playing surface. At the
// height of the overhead camera the shared depth buffer cannot resolve it.
function tileStrip(group,lane,material,left,right,endPad){
  const pos=[],uv=[],idx=[];
  const cuts=[0,lane.length];
  for(const [x,,z] of lane.stage.path.slice(1,-1))cuts.push(lane.surface(x,z).s);
  if(endPad)cuts.push(-2.3,lane.length+3.6);
  cuts.sort((a,b)=>a-b);
  const steps=[cuts[0]];
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],n=Math.ceil((b-a)*5);
    for(let j=1;j<=n;j++)steps.push(a+(b-a)*j/n);
  }
  for(const s of steps){
    for(const lateral of [left,right]){
      const q=lane.at(s,lateral),id=pos.length/3;
      pos.push(q.x,q.y+.029,q.z);uv.push(s*.39,lateral*.4);
      if(id>=3&&lateral===right)idx.push(id-3,id-1,id-2,id-2,id-1,id);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,material);m.receiveShadow=true;group.add(m);
}
function decorRome(group){
  ground(group,0xc7ad88);const {box,commit}=blocks(group),material=texturedStone(0xdbc19c);
  const area=new T.Mesh(new T.CylinderGeometry(35,35,.25,80),M(0xcbac7d));
  area.scale.x=1.28;area.position.y=-.08;area.receiveShadow=true;group.add(area);
  for(let i=0;i<58;i++){
    const a=i*tau/58,x=52*sin(a),z=42*cos(a),yaw=Math.atan2(x,z);
    const ruins=i>17&&i<33,levels=ruins?2+(i%5===0?1:0):4;
    for(let f=0;f<levels;f++){
      const h=6.15+f*.19,y=f*6.95;
      arch(x,y,z,3.5,h,.78,4.1,material,yaw,group);
      box(x,y+h+.3,z,5.8,.61,4.57,0xc5916c,yaw);
      box(x,y+.15,z,5.74,.63,4.4,pebble,yaw);
    }
    for(let j=0;j<11;j++){
      const r=.64+j*.028;
      box(x*r,1.06+j*.374,z*r,4.35,.57,4.08,j%2?0xc5a383:0xd6ba94,yaw);
    }
  }
  for(let side of [-1,1])for(let i=0;i<17;i++){
    const z=13-i*2.14;
    box(side*5.9,0.41+i*.079,z,6.6,.82+i*.158,2.15,0xb19882);
    box(side*7.5,1.02+i*.16,z,4.5,.42,2.15,pebble);
  }
  for(let i=0;i<200;i++){
    const a=i*2.39996,r=55+rand()*42;
    box(r*cos(a),.35,r*sin(a),.38+rand()*1.38,.44+rand()*1.9,.64+rand(),0xb7977f,a);
  }
  grove(group,Array.from({length:56},(_,i)=>{
    const a=i*2.4,r=63+rand()*82;return [r*cos(a),-.17,r*sin(a),1.2+rand()*1.7];
  }),[0x566848,0x5b7343,0x86845a]);
  commit();
}
function decorArc(group){
  ground(group,0x7b796d);const {box,commit}=blocks(group),wall=texturedStone(0xdfc7a4);
  arch(0,.12,0,5.2,14.7,2.4,8.4,wall,0,group);
  for(const side of [-1,1]){
    box(side*5.14,8.35,0,2.82,16.7,8.5,0xd8c9b2);
    for(const face of [-1,1]){
      box(side*4.96,3,face*4.38,2.3,4.6,.28,stoneColor());
      for(let k=0;k<5;k++)box(side*5.02+(k-2)*.34,4.64,face*4.64,.13,.94,.19,0xb8a188,0,.3);
    }
  }
  // Step the cornice back under both diagonal ramps.
  for(const [y,w,h,d,c,z] of [[15.2,13.6,1.1,8.9,0xc8b28f,0],[16.23,13.09,1.63,7.25,0xddccb0,.65],[17.31,13.78,.51,6.3,0xf3dcc0,1.35]])
    box(0,y,z,w,h,d,c);
  for(let k=0;k<12;k++){
    const a=k*tau/12+.065;
    box(79*sin(a),-.08,-79*cos(a),8.2,.16,141,0x555560,-a);
    for(const side of [-1,1])for(let j=1;j<13;j++){
      const r=11+j*5.5;
      box(r*sin(a)+side*4.28*cos(a),-.025,-r*cos(a)+side*4.28*sin(a),.13,.06,4.5,0xb0aa99,-a);
    }
  }
  for(let i=0;i<180;i++){
    const a=i*2.39996,r=50+rand()*105,phase=(a-.065+tau*75)%(.523599);
    if(Math.min(phase,.523599-phase)*r<8.6||sin(a)>.27&&sin(a)<.75&&cos(a)>.63)continue;
    const x=r*sin(a),z=-r*cos(a),h=8+rand()*9,w=5+rand()*9;
    const c=[0xc9b8a4,0xcfb99c,0xa89e98,0xe2ccb0][i%4];
    box(x,h/2,z,w,h,w,c,a);
    box(x,h+.87,z,w*.91,1.79,w*.91,roofGrey,a);
    for(let j=1;j<4;j++)for(let k=-2;k<=2;k++){
      const d=k*w*.17,b=w*.5+.017;
      box(x+d*cos(a)+b*sin(a),h*j/4,z-d*sin(a)+b*cos(a),.64,1.13,.09,0x4d565d,a);
    }
  }
  grove(group,Array.from({length:62},()=>[27+rand()*53,-.11,-42-rand()*67,.62+rand()*.68]),[0x668658,0x496c54,0x92a453]);
  commit();
}
const stoneColor=()=>rand()>.5?0xc6b193:0xad987c;

function wallGround(x,z){
  const spine=-.076*abs(z)+1.6*sin(z*.043);
  const away=abs(x-spine);
  return 1.69+1.69*sin(-z*.06)+1.1*sin(z*.029)+sin(x*.096+z*.012)*1.3*min(1,away*.081)-
    min(14,away*.25)+max(0,19*sin((x-48)*.023)*sin((z+83)*.036))*min(1,away*.047);
}
function decorWall(group,lanes){
  ground(group,0x6b774b,wallGround);
  const {box,commit}=blocks(group),walls=texturedStone(0x998b7c);
  for(const [i,l] of lanes.entries()){
    for(let d=0;d<l.length;d+=1.68){
      const q=l.at(d),{x,y,z}=q,w=l.stage.width;
      const yaw=Math.atan2(q.ux,q.uz);
      box(x,y-.7,z,2*w+.85,1.02,1.69,0x948475,yaw);
      for(const side of [-1,1]){
        const u=l.at(d,side*(w+.24));
        box(u.x,u.y+.28,u.z,.49,.86,1.69,stoneColor(),yaw);
        if(Math.floor(d/1.68)%2===0)box(u.x,u.y+.96,u.z,.63,.56,.93,0xb1a38d,yaw);
      }
    }
    const d=i===0?-11:l.length+5;
    if(i===1||i===3)continue;
    const q=l.at(d);
    const h=5.3+i*.33;
    for(const side of [-1,1])box(q.x+side*3.31,q.y+h*.28,q.z,2.28,h,7,0xa69886);
    // Open the crossbeam over the active drill, keeping its side towers.
    const gate=new T.Group(),lintel=blocks(gate);
    group.add(gate);
    if(i===2)group.userData.gate=gate;
    lintel.box(q.x,q.y+h*.81,q.z,8.9,3.9,6.7,0xa39887);
    for(const side of [-1,1])arch(q.x,q.y-.1,q.z+side*3.22,3.55,4.18,.69,1, walls,0,gate);
    lintel.box(q.x,q.y+h*1.12,q.z,9.34,.5,7.48,0xb7a88f);
    for(let j=-3;j<=3;j++)for(const s of [-1,1])lintel.box(q.x+j*1.31,q.y+h*1.18,q.z+s*3.74,.72,.74,.52,stoneColor());
    lintel.commit();
  }
  // Distant sections wind up surrounding ridges beyond the five drills.
  for(let t=0;t<155;t+=2.1){
    const x=-9.75-t*.28+5*sin(t*.073),z=-114-t*.95,y=wallGround(x,z);
    box(x,y+.98,z,4.7,2.42,2.31,stoneColor(),.18);
    for(const s of [-1,1])box(x+s*2.18,y+2.4,z,.55,1.22,1.45,pebble,.18);
  }
  const points=[];
  for(let i=0;i<735;i++){
    const x=(rand()-.5)*395,z=65-rand()*348;
    if(lanes.some(l=>l.surface(x,z).dist<8)||abs(x+abs(z)*.26)<17&&z<-123)continue;
    points.push([x,wallGround(x,z),z,.47+rand()*.9]);
  }
  grove(group,points,[0x394b33,0x725c37,0x55713e,0x8a713f,0x4a533d]);
  commit();
}
function imperialHall(box,x,z,w,d,y,roofScale=1){
  box(x,y/2-.35,z,w,y+.7,d,brick);
  box(x,y-.32,z,w+.35,1.05,d+.49,0x315e58);
  box(x,.32,z,w+1.5,1.32,d+2.2,0xc2b099);
  for(let a=-w/2+1;a<w/2;a+=3.7){
    box(x+a,y*.52,z+d*.5+.39,.46,y-.5,.48,0x8f3029);
    box(x+a+.8,y*.42,z+d*.5+.04,1.91,3.7,.14,0x4b4134);
  }
  for(let tier=0;tier<2;tier++){
    const a=w+3-9*tier,b=d+4-5*tier,base=y+tier*2.9*roofScale;
    for(let k=0;k<15;k++){
      const t=k/15,level=base+t*2.82*roofScale;
      box(x,level,z,a-7*t,.19,b-(b-1.1)*t**.82,k%4?gold:0xd5a442);
    }
    for(const s of [-1,1]){
      for(let k=0;k<7;k++){
        const r=k/7;
        box(x+(a*.46+r*1.32)*s,base+(2.55+r*r*1.54)*roofScale,z,.28,.37,.55,0xdab052);
      }
      box(x,base+.15,z+s*(b/2),a+.23,.37,.38,0x906126);
    }
  }
}
function decorPalace(group){
  ground(group,0xc5b6a1);const {box,commit}=blocks(group);
  imperialHall(box,0,0,35,17,4.8,.65);
  imperialHall(box,0,-34,29,12,3.8,.74);
  imperialHall(box,0,-62,35,17,4.3);
  for(let i=0;i<8;i++)for(const side of [-1,1])
    imperialHall(box,side*(31+i%2*8),29-i*15,17,10,4.15);
  for(let i=0;i<17;i++){
    for(const side of [-1,1]){
      box(side*52,2.15,36-i*8,1.23,4.4,8.08,brick);
      box(side*52,4.6,36-i*8,1.75,.46,8.08,0xe1ad4f);
      box(side*24+(i-8)*1.7,.29,26-i*3.4,1.11,1.1,1.14,0xb8ad9a);
    }
  }
  grove(group,Array.from({length:81},(_,i)=>[(i%2?1:-1)*(52+rand()*49),-.18,41-rand()*140,.78+rand()*1.09]),
    [0x57774d,0x849956,0xb66742,0xd7a05c,0x8b9e61,0xd9a3ad]);
  commit();
}
function courtyard(box,side,z0){
  for(let k=0;k<24;k++){
    const z=z0+k*5.45,x=side*38;
    box(x,5.1,z,8,10.24,5.48,0xd7bd9c);
    box(x,11.12,z,8.35,2.3,5.53,roofGrey);
    for(let j=0;j<3;j++){
      box(x-side*4.05,2.15+j*3.2,z,.14,1.82,1.75,j===0?0x4f5150:0x656b69);
      box(x-side*4.13,1.21+j*3.2,z,.18,.31,2.25,0xf2dcbc);
    }
    box(x,10.21,z,8.75,.43,5.57,0xf2dcbc);
  }
}
function decorLouvre(group){
  ground(group,0xc1b8a4,null,true);const {box,commit}=blocks(group);
  courtyard(box,1,-61);courtyard(box,-1,-61);
  const [cx,cz,base,height]=[0,4.57,.14,9.06];
  const apex=new T.Vector3(cx,height+base,cz),glass=new T.MeshPhysicalMaterial({
    color:0x82b6bf,transparent:true,opacity:.24,metalness:.25,roughness:.17,
    depthWrite:false,side:T.DoubleSide
  });
  const corners=[[-17,-17],[17,-17],[17,17],[-17,17]].map(([a,b])=>new T.Vector3(cx+a,base,cz+b));
  const frame=M(0x819ea0,{metalness:.7,roughness:.34}),rail=new T.CylinderGeometry(.034,.039,1,5);
  const bars=[],three=new T.Vector3(0,1,0);
  function bar(a,b){bars.push([a,b])}
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4];
    const g=new T.BufferGeometry().setFromPoints([a,b,apex]);g.computeVertexNormals();
    const outer=new T.Mesh(g,glass);outer.renderOrder=2;group.add(outer);
    for(let j=0;j<11;j++){
      const t=j/11,s=(j+1)/11;
      for(let k=0;k<11-j;k++){
        const p=k/11,q=(k+1)/11;
        const point=(t,p)=>a.clone().addScaledVector(apex.clone().sub(a),t).addScaledVector(b.clone().sub(a),p);
        bar(point(t,p),point(t,q));bar(point(t,p),point(s,p));bar(point(t,q),point(s,p));
      }
    }
  }
  const instance=new T.InstancedMesh(rail,frame,bars.length),d=new T.Object3D();
  const frames=bars.map(([a,b])=>{
    const direction=b.clone().sub(a);
    d.position.copy(a).lerp(b,.5);d.quaternion.setFromUnitVectors(three,direction.clone().normalize());
    d.scale.set(1,direction.length(),1);d.updateMatrix();
    return {mid:d.position.clone(),matrix:d.matrix.clone()};
  });
  // Leave a skylight over the current ramp. Repack this single instance
  // buffer only when changing levels or entering/leaving the scenic tour.
  group.userData.skylight=lane=>{
    let count=0;
    for(const {mid,matrix} of frames){
      if(lane){
        const q=lane.surface(mid.x,mid.z);
        if(q.dist<lane.stage.width+1.25&&mid.y>q.y-.9)continue;
      }
      instance.setMatrixAt(count++,matrix);
    }
    instance.count=count;
    instance.instanceMatrix.needsUpdate=true;
    instance.computeBoundingSphere();
    glass.opacity=lane?.09:.24;
  };
  group.userData.skylight(null);
  group.add(instance);
  box(0,-3.19,9,34,.47,37,0xc7aea0);
  for(const side of [-1,1]){
    box(side*18,-1.21,9,2.2,2.6,36,0xcab398);
    for(let i=0;i<12;i++){
      box(side*13,-1.33,-8.5+i*2.8,.44,2.7,.44,0xd0bb9f);
      box(side*13,.06,-8.5+i*2.8,.75,.18,.75,0xffdabb);
    }
  }
  for(let i=0;i<3;i++){
    const water=new T.Mesh(new T.PlaneGeometry(8.5,10.7),M(0x65959b,{roughness:.19,metalness:.23}));
    water.rotation.x=-PI/2;water.position.set((i-1)*13,.16,29);group.add(water);
    box((i-1)*13,-.11,29,9.15,.47,11.35,pebble);
  }
  grove(group,Array.from({length:34},(_,i)=>[(i%2?1:-1)*(15+rand()*98),-.17,40+rand()*65,.6+rand()*.7]),
    [0x6d8c44,0x50744f,0x6ea054]);
  commit();
}
export function trainingSky(){
  const geometry=new T.SphereGeometry(470,32,20);
  const material=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec3 dir;
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        vec2 k=vec2(127.1,311.7);
        float a=fract(sin(dot(i,k))*43758.55),b=fract(sin(dot(i+vec2(1.,0.),k))*43758.55);
        float c=fract(sin(dot(i+vec2(0.,1.),k))*43758.55),d=fract(sin(dot(i+1.,k))*43758.55);
        return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
      }
      void main(){
        vec3 n=normalize(dir);
        float t=smoothstep(-.06,.81,n.y);
        vec3 color=mix(vec3(.59,.73,.82),vec3(.125,.335,.64),t);
        vec2 uv=n.xz/(.19+max(.019,n.y));
        float field=noise(uv*4.3)*.57+noise(uv*9.8)*.30+noise(uv*19.1)*.13;
        float clouds=smoothstep(.6,.738,field)*smoothstep(.019,.19,n.y);
        color=mix(color,vec3(.96,.92,.83),clouds*.88);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const mesh=new T.Mesh(geometry,material);mesh.renderOrder=-2;mesh.frustumCulled=false;
  return mesh;
}
export function trainingBackdrop(id,lanes){
  rand=randomSeed();
  const group=new T.Group();
  if(id==='rome')decorRome(group);
  if(id==='arc')decorArc(group);
  if(id==='wall')decorWall(group,lanes);
  if(id==='palace')decorPalace(group);
  if(id==='louvre')decorLouvre(group);
  return group;
}
export function trainingLane(venue,lane,inactive=false){
  const group=new T.Group();
  const slab=venue==='wall'?0xa5a28e:venue==='palace'?0xad7842:venue==='louvre'?0xa1b8b4:0xaca88d;
  const texture=texturedStone(slab);
  texture.side=T.DoubleSide;
  const palette=lane.start.ux<-.2?0xbd3d53:lane.start.ux>.2?0xdec34e:0x78bdbc;
  const border=M(venue==='louvre'?0x8baab0:venue==='arc'?palette:0xd8c79a,{side:T.DoubleSide});
  const w=lane.stage.width,outer=w+(venue==='arc'?.27:.15);
  tileStrip(group,lane,border,-outer,-w,!inactive);
  tileStrip(group,lane,border,w,outer,!inactive);
  tileStrip(group,lane,texture,-w,w,!inactive);
  if(inactive)group.position.y=-.13;
  const edge=blocks(group);
  const sample=Math.ceil(lane.length/.62);
  for(let i=0;i<sample;i++){
    const d=lane.length*(i+.5)/sample, q=lane.at(d),angle=Math.atan2(q.ux,q.uz);
    for(const side of [-1,1]){
      const p=lane.at(d,side*(lane.stage.width-.2));
      edge.box(p.x,p.y+.034,p.z,.065,.016,lane.length/sample*(i%3===0?.47:1.01),
        venue==='palace'?0xf8d785:0xf0ead0,angle);
    }
  }
  edge.commit();
  if(inactive)return group;
  const radius=lane.stage.radius;
  // Conform the paint to the bank and to the change of grade at the goal.
  // Each half of the fan lies entirely on one side of that break.
  function paint(inner,outer,color){
    const g=new T.RingGeometry(inner,outer,72);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const p=lane.at(lane.length+pos.getY(i),pos.getX(i));
      pos.setXYZ(i,p.x,p.y+.054,p.z);
    }
    group.add(new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,toneMapped:false})));
  }
  paint(0,radius*.79,0x176558);
  paint(radius*.79,radius*.94,0xfff193);
  paint(radius*.94,radius,0x113938);
  const post=lane.at(lane.length,-radius-.28),yaw=Math.atan2(-post.ux,-post.uz);
  const marker=new T.Mesh(new T.CylinderGeometry(.046,.057,1.5,8),M(0xf6edcb));
  marker.position.set(post.x,post.y+.75,post.z);group.add(marker);
  const fin=new T.Mesh(new T.BoxGeometry(.53,.31,.045),M(0xe74228));
  fin.position.set(post.x+.26*cos(yaw),post.y+1.34,post.z-.26*sin(yaw));
  fin.rotation.y=yaw;group.add(fin);
  return group;
}


export function createPuttingScene(scene,stage,course){
  const lanes=course.holes.map(h=>h.lane);
  const backdrop=trainingBackdrop(course.id,lanes);
  const sky=trainingSky();
  scene.add(sky);stage.add(backdrop);
  // The actual ball can project to just two pixels on the long Paris
  // ramps. In overhead view, add a screen-facing locator at its centre.
  const locator=new T.Group();
  for(const [radius,color] of [[1,0x163a41],[.7,0xffffff]]){
    const dot=new T.Mesh(new T.CircleGeometry(radius,32),
      new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,toneMapped:false,transparent:true}));
    dot.renderOrder=radius===1?8:9;
    locator.add(dot);
  }
  locator.visible=false;stage.add(locator);
  const active=lanes.map(lane=>trainingLane(course.id,lane));
  const supports=['louvre','wall','arc'].includes(course.id)?
    lanes.map(lane=>trainingLane(course.id,lane,true)):[];
  stage.add(...supports,...active);
  let selected=-1,touring=false;
  function select(index,survey=touring){
    if(selected===index&&touring===survey)return;
    selected=index;touring=survey;
    active.forEach((mesh,i)=>{mesh.visible=i===index});
    supports.forEach((mesh,i)=>{mesh.visible=i!==index&&(survey||course.id==='wall')});
    if(backdrop.userData.gate)backdrop.userData.gate.visible=survey||index!==3;
    backdrop.userData.skylight?.(survey?null:lanes[index]);
  }
  select(0);
  return {
    select,
    update(camera,survey,overheadBall){
      select(selected,survey);
      locator.visible=!!overheadBall;
      if(overheadBall){
        locator.position.copy(overheadBall);
        locator.quaternion.copy(camera.quaternion);
        locator.scale.setScalar(camera.position.distanceTo(overheadBall)*.0057);
      }
      sky.position.copy(camera.position);
    },
    dispose(){stage.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
  };
}
