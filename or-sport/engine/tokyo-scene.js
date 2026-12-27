import {courtMaterial,courtLamps} from './giza-finish.js?v=207';
import {drawGiza,pyramidShadows} from './giza.js?v=207';
import {dateGroves,datePalm} from './giza-scenery.js?v=210';
import {senadoPaving,vegasLights} from './voyage-scenery.js?v=210';
import {districtShadows} from './district-shadows.js?v=206';
import {skyline} from './field-skyline.js?v=210';
import {addCoast} from './field-kit.js?v=210';
import {treeCrown,fieldProps} from './field-planting.js?v=204';
import {architectureFinish,structureFinish} from './field-surfaces.js?v=210';
import {hasCityDetail} from './city-districts.js?v=210';
import {cityCrossings,paintCityRoads,addCityFurniture} from './city-roads.js?v=210';
import {paintCityFacades} from './city-facades.js?v=210';
import {glazingDepth,insetGlazing} from './recessed-glazing.js?v=204';
import {bakeRoadAtlas} from './road-atlas.js?v=201';
import {canopyGeometry} from './roadside-trees.js?v=191';
import {districtSigns} from './district-signs.js?v=210';
import {firGeometry} from './mountain-scene.js?v=210';
import * as T from 'three';
import {hash,segmentDistance} from './tokyo-field.js?v=191';

