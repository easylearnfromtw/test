const {abs,asin,atan,atan2,cos,exp,hypot,max,min,PI,sin,tan}=Math;
const rad=PI/180;
const mix=(a,b,t)=>a+(b-a)*t;
const saturate=t=>min(1,max(0,t));

// A fixed overhead shot follows the course axis, including sideways roof lanes.
// Fit both ends, allowing for the uphill end being closer to the lens.
function overhead(lane,aspect){
  const {start:a,goal:b,stage}=lane;
  const dx=b.x-a.x,dz=b.z-a.z,span=hypot(dx,dz);
  const angle=atan2(dx,-dz),pitch=84*rad,fov=36;
  const half=tan(fov*rad/2);
  const depth=span/2*cos(pitch)+abs(b.y-a.y)/2*sin(pitch);
  const range=depth+max((span/2+stage.radius+.55)/(.69*half),(stage.width+.55)/(.88*aspect*half));
  const back=range*cos(pitch);
  return {x:(a.x+b.x)/2-sin(angle)*back,y:(a.y+b.y)/2+range*sin(pitch),
    z:(a.z+b.z)/2+cos(angle)*back,angle,pitch,fov};
}

// Frame the ball on the lower centre line. Solve the angular separation
// between ball and ring instead of aiming at a fixed height above the tee.
function behind(lane,ball,aspect,low){
  const {goal}=lane;
  const horizontal=hypot(goal.x-ball.x,goal.z-ball.z);
  const rise=goal.y+.1-ball.y;
  const distance=hypot(horizontal,rise);
  const narrow=saturate((1-aspect)/.55);
  const fov=(low?43:54)+narrow*5;
  const half=tan(fov*rad/2);
  const bottom=atan((low ? .34 : .46)*half);
  const separation=bottom+atan((low ? .25 : .49)*half);
  // Ease into the last few metres without orbiting as the ball passes the ring.
  const far=saturate((distance-2)/9);
  const range=mix(3.85,low?4.35:5.15,far)+narrow*(low?2.15:1.55);
  const tilt=separation+asin(min(.85,range*sin(separation)/max(distance,9)))-atan2(rise,max(horizontal,2));
  const angle=mix((low?24:47)*rad,tilt,far);
  let back=range*cos(angle),up=range*sin(angle);
  // On uphill finishes, see the top of the ring. On downhill approaches,
  // clear every intervening lip between the ball and the near edge.
  const s=lane.surface(ball.x,ball.z).s;
  let grade=low ? .02 : .07;
  for(const [x,y,z] of lane.stage.path){
    if(y<=goal.y)continue;
    const crest=lane.surface(x,z).s,remaining=lane.length-crest;
    if(crest>s&&remaining>lane.stage.radius){
      grade=max(grade,(y-goal.y+min(.6,(crest-s)*.25))/(remaining-lane.stage.radius));
    }
  }
  // Move back only when raising the eye alone would push the ring into
  // the HUD. Both bounds vary continuously as the ball crosses a ramp.
  const maxTilt=atan(grade)+bottom+atan(.52*half);
  const clearance=rise+grade*horizontal;
  back=max(back,clearance/(tan(maxTilt)-grade));
  up=max(up,clearance+grade*back);
  return {back,up,bottom,fov};
}

export function createPuttingCamera(){
  let previous=null;
  function reset(){previous=null}
  function frame(lane,ball,heading,aspect,mode,dt){
    if(mode==='overhead'){
      reset();
      return overhead(lane,aspect);
    }
    const pose=behind(lane,ball,aspect,mode==='low');
    const t=1-exp(-dt*10);
    let angle=heading;
    if(previous){
      const delta=heading-previous.angle;
      angle=previous.angle+atan2(sin(delta),cos(delta))*t;
      pose.back=mix(previous.back,pose.back,t);
      pose.up=mix(previous.up,pose.up,t);
    }
    // A steep ramp can rise between the ball and the eye as the ball
    // reaches the flat runout. Enforce clearance after interpolation.
    const dx=-sin(angle)*pose.back,dz=cos(angle)*pose.back;
    for(let i=1;i<=8;i++){
      const t=i/8;
      const floor=lane.surface(ball.x+t*dx,ball.z+t*dz).y;
      pose.up=max(pose.up,(floor+.06-ball.y)/t+.58);
    }
    // Smooth the offset, never the rolling ball itself. Both the eye and
    // the optical axis follow the same physics sample even at low FPS.
    previous={...pose,angle};
    return {x:ball.x+dx,y:ball.y+pose.up,z:ball.z+dz,
      angle,pitch:atan2(pose.up,pose.back)-pose.bottom,fov:pose.fov};
  }
  return {frame,reset};
}
