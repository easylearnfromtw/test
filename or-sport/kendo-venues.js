import * as T from 'three';
import {addGranitePeaks} from './engine/scenic-landforms-v4.js?v=4';
import {scatterEnvironment,forestBelt} from './engine/environment-pcg-v1.js?v=3';
import {firGeometry} from './engine/mountain-scene.js?v=20261219-shared-fir';
import {mountainCourse,sampleMountainHeight,noise,smooth} from './engine/mountain-terrain.js?v=20261218-kendo';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
export const venues=[['huashan','華山論劍','花崗岩群峰・雲海・V4'],['dojo','修道場','日式木造道場'],['park','中央公園','都市綠地'],['lukang','鹿港老街','紅磚騎樓'],['kabuki','歌舞伎廳','朱紅劇場']];
// Shared Central Range terrain from OR SPORT Golf. Sample only the scenic crop,
// not its full 2401-tile playable world. Keep the kendo arena collision volume empty.
function addCentralRange(root){
 const c=mountainCourse({id:'central'}),n=112,m=92,w=192,d=168;
 const g=new T.PlaneGeometry(w,d,n,m);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,src=new Float32Array(p.count*3),colors=[];
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)-33,gx=x*32,gz=480+z*32;
   const h=sampleMountainHeight(c,gx,gz);
   const clearance=smooth(10,24,Math.max(Math.abs(x),Math.abs(z)));
   const height=-4.2+(h-58)*.073;
   p.setXYZ(i,x,-4.2+(height+4.2)*clearance,z);
   src.set([gx,h,gz],i*3);
 }
 g.computeVertexNormals();
 const a=g.attributes.normal,forest=new T.Color(0x214637),grass=new T.Color(0x597438),moss=new T.Color(0x99ad49),rock=new T.Color(0x605d61),shale=new T.Color(0x444a57),col=new T.Color();
 for(let i=0;i<p.count;i++){
   const [x,y,z]=src.subarray(i*3,i*3+3),ny=a.getY(i),patch=noise(x/61,z/63)+.39*noise(z/21,x/14),cloud=noise(x/158,z/196);
   col.copy(grass).lerp(moss,smooth(-.65,.45,patch+cloud*.34)).lerp(forest,smooth(.12,.8,patch)*.56);
   const slope=1-ny,stone=Math.min(1,smooth(.21,.43,slope+.055*patch)+smooth(401,721,y+patch*70));
   col.lerp(rock,stone).lerp(shale,.64*smooth(.14,.7,slope)).multiplyScalar((1+.20*cloud+.08*patch)*(.84+.16*ny));
   colors.push(col.r,col.g,col.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 mesh.name='OR SPORT Golf · Central Range shared terrain';mesh.userData.scenicOnly=true;
 // All scenic triangles within the protected replay corridor are below the platform.
 mesh.raycast=()=>{};root.add(mesh);
 // Match the actual triangle interpolation instead of placing trees on an independent heightfield.
 return {height(x,z){const u=T.MathUtils.clamp((x+w/2)/w*n,0,n),v=T.MathUtils.clamp((z+33+d/2)/d*m,0,m),i=Math.min(n-1,Math.floor(u)),j=Math.min(m-1,Math.floor(v)),a=u-i,b=v-j,k=j*(n+1)+i;const h00=p.getY(k),h10=p.getY(k+1),h01=p.getY(k+n+1),h11=p.getY(k+n+2);return a+b<=1?h00*(1-a-b)+h10*a+h01*b:h11*(a+b-1)+h01*(1-a)+h10*(1-b);}};
}

function addHuashanForest(root,terrain,rnd){
 const forest=new T.Group();forest.name='Huashan · shared golf alpine forest';root.add(forest);
 const near=[],mid=[],far=[];
 const palette=[0x88aa79,0x709867,0x91a976,0x769a81,0x829b62];
 const pick=()=>palette[Math.floor(rnd()*palette.length)];
 function batch(name,geometry,items,scenic=false){
   if(!items.length){geometry.dispose();return;}
   const material=new T.MeshStandardMaterial({vertexColors:!!geometry.attributes.color,roughness:.96,side:T.DoubleSide});
   const mesh=new T.InstancedMesh(geometry,material,items.length),o=new T.Object3D();
   items.forEach(([x,y,z,w,h,d,yaw,c,rx=0,rz=0],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,yaw,rz);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(c));});
   mesh.name=name;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();
   if(scenic){mesh.userData.scenicOnly=true;mesh.raycast=()=>{};}
   forest.add(mesh);
 }
 // Hand-placed foreground trees have root contact with the stone shelf and
 // preserve the stele, fencing line and both replay camera positions.
 for(const [x,y,z,h,w,yaw] of [[-3.62,.018,-4.53,3.05,2.8,.8],[3.62,.018,-4.60,2.72,2.35,2.1]]){
   near.push([x,y,z,w,h,w*.91,yaw,pick()]);
 }
 // Dense but irregular woodland across the actual triangulated mountain.
 // Steep rock faces and exposed high ridges are naturally left bare.
 const mobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
 const spacing=mobile?4.6:3.7,occupied=new Set();
 for(let z=-105;z<35;z+=spacing)for(let x=-88;x<89;x+=spacing){
   const xx=x+(rnd()-.5)*spacing*.72,zz=z+(rnd()-.5)*spacing*.72;
   const dist=Math.hypot(xx,zz);
   if(Math.max(Math.abs(xx),Math.abs(zz))<21||dist>118)continue;
   const y=terrain.height(xx,zz),slope=Math.hypot(terrain.height(xx+.8,zz)-terrain.height(xx-.8,zz),terrain.height(xx,zz+.8)-terrain.height(xx,zz-.8))/1.6;
   if(y<-.9||y>42||slope>1.03)continue;
   const patch=noise(xx/12,zz/14)+.38*noise(xx/4,zz/5);
   if(rnd()>.12+.64*smooth(-.4,.7,patch))continue;
   const h=(1.65+rnd()*2.65)*(1-.36*smooth(22,42,y)),w=h*(.74+rnd()*.40);
   const item=[xx,y-.035,zz,w,h,w*(.84+rnd()*.16),rnd()*Math.PI*2,pick(),(rnd()-.5)*.05,(rnd()-.5)*.05];
   const key=Math.round(xx/2)+':'+Math.round(zz/2);if(occupied.has(key))continue;occupied.add(key);
   (dist<49?mid:far).push(item);
 }
 batch('Golf shared fir · foreground high detail',firGeometry(true),near);
 batch('Golf shared fir · slope forest',firGeometry(true),mid,true);
 batch('Golf shared fir · distant treeline',firGeometry(false),far,true);
 // Add separate textured tapering trunks, forked branch geometry and fine
 // needle clusters to the close trees rather than relying on cone silhouettes.
 const barkCanvas=document.createElement('canvas');barkCanvas.width=128;barkCanvas.height=256;const ctx=barkCanvas.getContext('2d');
 ctx.fillStyle='#71604b';ctx.fillRect(0,0,128,256);
 for(let i=0;i<320;i++){const x=rnd()*128,y=rnd()*256,l=8+rnd()*64;ctx.strokeStyle=i%3===0?'#3b332b':'#92806a';ctx.globalAlpha=.24+rnd()*.35;ctx.lineWidth=.5+rnd()*2.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rnd()-.5)*5,y+l*.54);ctx.lineTo(x+(rnd()-.5)*9,y+l);ctx.stroke();}
 const bark=new T.CanvasTexture(barkCanvas);bark.colorSpace=T.SRGBColorSpace;bark.wrapS=bark.wrapT=T.RepeatWrapping;
 const barkMat=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.025,roughness:1});
 const up=new T.Vector3(0,1,0),branchGeo=new T.CylinderGeometry(.40,1,1,7);
 const branchItems=[],needleItems=[],needleGeo=new T.IcosahedronGeometry(1,1);
 function limb(a,b,r){const delta=b.clone().sub(a);const o=new T.Object3D();o.position.copy(a).addScaledVector(delta,.5);o.quaternion.setFromUnitVectors(up,delta.clone().normalize());o.scale.set(r,delta.length(),r);o.updateMatrix();branchItems.push(o.matrix.clone());}
 for(const [x,y,z,w,h,d,yaw] of near){
   const trunk=new T.Mesh(new T.CylinderGeometry(h*.013,h*.042,h*.94,12,4),barkMat);trunk.position.set(x,y+h*.47,z);forest.add(trunk);
   for(let level=0;level<8;level++){
     const f=level/8,yy=y+h*(.15+f*.72),reach=w*(.148-.10*f);
     for(let j=0;j<7;j++){
       const a=yaw+j*Math.PI*2/7+level*2.4+(rnd()-.5)*.22;
       const start=new T.Vector3(x,yy,z),elbow=new T.Vector3(x+Math.cos(a)*reach*.52,yy-h*.025,z+Math.sin(a)*reach*.52),tip=new T.Vector3(x+Math.cos(a)*reach,yy+h*.018,z+Math.sin(a)*reach);
       limb(start,elbow,h*.008*(1-f*.65));limb(elbow,tip,h*.0045*(1-f*.6));
       for(let k=0;k<4;k++){
         const u=.36+k*.19,p=elbow.clone().lerp(tip,u),side=k%2?1:-1;
         p.x+=Math.cos(a+side*1.1)*reach*.18;p.z+=Math.sin(a+side*1.1)*reach*.18;
         const r=reach*(.20+.10*rnd());
         needleItems.push([p.x,p.y+h*.025,p.z,r*.9,r*.40,r*1.5,a+side*.8,[0x294b38,0x3b6143,0x4c6e49,0x57774b][Math.floor(rnd()*4)],.08,0]);
       }
     }
   }
 }
 const branches=new T.InstancedMesh(branchGeo,barkMat,branchItems.length);branchItems.forEach((matrix,i)=>branches.setMatrixAt(i,matrix));branches.instanceMatrix.needsUpdate=true;branches.computeBoundingSphere();branches.name='Huashan foreground · individual branches';forest.add(branches);
 batch('Huashan foreground · needle clusters',needleGeo,needleItems);
}

