import * as T from 'three';
import {routeDistance} from './destination-terrain.js?v=135';

const {PI,cos,sin,abs,hypot,max,min}=Math;
const tau=2*PI;
function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}

// Batch repeated scenic objects by shape, keeping lights on a second material.
export function buildDestination(ctx){
  const {c,stage}=ctx,root=new T.Group(),batches=new Map(),random=rng(937);
  root.name=c.name+' · 地標';
  stage.add(root);
  const defs={
    box:()=>new T.BoxGeometry(),
    post:()=>new T.CylinderGeometry(.5,.5,1,9),
    taper:()=>new T.CylinderGeometry(.28,.5,1,16),
    cone:()=>new T.ConeGeometry(.5,1,12),
    shrub:()=>new T.IcosahedronGeometry(1),
    rock:()=>new T.DodecahedronGeometry(1),
    fronds:palmCrown
  };
  const o=new T.Object3D(),tint=new T.Color();
  const emit=(kind,col,x,y,z,w,h,d,yaw=0,roll=0,pitch=0,lit=false)=>{
    const key=kind+(lit?'Light':'');
    if(!batches.has(key))batches.set(key,{kind,lit,items:[]});
    o.position.set(x,y,z);o.rotation.set(pitch,yaw,roll,'YXZ');o.scale.set(w,h,d);o.updateMatrix();
    batches.get(key).items.push([o.matrix.clone(),col]);
  };
  const box=(...args)=>emit('box',...args);
  const pick=a=>a[Math.floor(random()*a.length)];
  const env={...ctx,random,pick,root,emit,box};
  if(c.id==='ginza')avenues(env);
  else{
    if(c.id==='maldives')lagoon(env);
    else headlands(env);
    boats(env);
  }
  const glow=[];
  for(const {kind,lit,items} of batches.values()){
    const g=defs[kind](),mat=lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial({
      vertexColors:!!g.attributes.color,side:kind==='fronds'?T.DoubleSide:T.FrontSide
    });
    if(lit)glow.push(mat);
    const m=new T.InstancedMesh(g,mat,items.length);
    items.forEach(([matrix,hex],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint.setHex(hex))});
    m.receiveShadow=true;
    m.castShadow=['fronds','shrub','taper'].includes(kind);
    root.add(m);
  }
  return {
    update(time,weather){
      const exposure=weather==='night'?2.9:weather==='sunset'?1.5:.86;
      for(const m of glow)m.color.setScalar(exposure);
    },
    dispose(){root.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
  };
}

