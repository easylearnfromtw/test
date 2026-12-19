import * as T from 'three';
import {clothMaterial,garmentShell} from './garment-mesh.js?v=original-2';
// OR SPORT refined character kit (v1) — shared ONLY by 作者、努力姐、張家豪、蔡嘉明、菜醫酥、張淑芬、韓月亮.
// One sculpted head surface drives everything: painted skin map, socketed eyeballs with real lids,
// ears, glasses, hair caps, masks and hoods are all placed on the same analytic surface.
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const G=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
const TAU=Math.PI*2;
export function rng(seed=1){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
const mats=new Map();
export function material(color,o={}){const k=color+'|'+JSON.stringify(o);if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,roughness:o.rough??.8,metalness:o.metal??0,side:o.side??T.DoubleSide,...(o.extra||{})}));return mats.get(k)}
export function addMesh(parent,geo,mat,name){const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;if(name)m.name=name;parent.add(m);return m}
export function ellipsoid(parent,color,x,y,z,rx,ry,rz,o){const m=addMesh(parent,unitSphere(),material(color,o));m.position.set(x,y,z);m.scale.set(rx,ry,rz);return m}
let _us=null;export function unitSphere(){return _us||(_us=new T.SphereGeometry(1,32,22))}

// ---------- geometry batch: many tapered strands/ribbons in one draw call ----------
export class Batch{
 constructor(){this.p=[];this.c=[];this.i=[]}
 vert(q,col){this.p.push(q.x,q.y,q.z);this.c.push(col.r,col.g,col.b);return this.p.length/3-1}
 // closed, capped tapered sweep. widthFn/depthFn(t) give half sizes; outward(p,dir) orients the flat side.
 sweep(points,{w=.005,d=null,taper=(t)=>1,color=0x222222,shade=null,seg=null,sides=8,outward=null,closed=false}={}){
  const curve=points.isCurve?points:new T.CatmullRomCurve3(points.map(q=>q.isVector3?q:V(...q)),closed,'centripetal');
  const N=seg||Math.max(8,Math.min(48,Math.round(curve.getLength()/.006))),S=sides,base=this.p.length/3,col=new T.Color(color),tmp=new T.Color();
  const fr=curve.computeFrenetFrames(N,closed),P=V();
  for(let i=0;i<=N;i++){const t=i/N;curve.getPointAt(t,P);const dir=fr.tangents[i];let nrm,bin;
   if(outward){nrm=outward(P,dir).clone();nrm.addScaledVector(dir,-nrm.dot(dir));if(nrm.lengthSq()<1e-8)nrm=fr.normals[i].clone();nrm.normalize();bin=V().crossVectors(dir,nrm).normalize()}else{nrm=fr.normals[i];bin=fr.binormals[i]}
   const k=taper(t),ww=Math.max(.00025,w*k),dd=Math.max(.0002,(d??w)*k);
   for(let j=0;j<=S;j++){const a=j/S*TAU;const q=P.clone().addScaledVector(bin,Math.cos(a)*ww).addScaledVector(nrm,Math.sin(a)*dd);
    tmp.copy(col);if(shade)shade(tmp,t,a);this.vert(q,tmp);
    if(i&&j){const k0=base+i*(S+1)+j;this.i.push(k0,k0-S-1,k0-1,k0-1,k0-S-1,k0-S-2)}}}
  if(!closed){const a=this.vert(curve.getPointAt(0),col),b=this.vert(curve.getPointAt(1),col);for(let j=0;j<S;j++){this.i.push(a,base+j+1,base+j);const e=base+N*(S+1)+j;this.i.push(b,e,e+1)}}
  return this}
 merge(geo,color,matrix){const g=geo.index?geo:geo;const pos=g.attributes.position,base=this.p.length/3,col=new T.Color(color),v=V();const colors=g.attributes.color;
  for(let k=0;k<pos.count;k++){v.set(pos.getX(k),pos.getY(k),pos.getZ(k));if(matrix)v.applyMatrix4(matrix);this.p.push(v.x,v.y,v.z);if(colors)this.c.push(colors.getX(k),colors.getY(k),colors.getZ(k));else this.c.push(col.r,col.g,col.b)}
  if(g.index)for(const k of g.index.array)this.i.push(base+k);else for(let k=0;k<pos.count;k++)this.i.push(base+k);return this}
 build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere();return g}
 mesh(parent,name,o={}){const m=new T.Mesh(this.build(),new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:o.rough??.7,metalness:o.metal??0,side:o.side??T.DoubleSide}));m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m}
}

// Sew along the same surface samples used by the cloth pattern. Short
// capped strokes remain visible at close range without a second solid shell.
export function sew(batch,points,{color=0xc9c9c9,spacing=.015,thread=.0012}={}){
 const curve=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)),false,'centripetal');
 const n=Math.max(1,Math.round(curve.getLength()/spacing));
 for(let i=0;i<n;i++)batch.sweep([curve.getPointAt((i+.19)/n),curve.getPointAt((i+.72)/n)],
  {w:thread,d:thread*.7,color,seg:2,sides:5});
}

const zipperTooth=new T.BoxGeometry(.011,.005,.004);
export function zipTeeth(batch,point,start,end,color,spacing=.013){
 const n=Math.ceil((end-start)/spacing),matrix=new T.Matrix4();
 for(let i=0;i<=n;i++){
  const y=start+(end-start)*i/n,q=point(y,0,.012);
  if(Array.isArray(q))batch.merge(zipperTooth,color,matrix.makeTranslation(q[0]+(i%2?1:-1)*.0024,q[1],q[2]));
  else batch.merge(zipperTooth,color,matrix.makeTranslation(q.x+(i%2?1:-1)*.0024,q.y,q.z));
 }
}

const buttonShape=new T.CylinderGeometry(1,1,.28,16,1).rotateX(Math.PI/2);
export function sewnButton(batch,point,color,thread,radius=.010){
 const p=point.isVector3?point:V(...point);
 batch.merge(buttonShape,color,new T.Matrix4().makeScale(radius,radius,radius).setPosition(p));
 for(const y of [-1,1]){
   const q=p.clone().add(V(0,y*radius*.21,radius*.16));
   batch.sweep([q.clone().add(V(-radius*.34,-radius*.11,0)),q.clone().add(V(radius*.34,radius*.11,0))],
     {w:radius*.12,color:thread,seg:3,sides:5});
 }
}

// ---------- the head surface ----------
const DEF={W:.25,Hu:.29,Hd:.30,Df:.245,Db:.26,yOff:0,zOff:0,
 jaw:.20,jawStart:-.15,fat:0,chinW:.55,crown:0,backBulge:.01,
 eyeX:.41,eyeY:.02,eyeSX:.17,eyeSY:.13,socket:.012,brow:.010,browY:.22,foreheadSlope:.03,
 nose:.026,noseY:-.33,noseW:.085,noseTip:.012,alae:.008,noseRoot:.4,
 mouthY:-.57,lip:.0055,lipW:.19,smile:0,muzzle:.010,chin:.010,chinY:-.86,
 cheekbone:.008,cheek:.006,nlf:0,bags:0,temple:.03,underJaw:0,neckFill:0};
