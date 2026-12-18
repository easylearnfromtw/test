import * as T from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';

// A single reusable high-resolution shell with three genuine, blind drilled holes.
// Each exact planar rim is part of the convex hull; discard only its cap faces.
export function makeBowlingBallModel(radius){
 const holes=[
  {axis:new T.Vector3(-.065,.228,.04).normalize(),r:radius*.165,depth:radius*.43},
  {axis:new T.Vector3(.065,.228,.04).normalize(),r:radius*.165,depth:radius*.43},
  {axis:new T.Vector3(0,.211,-.108).normalize(),r:radius*.195,depth:radius*.52}
 ].map(h=>({...h,plane:Math.sqrt(radius*radius-h.r*h.r),q:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),h.axis)}));
 const points=[],segments=40,source=new T.SphereGeometry(radius,72,48),a=source.attributes.position;
 for(let i=0;i<a.count;i++){const p=new T.Vector3().fromBufferAttribute(a,i);if(holes.every(h=>p.dot(h.axis)<h.plane-radius*.0003))points.push(p);}
 source.dispose();
 for(const h of holes)for(let j=0;j<segments;j++){const t=j*Math.PI*2/segments;points.push(new T.Vector3(h.r*Math.sin(t),h.plane,h.r*Math.cos(t)).applyQuaternion(h.q));}
 const hull=new ConvexGeometry(points),p=hull.attributes.position,positions=[],normals=[];
 const v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 for(let i=0;i<p.count;i+=3){
  for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,i+j);
  if(holes.some(h=>v.every(x=>Math.abs(x.dot(h.axis)-h.plane)<radius*.00005)))continue;
  for(const x of v){positions.push(x.x,x.y,x.z);const n=x.clone().normalize();normals.push(n.x,n.y,n.z);}
 }
 hull.dispose();
 const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(positions,3));shell.setAttribute('normal',new T.Float32BufferAttribute(normals,3));shell.computeBoundingSphere();
 const dark=new T.MeshStandardMaterial({color:0x111b2a,roughness:.72,metalness:.02,side:T.DoubleSide});
 const cavities=holes.map(h=>{
  const lip=h.r*.80,top=h.plane,bottom=top-h.depth,bevel=radius*.038;
  return {q:h.q,lip:new T.LatheGeometry([new T.Vector2(h.r,top),new T.Vector2(h.r*.93,top-bevel*.38),new T.Vector2(lip,top-bevel)],segments),
   bore:new T.LatheGeometry([new T.Vector2(lip,top-bevel),new T.Vector2(lip,bottom+radius*.018),new T.Vector2(lip*.86,bottom),new T.Vector2(0,bottom)],segments)};
 });
 return {shell,attach(ball){
  for(const h of cavities){
   const edge=new T.Mesh(h.lip,ball.material);edge.quaternion.copy(h.q);edge.receiveShadow=true;ball.add(edge);
   const inside=new T.Mesh(h.bore,dark);inside.quaternion.copy(h.q);inside.receiveShadow=true;ball.add(inside);
  }
 }};
}

// Continuous band-limited lane rumble; one loop per game, not one sound per frame.
export function createBowlingRollAudio(){
 let node=null,filter=null,gain=null,pan=null,level=-1;
 function mute(){if(gain&&level!==0){gain.gain.setTargetAtTime(0,gain.context.currentTime,.045);level=0;}}
 function update(ctx,speed,contact,surface,x){
  if(!ctx||ctx.state!=='running'||document.hidden||!contact||speed<.14){mute();return;}
  try{
   if(!node){
    const count=Math.floor(ctx.sampleRate*3),buffer=ctx.createBuffer(1,count,ctx.sampleRate),samples=buffer.getChannelData(0);let low=0,mid=0;
    for(let i=0;i<count;i++){const w=Math.random()*2-1;low=.975*low+.025*w;mid=.83*mid+.17*w;samples[i]=low*2.7+mid*.48+w*.035;}
    // Crossfade the loop boundary to avoid a recurring click.
    const fade=Math.floor(ctx.sampleRate*.035);
    for(let i=0;i<fade;i++){const u=i/fade;samples[count-fade+i]=samples[count-fade+i]*(1-u)+samples[i]*u;}
    node=ctx.createBufferSource();node.buffer=buffer;node.loop=true;node.loopStart=fade/ctx.sampleRate;
    const high=ctx.createBiquadFilter();high.type='highpass';high.frequency.value=36;
    filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.55;
    gain=ctx.createGain();gain.gain.value=0;node.connect(high);high.connect(filter);filter.connect(gain);
    if(ctx.createStereoPanner){pan=ctx.createStereoPanner();gain.connect(pan);pan.connect(ctx.destination);}else gain.connect(ctx.destination);
    node.start();
   }
   const t=ctx.currentTime,k=Math.min(1,speed/11),target=(.05+.31*Math.pow(k,.68))*Math.min(1,speed/.65)*(surface==='pit'?.48:surface==='gutter'?.80:1);
   if(Math.abs(level-target)>.003){gain.gain.setTargetAtTime(target,t,.055);level=target;}
   filter.frequency.setTargetAtTime((surface==='gutter'?320:surface==='pit'?180:210)+k*430,t,.08);
   node.playbackRate.setTargetAtTime(.65+k*.80,t,.10);
   if(pan)pan.pan.setTargetAtTime(Math.max(-.65,Math.min(.65,x/3)),t,.10);
  }catch(e){mute();}
 }
 return {update,mute};
}
