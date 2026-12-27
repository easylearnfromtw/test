import * as T from 'three';
import {hash,inside,segmentDistance,spatialGrid} from './tokyo-field.js?v=191';

const {min,max,abs,hypot,floor,round,ceil,cos,sin,PI}=Math;
function visible(x,z,[x0,z0,x1,z1],pad=0){
  return x>=x0-pad&&x<=x1+pad&&z>=z0-pad&&z<=z1+pad;
}
function shape(ctx,p,offset=0){
  ctx.beginPath();
  for(let i=1;i<p.length;i+=2){
    let x=p[i],z=p[i+1];
    if(offset){
      const a=max(1,i-2),b=min(p.length-2,i+2),dx=p[b]-p[a],dz=p[b+1]-p[a+1],d=hypot(dx,dz)||1;
      x+=dz*offset/d;z-=dx*offset/d;
    }
    if(i===1)ctx.moveTo(x,z);else ctx.lineTo(x,z);
  }
}
const paved=({meta})=>meta?.[3]===1||meta?.[0]>=9;
const trunk=({meta,p})=>(meta?.[0]??6)<5&&p[0]>=5;
const kerb=road=>paved(road)?.45:trunk(road)?1.66:road.p[0]>3?.76:.34;

export function cityCrossings(field){
  const index=spatialGrid(64),found=new Set();
  for(const [x,z,type] of field.crossings){
    let best=null,dist=8;
    for(const road of field.roads.near(x,z)){
      const {p}=road;
      if(!trunk(road)||p[0]>24)continue;
      for(let i=1;i<p.length-2;i+=2){
        const a=p[i],b=p[i+1],dx=p[i+2]-a,dz=p[i+3]-b,ll=dx*dx+dz*dz;
        if(ll<3)continue;
        const t=max(0,min(1,((x-a)*dx+(z-b)*dz)/ll));
        const u=a+t*dx,v=b+t*dz,d=hypot(x-u,z-v);
        if(d>=dist||d>p[0]*.83)continue;
        dist=d;best={x:u,z:v,angle:Math.atan2(dz,dx),width:p[0],type};
      }
    }
    if(!best)continue;
    const key=round(best.x/6)+':'+round(best.z/6);
    if(found.has(key))continue;
    found.add(key);
    const {x:u,z:v}=best;
    index.add({...best,x0:u-12,z0:v-12,x1:u+12,z1:v+12});
  }
  return index;
}