export function headShape(spec){
 const f={...DEF,...spec};
 function shape(x,y,z,o={}){
  const up=y>0,ax=Math.abs(x);
  let X=x*f.W,Y=y*(up?f.Hu:f.Hd),Z=z*(z>0?f.Df:f.Db);
  // cranium: fuller occiput, slightly flatter top
  if(z<0)Z-=f.backBulge*G(0,y,0,.25,1,.45)*Math.abs(z);
  Y+=f.crown*Math.max(0,y)**3;
  // jaw taper and fat
  const low=smooth(f.jawStart,-1.0,y),fatBand=G(0,y,0,-.45,1,.42);
  X*=1-f.jaw*low*low+f.fat*fatBand;
  if(f.jawSq)X*=1-f.jawSq*Math.pow(smooth(f.jawSqY??-.5,-1,y),1.3);
  if(z>0){Z*=1+f.fat*.5*fatBand*z}
  // under-jaw / double chin volume
  if(y<-.55){const u=smooth(-.55,-1,y);Z+=f.underJaw*u*Math.max(0,z+.4);Y-=f.underJaw*.6*u*Math.max(0,z+.3)}
  X*=1-f.temple*G(0,y,0,.42,1,.2)*smooth(.3,.95,ax);
  if(z>0){
   const w=smooth(0,.5,z);let dz=0,dx=0;
   dz-=f.foreheadSlope*Math.max(0,y-.32)**1.4;
   dz+=f.brow*G(ax,y,.30,f.browY,.30,.085)*(1-.4*G(x,y,0,f.browY,.07,.1));
   if(!o.noSocket)dz-=f.socket*G(ax,y,f.eyeX,f.eyeY+(f.socketDy||0),f.eyeSX,f.eyeSY);
   // nose
   if(!o.flatNose){
    const top=f.eyeY+.13,t=clamp((top-y)/(top-f.noseY)),below=y<f.noseY-.04?Math.exp(-(((y-f.noseY+.04)/.045)**2)):1;
    const ridge=f.nose*(f.noseRoot+(1-f.noseRoot)*Math.pow(t,1.15))*Math.exp(-((x/(f.noseW*(.55+.65*t)))**2))*below*(y<top+.06?1:Math.exp(-(((y-top-.06)/.06)**2)));
    dz+=ridge+f.noseTip*G(x,y,0,f.noseY+.01,.085,.075)+f.alae*G(ax,y,.12,f.noseY-.035,.06,.05)-f.nose*.22*G(x,y,0,f.noseY-.11,.13,.035);
   }else{dz+=o.flatNose*G(x,y,0,f.noseY,.42,.30)+o.flatNose*.6*G(x,y,0,f.noseY+.2,.18,.25)}
   if(!o.noMouth){
    const mY=f.mouthY,curve=mY+f.smile*Math.min(1,(x/f.lipW)**2)*.05;
    dz+=f.muzzle*G(x,y,0,mY+.02,.36,.24);
    dz+=f.lip*G(x,y,0,mY+.04,f.lipW,.042)+f.lip*1.05*G(x,y,0,mY-.055,f.lipW*.82,.045);
    dz-=f.lip*.75*Math.exp(-(((y-curve)/.014)**2))*Math.exp(-((x/(f.lipW*1.12))**4));
    dz-=f.lip*.55*G(ax,y,f.lipW*1.08,curve,.035,.05);
    dz-=f.lip*.35*G(x,y,0,mY-.135,.14,.03);
   }else dz+=o.noMouth*G(x,y,0,f.mouthY,.35,.25);
   dz+=f.chin*G(x,y,0,f.chinY,.20,.11);
   dz+=f.cheekbone*G(ax,y,.52,f.eyeY-.14,.17,.14);
   dz+=f.cheek*G(ax,y,.40,-.36,.2,.19);
   if(f.nlf){const t=clamp((y-(f.noseY-.04))/((f.mouthY-.02)-(f.noseY-.04))),cx=.13+.13*t;dz-=f.nlf*Math.exp(-(((ax-cx)/.03)**2))*(y<f.noseY-.02&&y>f.mouthY-.06?1:0)*Math.sin(Math.PI*t)}
   if(f.bags)dz+=f.bags*G(ax,y,f.eyeX,f.eyeY-.16,.12,.035);
   if(f.templeHollow)dz-=f.templeHollow*G(ax,y,.80,.22,.16,.22);
   if(f.cheekHollow)dz-=f.cheekHollow*G(ax,y,.50,-.42,.14,.15);
   if(f.gonion){dz+=f.gonion*.5*G(ax,y,.70,-.62,.16,.12);dx+=f.gonion*G(ax,y,.80,-.60,.18,.13)}
   if(f.chinFwd)dz+=f.chinFwd*smooth(-.70,-.92,y)*Math.exp(-((x/.30)**2));
   if(f.philtrum)dz+=f.philtrum*(G(ax,y,.045,f.mouthY+.12,.022,.05)-.6*G(x,y,0,f.mouthY+.12,.025,.05));
   if(f.bow)dz+=f.bow*(G(ax,y,.065,f.mouthY+.045,.05,.025)-.7*G(x,y,0,f.mouthY+.05,.025,.02));
   if(f.tipSharp)dz+=f.tipSharp*(G(x,y,0,f.noseY+.015,.045,.045)-.5*G(x,y,0,f.noseY+.10,.06,.04));
   dx+=f.cheek*.7*G(ax,y,.55,-.35,.2,.2);
   Z+=dz*w;X+=Math.sign(x)*dx*w;
  }
  return V(X,Y+f.yOff,Z+f.zOff);
 }
 const dirFrom=(x,y,zs=1)=>{const z=Math.sqrt(Math.max(0,1-x*x-y*y))*zs;return V(x,y,z)};
 function at(d,o){return shape(d.x,d.y,d.z,o)}
 function normal(d,o){const a=Math.abs(d.x)<.9?V(1,0,0):V(0,1,0),t1=V().crossVectors(d,a).normalize(),t2=V().crossVectors(d,t1).normalize(),e=.004;
  const p1=at(d.clone().addScaledVector(t1,e).normalize(),o),p2=at(d.clone().addScaledVector(t1,-e).normalize(),o),p3=at(d.clone().addScaledVector(t2,e).normalize(),o),p4=at(d.clone().addScaledVector(t2,-e).normalize(),o);
  const n=V().crossVectors(p1.sub(p2),p3.sub(p4)).normalize();if(n.dot(d)<0)n.negate();return n}
 return {f,shape,at,normal,dirFrom,front:(x,y,o)=>at(dirFrom(x,y),o)};
}

