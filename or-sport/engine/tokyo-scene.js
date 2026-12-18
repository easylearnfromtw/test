import * as T from 'three';
import {hash} from './tokyo-field.js?v=140';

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
export function drawTokyo(ctx,c,field,x0,z0,x1,z1,map=false){
  const roads=field.roads.range(x0,z0,x1,z1);
  ctx.save();
  ctx.fillStyle=map?'#606b70':'#aaa69c';ctx.fillRect(x0,z0,x1-x0,z1-z0);
  ctx.fillStyle=map?'#3f899e':'#247d96';
  for(const q of field.water.range(x0,z0,x1,z1)){path(ctx,q.p);ctx.fill()}
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const margin of [3,0]){
    ctx.strokeStyle=margin?(map?'#79858c':'#d2c9b8'):(map?'#424d58':'#50545b');
    for(const {p} of roads){path(ctx,p,1);ctx.lineWidth=p[0]+margin;ctx.stroke()}
  }
  if(!map){
    ctx.lineWidth=.27;ctx.strokeStyle='#e9c781';ctx.setLineDash([5,4]);
    for(const {p} of roads)if(p[0]>=13){path(ctx,p,1);ctx.stroke()}
    ctx.setLineDash([]);
  }
  for(const {tee:[a,b],cup:[x,z]} of c.holes){
    if(min(a,x)>x1+24||max(a,x)<x0-24||min(b,z)>z1+24||max(b,z)<z0-24)continue;
    const length=hypot(x-a,z-b);
    ctx.save();ctx.translate(a,b);ctx.rotate(Math.atan2(z-b,x-a));
    for(const [width,color] of [[33,'#b5b2ab'],[30,'#434b55'],[25,'#adb4a1'],[24,map?'#72975b':'#698153']]){
      ctx.strokeStyle=color;ctx.lineWidth=width;path(ctx,[0,0,length,0]);ctx.stroke();
    }
    if(!map){
      ctx.fillStyle='#e9e6cb';
      for(let j=24;j<length-15;j+=12)for(const k of [-14,13.6])ctx.fillRect(j,k,6,.4);
      for(let j=54;j<length-38;j+=113){
        ctx.fillStyle='#4f5559';ctx.fillRect(j,-12,5,24);
        ctx.fillStyle='#dddeda';for(let k=-11;k<12;k+=2)ctx.fillRect(j,k,5,1);
      }
    }
    ctx.restore();
    ctx.fillStyle='#a7ca77';ctx.beginPath();ctx.ellipse(x,z,12,10,0,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#e0ba81';
  for(const s of field.sand.range(x0,z0,x1,z1)){
    ctx.beginPath();ctx.ellipse(s.x,s.z,s.w,s.d,0,0,2*Math.PI);ctx.fill();
  }
  ctx.fillStyle=map?'#263443':'#797b78';
  for(const q of field.blocks.range(x0,z0,x1,z1)){path(ctx,q.p);ctx.fill()}
  ctx.restore();
}

function facadeAtlas(){
  const g=canvas(2048,1024);
  const trims=['#c4c3bf','#343f52','#7992a3','#705958','#91afb2','#ddd2bd','#37485a','#cbcaca'];
  const brands=['珈琲','東京堂','青空','銀河','光文館','花月','山海','未来'];
  for(let k=0;k<8;k++){
    g.save();g.translate(256*k,0);
    g.fillStyle=trims[k];g.fillRect(0,0,256,1024);
    const cols=[5,4,3,6,4,5,4,3][k];
    const gap=k%3===1?2:5;
    for(let i=0;i<32;i++){
      for(let j=0;j<cols;j++){
        const seed=hash(i*281+31*k,j*759+89*k);
        const x=256*j/cols+gap,w=256/cols-2*gap;
        const y=32*i+gap,h=32-2*gap;
        const c=g.createLinearGradient(x,y,x+w*.6,y+h);
        c.addColorStop(0,seed>.73?'#ffdf9f':'#8ca2b7');
        c.addColorStop(1,seed>.73?'#e39657':'#273c53');
        g.fillStyle=c;g.fillRect(x,y,w,h);
        g.fillStyle='#202f423d';g.fillRect(x,y,w,4);
        g.fillStyle='#ffffff50';g.fillRect(x+w*.46,y,1.5,h);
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
    signs.font='bold 25px sans-serif';signs.fillText(['CAFE','TOKYO','BLUE SKY','GIN GA','BOOKS','KAGETSU','DINING','MIRAI'][k],x+128,477);
  }
  const sign=new T.CanvasTexture(signs.canvas);sign.colorSpace=T.SRGBColorSpace;
  return {tex,sign};
}

// Group the lots into spatial batches. Roof and wall triangles use exactly
// the same vertex pairs and top elevation as the swept sphere collision test.
function buildings(lots,materials){
  const pos=[],uv=[],faces=[[],[],[]];
  function point(x,y,z,u,v){pos.push(x,y,z);uv.push(u,v)}
  for(const {p,top,style} of lots){
    const ring=[];
    for(let i=0;i<p.length;i+=2)ring.push(new T.Vector2(p[i],p[i+1]));
    const offset=pos.length/3;
    for(const a of ring)point(a.x,top,a.y,0,0);
    for(const f of T.ShapeUtils.triangulateShape(ring,[]))faces[1].push(offset+f[2],offset+f[1],offset+f[0]);

    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[j],b=ring[i],length=b.distanceTo(a),n=max(1,round(length/14));
      let board=false;
      const u=(style+.012)/8,v=(style+.988)/8;
      for(let s=0;s<n;s++){
        const x=a.x+(b.x-a.x)*s/n,z=a.y+(b.y-a.y)*s/n;
        const xx=x+(b.x-a.x)/n,zz=z+(b.y-a.y)/n;
        const id=pos.length/3;
        point(x,0,z,u,0);point(xx,0,zz,v,0);point(xx,top,zz,v,top/108.8);point(x,top,z,u,top/108.8);
        faces[0].push(id,id+1,id+2,id,id+2,id+3);
        if(!board&&length>6&&top>13&&style!==2){
          const k=pos.length/3,ratio=min(.6,4.8*n/length);
          const dx=(xx-x)*ratio,dz=(zz-z)*ratio;
          point(x,4,z,u,.008);point(x+dx,4,z+dz,v,.008);point(x+dx,13,z+dz,v,.992);point(x,13,z,u,.992);
          faces[2].push(k,k+1,k+2,k,k+2,k+3);board=true;
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  let start=0;
  for(let i=0;i<3;i++){g.addGroup(start,faces[i].length,i);start+=faces[i].length}
  g.setIndex(faces.flat());g.computeVertexNormals();
  const m=new T.Mesh(g,materials);m.receiveShadow=true;m.castShadow=true;
  return m;
}

// Instanced street furniture and trees. Register the exact trunk and lamp
// positions once so changing the camera never changes what a shot can hit.
function avenues(stage,c,field,trees){
  const leaves=[],posts=[],lanterns=[],bands=[];
  const up=new T.Vector3(0,1,0),mat=new T.Matrix4(),q=new T.Quaternion();
  const add=(batch,x,y,z,w,h,d,color,angle=0)=>{
    q.setFromAxisAngle(up,angle);
    batch.push([mat.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)).clone(),new T.Color(color)]);
  };
  for(const [id,h] of c.holes.entries()){
    const [a,b]=h.tee,dx=h.cup[0]-a,dz=h.cup[1]-b,length=hypot(dx,dz),ux=dx/length,uz=dz/length;
    const angle=Math.atan2(ux,uz);
    const palette=id===11||id===4?[0xe7a6a5,0xf1c3bb,0xbe8689]:id===13||id===8?[0xc39932,0xe8b546,0xa96420]:[0x3d673b,0x4d8438,0x688936];
    for(let j=0;j*16<length-36;j++)for(const side of [-1,1]){
      const t=13+j*16,seed=hash(id*201+j,79+side);
      const offset=side*(j%9===6&&side===(id%2?-1:1)?9:15.55);
      const x=a+ux*t+uz*offset,z=b+uz*t-ux*offset;
      if(field.ground(x,z)>0||field.surface(x,z)==='water'||(t-54)%113<7&&t>54)continue;
      if(j%3===0){
        trees.add(x,0,z,8,.105,.12,1);
        add(posts,x,4,z,.18,8,.18,0x39434b);
        add(posts,x-uz*side*.88,7.95,z+ux*side*.88,2,.13,.16,0x384554,angle);
        add(lanterns,x-uz*side*1.57,7.84,z+ux*side*1.57,.8,.13,.36,0xffe2aa,angle);
        add(bands,x+ux*.55,5,z+uz*.55,.09,2.4,1,side<0?0xe45b40:0x249287,angle);
        continue;
      }
      const scale=.8+seed*.43;
      trees.add(x,0,z,7.8*scale,.21,2.52*scale,.38);
      add(posts,x,2*scale,z,.43,4*scale,.43,0x624437);
      for(let k=0;k<5;k++){
        const turn=k*1.57+seed*5,spread=k===4?0:scale*1.16;
        const y=k===4?6.1:4.68+.45*Math.sin(k*7+j);
        add(leaves,x+Math.cos(turn)*spread,y*scale,z+Math.sin(turn)*spread,
          1.62*scale,1.85*scale,1.58*scale,palette[(j+k)%3],turn);
      }
    }
  }
  for(const [items,geometry,bright] of [[leaves,new T.IcosahedronGeometry(1,0)],[posts,new T.CylinderGeometry(.47,.5,1,8)],[bands,new T.BoxGeometry()],[lanterns,new T.BoxGeometry(),true]]){
    const shader=bright?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.8,flatShading:true});
    const batch=new T.InstancedMesh(geometry,shader,items.length);
    items.forEach(([m,t],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,t)});
    batch.castShadow=!bright;batch.receiveShadow=!bright;stage.add(batch);
  }
}
export function createTokyo(stage,c,field,terrain,mobile,trees){
  avenues(stage,c,field,trees);
  const {tex,sign}=facadeAtlas(),side=T.DoubleSide;
  const materials=[
    new T.MeshStandardMaterial({side,map:tex,roughness:.46,metalness:.18,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.12}),
    new T.MeshStandardMaterial({side,color:0x888e94,roughness:.94}),
    new T.MeshBasicMaterial({side,map:sign,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  ];
  const size=mobile?1536:2048,ctx=canvas(size,size),road=new T.CanvasTexture(ctx.canvas);
  road.colorSpace=T.SRGBColorSpace;road.anisotropy=4;
  const window=new T.Vector4();
  terrain.userData.street={road,window};

  const adCanvas=canvas(1176,894),adTex=new T.CanvasTexture(adCanvas.canvas);
  adTex.colorSpace=T.SRGBColorSpace;adTex.generateMipmaps=false;adTex.minFilter=T.LinearFilter;adTex.magFilter=T.LinearFilter;adTex.anisotropy=4;
  const adMat=new T.MeshBasicMaterial({map:adTex,side:T.FrontSide,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  const adGroup=new T.Group();stage.add(adGroup);
  const imgs=['bowling-ad-patrick.png','bowling-ad-contact.png'].map(name=>{const im=new Image();im.src=new URL('../assets/'+name,import.meta.url).href;return im});
  let adStart=null,adFrame=-1,adBuilt=false;
  function buildCornerAd(lots){
    if(adBuilt)return;
    const h=c.holes[0],dx=h.cup[0]-h.tee[0],dz=h.cup[1]-h.tee[1],len=hypot(dx,dz),fx=dx/len,fz=dz/len;
    let best=null;
    for(const lot of lots){if(lot.top<22)continue;const p=lot.p;for(let i=0;i<p.length;i+=2){const x=p[i],z=p[i+1],rx=x-h.tee[0],rz=z-h.tee[1],ahead=rx*fx+rz*fz,left=rx*fz-rz*fx;if(ahead<0||ahead>240||left<5||left>100)continue;const score=Math.abs(ahead-38)+Math.abs(left-24)*2;if(!best||score<best.score)best={lot,i,score}}}
    if(!best)return;
    const {lot,i}=best,p=lot.p,n=p.length,x=p[i],z=p[i+1],cx=p.filter((_,j)=>j%2===0).reduce((a,b)=>a+b,0)/(n/2),cz=p.filter((_,j)=>j%2===1).reduce((a,b)=>a+b,0)/(n/2);
    const ht=Math.min(19,lot.top*.44),y=lot.top*.48,clearance=1.35;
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
    adGroup.visible=h?.tee?.[0]===c.holes[0].tee[0]&&h?.tee?.[1]===c.holes[0].tee[1];if(!adGroup.visible||!imgs.every(im=>im.complete&&im.naturalWidth))return;
    const now=performance.now();if(adStart===null)adStart=now;
    const t=now-adStart,k=Math.floor(t/3000),wipe=k===0?1:Math.min(1,t%3000/450);
    if(!adMat.userData.wipe){
      const maps=imgs.map(im=>{const cv=document.createElement('canvas');cv.width=adCanvas.canvas.width;cv.height=adCanvas.canvas.height;const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,s=Math.min(W/im.naturalWidth,H/im.naturalHeight);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(im,(W-im.naturalWidth*s)/2,(H-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;return tex});
      const u={oldAd:{value:maps[0]},newAd:{value:maps[0]},adWipe:{value:1}};adMat.map=maps[0];adMat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform sampler2D oldAd,newAd; uniform float adWipe;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor *= mix(texture2D(oldAd,vMapUv),texture2D(newAd,vMapUv),step(1.0-vMapUv.y,adWipe));');};adMat.userData.wipe={maps,u};adMat.needsUpdate=true;
    }
    const {maps,u}=adMat.userData.wipe;u.oldAd.value=maps[k===0?0:1-k%2];u.newAd.value=maps[k%2];u.adWipe.value=wipe;
  }

  const batches=new Map();
  let key='',lastU=Infinity,lastV=Infinity;
  function remove(id){
    const b=batches.get(id);
    b.removeFromParent();b.geometry.dispose();batches.delete(id);
  }
  function focus(h,x,z,survey,weather){
    updateCornerAd(h);
    materials[0].emissiveIntensity=weather==='night'?.85:weather==='sunset'?.35:.1;
    // A small dead band prevents rebuilding the same two street tiles
    // repeatedly if a ball rolls back and forth across a tile boundary.
    if(!survey&&window.z===1280&&Math.abs(x-lastU)<200&&Math.abs(z-lastV)<200)return;
    const u=survey?(h.tee[0]+h.cup[0])/2:round(x/320)*320;
    const v=survey?(h.tee[1]+h.cup[1])/2:round(z/320)*320;
    const span=survey?1200:640,id=[u,v,span].join(':');
    if(key===id)return;
    key=id;lastU=u;lastV=v;
    field.populate(u,v,span+394);
    const left=u-span,top=v-span;
    window.set(left,top,span*2,span*2);
    ctx.setTransform(size/(2*span),0,0,size/(2*span),-left*size/(2*span),-top*size/(2*span));
    drawTokyo(ctx,c,field,left,top,u+span,v+span);
    road.needsUpdate=true;
    const groups=new Map();
    for(const lot of field.blocks.range(left-320,top-320,u+span+320,v+span+320)){
      if(lot.x0<floor(left/320)*320||lot.z0<floor(top/320)*320||lot.x0>=Math.ceil((u+span)/320)*320||lot.z0>=Math.ceil((v+span)/320)*320)continue;
      const id=floor(lot.x0/320)*65536+floor(lot.z0/320);
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(lot);
    }
    buildCornerAd([...groups.values()].flat());
    for(const id of batches.keys())if(!groups.has(id))remove(id);

    for(const [id,lots] of groups){
      if(batches.has(id))continue;
      const b=buildings(lots,materials);stage.add(b);batches.set(id,b);
    }
  }
  return {focus,dispose(){
    for(const id of batches.keys())remove(id);
    for(const m of materials)m.dispose();
    adGroup.removeFromParent();adGroup.children.forEach(m=>m.geometry.dispose());adMat.userData.wipe?.maps.forEach(t=>t.dispose());adMat.dispose();adTex.dispose();
    road.dispose();tex.dispose();sign.dispose();
  }};
}
