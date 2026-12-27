import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {COURSES} from '../golf-courses.js';
import {fieldManifest} from '../engine/field-manifest.js';
import {auroraStrength} from '../engine/aurora.js';
import {districtRoofs} from '../engine/district-roofs.js';

const root=new URL('../assets/field/',import.meta.url);
const read=file=>readFileSync(new URL(file,root));

test('scenery packs stay local, credited and under 2 MB per course',()=>{
  const venues=[],used=new Set(),credits=read('README.md').toString();
  for(const c of COURSES){
    const pack=fieldManifest(c);
    if(!pack)continue;
    venues.push(c.id);
    let bytes=0;
    assert.equal(pack.textures.includes('night'),c.id==='iceland'||c.weather.includes('night'));
    for(const file of [...pack.textures.map(t=>t+'.webp'),...pack.models.map(m=>m+'.glb')]){
      used.add(file);
      const data=read(file);
      bytes+=data.length;
      assert.ok(credits.includes('`'+file+'`'),file);
      if(file.endsWith('.webp')){
        assert.equal(data.toString('ascii',0,4),'RIFF');
        assert.equal(data.toString('ascii',8,12),'WEBP');
        assert.equal(data.readUInt32LE(4)+8,data.length);
      }
    }
    assert.ok(bytes<2_000_000,c.id);
  }
  assert.deepEqual(venues.sort(),['capetown','chongqing','colosseum','detroit','etoile','forbidden','giza','iceland','kaohsiung','lasvegas','london','macau','miami','mutianyu','newyork','pyramid','tainan']);
  assert.deepEqual([...used].sort(),readdirSync(root).filter(f=>f!=='README.md').sort());
});

test('scenery GLBs embed their own textures and use bounded triangle counts',()=>{
  for(const file of readdirSync(root).filter(f=>f.endsWith('.glb'))){
    const data=read(file);
    assert.equal(data.toString('ascii',0,4),'glTF');
    assert.equal(data.readUInt32LE(4),2);
    assert.equal(data.readUInt32LE(8),data.length);
    const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
    assert.ok(gltf.images.length>0);
    for(const part of [...gltf.buffers,...gltf.images])assert.equal(part.uri,undefined,file);
    let triangles=0;
    for(const mesh of gltf.meshes)for(const primitive of mesh.primitives){
      assert.equal(primitive.mode??4,4);
      triangles+=gltf.accessors[primitive.indices].count/3;
    }
    assert.ok(triangles>0&&triangles<7000,file);
  }
});

test('pitched roof batches share collision triangles and stop a fast descending ball',()=>{
  for(const style of ['paris','rome','beijing']){
    const roofs=districtRoofs({style}),colliders=[];
    assert.equal(roofs.add([0,0,10,0,3,3,0,10],10,.8,false),false);
    const one=roofs.add([-8,-6,8,-6,8,6,-8,6],10,.8,style==='beijing');
    const two=roofs.add([20,-6,19,6,35,7,36,-5],17,.8,false);
    roofs.finish(colliders);
    assert.equal(colliders.length,1);
    const [body]=colliders;
    assert.equal(one.end,two.start);
    assert.equal(two.end,body.mesh.position.length);
    for(const batch of [one,two]){
      assert.equal(batch.vertices.buffer,body.mesh.position.buffer);
      assert.ok(batch.vertices.every(Number.isFinite));
      assert.equal(batch.vertices.length,batch.colors.length);
    }
    assert.ok(body.height(0,0,0)>body.height(0,5,0));
    assert.ok(body.height(27,0,0)>17);
    assert.equal(body.height(16,0,0),0);
    const hit=body.sweep({x:0,y:25,z:4},{x:0,y:2,z:4},.115);
    assert.ok(hit&&hit.t>0&&hit.t<.65&&hit.ny>0&&Math.abs(hit.nz)>.01);
  }
});

test('Iceland opens under auroras and the sky setting never affects other courses',()=>{
  const ice=COURSES.find(c=>c.id==='iceland');
  const auto=ice.holes.flatMap((_,i)=>
    auroraStrength(ice.id,ice.weather[i%ice.weather.length],'auto')?[i+1]:[]);
  assert.deepEqual(auto,[1,7,13,19,25]);
  for(const w of ice.weather){
    assert.equal(auroraStrength(ice.id,w,'off'),0);
    const glow=auroraStrength(ice.id,w,'always');
    assert.ok(glow>0&&glow<=1);
    if(['rain','snow','mist'].includes(w))assert.ok(glow<1);
  }
  for(const c of COURSES)if(c!==ice){
    for(const w of c.weather)assert.equal(auroraStrength(c.id,w,'always'),0);
  }
});
