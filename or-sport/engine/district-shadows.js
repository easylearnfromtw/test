import * as T from 'three';

// Extend the small, high-resolution shadow camera with a stable soft shadow
// on the ground. The grid origin moves by whole texels, never with aim.
export function districtShadows(field,kit,trees,mobile,landmarks){
  const side=mobile?512:1024,extent=768;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=side;
  const ctx=canvas.getContext('2d'),mask=new T.CanvasTexture(canvas);
  const centre=new T.Vector2(Infinity,Infinity);
  let lastWeather='';
  function focus(x,z,weather){
    const light=kit.light;
    if(!light||lastWeather===weather&&Math.hypot(x-centre.x,z-centre.y)<120)return;
    lastWeather=weather;
    centre.set(Math.round(x/96)*96,Math.round(z/96)*96);
    const x0=centre.x-extent/2,z0=centre.y-extent/2,r=side/extent;
    const dx=-light.x/Math.max(.24,light.y),dz=-light.z/Math.max(.24,light.y);
    ctx.setTransform(r,0,0,r,-x0*r,-z0*r);
    ctx.fillStyle='#fff';ctx.fillRect(x0,z0,extent,extent);
    const day=weather==='sun'||weather==='wind'||weather==='sunset';
    const shade=day?'#818181':'#c9c9c9';
    ctx.fillStyle=shade;ctx.lineWidth=1.7;ctx.strokeStyle=shade;
    const heightLimit=Math.min(105,130/Math.max(.01,Math.hypot(dx,dz)));
    const lots=field.blocks.range(x0-150,z0-150,x0+extent+150,z0+extent+150);
    for(const lot of lots){
      if(lot.rounded||lot.sign!=null||lot.x1-lot.x0<1||lot.z1-lot.z0<1)continue;
      const {p}=lot;
      const h=Math.min(heightLimit,lot.top-field.ground(lot.x0,lot.z0));
      if(h<1)continue;
      const sx=dx*h,sz=dz*h;
      ctx.beginPath();
      for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i]+sx,p[i+1]+sz);
      ctx.closePath();ctx.fill();
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        ctx.beginPath();ctx.moveTo(p[i],p[i+1]);ctx.lineTo(p[j],p[j+1]);
        ctx.lineTo(p[j]+sx,p[j+1]+sz);ctx.lineTo(p[i]+sx,p[i+1]+sz);
        ctx.closePath();ctx.fill();ctx.stroke();
      }
    }
    landmarks?.(ctx,dx,dz);
    ctx.globalCompositeOperation='darken';
    ctx.fillStyle=day?'#979797':'#d3d3d3';
    for(const {x,z,item,k:scale} of trees){
      if(x<x0-30||z<z0-30||x>x0+extent+30||z>z0+extent+30)continue;
      const k=scale??item[0].elements[5];
      ctx.beginPath();ctx.ellipse(x+5.8*k*dx,z+5.8*k*dz,3.1*k,2.55*k,Math.atan2(dz,dx),0,Math.PI*2);ctx.fill();
    }
    ctx.globalCompositeOperation='source-over';mask.needsUpdate=true;
  }
  return {focus,mask,centre,dispose(){mask.dispose()}};
}