// ---------- painter for the equirectangular skin map ----------
export function painter(W=2048,H=1024){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
 const toC=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const th=Math.acos(clamp(y,-1,1));let ph=Math.atan2(z,-x);if(ph<0)ph+=TAU;return [ph/TAU*W,th/Math.PI*H]};
 const F=(x,y)=>toC(x,y,Math.sqrt(Math.max(0,1-x*x-y*y)));
 const px=W/TAU;
 const api={cv,ctx,W,H,toC,F,px,
  path(pts){ctx.beginPath();pts.forEach(([x,y],i)=>{const [u,v]=F(x,y);i?ctx.lineTo(u,v):ctx.moveTo(u,v)})},
  soft(blur,color,draw){ctx.save();ctx.shadowColor=color;ctx.shadowBlur=blur;ctx.shadowOffsetX=W*2;ctx.translate(-W*2,0);ctx.fillStyle='#000';ctx.strokeStyle='#000';draw();ctx.restore()},
  blob(x,y,rx,ry,color,alpha){const [u,v]=F(x,y);ctx.save();ctx.translate(u,v);ctx.scale(rx*px,ry*px);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgba(color,alpha));g.addColorStop(1,rgba(color,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.restore()},
  // per-texel field on a low-res grid, upscaled smoothly: fn(dir)->[hex,alpha]
  field(fn,res=4,rows=[0,1]){const w=W/res|0,h=H/res|0,c=document.createElement('canvas');c.width=w;c.height=h;const x2=c.getContext('2d'),img=x2.createImageData(w,h),cc=new T.Color();
   for(let j=Math.floor(rows[0]*h);j<Math.ceil(rows[1]*h);j++){const th=(j+.5)/h*Math.PI,st=Math.sin(th),cy=Math.cos(th);for(let i=0;i<w;i++){const ph=(i+.5)/w*TAU;const r=fn(V(-Math.cos(ph)*st,cy,Math.sin(ph)*st),i,j);if(!r||r[1]<=0)continue;const k=(j*w+i)*4;const h2=r[0];img.data[k]=h2>>16&255;img.data[k+1]=h2>>8&255;img.data[k+2]=h2&255;img.data[k+3]=clamp(r[1])*255}}
   x2.putImageData(img,0,0);ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(c,0,0,W,H);ctx.restore()}
 };
 return api;
}
export const rgba=(hex,a)=>`rgba(${hex>>16&255},${hex>>8&255},${hex&255},${a})`;
const hexMix=(a,b,t)=>{const c=x=>[x>>16&255,x>>8&255,x&255],A=c(a),B=c(b);return A.map((v,i)=>Math.round(v+(B[i]-v)*t))};
export function paintSkin(P,{skin,seed=7,pores=5,mottle=6,warm=0xd88a7a,blush=.10,cool=0}){
 const {ctx,W,H}=P;ctx.fillStyle=rgba(skin,1);ctx.fillRect(0,0,W,H);
 const img=ctx.getImageData(0,0,W,H),d=img.data,r=rng(seed);
 for(let y=0;y<H;y++){const ry=y/H;for(let x=0;x<W;x++){const i=(y*W+x)*4,n=(r()-.5)*pores,m=mottle*(Math.sin(x*.031+Math.sin(y*.017)*2)*.5+Math.sin(y*.043+x*.011)*.5);d[i]+=n+m;d[i+1]+=n*.8+m*.75;d[i+2]+=n*.7+m*.6;}}
 ctx.putImageData(img,0,0);
 // warm cheeks, nose and ears; cooler jaw for males
 P.blob(.42,-.30,.24,.2,warm,blush);P.blob(-.42,-.30,.24,.2,warm,blush);P.blob(0,-.30,.09,.12,warm,blush*.8);
 if(cool)P.blob(0,-.72,.55,.28,0x6f7f8a,cool);
}
export function paintBrows(P,{x0=.12,x1=.50,y=.21,arch=.035,th=.035,color=0x2a2220,alpha=.85,count=150,seed=3,flat=0,tail=.6,lift=0}){
 const {ctx,px}=P,r=rng(seed);
 for(const s of [-1,1]){
  const at=t=>{const x=x0+(x1-x0)*t,yy=y+arch*Math.sin(Math.PI*Math.min(1,t*1.15))*(1-flat)+lift*t-.01*t*t;return [x,yy]};
  const thick=t=>th*(t<.25?.75+t:1.0-(t-.25)*tail);
  // soft base
  P.soft(px*.012,rgba(color,alpha*.35),()=>{ctx.beginPath();for(let i=0;i<=20;i++){const t=i/20,[x,yy]=at(t),[u,v]=P.F(s*x,yy+thick(t)*.45);i?ctx.lineTo(u,v):ctx.moveTo(u,v)}for(let i=20;i>=0;i--){const t=i/20,[x,yy]=at(t),[u,v]=P.F(s*x,yy-thick(t)*.55);ctx.lineTo(u,v)}ctx.closePath();ctx.fill()});
  ctx.lineCap='round';
  for(let k=0;k<count;k++){const t=r(),[x,yy]=at(t),o=(r()-.5)*thick(t),[u,v]=P.F(s*x,yy+o);
   const ang=t<.3?(-1.25+t*1.6):(-.2-.25*(t-.3)),len=px*(.022+.02*r())*(t<.3?.8:1.1);
   ctx.strokeStyle=rgba(color,alpha*(.35+.5*r()));ctx.lineWidth=Math.max(1,px*.0045*(.8+r()*.6));
   ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+Math.cos(ang)*len*s,v+Math.sin(ang)*len);ctx.stroke()}
 }
}
export function paintLips(P,{y=-.57,w=.17,up=.045,down=.055,color=0xb86a62,alpha=.75,smile=0,open=0,teeth=.6,line=0x6d3a36,gloss=.18}){
 const {ctx,px}=P,N=24;
 const uppr=[],lowr=[];
 for(let i=0;i<=N;i++){const t=i/N*2-1,x=t*w,c=y+smile*t*t*.05;
  const bow=up*(1-t*t)*(1-.35*Math.exp(-((t/.18)**2)))+up*.25*Math.exp(-(((Math.abs(t)-.3)/.15)**2));
  uppr.push([x,c+bow*(1-Math.abs(t)**3)]);lowr.push([x,c-down*(1-t*t)**.8])}
 P.soft(px*.008,rgba(color,alpha),()=>{P.path([...uppr,...lowr.slice().reverse()]);ctx.closePath();ctx.fill()});
 if(open>0){const ins=[];for(let i=0;i<=N;i++){const t=i/N*2-1;ins.push([t*w*.86,y+smile*t*t*.05+open*.35*(1-t*t)])}const inl=[];for(let i=N;i>=0;i--){const t=i/N*2-1;inl.push([t*w*.86,y+smile*t*t*.05-open*(1-t*t)**.9])}
  ctx.fillStyle=rgba(0x3a1a1c,1);P.path([...ins,...inl]);ctx.closePath();ctx.fill();
  ctx.save();P.path([...ins,...inl]);ctx.closePath();ctx.clip();ctx.fillStyle=rgba(0xf3ece2,1);const tt=[];for(let i=0;i<=N;i++){const t=i/N*2-1;tt.push([t*w*.75,y+smile*t*t*.05+open*.3*(1-t*t)])}for(let i=N;i>=0;i--){const t=i/N*2-1;tt.push([t*w*.75,y+smile*t*t*.05+open*(.3-teeth)*(1-t*t)])}P.path(tt);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.strokeStyle=rgba(line,.55);ctx.lineWidth=Math.max(1.2,px*.006);ctx.beginPath();for(let i=0;i<=N;i++){const t=i/N*2-1,[u,v]=P.F(t*w*1.02,y+smile*t*t*.05);i?ctx.lineTo(u,v):ctx.moveTo(u,v)}ctx.stroke();
 if(gloss)P.blob(0,y-down*.45,w*.35,down*.25,0xffffff,gloss);
}
export function paintEyeArea(P,{x=.41,y=.02,shadow=0x7a4c42,alpha=.16,crease=0,creaseColor=0x8a5a4d,liner=0}){
 for(const s of [-1,1]){P.blob(s*x,y+.02,.17,.12,shadow,alpha);P.blob(s*(x+.02),y-.11,.13,.05,shadow,alpha*.8)}
}
export function paintStubble(P,{mask,color=0x2c2624,density=.5,seed=11,shadow=.22,len=.010}){
 const {ctx,px}=P,r=rng(seed);
 P.field(d=>{if(d.z<.05)return null;const m=mask(d.x,d.y,d.z);return m>0?[0x5b5f66,m*shadow]:null},4,[.35,.95]);
 const n=Math.round(26000*density);ctx.lineCap='round';
 for(let k=0;k<n;k++){const x=(r()*2-1)*.95,y=-.15-r()*.85;if(x*x+y*y>.98)continue;const z=Math.sqrt(1-x*x-y*y),m=mask(x,y,z);if(r()>m)continue;const [u,v]=P.F(x,y);
  ctx.strokeStyle=rgba(color,.25+.45*r());ctx.lineWidth=Math.max(.8,px*.0025);const a=Math.PI*.5+(r()-.5)*.8+(x>0?-.25:.25);ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+Math.cos(a)*px*len*r(),v+Math.sin(a)*px*len*r());ctx.stroke()}
}
export function paintDots(P,{region,count=40,color=0x8a5a45,size=.006,alpha=.5,seed=5}){
 const r=rng(seed),{ctx,px}=P;for(let k=0;k<count;k++){const [x,y]=region(r);const [u,v]=P.F(x,y);ctx.fillStyle=rgba(color,alpha*(.5+.5*r()));ctx.beginPath();ctx.arc(u,v,Math.max(.8,px*size*(.5+r())),0,TAU);ctx.fill()}
}
export function paintHairline(P,{mask,color,alpha=.9,stipple=0,seed=9,res=2,rows=[0,1]}){
 const r=rng(seed);P.field(d=>{const m=mask(d);if(m<=0)return null;const a=alpha*smooth(0,.35,m)*(stipple?(1-stipple*r()):1);return [color,a]},res,rows);
}