const {floor,round,min,max,hypot}=Math;
function canvas(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  return el.getContext('2d');
}
function path(ctx,p,first=0){
  ctx.beginPath();ctx.moveTo(p[first],p[first+1]);
  for(let i=first+2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
}

// One continuous road surface: asphalt, curbs, intersections, crosswalks and
// approach markings are painted into the same layer, never coplanar meshes.
export function drawTokyo(ctx,c,field,x0,z0,x1,z1,map=false,close=false){
  const roads=[...field.roads.range(x0,z0,x1,z1)].sort((a,b)=>a.index-b.index);
  ctx.save();
  if(!map)ctx.clearRect(x0,z0,x1-x0,z1-z0);
  if(!map&&c.desert){
    ctx.lineJoin='round';ctx.lineCap='round';
    for(const {p} of roads){
      path(ctx,p,1);ctx.lineWidth=p[0];
      ctx.strokeStyle=p[0]>7?'#99816a':'#c49d72';ctx.stroke();
    }
    ctx.restore();return;
  }
  if(!map&&c.rampart){
    ctx.lineJoin='round';ctx.lineCap='round';
    for(const h of c.holes){
      path(ctx,h.path.flat());ctx.lineWidth=14.5;ctx.strokeStyle='#817b6c';ctx.stroke();
      ctx.lineWidth=12.6;ctx.strokeStyle='#b7ac99';ctx.stroke();
      if(close){
        // Joints are part of the same mipmapped paint layer as paving.
        ctx.strokeStyle='#83796e';ctx.lineCap='butt';ctx.lineWidth=.074;
        for(let d=1;d<h.length;d+=1.14){
          const [x,z]=h.at(d);
          if(x<x0-9||x>x1+9||z<z0-9||z>z1+9)continue;
          ctx.beginPath();ctx.moveTo(...h.at(d,-6.2));ctx.lineTo(...h.at(d,6.2));ctx.stroke();
        }
        ctx.lineCap='round';
      }
      // Leave the turf visible on the shared tees and greens.
      ctx.save();ctx.globalCompositeOperation='destination-out';
      for(const [x,z] of [h.tee,h.cup]){
        ctx.beginPath();ctx.arc(x,z,11,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();return;
  }
  if(!map&&hasCityDetail(c)){
    ctx.lineJoin='round';ctx.lineCap='round';
    for(const h of c.holes)if(h.roadPlay){
      path(ctx,h.path.flat());ctx.lineWidth=h.width*2;
      ctx.strokeStyle=h.roadPlay===2?'#a9a396':'#65686b';ctx.stroke();
    }
    paintCityRoads(ctx,c,field,roads,[x0,z0,x1,z1],close);
    if(c.id==='macau')senadoPaving(ctx,c.holes[6].cup);
    ctx.restore();return;
  }
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const margin of (map?[3,0]:[3.25,2.86,.52,0])){
    ctx.strokeStyle=map?(margin?'#79858c':'#424d58'):margin>3?'#8c8b81':margin>2?'#b9b4a9':margin?'#ddd7c9':'#474c53';
    for(const {p} of roads){path(ctx,p,1);ctx.lineWidth=p[0]+margin;ctx.stroke()}
  }
  if(!map){
    // Draw edge paint only on sufficiently wide streets, in projected metres.
    ctx.strokeStyle='#d9d3bd';ctx.lineJoin='round';
    for(const {p} of roads)if(p[0]>=8){
      const w=p[0]-.82;path(ctx,p,1);ctx.lineWidth=w;ctx.stroke();
      ctx.strokeStyle='#474c53';ctx.lineWidth=w-.31;ctx.stroke();ctx.strokeStyle='#d9d3bd';
    }
    ctx.lineWidth=.18;ctx.strokeStyle=c.tokyo?'#f1eee6':'#e3af59';ctx.setLineDash([4.4,4.4]);
    for(const {p} of roads)if(p[0]>=10){path(ctx,p,1);ctx.stroke()}
    ctx.setLineDash([]);
    if(c.tokyo){
      const [x,z]=c.holes[0].tee;
      ctx.save();ctx.translate(x,z);ctx.rotate(.36);
      ctx.fillStyle='#484d52';ctx.fillRect(-24,-24,48,48);
      for(const angle of [0,Math.PI*.5,Math.PI*.25,-Math.PI*.25]){
        ctx.save();ctx.rotate(angle);ctx.fillStyle='#f2eee4';
        for(let i=-17;i<18;i+=1.41){
          if(Math.abs(angle)===Math.PI*.25)ctx.fillRect(i,-3.2,.71,6.4);
          else for(const sign of [-1,1])ctx.fillRect(i,sign*18-3.3,.72,6.6);
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }
  if(map){
    if(c.desert)drawGiza(ctx,field);
    ctx.fillStyle=c.desert?'#a67554':'#283a48';
    for(const q of field.blocks.range(x0,z0,x1,z1)){
      if(q.rounded)continue;
      path(ctx,q.p);ctx.fill();
    }
    for(const h of c.holes){
      ctx.strokeStyle=h.bridge?'#dac29e':'#93bc65';ctx.lineWidth=h.width*2;
      path(ctx,h.path.flat());ctx.stroke();
      ctx.fillStyle='#b8dd84';ctx.beginPath();ctx.arc(...h.cup,13,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#f8d998';
      for(const trap of h.traps){ctx.beginPath();ctx.ellipse(...trap,0,0,Math.PI*2);ctx.fill()}
    }
  }
  ctx.restore();
}

function facadeAtlas(course){
  const id=course.id;
  const g=canvas(2048,1024);
  const recess=glazingDepth(2048,1024,true);
  const trims=['#a7a9ac','#343f52','#7992a3','#705958','#91afb2','#ddd2bd','#37485a','#cbcaca'];
  const brands={
    giza:["GIZ","NIL","EGY","CAF","ART","SUN","TEA","INN"],
    etoile:['ART','CAF','PAR','VIN','THÉ','BAG','BIO','MUS'],
    pyramid:['ART','CAF','PAR','VIN','THÉ','BAG','BIO','MUS'],
    colosseum:['BAR','ROM','VIA','ARTE','TRE','FOR','VIT','GEL'],
    forbidden:['京城','茶館','故宮','北海','鼓樓','書店','胡同','花坊'],
    mutianyu:['長城','山居','山莊','客棧','驛站','箭扣','步道','茶室'],
    iceland:['VÍK','ÍS','N1','LYF','BAR','INN','BÍL','CAF'],
    newyork:['NYC','BAR','ART','NEW','JAZ','POP','AV','NY'],
    detroit:['MOT','FOX','DET','CAR','BAR','GAS','USA','313'],
    heping:['港口','廟口','東岸','漁市','海產','船行','茶室','基隆'],
    taipei:['北門','書店','西門','艋舺','老街','茶莊','台北','萬華'],
    penghu:['馬公','海味','民宿','麵店','魚行','西嶼','澎湖','小吃'],
    taroko:['山屋','太魯閣','花蓮','茶坊','合歡','天祥','山莊','石藝'],
    hongkong:['冰室','九龍','茶餐廳','金行','酒家','香港','藥房','海味']
  }[id]||['珈琲','東京堂','青空','銀河','光文館','花月','山海','未来'];
  for(let k=0;k<8;k++){
    g.save();g.translate(256*k,0);
    g.fillStyle=trims[k];g.fillRect(0,0,256,1024);
    const cols=[5,4,3,6,4,5,4,3][k];
    const gap=k===2||k===4?5.1:6;
    for(let i=0;i<32;i++){
      for(let j=0;j<cols;j++){
        const seed=hash(i*281+31*k,j*759+89*k);
        const x=256*j/cols+gap,w=256/cols-2*gap;
        const y=32*i+5.4,h=20.4;
        g.fillStyle='#343c42';g.fillRect(x-2,y-1.25,w+4,h+2.5);
        recess.ctx.fillStyle='#656565';recess.ctx.fillRect(k*256+x,y,w,h);
        recess.ctx.fillStyle='#ededed';recess.ctx.fillRect(k*256+x+1.6,y+1.4,w-3.2,h-2.8);
        const c=g.createLinearGradient(x,y,x+w*.6,y+h);
        c.addColorStop(0,seed>.91?'#ffdfb5':k===2||k===4?'#89b8cb':'#728395');
        c.addColorStop(1,seed>.91?'#c99263':k===2||k===4?'#3e637c':'#2b3949');
        g.fillStyle=c;g.fillRect(x,y,w,h);
        g.fillStyle='#202f427f';g.fillRect(x,y,w,3.8);
        g.fillStyle='#e5ded2a8';g.fillRect(x-1.5,y+h+1,w+3,1.6);
        g.fillStyle='#ffffff50';g.fillRect(x+w*.46,y,1.5,h);
        if(k%2===1&&i%4===1){g.fillStyle='#111b29';g.fillRect(x-2,y+h-3,w+4,4)}
        if(k===2||k===4){g.fillStyle='#d6eef4cc';g.fillRect(x,y,2,h)}
      }
    }
    g.restore();
  }
  const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
  const signs=canvas(2048,512);
  for(let k=0;k<8;k++){
    const x=k*256;
    signs.fillStyle=['#c53626','#0f304b','#0c808b','#c14479','#1453a0','#d37230','#263342','#165842'][k];
    signs.fillRect(x,0,256,512);signs.fillStyle='#fff8db';signs.textAlign='center';
    signs.font='bold 115px sans-serif';
    [...brands[k]].forEach((l,i)=>signs.fillText(l,x+128,138+133*i));
    if(id==='ginza'){signs.font='bold 25px sans-serif';signs.fillText(['CAFE','TOKYO','BLUE SKY','GIN GA','BOOKS','KAGETSU','DINING','MIRAI'][k],x+128,477)}
  }
  const sign=new T.CanvasTexture(signs.canvas);sign.colorSpace=T.SRGBColorSpace;
  const boards=canvas(1536,course.tokyo?1280:1024);
  districtSigns(course,boards);
  const plaque=new T.CanvasTexture(boards.canvas);
  plaque.colorSpace=T.SRGBColorSpace;plaque.anisotropy=4;
  const tiles=canvas(512,512);
  tiles.fillStyle='#97958e';tiles.fillRect(0,0,512,512);
  for(let i=0;i<512;i+=64)for(let j=0;j<512;j+=64){
    tiles.fillStyle=['#b2b1a8','#acaca4','#b7b5ae'][floor(hash(i+44,j+621)*3)];
    tiles.fillRect(i+1,j+1,62,62);
  }
  const roof=new T.CanvasTexture(tiles.canvas);
  roof.wrapS=roof.wrapT=T.RepeatWrapping;roof.colorSpace=T.SRGBColorSpace;
  if(hasCityDetail(course)){
    const detail=paintCityFacades(course);
    tex.dispose();recess.map.dispose();
    return {sign,plaque,roof,...detail};
  }
  return {tex,sign,plaque,roof,depth:recess.map};
}

// Group the lots into spatial batches. Roof and wall triangles use exactly
// the same vertex pairs and top elevation as the swept sphere collision test.
function buildings(lots,materials,detroit){
  const pos=[],uv=[],colors=[],faces=materials.map(()=>[]),ink=new T.Color();
  function point(x,y,z,u,v){pos.push(x,y,z);uv.push(u,v);colors.push(ink.r,ink.g,ink.b)}
  for(const {hip} of lots)if(hip){
    const start=pos.length/3;
    pos.push(...hip.vertices);colors.push(...hip.colors);
    for(let i=0;i<hip.vertices.length/3;i+=4){
      const k=start+i;
      uv.push(0,0,1,0,1,1,0,1);faces[3].push(k,k+1,k+2,k,k+2,k+3);
    }
  }
  const architecture=lots.flatMap(lot=>lot.parapets?.length?[lot,...lot.parapets]:[lot]);
  for(const {p,top,base,style=0,color,landmark,rounded,sign,roofColor,wallColor,storefront,levelScale=1} of architecture){
    if(rounded)continue;
    const solid=color!=null;
    ink.setHex(color??0xffffff);
    const ring=[];
    for(let i=0;i<p.length;i+=2)ring.push(new T.Vector2(p[i],p[i+1]));
    const offset=pos.length/3;
    // Detroit storefront lettering must read from the street for either
    // winding of the mapped building footprint.
    const flipShop=detroit&&storefront&&!T.ShapeUtils.isClockWise(ring);
    if(!solid)ink.setHex(roofColor??0xffffff);
    for(const a of ring)point(a.x,top,a.y,a.x/12,a.y/12);
    for(const f of T.ShapeUtils.triangulateShape(ring,[]))faces[solid?3:1].push(offset+f[2],offset+f[1],offset+f[0]);

    const random=hash(round(p[0]*41),round(p[1]*37));
    if(!solid)ink.setHex(wallColor??[0xf6ede0,0xb9ccdc,0xadbfc7,0xe5e4df,0xf1d1ad,0xdbc6b3,0xc5cdd8,0xfff7ed][floor(random*8)]);
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[j],b=ring[i],length=b.distanceTo(a);
      const n=solid?1:max(1,round(length/(wallColor?10.4:14)));
      if(sign!=null&&length>1.1){
        const k=pos.length/3,u=sign%2*.5+.004,step=256/materials[5].map.image.height;
        const v=1-(sign>>1)*step-.004,low=v-step+.008;
        point(a.x,base,a.y,u+.492,low);point(b.x,base,b.y,u,low);
        point(b.x,top,b.y,u,v);point(a.x,top,a.y,u+.492,v);
        faces[5].push(k,k+1,k+2,k,k+2,k+3);
        continue;
      }
      let board=false;
      const u=(style+.012)/8,v=(style+.988)/8;
      for(let s=0;s<n;s++){
        const x=a.x+(b.x-a.x)*s/n,z=a.y+(b.y-a.y)*s/n;
        const xx=x+(b.x-a.x)/n,zz=z+(b.y-a.y)/n;
        const height=top-base;
        const sidewalk=wallColor&&storefront&&height>7;
        const groundFloor=sidewalk?min(4.3*levelScale,height*.41):0;
        const id=pos.length/3;
        if(wallColor){
          const tint=1-.105*random;
          ink.multiplyScalar(tint);
          point(x,base+groundFloor,z,u,0);point(xx,base+groundFloor,zz,v,0);
          point(xx,top,zz,v,(height-groundFloor)/(102.4*levelScale));
          point(x,top,z,u,(height-groundFloor)/(102.4*levelScale));
          ink.multiplyScalar(1/tint);
        }else{
          ink.multiplyScalar(solid?1:.59);
          point(x,base,z,u,0);point(xx,base,zz,v,0);
          ink.multiplyScalar(solid?1:1/.59);
          point(xx,top,zz,v,height/108.8);point(x,top,z,u,height/108.8);
        }
        faces[solid?3:0].push(id,id+1,id+2,id,id+2,id+3);
        if(sidewalk){
          const k=pos.length/3;ink.setHex(0xeee9df);
          const left=flipShop?v:u,right=flipShop?u:v;
          point(x,base,z,left,.004);point(xx,base,zz,right,.004);
          point(xx,base+groundFloor,zz,right,.996);point(x,base+groundFloor,z,left,.996);
          faces[6].push(k,k+1,k+2,k,k+2,k+3);ink.setHex(wallColor);
        }
        if(!solid&&!wallColor&&!landmark&&!board&&i%2===1&&length>7&&top-base>13&&style!==2&&random>.27){
          const k=pos.length/3,ratio=min(.6,4.8*n/length);
          const dx=(xx-x)*ratio,dz=(zz-z)*ratio;
          point(x,base+4,z,u,.008);point(x+dx,base+4,z+dz,v,.008);point(x+dx,base+13,z+dz,v,.992);point(x,base+13,z,u,.992);
          faces[2].push(k,k+1,k+2,k,k+2,k+3);board=true;
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  let start=0;
  for(let i=0;i<faces.length;i++){g.addGroup(start,faces[i].length,i);start+=faces[i].length}
  g.setIndex(faces.flat());g.computeVertexNormals();
  const m=new T.Mesh(g,materials);m.receiveShadow=m.castShadow=true;
  const skins=lots.filter(q=>q.sphere);
  if(skins.length){
    const shape=new T.InstancedMesh(new T.SphereGeometry(1,18,14),materials[4],skins.length);
    const dummy=new T.Object3D();
    skins.forEach(({sphere:[x,y,z,w,h,d],color},i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
      shape.setMatrixAt(i,dummy.matrix);shape.setColorAt(i,new T.Color(color));
    });
    shape.castShadow=shape.receiveShadow=true;m.add(shape);
  }
  return m;
}

// Instanced street furniture and trees. Register the exact trunk and lamp
// positions once so changing the camera never changes what a shot can hit.
function avenues(stage,c,field,trees,kit,props,mobile){
  const broad=kit?.textures.broadleaf?treeCrown(kit.textures.broadleaf,false):null;
  const boulevard=c.id==='lasvegas'||c.id==='miami';
  const tropical=boulevard||c.id==='tainan'||c.id==='kaohsiung'||c.id==='macau';
  const fir=kit?.textures.fir?treeCrown(kit.textures.fir,true):null;
  const chunks=new Map(),nearby=[];
  // Keep the windows of the riverfront service houses visible from the tee.
  // Exclude a tree before adding either its model or its trunk collider.
  const views=[];
  if(c.id==='detroit')for(const index of [0,1,18]){
    const [x,z]=c.holes[index].tee;
    for(const lot of field.blocks.range(x-210,z-210,x+210,z+210)){
      if(lot.serviceHouse)views.push([x,z,(lot.x0+lot.x1)/2,(lot.z0+lot.z1)/2]);
    }
  }
  const inView=(x,z)=>views.some(line=>segmentDistance(x,z,...line)<6.3);
  const up=new T.Vector3(0,1,0),mat=new T.Matrix4(),q=new T.Quaternion();
  const add=(batch,x,y,z,w,h,d,color,angle=0)=>{
    q.setFromAxisAngle(up,angle);
    const item=[mat.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)).clone(),new T.Color(color)];
    batch.push(item);
    return item;
  };
  for(const [id,h] of c.holes.entries()){
    const leaves=[],posts=[],lanterns=[],bands=[],woods=[],palms=[];
    chunks.set(id,[leaves,posts,bands,lanterns,woods,palms]);
    // Sparse lava plains in Iceland. Street forest is confined to actual parks in Manhattan.
    if(c.id==='iceland'||c.desert)continue;
    const urbanPark=c.usCity&&id<=1||(c.heritageCity||c.voyage&&!boulevard)&&!h.roadPlay&&!h.bridge;
    const city=!urbanPark&&(h.roadPlay||c.urban||c.tokyo||c.id==='taipei'||c.id==='heping'&&id<=1||c.id==='hongkong'&&(id===4||id>=18));
    const palette=c.style==='rome'?[0x4c6334,0x6f813e,0x36513d]:
      c.style==='paris'?[0x647a36,0x9b903b,0x3f6239]:
      c.id==='forbidden'||c.rampart?[0xc7932e,0x932d1d,0x4b683a]:
      c.id==='detroit'?[0xb25121,0xc18931,0x698044]:
      c.id==='newyork'?[0x436634,0x6d8438,0x334a32]:
      c.id==='kyoto'?(id%3!==2?[0xe8a2a9,0xffcad3,0xb87d98]:[0xa94528,0xc8692c,0xdc9c35]):
      c.id==='nanjing'?(id<3?[0x64734a,0x8a8a47,0xa19347]:id%2===0?[0xac8530,0xc8a13d,0xd8ae46]:[0xdcafb1,0xe6c7c4,0xa97882]):
      c.id==='shanghai'?[0x4b6944,0x637548,0x7f8b51]:
      c.id==='taroko'?[0x254436,0x315743,0x527642]:
      c.tokyo&&id<4?[0xe7a6a5,0xf1c3bb,0xbe8689]:
      c.tokyo&&id<10?[0xc39932,0xe8b546,0xa96420]:[0x3d673b,0x4d8438,0x688936];
    // Cluster conifers on the valley slopes, leaving the exposed ridge bare.
    const ornamental=urbanPark||c.id==='kyoto'||c.id==='nanjing'&&id>=3;
    if(urbanPark&&c.usCity&&!h.bridge&&props){
      for(let d=16;d<h.length-14;d+=24)for(const sign of [-1,1]){
        const [x,z]=h.at(d,sign*(h.width+4.2));
        const [a,b]=h.at(d-1),[u,v]=h.at(d+1);
        const angle=Math.atan2(u-a,v-b),base=field.ground(x,z);
        if(!['rough','deepRough'].includes(field.lie(x,z))||field.roadDistance(x,z)<1.3)continue;
        if(field.laneAt(x,z)?.d<h.width+2.4)continue;
        if(sign>0&&d%48===16&&props.add('bench',x,base,z,angle+Math.PI/2,1.45,1.08,1.12)){
          field.addStreetSolid(x,base,z,.56,1.68,.95,angle);
        }else if(props.add('lantern',x,base,z,angle,1.05)){
          trees.add(x,base,z,4.06,.09,.31,.79);
        }
      }
    }
    if(ornamental&&!h.bridge){
      // Colourful copses behind the roadside trees. Keep their trunks out
      // of the playing corridor and use the same collision index as scenery.
      for(let t=19;t<h.length-25;t+=urbanPark?4:23)for(const sign of [-1,1]){
        const k=hash(round(t*23),id*113+sign*319);
        const [x,z]=h.at(t,sign*(23+k*(urbanPark?135:49)));
        if(urbanPark){
          const near=field.laneAt(x,z);
          if(near&&near.d<near.l.h.width+5)continue;
        }
        if(field.openPlaza(x,z)||segmentDistance(x,z,...h.tee,...h.at(208))<7||inView(x,z))continue;
        const base=field.ground(x,z),s=urbanPark?1.12+.98*hash(round(x),round(z)):.88+k*.73;
        if(!['rough','deepRough','jungle'].includes(field.lie(x,z)))continue;
        trees.add(x,base,z,8*s,.20*s,.18,1);
        if(!broad)add(posts,x,base+1.8*s,z,.36*s,3.6*s,.37*s,0x5d443a);
        const mat=add(leaves,x,base,z,s,s,s,palette[floor(k*3)],k*7);
        if(mat)nearby.push({x,z,item:mat});
      }
    }
    if(!ornamental&&!city&&!h.bridge&&c.id!=='penghu'){
      const pitch=c.rampart?(fir?13:30):c.id==='taroko'?23:17;
      for(let t=0;t<h.length;t+=pitch)for(let d=-380;d<380;d+=pitch){
        const seed=hash(round(t*463),round(d*725));
        const [u,v]=h.at(t,d),x=u+seed*pitch,z=v+pitch*hash(round(d*601),round(t*791));
        const y=field.ground(x,z);
        if(y<1||y>3150||seed<.1||Math.abs(y-field.ground(x+5,z))>5)continue;
        const near=field.laneAt(x,z);
        if(near&&near.d<near.l.h.width+(c.rampart?12:6))continue;
        const kind=field.lie(x,z);
        if(!['deepRough','rough','jungle'].includes(kind)||kind==='rough'&&seed<.68)continue;
        const size=(c.id==='taroko'?16:12)*(.58+.81*seed)*(y>2700?.51:1);
        trees.add(x,y,z,size,.012*size,.16*size,.12);
        add(woods,x,y-size*.05,z,size,size,size,[0x294f39,0x1d4538,0x346148,0x416733][floor(seed*4)],6*seed);
      }
    }
    if(c.rampart)continue;
    const interval=city?19:c.id==='penghu'?41:13;
    for(let j=0;j*interval<h.length-36;j++)for(const side of [-1,1]){
      const t=13+j*interval,seed=hash(id*190361+j*7777,78951+side*8657);
      const offset=side*(h.width+2+seed*(city?3:33));
      const [x,z]=h.at(t,offset),[ax,az]=h.at(t),[bx,bz]=h.at(t+1);
      const angle=Math.atan2(bx-ax,bz-az),ux=Math.sin(angle),uz=Math.cos(angle);
      const base=field.ground(x,z),kind=field.lie(x,z);
      const lane=field.laneAt(x,z);
      if(lane&&lane.d<lane.l.h.width+1.7)continue;
      if(t<240&&segmentDistance(x,z,...h.tee,...h.at(208))<6)continue;
      // Keep the ocean side of South Beach open. Inland palms border
      // the playable strip, including the dry dunes beside the first tees.
      const dune=c.id==='miami'&&kind==='sand'&&x>2720;
      if(dune&&x>ax)continue;
      if(tropical&&!h.bridge&&(boulevard||seed<.33)&&(dune||kind==='rough'||kind==='deepRough')&&
         !field.openPlaza(x,z)&&!inView(x,z)&&field.roadDistance(x,z)>1.1&&
         (!lane||lane.d>=lane.l.h.width+2.6)){
        const scale=.79+hash(j+side*525,id*313)*.52;
        trees.add(x,base,z,10.5*scale,.26*scale,2.37*scale,.68);
        add(palms,x,base,z,scale,scale,scale,0xffffff,seed*6);
        continue;
      }
      if(h.bridge||field.openPlaza(x,z)||['roof','water','street','green','tee','sand','fairway'].includes(kind)||base>3100)continue;
      if(c.id==='taroko'&&kind==='rock')continue;
      if(city&&j%3===0){
        if(props?.add('lantern',x,base,z,angle,1.16)){
          trees.add(x,base,z,4.48,.098,.31,.83);continue;
        }
        trees.add(x,base,z,8,.105,.12,1);
        add(posts,x,base+4,z,.18,8,.18,0x39434b);
        add(posts,x-uz*side*.88,base+7.95,z+ux*side*.88,2,.13,.16,0x384554,angle);
        add(lanterns,x-uz*side*1.57,base+7.84,z+ux*side*1.57,.8,.13,.36,0xffe2aa,angle);
        add(bands,x+ux*.55,base+5,z+uz*.55,.09,2.4,1,side<0?0xe45b40:0x249287,angle);
        continue;
      }
      if(inView(x,z))continue;
      const scale=(.67+seed*.67)*(c.id==='penghu'?.65:1);
      trees.add(x,base,z,7.8*scale,.21*scale,2.52*scale,.38);
      if(!broad)add(posts,x,base+2*scale,z,.43,4*scale,.43,0x624437);
      const tone=palette[(j+(side<0?1:2))%3];
      add(leaves,x,base,z,scale,scale,scale,tone,seed*6);
      nearby.push({x,z,item:leaves.at(-1)});
      if(broad)continue;
      for(let k=0;k<3;k++){
        const turn=seed*6+k*2.09;
        const direction=new T.Vector3(.75*Math.sin(turn),1.56,.75*Math.cos(turn));
        q.setFromUnitVectors(up,direction.clone().normalize());
        const root=new T.Vector3(x,base+2.55*scale,z).addScaledVector(direction,scale/2);
        posts.push([mat.compose(root,q,new T.Vector3(.155*scale,1.85*scale,.155*scale)).clone(),new T.Color(0x654b36)]);
      }
    }
  }
  const dark=new T.MeshStandardMaterial({roughness:.8,flatShading:true});
  const bright=new T.MeshBasicMaterial();
  const pine=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
  const shapes=[canopyGeometry(false),new T.CylinderGeometry(.32,.56,1,8),new T.BoxGeometry(),new T.BoxGeometry(),firGeometry(false)];
  if(tropical)shapes.push(datePalm(mobile,true));
  const groups=[];
  for(const chunk of chunks.values())chunk.forEach((items,k)=>{
    if(!items.length)return;
    const crown=k===4?fir:k===0?broad:null;
    const batch=new T.InstancedMesh(crown?.geometry||shapes[k],crown?.material||(k===5||k===4||k===0?pine:k===3?bright:dark),items.length);
    items.forEach(([m,t],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,crown?new T.Color(.60+t.r*1.12,.60+t.g*.93,.48+t.b):t)});
    batch.castShadow=k!==3&&k!==4;batch.receiveShadow=k!==3;batch.computeBoundingSphere();
    stage.add(batch);groups.push(batch);
  });
  // Additional twig/leaf silhouettes are drawn only within 145 m. Their
  // placement cannot change the collisions established above.
  const detail=new T.InstancedMesh(canopyGeometry(true),pine,100);
  detail.castShadow=true;detail.receiveShadow=true;detail.count=0;stage.add(detail);
  let oldX=Infinity,oldZ=Infinity;
  groups.focus=(u,v)=>{
    if(broad||hypot(u-oldX,v-oldZ)<81)return;
    oldX=u;oldZ=v;
    let count=0;
    for(const {x,z,item} of nearby){
      if(hypot(x-u,z-v)>145||count>=100)continue;
      const [m,t]=item;
      detail.setMatrixAt(count,m);detail.setColorAt(count,t);count++;
    }
    detail.count=count;detail.instanceMatrix.needsUpdate=true;
    if(count)detail.instanceColor.needsUpdate=true;
    detail.computeBoundingSphere();
  };
  if(broad)kit.shade=districtShadows(field,kit,nearby,mobile);
  groups.detail=detail;
  return groups;
}
export function createTokyo(stage,c,field,terrain,mobile,trees){
  const detailed=hasCityDetail(c);
  if(detailed)field.cityCrossings=cityCrossings(field);
  const kit=terrain.userData.fieldKit;
  const props=fieldProps(stage,c,field,kit,mobile,trees);
  const streetFurniture=detailed?addCityFurniture(stage,c,field,trees,props):null;
  const furniture=avenues(stage,c,field,trees,kit,props,mobile);
  const updateLights=c.id==='lasvegas'?vegasLights(stage,field,kit?.time??{value:0},mobile):null;
  if(c.desert){
    const palms=dateGroves(stage,c,field,trees,mobile,furniture);
    if(kit)kit.shade=districtShadows(field,kit,palms,mobile,pyramidShadows);
  }
  const regalia=c.desert?courtMaterial(kit):null;
  if(regalia)courtLamps(stage,field.structures);
  const lamps={value:.24};
  const landmarkMaterial=c.voyage?structureFinish('',kit,c,lamps):null;
  for(const {mesh,x,y,z} of field.structures){
    if(mesh.batched)continue;
    const g=new T.BufferGeometry();
    g.setIndex(new T.BufferAttribute(mesh.index,1));
    for(const key of ['position','color'])g.setAttribute(key,new T.BufferAttribute(mesh[key],3));
    g.computeVertexNormals();
    if(mesh.ornament)g.setAttribute('ornament',new T.BufferAttribute(mesh.ornament,3));
    if(mesh.finishIndex)g.setAttribute('finishIndex',new T.BufferAttribute(mesh.finishIndex,1));
    const statue=new T.Mesh(g,mesh.finishIndex?landmarkMaterial:mesh.ornament?regalia:structureFinish(mesh.name,kit,c));
    statue.name=mesh.name||'昂坪 · 天壇大佛';statue.position.set(x,y,z);
    statue.castShadow=statue.receiveShadow=true;stage.add(statue);
  }
  if(kit?.models.cliff)addCoast(stage,field,kit);
  const ground=[terrain,...terrain.userData.detailMeshes];
  for(const mesh of ground)mesh.geometry.computeBoundingSphere();
  const {tex,sign,plaque,roof,emission,shops,depth,shopDepth}=facadeAtlas(c),side=T.DoubleSide;
  const materials=[
    new T.MeshStandardMaterial({side,map:tex,vertexColors:true,roughness:detailed?.63:.46,metalness:detailed?.07:.18,emissiveMap:emission??tex,emissive:0xffffff,emissiveIntensity:detailed?0:.12}),
    new T.MeshStandardMaterial({side,vertexColors:true,map:roof,roughness:.94}),
    new T.MeshBasicMaterial({side,map:sign,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    new T.MeshStandardMaterial({side,vertexColors:true,roughness:.74}),
    new T.MeshStandardMaterial({side,roughness:.54,metalness:.32}),
    new T.MeshBasicMaterial({side,map:plaque,toneMapped:false})
  ];
  insetGlazing(materials[0],depth);
  if(shops)materials.push(insetGlazing(new T.MeshStandardMaterial({side,map:shops,vertexColors:true,roughness:.73}),shopDepth,8,.37));
  if(kit){
    architectureFinish(materials[3],kit,'landmark',c);
    architectureFinish(materials[0],kit,'facade',c);
    if(shops)architectureFinish(materials[6],kit,'shops',c);
  }
  const pavement=bakeRoadAtlas(c,field,mobile,(ctx,bounds)=>drawTokyo(ctx,c,field,...bounds));
  // A separate high-resolution patch resolves 15 cm road paint around the
  // player. Its origin moves in whole cells to avoid texture shimmer.
  const wideRoads=!!kit&&c.heritageCity;
  const extent=wideRoads?320:192,half=extent/2;
  const closeSize=wideRoads?(mobile?1536:2048):(mobile?1024:1536);
  const closeCtx=canvas(closeSize,closeSize);
  const detail=new T.CanvasTexture(closeCtx.canvas),near=new T.Vector4(1e6,1e6,extent,extent);
  detail.colorSpace=T.SRGBColorSpace;detail.anisotropy=8;
  terrain.userData.street={...pavement,near,detail};

  const adCanvas=canvas(1176,894),adTex=new T.CanvasTexture(adCanvas.canvas);
  adTex.colorSpace=T.SRGBColorSpace;adTex.generateMipmaps=true;adTex.minFilter=T.LinearMipmapLinearFilter;adTex.anisotropy=4;adTex.magFilter=T.LinearFilter;
  const adMat=new T.MeshBasicMaterial({map:adTex,side:T.FrontSide,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  const adGroup=new T.Group();stage.add(adGroup);
  const adHole=c.tokyo?c.holes.at(-1):null;
  const imgs=(adHole?['bowling-ad-patrick.png','bowling-ad-contact.png']:[]).map(name=>{const im=new Image();im.src=new URL('../assets/'+name,import.meta.url).href;return im});
  let adStart=null,adFrame=-1,adBuilt=false;
  function buildCornerAd(lots){
    if(!adHole||adBuilt)return;
    const h=adHole,dx=h.cup[0]-h.tee[0],dz=h.cup[1]-h.tee[1],len=hypot(dx,dz),fx=dx/len,fz=dz/len;
    let best=null;
    for(const lot of lots){if(lot.landmark||lot.top-lot.base<22)continue;const p=lot.p;for(let i=0;i<p.length;i+=2){const x=p[i],z=p[i+1],rx=x-h.tee[0],rz=z-h.tee[1],ahead=rx*fx+rz*fz,left=rx*fz-rz*fx;if(ahead<0||ahead>240||left<5||left>100)continue;const score=Math.abs(ahead-38)+Math.abs(left-24)*2;if(!best||score<best.score)best={lot,i,score}}}
    if(!best)return;
    const {lot,i}=best,p=lot.p,n=p.length,x=p[i],z=p[i+1],cx=p.filter((_,j)=>j%2===0).reduce((a,b)=>a+b,0)/(n/2),cz=p.filter((_,j)=>j%2===1).reduce((a,b)=>a+b,0)/(n/2);
    const height=lot.top-lot.base,ht=Math.min(19,height*.44),y=lot.base+height*.48,clearance=.025;
    // Extend across collinear facade segments, but never around a second corner.
    const edges=[-2,2].map(step=>{
      let j=(i+step+n)%n,vx=p[j]-x,vz=p[j+1]-z,L=hypot(vx,vz);
      if(L<.1)return null;
      const ux=vx/L,uz=vz/L;
      for(let count=0;count<n/2-2;count++){
        const k=(j+step+n)%n,tx=p[k]-x,tz=p[k+1]-z,along=tx*ux+tz*uz;
        if(along<=L||Math.abs(tx*uz-tz*ux)>.15)break;
        j=k;L=along;
      }
      vx=ux*L;vz=uz*L;let nx=-uz,nz=ux;
      if(nx*(x+vx/2-cx)+nz*(z+vz/2-cz)<0){nx=-nx;nz=-nz}
      return {vx,vz,L,nx,nz};
    }).filter(Boolean);
    if(edges.length!==2)return;
    const [a,b]=edges,dot=a.nx*b.nx+a.nz*b.nz,den=1+dot;if(den<.1)return;
    const sx=x+clearance*(a.nx+b.nx)/den,sz=z+clearance*(a.nz+b.nz)/den;
    const faces=edges.map(({vx,vz,L,nx,nz})=>{
      const ex=x+vx/L*(L-.15)+nx*clearance,ez=z+vz/L*(L-.15)+nz*clearance;
      const w=hypot(ex-sx,ez-sz),positive=(ex-sx)*nz-(ez-sz)*nx>0;
      return {ex,ez,w,nx,nz,positive};
    }).filter(f=>f.w>.2).sort((a,b)=>Number(a.positive)-Number(b.positive));
    if(faces.length!==2)return;
    const total=faces.reduce((s,f)=>s+f.w,0);let offset=0;
    for(const f of faces){
      const geo=new T.PlaneGeometry(f.w,ht),uv=geo.attributes.uv;
      for(let k=0;k<uv.count;k++)uv.setX(k,(offset+uv.getX(k)*f.w)/total);
      const panel=new T.Mesh(geo,adMat);panel.position.set((sx+f.ex)/2,y,(sz+f.ez)/2);panel.rotation.y=Math.atan2(f.nx,f.nz);adGroup.add(panel);offset+=f.w;
    }
    adCanvas.canvas.width=4096;adCanvas.canvas.height=Math.min(4096,Math.max(512,Math.round(4096*ht/total)));
    adCanvas.imageSmoothingEnabled=true;adCanvas.imageSmoothingQuality='high';adFrame=-1;
    adBuilt=true;
  }
  function updateCornerAd(h){
    adGroup.visible=h===adHole;if(!adBuilt||!adGroup.visible||!imgs.every(im=>im.complete&&im.naturalWidth))return;
    const now=performance.now();if(adStart===null)adStart=now;
    const t=now-adStart,k=Math.floor(t/3000),wipe=k===0?1:Math.min(1,t%3000/450);
    if(!adMat.userData.wipe){
      const maps=imgs.map(im=>{const cv=document.createElement('canvas');cv.width=adCanvas.canvas.width;cv.height=adCanvas.canvas.height;const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,s=Math.min(W/im.naturalWidth,H/im.naturalHeight);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(im,(W-im.naturalWidth*s)/2,(H-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;return tex});
      const u={oldAd:{value:maps[0]},newAd:{value:maps[0]},adWipe:{value:1}};adMat.map=maps[0];adMat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform sampler2D oldAd,newAd; uniform float adWipe;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor *= mix(texture2D(oldAd,vMapUv),texture2D(newAd,vMapUv),step(1.0-vMapUv.y,adWipe));');};adMat.userData.wipe={maps,u};adMat.needsUpdate=true;
    }
    const {maps,u}=adMat.userData.wipe;u.oldAd.value=maps[k===0?0:1-k%2];u.newAd.value=maps[k%2];u.adWipe.value=wipe;
  }

  const distanceView=skyline(stage,c,field);
  const batches=new Map();
  let key='',lastU=Infinity,lastV=Infinity,spanCurrent=0;
  function remove(id){
    const b=batches.get(id);
    b.removeFromParent();b.traverse(o=>{o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});batches.delete(id);
  }
  function focus(h,x,z,survey,weather){
    lamps.value=weather==='night'?(c.id==='chongqing'?1.23:1.78):weather==='sunset'?.84:.18;
    updateLights?.(x,z,weather);
    updateCornerAd(h);
    kit?.shade?.focus(x,z,weather);
    props?.focus(x,z);
    furniture.focus(x,z);
    if(!survey&&(Math.abs(x-near.x-half)>48||Math.abs(z-near.y-half)>48)){
      const a=round(x/64)*64-half,b=round(z/64)*64-half,k=closeSize/extent;
      near.set(a,b,extent,extent);closeCtx.setTransform(k,0,0,k,-a*k,-b*k);
      drawTokyo(closeCtx,c,field,a,b,a+extent,b+extent,false,true);detail.needsUpdate=true;
    }
    materials[0].emissiveIntensity=weather==='night'?.85:weather==='sunset'?.20:detailed?0:.1;
    // Keep scenery batches stable as a ball rolls across a cell boundary.
    if(!survey&&spanCurrent===(c.desert?1800:640)&&Math.abs(x-lastU)<200&&Math.abs(z-lastV)<200)return;
    const u=survey?(h.tee[0]+h.cup[0])/2:round(x/320)*320;
    const v=survey?(h.tee[1]+h.cup[1])/2:round(z/320)*320;
    const span=c.desert?1800:survey?1200:640,id=[u,v,span].join(':');
    if(key===id)return;
    key=id;lastU=u;lastV=v;spanCurrent=span;
    const reach=c.id==='capetown'?11700:c.voyage?5500:c.rampart?4900:c.id==='iceland'?7150:c.id==='taroko'?6800:c.id==='hongkong'?4600:3000;
    for(const mesh of ground){
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible=hypot(center.x-u,center.z-v)<reach+radius;
    }
    for(const mesh of furniture){
      const {center,radius}=mesh.boundingSphere;
      mesh.visible=hypot(center.x-u,center.z-v)<span+radius;
    }

    const groups=new Map();
    // A facade uses the same geometry as it moves between the skyline and
    // the near view. Retain the outer cells for one more step at the boundary.
    const radius=c.heritageCity||c.voyage?920:c.rampart?2050:c.id==='iceland'?1600:c.id==='newyork'?870:c.id==='detroit'?1380:c.id==='shanghai'?1800:c.id==='hongkong'?2180:c.id==='taipei'?2010:c.tokyo?1260:c.id==='heping'?1380:span;
    const geoSpan=max(radius,span);
    const nearX=floor((u-geoSpan)/320),nearZ=floor((v-geoSpan)/320),farX=Math.ceil((u+geoSpan)/320),farZ=Math.ceil((v+geoSpan)/320);
    for(const lot of field.blocks.range(nearX*320,nearZ*320,farX*320,farZ*320)){
      const i=floor(lot.x0/320),j=floor(lot.z0/320);
      if(i<nearX||i>=farX||j<nearZ||j>=farZ)continue;
      const id=i+':'+j;
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(lot);
    }
    if(h===adHole&&!adBuilt)buildCornerAd([...groups.values()].flat());
    for(const id of batches.keys())if(!groups.has(id)){
      const [i,j]=id.split(':').map(Number);
      if(i<nearX-1||i>farX||j<nearZ-1||j>farZ)remove(id);
    }

    for(const [id,lots] of groups){
      if(batches.has(id))continue;
      const b=buildings(lots,materials,c.id==='detroit');stage.add(b);batches.set(id,b);
    }
    distanceView?.focus(u,v,batches);
  }
  return {focus,facade:tex,dispose(){
    distanceView?.dispose();
    props?.dispose();kit?.shade?.dispose();kit?.dispose();
    streetFurniture?.dispose();
    for(const mesh of furniture)mesh.dispose();
    furniture.detail.dispose();
    for(const id of batches.keys())remove(id);
    for(const m of materials)m.dispose();
    adGroup.removeFromParent();adGroup.children.forEach(m=>m.geometry.dispose());adMat.userData.wipe?.maps.forEach(t=>t.dispose());adMat.dispose();adTex.dispose();
    pavement.road.dispose();pavement.cells.dispose();detail.dispose();tex.dispose();depth.dispose();shopDepth?.dispose();sign.dispose();plaque.dispose();roof.dispose();emission?.dispose();shops?.dispose();
  }};
}
