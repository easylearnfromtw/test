import {PUTTING_VENUES} from './putting-layouts.js?v=191';
import {advancePutt,newPutt,prepareLane} from './putting-physics.js?v=192';

const colors=[0xb19b81,0xaa9a83,0x7d8859,0xa6864e,0x74979d];
export const PUTTING_COURSES=PUTTING_VENUES.map((venue,index)=>({
  id:venue.id, name:venue.name, en:venue.en, tag:venue.label, training:true,
  type:'sim', description:venue.hint, color:colors[index], sky:0xadc8d8,
  temp:21, wind:[0,0], weather:['sun'],
  holes:venue.stages.map(stage=>{
    const lane=prepareLane(stage);
    return {
      lane, name:stage.name, hint:stage.hint||venue.hint,
      tee:[lane.start.x,lane.start.z], cup:[lane.goal.x,lane.goal.z],
      width:stage.width, length:lane.length, par:stage.shots,
      path:stage.path.map(([x,,z])=>[x,z])
    };
  })
}));

export function puttingHeading(lane,x,z){
  const s=lane.surface(x,z).s;
  const aim=s>=lane.length-1?lane.goal:lane.at(Math.min(s+Math.max(6,lane.length*.56),lane.length));
  return Math.atan2(aim.x-x,z-aim.z);
}

export function puttingOut(lane,x,z){
  return lane.outside(lane.surface(x,z));
}

// Match the golf engine's centre of ball and shot metadata. Lane physics
// measures a lie from the playing surface and scores only a stopped ball.
export function startPuttingShot(lane,position,heading,power,radius){
  const shot=newPutt(lane,position,heading,power);
  return {...shot,lane,lift:radius,club:'putter',phase:'roll',status:'live',vy:0};
}

export function stepPuttingShot(shot,dt){
  if(shot.status!=='live')return shot.status;
  const result=advancePutt(shot,shot.lane,dt);
  shot.y+=shot.lift;
  shot.status=result==='success'?'target':result==='off'?'lane-exit':result;
  return shot.status;
}