// close-cropped hair painted as thousands of short strokes over a soft base
export function paintShortHair(P,{mask,color=0x2a2624,color2=0x77706a,count=60000,len=.012,base=.55,seed=21,grey=.25,width=.0028,dir=(d)=>[Math.sign(-d.z)*.25,1]}){
 const {ctx,px}=P,r=rng(seed);
 P.field(d=>{const m=mask(d);return m>0?[color,base*smooth(0,.6,m)]:null},2,[0,.9]);
 ctx.lineCap='round';
 for(let k=0;k<count;k++){const y=r()*2-1,a=r()*TAU,s=Math.sqrt(1-y*y),d=V(-Math.cos(a)*s,y,Math.sin(a)*s);const m=mask(d);if(m<=0||r()>m)continue;
  const [u,v]=P.toC(d.x,d.y,d.z),[du,dv]=dir(d),l=px*len*(.5+r()*.8),n=Math.hypot(du,dv)||1;
  ctx.strokeStyle=rgba(r()<grey?color2:color,(.35+.5*r())*Math.min(1,m*1.5));ctx.lineWidth=Math.max(.8,px*width*(.6+.6*r()));
  ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+du/n*l,v+dv/n*l);ctx.stroke()}
}

// ---------- subdivided two-layer patch that follows a curved surface ----------
// fn(u,v,offset) -> Vector3 on the garment; offset<0 gives the back layer.
export function surfacePatch(parent,fn,{nu=10,nv=16,color=0xffffff,thickness=.006,name='Surface patch',rough=.88,paint=null}={}){
 const pos=[],col=[],idx=[],c=new T.Color(color),n=(nu+1)*(nv+1),tc=new T.Color();
 for(let l=0;l<2;l++)for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=fn(i/nu,j/nv,l?-thickness:0);pos.push(q.x,q.y,q.z);tc.copy(paint?new T.Color(paint(i/nu,j/nv)):c).multiplyScalar(l?.62:1);col.push(tc.r,tc.g,tc.b)}
 const id=(l,i,j)=>l*n+j*(nu+1)+i;
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){idx.push(id(0,i,j),id(0,i+1,j),id(0,i+1,j+1),id(0,i,j),id(0,i+1,j+1),id(0,i,j+1),id(1,i,j),id(1,i+1,j+1),id(1,i+1,j),id(1,i,j),id(1,i,j+1),id(1,i+1,j+1))}
 const e=[];for(let i=0;i<nu;i++)e.push([i,0,i+1,0]);for(let j=0;j<nv;j++)e.push([nu,j,nu,j+1]);for(let i=nu;i>0;i--)e.push([i,nv,i-1,nv]);for(let j=nv;j>0;j--)e.push([0,j,0,j-1]);
 for(const [a,b,c2,d] of e)idx.push(id(0,a,b),id(1,a,b),id(1,c2,d),id(0,a,b),id(1,c2,d),id(0,c2,d));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 return addMesh(parent,g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:rough,side:T.DoubleSide}),name);
}

// paint a garmentShell / garmentLimb colour function into its UV space (sharp, non-stepped panels)
export function garmentMap(fn,yMin,yMax,{W=512,H=256,gap=0}={}){
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),img=x.createImageData(W,H);
 for(let j=0;j<H;j++){const u=1-(j+.5)/H,y=yMin+(yMax-yMin)*u;for(let i=0;i<W;i++){const v=(i+.5)/W,a=gap+(TAU-2*gap)*v,h=fn(y,a),k=(j*W+i)*4;img.data[k]=h>>16&255;img.data[k+1]=h>>8&255;img.data[k+2]=h&255;img.data[k+3]=255}}
 x.putImageData(img,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t;
}

