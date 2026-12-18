/* True contour segments and safe, opposite-side floating swing meter. */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function meterPlacement(w,h,body,startX,blocks=[],layout='opposite'){
 // Golf live HUD: stable lower-right target, independent of the swipe origin.
 if(layout==='lower-right'&&w>=50&&h>=70&&body&&[body.left,body.right,body.top,body.bottom].every(Number.isFinite)){
  const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  const margin=12, gap=14, preferredWidth=Math.min(90,Math.max(54,(body.bottom-body.top)*.55),w*.27);
  for(const scale of [1,.9,.78]){
   const width=preferredWidth*scale,height=width*156/108;
   if(width<36||height>h-2*margin)continue;
   const minX=Math.max(margin,body.right+gap),maxX=w-width-margin;
   if(minX>maxX)continue;
   const x=clamp(w*.70-width/2,minX,maxX);
   const tops=[body.bottom-height*.68,h*.78-height/2,body.bottom-height,body.bottom-height*.4,body.top+8];
   for(const left of [x,minX,maxX])for(const y of tops){
    const top=clamp(y,margin,h-height-margin),rect={left,right:left+width,top,bottom:top+height};
    if(!hit(rect,body)&&!blocks.some(b=>hit(rect,b)))return {left,top,width,height,side:1};
   }
  }
  // Narrow viewports: retain a safe visible position when the right side cannot fit.
  return meterPlacement(w,h,body,0,blocks);
 }
 if(w<50||h<70||!body||![body.left,body.right,body.top,body.bottom].every(Number.isFinite))return null;
 const center=(body.left+body.right)/2,preferred=startX>=center?-1:1;
 const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 for(const side of [preferred,-preferred]){
  const room=side<0?body.left-12:w-body.right-12;
  const width=Math.min(90,room,Math.max(44,(body.bottom-body.top)*.55));
  if(width<36)continue;
  const height=Math.min(h-12,width*156/108),left=side<0?body.left-width-8:body.right+8;
  for(const centerY of [(body.top+body.bottom)/2,body.bottom-height/2,body.top+height/2]){
   const top=clamp(centerY-height/2,6,h-height-6),r={left,right:left+width,top,bottom:top+height};
   if(!hit(r,body)&&!blocks.some(b=>hit(r,b)))return {left,top,width,height,side};
  }
 }
 return null;
}
export function contours(sample,bounds,step=4,interval=1){
 const {x0,x1,z0,z1}=bounds,cols=Math.ceil((x1-x0)/step),rows=Math.ceil((z1-z0)/step),points=[];
 let min=Infinity,max=-Infinity;
 for(let iz=0;iz<=rows;iz++){const row=[];for(let ix=0;ix<=cols;ix++){const x=Math.min(x1,x0+ix*step),z=Math.min(z1,z0+iz*step),y=sample(x,z);row.push({x,z,y});if(Number.isFinite(y)){min=Math.min(min,y);max=Math.max(max,y)}}points.push(row)}
 if(!Number.isFinite(min)||!Number.isFinite(max)||interval<=0)return [];
 interval=Math.max(interval,(max-min)/60);const output=[];
 function triangle(a,b,c,level){
  const p=[];for(const [u,v] of [[a,b],[b,c],[c,a]]){if(!Number.isFinite(u.y)||!Number.isFinite(v.y)||(u.y<level)===(v.y<level))continue;const t=(level-u.y)/(v.y-u.y);p.push([u.x+(v.x-u.x)*t,u.z+(v.z-u.z)*t])}
  if(p.length===2&&Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])>1e-5)return p;
 }
 for(let l=Math.ceil(min/interval);l*interval<=max+1e-8;l++){const level=l*interval,segments=[];for(let iz=0;iz<rows;iz++)for(let ix=0;ix<cols;ix++){const a=points[iz][ix],b=points[iz][ix+1],c=points[iz+1][ix+1],d=points[iz+1][ix];for(const tri of [[a,b,c],[a,c,d]]){const s=triangle(...tri,level);if(s)segments.push(s)}}if(segments.length)output.push({level,major:l%5===0,segments})}
 return output;
}
