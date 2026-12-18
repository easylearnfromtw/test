// Orthographic survey in the east/south metre coordinates used by the game.
function reliefMap({nx,nz,heights},course){
  const raster=document.createElement('canvas');
  raster.width=nx+1;raster.height=nz+1;
  const g=raster.getContext('2d'),pixels=g.createImageData(nx+1,nz+1),rgba=pixels.data;
  const dx=course.width/nx,dz=course.depth/nz;
  for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){
    const n=z*(nx+1)+x,y=heights[n]/4;
    const west=heights[n-(x?1:0)],east=heights[n+(x<nx?1:0)];
    const north=heights[n-(z?nx+1:0)],south=heights[n+(z<nz?nx+1:0)];
    const slope=(east-west)/(8*dx)+(south-north)/(8*dz);
    const light=Math.min(1.58,Math.max(.53,1+.54*slope));
    const uplift=Math.min(1,Math.sqrt(Math.max(0,y)/2300));
    const sea=y<=.2;
    rgba[4*n]=sea?13:(32+72*uplift)*light;
    rgba[4*n+1]=sea?53:(71+37*uplift)*light;
    rgba[4*n+2]=sea?76:(65+17*uplift)*light;
    rgba[4*n+3]=255;
  }
  g.putImageData(pixels,0,0);return raster;
}