// ---------- shoes: footprint-based sole + domed upper (ankle-origin, +z forward) ----------
export function shoe(g,o={}){
 const C={type:'sneaker',color:0xf2f2ee,sole:0xd9dcde,soleTop:null,lace:null,accent:null,len:.50,wid:.145,heel:-.14,bottom:-.095,soleH:.048,toeH:.075,instep:.15,collar:.15,rough:.6,shine:false,...o};
 const zc=C.heel+C.len*.47;
 const foot=(t,k=1)=>{const a=t*TAU,ca=Math.cos(a),sa=Math.sin(a),e=2/2.6;const front=ca>0;const L=(front?C.len*.53:C.len*.47)*k,Wd=C.wid*k*(front?1:.86)*(1+.06*Math.max(0,ca)*0);return [Math.sign(sa)*Math.abs(sa)**e*Wd*(front?1-.18*ca*ca*ca*ca:1),zc+Math.sign(ca)*Math.abs(ca)**e*L]};
 const pos=[],col=[],idx=[],cS=new T.Color(C.sole),cT=new T.Color(C.soleTop??C.sole),cU=new T.Color(C.color),N=64;
 const push=(x,y,z,c)=>{pos.push(x,y,z);col.push(c.r,c.g,c.b);return pos.length/3-1};
 // sole: bottom cap, wall (3 rings), top lip
 const y0=C.bottom,y1=C.bottom+C.soleH,rings=[[y0,.97,cS],[y0+.006,1,cS],[y1-.008,1,cT],[y1,.985,cT]],base=pos.length/3;
 for(const [y,k,c] of rings)for(let i=0;i<=N;i++){const [x,z]=foot(i/N,k);push(x,y-(z>zc+C.len*.38?.012*((z-zc-C.len*.38)/(C.len*.15)):0),z,c)}
 for(let r=1;r<rings.length;r++)for(let i=0;i<N;i++){const a=base+(r-1)*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,a+1,b+1,b)}
 const cb=push(0,y0,zc,cS);for(let i=0;i<N;i++)idx.push(cb,base+i+1,base+i);
 const ct=push(0,y1-.004,zc,cT);const tr=base+3*(N+1);for(let i=0;i<N;i++)idx.push(ct,tr+i,tr+i+1);
 // upper: dome over the footprint, lower at the toe, higher at instep/heel
 const M=14,ub=pos.length/3;
 for(let j=0;j<=M;j++){const s=j/M;for(let i=0;i<=N;i++){const t=i/N,a=t*TAU,ca=Math.cos(a);const [x,z]=foot(t,.965*(1-Math.pow(s,2.2)*.92));
  const top=ca>.2?C.toeH+(C.instep-C.toeH)*K2(1-(ca-.2)/.8):C.instep+(C.collar-C.instep)*Math.max(0,-ca);
  const y=y1-.004+top*Math.sin(s*Math.PI/2)*(1+(ca<-.3?.05*s:0));const cc=C.accent&&s<.22&&ca<.5?new T.Color(C.accent):cU;push(x*(1+.03*Math.sin(s*Math.PI)),y,z+(ca>0?.01*Math.sin(s*Math.PI):0),cc);
  if(j&&i){const a2=ub+j*(N+1)+i,b2=a2-1,c2=a2-N-1,e2=a2-N-2;idx.push(e2,c2,a2,e2,a2,b2)}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
 const m=addMesh(g,geo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:C.shine?.3:C.rough,metalness:0,side:T.DoubleSide}),'Refined '+C.type);
 const b=new Batch(),stitch=C.stitch??(C.shine?0x2a2a2e:0xbfc3c6);
 if(C.lace!=null){
  const holes=[];
  const ring=new T.TorusGeometry(.006,.0016,5,12).rotateX(-Math.PI/2);
  for(let k=0;k<5;k++){
   const z=zc+.014+k*.028,h=y1+C.instep*(.98-.075*k)-.005,w=C.wid*(.36-.024*k);
   holes.push([V(-w,h-.013,z),V(w,h-.013,z)]);
   for(const p of holes[k])b.merge(ring,C.shine?0x404044:stitch,new T.Matrix4().makeTranslation(p.x,p.y,p.z));
   if(!k)continue;
   for(const side of [0,1]){
    const a=holes[k-1][side],e=holes[k][1-side],mid=a.clone().lerp(e,.5).add(V(0,side?.018:.014,0));
    b.sweep([a,mid,e],{w:.0033,d:.0025,color:C.lace,sides:6,seg:7});
   }
  }
  ring.dispose();
 }
 // toe cap stitch / welt line
 const welt=Array.from({length:28},(_,i)=>{const t=.75+.5*i/27,[x,z]=foot(t%1,.985);return V(x,y1+.004,z)});
 b.sweep(welt,{w:.0020,color:stitch,sides:5});
 sew(b,welt.map(q=>q.clone().add(V(0,.002,0))),{color:C.shine?0x484548:0xd9d5c9,spacing:.013,thread:.0009});
 const pad=new T.BoxGeometry(C.wid*.85,.004,.010);
 for(let k=0;k<8;k++){
  const z=C.heel+.066+k*C.len*.099;
  for(const side of [-1,1])b.merge(pad,C.shine?0x292729:0xb2b5b6,
    new T.Matrix4().makeRotationY(side*.30).setPosition(side*C.wid*.47,y0-.001,z));
 }
 pad.dispose();
 if(C.type==='boot'){for(const s of [-1,1]){const pts=[];for(let k=0;k<=6;k++){const t=k/6;pts.push(V(s*C.wid*.86,y1+.05+.10*t,zc-.05+.02*t))}b.sweep(pts,{w:.022,d:.006,color:0x2b2b2f,sides:8,outward:()=>V(s,0,0)})}
  b.sweep([V(0,y1+C.collar+.002,C.heel+.04),V(0,y1+C.collar+.05,C.heel+.05)],{w:.008,d:.003,color:0x2b2b2f,sides:6})}
 if(C.type==='flat'){b.sweep([V(-.035,y1+C.toeH+.004,zc+.12),V(0,y1+C.toeH+.012,zc+.125),V(.035,y1+C.toeH+.004,zc+.12)],{w:.008,d:.005,color:C.trim??0xc8b8a2,sides:8})}
 if(b.p.length)b.mesh(g,'Shoe laces and stitching',{rough:.6});
 return m;
}
const K2=t=>{t=clamp(t);return t*t*(3-2*t)};

// ---------- limb-to-body joints ----------
// Sleeve path that starts inside the chest below the shoulder line and passes just under/outside
// the rig's shoulder pivot, so the sleeve top never humps above the garment's shoulder.
export function armPoints(a,body,{inX=.20,inY=.70,along=.13,drop=.05,out=.016}={}){
 const q=body.quaternion,s=a.s,root=V(s*inX,inY,0).applyQuaternion(q).add(body.position);
 const joint=a.sleeve.position,elbow=a.fore.position;
 const mid=joint.clone().lerp(elbow,along).add(V(s*out,-drop,0).applyQuaternion(q));
 return [root,mid,elbow,a.hand.position];
}
// Seat / crotch volume in torso space: fills the gap where both trouser legs leave the hips.
export function pelvis(torso,color,{w=1,d=1,top=-.14,bottom=-.43,name='Seat and crotch volume'}={}){
 const P=[[bottom,.200,.150],[bottom+.05,.248,.184],[bottom+.12,.278,.203],[bottom+.20,.288,.210],[top,.288,.210]];
 return garmentShell(torso,name,P.map(([y,rx,rz])=>[y,rx*w,rz*d,0]),()=>color,{thickness:.010,rows:20,cols:72,fold:.003});
}