function addHuashanStele(root){
 const stone=new T.Group();stone.name='華山論劍 · 刻字石碑';stone.position.set(1.92,.025,-4.48);stone.rotation.y=-.10;root.add(stone);
 const outline=new T.Shape();
 outline.moveTo(-.48,.12);outline.lineTo(-.48,1.58);outline.lineTo(-.38,1.76);outline.lineTo(-.17,1.91);outline.lineTo(.12,1.94);outline.lineTo(.39,1.79);outline.lineTo(.48,1.60);outline.lineTo(.48,.12);outline.closePath();
 const g=new T.ExtrudeGeometry(outline,{depth:.34,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:2,steps:1,curveSegments:8});g.translate(0,0,-.17);
 const cv=document.createElement('canvas');cv.width=cv.height=512;const ctx=cv.getContext('2d');
 let seed=283;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const img=ctx.createImageData(512,512);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){const i=(y*512+x)*4,v=123+noise(x/38,y/41)*20+noise(x/9,y/11)*12+random()*24;img.data[i]=v+9;img.data[i+1]=v+6;img.data[i+2]=v-1;img.data[i+3]=255;}
 ctx.putImageData(img,0,0);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 // Extrusion UVs are in local coordinates; repeat the fine natural granite grain.
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(.85,.52);tex.anisotropy=4;
 const stoneMat=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.027,roughness:.98});
 const body=new T.Mesh(g,stoneMat);stone.add(body);
 const base=new T.Mesh(new T.BoxGeometry(1.10,.16,.69),stoneMat);base.position.y=.08;stone.add(base);
 const ink=document.createElement('canvas');ink.width=512;ink.height=1024;const pen=ink.getContext('2d');
 pen.textAlign='center';pen.textBaseline='middle';pen.font='bold 180px "Noto Serif TC","Songti TC","PMingLiU",serif';
 for(const [i,ch] of [...'華山論劍'].entries()){
   const y=144+i*246;
   pen.fillStyle='#e2d7bf';pen.fillText(ch,260,y+4);
   pen.strokeStyle='#473e34';pen.lineWidth=4;pen.strokeText(ch,256,y);
   pen.fillStyle='#4a3025';pen.fillText(ch,256,y);
 }
 const inscription=new T.CanvasTexture(ink);inscription.colorSpace=T.SRGBColorSpace;inscription.anisotropy=4;
 const lettering=new T.Mesh(new T.PlaneGeometry(.68,1.56),new T.MeshStandardMaterial({map:inscription,transparent:true,alphaTest:.10,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 lettering.position.set(0,1.00,.219);stone.add(lettering);
}
export function buildVenue(scene,id){
 const root=new T.Group();scene.add(root);let seed=42;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const mats=new Map(),batches=new Map(),geos={box:new T.BoxGeometry(1,1,1),sphere:new T.IcosahedronGeometry(1,1),cone:new T.ConeGeometry(1,1,6),cyl:new T.CylinderGeometry(1,1,1,12)};
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.83}));return mats.get(c)}
 function put(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){const k=g+':'+c;if(!batches.has(k))batches.set(k,{g,c,a:[]});batches.get(k).a.push([x,y,z,w,h,d,rx,ry,rz])}
 const B=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put('box',c,x,y,z,w,h,d,rx,ry,rz),S=(c,x,y,z,w,h,d)=>put('sphere',c,x,y,z,w,h,d),C=(c,x,y,z,w,h,d)=>put('cyl',c,x,y,z,w,h,d);
 function sign(text,x,y,z,w,h,bg='#692c22',fg='#f4d9a2'){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,256);c.strokeStyle=fg;c.lineWidth=7;c.strokeRect(12,12,488,232);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold 85px serif';c.fillText(text,256,128,460);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.8}));o.position.set(x,y,z);root.add(o)}
 function tree(x,z,h=4,pine=false){C(0x68503a,x,h*.37,z,.15,h*.74,.15);for(let i=0;i<4;i++){const y=h*.52+i*h*.15,r=h*(.36-i*.065);if(pine)put('cone',i%2?0x385d45:0x456d50,x,y,z,r,h*.43,r);else S(i%2?0x547b40:0x70904e,x+(rnd()-.5)*r,y,z+(rnd()-.5)*r,r,r*.7,r)}}
 function lantern(x,y,z){C(0x392d29,x,y+.38,z,.10,.09,.10);S(0xc34a30,x,y,z,.23,.31,.23);C(0xd8ac5e,x,y-.30,z,.10,.09,.10);for(let i=0;i<6;i++)C(0x9d3528,x,y-.21+i*.08,z,.231,.012,.231)}
 let sky=0x9db8c4,fog=0x9db8c4,ground=0x89917e;
 if(id==='huashan'){sky=0x8eb7e2;fog=0x9eb9d0;ground=0x697b6d;
 function cliff(x,z,w,d,h,top){const n=18,levels=15,vs=[],colors=[],idx=[];const phase=rnd()*6;for(let j=0;j<=levels;j++){const t=j/levels,y=top-h+t*h;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const r=(1-.37*t)*(1+.15*Math.sin(a*5+phase)+.09*Math.cos(a*9+t*8)+.055*Math.sin(j*2+i*3));vs.push(x+Math.cos(a)*w*r+t*w*.12,y+Math.sin(a*3+phase)*w*.12*(j===levels?1:.4),z+Math.sin(a)*d*r);const c=new T.Color(0xc5b59b);c.multiplyScalar(.73+.22*rnd()+.14*Math.sin(a*7+phase));colors.push(c.r,c.g,c.b)}}for(let j=0;j<levels;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}for(let i=1;i<n-1;i++)idx.push(levels*n,levels*n+i,levels*n+i+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide}));root.add(m)}
 cliff(0,0,5.9,7.5,23,-1.05);B(0xb9aa91,0,-.10,0,8,.20,10);for(let x=-3.75;x<4;x+=.75)for(let z=-4.75;z<5;z+=.75)B([0xb8ab94,0xc1b49e,0xafa18b][Math.floor(rnd()*3)],x,.005,z,.735,.025,.735);
 const mountain=addCentralRange(root);addHuashanForest(root,mountain,rnd);addGranitePeaks(root,(x,z)=>mountain.height(x,z));
 forestBelt(root,{style:'mountain',seed:823,bounds:[-75,75,-105,-15],ground:(x,z)=>mountain.height(x,z),accept:(x,z)=>Math.max(Math.abs(x),Math.abs(z))>24,count:150,minHeight:2.8,maxHeight:6.5,chunk:65});
 scatterEnvironment(root,{profile:'mountain',seed:811,bounds:[-90,90,-110,45],ground:(x,z)=>mountain.height(x,z),accept:(x,z)=>Math.max(Math.abs(x),Math.abs(z))>16,count:560,scale:.85,chunk:75});
 function temple(x,y,z){B(0x8e7960,x,y+.13,z,3.6,.26,2.8);B(0x9b4835,x,y+1,z,3.1,1.7,2.25);for(const dx of [-1.4,-.47,.47,1.4]){B(0x682d25,x+dx,y+1,z+1.15,.14,1.7,.14);B(0x3b3530,x+dx*.78,y+1,z+1.17,.55,.85,.05)}for(let k=0;k<7;k++){const w=3.9-k*.48;B(0x605b4e,x,y+1.95+k*.12,z,w,.15,2.95-k*.29);B(0x827664,x,y+2.02+k*.12,z+1.48-k*.145,w,.06,.12)}B(0x554b3e,x,y+2.83,z,1.1,.13,.19)}
 // Legacy floating decoration removed; golf mountains replace the old backdrop.
 // The old solid cloud spheres are replaced by soft cloud sea in scenic-landforms-v4.
 addHuashanStele(root);}
 else if(id==='park'){for(const side of [-1,1])forestBelt(root,{seed:310+side,bounds:side<0?[-18,-7,-19,12]:[7,18,-19,12],ground:()=>-.02,count:34,minHeight:4,maxHeight:7,chunk:40});sky=0xa5cfe3;fog=0xa5cfe3;ground=0x759453;B(0x8a8e89,0,-.03,0,8,.08,11);for(let x=-3.8;x<4;x+=.5)for(let z=-5;z<5;z+=1)B(0xa7aaa1,x,.019,z,.49,.012,.99);for(let i=0;i<22;i++){const x=(i%2?1:-1)*(5+rnd()*6),z=-14+rnd()*25;tree(x,z,3+rnd()*3)}for(let i=0;i<16;i++){const x=-24+i*3.2,h=5+rnd()*12;B(0x8a9da8,x,h/2,-23,2.8,h,3);for(let y=1;y<h;y+=1.1)for(let j=-1;j<=1;j++)B(0xc1d1d6,x+j*.7,y,-21.46,.48,.58,.03)}for(const x of [-5,5])for(const z of [-5,2]){B(0x845b39,x,.55,z,1.7,.13,.45);B(0x845b39,x,.9,z-.23,1.7,.38,.10);for(const dx of [-.65,.65])B(0x3b4749,x+dx,.27,z,.08,.55,.34);C(0x364447,x,1.7,z+1,.055,3.4,.055);S(0xf4e8c4,x,3.4,z+1,.17,.17,.17)}sign('中央公園',0,1.4,-6,2.2,.6,'#385b42');}
 else if(id==='lukang'){sky=0xc6b8a3;fog=0xc6b8a3;ground=0x9d7560;for(let x=-5;x<5;x+=.42)for(let z=-12;z<9;z+=.65)B([0xa66b53,0xb17b60,0x98614e][Math.floor(rnd()*3)],x,.006,z,.405,.018,.635);for(const side of [-1,1])for(let i=0;i<7;i++){const z=-12+i*3.3,x=side*6.4;B(i%2?0x9d5140:0xb16b4d,x,2.6,z,3.1,5.2,3.1);B(0xd3b28a,side*4.78,2.65,z,.13,.35,3.1);B(0x493b33,side*4.72,1.2,z,.13,2.4,1.5);for(const dz of [-1.4,1.4])B(0xb98b64,side*4.25,1.35,z+dz,.22,2.7,.22);for(let k=0;k<7;k++)B(0x5d5148,side*(4.6+k*.48),5.1+k*.10,z,.54,.16,3.3,0,0,side*.20);for(let k=0;k<4;k++)B(0x674d3a,side*4.68,3.8,z-.9+k*.6,.12,1.2,.38);lantern(side*4.0,2.35,z)}B(0xa35037,0,3.8,-13,10,.7,.6);for(const x of [-4.5,4.5])B(0xa35037,x,1.9,-13,.6,3.8,.6);sign('鹿港老街',0,3.8,-12.6,3.3,.85);}
 else if(id==='kabuki'){sky=0x382a30;fog=0x382a30;ground=0x5c302c;B(0xa47a4e,0,-.04,0,9,.08,11);for(let i=0;i<22;i++)B(i%2?0xb78b56:0xa77c4e,-4.3+i*.4,.01,0,.39,.016,11);B(0x331e23,0,3,-8,20,6,.4);for(const x of [-8,8])B(0x392128,x,3,0,.4,6,17);for(let i=0;i<36;i++){const x=-8.75+i*.5;B([0x9d3b31,0x683e31,0x343d31][Math.floor(i/4)%3],x,3,-7.65,.48,5.8,.25);B(0xc09253,x,5.9,-7.3,.48,.3,.6)}for(const x of [-5.3,5.3]){B(0x8d302b,x,2.8,-5,.48,5.6,.48);for(let z=-5;z<6;z+=2){lantern(x,3.4,z);B(0x4d2828,x*1.25,.4,z,1.3,.8,1.5);for(let j=0;j<3;j++){S(0xb69a80,x*1.25+(j-1)*.4,1.15,z,.15,.19,.15);B(0x38343e,x*1.25+(j-1)*.4,.8,z,.27,.42,.27)}}}sign('歌舞伎',0,4.8,-7.3,3.4,1.1);}

