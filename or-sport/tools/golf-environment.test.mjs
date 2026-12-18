import test from 'node:test';
import assert from 'node:assert/strict';
import {startShot,stepBall,grassDepth} from '../golf-physics.js';
import {createTreeField,terrainWind} from '../engine/golf-environment.js';

const origin={x:0,y:.115,z:0};
const env={
  origin,height:()=>0,surface:()=>'fairway',out:()=>false,
  wind:{x:0,z:0},wet:0,density:1,cup:{x:777,z:888}
};
function run(options={},shot=startShot(origin,0,.85,'driver')){
  const field={...env,...options};
  while(shot.status==='live')stepBall(shot,1/120,field);
  assert.equal(shot.status,'rest');
  return shot;
}

test('only physical impacts emit events, starting with the incoming normal speed',()=>{
  const impacts=[];
  const live=run({surface:()=>'sand',impact:(s,kind,speed)=>impacts.push([kind,speed,s.age])});
  const preview=run({surface:()=>'sand'});
  assert.deepEqual(live,preview);
  assert.equal(impacts.length,live.bounces);
  assert.equal(impacts[0][0],'sand');
  assert.ok(impacts[0][1]>10);
  assert.ok(impacts.length<2||impacts[0][1]>impacts[1][1]);
  const putt=startShot(origin,0,.35,'putter');
  run({impact:()=>assert.fail('rolling on grass should not emit a bounce')},putt);
});

test('darker grass cushions bounces and a wet lie settles deeper without disappearing',()=>{
  let distance=Infinity,depth=-1;
  for(const kind of ['fairway','rough','deepRough','jungle']){
    const dry=run({surface:()=>kind}),wet=run({surface:()=>kind,wet:1});
    assert.ok(-dry.z<distance,kind);
    assert.ok(dry.sink>depth,kind);
    assert.ok(wet.y<=dry.y&&wet.y>-.115,kind);
    assert.ok(-wet.z< -dry.z,kind);
    distance=-dry.z;depth=dry.sink;
  }
});

test('a ball rolling into the rough sinks and can be played out without a spurious bounce',()=>{
  const putt=startShot(origin,0,.8,'putter');
  const lie=run({surface:(x,z)=>z< -1?'deepRough':'fairway'},putt);
  assert.equal(lie.sink,grassDepth('deepRough'));
  const shot=startShot(lie,0,.6,'wedge','deepRough');
  stepBall(shot,1/120,{...env,origin:lie,surface:()=>'deepRough'});
  assert.ok(shot.y>.115);
  assert.equal(shot.bounces,0);
  assert.ok(-shot.vz< -startShot(origin,0,.6,'wedge').vz);
});

test('slope, height and forest cover shape the local wind',()=>{
  const w={x:8,z:0};
  const sample=(height,y,kind)=>terrainWind(w,height,()=>kind,0,y,0);
  const open=sample(()=>0,.15,'fairway');
  assert.ok(sample(()=>0,.15,'jungle').mag<open.mag);
  assert.ok(sample(()=>0,35,'jungle').mag>open.mag);
  assert.ok(sample(x=>x*.3,1,'fairway').y>0);
  const lee=sample(x=>-x*.3,1,'fairway');
  assert.ok(lee.y<0&&lee.mag<open.mag);
});

test('wind sampled along a flight affects carry and drift, precipitation shortens flight',()=>{
  const calm=run(),rain=run({precipitation:.072,wet:1});
  const drift=run({sampleWind:(x,y,z,t)=>({x:t>1?9:0,y:2,z:0})});
  assert.ok(drift.x>calm.x+1);
  assert.ok(drift.carry>calm.carry);
  assert.ok(rain.carry<calm.carry);
});

test('tree index catches a fast trunk crossing and damps each crown once',()=>{
  const trees=createTreeField(),hits=[];
  trees.add(16,0,0,10,.15,2,.45);
  const hit=(s,kind)=>hits.push(kind);
  const low={x:16.4,z:0,y:2,vx:79,vy:0,vz:0,spin:20,phase:'flight'};
  const overlapping={...low};
  trees.collide(overlapping,{x:15.74,z:0},.115);
  assert.ok(overlapping.vx<0&&overlapping.x<16);
  trees.collide(low,{x:15.70,z:0},.115,hit);
  assert.ok(low.vx<0&&low.x<16);
  const high={...low,x:14.8,y:7,vx:40};
  trees.collide(high,{x:14.5,z:0},.115,hit);
  const reduced=high.vx;
  trees.collide(high,{x:14.7,z:0},.115,hit);
  assert.ok(reduced<40&&reduced===high.vx);
  assert.deepEqual(hits,['wood','leaves']);
});