// ---------- head mesh ----------
const warp=(t,A,c)=>t-(A/TAU)*(Math.sin(TAU*(t-c))+Math.sin(TAU*c));
export function headMesh(head,H,{texture,NU=208,NV=150,lidColor=null,name='Refined sculpted head'}){
 const pos=[],uv=[],idx=[];
 for(let j=0;j<=NV;j++){const v=warp(j/NV,.45,.56),th=v*Math.PI;for(let i=0;i<=NU;i++){const u=warp(i/NU,.55,.25),ph=u*TAU;const d=V(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));const q=H.at(d);pos.push(q.x,q.y,q.z);uv.push(u,1-v);if(i&&j){const a=j*(NU+1)+i,b=a-1,c=a-NU-1,e=a-NU-2;idx.push(e,b,a,e,a,c)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 // weld seam normals
 const n=g.attributes.normal;for(let j=0;j<=NV;j++){const a=j*(NU+1),b=a+NU;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}
 for(const j of [0,NV]){let x=0,y=0,z=0;for(let i=0;i<=NU;i++){const k=j*(NU+1)+i;x+=n.getX(k);y+=n.getY(k);z+=n.getZ(k)}const l=Math.hypot(x,y,z)||1;for(let i=0;i<=NU;i++)n.setXYZ(j*(NU+1)+i,x/l,y/l,z/l)}
 g.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({color:0xffffff,map:texture,roughness:.6,metalness:0,side:T.FrontSide});
 return addMesh(head,g,mat,name);
}
export function skinTexture(P){const t=new T.CanvasTexture(P.cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t}

// ---------- eyes with real lids ----------
function lidAngles(yEdge,xc){const a=Math.atan2(Math.abs(yEdge),Math.sqrt(1-yEdge*yEdge)-Math.sqrt(1-xc*xc));const c=-Math.sqrt(1-xc*xc)*Math.sin(a);return [a,Math.acos(clamp(c,-1,1))]}
export function addEyes(head,H,E){
 const o={r:.036,sx:1.25,open:.42,lower:-.52,corner:.86,depth:.72,tilt:.06,iris:0x4a3226,irisR:.50,lid:0xc99580,lower2:null,lash:0x161212,lashW:.0024,lashOuter:1.8,crease:0,creaseColor:0xa87563,sclera:0xf3ede8,gaze:.04,lowerLine:0xb98478,yaw:.35,...E};
 const H0=H.f,eyes=[];
 for(const s of [-1,1]){
  const d=H.dirFrom(s*H0.eyeX,H0.eyeY),S0=H.at(d,{noSocket:true}),n=H.normal(d,{noSocket:true});
  const look=V(0,0,1).lerp(n,o.yaw).normalize();
  const g=new T.Group();g.name='Refined eye '+s;head.add(g);
  g.position.copy(S0).addScaledVector(n,-o.depth*o.r);
  g.quaternion.setFromUnitVectors(V(0,0,1),look);g.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),s*o.tilt));
  g.scale.set(o.sx,1,1);
  const r=o.r;
  const eyeGeo=new T.SphereGeometry(r,40,28),ep=eyeGeo.attributes.position,eyeColors=new Float32Array(ep.count*3);
  const white=new T.Color(o.sclera),corner=new T.Color(0xb3847a),ec=new T.Color();
  for(let k=0;k<ep.count;k++){
   const sideways=Math.abs(ep.getX(k)/r),upper=Math.max(0,ep.getY(k)/r);
   ec.copy(white).lerp(corner,.32*smooth(.35,.97,sideways)).multiplyScalar(1-.11*upper);
   ec.toArray(eyeColors,k*3);
  }
  eyeGeo.setAttribute('color',new T.BufferAttribute(eyeColors,3));
  addMesh(g,eyeGeo,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.29,clearcoat:.31,clearcoatRoughness:.23}),'Eyeball');
  // round iris/pupil caps pre-compressed so they stay circular after the almond x-scale
  const cap=(rad,th,color,rough,name,off=0)=>{const gg=new T.SphereGeometry(rad,40,10,0,TAU,0,th);gg.rotateX(Math.PI/2);const p=gg.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k)/o.sx,y=p.getY(k);p.setXYZ(k,x,y,Math.sqrt(Math.max(0,rad*rad-x*x-y*y)))}gg.computeVertexNormals();const m=addMesh(g,gg,new T.MeshStandardMaterial({color,roughness:rough,metalness:0}),name);m.rotation.y=-s*o.gaze/o.sx;return m};
  const ir=cap(r*1.004,o.irisR,o.iris,.22,'Iris');
  // limbal ring + inner iris pattern as vertex colors
  {const gg=ir.geometry,p=gg.attributes.position,c=new Float32Array(p.count*3),base=new T.Color(o.iris),dark=base.clone().multiplyScalar(.35),light=base.clone().lerp(new T.Color(0xffffff),.12);for(let k=0;k<p.count;k++){const rr=Math.hypot(p.getX(k)*o.sx,p.getY(k))/(r*Math.sin(o.irisR)),ang=Math.atan2(p.getY(k),p.getX(k));const cc=base.clone().lerp(light,.5*(1+Math.sin(ang*23))*.5*smooth(.35,.8,rr)).lerp(dark,smooth(.78,1,rr));c.set([cc.r,cc.g,cc.b],k*3)}gg.setAttribute('color',new T.BufferAttribute(c,3));ir.material.vertexColors=true;ir.material.color.setHex(0xffffff)}
  cap(r*1.006,o.irisR*.42,0x070606,.18,'Pupil');
  for(const [x,y,w,tint] of [[-.21,.25,.072,0xfff5eb],[.14,-.09,.035,0xc4deef]]){
   const hl=new T.Mesh(unitSphere(),material(tint,{rough:.22,extra:{emissive:tint,emissiveIntensity:.32}}));
   hl.scale.set(r*w/o.sx,r*w,r*.024);hl.position.set(x*r/o.sx,y*r,r*.96);g.add(hl);hl.name='Eye catchlight';
  }
  // lids
  const [a1,t1]=lidAngles(o.open,o.corner),[a2,t2]=lidAngles(o.lower,o.corner);
  const ru=r*1.085,rl=r*1.06;
  const ug=new T.SphereGeometry(ru,48,24,0,TAU,0,t1);ug.rotateX(-a1);addMesh(g,ug,material(o.lid,{rough:.55}),'Upper eyelid');
  const lg=new T.SphereGeometry(rl,48,18,0,TAU,0,t2);lg.rotateX(Math.PI+a2);addMesh(g,lg,material(o.lower2??o.lid,{rough:.55}),'Lower eyelid');
  // lash line along upper lid margin, waterline along lower lid
  const edge=(R,axis,th,keep)=>{const C=axis.clone().multiplyScalar(R*Math.cos(th)),e1=V(1,0,0),e2=V().crossVectors(axis,e1).normalize(),pts=[];for(let k=0;k<=80;k++){const ps=k/80*TAU,q=C.clone().addScaledVector(e1,R*Math.sin(th)*Math.cos(ps)).addScaledVector(e2,R*Math.sin(th)*Math.sin(ps));if(keep(q))pts.push(q)}pts.sort((p,q)=>p.x-q.x);return pts};
  const ax1=V(0,Math.cos(a1),-Math.sin(a1)),ax2=V(0,-Math.cos(a2),-Math.sin(a2));
  const up=edge(ru*1.004,ax1,t1,q=>q.z>0&&Math.abs(q.x)<r*o.corner*1.04);
  const b=new Batch();
  if(up.length>3)b.sweep(up,{w:o.lashW,d:o.lashW*.7,color:o.lash,taper:t=>{const outer=s>0?t:1-t;return .55+.45*Math.sin(Math.PI*clamp(t*1.1-.05))+(o.lashOuter-1)*smooth(.6,1,outer)*.6},outward:()=>V(0,1,1)});
  const lo=edge(rl*1.004,ax2,t2,q=>q.z>0&&Math.abs(q.x)<r*o.corner);
  if(lo.length>3)b.sweep(lo,{w:o.lashW*.42,d:o.lashW*.3,color:o.lowerLine,taper:t=>.4+.6*Math.sin(Math.PI*t)});
  if(o.crease){const cr=edge(ru*1.01,ax1,t1-o.crease,q=>q.z>0&&Math.abs(q.x)<r*o.corner*.95);if(cr.length>3)b.sweep(cr,{w:.0011,color:o.creaseColor,taper:t=>Math.sin(Math.PI*t)})}
  if(o.lashes){const edge2=up.slice().sort((p,q)=>p.x-q.x),n=o.lashes;for(let k=0;k<n;k++){const t=(k+.5)/n,i=Math.min(edge2.length-2,Math.floor(t*(edge2.length-1))),f2=t*(edge2.length-1)-i,p=edge2[i].clone().lerp(edge2[i+1],f2);const outer=s>0?t:1-t,len=r*(o.lashLen??.16)*(.55+.45*Math.sin(Math.PI*t)+.5*outer),dir=V(p.x*.4/r*.05,.18,1).normalize();
   const a=p.clone(),b2=p.clone().addScaledVector(dir,len*.6).add(V(0,len*.10,0)),c=p.clone().addScaledVector(dir,len).add(V(p.x*.10,len*.32,-len*.10));b.sweep([a,b2,c],{w:r*.016,d:r*.011,color:o.lash,sides:3,taper:t=>1-.85*t})}}
  if(o.caruncle){const inner=up.slice().sort((p,q)=>p.x-q.x)[s>0?0:up.length-1];if(inner)b.merge(new T.SphereGeometry(r*.12,10,8),0xc98a86,new T.Matrix4().makeTranslation(inner.x*.98,inner.y-r*.17,inner.z-r*.04))}
  b.mesh(g,'Lash line and lid margins',{rough:.6});
  eyes.push(g);
 }
 return eyes;
}

