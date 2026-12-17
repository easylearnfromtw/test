// Verify that a visible point inside a static city batch keeps that batch alive.
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const routines=['viewPoint','chunkVisible'].map(name=>{
 const start=source.indexOf('function '+name+'(');
 assert(start>=0);
 let level=1,end=source.indexOf('{',start)+1;
 while(level&&end<source.length){
  if(source[end]==='{')level++;
  if(source[end++]==='}')level--;
 }
 return source.slice(start,end);
});
const camera={x:13,y:4,z:23},canvas={height:720};
const visible=new Function('camera','canvas',routines.join('\n')+'\nreturn chunkVisible;')(camera,canvas);
let seed=32;
function random(){
 seed=Math.imul(1664525,seed)+1013904223|0;
 return (seed>>>0)/4294967296;
}
for(const width of [340,1280,2400]){
 canvas.width=width;
 for(let i=0;i<1000;i++){
  const yaw=random()*6.28,pitch=random()*2-1;
  const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch);
  Object.assign(camera,{c,s,p,q,f:500+random()*215});
  const z=random()*500+.1,x=(random()-.5)*width*z/camera.f,y=(random()-.5)*canvas.height*z/camera.f;
  const point=[camera.x+x*c+s*(q*z-p*y),camera.y+y*q+p*z,camera.z-x*s+c*(q*z-p*y)];
  const half=[16,45,16].map(v=>random()*v);
  const center=point.map((v,j)=>v+half[j]*(random()*2-1));
  assert(visible({half,center,radius:Math.hypot(...half)}));
  assert(!visible({half,center:[13-120*s*q,4-120*p,23-120*c*q],radius:Math.hypot(...half)}));
 }
}
console.log('3000 visible and 3000 behind-camera boxes verified');
