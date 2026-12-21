import {filterMappedSurface} from './surface-filter.js?v=204';
import * as T from 'three';
import {atlas,atriumMosaic,avenues,courtyardPaving,laneMaterial,parisPlan,pyramidGlass} from './putting-textures.js?v=204';

const {sin,cos,PI,abs,hypot,max,min}=Math;
const tau=PI*2;
const M=(color,props={})=>filterMappedSurface(new T.MeshStandardMaterial({color,roughness:.87,...props}));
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
  function box(...dimensions){records.push(dimensions)}
  function commit(){
    instances(group,new T.BoxGeometry(),M(0xffffff),records);
  }
  return {box,commit};
}
function archGeometry(width,height,thick,depth){
  const r=width*.5,h=height-r;
  const s=new T.Shape();
  s.moveTo(-r-thick,0);s.lineTo(-r-thick,h);
  s.absarc(0,h,r+thick,PI,0,true);
  s.lineTo(r+thick,0);s.lineTo(r,0);s.lineTo(r,h);
  s.absarc(0,h,r,0,PI,false);
  s.lineTo(-r,0);s.closePath();
  return new T.ExtrudeGeometry(s,{depth,curveSegments:11,bevelEnabled:false}).translate(0,0,-depth*.5);
}
function arch(x,y,z,width,height,thick,depth,mat,yaw,group){
  const mesh=new T.Mesh(archGeometry(width,height,thick,depth),mat);
  mesh.position.set(x,y,z);
  mesh.rotation.y=yaw;mesh.receiveShadow=mesh.castShadow=true;group.add(mesh);
}
function ground(group,color,ridge){
  const g=new T.PlaneGeometry(620,620,138,138);g.rotateX(-PI/2);
  const pos=g.attributes.position,cols=[],c=new T.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=ridge?.(x,z)??-.18;
    pos.setY(i,y);
    const shade=.88+.11*sin(x*.14+sin(z*.073))+.095*sin(z*.27+x*.36)+.09*rand();
    c.setHex(color).multiplyScalar(shade);cols.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,M(0xffffff,{vertexColors:true}));mesh.receiveShadow=true;group.add(mesh);
  // Plant trunks on the rendered triangles, including steep distant ridges.
  const {width,widthSegments:n}=g.parameters;
  return (x,z)=>{
    const u=(x/width+.5)*n,v=(z/width+.5)*n;
    const a=Math.floor(u),b=Math.floor(v),p=b*(n+1)+a;
    const i=u-a,j=v-b,left=pos.getY(p+1),right=pos.getY(p+n+1);
    return i+j<1?pos.getY(p)*(1-i-j)+left*i+right*j:
      pos.getY(p+n+2)*(i+j-1)+left*(1-j)+right*(1-i);
  };
}
// Batch repeated architectural details without duplicating their geometry.
function instances(group,geometry,material,items,shadow=true){
  if(!items.length)return;
  const mesh=new T.InstancedMesh(geometry,material,items.length);
  const obj=new T.Object3D(),color=new T.Color();
  items.forEach(([x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0],i)=>{
    obj.position.set(x,y,z);obj.rotation.set(pitch,yaw,roll,'YXZ');obj.scale.set(w,h,d);
    obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.set(c));
  });
  mesh.receiveShadow=true;mesh.castShadow=shadow;group.add(mesh);
  return mesh;
}
function grove(group,points,colors,distant=false){
  const trunks=[],leaves=[],shade=[];
  const geo=new T.IcosahedronGeometry(1,distant?0:1),p=geo.attributes.position;
  const tints=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const ripple=1+.14*sin(47*x+19*z)*cos(17*y+z);
    p.setXYZ(i,x*ripple,y*ripple,z*ripple);
    const tint=.69+y*.33+.1*sin(19*x+13*z);
    tints.push(tint,tint,tint*.93);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.computeVertexNormals();
  for(const [x,y,z,k] of points){
    trunks.push([x,y+1.48*k,z,.19*k,3.55*k,.19*k,0x553b29,rand()]);
    shade.push([x,y+.04,z,2.65*k,2.65*k,1,0x241d1a,0,-PI/2]);
    const color=new T.Color(colors[Math.floor(rand()*colors.length)]);
    for(let j=0;j<6;j++){
      const a=j*2.4+z,r=j===5?0:1.1*k;
      const c=color.clone().multiplyScalar(.77+rand()*.48);
      const w=k*(1.05+rand()*.65);
      leaves.push([x+cos(a)*r,y+(j===5?4.46:3.12+rand()*.82)*k,z+sin(a)*r,
        w,(1.35+rand()*.56)*k,w,c,a,rand()*.46]);
    }
  }
  instances(group,new T.CylinderGeometry(.6,1,1,7),M(0xffffff),trunks);
  instances(group,geo,M(0xffffff,{vertexColors:true}),leaves);
  const map=atlas(64,g=>{
    const fade=g.createRadialGradient(32,32,1,32,32,32);
    fade.addColorStop(0,'#ffffff');fade.addColorStop(1,'#ffffff00');
    g.fillStyle=fade;g.fillRect(0,0,64,64);
  });
  instances(group,new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map,opacity:.42,
    transparent:true,depthWrite:false}),shade,false);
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
      pos.push(q.x,q.y+.029,q.z);uv.push(.5-lateral/(2*lane.stage.width),s/4);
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
  const tiers=[[],[],[],[]];
  const galleryHeight=i=>i>=18&&i<=32?(i<21||i>28?3:2):4;
  for(let i=0;i<58;i++){
    const a=i*tau/58,x=52*sin(a),z=42*cos(a),yaw=Math.atan2(x,z);
    const levels=galleryHeight(i);
    for(let f=0;f<levels;f++){
      const h=6.15+f*.19,y=f*6.95;
      tiers[f].push([x,y,z,1,1,1,0xffffff,yaw]);
      box(x,y+h+.3,z,5.8,.61,4.57,0xc5916c,yaw);
      box(x,y+.15,z,5.74,.63,4.4,pebble,yaw);
    }
    for(let j=0;j<11;j++){
      const r=.64+j*.028;
      box(x*r,1.06+j*.374,z*r,4.35,.57,4.08,j%2?0xc5a383:0xd6ba94,yaw);
    }
  }
  tiers.forEach((row,f)=>instances(group,archGeometry(3.5,6.15+f*.19,.78,4.1),material,row));
  // Travertine seating, stair aisles and gilded legion standards.
  const drums=[],bosses=[];
  for(const side of [-1,1]){
    for(let i=0;i<24;i++){
      const z=16-i*1.65,base=.17+i*.071,aisle=i%7===3;
      for(let row=0;row<8;row++){
        const top=base+row*.36+(aisle?-.2:0);
        const x=side*(3.96+row*.89);
        const color=[0xcda577,0xc79e77,0xd4ad82,0xdabd91,0xbb875f][Math.floor(rand()*5)];
        box(x,top*.5-.02,z,.885,top+.04,1.644,color);
        box(x,top+.02,z,.907,.077,1.64,aisle?0xa67651:0xe1c29e);
        if(aisle)box(x-side*.24,top-.11,z,.47,.17,1.64,pebble);
        else if(row===2||row===5)box(x,top+.074,z,.55,.041,1.51,i%3===0?0x80292b:0x9f3d2e);
      }
      if(i%5===1){
        const x=side*4.48;
        drums.push([x,base+.39,z,.45,.76,.45,0x8b5f39],[x,base+.82,z,.55,.14,.55,0xe0b06d],
          [x,base+2,z,.068,2.7,.068,0x805327]);
        box(x,base+3.19,z,.11,.08,1.36,0xd4a348);
        box(x,base+2.37,z,.06,1.57,1.1,0x7d121e);
        for(const dz of [-.46,.46])box(x-side*.036,base+2.37,z+dz,.022,1.54,.041,0xf7bf5a);
        bosses.push([x-side*.06,base+2.46,z,.062,.23,.24,0xd9a154],[x,base+3.49,z,.135,.22,.135,0xe5bb60]);
      }
    }
  }
  instances(group,new T.CylinderGeometry(1,1,1,12),M(0xffffff),drums);
  instances(group,new T.SphereGeometry(1,10,7),M(0xffffff,{metalness:.33}),bosses);
  // The upper galleries have recessed piers, capstones and a striped velarium.
  for(let i=0;i<58;i++){
    const a=(i+.5)*tau/58,levels=min(galleryHeight(i),galleryHeight(i+1));
    const yaw=Math.atan2(52*sin(a),42*cos(a));
    for(let j=0;j<levels;j++){
      const x=49.5*sin(a),z=39.5*cos(a);
      box(x,3.3+6.95*j,z,.72,6.5,1.12,0xc2956b,yaw);
      box(x,6.21+6.95*j,z,1.13,.48,1.37,0xe1bc89,yaw);
    }
    if(levels===4&&i%9<7){
      box(46*sin(a),25.8,36*cos(a),4.75,.15,9.2,i%2?0xa43e30:0xf4d7a3,yaw,-.08);
    }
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
function parisSkyline(box,start){
  // Only the skyline is visible here. Use silhouettes for the outer blocks.
  for(let row=0;row<3;row++){
    const r=start+row*19,n=Math.ceil(tau*r/14);
    for(let i=0;i<n;i++){
      const a=tau*(i+.4*row)/n,h=7+rand()*11+3.6*row;
      const x=r*sin(a),z=r*cos(a);
      box(x,h/2-.22,z,13.96,h,13,rand()>.5?0xcebea6:0xb7afa1,a);
      box(x,h+.9,z,13.36,2.53,12,rand()>.5?0x555969:0x696777,a);
      box(x+3,h+2.4,z,1.6,1.42,1.9,0x947765,a);
    }
  }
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
  // Sculpted attic panels and bronze wreaths on the two broad faces.
  const wreaths=[];
  for(const side of [-1,1]){
    for(const sign of [-1,1]){
      const u=side*5.11;
      box(u,9,sign*4.28,2.55,7.35,.17,0xc6ad8f);
      for(let j=-2;j<=2;j++){
        box(u+j*.43,8.1,sign*4.46,.23,4.03-.4*abs(j),.31,0xe1ccab);
      }
      wreaths.push([u,11,sign*4.45,.8,.8,.47,0x97723d]);
      box(u,13.91,sign*4.33,2.42,1.1,.24,0xba9e83);
      for(let j=-2;j<=2;j++)box(u+j*.46,13.92,sign*4.47,.3,.81,.21,0xdbc6a5);
    }
    for(const y of [.47,5.33,12.65,15.34])box(side*5.09,y,0,3.23,.48,9.06,0xe9d3b3);
    for(let j=-2;j<=2;j++){
      box(side*6.58,8.9,j*1.45,.22,6.69,1.11,0xbca991);
      box(side*6.69,8.86,j*1.45,.19,6.29,.87,0xe8d1b2);
    }
  }
  instances(group,new T.TorusGeometry(1,.125,6,20),M(0xffffff),wreaths);
  // Step the cornice back under both diagonal ramps.
  for(const [y,w,h,d,c,z] of [[15.2,13.6,1.1,8.9,0xc8b28f,0],[16.23,13.09,1.63,7.25,0xddccb0,.65],[17.31,13.78,.51,6.3,0xf3dcc0,1.35]])
    box(0,y,z,w,h,d,c);
  const plan=new T.Mesh(new T.PlaneGeometry(256,256),M(0xffffff,{map:parisPlan()}));
  plan.rotation.x=-PI/2;plan.receiveShadow=true;group.add(plan);
  const trees=[],lamps=[],wheels=[];
  for(let k=0;k<avenues.length;k++){
    const a=avenues[k],next=avenues[k+1]??avenues[0]+tau;
    const at=(r,l)=>[r*sin(a)+l*cos(a),-r*cos(a)+l*sin(a)];
    for(const sign of [-1,1]){
      for(let r=25;r<108;r+=6){
        const [x,z]=at(r,sign*5.66);
        trees.push([x,0,z,.57+rand()*.29]);
        if(r<66){
          const [u,v]=at(r+2.7,sign*4.97);
          box(u,1.91,v,.096,3.82,.096,0x263333);
          box(u,.2,v,.37,.4,.37,0x343835);
          lamps.push([u,3.85,v,.18,.32,.18,0xffe2a3]);
        }
      }
      // Park on the outside lanes. Leave the centre clear on all three ramps.
      for(let r=28+rand()*4;r<74;r+=6+rand()*6){
        if(rand()<.28)continue;
        const [x,z]=at(r,sign*3.54),yaw=-a;
        const paint=[0x14334b,0xcaced1,0xb94732,0x596776,0xe5d8c2][Math.floor(rand()*5)];
        box(x,.46,z,1.47,.58,3.24,paint,yaw);
        box(x,.91,z,1.29,.45,1.99,0x233442,yaw);
        box(x,1.15,z,1.33,.11,1.69,paint,yaw);
        for(const side of [-1,1])for(const offset of [-1,1]){
          const [u,v]=at(r+offset,sign*3.54+side*.67);
          wheels.push([u,.29,v,.29,.2,.29,0x222328,yaw,0,PI/2]);
        }
      }
    }
    // Radial limestone blocks with slate mansards and dormer windows.
    const mid=(a+next)/2;
    for(let i=0;i<6;i++){
      const r=33+i*13,w=2*(r-5.5)*Math.tan((next-a)*.5)-13;
      if(w<.85)continue;
      const x=r*sin(mid),z=-r*cos(mid),h=7+rand()*6;
      const atBlock=(u,y,v,ww,hh,dd,c)=>box(x+u*cos(mid)-v*sin(mid),y,z+u*sin(mid)+v*cos(mid),ww,hh,dd,c,-mid);
      const stone=[0xdac7ad,0xceae8a,0xd6c4ad,0xdbbd9f][k%4];
      atBlock(0,h/2,0,w,h,10.8,stone);
      atBlock(0,h+.14,0,w+.49,.4,11.18,0xf6dec2);
      atBlock(0,h+1,0,w,1.58,10.78,0x434957);
      atBlock(0,h+1.93,0,w*.91,.46,9.7,0x616976);
      for(const side of [-1,1]){
        atBlock(side*w*.39,h+2.38,-2,.8,1.55,1.25,0x896453);
        for(let j=0;j<4;j++)for(let row=0;row<3;row++){
          atBlock(side*(w*.5+.02),h*(.23+row*.29),j*2.5-3.75,.12,1.5,.97,0x354553);
        }
        for(const floor of [.35,.69])atBlock(side*w*.5,h*floor,0,.48,.15,10.94,0xf3d9b3);
      }
      for(let u=-w*.5+1;u<w*.5-.6;u+=2.2){
        for(let j=0;j<3;j++)atBlock(u,h*(.23+j*.29),5.42,.93,1.53,.16,0x394651);
        atBlock(u,h+.84,5.38,.88,1.04,.4,0xe5ccb0);atBlock(u,h+.87,5.61,.59,.72,.1,0x354153);
      }
    }
  }
  parisSkyline(box,118);
  instances(group,new T.SphereGeometry(1,6,5),M(0xffffff),lamps,false);
  instances(group,new T.CylinderGeometry(1,1,1,8),M(0xffffff),wheels,false);
  grove(group,trees,[0x647f49,0x314e35,0x475f37,0x7a903c]);
  commit();
}
const stoneColor=()=>rand()>.5?0xc6b193:0xad987c;

function wallGround(x,z){
  const spine=-.076*abs(z)+1.6*sin(z*.043);
  const away=abs(x-spine);
  return 1.69+1.69*sin(-z*.06)+1.1*sin(z*.029)+sin(x*.096+z*.012)*1.3*min(1,away*.081)-
    min(14,away*.25)+min(1,max(0,away-8)*.028)*(
      9+13*sin((x-48)*.047)*sin((z+83)*.046)+8*cos(z*.071+x*.081)+
      2.5*cos(z*.32)*cos(x*.22)+min(36,away*.15));
}
function decorWall(group,lanes){
  const terrainY=ground(group,0x6b774b,wallGround);
  const {box,commit}=blocks(group),walls=texturedStone(0x998b7c);
  const rocks=[],shrubs=[],trees=[];
  const autumn=[0x5b6624,0xc67026,0xb23e20,0x819339,0xe2a32f,0x374e2a];
  const granite=[0x948372,0x74675b,0x665f57,0xab9374];
  for(const [i,l] of lanes.entries()){
    for(let d=i===0?-10.08:0;d<l.length+(i===lanes.length-1?5:0);d+=1.68){
      const q=l.at(d),{x,y,z}=q,w=l.stage.width;
      const yaw=Math.atan2(q.ux,q.uz);
      const lift=max(1,y-wallGround(x,z)+.8);
      box(x,y-.19-lift*.5,z,2*w+.8,lift,1.79,0x78695b,yaw);
      if(d<0||d>=l.length)box(x,y-.145,z,2*w,.22,1.675,0x968975,yaw);
      for(const side of [-1,1]){
        const u=l.at(d,side*(w+.24));
        box(u.x,u.y+.12,u.z,.47,1.07,1.69,0x867868,yaw);
        for(let j=0;j<3;j++){
          const p=l.at(d+(j-1)*.56,side*(w+.24));
          box(p.x,p.y+.677,p.z,.55,.115,.544,stoneColor(),yaw);
          if(j!==1)box(p.x,p.y+.964,p.z,.508,.49,.55,0x938573,yaw);
          if(j!==1)box(p.x,p.y+1.228,p.z,.565,.095,.55,0xbfae8d,yaw);
        }
        for(let j=0;j<6;j++){
          const p=l.at(d+rand()*1.68,side*(w+1.43+rand()*4.5));
          const height=wallGround(p.x,p.z),r=.35+rand()*1.28;
          rocks.push([p.x,height-.17,p.z,r,r*.89,r*1.3,granite[j%4],rand()*tau,rand()]);
          shrubs.push([p.x,height+r*.55,p.z,r*.91,r*.78,r,autumn[Math.floor(rand()*6)],rand()*tau,rand()]);
        }
        const p=l.at(d,side*(w+3.45+rand()*7.5));
        trees.push([p.x,wallGround(p.x,p.z)-.5,p.z,.64+rand()*.71]);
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
    for(const side of [-1,1]){
      for(const sign of [-1,1]){
        const u=q.x+side*3.31,v=q.z+sign*3.51;
        for(let j=0;j<5;j++)box(u,q.y+.8+j*.71,v,2.31,.091,.12,0x71675d);
        box(u,q.y+2.1,v,.67,1.18,.17,0x352f2e);
        box(u,q.y+1.49,v,1,.14,.31,pebble);
        lintel.box(q.x,q.y+h*1.05,v,9.09,.18,.33,0x6d5743);
      }
      for(let j=-2;j<=2;j++){
        lintel.box(q.x+j*1.62,q.y+h*.87,q.z+side*3.4,.7,.97,.14,0x282931);
        lintel.box(q.x+j*1.62,q.y+h*.87-.52,q.z+side*3.43,.98,.12,.32,pebble);
      }
    }
    lintel.commit();
  }
  // Distant sections wind up surrounding ridges beyond the five drills.
  for(let t=0;t<155;t+=2.1){
    const x=-9.75-t*.28+5*sin(t*.073),z=-114-t*.95,y=wallGround(x,z);
    box(x,y+.98,z,4.7,2.42,2.31,stoneColor(),.18);
    for(const s of [-1,1])box(x+s*2.18,y+2.4,z,.55,1.22,1.45,pebble,.18);
  }
  instances(group,new T.DodecahedronGeometry(1,0),M(0xffffff),rocks);
  instances(group,new T.IcosahedronGeometry(1,0),M(0xffffff),shrubs);
  grove(group,trees,autumn);
  const points=[];
  for(let i=0;i<560;i++){
    const x=(rand()-.5)*395,z=65-rand()*348;
    if(lanes.some(l=>l.surface(x,z).dist<8)||abs(x+abs(z)*.26)<17&&z<-123)continue;
    const k=.47+rand()*.9;
    points.push([x,terrainY(x,z)-.24,z,k]);
    if(i%3===0){
      const u=x+2.3,v=z+1.7;
      points.push([u,terrainY(u,v)-.29,v,k*.83]);
    }
  }
  grove(group,points,[0x394b33,0x725c37,0x55713e,0x8a713f,0x4a533d],true);
  commit();
}
// Assemble all four swept faces of each glazed hip roof into one mesh.
// The tile rolls are baked into the UVs so they soften naturally at altitude.
function palaceRoofs(group){
  const pos=[],uv=[],index=[];
  function add(x,y,z,w,d,rise){
    const n=36,m=9;
    for(let face=0;face<4;face++){
      const yaw=face*PI/2,half=(face%2?d:w)/2;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const u=i/n,t=j/m,edge=2*u-1;
        const a=edge*(half-d*t/2),b=(face%2?w:d)/2-d*t/2;
        const lift=.15+rise*t**1.52+.76*(1-t)*edge**6;
        const k=pos.length/3;
        pos.push(x+cos(yaw)*a+sin(yaw)*b,y+lift,z+cos(yaw)*b-sin(yaw)*a);
        uv.push(u*half/1.72,t*d*.17);
        if(i&&j)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
      }
    }
  }
  function commit(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();
    const map=atlas(512,(ctx,rand)=>{
      for(let i=0;i<8;i++){
        const x=i*64,grad=ctx.createLinearGradient(x,0,x+64,0);
        for(const [t,c] of [[0,'#8d400c'],[.11,'#ffd572'],[.21,'#e59614'],[.31,'#99400a'],[.68,'#dc8716'],[1,'#efa427']])grad.addColorStop(t,c);
        ctx.fillStyle=grad;ctx.fillRect(x,0,64,512);
        for(let j=0;j<8;j++){
          ctx.fillStyle='rgba(100,40,10,'+rand()*.09+')';ctx.fillRect(x,j*64,64,62);
          ctx.fillStyle='#7326058f';ctx.fillRect(x,j*64,64,2);
          ctx.fillStyle='#ffdd9252';ctx.fillRect(x,j*64+2,64,3);
        }
      }
    },10);
    const roof=new T.Mesh(g,M(0xffffff,{map,side:T.DoubleSide,roughness:.42}));
    roof.castShadow=roof.receiveShadow=true;group.add(roof);
  }
  return {add,commit};
}
function decorPalace(group){
  ground(group,0xc5b6a1);const {box,commit}=blocks(group),roofs=palaceRoofs(group);
  const columns=[],lanterns=[],finials=[];
  function hall(x,z,w,d,y,scale=1){
    box(x,y/2-.35,z,w,y+.7,d,brick);
    box(x,y-.32,z,w+.35,1.05,d+.49,0x164e51);
    box(x,.32,z,w+1.5,1.32,d+2.2,0xc2b099);
    for(const sign of [-1,1]){
      const front=z+sign*(d*.5+.36);
      for(let i=0;i<6;i++)box(x,.85-i*.165,front+sign*(.76+i*.43),w*.56,.28,.48,pebble);
      const bays=Math.ceil(w/3.8),gap=w/bays;
      for(let j=0;j<=bays;j++){
        const u=x-w/2+j*gap;
        columns.push([u,y*.51,front,.25,y-.39,.25,0xae2617],[u,.92,front,.38,.36,.38,pebble]);
        if(j===bays)continue;
        const v=u+gap/2;
        box(v,y*.53,front,gap-.7,y*.62,.18,0x382324);
        for(let k=-2;k<=2;k++)box(v+k*gap*.14,y*.53,front+.11*sign,.073,y*.62,.11,0x9d3121);
        box(v,y-.38,front,gap-.08,.39,.79,0x076260);
        box(v,y-.62,front,gap-.08,.075,.8,gold);
        if(j%2)continue;
        const r=front+sign*.65;
        lanterns.push([v,y-.85,r,.325,.45,.325,0xe32c10]);
        for(const dy of [-.39,.39])box(v,y-.85+dy,r,.31,.114,.31,0xf3ad2c);
        box(v,y-1.49,r,.075,.44,.075,0xc73217);
      }
    }
    for(let tier=0;tier<2;tier++){
      const a=w+3-9*tier,b=d+4-5*tier,base=y+tier*2.9*scale;
      const ridge=a-b,top=base+.15+2.82*scale;
      roofs.add(x,base,z,a,b,2.82*scale);
      box(x,base-.26,z,a-.68,.58,b-.6,0x164943);
      box(x,top,z,ridge+.52,.34,.43,0xdc8614);
      for(const s of [-1,1]){
        box(x,base-.14,z+s*(b/2-.25),a-.45,.13,.38,0xb23818);
        for(let i=0;i<4;i++){
          const h=.13+i*.12;
          finials.push([x+s*(ridge*.5+i*.16),top+h*h*3,z,.22,.24,.19,0xf7b53a]);
        }
        for(const f of [-1,1])for(let j=0;j<=10;j++){
          const t=j/10,lift=.91+(2.82*scale*t**1.52)-.76*t;
          finials.push([x+s*(a-b*t)*.5,base+lift,z+f*b*(1-t)*.5,.26,.19,.26,j===0?0x973a08:0xd68719]);
        }
      }
    }
  }
  hall(0,0,35,17,4.8,.65);
  hall(0,-34,29,12,3.8,.56);
  hall(0,-62,35,17,4.3);
  hall(0,38,32,16,4.4);
  for(let i=0;i<8;i++)for(const side of [-1,1])hall(side*(31+i%2*8),29-i*15,17,10,4.15);
  const courtTrees=[];
  for(const side of [-1,1]){
    const v=side===1?56:-83;
    box(0,2.51,v,106,5.6,1.28,brick);
    box(0,5.41,v,106,.42,1.99,0xd39233);
    for(let i=-3;i<=3;i++){
      const h=6+rand()*3;
      box(15*i,h/2,v+side*14,14,h,11,0x953b27);
      roofs.add(15*i,h,v+side*14,17,13,4.12);
      for(let j=0;j<9;j++)courtTrees.push([15*i+rand()*14-7,-.21,v+side*(23+rand()*15),1.4+rand()*2.2]);
    }
  }
  grove(group,courtTrees,[0x435436,0x708747,0xa89c55,0x365541],true);
  roofs.commit();
  instances(group,new T.CylinderGeometry(1,1,1,9),M(0xffffff),columns);
  instances(group,new T.SphereGeometry(1,10,6),M(0xffffff,{emissive:0x851204}),lanterns);
  instances(group,new T.IcosahedronGeometry(1,0),M(0xffffff),finials);
  for(let i=0;i<17;i++){
    for(const side of [-1,1]){
      box(side*52,2.15,36-i*8,1.23,4.4,8.08,brick);
      box(side*52,4.6,36-i*8,1.75,.46,8.08,0xe1ad4f);
      box(side*24+(i-8)*1.7,.29,26-i*3.4,1.11,1.1,1.14,0xb8ad9a);
    }
  }
  const cypress=[];
  for(const side of [-1,1])for(let i=0;i<21;i++){
    cypress.push([side*(21+rand()*2),-.2,31-i*5,.52+rand()*.46]);
  }
  grove(group,cypress,[0x3a5034,0x30543d,0x4e7340]);
  grove(group,Array.from({length:81},(_,i)=>[(i%2?1:-1)*(52+rand()*49),-.18,41-rand()*140,.78+rand()*1.09]),
    [0x57774d,0x849956,0xb66742,0xd7a05c,0x8b9e61,0xd9a3ad]);
  commit();
}
// Local +Z faces the court. The two side wings and the north gallery
// use the same window spacing, with projecting pavilions at the ends.
function gallery(box,x,z,yaw,bays){
  const length=bays*3.4;
  function bay(u,y,v,w,h,d,color){
    box(x+u*cos(yaw)+v*sin(yaw),y,z-u*sin(yaw)+v*cos(yaw),w,h,d,color,yaw);
  }
  const stone=0xe1ccb0,trim=0xf2ddc1,slate=0x475164;
  bay(0,4.98,-4,length,10.44,8,stone);
  bay(0,11.36,-4,length,2.32,7.91,slate);
  for(const y of [.56,3.62,7.31,10.17,12.53])bay(0,y,-4,length+.14,.28,y>12?8.06:8.76,y>12?roofGrey:trim);
  for(let i=0;i<bays;i++){
    const u=(i-(bays-1)/2)*3.4,pavilion=abs(u)<4||i<3||i>=bays-3;
    const v=pavilion?1.53:0;
    if(pavilion){
      bay(u,5.47,.67,3.4,11.4,1.72,0xdbc19f);
      bay(u,11.19,-3,3.4,.37,9.72,trim);
      bay(u,12.75,-3,3.4,2.93,8.72,slate);
      bay(u,14.61,-3,3.4,.9,7.42,0x525867);
      bay(u,15.09,-3,3.4,.13,7.48,0xb7a58a);
    }
    for(const y of [1.94,5.44,8.76]){
      const h=y>7?1.71:2.37;
      bay(u,y,v+.06,1.36,h,.16,y>3?0x485561:0x39373a);
      bay(u,y+.24,v+.16,1.38,.074,.082,0xa89478);
      bay(u,y,v+.16,.094,h,.08,0xc9b5a2);
      bay(u,y-h/2,v+.21,1.74,.17,.47,trim);
      bay(u,y+h/2,v+.17,1.64,.18,.31,trim);
      for(const a of [-1,1])bay(u+a*.73,y,v+.13,.13,h,.23,trim);
    }
    bay(u-1.49,5.28,v+.17,.35,9.89,.48,0xd6bfa1);
    for(const y of [.67,3.58,9.92])bay(u-1.49,y,v+.23,.58,.39,.6,trim);
    const t=pavilion?12.55:11.17;
    bay(u,t,v,1.16,1.42,.91,stone);
    bay(u,t,v+.48,.82,1.06,.08,0x2b3846);
    bay(u,t+.74,v,1.46,.22,1.15,trim);
    if(i%4===1)bay(u,t+1.34,-4,1.18,2.46,1.19,stone);
  }
}

function museumCourt(group,box){
  // Four exact borders leave an open, rectangular atrium below the glass.
  // Avoid coarse triangulation crossing the underground ramp.
  const paving=courtyardPaving(),floor=M(0xffffff,{map:paving});
  function pave(x,y,z,w,d){
    const g=new T.PlaneGeometry(w,d);
    g.rotateX(-PI/2);
    const {position,uv}=g.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)+x)/6,(position.getZ(i)+z)/6);
    const mesh=new T.Mesh(g,floor);
    mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
  }
  pave(0,-2.95,8.5,32,35);
  pave(0,-.18,-109,448,200);pave(0,-.18,126,448,200);
  for(const s of [-1,1]){
    pave(120*s,-.18,8.5,208,35);
    // Pave the shoulders at the entrance. Keep the centre open for the
    // underground tee and the low camera at the foot of the ramp.
    pave(9.75*s,-.18,23.75,12.5,4.5);
    box(s*3.65,-.02,23.75,.29,.35,4.53,pebble);
    box(s*9.75,-.02,21.53,12.5,.35,.36,pebble);
    box(s*16.23,-1.6,8.5,.46,2.88,35,pebble);
    box(0,-1.6,8.5+s*17.73,32,2.88,.46,pebble);
    gallery(box,s*35,6,-s*PI/2,26);
  }
  gallery(box,0,-37,0,20);
  const rose=new T.Mesh(new T.PlaneGeometry(17,17),M(0xffffff,{map:atriumMosaic(),alphaTest:.5}));
  rose.rotation.x=-PI/2;rose.position.set(0,-2.9,4.57);rose.receiveShadow=true;group.add(rose);
  const pillars=[],lights=[],trees=[];
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const x=s*13,z=-7.25+i*2.84;
      pillars.push([x,-1.6,z,.31,2.82,.31,0xd6bfa2],[x,-.27,z,.54,.28,.54,0xffe7bd],
        [x,-2.83,z,.47,.27,.47,pebble]);
      box(s*15.89,-1.58,z,.31,2.35,2.47,0x474441);
      box(s*15.66,-1.67,z,.24,1.54,1.08,0x947453);
      box(s*15.49,-1.67,z,.18,1.28,.85,i%2?0x4d756f:0x84452a);
      lights.push([s*12.67,-.63,z,.12,.31,.12,0xffedc3]);
    }
    box(s*13,-.11,6.33,.92,.32,29.66,stoneColor());
    for(let i=0;i<10;i++){
      const z=-23+i*6;
      box(s*30,.05,z,2.46,.54,2.46,pebble);
      box(s*30,.38,z,2.06,.21,2.06,0x4e683d);
      trees.push([s*30,.42,z,.61+rand()*.17]);
    }
  }
  instances(group,new T.CylinderGeometry(1,1,1,14),M(0xffffff),pillars);
  instances(group,new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffe0a6}),lights,false);
  grove(group,trees,[0x2f4b34,0x587044,0x385d4a]);
  const pools=[],jets=[],rings=[];
  for(const x of [-23,23]){
    for(const z of [-15,4.57,24]){
      box(x,.01,z,8.58,.41,14.98,0xd4c6af);
      pools.push([x,.26,z,7.64,14,1,0x5096a6,0,-PI/2]);
      for(const dz of [-3.8,0,3.8]){
        for(let i=0;i<8;i++){
          const a=i*PI/4;
          jets.push([x+.32*sin(a),.84,z+dz+.32*cos(a),.072,1.33,.072,0xcaeef1,a,.49]);
        }
        for(const k of [.9,1.33])rings.push([x,.3,z+dz,k,k,1,0xb4e0df,0,-PI/2]);
      }
    }
  }
  instances(group,new T.PlaneGeometry(),M(0xffffff,{roughness:.19,metalness:.19}),pools,false);
  instances(group,new T.CylinderGeometry(.35,1,1,6),M(0xffffff),jets,false);
  instances(group,new T.RingGeometry(.92,1,28),M(0xffffff),rings,false);
}
function decorLouvre(group){
  const {box,commit}=blocks(group);
  museumCourt(group,box);
  const [cx,cz,base,height]=[0,4.57,.14,9.06];
  const apex=new T.Vector3(cx,height+base,cz),glass=new T.MeshPhysicalMaterial({
    map:pyramidGlass(),transparent:true,opacity:.54,metalness:.18,roughness:.17,
    depthWrite:false,side:T.DoubleSide
  });
  const corners=[[-17,-17],[17,-17],[17,17],[-17,17]].map(([a,b])=>new T.Vector3(cx+a,base,cz+b));
  const frame=M(0xb8d6de,{metalness:.44,roughness:.34}),rail=new T.CylinderGeometry(.034,.039,1,5);
  const bars=[],three=new T.Vector3(0,1,0);
  function bar(a,b){bars.push([a,b])}
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4];
    const g=new T.BufferGeometry().setFromPoints([a,b,apex]);g.computeVertexNormals();
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));
    const outer=new T.Mesh(g,glass);outer.renderOrder=2;group.add(outer);
    for(let j=0;j<11;j++){
      const t=j/11,s=(j+1)/11;
      for(let k=0;k<11-j;k++){
        const p=k/11,q=(k+1)/11;
        const point=(t,p)=>a.clone().addScaledVector(apex.clone().sub(a),t).addScaledVector(b.clone().sub(a),p);
        if(j===0)bar(point(t,p),point(t,q));
        bar(point(t,p),point(s,p));bar(point(t,q),point(s,p));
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
    glass.opacity=lane?.21:.54;
  };
  group.userData.skylight(null);
  group.add(instance);
  const garden=[];
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const x=side*(9+j*8.5);
    box(x,-.08,66,7.94,.25,32,0x687943);
    for(let i=0;i<7;i++)garden.push([x,0,52+4.7*i,.91+rand()*.26]);
    for(const s of [-1,1])box(x+s*3.52,.52,66,.93,1.13,31,0x435834);
  }
  grove(group,garden,[0x6d8c44,0x50744f,0x6ea054]);
  parisSkyline(box,97);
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
export function trainingLane(venue,lane,inactive=false,texture=laneMaterial(venue)){
  const group=new T.Group();
  const palette=lane.start.ux<-.2?0xbd3d53:lane.start.ux>.2?0xdec34e:0x78bdbc;
  const border=M(venue==='arc'?palette:({wall:0x534b43,palace:0xce922b,louvre:0xb0d5d6,rome:0x86412c})[venue],{side:T.DoubleSide});
  const w=lane.stage.width,outer=w+(venue==='arc'?.27:.15);
  tileStrip(group,lane,border,-outer,-w,!inactive);
  tileStrip(group,lane,border,w,outer,!inactive);
  tileStrip(group,lane,texture,-w,w,!inactive);
  if(inactive)group.position.y=-.13;
  // Flush metre studs follow the crossfall and leave the centre unobstructed.
  const edge=blocks(group);
  for(let i=0;i<lane.length;i++){
    for(const side of [-1,1]){
      const p=lane.at(i,side*(w+.055)),major=i%5===0;
      edge.box(p.x,p.y+.055,p.z,major?.095:.056,.036,major?.21:.068,
        major?0xffefaa:0xe9e5d6,Math.atan2(p.ux,p.uz));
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
  const surface=laneMaterial(course.id);
  const active=lanes.map(lane=>trainingLane(course.id,lane,false,surface));
  const supports=['louvre','wall','arc'].includes(course.id)?
    lanes.map(lane=>trainingLane(course.id,lane,true,surface)):[];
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
      // Long overhead views should keep the paving and target colours true.
      scene.fog.density=overheadBall ? .0018 : (course.id==='rome' ? .0045 : course.id==='wall' ? .005 : .008);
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
