import test from 'node:test';
import assert from 'node:assert/strict';
import {PUTTING_VENUES} from '../engine/putting-layouts.js';
import {PUTTING_COURSES,puttingHeading,startPuttingShot,stepPuttingShot} from '../engine/putting-course.js';
import {PUTT_DT,advancePutt,newPutt,prepareLane} from '../engine/putting-physics.js';

function roll(lane,heading,power){
  const putt=newPutt(lane,lane.start,heading,power);
  for(let i=0;i<2600&&putt.state==='live';i++)advancePutt(putt,lane);
  return putt;
}
test('all twenty precision drills can be completed using the player controls',()=>{
  assert.deepEqual(PUTTING_VENUES.map(v=>v.stages.length),[5,3,5,3,4]);
  for(const course of PUTTING_COURSES)for(const h of course.holes){
    const {lane}=h,offset=.115;
    const from={...lane.start,y:lane.start.y+offset};
    const angle=puttingHeading(lane,from.x,from.z);
    function shoot(heading,power){
      const shot=startPuttingShot(lane,from,heading,power,offset);
      for(let i=0;i<2600&&shot.status==='live';i++)stepPuttingShot(shot,PUTT_DT);
      assert.equal(shot.y,lane.surface(shot.x,shot.z).y+offset);
      return shot;
    }
    let solution=false;
    for(let steps=-12;steps<=12&&!solution;steps++){
      for(let power=.22;power<=1.00001;power+=.01){
        if(shoot(angle+steps*Math.PI/360,power).status==='target'){solution=true;break}
      }
    }
    assert.ok(solution,course.name+' · '+h.name);
    assert.equal(shoot(angle+Math.PI/2,.9).status,'lane-exit');
  }
});
test('a ball entering the target at speed only scores if it stops in the ring',()=>{
  const lane=prepareLane({path:[[0,0,0],[0,0,-8]],width:2,radius:.8});
  assert.equal(roll(lane,0,.9).state,'off');
  assert.equal(roll(lane,0,.06).state,'rest');
  const accurate=Array.from({length:61},(_,i)=>roll(lane,0,(i+15)/100)).find(s=>s.state==='success');
  assert.ok(accurate);
  assert.ok(Math.hypot(accurate.x-lane.goal.x,accurate.z-lane.goal.z)<=.8);
});
