import {fishColor,runwayPalette} from './fish-studio-data.js?v=11.3';
import {garmentLimb,clothMaterial} from './garment-mesh.js?v=1';
// Monotone profile interpolation: smooth long silhouettes without overshooting seams.
export function smoothStudioProfile(points,steps=5){
 const out=[];for(let i=0;i<points.length-1;i++){const [y,r]=points[i],[ny,nr]=points[i+1],dy=ny-y,d=(nr-r)/dy;
 const prev=i?(r-points[i-1][1])/(y-points[i-1][0]):d,next=i+2<points.length?(points[i+2][1]-nr)/(points[i+2][0]-ny):d;
 const slope=(a,b)=>a*b<=0?0:2*a*b/(a+b),m0=slope(prev,d),m1=slope(d,next);
 for(let j=0;j<steps;j++){const t=j/steps,t2=t*t,t3=t2*t,value=(2*t3-3*t2+1)*r+(t3-2*t2+t)*dy*m0+(-2*t3+3*t2)*nr+(t3-t2)*dy*m1;
 out.push([y+dy*t,Math.max(0,Math.min(Math.max(r,nr),Math.max(Math.min(r,nr),value)))])}}
 out.push(points[points.length-1]);return out;
}
// Evaluate the actual fitted garment profile for seams and attachments.
export function studioGarmentFront(profile,x,y,fit=1,depth=.84){
 const yy=Math.max(profile[0][0],Math.min(profile[profile.length-1][0],y));let i=0;
 while(i<profile.length-2&&yy>profile[i+1][0])i++;
 const [a,r]=profile[i],[b,q]=profile[i+1],u=(yy-a)/(b-a),radius=r+(q-r)*u;
 return depth*Math.sqrt(Math.max(0,radius*radius-(x/fit)**2));
}
// Soft, deterministic pigment variation, no additional texture downloads.
export function studioPigment(T,g,base,shade){
 const pos=g.attributes.position,colors=new Float32Array(pos.count*3),c=new T.Color(base);
 for(let i=0;i<pos.count;i++){const f=Math.max(.6,Math.min(1.22,shade(pos.getX(i),pos.getY(i),pos.getZ(i))));colors[i*3]=Math.min(1,c.r*f);colors[i*3+1]=Math.min(1,c.g*f);colors[i*3+2]=Math.min(1,c.b*f)}
 g.setAttribute('color',new T.BufferAttribute(colors,3));return g;
}
// Continuous limb surfaces follow the existing rig's root-local joint positions.
export function installStudioLimbs(T,r,style){
 const {root,body,arms,legs}=r,limbs=[];
 const make=(name,radii,paint,fold,fabric,skin)=>{const surface=garmentLimb(root,name,radii,paint,{rows:30,cols:20,thickness:.004,fold,cuff:false,fabric:fabric||'jersey'});if(skin){surface.material.bumpMap=null;surface.material.bumpScale=0;surface.material.roughness=.64}return surface};
 for(const a of arms)limbs.push({a,surface:make('Studio continuous arm '+a.s,style.armRadii,style.armPaint,style.armFold,style.armFabric,style.armSkin)});
 for(const l of legs)limbs.push({l,surface:make('Studio continuous leg '+l.s,style.legRadii,style.legPaint,style.legFold,style.legFabric,style.legSkin)});
 const priorSync=root.userData.caiyisuSync,priorDispose=root.userData.orchidDispose;
 function chain(start,mid,end,inset){
  const d=mid.clone().sub(start),a=start.clone();
  if(d.lengthSq()>1e-8)a.addScaledVector(d.normalize(),-inset);
  return [a,start.clone().lerp(mid,.55),mid.clone(),mid.clone().lerp(end,.55),end.clone()];
 }
 function updateIfChanged(item,pts){
  const values=pts.flatMap(v=>[v.x,v.y,v.z]);
  if(item.last&&values.every((v,i)=>Math.abs(v-item.last[i])<.0001))return;
  item.surface.update(pts);item.last=values;
 }
 root.userData.caiyisuSync=(p,t)=>{
  priorSync?.(p,t);
  for(const item of limbs){
   if(item.a){const a=item.a,start=a.sleeve.position.clone(),seat=new T.Vector3(a.s*style.shoulderSeat,.808,0).applyQuaternion(body.quaternion).add(body.position);
    const pts=chain(start,a.fore.position,a.hand.position,.035);pts[0].lerp(seat,.92);updateIfChanged(item,pts);
   }else{const l=item.l;updateIfChanged(item,chain(l.thigh.position,l.calf.position,l.shoe.position,.075))}
  }
 };
 root.userData.orchidDispose=()=>{for(const item of limbs)item.surface.dispose();priorDispose?.()};
 root.userData.caiyisuSync();
}
export function applyFish(T,r,p){
 const look=runwayPalette(p),{head,pony,torso,arms,legs,root}=r,sk=fishColor(p,'fishSkin'),fi=fishColor(p,'fishFinColor'),li=fishColor(p,'fishLip'),sh=look?.top||fishColor(p,'fishTop'),pa=look?.pants||fishColor(p,'fishPants'),ink='#313c3b';
 for(const child of [...head.children])if(child!==pony)head.remove(child);pony.clear();torso.clear();
 const ownedG=new Set(),ownedM=new Set(),mats=new Map();
 const mat=c=>{if(!mats.has(c)){const m=new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide});mats.set(c,m);ownedM.add(m)}return mats.get(c)};
 const sphere=new T.SphereGeometry(1,40,28);ownedG.add(sphere);
 const mesh=(parent,g,c,x=0,y=0,z=0)=>{ownedG.add(g);const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);parent.add(m);return m};
 const egg=(parent,c,x,y,z,a,b,d)=>{const m=mesh(parent,sphere,c,x,y,z);m.scale.set(a,b,d);return m};
 const tube=(parent,c,pts,rad)=>mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),32,rad,10,false),c);
 const cloth=(m,fabric,c)=>{const material=clothMaterial(fabric,c,false);ownedM.add(material);m.material=material;return m};
 const satin=(m,roughness)=>{const material=m.material.clone();material.roughness=roughness;ownedM.add(material);m.material=material;return m};
 const tinted=(m)=>{const material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.63,side:T.DoubleSide});ownedM.add(material);m.material=material;return m};
 const taperTube=(parent,c,pts,radius)=>{const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),segments=40,sides=12,g=new T.TubeGeometry(path,segments,radius,sides,false),a=g.attributes.position;for(let i=0;i<=segments;i++){const t=i/segments,q=path.getPointAt(t),f=.58+.42*Math.pow(Math.sin(Math.PI*t),.55);for(let j=0;j<=sides;j++){const k=i*(sides+1)+j;a.setXYZ(k,q.x+(a.getX(k)-q.x)*f,q.y+(a.getY(k)-q.y)*f,q.z+(a.getZ(k)-q.z)*f)}}g.computeVertexNormals();return mesh(parent,g,c)};
 const lathe=(parent,c,points,depth=1)=>{const m=mesh(parent,new T.LatheGeometry((points.length>=5?smoothStudioProfile(points):points).map(([y,x])=>new T.Vector2(x,y)),48),c);m.scale.z=depth;return m};
 const dims=[[.38,.46,.31],[.28,.56,.26],[.29,.59,.27],[.40,.42,.34]][p.fishShape],rx=dims[0]*p.fishWidth,ry=dims[1]*p.fishHeight,rz=dims[2],cy=-.12;
 const taper=y=>p.fishShape===0?1-.27*y:p.fishShape===2?1-.30*Math.max(0,y):1;
 const geo=new T.SphereGeometry(1,64,44),at=geo.attributes.position;
 for(let i=0;i<at.count;i++){const y=at.getY(i);at.setX(i,at.getX(i)*taper(y));at.setZ(i,at.getZ(i)*(1-.08*y))}geo.computeVertexNormals();
 studioPigment(T,geo,sk,(x,y,z)=>1+.075*y+.055*Math.max(0,z)-.045*Math.abs(x)+.012*Math.sin(x*31+y*23)*Math.sin(z*29-y*17));
 const bodyHead=tinted(mesh(head,geo,sk,0,cy,0));bodyHead.scale.set(rx,ry,rz);
 const surface=(x,y)=>{const ny=(y-cy)/ry;return rz*(1-.08*ny)*Math.sqrt(Math.max(.035,1-ny*ny-(x/(rx*taper(ny)))**2))};
 // Facial transform controls have independent neutral pivots, separate from the motion rig.
 const eyes=[];
 const pivotNew=(start,x,y,z,name)=>{const children=head.children.slice(start),g=new T.Group();g.name=name;g.position.set(x,y,z);head.add(g);for(const child of children){g.add(child);child.position.sub(g.position)}return {group:g,z};};
 // The tired eye uses a fitted upper cap and surface-conforming pupil patches.
 // All patch coordinates are normalized to the white eyeball's elliptical surface.
 const tiredCut=-.12;
 function clippedEyePatch(cx,cy,rx,ry,cut){
  const poly=Array.from({length:64},(_,i)=>{const a=i*Math.PI*2/64;return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)]});
  const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],inside=a[1]<=cut,next=b[1]<=cut;if(inside)out.push(a);if(inside!==next){const t=(cut-a[1])/(b[1]-a[1]);out.push([a[0]+t*(b[0]-a[0]),cut])}}
  return out;
 }
 function eyePatch(x,y,z,ew,eh,color,poly,lift){
  if(poly.length<3)return;
  const c=poly.reduce((v,p)=>[v[0]+p[0]/poly.length,v[1]+p[1]/poly.length],[0,0]),pos=[],indices=[],rings=10,n=poly.length;
  const vertex=(u,v)=>{pos.push(u*ew,v*eh,.088*Math.sqrt(Math.max(0,1-u*u-v*v))+lift)};
  vertex(c[0],c[1]);for(let r=1;r<=rings;r++)for(const q of poly)vertex(c[0]+(q[0]-c[0])*r/rings,c[1]+(q[1]-c[1])*r/rings);
  for(let j=0;j<n;j++){const k=(j+1)%n;indices.push(0,1+j,1+k);for(let r=1;r<rings;r++){const a=1+(r-1)*n+j,b=1+(r-1)*n+k,c=1+r*n+j,d=1+r*n+k;indices.push(a,c,d,a,d,b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();mesh(head,g,color,x,y,z);
 }
 const eR=.124*p.fishEyeSize,ex=Math.min(rx*.46,.112*p.fishEyeGap),ey=cy+ry*.36+p.fishEyeLevel;
 for(const s of [-1,1]){
  const start=head.children.length,x=s*ex,z=surface(x,ey)+.035,eh=eR*(p.fishEyes===2?1.15:1.03);
  egg(head,ink,x,ey,z,eR*1.04,eh*1.04,.087);
  satin(egg(head,'#fff9e9',x,ey,z+.009,eR,eh,.088),.32);
  if(p.fishEyes===1){
   const gx=p.fishGaze*.52,gy=-.12,pr=.37*p.fishPupil,ph=.39*p.fishPupil/1.03,cut=tiredCut-.025;
   eyePatch(x,ey,z+.009,eR,eh,'#23292b',clippedEyePatch(gx,gy,pr,ph,cut),.0018);
   // Highlight is also clipped to the exposed pupil: no white glint through the lid.
   eyePatch(x,ey,z+.009,eR,eh,'#fffdf4',clippedEyePatch(gx-pr*.34,gy-ph*.42,pr*.15,ph*.15,cut),.0035);
   const shell=1.035,theta=Math.acos(tiredCut/shell),edgeX=eR*shell*Math.sin(theta),edgeZ=.094*Math.sin(theta),edgeY=ey+eh*tiredCut;
   const lid=mesh(head,new T.SphereGeometry(1,48,24,0,Math.PI*2,0,theta),sk,x,ey,z+.009);
   lid.scale.set(eR*shell,eh*shell,.094);
   const seam=Array.from({length:25},(_,i)=>{const a=Math.PI*i/24;return [x-edgeX*Math.cos(a),edgeY,z+.009+edgeZ*Math.sin(a)]});
   tube(head,ink,seam,.0045);
  }else{
   const px=x+p.fishGaze*eR*.52,py=ey-.012;
   satin(egg(head,'#23292b',px,py,z+.087,eR*.37*p.fishPupil,eR*.39*p.fishPupil,.018),.29);
   egg(head,'#fffdf4',px-.013,py+.016,z+.103,.014,.018,.006);
   if(p.fishEyes===3){
    const lid=mesh(head,new T.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI*.38),sk,x,ey,z+.006);lid.scale.set(eR*1.025,eh*1.025,.097);lid.rotation.z=s*.19;
    const y=ey+eh*.35;tube(head,ink,[[x-eR,y,z+.014],[x,y,z+.106],[x+eR,y,z+.014]],.009)
   }
  }
  if(p.fishBrow){const y=ey+eh+.035;const tilt=p.fishBrow===2?s*.025:p.fishBrow===3?-s*.027:0;tube(head,ink,[[x-eR*.82,y-tilt,z],[x,y+.008,z+.035],[x+eR*.82,y+tilt,z]],p.fishBrow===1?.018:.011)}
  eyes.push({...pivotNew(start,x,ey,z,'FishFaceEye'+(s<0?'L':'R')),side:s});
 }
 for(const s of [-1,1])egg(head,ink,s*.023,cy+.025,surface(s*.023,cy+.025)+.008,.008,.015,.006);
 const mw=rx*.77*p.fishMouthWidth,my=cy-ry*.29+p.fishMouthLevel,bend=[.095,0,-.09,0][p.fishMouth],th=.034*p.fishLipSize;
 const mouthStart=head.children.length;
 const curve=(off)=>Array.from({length:11},(_,i)=>{const u=i/5-1,x=u*mw,y=my+bend*u*u+off*(1-u*u*.45);return [x,y,surface(x,y)+.045+.028*(1-u*u)]});
 if(p.fishMouth===3){egg(head,ink,0,my,surface(0,my)+.045,mw,.068,.042)}
 for(const off of [th*.55,-th*.55]){taperTube(head,ink,curve(off),th*.87+.004);satin(taperTube(head,li,curve(off).map(([x,y,z])=>[x,y,z+.006]),th*.87),.48)}
 if(p.fishMouth!==3)tube(head,ink,curve(0).map(([x,y,z])=>[x,y,z+th*.76]),.006);
 const mouth=pivotNew(mouthStart,0,my,surface(0,my)+.045,'FishFaceMouth');
 if(p.fishSpots===1)for(const s of [-1,1])for(let i=0;i<4;i++){const x=s*rx*(.76+.07*(i%2)),y=cy+.08-i*.064;egg(head,'#987394',x,y,surface(x,y)+.004,.018+(i===1?.009:0),.027,.009)}
 if(p.fishSpots===2)for(let i=-1;i<=1;i++){const x=i*.075,y=my-.07;tube(head,'#65746a',[[x,y,surface(x,y)+.006],[x+.017,y-.075,surface(x+.017,y-.075)+.008],[x+.008,y-.14,surface(x+.008,y-.14)+.004]],.008)}
 if(p.fishSpots===3)for(const s of [-1,1])for(let i=0;i<3;i++){const x=s*(rx*.68-i*.032),y=cy-.02;tube(head,ink,[[x,y+.075,surface(x,y+.075)+.007],[x+s*.025,y,surface(x+s*.025,y)+.008],[x,y-.07,surface(x,y-.07)+.007]],.008)}

 if(p.fishCheeks)for(const s of [-1,1]){const x=s*rx*.72,y=my+.055,z=surface(x,y)+.006;if(p.fishCheeks===1)egg(head,'#dc9297',x,y,z,.045,.025,.009);if(p.fishCheeks===2)for(let i=0;i<6;i++){const xx=x+(i%3-1)*.014,yy=y+Math.floor(i/3)*.016;egg(head,'#795c4c',xx,yy,surface(xx,yy)+.006,.005,.005,.004)}if(p.fishCheeks===3)egg(head,fi,x,y,z,.037,.056,.011)}
 const teethStart=head.children.length;
 if(p.fishTeeth){const z=surface(0,my)+.093,n=p.fishTeeth===1?2:6;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.026;mesh(head,new T.BoxGeometry(.023,.035,.018),'#fff9e8',x,my-.014,z-Math.abs(x)*.19)}}
 for(const child of head.children.slice(teethStart)){mouth.group.add(child);child.position.sub(mouth.group.position)}
 if(p.fishGlasses){for(const s of [-1,1]){const x=s*ex,z=surface(x,ey)+.151;if(p.fishGlasses===1)mesh(head,new T.TorusGeometry(eR*1.05,.009,8,32),ink,x,ey,z);else{const w=eR*1.04,h=eR*.78;tube(head,ink,[[x-w,ey-h,z],[x-w,ey+h,z],[x+w,ey+h,z],[x+w,ey-h,z],[x-w,ey-h,z]],.009);if(p.fishGlasses===3)egg(head,'#283a48',x,ey,z-.008,w,h,.012)}tube(head,ink,[[x+s*eR,ey,z],[s*rx,ey,.035],[s*rx*.9,ey,-.045]],.009)}tube(head,ink,[[-ex+eR,ey,rz+.15],[0,ey+.012,rz+.16],[ex-eR,ey,rz+.15]],.007)}
 if(p.fishHat){const hy=cy+ry*.86;if(p.fishHat===1){egg(head,sh,0,hy,0,rx*.74,.10,rz*.79);egg(head,sh,0,hy-.035,rz*.74,rx*.76,.022,rz*.53)}if(p.fishHat===2){egg(head,sh,0,hy+.035,0,rx*.73,.17,rz*.75);egg(head,'#ece7d8',0,hy+.19,0,.045,.045,.045);egg(head,sh,0,hy-.035,0,rx*.80,.035,rz*.80)}if(p.fishHat===3){const ring=mesh(head,new T.TorusGeometry(1,.095,10,48),sh,0,hy-.055,0);ring.rotation.x=Math.PI/2;ring.scale.set(rx*.77,rz*.77,.38)}}
 // A thick sculpted dorsal fin in the sagittal plane, with ribbing.
 if(p.fishFin!==3){
  const shape=new T.Shape(),top=cy+ry*.85,bottom=cy-ry*.7;
  shape.moveTo(-rz*.35,top);
  if(p.fishFin===1){for(let i=0;i<4;i++){const y=top-(top-bottom)*i/4;shape.lineTo(-rz*(1.45+i*.08),y-.07);shape.lineTo(-rz*.92,y-.14)}shape.lineTo(-rz*.25,bottom)}
  else if(p.fishFin===2){shape.bezierCurveTo(-rz*1.8,top-.05,-rz*2.05,bottom-.18,-rz*1.1,bottom-.28);shape.lineTo(-rz*.26,bottom)}
  else{shape.bezierCurveTo(-rz*1.65,top-.06,-rz*1.85,bottom+.05,-rz*.55,bottom);shape.lineTo(-rz*.25,bottom)}
  shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:4,steps:1,curveSegments:28});
  g.translate(0,0,-.0225);g.rotateY(-Math.PI/2);studioPigment(T,g,fi,(x,y,z)=>1+.08*Math.sin((y-top)*48+z*12)-.13*Math.max(0,Math.min(1,(-z/rz-.55)/1.25))+.04*Math.abs(x)/.04);
  const finMesh=tinted(mesh(head,g,fi));finMesh.scale.set(1,p.fishFinSize,p.fishFinSize);
 }
 // Torso connects the oversized fish head to the same hip and shoulder anchors.
 const bare=!look&&p.fishShirt===4,shirt=bare?sk:sh;
 const waistBelt=!look&&p.fishBelt,hemY=waistBelt?.105:-.105;
 const shirtProfile=bare?[[-.21,.22],[-.11,.31],[.2,.34],[.57,.35],[.8,.34],[.96,.25],[1.1,.135]]:[[hemY,.315],[hemY+.028,.329],[.30,.34],[.57,.35],[.80,.34],[.96,.25],[1.04,.16],[1.05,.135]];
 const torsoShell=lathe(torso,look?look.inner:shirt,look?[[.04,.27],[.35,.29],[.78,.30],[.95,.21],[1.05,.135]]:shirtProfile,.80);
 if(!bare)cloth(torsoShell,p.fishShirt===2?'poplin':'jersey',look?look.inner:shirt);
 // A rolled hem and an inward-turned neckline meet the underlying body, not a floating band.
 if(!look&&!bare){
  const seamColor=new T.Color(sh).multiplyScalar(.92).getHex();
  cloth(lathe(torso,seamColor,[[hemY-.007,.31],[hemY,.319],[hemY+.012,.326],[hemY+.025,.329]],.805),'jersey',seamColor);
  const collarColor=p.fishPattern===3?'#efe6c8':sh;
  cloth(lathe(torso,collarColor,[[1.016,.181],[1.035,.171],[1.052,.149],[1.049+.004,.126]],.82),'jersey',collarColor);
 }
 egg(torso,sk,0,1.08,.012,.145,.17,.113);
 if(!look&&!bare&&p.fishPattern===1)for(let i=0;i<3;i++)lathe(torso,'#efe6c8',[[.25+i*.14,.349],[.28+i*.14,.352]],.81);
 
 if(!look&&!bare&&p.fishPattern===2&&typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d');if(ctx){ctx.fillStyle='#fff7dc';ctx.font='bold 88px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.round(p.fishNumber)),64,67);const tex=new T.CanvasTexture(canvas);const material=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});ownedM.add(material);const g=new T.PlaneGeometry(.31,.31);ownedG.add(g);const n=new T.Mesh(g,material);n.position.set(0,.55,.286);torso.add(n);root.userData.fishNumberTexture=tex}}
 if(!look&&!bare&&[0,2].includes(p.fishShirt)){
  const frontProfile=smoothStudioProfile(shirtProfile),front=(x,y)=>studioGarmentFront(frontProfile,x,y,1,.80);
  const foldColor=new T.Color(sh).multiplyScalar(.91).getHex();
  for(const s of [-1,1]){const shape=new T.Shape();shape.moveTo(s*.035,1.036);shape.lineTo(s*.148,.996);shape.lineTo(s*.168,.917);shape.lineTo(s*.075,.861);shape.closePath();const g=new T.ShapeGeometry(shape,12),pos=g.attributes.position;for(let j=0;j<pos.count;j++)pos.setZ(j,front(pos.getX(j),pos.getY(j))+.009);g.computeVertexNormals();cloth(mesh(torso,g,sh),p.fishShirt===2?'poplin':'jersey',sh);tube(torso,foldColor,[[s*.148,.996,front(s*.148,.996)+.012],[s*.168,.917,front(s*.168,.917)+.012],[s*.075,.861,front(s*.075,.861)+.012]],.004)}
  const placket=p.fishShirt===2?[.89,.72,.55,.38]:[.89,.81,.73];tube(torso,foldColor,placket.map(y=>[0,y,front(0,y)+.008]),.008);
  for(const y of placket.slice(1))egg(torso,p.fishShirt===2?'#e8e4db':foldColor,0,y,front(0,y)+.016,.010,.010,.006)
 }
 cloth(lathe(torso,pa,[[-.27,.08],[-.22,.285],[-.09,.315],[.05,.315],[.113,.30]],.80),'wool',pa);
 if(p.fishBelt&&!look){lathe(torso,'#2d2e31',[[.025,.32],[.035,.332],[.092,.328],[.108,.319]],.83);mesh(torso,new T.BoxGeometry(.10,.073,.020),'#e3c76e',0,.066,.283);mesh(torso,new T.BoxGeometry(.06,.038,.025),'#3a3431',0,.066,.294)}
 else if(!look&&bare)cloth(lathe(torso,pa,[[.075,.309],[.095,.316],[.115,.303]],.81),'wool',pa);

 if(look){
  const style=look.style,fit=p.fishRunwayFit,wide=['volume','shoulder'].includes(style)?1.19:style==='slim'?.92:1,long=['trench','volume','slim'].includes(style)?-.37:-.08,trim=look.trim;
  const coatProfile=[[long,.34*wide],[long+.08,.37*wide],[.25,.37*wide],[.58,.39*wide],[.81,.40*wide],[.94,.30*wide],[1.04,.19],[1.055,.139]];
  const coat=lathe(torso,sh,coatProfile,.84);coat.scale.x=fit;const fabric=['tech','track'].includes(style)?'nylon':style==='resort'?'poplin':'wool';cloth(coat,fabric,sh);
  const profile=smoothStudioProfile(coatProfile),front=(x,y)=>studioGarmentFront(profile,x,y,fit,.84);
  // Densely subdivided lapels and lining follow the curved coat, including fit changes.
  const panel=(pts,c,z)=>{const shape=new T.Shape();pts.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();const raw=new T.ShapeGeometry(shape),src=raw.attributes.position,ix=raw.index,out=[],offset=Math.max(.003,z-.34+.005);
   const vertex=(i)=>[src.getX(i),src.getY(i)],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],emit=(a)=>{const x=a[0]*fit,y=a[1];out.push(x,y,front(x,y)+offset)};
   function triangle(a,b,c,d){if(!d){emit(a);emit(b);emit(c);return}const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);triangle(a,ab,ca,d-1);triangle(ab,b,bc,d-1);triangle(ca,bc,c,d-1);triangle(ab,bc,ca,d-1)}
   const count=ix?ix.count:src.count;for(let i=0;i<count;i+=3)triangle(vertex(ix?ix.getX(i):i),vertex(ix?ix.getX(i+1):i+1),vertex(ix?ix.getX(i+2):i+2),3);raw.dispose();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out,3));g.computeVertexNormals();return mesh(torso,g,c)};
  const onCoat=(x,y,lift=.008)=>[x*fit,y,front(x*fit,y)+lift];
  const stitch=(c,pts,r=.004,lift=.008)=>tube(torso,c,pts.map(([x,y])=>onCoat(x,y,lift)),r);
  const buttonAt=(c,x,y,rx,ry,rz,lift=.015)=>egg(torso,c,...onCoat(x,y,lift),rx,ry,rz);
  const z=.34;panel([[-.16,.95],[.16,.95],[.10,.62],[0,.42],[-.10,.62]],look.inner,z);
  if(['suit','slim','shoulder','trench','gala','volume'].includes(style)){
   for(const s of [-1,1])panel([[s*.16,1.0],[s*.28,.82],[s*.17,.77],[s*.22,.67],[s*.025,.42]],sh,z+.018);
   for(let i=0;i<3;i++)for(const s of [-1,1])buttonAt(trim,s*.075,.42-i*.12,.017,.017,.008,.021)
  }else{stitch(trim,[[0,.85],[0,.42],[0,.08]],.006,.010);for(const s of [-1,1]){panel([[s*.15,.33],[s*.27,.33],[s*.26,.20],[s*.15,.20]],sh,z+.006);stitch(trim,[[s*.15,.33],[s*.27,.33]],.004,.014)}}
  if(style==='trench'){const band=lathe(torso,trim,[[.09,.37*wide+.003],[.16,.37*wide+.004]],.844);band.scale.x=fit;}
  if(style==='gala')for(const s of [-1,1])for(let i=0;i<4;i++)stitch(trim,[[s*.24,.36+i*.09],[s*.16,.40+i*.09],[s*.11,.37+i*.09]],.004,.018);
  const accessory=p.fishRunwayDetail||({prep:2,resort:3,gala:4,tech:5}[style]||1);
  if(accessory===2)panel([[-.035,.92],[.035,.92],[.045,.55],[0,.48],[-.045,.55]],trim,z+.034);
  if(accessory===3){stitch(trim,[[-.13,.94],[0,.86],[.13,.94]],.030,.028);panel([[.025,.88],[.11,.88],[.08,.52],[.025,.63]],trim,z+.04)}
  if(accessory===4)buttonAt(trim,.21,.74,.029,.029,.012,.025);
  if(accessory===5){stitch(trim,[[-.18,.96],[0,.54],[.26,.10]],.017,.016);const bag=mesh(torso,new T.BoxGeometry(.19,.22,.075),trim,...onCoat(.23,.17,.047));bag.rotation.y=.12}
 }
 if(p.fishTail){const shape=new T.Shape();shape.moveTo(0,0);if(p.fishTail===1){shape.quadraticCurveTo(.23,.22,.29,0);shape.quadraticCurveTo(.23,-.22,0,0)}else if(p.fishTail===2){shape.lineTo(.30,.22);shape.lineTo(.23,0);shape.lineTo(.30,-.22);shape.closePath()}else{shape.bezierCurveTo(.16,.24,.39,.16,.34,0);shape.bezierCurveTo(.39,-.16,.16,-.24,0,0)}const g=new T.ExtrudeGeometry(shape,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});g.rotateY(Math.PI/2);studioPigment(T,g,fi,(x,y,z)=>1+.07*Math.cos(Math.atan2(y,-z)*20)-.12*Math.min(1,Math.abs(z)/.35));tinted(mesh(torso,g,fi,0,.15,-.23))}
 torso.scale.x=[1,.83,1.18,1.14][p.fishBuild];torso.scale.z=p.fishBuild===2?1.18:1;
 for(const a of arms){
  a.sleeve.clear();a.fore.clear();a.hand.clear();
  // Continuous surface replaces the separated sleeve and forearm shells.
  egg(a.hand,fi,0,-.018,0,.061,.073,.050);
  egg(a.hand,fi,0,.035,0,.09,.12,.045);
  for(let i=-1;i<=1;i++){const m=egg(a.hand,fi,i*.049,.11,0,.035,.079,.035);m.rotation.z=-i*.19;const shade=new T.Color(fi).multiplyScalar(.8).getHex();tube(a.hand,shade,[[i*.022,.025,.044],[i*.036,.074,.044],[i*.049,.115,.032]],.0028)}
 }
 for(const l of legs){l.thigh.clear();l.calf.clear();l.shoe.clear();
  egg(l.shoe,look?pa:(!look&&p.fishBottom?fi:pa),0,.014,0,.079,.068,.075);
  egg(l.shoe,look?look.trim:fi,0,-.02,.08,.13,.065,.205);
  if(!look)for(let i=-1;i<=1;i++)tube(l.shoe,new T.Color(fi).multiplyScalar(.76).getHex(),[[i*.035,.039,.035],[i*.044,.041,.13],[i*.048,.020,.233]],.0035);else{egg(l.shoe,new T.Color(look.trim).multiplyScalar(.55).getHex(),0,-.066,.085,.128,.020,.204);for(let j=0;j<3;j++)tube(l.shoe,pa,[[-.057,.037,.075+j*.033],[0,.043,.075+j*.033],[.057,.037,.075+j*.033]],.004)}
 }
 // Absolute transforms from neutral: repeated edits cannot accumulate drift.
 const bounded=(v,limit)=>Number.isFinite(v)?Math.max(-limit,Math.min(limit,v)):0;
 head.userData.fishFaceRig={apply(q){for(const eye of eyes){eye.group.rotation.z=eye.side*bounded(q.fishEyeTilt,.25);eye.group.position.z=eye.z+bounded(q.fishEyeDepth,.04)}mouth.group.rotation.z=bounded(q.fishMouthTilt,.25);mouth.group.position.z=mouth.z+bounded(q.fishMouthDepth,.04)}};
 head.userData.fishFaceRig.apply(p);
 root.userData.orSportStudio=true;root.userData.orSportFish=true;root.userData.orchidDispose=()=>{for(const g of ownedG)g.dispose();for(const m of ownedM)m.dispose();root.userData.fishNumberTexture?.dispose()};
 const wide=look&&['shoulder','volume'].includes(look.style),longSleeve=!!look,shortSleeve=!look&&!bare&&p.fishShirt!==3,armStart=wide?.15:longSleeve?.112:shortSleeve?.112:.078;
 const armRadii=longSleeve?[armStart,armStart*.96,armStart*.86,armStart*.82,armStart*.78,armStart*.75,armStart*.70,.064,.052]:shortSleeve?[armStart,armStart*.96,.102,.078,.072,.069,.064,.055,.049]:[.078,.077,.074,.071,.068,.065,.060,.054,.049];
 const legWide=look&&['volume','trench'].includes(look.style);
 installStudioLimbs(T,r,{shoulderSeat:Math.min(.29,.255*torso.scale.x*(look?p.fishRunwayFit:1)),armRadii,
 armPaint:(u,a)=>longSleeve?(u>.87&&u<.95?look.trim:['tech','track'].includes(look.style)&&Math.cos(a)>.985?look.trim:sh):shortSleeve&&u<.30?(u>.24?new T.Color(sh).multiplyScalar(.91).getHex():sh):fi,
 armFold:longSleeve?.003:0,armFabric:longSleeve&&['tech','track'].includes(look.style)?'nylon':longSleeve?'wool':'jersey',armSkin:!longSleeve,legFabric:look?'wool':'jersey',legRadii:[.145,.148,.130,legWide?.132:.109,legWide?.13:.109,.086,.064],
 legPaint:u=>!look&&p.fishBottom&&u>.54?fi:!look&&p.fishBottom&&u>.49?new T.Color(pa).multiplyScalar(.92).getHex():pa,legFold:look?.003:.001});
}
