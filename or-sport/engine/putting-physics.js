const dt=1/144;
const {hypot,sqrt,min,max}=Math;
const clamp=(v,a,b)=>min(b,max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
export const PUTT_DT=dt;

export function prepareLane(stage){
  const segments=[];
  let length=0;
  for(let i=1;i<stage.path.length;i++){
    const a=stage.path[i-1],b=stage.path[i],dx=b[0]-a[0],dz=b[2]-a[2],span=hypot(dx,dz);
    segments.push({a,b,ux:dx/span,uz:dz/span,span,start:length});
    length+=span;
  }
  function at(s,lateral=0){
    const p=segments.find(q=>q.start+q.span>=s)||segments.at(-1);
    const t=(s-p.start)/p.span;
    return {
      x:mix(p.a[0],p.b[0],t)+lateral*p.uz,
      y:mix(p.a[1],p.b[1],clamp(t,0,1))+(stage.bank??0)*lateral,
      z:mix(p.a[2],p.b[2],t)-lateral*p.ux,
      ux:p.ux,uz:p.uz
    };
  }
  function surface(x,z){
    let best,dist=Infinity;
    for(const p of segments){
      const dx=x-p.a[0],dz=z-p.a[2];
      const u=dx*p.ux+dz*p.uz,t=clamp(u,-(p.start===0?2.4:0),p.span+(p===segments.at(-1)?3.6:0));
      const side=dx*p.uz-dz*p.ux,d=(u-t)**2+side*side;
      if(d<dist){
        dist=d;
        const bank=stage.bank??0,g=(p.b[1]-p.a[1])/p.span;
        // Lower grades just beyond the target let the ball settle on the
        // level part of a ring instead of rolling back down the incline.
        const grade=u<0||u>p.span?0:g;
        best={s:t+p.start,side,dist:sqrt(d),ux:p.ux,uz:p.uz,
          y:mix(p.a[1],p.b[1],clamp(t/p.span,0,1))+bank*side,
          gx:p.ux*grade+p.uz*bank,gz:p.uz*grade-p.ux*bank};
      }
    }
    return best;
  }
  const outside=q=>q.dist>stage.width||q.s< -2.1||q.s>length+3.35;
  return {stage,at,surface,outside,length,start:at(0),goal:at(length)};
}

export function newPutt(lane,from,theta,power){
  const v=.32+clamp(power,0,1)**1.14*16.3;
  return {x:from.x,y:from.y,z:from.z,vx:Math.sin(theta)*v,vz:-Math.cos(theta)*v,age:0,state:'live'};
}

export function advancePutt(s,lane,step=dt){
  if(s.state!=='live')return s.state;
  const q=lane.surface(s.x,s.z),speed=hypot(s.vx,s.vz);
  const braking=lane.stage.brake&&q.s>lane.length-10?lane.stage.brake:0;
  const friction=(lane.stage.friction??.93)+.16*speed+.016*speed*speed+braking;
  const remaining=max(0,speed-friction*step),k=speed?remaining/speed:0;
  const gx=q.gx*6.55,gz=q.gz*6.55;
  s.vx=s.vx*k-gx*step;
  s.vz=s.vz*k-gz*step;
  s.x+=s.vx*step;s.z+=s.vz*step;s.age+=step;
  const next=lane.surface(s.x,s.z);
  s.y=next.y;
  if(lane.outside(next)){
    s.state='off';return s.state;
  }
  const distance=hypot(s.x-lane.goal.x,s.z-lane.goal.z);
  // Score the final resting place. An overspeed putt can cross the paint
  // without passing the drill, even if it was centred on the ring.
  if(hypot(s.vx,s.vz)<.16&&hypot(gx,gz)<friction||s.age>17){
    s.state=distance<=lane.stage.radius?'success':'rest';
  }
  return s.state;
}