// Secondary architectural details, kept outside the combat rectangle.
if(id==='huashan'){
 for(const side of [-1,1])for(let i=0;i<9;i++){const z=-5+i*1.2;B(0x85877d,side*4.05,.42,z,.25,.84,.25);B(0xa2a196,side*4.05,.88,z,.37,.12,.37);if(i<8)B(0x777d76,side*4.05,.62,z+.6,.13,.14,1.2)}
 // Legacy floating decoration removed; golf mountains replace the old backdrop.
 // Legacy floating decoration removed; golf mountains replace the old backdrop.
}else if(id==='park'){
 for(const side of [-1,1])for(let j=0;j<7;j++){const z=-9+j*3;B(0x777c70,side*4.25,.10,z,.22,.20,2.98);for(let k=0;k<12;k++){const x=side*(4.65+rnd()*1.2),zz=z+(rnd()-.5)*2.6;S(0x416b37,x,.18,zz,.24,.25,.23);S([0xe0b8a0,0xe5d6a1,0xb28eb5][k%3],x,.36,zz,.07,.065,.07)}}
 for(let i=0;i<20;i++){const x=(rnd()<.5?-1:1)*(7+rnd()*7),z=-12+rnd()*22;S(0x52723e,x,.35,z,.8,.5,.65)}
}else if(id==='lukang'){
 for(const side of [-1,1])for(let i=0;i<7;i++){const z=-12+i*3.3;for(let row=0;row<15;row++)for(let j=0;j<9;j++){const zz=z-1.43+j*.32+(row%2)*.12;if(Math.abs(zz-z)<.8&&row<8)continue;B([0x9d5540,0xb66d50,0xa65b44][(row+j)%3],side*4.69,.18+row*.18,zz,.045,.15,.29)}for(let j=0;j<7;j++){B(0x493b33,side*4.63,1.25,z-.68+j*.22,.07,2.25,.035)}for(let j=0;j<5;j++)B(0x6b4c35,side*4.57,3.45+j*.18,z,.09,.035,1.5);C(0x916044,side*3.98,.25,z+1.05,.24,.5,.24);S(0x547047,side*3.98,.68,z+1.05,.34,.42,.34);B(0x6f4931,side*4.05,.08,z,.62,.16,2.9)}
}else if(id==='kabuki'){
 for(const side of [-1,1]){for(let z=-6;z<7;z+=1.5){B(0xb98b4e,side*7.7,2.1,z,.13,.13,1.5);B(0x8e392e,side*7.7,1.55,z,.16,1.1,.12);for(let j=0;j<4;j++)B(0x9d6840,side*7.7,1.55,z-.6+j*.4,.08,.8,.07)}for(let j=0;j<8;j++){B(0x49303a,side*7.1,3.7,-6+j*1.6,.8,.25,1.4);lantern(side*7.1,4.5,-6+j*1.6)}}
 for(let j=0;j<24;j++)B(0xc49b5e,-5.75+j*.5,5.55,-7.2,.22,.35,.13);for(let j=0;j<3;j++)B(0x785139,0,.06+j*.10,-5.5-j*.3,5,.12,.34);
}else if(id==='dojo'){
 for(const side of [-1,1])for(let z=-8;z<=8;z+=4){B(0x684a33,side*9.1,.35,z,.65,.7,2.4);B(0x9a7650,side*9.1,.74,z,.78,.12,2.55);for(let j=0;j<4;j++){B(0x9d7950,side*9.0,1.05+j*.16,z,.12,.065,2.0);B(0x624832,side*8.9,1.05+j*.16,z-.85,.12,.14,.1)}}
 for(const x of [-3.6,3.6]){B(0x674b35,x,.28,-8.9,1.2,.56,.75);B(0x9a7852,x,.62,-8.9,1.35,.13,.86);for(let j=0;j<3;j++)B(0xc1a57b,x,.83+j*.12,-8.9,1.05,.08,.25)}
}
 if(id!=='dojo')B(ground,0,id==='huashan'?-24:-.22,0,100,.4,100);{for(const {g,c,a} of batches.values()){const m=new T.InstancedMesh(geos[g],mat(c),a.length),o=new T.Object3D();a.forEach((v,i)=>{o.position.set(...v.slice(0,3));o.scale.set(...v.slice(3,6));o.rotation.set(...v.slice(6));o.updateMatrix();m.setMatrixAt(i,o.matrix)});root.add(m)}}
 let disposed=false; if(id==='huashan'){const loader=new GLTFLoader();const base=new URL('./assets/',import.meta.url);const texLoader=new T.TextureLoader();for(const [file,normal] of [['grit_color.webp',false],['grit_normal.webp',true]])texLoader.load(new URL('materials/'+file,base).href,tex=>{if(disposed){tex.dispose();return}tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,3);if(!normal)tex.colorSpace=T.SRGBColorSpace;root.traverse(o=>{if(o.isMesh&&!o.userData.scenicOnly&&o.geometry.attributes.uv&&o.material.vertexColors){if(normal)o.material.normalMap=tex;else o.material.map=tex;o.material.needsUpdate=true}})});const groups=[['rocks/rock-face-01.glb',[[-5,-7,-3,6],[5,-7,-3,6]]],['rocks/rock-face-02.glb',[[-5,-7,3,6],[5,-7,3,6],[0,-8,-6,7]]],['rocks/boulder-01.glb',[[-3.55,.02,-3,.55],[3.55,.02,-2.7,.65],[-3.55,.02,2,.5]]],['vegetation/bush.glb',[[-3.65,.02,-1.6,.45],[3.65,.02,1,.48]]]];for(const [file,placements] of groups)loader.load(new URL(file,base).href,gltf=>{if(disposed)return;const model=gltf.scene;const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());for(const [x,y,z,h] of placements){const wrap=new T.Group(),clone=model.clone(true);clone.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));wrap.add(clone);wrap.scale.setScalar(h/Math.max(size.y,.01));wrap.position.set(x,y,z);wrap.rotation.y=rnd()*Math.PI*2;wrap.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(wrap);if(bb.max.z>-4.4&&bb.min.z<4.4&&bb.max.x>-3.25&&bb.min.x<3.25){wrap.position.x+=x<0?-3.35-bb.max.x:3.35-bb.min.x;}root.add(wrap)}},undefined,()=>{});}return {root,sky,fog,dispose(){disposed=true;root.traverse(o=>{if(o.isMesh){if(o.material.map)o.material.map.dispose();if(o.material.bumpMap&&o.material.bumpMap!==o.material.map)o.material.bumpMap.dispose();o.material.dispose();o.geometry.dispose()}});root.removeFromParent()}};
}
