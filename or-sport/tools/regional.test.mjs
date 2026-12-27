import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COURSES} from '../golf-courses.js';
import {PUTTING_COURSES} from '../engine/putting-course.js';
import {unproject,project} from '../engine/world-sites.js';
import {makeRegionalTerrain} from '../engine/regional-terrain.js';
import {hasCityDetail,overlapsCorridor} from '../engine/city-districts.js';
import {findRelief} from '../engine/relief.js';
import {startShot,stepBall} from '../golf-physics.js';

const regions=COURSES.filter(c=>c.regional);
const voyages={london:'Westminster Bridge Road',capetown:'Beach Road',lasvegas:'South Las Vegas Boulevard',macau:'嘉樂庇總督大橋',
  tainan:'安億橋',kaohsiung:'中正四路',chongqing:'嘉陵江滨江路',miami:'Venetian Way'};
const skylineChecks={
  london:['伊麗莎白塔（大笨鐘）',94],capetown:['開普敦市政廳',32],
  lasvegas:['巴黎艾菲爾鐵塔',160],macau:['澳門旅遊塔',330],
  tainan:['奇美博物館',35],kaohsiung:['高雄85大樓',370],
  chongqing:['解放碑',27],miami:['自由塔',80]
};
test('Eight new destinations have 144 holes in the world tour',()=>{
  const fields=regions.filter(c=>c.voyage);
  assert.deepEqual(fields.map(c=>c.id).sort(),Object.keys(voyages).sort());
  assert.equal(fields.reduce((n,c)=>n+c.holes.length,0),144);
});
const count={giza:18,colosseum:18,etoile:18,mutianyu:18,forbidden:18,pyramid:18,iceland:28,newyork:18,detroit:20,ginza:23,heping:6,taipei:4,taroko:34,penghu:26,hongkong:26,shanghai:8,kyoto:20,nanjing:7};

test('Every drill has a distinct full-size course with all clubs and 18 linked holes',()=>{
  const full=regions.filter(c=>c.trainingId);
  assert.deepEqual(full.map(c=>c.trainingId).sort(),PUTTING_COURSES.map(c=>c.id).sort());
  for(const course of full){
    assert.ok(!course.training&&course.holes.length===18);
    assert.ok(!PUTTING_COURSES.some(t=>t.id===course.id));
  }
});