function palmCrown(){
  const p=[],rgb=[],idx=[],r=rng(4892);
  for(let i=0;i<13;i++){
    const a=i*2.4,l=.36+.24*r(),rise=.09+.23*r();
    for(let j=0;j<=7;j++){
      const t=j/7,f=t*l,y=rise*sin(t*PI*.78)-t*t*(.14+r()*.018);
      const w=(j%2?.038:.074)*sin(t*PI)**.64;
      const m=p.length/3;
      for(const s of [-1,0,1]){
        p.push(f*cos(a)+s*w*sin(a),y-abs(s)*w*.8,f*sin(a)-s*w*cos(a));
        const v=(.51+.54*t+.32*r())*(s===0?1:.73);
        rgb.push(v,v,v);
      }
      if(j)idx.push(m-3,m,m+1,m-3,m+1,m-2,m-2,m+1,m+2,m-2,m+2,m-1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

function lagoon({c,trees,ground,surface,random:r,emit,pick,box,mobile}){
  for(let i=0;i<(mobile?570:920);i++){
    const a=r()*tau,d=i%2?510+r()*68:30+r()*160;
    const x=d*cos(a),z=d*sin(a),s=surface(x,z),y=ground(x,z);
    if(y<.05||routeDistance(c,x,z)<23||s==='water'||s==='sand'&&r()>.21)continue;
    const h=4.8+r()*7.5,yaw=r()*tau,bend=(r()-.5)*.38;
    trees?.add(x+sin(bend)*cos(yaw)*h*.48,y,z-sin(bend)*sin(yaw)*h*.48,
      h*1.08,.164,h*.26,.76,-sin(bend)*cos(yaw)*h*1.08,sin(bend)*sin(yaw)*h*1.08);
    emit('taper',0x926343,x,y+h*.48,z,.41,h*1.07,.41,yaw,bend);
    emit('fronds',pick([0x2a7a42,0x478d36,0x277446,0x45944e]),x-sin(bend)*cos(yaw)*h*.49,
      y+h*.97,z+sin(bend)*sin(yaw)*h*.49,h,h,h,yaw);
    if(i%3===0)for(let j=0;j<4;j++){
      const u=x+3*r()-1.5,v=z+3*r()-1.5;
      emit('shrub',pick([0x317331,0x8eae3e,0x447d33]),u,ground(u,v)+.35,v,1.2,1.1,.85,j);
    }
  }
  // Canvas parasols with pairs of sun loungers, grouped along the inner beaches.
  for(let i=0;i<130;i++){
    const a=i*tau/130,d=180+13*sin(5*a)+16*cos(3*a);
    const x=d*cos(a),z=d*sin(a),y=ground(x,z);
    if(y<0||surface(x,z)!=='sand'||routeDistance(c,x,z)<26)continue;
    emit('post',0x956538,x,y+1.55,z,.15,3.1,.15);
    emit('cone',pick([0xfff1da,0xf9895d,0xffce79]),x,y+3,z,5,1.05,5);
    for(const k of [-1,1])box(0xf9edd8,x+k*sin(a)*1.4,y+.37,z-k*cos(a)*1.4,1.12,.34,2.7,PI/2-a);
  }
}

function boats({c,ground,surface,emit,box,random:r,pick}){
  const reef=c.id==='maldives';
  for(let i=0;i<70;i++){
    const a=r()*tau,d=reef?375+r()*118:268+r()*344;
    const x=cos(a)*d,z=sin(a)*d,y=c.waterLevel;
    if(surface(x,z)!=='water'||ground(x,z)>-1||surface(x+10,z+8)!=='water')continue;
    const yaw=r()*tau,k=.68+r()*.85;
    emit('rock',pick([0xf1e8ca,0x204f65,0xc15332]),x,y+.27,z,1.9*k,1.33*k,6.3*k,yaw);
    box(0xfffae9,x,y+1.45*k,z,2.9*k,1.1*k,4.1*k,yaw);
    box(0x3e6c7a,x,y+2.12*k,z,2.52*k,.57*k,3.72*k,yaw);
    box(0xe3e3db,x,y+2.46*k,z,3*k,.21*k,3.95*k,yaw);
    emit('post',0xf6f1e3,x,y+6*k,z,.12,12*k,.12);
    if(reef)emit('cone',pick([0xfff5dc,0xf97752,0xfaf8e6]),x,y+8*k,z,.33,11*k,9.6*k,yaw,0,.13);
  }
}

function headlands({c,trees,ground,surface,emit,box,random:r,pick,mobile}){
  // Sandstone capstones perched on narrow wave-cut necks.
  const rock=[0x69543e,0x8e6a4b,0x90795d,0xb49369,0xb9a488];
  for(let j=0;j<(mobile?1650:2700);j++){
    const x=r()*1300-650,z=r()*1200-727,s=surface(x,z);
    if(routeDistance(c,x,z)<32)continue;
    if(s==='water'){
      if(surface(x+44,z+21)==='water'&&surface(x-45,z-34)==='water')continue;
      const w=2+r()**2*14,yaw=r()*tau,h=w*(.45+r()*1.12);
      emit('rock',pick(rock),x,-2,z,w,h,w*.84,yaw);
      if(h<6||r()<.44)continue;
      emit('taper',0x946e47,x,h*.9,z,w*.86,h*.93,w*.87,yaw);
      emit('rock',pick(rock),x,h*1.26,z,w*.71,w*.43,w*.63,yaw);
    }else if(s==='rock'){
      const size=1+6*r();
      emit('rock',pick(rock),x,ground(x,z)-1,z,size,size*.78,size*1.6,r()*tau);
    }else if(s==='jungle'||s==='deepRough'){
      const h=2.4+r()*6,y=ground(x,z);
      trees?.add(x,y,z,h*1.21,.285,h*.53,.34);
      emit('post',0x594935,x,y+h*.32,z,.57,h*.72,.57);
      for(let i=0;i<3;i++)emit('shrub',pick([0x456730,0x2b5634,0x6a8339,0x254938]),
        x+2*sin(i*2.1),y+h*.73+r()*1.7,z+2*cos(i*2.1),h*.54,h*.48,h*.46,r()*tau);
    }
  }
  // A striped headland light with two galleries, lantern and keeper's cottage.
  const x=39,z=-169,y=ground(x,z);
  emit('rock',0x6f6c60,x,y-6,z,26,13,23);
  for(let j=0;j<7;j++){
    const w=14-j*.96;
    emit('post',j%2?0xcf472f:0xf6eddb,x,y+6+j*6,z,w,6.1,w);
    emit('post',0x343d43,x,y+6+j*6,z+w*.5,1.3,2.1,1);
  }
  for(const top of [44.8,51])emit('post',0x303338,x,y+top,z,12,.95,12);
  emit('post',0xffcc6d,x,y+48,z,7,6,7,0,0,0,true);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    emit('post',0x343538,x+3.59*cos(a),y+48,z+3.59*sin(a),.34,6,.34);
  }
  emit('cone',0xc73e24,x,y+53.8,z,11,5.5,11);
  emit('post',0x323237,x,y+57,z,.38,5,.38);
  box(0xefe4cd,x+13,y+7,z,13,9,10);
  box(0xba4931,x+13,y+12,z,15,1.6,12);
  // Red steel arch on the seaward side of the fishing harbour.
  const bx=-205,bz=213;
  for(const sign of [-1,1]){
    for(let i=0;i<32;i++){
      const p=i/32,q=(i+1)/32;
      const h=sin(PI*p)*47,k=sin(PI*q)*47;
      box(0xc44730,bx+sign*7,15+(h+k)/2,bz+(p+q-1)*134,2.1,2.2,
        hypot(268/32,k-h)+.35,0,0,-Math.atan2(k-h,268/32));
      if(i%2&&h>2)box(0xece4d3,bx+sign*7,14+h*.5,bz+(p-.5)*268,.53,h,.53);
    }
    box(0xe4dfcc,bx+sign*7,15,bz,.6,1.2,356);
    box(0x7c8281,bx,4,bz+sign*134,18,22,13);
  }
  box(0x8e8f88,bx,13,bz,16,2.7,356);
  box(0xe6b64b,bx,14.4,bz,.45,.1,355);

  // Harbour-front windows, awnings and roof tanks on the existing colour row.
  const [u,v]=c.holes[0].cup;
  for(let i=0;i<16;i++){
    const xx=u+(i-7.5)*5.1,zz=v+17,yy=ground(xx,zz);
    for(let j=0;j<2;j++)for(const dx of [-1.15,1.15]){
      box(0x385467,xx+dx,yy+1.9+3*j,zz-3.54,1.35,1.54,.17);
      box(0xf5eee4,xx+dx,yy+1+3*j,zz-3.8,1.64,.14,.72);
    }
    box(pick([0x27848c,0xf1914f,0xe4ce78]),xx,yy+3.31,zz-4,4.89,.18,1.8,0,0,-.3);
    if(i%2)emit('post',0xb3b9bb,xx,yy+7+(i%3)*1.4,zz,1.45,1.6,1.45);
  }
}

function avenues({c,trees,ground,emit,root,box,random:r,pick,buildings,obstacles,mobile}){
  const light=(hex,x,y,z,w,h,d,yaw=0)=>emit('box',hex,x,y,z,w,h,d,yaw,0,0,true);
  const glass=[0x416073,0x4a7b8a,0x313d58,0x817075,0x505777,0x6f8993];
  const lights=[0xffb65e,0xffdbb3,0xb5edff,0xf47861,0x77d8ee];
  // The outer city continues past the edge of the playable street grid.
  for(let i=0;i<(mobile?210:355);i++){
    const a=i*2.4,d=1010+r()*670,x=d*sin(a),z=d*cos(a);
    const w=42+r()*59,l=36+r()*50,h=50+r()**2*213;
    box(pick(glass),x,h*.5-4,z,w,h,l,a);
    box(0x536470,x,h,z,w*.7,11,l*.7,a);
    const glow=pick(lights);
    for(let y=20;y<h-6;y+=12+r()*18)light(glow,x,y,z,w+.6,1,l+.6,a);
  }
  // A fine grid of warm lights, rooftop bars, step-backs and planted terraces.
  for(const b of buildings){
    const d=hypot(b.x,b.z);
    if(d>820||b.w<6||b.d<6||b.h<8)continue;
    const {x,z,w,d:depth}=b,y=b.y+b.h;
    if(r()<.41){
      const height=5+r()*max(0,38*(d/640));
      box(pick(glass),x,y+height/2,z,w*.76,height,depth*.74);
      for(let j=3;j<height;j+=4.3)light(pick(lights.slice(0,3)),x,y+j,z,w*.77,.4,depth*.75);
      if(r()<.43)emit('post',0x384651,x,y+height+7,z,.47,16,.47);
    }else if(d<540){
      box(0x5a7a48,x,y+.22,z,w*.71,.47,depth*.53);
      for(let j=-1;j<=1;j++)emit('shrub',0x4f813f,x+j*w*.24,y+1,z,2.2,2,2.5);
    }
    if(d>470)continue;
    const edge=pick(lights);
    light(edge,x,y-.6,z,w+.12,.43,depth+.12);
    if(d<360){
      for(let j=0;j<7;j++){
        const dx=(r()-.5)*w*.8;
        light(pick(lights.slice(0,3)),x+dx,b.y+4+r()*(b.h-6),z,w*.09,1.1,depth+.13);
      }
    }
  }
  // A custom clock corner and copper dome east of the fourth crossing.
  const u=102,v=73,y=ground(u,v);
  box(0xc8ac89,u,y+17,v,33,34,33);
  obstacles.push({minX:u-16.5,maxX:u+16.5,minZ:v-16.5,maxZ:v+16.5,base:y,top:y+34});
  for(let k=0;k<7;k++){
    box(0x42606c,u,y+3.7+4.5*k,v,33.6,2.6,33.6);
    for(let j=-3;j<=3;j++){
      box(0xe8cdab,u+j*4.9,y+3.7+4.5*k,v,.83,3.1,34);
      box(0xe8cdab,u,y+3.7+4.5*k,v+j*4.9,34,3.1,.83);
    }
  }
  for(let i=0;i<3;i++)box(0xf1ddbc,u,y+33+i*1.3,v,36-i*5,.93,36-i*5);
  box(0xddc29b,u,y+44,v,16,17,16);
  emit('post',0x385257,u,y+53,v,21,2,21);
  emit('shrub',0x45756b,u,y+54,v,9,7.4,9);
  emit('post',0xebc390,u,y+62,v,.58,6,.58);
  for(let i=0;i<4;i++){
    const a=i*PI/2,x=u+8.21*sin(a),z=v+8.21*cos(a);
    emit('post',0xffdfae,x,y+44,z,13,.38,13,a,0,PI/2,true);
    for(let j=0;j<12;j++){
      const b=j*PI/6,k=5.46*sin(b);
      emit('box',0x392f2e,x+k*cos(a),y+44+5.46*cos(b),z-k*sin(a),.38,1.04,.51,a,-b);
    }
    emit('box',0x2f3442,x+sin(a)*.3,y+45.7,z+cos(a)*.3,.62,4.3,.4,a,-.34);
    emit('box',0x2f3442,x+sin(a)*.3-cos(a)*1.5,y+44.5,z+cos(a)*.3+sin(a)*1.5,3.8,.66,.4,a,-.28);
  }
  // A red-and-ivory lattice beacon, visible above the rooftops.
  const tx=527,tz=-306,steel=0xe95636;
  for(let i=0;i<18;i++){
    const half=4+30*(1-i/18)**2;
    for(const s of [-1,1])for(const k of [-1,1]){
      emit('box',i%5===2?0xffe6cf:steel,tx+s*half,i*12+6,tz+k*half,3.4,13,3.4,0,s*(18-i)*.015,-k*(18-i)*.015,true);
      for(const a of [0,PI/2]){
        emit('box',steel,tx+sin(a)*s*half,i*12+6,tz+cos(a)*s*half,1.06,hypot(half*2,12),1.08,a,k*Math.atan2(half*2,12),0,true);
      }
    }
    if(i===8||i===14){
      box(0x34445b,tx,i*12,tz,half*3.4,11,half*3.4);
      light(0xffdc80,tx,i*12+4,tz,half*3.5,2,half*3.5);
    }
  }
  for(let i=0;i<7;i++)emit('post',i%2?0xffeed3:steel,tx,218+i*6,tz,3,6,3,0,0,0,true);

  // A garden putting deck on the first tee. Leave the launch edge open.
  const roof=c.roof,ry=ground(roof.x,roof.z)+roof.h;
  box(0x609341,roof.x,ry-.09,roof.z,roof.w-.12,.22,roof.d-.12);
  for(const side of [-1,1]){
    const z=roof.z+side*11.5;
    for(let k=-2;k<=2;k++){
      const x=roof.x+k*3.9;
      box(0xc7ae94,x,ry+.32,z,3.7,.72,1.44);
      emit('shrub',0x366943,x,ry+.92,z,2.04,.67,.84);
      light(0xffdf8a,x,ry+.58,z,3.8,.09,1.51);
    }
  }
  const signs=signBoards(root);
  for(const [i,h] of c.holes.entries()){
    const [sx,sz]=h.tee,dx=h.cup[0]-sx,dz=h.cup[1]-sz,len=hypot(dx,dz);
    const ux=dx/len,uz=dz/len,angle=Math.atan2(ux,uz);
    for(let j=22;j<len-15;j+=13){
      const x=sx+ux*j,z=sz+uz*j;
      for(const k of [-1,1]){
        const xx=x+k*uz*15,zz=z-k*ux*15,yy=ground(xx,zz);
        if(routeDistance(c,xx,zz)<12)continue;
        box(0xd7cdb5,xx,yy+.3,zz,2.8,.67,3.4,angle);
        trees?.add(xx,yy,zz,8,.2,2.45,.36);
        emit('post',0x523f35,xx,yy+2.2,zz,.4,4.5,.4);
        emit('shrub',pick([0x5c8641,0x277057,0x668942]),xx,yy+5,zz,2.58,3.12,2.61);
        emit('post',0x273c47,xx+ux*4,yy+3,zz+uz*4,.24,6,.24);
        light(0xffda8c,xx+ux*4,yy+6,zz+uz*4,.6,1.54,.6,angle);
        if(j%39===22){
          const a=x+k*uz*21,b=z-k*ux*21;
          if(routeDistance(c,a,b)<18)continue;
          const height=12+r()*25;
          // Shopfronts follow the avenue. Keep their setbacks clear of the next tee.
          const gx=a+k*uz*3.7,gz=b-k*ux*3.7;
          const base=ground(a,b);
          box(glass[(i+Math.floor(j/13))%glass.length],gx,base+height/2,gz,8.6,height,10.8,angle);
          for(let level=2;level<height;level+=3.6){
            box(0x343c52,gx,base+level,gz,8.74,2.4,10.99,angle);
            light(lights[(i+Math.floor(j/13))%lights.length],gx,base+level+.93,gz,8.85,.15,11.05,angle);
          }
          light(0xffe8b7,gx,base+height,gz,8.95,.42,11.1,angle);
          box(0x27313f,a,base+height-6,b,1.36,12,6.8,angle);
          signs(a-k*uz*.76,base+height-6,b+k*ux*.76,angle-k*PI/2,Math.floor(j/39)+i+(k+1)*2);
        }
      }
    }
  }
}

function signBoards(parent){
  const text=['銀座','OR','珈琲','宵月','花屋','楽園','時計','空色'];
  const palette=['#d74333','#193957','#e38932','#60408d','#cf4974','#009e91','#b23129','#1687b5'];
  const materials=text.map((name,i)=>{
    const canvas=document.createElement('canvas');
    canvas.width=192;canvas.height=384;
    const g=canvas.getContext('2d');
    g.fillStyle=palette[i];g.fillRect(0,0,192,384);
    g.strokeStyle='#fef3c5';g.lineWidth=4;g.strokeRect(10,10,172,364);
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff5dd';
    g.font='bold 124px serif';
    [...name].forEach((letter,k)=>g.fillText(letter,96,113+139*k));
    g.font='bold 19px sans-serif';g.fillText('G I N Z A',96,343);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    return new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false});
  });
  const g=new T.PlaneGeometry(6.44,12);
  return (x,y,z,a,i)=>{
    const m=new T.Mesh(g,materials[i%materials.length]);
    m.position.set(x,y,z);m.rotation.y=a;parent.add(m);
  };
}