// ---------- ears ----------
export function addEars(head,H,E={}){
 const o={y:-.10,z:-.10,h:.072,w:.044,t:.018,flare:.35,tilt:.12,color:0xd2a08a,inner:null,...E};
 let geo=new T.SphereGeometry(1,40,32);const p=geo.attributes.position;
 for(let k=0;k<p.count;k++){let a=p.getX(k),b=p.getY(k),c=p.getZ(k);
  const lobe=b<-.35?1-.35*smooth(-.35,-1,b):1;
  let X=a*o.t,Y=b*o.h,Z=c*o.w*lobe*(b>0?1:.92);
  if(a>0){const bowl=G(b,c,-.05,.08,.55,.55);X-=o.t*1.35*bowl*a;X+=o.t*.35*G(b,c,.05,-.05,.25,.15)*a}
  p.setXYZ(k,X,Y,Z)}
 geo.computeVertexNormals();
 const ears=[];
 for(const s of [-1,1]){const d=V(s,o.y,o.z).normalize(),q=H.at(d);const m=addMesh(head,geo,material(o.color,{rough:.62}),'Refined ear');m.position.copy(q).addScaledVector(V(s,0,0),-o.t*.4);m.scale.x=s;m.rotation.set(0,-s*o.flare,s*o.tilt);ears.push({mesh:m,top:q.clone().add(V(s*o.t*.6,o.h*.82,0)),pos:q});}
 return ears;
}

