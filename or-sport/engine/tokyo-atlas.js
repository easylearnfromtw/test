// Orthographic city map. Use the same east/south metre coordinates as play.
export function mountAtlas(canvas,button,select){
  let extent=44000,active=0,course,data,targets=[],base,scale,cx,cz;
  function paint(){
    if(canvas.hidden||!course)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const k=Math.min(2,devicePixelRatio||1);
    if(!base||base.width!==Math.round(w*k)||base.height!==Math.round(h*k)){
      base=document.createElement('canvas');
      canvas.width=base.width=Math.round(w*k);canvas.height=base.height=Math.round(h*k);
      const g=base.getContext('2d');
      g.scale(k,k);g.fillStyle='#0d2029';g.fillRect(0,0,w,h);
      cx=w/2;cz=h/2-9;
      scale=Math.min((w-20)/extent,(h-178)/(extent===44000?40000:15500));
      scale=Math.max(.001,scale);
      g.translate(cx,cz);g.scale(scale,scale);
      g.beginPath();g.rect(-22000,-20000,44000,40000);g.clip();
      g.fillStyle='#183540';g.fillRect(-22000,-20000,44000,40000);
      function line(p,i){
        g.moveTo(p[i],p[i+1]);
        for(let n=i+2;n<p.length;n+=2)g.lineTo(p[n],p[n+1]);
      }
      g.fillStyle='#29738a';
      for(const p of data.water){g.beginPath();line(p,0);g.fill()}
      for(const m of [false,true]){
        g.strokeStyle=m?'#74918f':'#486369';g.lineWidth=(m?.85:.5)/scale;g.beginPath();
        for(const p of data.roads)if((p[0]>=13)===m)line(p,1);
        g.stroke();
      }
      g.strokeStyle='#f9d376';g.lineWidth=3/scale;g.lineCap='round';g.beginPath();
      for(const hole of course.holes){g.moveTo(...hole.tee);g.lineTo(...hole.cup)}
      g.stroke();
    }
    const g=canvas.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);
    g.scale(k,k);g.font='bold 11px system-ui';g.textBaseline='middle';
    const km=extent===44000?5:2;
    g.fillStyle='#edf6db';g.fillRect(18,h-115,1000*km*scale,2);g.fillText(km+' km',18,h-126);
    g.fillText('N ↑',w-43,113);
    targets=course.holes.map(({tee,cup},i)=>({
      i,x:cx+(tee[0]+cup[0])*.5*scale,y:cz+(tee[1]+cup[1])*.5*scale
    }));
    g.textAlign='center';
    for(const a of targets){
      if(a.i===active)continue;
      const r=extent===44000?4:8;
      g.fillStyle='#d2e6eb';g.strokeStyle='#122f3d';g.lineWidth=1.4;
      g.beginPath();g.arc(a.x,a.y,r,0,7);g.fill();g.stroke();
      if(r===8){g.fillStyle='#173440';g.fillText(a.i+1,a.x,a.y)}
    }
    const p=targets[active],hue='#cfee95';
    g.lineWidth=2;g.strokeStyle=hue;g.fillStyle='#142e32';
    g.beginPath();g.arc(p.x,p.y,11,0,7);g.fill();g.stroke();
    g.fillStyle=hue;g.fillText(active+1,p.x,p.y);
    g.font='bold 12px system-ui';g.strokeStyle='#0c2027';g.lineWidth=4;
    const name=course.holes[active].name.split('・')[0];
    g.strokeText(name,p.x,p.y-22);g.fillText(name,p.x,p.y-22);
  }
  button.onclick=()=>{
    if(canvas.hidden){canvas.hidden=false;extent=44000}
    else if(extent===44000)extent=16300;
    else canvas.hidden=true;
    base=null;paint();
    button.textContent=canvas.hidden?'東京全圖':extent===44000?'放大市區':'回到街景';
  };
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    const near=targets.map(p=>({...p,d:Math.hypot(p.x-e.clientX+r.left,p.y-e.clientY+r.top)})).sort((a,b)=>a.d-b.d)[0];
    if(near&&near.d<25)select(near.i);
  };
  window.addEventListener('resize',paint);
  return {
    show(c,d,i){
      course=c;data=d;active=i;paint();
    },
    close(){
      canvas.hidden=true;button.textContent='東京全圖';
      course=data=base=null;targets=[];
    }
  };
}
