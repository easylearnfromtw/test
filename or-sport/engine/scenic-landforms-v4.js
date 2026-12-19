// Original OR-SPORT scenic terrain. No third-party generator code.
import * as T from 'three';
const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function seeded(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
// Continuous stratified granite formations, with independent seed per peak.
// All peaks are scenery outside the combat/replay corridor.
export function addGranitePeaks(parent,ground){
 const root=new T.Group();root.name='Huashan / sculpted granite peaks V4';const random=seeded(38127),verts=[],cols=[],indices=[],c=new T.Color(),stone=new T.Color(0x9b9a92),dark=new T.Color(0x4b5551),moss=new T.Color(0x526848);
 const peaks=[];for(const side of [-1,1]){
  for(const [x,z,w,d,h] of [[8.8,17,3.4,4.2,13],[14,24,5.4,6.8,23],[-13,20,4.7,6,18],[-7.8,16,2.9,3.5,10],[4,34,6,8,25],[-5,48,8,10,34],[23,48,9,11,38],[-25,42,9,12,31]])peaks.push([x,side*z,w,d,h]);
 }
 for(const [x,z,w,d,h] of peaks){
  const start=verts.length/3,N=28,L=23,phase=random()*6.283,base=Math.min(ground(x,z)-2,-2),top=Math.max(ground(x,z)+5,base+h);
  for(let j=0;j<=L;j++){const t=j/L;for(let i=0;i<N;i++){
   const a=i/N*Math.PI*2,flute=.12*Math.sin(a*5+phase)+.07*Math.cos(a*9+t*4)+.035*Math.sin(a*17+j*.76),r=Math.max(.022,(1-Math.pow(t,2.3))*(1+flute+.06*Math.sin(t*31+a*3)));
   const px=x+Math.cos(a)*w*r+Math.sin(phase)*w*t*.16,pz=z+Math.sin(a)*d*r+Math.cos(phase)*d*t*.15,py=base+(top-base)*t+.25*Math.sin(a*4+phase)*Math.sin(Math.PI*t);
   verts.push(px,py,pz);const seam=.5+.5*Math.sin(a*7+phase+t*13),layer=.5+.5*Math.sin(t*48+a*.7);c.copy(stone).lerp(dark,.18+seam*.43+layer*.12).lerp(moss,.28*smooth((.55-t)*2)*(.3+seam*.7)).multiplyScalar(.85+.20*layer);cols.push(c.r,c.g,c.b)
  }}
  for(let j=0;j<L;j++)for(let i=0;i<N;i++){const a=start+j*N+i,b=start+j*N+(i+1)%N;indices.push(a,a+N,b,b,a+N,b+N)}
  for(let i=1;i<N-1;i++)indices.push(start+L*N,start+L*N+i,start+L*N+i+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(indices);g.computeVertexNormals();const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));mesh.name='Granite escarpments';mesh.userData.scenicOnly=true;mesh.raycast=()=>{};root.add(mesh);
 // Horizontal cloud sea: translucent soft patches below the stone platform.
 const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d');if(ctx){const gr=ctx.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,'rgba(237,246,250,0.90)');gr.addColorStop(.45,'rgba(225,238,245,0.62)');gr.addColorStop(1,'rgba(220,235,245,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const cloud=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide}),geo=new T.PlaneGeometry(1,1);for(let i=0;i<42;i++){const a=i*2.39996,r=11+random()*65,o=new T.Mesh(geo,cloud);o.position.set(Math.cos(a)*r,-3.8-random()*6,Math.sin(a)*r);o.rotation.x=-Math.PI/2;o.rotation.z=random()*6.28;o.scale.set(12+random()*23,8+random()*14,1);o.userData.scenicOnly=true;o.raycast=()=>{};root.add(o)}}
 parent.add(root);return root;
}
// Sloped riparian land strips beyond fixed gameplay boundaries.
export function addShoreLandscape(parent,{mode='fishing'}={}){
 const root=new T.Group();root.name='PCG V4 / riparian landscape';const row=mode==='rowing',rng=seeded(row?711:981),color=new T.Color(),grass=new T.Color(0x71955b),woodland=new T.Color(0x3e6748),sand=new T.Color(0xb6b694);
 const strips=row?[[-52,-18,-205,22],[18,52,-205,22]]:[[-65,65,-70,-18],[-65,-22,-18,20],[22,65,-18,20]];
 const land=(x,z)=>{const d=row?Math.abs(x)-18:Math.max(Math.abs(x)-22,-z-18);return -.32+smooth(d/14)*(2.5+2.3*Math.sin(x*.12+Math.sin(z*.08))*Math.cos(z*.095)+1.4*Math.sin(z*.23+x*.17))};
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
 for(const [xmin,xmax,zmin,zmax] of strips){const g=new T.PlaneGeometry(xmax-xmin,zmax-zmin,24,row?75:28);g.rotateX(-Math.PI/2);const p=g.attributes.position,cols=[];for(let i=0;i<p.count;i++){const x=p.getX(i)+(xmin+xmax)/2,z=p.getZ(i)+(zmin+zmax)/2,y=land(x,z);p.setXYZ(i,x,y,z);color.copy(grass).lerp(woodland,.45+.32*Math.sin(x*.19+z*.12)).lerp(sand,1-smooth((y+.32)/1.4));cols.push(color.r,color.g,color.b)}g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.raycast=()=>{};root.add(mesh)}
 const mobile=matchMedia('(any-pointer:coarse)').matches,n=mobile?120:200,body=new T.InstancedMesh(new T.CylinderGeometry(.13,.22,1,7),new T.MeshStandardMaterial({color:0x65513b}),n),crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),n*3),o=new T.Object3D();
 for(let i=0;i<n;i++){const [a,b,c,d]=strips[i%strips.length],x=a+3+rng()*(b-a-6),z=c+3+rng()*(d-c-6),h=3.5+rng()*5,y=land(x,z);o.position.set(x,y+h*.33,z);o.scale.set(h*.15,h*.66,h*.15);o.updateMatrix();body.setMatrixAt(i,o.matrix);for(let k=0;k<3;k++){o.position.set(x+Math.cos(k*2.4)*h*.13,y+h*(.72+k*.09),z+Math.sin(k*2.4)*h*.13);o.scale.set(h*.32,h*.3,h*.32);o.updateMatrix();crowns.setMatrixAt(i*3+k,o.matrix);color.setHex([0x446c46,0x557c49,0x75955a][k]).multiplyScalar(.85+rng()*.25);crowns.setColorAt(i*3+k,color)}}
 for(const mesh of [body,crowns]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.raycast=()=>{};root.add(mesh)}parent.add(root);return root;
}
