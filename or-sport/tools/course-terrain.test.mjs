import test from 'node:test';
import assert from 'node:assert/strict';
import {COURSES} from '../golf-courses.js';
import {mountainCourse,makeMountainSurface} from '../engine/mountain-terrain.js';
import {destinationSurface,dressCourse} from '../engine/destination-terrain.js';
import {startShot,stepBall} from '../golf-physics.js';

function simulate(c,world,h,x,z,club,power){
  const [u,v]=h.cup;
  const origin={x,y:world.ground(x,z)+.115,z};
  const env={
    origin,height:world.ground,surface:world.surface,cup:{x:u,z:v},
    density:Math.exp(-c.alt/8500)*293/(273+c.temp),waterLevel:c.waterLevel,
    wind:{x:0,z:0},out:(a,b)=>Math.abs(a)>c.width/2||Math.abs(b)>c.depth/2
  };
  const shot=startShot(origin,Math.atan2(u-x,z-v),power,club,world.surface(x,z));
  while(shot.status==='live')stepBall(shot,1/120,env);
  return shot;
}

function verifyRoute(c,world){
  assert.equal(c.holes.length,c.tokyo?18:3);
  for(const h of c.holes){
    const [x,z]=h.tee,[u,v]=h.cup;
    // Some tees start at the preceding green.
    assert.ok(['tee','green'].includes(world.surface(x,z)),h.name);
    assert.equal(world.surface(u,v),'green',h.name);
    for(let i=0;i<=100;i++){
      const a=x+(u-x)*i/100,b=z+(v-z)*i/100;
      assert.ok(Number.isFinite(world.ground(a,b)),h.name);
      assert.notEqual(world.surface(a,b),'water',h.name);
    }
    assert.equal(simulate(c,world,h,u,v+1,'putter',.19).status,'hole',h.name);
    if(c.mountain){
      const drive=simulate(c,world,h,x,z,'driver',1);
      assert.equal(drive.status,'rest',h.name);
      assert.equal(world.surface(drive.x,drive.z),'fairway',h.name);
      assert.ok(Math.hypot(drive.x-x,drive.z-z)>200,h.name);
      if(h.falls){
        const [dx,dz]=h.falls;
        assert.equal(world.surface(x+dx,z-dz+79),'water',h.name);
      }
    }
  }
}

function checkSeams({tiles,ground}){
  for(const {x0,z0,n,values,step} of tiles){
    for(let j=0;j<=n;j++){
      for(const [a,b] of [[0,j],[n,j],[j,0],[j,n]]){
        const rendered=values[b*(n+1)+a],sampled=ground(x0+a*step,z0+b*step);
        assert.ok(Math.abs(rendered-sampled)<.0002,'edge mismatch at '+[x0,z0,a,b]);
      }
    }
  }
}

for(const original of COURSES.filter(c=>!c.regional)){
  if(['central','alps'].includes(original.id)){
    for(const mobile of [false,true])test(original.id+(mobile?' mobile':' desktop'),()=>{
      const course=mountainCourse(original),world=makeMountainSurface(course,mobile);
      assert.ok(course.width*course.depth>60e6);
      verifyRoute(course,world);
      checkSeams(world);
    });
  }else{
    for(const sample of [null,(x,z)=>14+12*Math.sin(x*.004)*Math.cos(z*.008)]){
      test(original.id+(sample?' with elevation':' without external data'),()=>{
        const course=dressCourse(original);
        const world=destinationSurface(course,{at:()=>null},sample);
        verifyRoute(course,world);
        if(course.id!=='ginza'){
          assert.equal(world.surface(-800,-800),'water');
          assert.ok(world.ground(-800,-800)<course.waterLevel);
        }
      });
    }
  }
}
