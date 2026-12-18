import test from 'node:test';
import assert from 'node:assert/strict';
import {PUTTING_VENUES} from '../engine/putting-layouts.js';
import {advancePutt,newPutt,prepareLane} from '../engine/putting-physics.js';

function roll(lane,heading,power){
  const putt=newPutt(lane,lane.start,heading,power);
  for(let i=0;i<2600&&putt.state==='live';i++)advancePutt(putt,lane);
  return putt;
}
test('all twenty precision drills can be completed using the player controls',()=>{
  assert.deepEqual(PUTTING_VENUES.map(v=>v.stages.length),[5,3,5,3,4]);
  for(const venue of PUTTING_VENUES)for(const stage of venue.stages){
    const lane=prepareLane(stage);
    const target=lane.at(Math.min(lane.length,Math.max(6,lane.length*.56)));
    const angle=Math.atan2(target.x-lane.start.x,lane.start.z-target.z);
    let solution=false;
    for(let steps=-12;steps<=12&&!solution;steps++){
      for(let power=.22;power<=1.00001;power+=.01){
        if(roll(lane,angle+steps*Math.PI/360,power).state==='success'){solution=true;break}
      }
    }
    assert.ok(solution,venue.name+' · '+stage.name);
    assert.ok(roll(lane,angle+Math.PI/2,.9).state==='off');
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
