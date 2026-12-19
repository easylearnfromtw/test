import test from 'node:test';
import assert from 'node:assert/strict';
import {createPuttingCamera} from '../engine/putting-camera.js';
import {PUTTING_COURSES,puttingHeading} from '../engine/putting-course.js';

const holes=PUTTING_COURSES.flatMap(course=>course.holes);
const aspects=[320/740,390/844,1,16/9,844/390];
const modes=['line','low','overhead'];
const ballAt=(lane,s)=>{
  const {x,y,z}=lane.at(s);
  return {x,y:y+.115,z};
};

// Project into normalized device coordinates with the game's YXZ rotation.
function project(camera,point,aspect){
  const {angle,pitch,fov}=camera;
  const dx=point.x-camera.x,dy=point.y-camera.y,dz=point.z-camera.z;
  const forward=dx*Math.sin(angle)-dz*Math.cos(angle);
  const depth=forward*Math.cos(pitch)-dy*Math.sin(pitch);
  assert.ok(depth>.08&&depth<750);
  const scale=depth*Math.tan(fov*Math.PI/360);
  return {
    x:(dx*Math.cos(angle)+dz*Math.sin(angle))/(scale*aspect),
    y:(forward*Math.sin(pitch)+dy*Math.cos(pitch))/scale
  };
}

test('all putting views frame the tee and the whole target on phones and wide screens',()=>{
  for(const {lane,name} of holes)for(const aspect of aspects)for(const mode of modes){
    const ball=ballAt(lane,0);
    const camera=createPuttingCamera().frame(lane,ball,puttingHeading(lane,ball.x,ball.z),aspect,mode,0);
    const start=project(camera,ball,aspect);
    const label=[name,mode,aspect].join(' ');
    assert.ok(Math.abs(start.x)<.001&&start.y<-.3&&start.y>-.78,label);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,r=lane.stage.radius;
      const p=lane.at(lane.length+r*Math.cos(a),r*Math.sin(a));
      p.y+=.054;
      const target=project(camera,p,aspect);
      assert.ok(Math.abs(target.x)<.75&&target.y>.1&&target.y<.76,label);
    }
  }
});

test('both edges of all twenty overhead routes stay visible between tee and target',()=>{
  for(const {lane,name} of holes)for(const aspect of aspects){
    const camera=createPuttingCamera().frame(lane,ballAt(lane,0),0,aspect,'overhead',0);
    for(let i=0;i<=48;i++){
      for(const side of [-1,1]){
        const edge=lane.at(lane.length*i/48,side*(lane.stage.width+.15));
        const p=project(camera,edge,aspect);
        assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.8,name+' '+aspect);
      }
    }
  }
});

test('the overhead camera stays on the lane even while aiming, reversing and rolling',()=>{
  for(const {lane} of holes){
    const camera=createPuttingCamera();
    const from=camera.frame(lane,ballAt(lane,0),0,.46,'overhead',0);
    for(let i=0;i<=100;i++){
      const point=ballAt(lane,lane.length*i/100);
      const next=camera.frame(lane,point,Math.PI*i/50,.46,'overhead',1/60);
      assert.deepEqual(next,from);
      const {x,y}=project(next,point,.46);
      assert.ok(Math.abs(x)<.75&&Math.abs(y)<.75);
    }
  }
});

test('the ball stays centred across grade changes, slow frames and angle wraparound',()=>{
  for(const {lane} of holes)for(const mode of ['line','low']){
    const camera=createPuttingCamera();
    let last;
    for(let i=0;i<=360;i++){
      const point=ballAt(lane,lane.length*i/360);
      const view=camera.frame(lane,point,i<180?Math.PI-.03:-Math.PI+.03,.46,mode,i%2?.06:1/120);
      const {x,y}=project(view,point,.46);
      assert.ok(Math.abs(x)<1e-6&&Math.abs(y+(mode==='low'?.34:.46))<1e-6);
      if(last){
        assert.ok(Math.abs(view.angle-last.angle)<.04);
        assert.ok(Math.abs(view.pitch-last.pitch)<.06);
      }
      last=view;
    }
    camera.reset();
    assert.equal(camera.frame(lane,ballAt(lane,0),1,1.5,mode,0).angle,1);
  }
});

test('the launch sightline clears ramp crests on the way to each stopping circle',()=>{
  for(const {lane,name} of holes)for(const mode of ['line','low'])for(const aspect of aspects){
    const ball=ballAt(lane,0);
    const view=createPuttingCamera().frame(lane,ball,puttingHeading(lane,ball.x,ball.z),aspect,mode,0);
    for(let n=1;n<100;n++){
      const t=n/100;
      const ground=lane.surface(view.x+(lane.goal.x-view.x)*t,view.z+(lane.goal.z-view.z)*t);
      const ray=view.y+(lane.goal.y+.054-view.y)*t;
      assert.ok(ray>ground.y+.029,[name,mode,aspect,t].join(' '));
    }
  }
});

test('a rolling ball stays in sight below the steep Paris ramps',()=>{
  const paris=PUTTING_COURSES.find(course=>course.id==='arc');
  for(const {lane} of paris.holes)for(const aspect of aspects)for(const mode of ['line','low']){
    const heading=puttingHeading(lane,lane.start.x,lane.start.z);
    const camera=createPuttingCamera();
    for(let i=0;i<=120;i++){
      const ball=ballAt(lane,lane.length*i/120);
      const eye=camera.frame(lane,ball,heading,aspect,mode,1/30);
      for(let j=1;j<=16;j++){
        const t=j/16;
        const q=lane.surface(ball.x+(eye.x-ball.x)*t,ball.z+(eye.z-ball.z)*t);
        assert.ok(ball.y+(eye.y-ball.y)*t>q.y+.029);
      }
    }
  }
});
