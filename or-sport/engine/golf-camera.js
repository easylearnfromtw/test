const {atan2,cos,exp,hypot,max,min,sin}=Math;
const clamp=(value,lo,hi)=>min(hi,max(lo,value));
const mix=(from,to,amount)=>from+(to-from)*amount;
const turn=(from,to)=>atan2(sin(to-from),cos(to-from));

export function createShotCamera(){
  let angle=0,speed=0,landing=false,settleTime=0,settleHeading=0;
  let clearance=1,clearTime=0;

  function begin(heading){
    angle=heading;
    speed=0;
    landing=false;
    settleTime=0;
  }

  function reset(heading){
    begin(heading);
    clearance=1;
    clearTime=0;
  }

  function settle(heading){
    settleHeading=heading;
    settleTime=1.18;
    speed=0;
    landing=true;
  }

  function follow(shot,heading,dt,cinematic,aiming,holdingCup){
    if(shot){
      const moving=hypot(shot.vx,shot.vz);
      landing||=shot.landed||shot.cameraContact||shot.phase!=='flight';
      if(cinematic&&!landing&&moving>2.2){
        const delta=turn(angle,atan2(shot.vx,-shot.vz));
        angle+=clamp(delta*(1-exp(-4.5*dt)),-1.65*dt,1.65*dt);
      }
      speed=mix(speed,moving,1-exp(-7*dt));
      return {angle,speed,landing,weight:1};
    }
    if(holdingCup)return {angle,speed:0,landing:true,weight:1};
    if(aiming||heading!==settleHeading)settleTime=0;
    settleTime=max(0,settleTime-dt);
    const t=min(1,settleTime/.84),weight=t*t*(3-2*t);
    return {angle:heading+turn(heading,angle)*weight,speed:0,landing:true,weight};
  }

  function limit(measured,dt){
    // A clipped chase ray reopens only after it stays clear briefly. A
    // grazing hit alternating at a corner won't keep changing the target.
    if(measured<=clearance||measured<1&&measured<clearance+.03){
      clearance=min(clearance,measured);
      clearTime=0;
    }else{
      clearTime+=dt;
      if(clearTime>.18)clearance=mix(clearance,measured,1-exp(-3.5*dt));
    }
    return clearance;
  }

  return {begin,reset,settle,follow,limit};
}

export function terrainViewLimit(anchor,target,ground){
  const dx=target.x-anchor.x,dy=target.y-anchor.y,dz=target.z-anchor.z;
  const clear=t=>anchor.y+dy*t>=ground(anchor.x+dx*t,anchor.z+dz*t)+.62;
  for(let i=1;i<=8;i++){
    if(clear(i/8))continue;
    let lo=(i-1)/8,hi=i/8;
    for(let sample=0;sample<5;sample++){
      const t=(lo+hi)*.5;
      if(clear(t))lo=t;
      else hi=t;
    }
    return lo;
  }
  return 1;
}
