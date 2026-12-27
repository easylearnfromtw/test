
import * as T from 'three';
import {WORLD_SHAPES} from './golf-world-shapes.js?v=2';
const rad=Math.PI/180, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const vector=(lon,lat,r=1)=>new T.Vector3(r*Math.cos(lat*rad)*Math.cos(lon*rad),r*Math.sin(lat*rad),-r*Math.cos(lat*rad)*Math.sin(lon*rad));
export function createGolfGlobe(host,{regions,counts,onSelect}){
 const W=2048,H=1024,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d'),pick=document.createElement('canvas');pick.width=W;pick.height=H;
 const pc=pick.getContext('2d',{willReadFrequently:true});
 if(!ctx||!pc||typeof Path2D==='undefined')throw new Error('Globe canvas unavailable');
 const paths=WORLD_SHAPES.map(([id,d])=>[id,new Path2D(d)]),active=regions.filter(r=>counts.get(r.id)>0||r.planned?.length);
 const status=id=>counts.get(id)>0?'open':active.some(r=>r.id===id)?'planned':'closed';
 const codes=new Map(active.map((r,i)=>[r.id,i+1]));
 const transform=g=>g.setTransform(W/900,0,0,H/450,0,12.5*H/450);
 let selected=null;
 function paint(){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#163c51';ctx.fillRect(0,0,W,H);transform(ctx);
  ctx.lineWidth=.32;ctx.strokeStyle='#426273';
  for(let x=0;x<=900;x+=75){ctx.beginPath();ctx.moveTo(x,-12.5);ctx.lineTo(x,437.5);ctx.stroke()}
  for(let y=62.5;y<437;y+=75){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}
  for(const [id,p] of paths){if(codes.has(id))continue;ctx.fillStyle='#526b68';ctx.fill(p,'evenodd');ctx.strokeStyle='#294b53';ctx.lineWidth=.42;ctx.stroke(p)}
  for(const [id,p] of paths){if(!codes.has(id))continue;ctx.fillStyle=status(id)==='planned'?(id===selected?'#f0c68a':'#a77b47'):(id===selected?'#fff4b3':'#c5ed91');ctx.fill(p,'evenodd');ctx.strokeStyle=status(id)==='planned'?'#d6a663':'#e4f8bb';ctx.lineWidth=.65;ctx.stroke(p)}
 }
 transform(pc);for(const [id,p] of paths){const c=codes.get(id);if(!c)continue;pc.fillStyle='rgb('+c+',0,0)';pc.fill(p,'evenodd')}
 paint();
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.3,1.3,1.3,-1.3,.1,20);
 const sphere=new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshPhongMaterial({map:texture,shininess:9,specular:0x31495d}));scene.add(sphere,new T.AmbientLight(0xffffff,1.75));
 const sun=new T.DirectionalLight(0xf2f8ff,1.6);scene.add(sun);
 const atmosphere=new T.Mesh(new T.SphereGeometry(1.025,64,48),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,uniforms:{},vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n; varying vec3 v; void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(.29,.68,.9,a*.55);}'}));scene.add(atmosphere);
 renderer.domElement.className='gm-globe-canvas';renderer.domElement.setAttribute('aria-label','拖曳旋轉地球，點擊亮色區域或地區標記');host.append(renderer.domElement);
 const overlay=document.createElement('div');overlay.className='gm-globe-pins';host.append(overlay);
 const pins=regions.map(r=>{const available=status(r.id)!=='closed',node=document.createElement(available?'button':'span');node.className='gm-globe-pin '+status(r.id);node.textContent=r.name;if(available){node.type='button';node.setAttribute('aria-label',r.name+'，'+(counts.get(r.id)||0)+' 座已開放，'+(r.planned?.length||0)+' 座規劃中');node.setAttribute('aria-pressed','false');node.addEventListener('click',()=>onSelect(r.id))}else{node.title=r.name+' · 尚未開放'}overlay.append(node);return {r,node,position:vector(r.lon,r.lat,1.012)}});
 let lon=82,lat=23,zoom=1,visible=false,w=1,h=1;
 const normal=new T.Vector3(),ray=new T.Raycaster(),pointer=new T.Vector2();
 function render(){if(!visible||host.hidden||!host.clientWidth||!host.clientHeight)return;
  const width=host.clientWidth,height=host.clientHeight;if(width!==w||height!==h){w=width;h=height;renderer.setSize(w,h,false)}
  const half=1.24/zoom,aspect=w/h;camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();camera.position.copy(vector(lon,lat,4));camera.lookAt(0,0,0);camera.updateMatrixWorld();
  sun.position.copy(camera.position).add(new T.Vector3(0,2,1));renderer.render(scene,camera);
  normal.copy(camera.position).normalize();
  const visiblePins=[];
  for(const p of pins){
   const v=p.position.clone().project(camera),show=p.position.dot(normal)>.22&&Math.abs(v.x)<.96&&Math.abs(v.y)<.94;
   if(p.node.hidden===show)p.node.hidden=!show;
   if(show)visiblePins.push({p,ax:(v.x+1)*w*.5,ay:(1-v.y)*h*.5});
  }
  // Read the dimensions together before moving the labels. Reserve the
  // control strip as well, including after a resize or a globe rotation.
  const cw=controls.offsetWidth/2,ch=controls.offsetHeight/2;
  const used=[{x:controls.offsetLeft+cw,y:controls.offsetTop+ch,halfW:cw+3,halfH:ch+3}];
  for(const pin of visiblePins){
   pin.halfW=pin.p.node.offsetWidth*.5+3;
   pin.halfH=pin.p.node.offsetHeight*.5+3;
  }
  for(const {p,ax,ay,halfW,halfH} of visiblePins){
   let best=Infinity,x=ax,y=ay;
   // Try nearby rows and columns. The line stays anchored to the projected
   // coordinate even when nearby cities share almost the same screen pixel.
   for(let j=-6;j<=6;j++)for(let i=-3;i<=3;i++){
    const a=clamp(ax+i*(halfW+16),halfW,w-halfW),b=clamp(ay+j*halfH*2,halfH,h-halfH-24);
    const cost=(a-ax)**2+(b-ay)**2;
    if(cost>=best||used.some(q=>Math.abs(q.x-a)<q.halfW+halfW&&Math.abs(q.y-b)<q.halfH+halfH))continue;
    x=a;y=b;best=cost;
   }
   if(!Number.isFinite(best)){p.node.hidden=true;continue}
   used.push({x,y,halfW,halfH});
   p.node.style.left=x+'px';p.node.style.top=y+'px';
   p.node.style.setProperty('--length',Math.hypot(ax-x,ay-y)+'px');
   p.node.style.setProperty('--bearing',Math.atan2(ay-y,ax-x)+'rad');
  }
 }
 function pickRegion(e){const b=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(sphere)[0];if(!hit?.uv)return;const x=clamp(Math.floor(hit.uv.x*W),0,W-1),y=clamp(Math.floor((1-hit.uv.y)*H),0,H-1);const pixel=pc.getImageData(x,y,1,1).data;if(pixel[3]<200)return;const r=active[pixel[0]-1];if(r)onSelect(r.id)}
 const surface=renderer.domElement;let drag=null;
 surface.addEventListener('pointerdown',e=>{if(drag||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:false};surface.setPointerCapture(e.pointerId);surface.classList.add('dragging')});
 surface.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.lx,dy=e.clientY-drag.ly;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;if(drag.moved){lon=(lon-dx*180/Math.max(h,200)/zoom)%360;lat=clamp(lat+dy*180/Math.max(h,200)/zoom,-80,80);render()}drag.lx=e.clientX;drag.ly=e.clientY});
 surface.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const click=!drag.moved;drag=null;surface.classList.remove('dragging');if(click)pickRegion(e)});
 function cancel(e){if(drag?.id===e.pointerId){drag=null;surface.classList.remove('dragging')}}
 surface.addEventListener('pointercancel',cancel);surface.addEventListener('lostpointercapture',cancel);
 const controls=document.createElement('div');controls.className='gm-globe-controls';for(const [label,title,fn] of [['−','縮小',()=>{zoom=clamp(zoom/1.22,.85,2.3);render()}],['+','放大',()=>{zoom=clamp(zoom*1.22,.85,2.3);render()}],['↺','回到初始視角',()=>{lon=82;lat=23;zoom=1;render()}]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.title=title;b.setAttribute('aria-label',title);b.addEventListener('click',fn);controls.append(b)}host.append(controls);
 const hint=document.createElement('span');hint.className='gm-globe-hint';hint.textContent='拖曳旋轉 · 綠色已開放 · 琥珀色規劃中';host.append(hint);
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(render).observe(host);else addEventListener('resize',render);
 return {show(){visible=true;render()},hide(){visible=false},select(id){selected=id;for(const p of pins)if(status(p.r.id)!=='closed')p.node.setAttribute('aria-pressed',String(p.r.id===id));paint();texture.needsUpdate=true;render()},focus(id){const r=regions.find(r=>r.id===id);if(!r)return;lon=r.lon;lat=r.lat;render()}};
}