// ---------- glasses ----------
export function addGlasses(head,H,ears,o){
 const C={shape:'round',w:.056,h:.046,sq:2.4,r:.0042,color:0x18181c,gap:.018,wrap:.9,metal:0,lens:.10,lensColor:0xdde8ef,bridge:.012,dy:0,brow:0,thick:1,...o};
 const f=H.f,eye=H.front(f.eyeX,f.eyeY,{noSocket:true}),cx=Math.abs(eye.x)+ (C.dx||0),cy=eye.y+C.dy;
 const loop=(s,k=1)=>{const pts=[];for(let i=0;i<64;i++){const a=i/64*TAU,ca=Math.cos(a),sa=Math.sin(a);const e=2/C.sq;let x=Math.sign(ca)*Math.abs(ca)**e*C.w*k,y=Math.sign(sa)*Math.abs(sa)**e*C.h*k;if(C.taper&&y<0)x*=1-C.taper*(-y/C.h)*Math.abs(ca);if(C.browBar&&y>0)y+=C.browBar*Math.abs(ca)**4*0;pts.push([s*cx+x,cy+y])}return pts};
 // front surface: z(X)=z0-wrap*X^2, z0 clears the face along both rims
 let z0=-1;for(const s of [-1,1])for(const [x,y] of loop(s,1.02)){const d=nearestDir(H,x,y);const q=H.at(d);z0=Math.max(z0,q.z+C.wrap*x*x+C.gap)}
 const Z=x=>z0-C.wrap*x*x;
 const b=new Batch(),col=C.color;
 const rims=[];for(const s of [-1,1]){const pts=loop(s).map(([x,y])=>V(x,y,Z(x)));rims.push(pts);b.sweep(pts,{w:C.r*(C.rimW||1),d:C.r*C.thick,color:col,closed:true,seg:96,sides:8,outward:()=>V(0,0,1)})}
 // bridge
 const by=cy+C.h*(C.bridgeY??.38),bx=cx-C.w*.97;b.sweep([V(-bx,by,Z(bx)),V(-bx*.45,by+.005,Z(bx*.45)+.003),V(0,by+.007,Z(0)+.004),V(bx*.45,by+.005,Z(bx*.45)+.003),V(bx,by,Z(bx))],{w:C.r*.8,d:C.r*.9,color:col,sides:8});
 // nose pads
 if(C.metal)for(const s of [-1,1]){const q=H.front(s*.075,f.eyeY-.09);ellipsoid(head,0xb9b3a6,q.x+s*.003,q.y,q.z+.002,.0028,.0045,.0016,{rough:.25,metal:.6})}
 // temples back to the ears
 for(const s of [-1,1]){const ex=s*(cx+C.w*.98),ey=cy+C.h*.45,start=V(ex,ey,Z(ex));const side=H.at(V(s,(ey-f.yOff)/f.Hu*0+.05,.35).normalize());const ear=ears?ears[(s+1)/2].top:H.at(V(s,-.02,-.1).normalize());
  const sideX=s*(Math.abs(H.at(V(s,ey/f.Hu,0).normalize()).x)+.012);
  const pts=[start,V(ex+s*.006,ey,Z(ex)-.02),V(sideX,ey-.004,start.z*.45),V(sideX,ear.y+.004,ear.z+.012),V(sideX-s*.004,ear.y-.006,ear.z-.02),V(sideX-s*.012,ear.y-.04,ear.z-.04)];
  b.sweep(pts,{w:C.r*.55,d:C.r*1.15,color:col,sides:6,outward:()=>V(s,0,0)})}
 const m=b.mesh(head,'Refined glasses frame',{rough:C.metal?.25:.35,metal:C.metal});
 const hinges=new Batch();
 for(const s of [-1,1]){
  const a=s*(cx+C.w*.94),p=V(a,cy+C.h*.42,Z(a)+C.r*.91);
  sewnButton(hinges,p,C.metal?0xb7b7be:0x8b8078,0x4a4850,C.r*.36);
 }
 hinges.mesh(head,'Glasses hinge screws',{rough:.37,metal:.4});
 if(C.lens>0){
  const lens=new T.MeshPhysicalMaterial({color:C.lensColor,transparent:true,opacity:C.lens,
    roughness:.19,clearcoat:.48,clearcoatRoughness:.19,depthWrite:false,side:T.DoubleSide});
  for(const pts of rims){
   const cxx=pts.reduce((a,q)=>a+q.x,0)/pts.length,cyy=pts.reduce((a,q)=>a+q.y,0)/pts.length;
   const pos=[cxx,cyy,Z(cxx)+.0014],ix=[],n=pts.length;
   for(let ring=1;ring<=3;ring++){
    const t=ring/3;
    for(const q of pts){const x=T.MathUtils.lerp(cxx,q.x,t);pos.push(x,T.MathUtils.lerp(cyy,q.y,t),Z(x)+.0028*(1-t*t)-.0014);}
    for(let i=0;i<n;i++){
     const a=1+(ring-1)*n+i,b=1+(ring-1)*n+(i+1)%n;
     if(ring===1)ix.push(0,a,b);else ix.push(a-n,a,b,a-n,b,b-n);
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setIndex(ix);g.computeVertexNormals();const lm=new T.Mesh(g,lens);
   lm.name='Curved inset eyeglass lens';lm.renderOrder=3;head.add(lm);
  }
 }
 return m;
}
export function nearestDir(H,x,y){ // direction whose front surface point has head-space (x,y)
 const f=H.f;let dx=x/f.W,dy=(y-f.yOff)/(y>f.yOff?f.Hu:f.Hd);for(let k=0;k<6;k++){const d=H.dirFrom(clamp(dx,-.98,.98),clamp(dy,-.98,.98));const q=H.at(d);dx+=(x-q.x)/f.W*.8;dy+=(y-q.y)/f.Hu*.8;const l=dx*dx+dy*dy;if(l>.97){const s=Math.sqrt(.97/l);dx*=s;dy*=s}}return H.dirFrom(clamp(dx,-.98,.98),clamp(dy,-.98,.98))}

// ---------- hair cap (offset shell following the scalp) ----------
export function hairCap(head,H,o){
 const C={NU:180,NV:120,base:-.0025,color:0x1f1b1c,color2:0x3a3233,groove:.0016,freq:90,flow:d=>Math.atan2(d.x,-d.z),rough:.62,name:'Refined hair cap',...o};
 const pos=[],col=[],idx=[],keep=[],c1=new T.Color(C.color),c2=new T.Color(C.color2),tc=new T.Color(),r=rng(C.seed||17);
 for(let j=0;j<=C.NV;j++){const th=j/C.NV*Math.PI;for(let i=0;i<=C.NU;i++){const ph=i/C.NU*TAU,d=V(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));
  const m=C.mask(d);keep.push(m>0);const q=H.at(d),n=H.normal(d);
  const fl=C.flow(d),g=C.groove*(Math.sin(fl*C.freq)+.45*Math.sin(fl*C.freq*2.3+1.7))*smooth(0,.3,m);
  const th2=C.base+(C.thick?C.thick(d,m):.02*m)+g;const p=q.addScaledVector(n,th2);if(C.shape)C.shape(p,d,m,n);pos.push(p.x,p.y,p.z);
  const streak=C.streak===0?r():.5+.5*Math.sin(fl*C.freq*.5+Math.sin(fl*13)*2);tc.copy(c1).lerp(c2,clamp((C.streak===0?.5*streak:.15+.55*streak*streak)+(C.tone?C.tone(d,m):0)));col.push(tc.r,tc.g,tc.b);
  if(i&&j){const a=j*(C.NU+1)+i,b=a-1,c=a-C.NU-1,e=a-C.NU-2;if(keep[a]||keep[b]||keep[c]||keep[e])idx.push(e,b,a,e,a,c)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const n=g.attributes.normal;for(let j=0;j<=C.NV;j++){const a=j*(C.NU+1),b=a+C.NU;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}
 {let x=0,y=0,z=0;for(let i=0;i<=C.NU;i++){x+=n.getX(i);y+=n.getY(i);z+=n.getZ(i)}const l=Math.hypot(x,y,z)||1;for(let i=0;i<=C.NU;i++)n.setXYZ(i,x/l,y/l,z/l)}
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:C.rough,metalness:0,side:T.DoubleSide}));m.name=C.name;m.castShadow=m.receiveShadow=true;head.add(m);return m;
}
// a point on/above the scalp from a direction (unit sphere) and lift in metres
export function scalp(H,x,y,z,lift=0){const d=V(x,y,z).normalize();return H.at(d).addScaledVector(H.normal(d),lift)}

// ---------- face mask that drapes over the nose ----------
export function faceMask(head,H,o){
 const C={top:-.10,bottom:-.99,side:.86,lift:.006,color:0x111317,NU:90,NV:60,tent:.75,...o};
 const pos=[],idx=[],uv=[];const f=H.f;
 function point(u,v,extra=0){
  const x=u*C.side,topY=C.top-.06*u*u-.05*Math.max(0,Math.abs(u)-.7)/.3,y=topY+(C.bottom-topY)*v;
  const zz=Math.sqrt(Math.max(.02,1-x*x-y*y)),d=V(x,y,zz).normalize();
  const flat=H.at(d,{flatNose:f.nose*C.tent,noMouth:f.lip*2});const real=H.at(d);const nn=H.normal(d,{flatNose:f.nose*C.tent,noMouth:f.lip*2});
  if(real.z+C.lift*.6>flat.z)flat.z=real.z+C.lift*.6;
  return flat.addScaledVector(nn,C.lift+extra);
 }
 for(let j=0;j<=C.NV;j++){const v=j/C.NV;for(let i=0;i<=C.NU;i++){const u=i/C.NU*2-1,q=point(u,v);
  pos.push(q.x,q.y,q.z);uv.push((u+1)/2,1-v);if(i&&j){const a=j*(C.NU+1)+i,b=a-1,c=a-C.NU-1,e=a-C.NU-2;idx.push(e,b,a,e,a,c)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=addMesh(head,g,clothMaterial('poplin',C.color,false),'Refined cloth face mask');
 // straps around the ears
 const b=new Batch();for(const s of [-1,1]){const a=H.at(V(s*C.side,C.top-.12,Math.sqrt(1-C.side*C.side)).normalize()),c=H.at(V(s*C.side,-.55,Math.sqrt(1-C.side*C.side)*.9).normalize());const ear=H.at(V(s,-.05,-.12).normalize());
  b.sweep([a,V(ear.x+s*.012,ear.y+.04,ear.z+.035),V(ear.x+s*.008,ear.y+.045,ear.z-.012),V(ear.x+s*.004,ear.y-.04,ear.z-.02),V(ear.x+s*.01,ear.y-.06,ear.z+.03),c],{w:.0022,color:C.strap||C.color,sides:6})}
 for(const v of [.032,.944]){
   const edge=Array.from({length:25},(_,i)=>point(i/12-1,v,.0018));
   b.sweep(edge,{w:.0019,d:.0012,color:C.binding??0x25292e,sides:6});
   sew(b,edge.map(p=>p.clone().add(V(0,0,.0011))),{color:0x382f31,thread:.00062,spacing:.009});
 }
 b.mesh(head,'Mask binding and ear loops');
 return {mesh:m,point:(u,v)=>point(u,v,.0015)};
}

// ---------- hood shell with a framed face opening ----------
export function hood(head,H,o){
 const C={color:0x202023,lining:null,inflate:.055,ox:.72,oy:.80,oyc:-.02,drop:.30,neckR:.20,NU:120,NV:80,rim:.016,rimColor:null,peak:.02,...o};
 const pos=[],idx=[],keep=[],col=[],uv=[],c1=new T.Color(C.color);
 const open=d=>{if(d.z<=0)return 1e9;return (d.x/C.ox)**2+((d.y-C.oyc)/C.oy)**2};
 const surf=(d)=>{const q=H.at(d,{noSocket:true}),n=H.normal(d);const infl=C.inflate*(1+.35*Math.max(0,-d.z)+.25*Math.max(0,d.y))+C.peak*Math.max(0,d.y)**4;q.addScaledVector(n,infl);
  if(d.y<-.25){const t=smooth(-.25,-1,d.y),r=Math.hypot(q.x,q.z)||1;const R=C.neckR+(C.shoulder||.06)*t;q.x=q.x*(1-t)+q.x/r*R*t;q.z=q.z*(1-t)+(q.z/r*R)*t-.02*t;q.y-=C.drop*t*t}
  return q};
 for(let j=0;j<=C.NV;j++){const th=j/C.NV*Math.PI;for(let i=0;i<=C.NU;i++){const ph=i/C.NU*TAU,d=V(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));const q=surf(d);
  const wr=.004*Math.sin(ph*9+th*3)*smooth(-.2,-.9,d.y);q.x+=wr;pos.push(q.x,q.y,q.z);uv.push(i/C.NU,j/C.NV);keep.push(open(d)>1);const tc=c1.clone().multiplyScalar(1-.08*Math.max(0,-d.z));col.push(tc.r,tc.g,tc.b);
  if(i&&j){const a=j*(C.NU+1)+i,b=a-1,c=a-C.NU-1,e=a-C.NU-2;if(keep[a]&&keep[b]&&keep[c]&&keep[e])idx.push(e,b,a,e,a,c)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.Mesh(g,clothMaterial(C.fabric??'fleece'));m.name='Refined hood shell';m.castShadow=m.receiveShadow=true;head.add(m);
 // thick rolled rim around the face opening (slightly outside the shell's cut line)
 const rim=[];for(let k=0;k<=120;k++){const a=k/120*TAU;let x=Math.sin(a)*C.ox*1.02,y=C.oyc+Math.cos(a)*C.oy*1.02;const l=x*x+y*y;if(l>.985){const s=Math.sqrt(.985/l);x*=s;y*=s}const d=V(x,y,Math.sqrt(Math.max(0,1-x*x-y*y)));const q=surf(d);rim.push(q)}
 const b=new Batch();b.sweep(rim,{w:C.rim,d:C.rim*.8,color:C.rimColor??C.color,closed:true,seg:160,sides:10});
 sew(b,rim.map(q=>q.clone().add(V(0,0,C.rim*.78))),{color:C.thread??C.rimColor??C.color,spacing:.016,thread:.0012});
 b.mesh(head,'Hood rolled rim',{rough:.92});
 return {mesh:m,surf,rim};
}