export function mountAtlas(canvas,button,select){
  let zoom=false,active=0,course,data,targets=[],base,raster,scale,cx,cz,mag=1,panX=0,panZ=0;
  const touches=new Map();
  let moved=false;
  function reset(){
    base=null;mag=1;panX=panZ=0;touches.clear();
  }
  function paint(){
    if(canvas.hidden||!course)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const k=Math.min(2,devicePixelRatio||1);
    if(!base||base.width!==Math.round(w*k)||base.height!==Math.round(h*k)){
      base=document.createElement('canvas');
      canvas.width=base.width=Math.round(w*k);canvas.height=base.height=Math.round(h*k);
      const g=base.getContext('2d');
      g.scale(k,k);g.fillStyle='#0d2029';g.fillRect(0,0,w,h);
      const points=course.holes.flatMap(h=>h.path),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
      const x0=Math.min(...xs),z0=Math.min(...zs),x1=Math.max(...xs),z1=Math.max(...zs);
      scale=mag*Math.max(.001,Math.min((w-26)/(zoom?x1-x0+900:course.width),
        (h-178)/(zoom?z1-z0+900:course.depth)));
      cx=w/2+panX-(zoom?(x0+x1)*.5*scale:0);
      cz=h/2-5+panZ-(zoom?(z0+z1)*.5*scale:0);
      g.translate(cx,cz);g.scale(scale,scale);
      const rect=[-course.width/2,-course.depth/2,course.width,course.depth];
      g.beginPath();g.rect(...rect);g.clip();
      raster??=reliefMap(data,course);g.drawImage(raster,...rect);
      function line(p,i){
        g.moveTo(p[i],p[i+1]);
        for(let n=i+2;n<p.length;n+=2)g.lineTo(p[n],p[n+1]);
      }
      g.fillStyle='#155677';
      for(const p of data.water){g.beginPath();line(p,0);g.fill()}
      for(const major of [false,true]){
        g.strokeStyle=major?'#a1b9af99':'#819f9954';g.lineWidth=(major?1:.52)/scale;g.beginPath();
        for(const p of data.roads)if((p[0]>=13)===major&&(scale>.035||p[0]>5))line(p,1);
        g.stroke();
      }
      g.lineJoin=g.lineCap='round';g.beginPath();
      for(const hole of course.holes)line(hole.path.flat(),0);
      g.strokeStyle='#14262a';g.lineWidth=5/scale;g.stroke();
      g.strokeStyle='#f9d376';g.lineWidth=2.6/scale;g.stroke();
    }
    const g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);
    g.scale(k,k);g.font='bold 11px system-ui';g.textBaseline='middle';
    const metres=[10000,5000,2000,1000,500,200,100,50,20,10].find(m=>m*scale<=110)||10;
    g.fillStyle='#edf6db';g.fillRect(18,h-105,metres*scale,2);
    g.fillText(metres>=1000?metres/1000+' km':metres+' m',18,h-116);
    g.fillText('N ↑',w-43,92);
    targets=course.holes.map((h,i)=>{
      const [x,z]=h.at(h.length*.5);
      return {i,x:cx+x*scale,y:cz+z*scale};
    });
    g.textAlign='center';
    const p=targets[active],hue='#dafa99',shown=[p];
    const near=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
    for(const a of targets){
      if(a.i===active)continue;
      const r=zoom&&shown.every(q=>near(q,a)>18)?8:3.3;
      g.fillStyle='#d2e6eb';g.strokeStyle='#122f3d';g.lineWidth=1.4;
      g.beginPath();g.arc(a.x,a.y,r,0,7);g.fill();g.stroke();
      if(r===8){shown.push(a);g.fillStyle='#173440';g.fillText(a.i+1,a.x,a.y)}
    }
    g.lineWidth=3;g.strokeStyle=hue;g.beginPath();
    for(const [x,z] of course.holes[active].path)g.lineTo(cx+x*scale,cz+z*scale);
    g.stroke();
    g.lineWidth=2;g.fillStyle='#142e32';
    g.beginPath();g.arc(p.x,p.y,11,0,7);g.fill();g.stroke();
    g.fillStyle=hue;g.fillText(active+1,p.x,p.y);
    g.font='bold 12px system-ui';g.strokeStyle='#0c2027';g.lineWidth=4;
    const name=course.holes[active].name.split(' → ').pop().split('・')[0];
    const margin=g.measureText(name).width/2+7,labelX=Math.max(margin,Math.min(p.x,w-margin));
    if(p.x>0&&p.x<w){g.strokeText(name,labelX,p.y-22);g.fillText(name,labelX,p.y-22)}
  }
  button.onclick=()=>{
    if(canvas.hidden){canvas.hidden=false;zoom=false}
    else if(!zoom)zoom=true;
    else canvas.hidden=true;
    reset();paint();
    button.textContent=canvas.hidden?'區域全圖':!zoom?'放大路線':'回到街景';
  };
  function enlarge(x,y,ratio){
    const m=Math.min(16,Math.max(1,mag*ratio)),r=m/mag;
    panX+=(x-cx)*(1-r);panZ+=(y-cz)*(1-r);mag=m;
  }
  function update(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const boundX=(mag-1)*w/2,boundY=(mag-1)*h/2;
    panX=Math.min(boundX,Math.max(-boundX,panX));panZ=Math.min(boundY,Math.max(-boundY,panZ));
    base=null;paint();
  }
  canvas.style.touchAction='none';
  canvas.onwheel=e=>{e.preventDefault();enlarge(e.offsetX,e.offsetY,Math.exp(-e.deltaY*.0015));update()};
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    moved=touches.size>0;
    touches.set(e.pointerId,[e.offsetX,e.offsetY]);
  };
  canvas.onpointermove=e=>{
    const old=touches.get(e.pointerId);
    if(!old)return;
    const dx=e.offsetX-old[0],dz=e.offsetY-old[1];
    if(!moved&&Math.hypot(dx,dz)<5)return;
    moved=true;
    if(touches.size===2){
      const [x,z]=[...touches.values()].find(q=>q!==old);
      enlarge((x+old[0])/2,(z+old[1])/2,Math.hypot(x-e.offsetX,z-e.offsetY)/Math.max(1,Math.hypot(x-old[0],z-old[1])));
    }
    touches.set(e.pointerId,[e.offsetX,e.offsetY]);
    panX+=dx/touches.size;panZ+=dz/touches.size;
    update();
  };
  canvas.onpointerup=canvas.onpointercancel=e=>touches.delete(e.pointerId);
  canvas.onclick=e=>{
    if(moved)return;
    const near=targets.map(p=>({...p,d:Math.hypot(p.x-e.offsetX,p.y-e.offsetY)})).sort((a,b)=>a.d-b.d)[0];
    if(near&&near.d<25)select(near.i);
  };
  window.addEventListener('resize',paint);
  return {
    show(c,d,i){
      if(c!==course){raster=null;reset()}
      course=c;data=d;active=i;
      const target=targets[i];
      if(mag>1&&target&&(target.x<25||target.x>canvas.clientWidth-25||target.y<100||target.y>canvas.clientHeight-100)){
        panX+=canvas.clientWidth/2-target.x;panZ+=canvas.clientHeight/2-target.y;update();
      }else paint();
    },
    close(){
      canvas.hidden=true;button.textContent='區域全圖';reset();
      course=data=raster=null;targets=[];
    }
  };
}
