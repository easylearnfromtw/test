import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COURSES} from '../golf-courses.js';
import {makeRegionalTerrain} from '../engine/regional-terrain.js';
import {advanceFragment,blastSites,pickBlast,streetResidents} from '../engine/detroit-streets.js';
import {spatialGrid} from '../engine/tokyo-field.js';

const course=COURSES.find(c=>c.id==='detroit');
const load=name=>readFileSync(new URL('../assets/regions/detroit/'+name,import.meta.url));
const data=JSON.parse(load('street.json')),raster=load('elevation.bin');
data.heights=new Int16Array(raster.buffer,raster.byteOffset,raster.length/2);
const field=makeRegionalTerrain(course,data),sites=streetResidents(course,field);

test('Detroit residents stay off fairways and traffic lanes, with solid shelters',()=>{
  const all=sites.range(-7100,-4800,7100,4800);
  assert.ok(all.size>100&&[...all].some(s=>s.walker)&&[...all].some(s=>s.tent));
  for(const {x,z,X,Z,tent,floor} of all){
    const q=field.laneAt(x,z);
    assert.ok(q.d>q.l.h.width&&field.roadDistance(x,z)>.6);
    assert.notEqual(field.surface(x,z),'water');
    if(tent)assert.ok(field.support(x+1.57*Z,z-1.57*X)>floor+1);
  }
});

test('Visible walls are ordinary solid buildings with an unoccupied frontage',()=>{
  const [x,z]=course.holes[0].tee,eye={x,y:field.ground(x,z)+3,z};
  const list=blastSites(field,sites,eye,()=>({x:.2,y:.1}));
  assert.ok(list.some(s=>s.lot.serviceHouse));
  for(const s of list){
    assert.ok(s.dist>=24&&s.y<s.lot.top&&!s.lot.landmark);
    assert.equal(sites.range(s.x-9,s.z-9,s.x+9,s.z+9).size,0);
    assert.ok(field.support(s.x-s.nx*.2,s.z-s.nz*.2)>=s.lot.top);
  }
  assert.equal(blastSites(field,sites,eye,()=>null).length,0);
  const previous=pickBlast(list,null,()=>0);
  assert.notEqual(pickBlast(list,previous,()=>.24).lot,previous.lot);
  assert.equal(pickBlast([],previous),undefined);
});

test('Fragments bounce off a thin facade and pavement, then retire near residents',()=>{
  const blocks=spatialGrid(48),people=spatialGrid(36);
  blocks.add({x0:0,x1:.12,z0:-3,z1:3,p:[0,-3,.12,-3,.12,3,0,3],base:0,top:6});
  const street={blocks,ground:()=>2,support:()=>2};
  const f={x:-.31,y:3,z:0,r:.12,vx:32,vy:0,vz:0,bounces:0,spin:1};
  assert.ok(advanceFragment(f,.02,street,people));
  assert.ok(f.x<-.12&&f.vx<0);
  f.y=2.13;f.vy=-5;
  assert.ok(advanceFragment(f,.02,street,people));
  assert.ok(f.vy>0&&f.bounces===1);
  people.add({x:-1,z:0,x0:-1,x1:-1,z0:0,z1:0});
  assert.equal(advanceFragment(f,.02,street,people),false);
});