// The asphalt, sidewalk joints and crossing paint are composited into the
// terrain sampler. They follow its elevation and never share coplanar meshes.
export function paintCityRoads(ctx,course,field,roads,bounds,close){
  const shanghai=course.id==='shanghai';
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  const court=field.court;
  if(court&&court.x<bounds[2]&&court.z<bounds[3]&&court.x+court.w>bounds[0]&&court.z+court.d>bounds[1]){
    // Clip the paint itself so a street passing through a gate changes
    // treatment there, independent of the tile, map zoom or polyline length.
    const {x,z,w,d}=court;
    ctx.save();ctx.beginPath();ctx.rect(x,z,w,d);ctx.clip();
    for(const {p} of roads){
      shape(ctx,p);
      ctx.lineWidth=p[0]+.62;ctx.strokeStyle='#948c80';ctx.stroke();
      ctx.lineWidth=p[0];ctx.strokeStyle='#bcb3a2';ctx.stroke();
    }
    // Pale flagstones and paired edging on the central processional way.
    const h=course.holes[0];
    for(const [width,color] of [[5.8,'#8a8274'],[5.32,'#d1c7b5'],[3.95,'#a9a191'],[3.64,'#c8c0b1']]){
      ctx.beginPath();ctx.moveTo(...h.tee);ctx.lineTo(...h.cup);
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();ctx.rect(-course.width,-course.depth,2*course.width,2*course.depth);
    ctx.rect(x,z,w,d);ctx.clip('evenodd');
  }
  for(const step of [1,.86,.14,0]){
    for(const road of roads){
      const {p,index}=road,w=p[0],side=kerb(road);
      const tone=hash(index*7243,27963);
      ctx.strokeStyle=step===1?'#777469':step>.8?shanghai?'#b4aea1':'#a9a59b':
        step>0?'#8d8a81':paved(road)?tone>.6?'#a8a297':'#b9b2a4':
        w<3.4?tone>.55?'#777570':'#858279':tone>.72?'#63636a':'#585b60';
      ctx.lineWidth=w+2*side*step;
      shape(ctx,p);ctx.stroke();
    }
  }
  ctx.lineCap='butt';
  for(const road of roads){
    const {p,meta}=road,w=p[0];
    if(w<4.3||paved(road))continue;
    const lanes=meta?.[1]||max(2,round(w/(shanghai?2.25:3.15)));
    const lines=min(6,lanes);
    const oneWay=meta?.[4]===1;
    for(let i=1;i<lines;i++){
      const centre=i*2===lines&&!oneWay;
      ctx.strokeStyle=centre?'#d1ae63':'#c8c7bb';
      ctx.lineWidth=centre?.115:.095;
      ctx.setLineDash(centre&&w>9?[]:[1.85,2.35]);
      shape(ctx,p,(i/lines-.5)*w);ctx.stroke();
    }
    if(w>7){
      ctx.setLineDash([]);
      ctx.strokeStyle='#b9b7aa';ctx.lineWidth=.081;
      for(const sign of [-1,1]){shape(ctx,p,(w*.5-.32)*sign);ctx.stroke()}
    }
  }
  ctx.setLineDash([]);
  const crossings=field.cityCrossings?.range(...bounds)||[];
  for(const q of crossings){
    ctx.save();ctx.translate(q.x,q.z);ctx.rotate(q.angle);
    const depth=min(2.8,q.width*.45),width=q.width*.5;
    ctx.fillStyle='#52555a';ctx.fillRect(-depth*.75,-width+.1,depth*1.5,2*width-.2);
    ctx.fillStyle='#e8e6dd';
    for(let u=-width+.3;u<width-.26;u+=.53)ctx.fillRect(-depth*.5,u,depth,.26);
    if(q.type===2){
      ctx.fillRect(-depth*.5-.69,-width+.35,.13,width-.35);
      ctx.fillRect(depth*.5+.54,.15,.13,width-.41);
    }
    ctx.restore();
  }
  if(close){
    for(const road of roads){
      const {p,index}=road,w=p[0];
      if(w<3)continue;
      for(let i=3;i<p.length;i+=2){
        const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b,d=hypot(dx,dz);
        if(d<3)continue;
        const x=(a+p[i])*.5,z=(b+p[i+1])*.5,angle=Math.atan2(dz,dx);
        if(!visible(x,z,bounds,12))continue;
        ctx.save();ctx.translate(x,z);ctx.rotate(angle);
        const curb=kerb(road);
        ctx.fillStyle='#625e5542';
        for(const side of [-1,1]){
          const off=side*(w*.5+curb*.5);
          for(let k=-min(14,d*.5)+.2;k<min(14,d*.5);k+=.61){
            ctx.fillRect(k,off-curb*.45,.035,curb*.9);
            ctx.fillStyle='#706b612a';ctx.fillRect(k,off+.16,.61,.024);
          }
          ctx.fillStyle='#3d4141c7';
          ctx.fillRect(-.32,side*(w*.5-.42)-.14,.62,.26);
          ctx.fillStyle='#9da29a65';
          for(let k=0;k<5;k++)ctx.fillRect(-.27+k*.12,side*(w*.5-.42)-.12,.035,.23);
        }
        if(hash(index*5467,i*1391)>.44){
          ctx.fillStyle='#363a3d88';ctx.beginPath();ctx.arc(1.3,.35,.31,0,PI*2);ctx.fill();
          ctx.strokeStyle='#9a9c9588';ctx.lineWidth=.05;ctx.stroke();
          ctx.fillStyle='#64676a71';ctx.fillRect(2.25,-w*.3,.74,.51);
        }
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

const signColor={colosseum:'#735948',etoile:'#193d65',pyramid:'#193d65',forbidden:'#344e7a',newyork:'#146341',detroit:'#16593c',shanghai:'#274d6e',nanjing:'#235749',
  london:'#202d46',capetown:'#175c4b',lasvegas:'#107354',macau:'#3c5482',tainan:'#087459',kaohsiung:'#10715b',chongqing:'#1b5794',miami:'#116e62'};
const lampColor={colosseum:0x50453e,etoile:0x2d423c,pyramid:0x2d423c,forbidden:0x493b35,newyork:0x39454d,detroit:0x374041,shanghai:0x384545,nanjing:0x464849,
  london:0x273b36,capetown:0x526465,lasvegas:0x6f757d,macau:0x29514c,tainan:0x504a3c,kaohsiung:0x607176,chongqing:0x573931,miami:0x748b8f};
const locality={london:'CITY OF LONDON',capetown:'STAD KAAPSTAD',lasvegas:'CLARK COUNTY',macau:'澳門  ·  MACAU',
  tainan:'臺南市  TAINAN',kaohsiung:'高雄市  KAOHSIUNG',chongqing:'重庆市  CHONGQING',miami:'MIAMI-DADE COUNTY'};
function streetBoards(course,labels){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  let dirty=false;
  function draw(){
    ctx.fillStyle=signColor[course.id];ctx.fillRect(0,0,1024,512);
    labels.forEach((label,i)=>{
      const x=(i%4)*256,y=floor(i/4)*64;
      ctx.strokeStyle='#e7e8d7';ctx.lineWidth=2;ctx.strokeRect(x+2,y+2,252,60);
      ctx.fillStyle='#e7eedf';ctx.font='750 28px "Noto Sans CJK SC", sans-serif';ctx.textAlign='center';
      ctx.fillText(label,x+128,y+36,218);
      const town=locality[course.id]??(course.style==='paris'?'VILLE DE PARIS':course.style==='rome'?'ROMA':course.usCity?(course.id==='newyork'?'MANHATTAN':'CITY OF DETROIT'):'← 東　EAST         WEST　西 →');
      ctx.font='500 10px sans-serif';ctx.fillText(town,x+128,y+52,218);
    });
    map.needsUpdate=true;
  }
  return {map,dirty:()=>{dirty=true},finish(){if(dirty)draw()}};
}

export function addCityFurniture(stage,course,field,trees,props){
  const shanghai=course.id==='shanghai',chunks=new Map(),labels=[],used=new Set(),cluster=200;
  const strokeTint=lampColor[course.id],postTone=shanghai?0x4b544f:0x565851;
  const xyz=new T.Object3D(),boards=streetBoards(course,labels);
  const metal=new T.MeshStandardMaterial({roughness:.66,metalness:.16});
  const cylinder=new T.CylinderGeometry(.47,.55,1,9),box=new T.BoxGeometry(1,1,1);
  const boardMat=new T.MeshStandardMaterial({map:boards.map,roughness:.73,side:T.DoubleSide});
  const geometry=[],meshes=[];
  function cell(x,z){
    const key=floor(x/cluster)*65536+floor(z/cluster);
    if(!chunks.has(key))chunks.set(key,{box:[],pole:[],signs:[]});
    return chunks.get(key);
  }
  function part(batch,x,y,z,w,h,d,style,angle=0){
    xyz.position.set(x,y,z);xyz.rotation.set(0,angle,0);xyz.scale.set(w,h,d);xyz.updateMatrix();
    batch.push([xyz.matrix.clone(),new T.Color(style)]);
  }
  function available(x,z,buffer=.7){
    const y=field.ground(x,z);
    if(field.openPlaza(x,z)||y<.15||field.surface(x,z,y)==='water')return false;
    const near=field.laneAt(x,z);
    if(near&&near.d<max(8.5,near.l.h.width+buffer))return false;
    return ![...field.blocks.range(x-buffer,z-buffer,x+buffer,z+buffer)]
      .some(b=>inside(b.p,x,z)||inside(b.p,x+buffer,z)||inside(b.p,x,z+buffer));
  }
  function pole(x,y,z,h,r,tone=postTone){
    part(cell(x,z).pole,x,y+h*.5,z,r*2,h,r*2,tone);
    trees.add(x,y,z,h,r,.05,1);
  }
  function label(x,y,z,name,angle){
    if(!name)return;
    const i=labels.includes(name)?labels.indexOf(name):labels.length;
    if(i>=32)return;
    if(i===labels.length){labels.push(name);boards.dirty()}
    pole(x,y,z,3.25,.067);
    const w=shanghai?1.58:2.0;
    cell(x,z).signs.push({x,y:y+3.04,z,angle,width:w,slot:i});
  }
  function furniture(x,z,angle,type,seed){
    const y=field.ground(x,z),ux=sin(angle),uz=cos(angle),set=cell(x,z),side=seed>.5?1:-1;
    if(type===0&&props?.add('lantern',x,y,z,angle,1.23,1.23,1.23)){
      trees.add(x,y,z,4.76,.096,.35,.82);
    }else if(type===1&&props?.add('bench',x,y,z,angle+Math.PI/2,1.42,1.08,1.13)){
      field.addStreetSolid(x,y,z,.56,1.65,.64,angle);
      field.addStreetSolid(x+uz*.20,y+.61,z-ux*.20,.16,1.65,.36,angle);
    }else if(type===2&&props?.add('hydrant',x,y,z,angle,1.13)){
      field.addStreetSolid(x,y,z,.33,.34,.90,angle);
    }else if(type===0){
      const h=shanghai?5.5:7.2;
      pole(x,y,z,h,.095,strokeTint);
      part(set.box,x+uz*side*.6,y+h-.1,z-ux*side*.6,1.47,.15,.15,strokeTint,angle);
      part(set.box,x+uz*side*1.18,y+h-.2,z-ux*side*1.18,.49,.19,.35,0xf0e4c8,angle);
    }else if(type===1){
      for(const k of [-.63,.63]){
        part(set.box,x+ux*k,y+.29,z+uz*k,.27,.58,.15,0x414541,angle);
      }
      part(set.box,x,y+.58,z,.52,.095,1.65,0x876c51,angle);
      part(set.box,x+uz*.23,y+.91,z-ux*.23,.072,.43,1.65,0x826954,angle);
      field.addStreetSolid(x,y,z,.52,1.65,.64,angle);
    }else if(type===2){
      part(set.pole,x,y+.44,z,.39,.87,.39,0x535c56);
      part(set.box,x,y+.84,z,.41,.09,.41,0x374943,angle);
      field.addStreetSolid(x,y,z,.40,.4,.88,angle);
    }else{
      pole(x,y,z,.88,.10,0x525753);
      part(set.pole,x,y+.66,z,.22,.12,.22,0xd9cca3);
    }
  }
  for(const h of course.holes){
    if(!h.roadPlay)continue;
    for(let d=22;d<h.length-24;d+=15)for(const side of [-1,1]){
      const [x,z]=h.at(d,side*(h.width+3.1));
      if(!available(x,z)||field.roadDistance(x,z)<-.3)continue;
      const key=round(x/4)+':'+round(z/4);
      if(used.has(key))continue;used.add(key);
      const [a,b]=h.at(d),[u,v]=h.at(d+1),angle=Math.atan2(u-a,v-b);
      const seed=hash(h.name.length*7613,d*5137+side*237);
      if(seed>.36)furniture(x,z,angle,seed<.56?1:seed<.68?2:0,seed);
    }
  }
  // A low stone parapet follows the dry side of the Bund waterfront.
  // Keep elevation and collision in the same coordinates as each span.
  if(shanghai){
    const h=course.holes[0];
    let previous=null;
    for(let d=16;d<h.length-14;d+=3.7){
      let bank=null;
      for(let k=h.width+4;k<58;k+=1.2){
        const [x,z]=h.at(d,k),y=field.ground(x,z);
        if(y<.12)break;
        if(available(x,z,.5))bank={x,y,z};
      }
      if(bank&&previous){
        const dx=bank.x-previous.x,dz=bank.z-previous.z,length=hypot(dx,dz);
        if(length>=1.8&&length<6.1&&abs(bank.y-previous.y)<.66){
          const x=(bank.x+previous.x)*.5,y=(bank.y+previous.y)*.5,z=(bank.z+previous.z)*.5;
          const angle=Math.atan2(dx,dz),set=cell(x,z);
          part(set.box,x,y+.21,z,.46,.41,length+.08,0xa59e8b,angle);
          part(set.box,x,y+.92,z,.09,.09,length+.06,0x535a53,angle);
          part(set.box,x,y+.64,z,.076,.068,length+.08,0x585e55,angle);
          field.addStreetSolid(x,y,z,.46,length,.41,angle);
          field.addStreetSolid(x,y+.876,z,.09,length,.09,angle);
          pole(bank.x,bank.y,bank.z,1.02,.081,0x575d52);
        }
      }
      previous=bank;
    }
  }
  // Parked cars are confined to street shoulders outside the playing route.
  const cars=course.id==='newyork'?[0xeab213,0x202931,0xf1af19,0xd1d5d6]:course.id==='detroit'?[0x992e2a,0x38576c,0x4e4742,0xaeb1ad]:shanghai?[0x8b8e89,0x354652,0xb8b6ae,0x6d5651]:[0x76858b,0xc8c1af,0x59564e,0x7d7b6c];
  let parked=0;
  for(const {p,meta,index} of field.roads.range(-course.width/2,-course.depth/2,course.width/2,course.depth/2)){
    if(parked>=34||p[0]<4.5||p[0]>10.5||meta?.[0]<4||meta?.[0]>8)continue;
    for(let i=3;i<p.length;i+=2){
      const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b,length=hypot(dx,dz);
      const seed=hash(index*1181+i*391,248242+i*761);
      if(length<21||seed>.22||parked>=34)continue;
      const ux=dx/length,uz=dz/length,offset=(p[0]*.5+.15)*(seed>.106?1:-1);
      const x=a+dx*.54+uz*offset,z=b+dz*.54-ux*offset;
      const near=field.laneAt(x,z);
      if(!near||near.d<near.l.h.width+8||near.d>82||!available(x,z,1.9))continue;
      const key=round(x/8)+':'+round(z/8);
      if(used.has(key))continue;
      used.add(key);parked++;
      const y=field.ground(x,z),angle=Math.atan2(dx,dz),set=cell(x,z),scale=shanghai?.78:.94;
      const color=cars[(index+i)%cars.length];
      part(set.box,x,y+.44*scale,z,1.72*scale,.52*scale,4.2*scale,color,angle);
      part(set.box,x-ux*.14,y+.91*scale,z-uz*.14,1.48*scale,.52*scale,2.19*scale,0x526671,angle);
      part(set.box,x-ux*.14,y+1.20*scale,z-uz*.14,1.47*scale,.095*scale,1.92*scale,color,angle);
      for(const side of [-1,1]){
        const pX=x+uz*side*.56*scale,pZ=z-ux*side*.56*scale;
        part(set.box,pX+ux*2.115*scale,y+.50*scale,pZ+uz*2.115*scale,.36*scale,.14,.055,0xd0cbbf,angle);
        part(set.box,pX-ux*2.115*scale,y+.49*scale,pZ-uz*2.115*scale,.31*scale,.14,.055,0x9c4238,angle);
        for(const front of [-1,1]){
          part(set.box,x+uz*.84*scale*side+ux*front*1.22*scale,y+.24*scale,
            z-ux*.84*scale*side+uz*front*1.22*scale,.21*scale,.42*scale,.54*scale,0x2c3032,angle);
        }
      }
      field.addStreetSolid(x,y+.18*scale,z,1.72*scale,4.2*scale,.53*scale,angle);
      field.addStreetSolid(x-ux*.14,y+.71*scale,z-uz*.14,1.48*scale,2.19*scale,.54*scale,angle);
    }
  }
  for(const cross of field.cityCrossings.range(-course.width/2,-course.depth/2,course.width/2,course.depth/2)){
    const {x,z,width,angle,type}=cross,q=field.laneAt(x,z);
    if(!q||q.d>125)continue;
    const roads=field.roads.near(x,z).filter(r=>r.name&&trunk(r));
    let name,dist=Infinity;
    for(const {p,name:n} of roads)for(let i=1;i<p.length-2;i+=2){
      const d=segmentDistance(x,z,p[i],p[i+1],p[i+2],p[i+3]);
      if(d<dist){dist=d;name=n}
    }
    const d=width*.5+2.4,ux=cos(angle),uz=sin(angle);
    for(const side of [-1,1]){
      const u=x+uz*d*side+ux*2.8,v=z-ux*d*side+uz*2.8;
      if(!available(u,v))continue;
      const key=round(u/12)+':'+round(v/12);
      if(used.has(key))continue;used.add(key);
      const y=field.ground(u,v);
      if(side===1&&name)label(u,y,v,name,-angle+PI*.5);
      else if(type===2){
        pole(u,y,v,4.1,.075,0x525a54);
        const set=cell(u,v);
        part(set.box,u,y+3.9,v,.32,.8,.28,0x313937,-angle);
        for(let k=0;k<3;k++)part(set.pole,u+ux*.16,y+3.66+.23*k,v+uz*.16,.18,.105,.18,
          [0x627e5e,0x977749,0xa84131][k],-angle);
      }
    }
  }
  boards.finish();
  for(const chunk of chunks.values()){
    for(const [list,shape] of [[chunk.box,box],[chunk.pole,cylinder]]){
      if(!list.length)continue;
      const mesh=new T.InstancedMesh(shape,metal,list.length);
      list.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color)});
      mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();
      stage.add(mesh);meshes.push(mesh);
    }
    if(!chunk.signs.length)continue;
    const positions=[],uv=[],indices=[];
    for(const {x,y,z,angle,width,slot} of chunk.signs){
      const ux=cos(angle)*width*.5,uz=sin(angle)*width*.5,k=positions.length/3;
      const a=(slot%4)*.25+.002,b=1-(slot>>2)*.125-.002;
      positions.push(x-ux,y-.22,z-uz,x+ux,y-.22,z+uz,x-ux,y+.22,z-uz,x+ux,y+.22,z+uz);
      uv.push(a,b-.121,a+.246,b-.121,a,b,a+.246,b);
      indices.push(k,k+1,k+2,k+1,k+3,k+2);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    const plate=new T.Mesh(g,boardMat);plate.receiveShadow=true;stage.add(plate);geometry.push(g);meshes.push(plate);
  }
  return {dispose(){
    for(const mesh of meshes){mesh.removeFromParent();if(mesh.isInstancedMesh)mesh.dispose()}
    geometry.forEach(g=>g.dispose());box.dispose();cylinder.dispose();metal.dispose();boardMat.dispose();boards.map.dispose();
  }};
}
