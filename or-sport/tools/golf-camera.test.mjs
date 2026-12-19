import test from 'node:test';
import assert from 'node:assert/strict';
import {createShotCamera,terrainViewLimit} from '../engine/golf-camera.js';

const frame=1/60;

test('a ricochet or a bounce keeps the same viewing side through the roll',()=>{
  for(const contact of ['landed','cameraContact']){
    const camera=createShotCamera();
    camera.begin(0);
    const shot={phase:'flight',vx:20,vz:-8};
    const initial=camera.follow(shot,0,frame,true,false);
    assert.ok(initial.angle>0&&initial.angle<.04);
    shot[contact]=true;
    shot.vx=-18;
    for(const phase of ['flight','roll','flight','roll']){
      shot.phase=phase;
      const after=camera.follow(shot,0,frame,true,false);
      assert.equal(after.angle,initial.angle);
      assert.equal(after.landing,true);
    }
  }
});

test('the landing view holds briefly, then yields gradually or as soon as the player aims',()=>{
  const camera=createShotCamera();
  camera.begin(1.6);
  assert.equal(camera.follow(null,-1,frame,true,false,true).angle,1.6);
  camera.settle(-1);
  for(let i=0;i<16;i++)assert.ok(Math.abs(camera.follow(null,-1,frame,true,false).angle-1.6)<1e-8);
  const next=camera.follow(null,-1,.24,true,false);
  assert.ok(next.angle<1.6&&next.angle>-1);
  assert.equal(camera.follow(null,-1,frame,true,true).angle,-1);
});

test('a grazing wall cannot reopen the camera every other frame',()=>{
  const camera=createShotCamera();
  for(let i=0;i<36;i++){
    const clearance=camera.limit(i%2?1:.25,frame);
    assert.equal(clearance,.25);
  }
  for(let i=0;i<9;i++)assert.equal(camera.limit(1,frame),.25);
  let clearance=.25;
  for(let i=0;i<120;i++)clearance=camera.limit(1,frame);
  assert.ok(clearance>.99&&clearance<1);
  assert.equal(camera.limit(.05,frame),.05);
  camera.reset(0);
  assert.equal(camera.limit(1,frame),1);
});

test('a ridge midway to the follow camera shortens the path before the terrain',()=>{
  const from={x:0,y:3,z:0},to={x:0,y:5,z:24};
  assert.equal(terrainViewLimit(from,to,()=>0),1);
  const ridge=terrainViewLimit(from,to,(_,z)=>z>=9&&z<15?9:0);
  assert.ok(ridge>=.36&&ridge<.375);
});
