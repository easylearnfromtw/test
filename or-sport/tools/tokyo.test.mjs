import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COURSES} from '../golf-courses.js';
import {project,unproject} from '../engine/world-sites.js';
import {tokyoField,traceWalls} from '../engine/tokyo-field.js';
import {stepBall,startShot,CUP_DEPTH} from '../golf-physics.js';

const course=COURSES.find(c=>c.tokyo);
const blocks=[[0,-2,.16,-2,.16,2,0,2]];
const wall=tokyoField({holes:[]},{blocks,water:[],roads:[]});
const env={city:wall,height:wall.ground,surface:wall.surface,wind:{x:0,z:0},density:1,
  origin:{x:-1,y:.115,z:0},cup:{x:80,z:88},out:()=>false};
const dt=1/120;
function shot(changes){
  return Object.assign(startShot({x:-.3,y:2,z:0},Math.PI/2,1,'driver'),changes);
}

test('Tokyo routes are at geographic scale and playable with local district data',()=>{
  const data=JSON.parse(readFileSync(new URL('../assets/tokyo/streets.json',import.meta.url)));
  const field=tokyoField(course,data);
  let total=0;
  for(const [i,h] of course.holes.entries()){
    const [x,z]=h.tee,[a,b]=h.cup;
    const [lat,lon]=unproject(course,x,z);
    assert.ok(Math.abs(lat-course.route[i][0][0])<1e-6);
    assert.ok(Math.abs(lon-course.route[i][0][1])<1e-6);
    field.populate(x,z,720);
    assert.equal(field.surface(a,b),'green',h.name);
    assert.ok(['tee','green'].includes(field.surface(x,z)));
    assert.ok(field.blocks.range(x-500,z-500,x+500,z+500).size>0,h.name);
    assert.equal(h.traps.length,5);
    for(let j=0;j<=125;j++){
      const u=x+(a-x)*j/125,v=z+(b-z)*j/125;
      assert.equal(field.ground(u,v),0,h.name);
      assert.notEqual(field.surface(u,v),'water',h.name);
    }
    total+=Math.hypot(a-x,b-z);
  }
  assert.equal(course.holes.length,18);
  assert.ok(total>18000);
  const shibuya=project(course,35.6595,139.7005),ikebukuro=project(course,35.7295,139.7109);
  const d=Math.hypot(shibuya[0]-ikebukuro[0],shibuya[1]-ikebukuro[1]);
  assert.ok(d>7700&&d<7900);
});

test('fast drives cannot tunnel through a thin facade; preview resolves the same contact',()=>{
  const live=shot(),preview=shot(),events=[];
  stepBall(live,dt,{...env,impact:(s,k)=>events.push(k)});
  stepBall(preview,dt,env);
  assert.deepEqual(live,preview);
  assert.deepEqual(events,['wall']);
  assert.ok(live.x<=-.115&&live.vx<0);
  stepBall(live,dt,env);
  assert.ok(live.vx<0);
  const high=shot({y:wall.ground(.1,0)+1});
  stepBall(high,dt,env);
  assert.ok(high.x>.16&&high.vx>0);
});
test('a rolling ball rebounds at street level and a descending ball lands on the roof',()=>{
  const roll=shot({x:-.14,vx:6,vy:0,y:.115,phase:'roll'});
  stepBall(roll,dt,env);
  assert.ok(roll.x<-.115&&roll.vx<0);
  assert.equal(roll.y,.115);
  const top=wall.ground(.1,0),fall=shot({x:.1,y:top+.14,vx:0,vy:-12,vz:0});
  stepBall(fall,dt,env);
  assert.equal(fall.y,top+.115);
  assert.ok(fall.vy>0);
});
test('angled walls, grazing corners and camera clipping share the actual polygon',()=>{
  const p=[0,0,2,2,0,4,-2,2],diamond={p,x0:-2,x1:2,z0:0,z1:4,top:8};
  const from={x:-3,y:2,z:1},to={x:0,y:2,z:1};
  const h=traceWalls([diamond],from,to,.115);
  assert.ok(h.t>0&&h.t<1&&h.nx<-.69&&h.nz<-.69);
  assert.ok(traceWalls([diamond],{...from,z:-.1},{...to,z:-.1},.115));
  assert.ok(wall.cameraLimit(from,{x:3,y:2,z:1})<.5);
  assert.equal(wall.cameraLimit(from,{x:-5,y:3,z:1}),1);
});
test('the ball visibly drops into the liner before one final hole event',()=>{
  const putt=shot({x:79.7,y:.115,z:88,phase:'roll',vx:1,vy:0,vz:0});
  stepBall(putt,dt,env);
  assert.equal(putt.phase,'cup');
  for(let i=0;i<20;i++)stepBall(putt,dt,env);
  assert.ok(putt.y<0&&putt.status==='live');
  while(putt.status==='live')stepBall(putt,dt,env);
  assert.equal(putt.status,'hole');
  assert.equal(putt.y,.115-CUP_DEPTH);
  const past=shot({x:79.71,y:.115,z:88,phase:'roll',vx:6,vy:0,vz:0});
  for(let i=0;i<18;i++)stepBall(past,dt,env);
  assert.equal(past.phase,'roll');
});