for(const c of regions)test(c.name+' · real scale, routed holes, colliders and greens',()=>{
  const dir=new URL('../assets/'+(c.tokyo?'tokyo/':'regions/'+c.id+'/'),import.meta.url);
  const data=JSON.parse(readFileSync(new URL(c.tokyo?'streets.json':'street.json',dir)));
  const raster=readFileSync(new URL('elevation.bin',dir));
  data.heights=new Int16Array(raster.buffer,raster.byteOffset,raster.length/2);
  assert.equal(data.heights.length,(data.nx+1)*(data.nz+1));
  assert.ok(data.blocks.length>100&&data.roads.length>500);
  assert.equal(c.holes.length,voyages[c.id]?18:count[c.id]);
  const field=makeRegionalTerrain(c,data);
  if(hasCityDetail(c)){
    const street={...voyages,colosseum:'Via dei Fori Imperiali',etoile:'Avenue de Wagram',pyramid:'Rue de Rivoli',
      forbidden:'景山西街',shanghai:'南京东路',nanjing:'长江路',newyork:'Broadway',detroit:'Woodward Avenue'}[c.id];
    assert.ok(data.city.names.includes(street));
    assert.ok(field.crossings.length>20);
    assert.ok(Object.keys(data.city.buildings).length>(c.id==='lasvegas'?1000:1500));
    assert.ok(field.roads.range(-c.width/2,-c.depth/2,c.width/2,c.depth/2).size>1000);
  }
  if(c.id==='forbidden'){
    const [x,z]=c.holes[0].tee;
    assert.ok(field.court&&field.openPlaza(x+210,z+90),'reserve the east courtyard');
    assert.equal(field.openPlaza(x+480,z+90),false,'keep street life outside the moat');
    assert.equal(field.lie(...c.holes[0].at(157)),'street','stone paving supports a rolling ball');
    assert.ok(field.structures.some(s=>s.mesh.name==='琉璃重簷'));
  }
  let total=0;
  for(const [i,h] of c.holes.entries()){
    const [x,z]=h.tee,[a,b]=h.cup;
    if(h.roadPlay){
      const [u,v]=h.at(h.length*.5);
      assert.equal(field.lie(u,v),'street',h.name);
      assert.equal(h.traps.length,0);
    }
    if(i)assert.deepEqual(h.tee,c.holes[i-1].cup);
    for(const [k,p] of [h.tee,h.cup].entries()){
      const [lat,lon]=unproject(c,...p);
      assert.ok(Math.abs(lat-c.route[i][k][0])<1e-6);
      assert.ok(Math.abs(lon-c.route[i][k][1])<1e-6);
      assert.ok(Math.abs(p[0])<c.width/2&&Math.abs(p[1])<c.depth/2);
    }
    assert.ok(h.path.length>=3&&h.path.length<=9);
    assert.ok(h.length>Math.hypot(x-a,z-b));
    assert.equal(field.lie(a,b),'green',h.name);
    assert.ok(['tee','green'].includes(field.lie(x,z)),h.name);
    if(c.tokyo)assert.ok(field.blocks.range(x-500,z-500,x+500,z+500).size>0);
    for(let j=0;j<=125;j++){
      const [u,v]=h.at(h.length*j/125);
      assert.ok(!field.outside(i,u,v));
      assert.ok(Number.isFinite(field.ground(u,v)));
      assert.notEqual(field.surface(u,v),'water',h.name);
      if(j>20)assert.notEqual(field.lie(u,v),'roof',h.name);
    }
    total+=h.length;
    const origin={x:a,y:field.solidHeight(a,b+1)+.115,z:b+1};
    const env={origin,cup:{x:a,z:b},city:field,height:field.solidHeight,support:field.support,surface:field.lie,
      out:(x,z)=>field.outside(i,x,z),wind:{x:0,z:0},density:1};
    const putt=startShot(origin,0,.19,'putter','green');
    while(putt.status==='live')stepBall(putt,1/120,env);
    assert.equal(putt.status,'hole',h.name);
    const from={x,y:field.solidHeight(x,z)+.115,z},[tx,tz]=h.at(200);
    const drive=startShot(from,Math.atan2(tx-x,z-tz),1,'driver');
    env.origin=from;
    while(drive.status==='live')stepBall(drive,1/120,env);
    assert.ok(Number.isFinite(drive.x+drive.y+drive.z));
    assert.ok(Math.hypot(drive.x-x,drive.z-z)>8,h.name);
  }
  const minimum={london:8200,capetown:11000,lasvegas:11000,macau:13300,tainan:17700,kaohsiung:15700,chongqing:9700,miami:11400,
    giza:7200,colosseum:9500,etoile:8500,mutianyu:13000,forbidden:8000,pyramid:9300,
    iceland:40000,newyork:11000,detroit:13000}[c.id];
  if(minimum){
    assert.ok(total>minimum);
    if(c.voyage||c.heritageCity||c.rampart)assert.equal(c.routeKm,Math.round(total/100)/10);
    for(const h of c.holes){
      for(let d=0;d<=h.length;d+=3)for(const edge of [-1,-.5,0,.5,1]){
        const lie=field.lie(...h.at(d,h.width*edge));
        // Paris and Beijing launch from a solid roof on the first hole.
        if(c.highTee&&h===c.holes[0]&&d<18&&lie==='roof')continue;
        if(lie==='water'||lie==='roof')assert.fail(h.name+' at '+d+' m, offset '+edge+' × width hits '+lie);
      }
    }
    const riseAt=(lat,lon)=>{
      const p=project(c,lat,lon);
      return field.solidHeight(...p)-field.ground(...p);
    };
    const structures=field.structures.map(item=>item.mesh.name);
    const first=c.holes[0],last=c.holes.at(-1);
    if(c.voyage){
      for(let i=1;i<c.holes.length;i++)assert.deepEqual(c.holes[i].tee,c.holes[i-1].cup);
      for(const [i,key] of Object.entries(c.startWeather)){
        assert.ok(c.holes[i]&&c.weather[key],c.name+' weather at hole '+i);
      }
      assert.ok(field.sites.length>=5);
      const landmarks=field.structures.filter(s=>s.mesh.finishIndex);
      assert.equal(landmarks.length,field.sites.length);
      for(const {mesh} of landmarks){
        const n=mesh.position.length/3;
        assert.ok(n>0&&mesh.position.every(Number.isFinite)&&mesh.color.every(Number.isFinite),mesh.name);
        assert.equal(mesh.finishIndex.length,n,mesh.name);
        assert.ok(mesh.finishIndex.every(v=>v<=2)&&mesh.index.every(v=>v<n),mesh.name);
      }
      const [name,minHeight]=skylineChecks[c.id],body=landmarks.find(s=>s.mesh.name===name);
      assert.ok(body,name);
      const {x,z}=body,roof=field.solidHeight(x,z);
      assert.ok(roof-field.ground(x,z)>minHeight,name);
      const hit=body.sweep({x,z,y:roof+2},{x,z,y:roof-1},.115);
      assert.ok(hit&&hit.t>0&&hit.t<1,name+' roof collision');
      for(const h of c.holes.filter(h=>h.bridge)){
        const p=h.at(h.length/2);
        assert.equal(field.lie(...p),'deck',h.name);
        assert.ok(Math.abs(field.solidHeight(...p)-h.grade(h.length/2))<.18,h.name);
      }
      if(c.id==='miami'){
        assert.equal(field.lie(3010,1165),'sand');
        assert.equal(field.lie(3106,1165),'water');
      }
      if(c.id==='lasvegas')assert.equal(field.lie(c.lake.x+11,c.lake.z+12),'water');
    }
    if(c.desert){
      assert.equal(c.routeKm,Math.round(total/100)/10);
      assert.ok(data.ruins.length>200);
      assert.equal(c.weather[0],'night');
      assert.equal(c.weather[c.startWeather[13]],'night');
      assert.equal(structures.filter(n=>n==='阿努比斯守像').length,4);
      assert.equal(structures.filter(n=>n==='月下駝隊').length,3);
      assert.ok(structures.includes('法老王座'));
      assert.ok(structures.filter(n=>n==='赤砂岩峽谷').length>55);
      for(const {mesh,x,y,z,sweep} of field.structures){
        if(mesh.ornament){
          assert.equal(mesh.ornament.length,mesh.position.length);
          assert.ok(mesh.ornament.every(Number.isFinite));
        }
        if(mesh.name==='阿努比斯守像'||mesh.name==='金蓮柱'||mesh.name==='赤砂岩峽谷'){
          const hit=sweep({x,y:y+220,z},{x,y:y-3,z},.115);
          assert.ok(hit&&hit.t>0&&hit.t<1,mesh.name+' has a playable collision surface');
        }
      }
      assert.equal(field.lie(-1420,850),'sand');
      for(const [name,x,z,rise] of [['古夫金字塔',0,0,138.5],['卡夫拉金字塔',-334,358,136.4],
        ['孟卡拉金字塔',-572,743,63],['獅身人面像',340.6,437,20]]){
        const monument=field.structures.find(s=>s.mesh.name===name);
        const y=field.ground(x,z)+6;
        assert.ok(monument);
        assert.ok(monument.sweep({x:x+135,y,z},{x:x-135,y,z},.115),name+' catches fast drives');
        assert.ok(Math.abs(field.solidHeight(x,z)-monument.y-rise)<.05,name);
      }
    }
    if(c.id==='colosseum'||c.id==='pyramid'){
      const bridge=c.holes.find(h=>h.bridge);
      const mid=bridge.at(bridge.length/2);
      assert.equal(field.lie(...mid),'deck');
      assert.ok(field.support(...mid,1)<0);
    }
    if(c.id==='colosseum'){
      assert.ok(structures.includes('羅馬競技場拱廊'));
      const [x,z]=first.tee;
      assert.ok(field.solidHeight(x+60,z)>field.ground(x,z)+5);
    }
    if(c.highTee){
      const height=field.solidHeight(...first.tee)-field.ground(...first.tee);
      assert.ok(height>(c.id==='etoile'?49:13));
      assert.equal(field.lie(...first.tee),'tee');
      const [x,z]=first.tee,y=field.solidHeight(x,z)+.115,[a,b]=first.at(208);
      const heading=Math.atan2(a-x,z-b);
      for(const offset of [-.22,0,.22]){
        const s=Math.sin(heading+offset),v=Math.cos(heading+offset);
        const camera={x:x-7.7*s+.72*v,y:y+5.3,z:z+7.7*v+.72*s};
        assert.equal(field.cameraLimit({x,y:y+.32,z},camera),1,'roof must not hide tee');
      }
    }
    if(c.rampart){
      assert.equal(structures.length,18);
      const [x,z]=first.at(100),[u,v]=first.at(100,12),y=field.ground(x,z)+.44;
      const hit=field.structures[0].sweep({x,y,z},{x:u,y,z:v},.115);
      assert.ok(hit&&hit.t>0&&hit.t<1,'lateral shot caught by parapet');
      assert.ok(Math.max(...c.holes.map(h=>field.ground(...h.tee)))-
        Math.min(...c.holes.map(h=>field.ground(...h.cup)))>450);
    }
    if(c.id==='pyramid'){
      assert.ok(riseAt(48.86061,2.33764)>21);
      const [x,z]=last.cup;
      assert.equal(field.solidHeight(x,z),field.ground(x,z));
      assert.ok(field.support(x,z,500)>300,'upper tower still catches a high shot');
    }
    if(c.id==='iceland'){
      for(const name of ['斯科加瀑布','索爾黑馬冰舌','飛機殘骸','迪霍拉里海拱','玄武岩柱']){
        assert.ok(structures.includes(name));
      }
      assert.ok(riseAt(63.40471,-19.04642)>24);
      assert.equal(field.lie(-12496,-7035),'water');
      assert.equal(field.lie(-5000,1200),'sand');
    }
    if(c.id==='newyork'){
      assert.equal(riseAt(40.74846,-73.98631),443);
      assert.ok(riseAt(40.741,-73.98999)>84,'Flatiron at its projected site');
      assert.equal(riseAt(40.712743,-74.01338),541);
      // A high ball must also hit the sloping glass shell above the podium.
      const [x,z]=project(c,40.712743,-74.01338),y=field.ground(x,z)+190;
      const s={x:x-28,y,z,vx:70,vy:0,vz:0,phase:'flight'};
      field.collide(s,{x:x-34,y,z},.115);
      assert.ok(s.vx<0&&s.x<x-30.5);
    }
    if(c.id==='detroit'){
      assert.ok(riseAt(42.328989,-83.039767)>226);
      assert.ok(structures.includes('大使橋'));
      const bridge=c.holes[2],d=bridge.length*.5;
      const mid=bridge.at(d);
      assert.equal(field.lie(...mid),'deck');
      assert.ok(field.solidHeight(...mid)>6);
      assert.ok(field.support(...mid,1)<0);
      for(const side of [-32,32])assert.equal(field.lie(...bridge.at(d,side)),'water');
    }
  }
  if(c.tokyo){
    assert.ok(total>18000);
    const [x,z]=project(c,35.6595,139.7005),[u,v]=project(c,35.7295,139.7109);
    assert.ok(Math.hypot(x-u,z-v)>7700&&Math.hypot(x-u,z-v)<7900);
  }
  if(c.id==='taroko'){
    assert.equal(field.lie(6000,3275),'rock','marble wall above the Liwu River');
    assert.equal(field.lie(8000,3160),'rock','exposed marble on the riverbank');
    assert.equal(field.lie(8000,3130),'water','channel beside the marble shore');
    assert.equal(field.lie(19317,-875),'rock','seaward marble outcrop');
    assert.equal(field.lie(19317,-600),'water','ocean below the cliff');
  }
  const [x,z]=c.holes[0].tee;
  const rise=field.solidHeight(x,z)-field.ground(x,z);
  if(c.id==='taipei')assert.ok(rise>368&&rise<371);
  if(c.id==='hongkong')assert.ok(rise>14&&rise<18);
  for(const {x0,z0,n,values,step,stepZ} of field.tiles){
    for(let j=0;j<=n;j++){
      for(const [a,b] of [[0,j],[n,j],[j,0],[j,n]]){
        const y=field.ground(x0+a*step,z0+b*stepZ);
        assert.ok(Math.abs(values[b*(n+1)+a]-y)<.0004,'seam at '+[x0,z0,a,b]);
      }
    }
  }
});

