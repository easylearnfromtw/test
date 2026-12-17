// Data and collision invariants. Run via node from any directory.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p));
const info=JSON.parse(read('assets/taipei/source.json'));
const glbs=JSON.parse(read('assets/taipei/models.json')).assets;
const maps=JSON.parse(read('assets/songshan/manifest.json')).assets;
for(const asset of [info,...glbs,...maps]){
  const folder=asset.file.endsWith('.webp')?'songshan':'taipei';
  const bytes=read('assets/'+folder+'/'+asset.file);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),asset.sha256||asset.outputSHA256,asset.file);
}
const data=JSON.parse(zlib.gunzipSync(read('assets/taipei/'+info.file)));
for(const [k,n] of Object.entries(info.counts))assert.equal(data[k].length,n);
const World=new Function(read('taipei-world.js').toString()+';return TaipeiWorld;')();
const m=new World(data);
assert.equal(m.metro[m.gate].name,'松山機場');
assert.equal(m.inside(0,0),true);
assert.equal(m.wet(0,0),false);
assert.equal(m.inside(34000,0),false);
assert(m.spawns.length>1);
const placed=new Set();
let checked=0,open=0;
for(const start of m.spawns){
  m.area(start.x,start.z);
  assert(!m.wet(start.x,start.z)&&!m.blocked(start.x,start.z,.38));
  assert(Math.hypot(start.x,start.z)>3100);
  const homes=m.close.filter(b=>Math.hypot(b.x-start.x,b.z-start.z)<82);
  for(const b of homes){
    if(b.prop){
      assert(m.blocked(b.prop.x,b.prop.z,.1));
      assert(b.prop.u-b.prop.width*.5>1.22);
      placed.add(b.prop.url);
    }
    checked++;
    const front=m.at(b,0,b.d/2);
    const [u,v]=m.local(b,front.x,front.z);
    assert(Math.abs(u)<1e-8&&Math.abs(v-b.d/2)<1e-8,b.id);
    const points=Array.from({length:15},(_,i)=>m.at(b,0,b.d/2+(i-7)*.2));
    if(points.every(p=>!m.blocked(p.x,p.z,.38)))open++;
    assert(m.blocked(front.x,front.z,1.15),'vehicle should not enter');
  }
  const snapshot=JSON.stringify(homes);
  m.area(1200,1300);
  assert(m.lots.size<=225);
  m.area(start.x,start.z);
  assert.equal(JSON.stringify(m.close.filter(b=>Math.hypot(b.x-start.x,b.z-start.z)<82)),snapshot);
}
assert(checked>0);
assert.equal(placed.size,6);
console.log('Verified '+(1+glbs.length+maps.length)+' asset hashes and '+m.spawns.length+' spawn neighbourhoods. Clear pedestrian entrances '+open+'/'+checked);
assert.equal(open,checked);
if(process.argv.includes('--all')){
  let candidates=0,retained=0,obstructions=0;
  for(const id of [...m.index.keys()].sort((a,b)=>a-b)){
    const i=Math.round(id/1000),j=id-i*1000;
    const raw=m.candidates(i,j);
    if(!raw.length)continue;
    candidates+=raw.length;
    m.area(i*64+32,j*64+32);
    for(const b of m.homes(i,j)){
      retained++;
      for(let k=-7;k<=7;k++){
        const p=m.at(b,0,b.d*.5+k*.2);
        if(m.blocked(p.x,p.z,.38)){
          if(obstructions<4)console.warn('Obstructed door',b.id);
          obstructions++;break;
        }
      }
    }
  }
  console.log({candidates,retained,obstructions});
  assert.equal(obstructions,0);
}