test('OB records the crossing. Relief is legal, no closer and never on a roof',()=>{
  const origin={x:-.21,y:2,z:0};
  const env={origin,cup:{x:120,z:0},height:()=>0,surface:(x,z)=>x>-3?'roof':'fairway',
    wind:{x:0,z:0},density:1,out:(x,z)=>x>0};
  const s=startShot(origin,Math.PI/2,1,'driver');
  assert.equal(stepBall(s,1/120,env),'ob');
  assert.ok(Math.abs(s.crossing.x)<.001);
  const drop=findRelief(env,s.crossing);
  assert.ok(drop.x<=-3&&drop.penalty===2&&drop.distance>=120);
  assert.equal(findRelief(env,s.crossing,true).penalty,1);
  assert.equal(findRelief({...env,surface:()=> 'water'},s.crossing),null);
});


test('City lots beside streets stay visible without crossing a playing corridor',()=>{
  const lot=[-45,7,45,7,45,24,-45,24];
  assert.equal(overlapsCorridor(lot,[-25,0],[25,0],6),false);
  assert.equal(overlapsCorridor(lot,[-25,0],[25,0],8),true);
  assert.equal(overlapsCorridor(lot,[0,0],[0,35],1),true);
});

test('Parked street furniture stops a low ball and supplies its top surface',()=>{
  const c={id:'shanghai',width:1000,depth:1000,holes:[]};
  const field=makeRegionalTerrain(c,{roads:[],blocks:[],parks:[],water:[],nx:1,nz:1,heights:new Int16Array([24,24,24,24])});
  field.addStreetSolid(0,6,0,1.5,4,1.3,Math.PI/4);
  assert.equal(field.support(0,0,9),7.3);
  assert.ok(field.cameraLimit({x:-5,y:6.7,z:0},{x:5,y:6.7,z:0})<.5);
  const q=Math.SQRT1_2;
  const a={x:-2.2*q,y:6.5,z:2.2*q};
  const s={x:q,y:6.5,z:-q,vx:70*q,vy:0,vz:-70*q,phase:'flight'};
  field.collide(s,a,.115);
  assert.ok(s.vx<0&&s.vz>0&&s.x<0);
});

test('a flat roof has a clear centre and collidable parapets at the edge',()=>{
  const course={id:'shanghai',width:1000,depth:1000,holes:[]};
  const p=[-6,-5,6,-5,6,5,-6,5];
  const field=makeRegionalTerrain(course,{roads:[],blocks:[[12,...p]],parks:[],water:[],nx:1,nz:1,
    heights:new Int16Array([24,24,24,24])});
  const [lot]=field.blocks.near(0,0);
  assert.equal(lot.parapets.length,4);
  assert.equal(field.support(0,0,100),lot.top);
  assert.equal(field.support(5.9,0,100),lot.top+.74);
  assert.ok(field.cameraLimit({x:0,y:lot.top+.4,z:0},{x:9,y:lot.top+.4,z:0})<.68);
  const a={x:3,y:lot.top+.115,z:0},s={x:9,y:a.y,z:0,vx:70,vy:0,vz:0,phase:'roll'};
  field.collide(s,a,.115);
  assert.ok(s.vx<0&&s.x<5.73);
});
