import * as T from 'three';
import {forEachJet} from './lasvegas-landmarks.js?v=210';

// The stone fixtures are collidable. Mist and light never alter a shot.
export function vegasLights(stage,field,clock,mobile){
  const site=name=>field.structures.find(s=>s.mesh.name===name);
  const hotel=site('盧克索金字塔'),lake=site('百樂宮音樂噴泉');
  const cone=new T.CylinderGeometry(22,3.9,760,16,8,true);
  const {uv}=cone.attributes,rgba=[];
  for(let i=0;i<uv.count;i++)rgba.push(.56,.78,1,.44*(1-uv.getY(i))**2.6);
  cone.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  const shaft=new T.Mesh(cone,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }));
  shaft.position.set(hotel.x,hotel.y+111+380,hotel.z);
  stage.add(shaft);

  const particles=new T.BufferGeometry(),vertices=[],drops=mobile?26:52;
  forEachJet((x,z,blue)=>{
    for(let j=0;j<drops;j++)vertices.push(x,(j+.5)/drops+(blue?1:0),z);
  });
  particles.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  particles.boundingSphere=new T.Sphere(new T.Vector3(0,16,0),112);
  const spray=new T.Points(particles,new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock;
      varying vec4 tint;
      void main(){
        float phase=position.z*.067+position.x*.118;
        float age=fract(position.y+clock*.21);
        float pulse=.5+.5*sin(phase-clock*1.6);
        float height=4.+pulse*pulse*(abs(position.x)<.1?32.:16.);
        float drift=sin(phase+clock*.74);
        vec3 p=vec3(position.x,4.*height*age*(1.-age),position.z);
        p.xz+=age*vec2(drift*6.,sin(phase+clock)*3.);
        p.xz+=age*age*vec2(sin(position.y*421.),cos(position.y*537.))*2.;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(500./max(1.,-eye.z),1.,14.);
        tint=vec4(mix(vec3(1.,.92,.72),vec3(.5,.87,1.),floor(position.y)),.86-.62*age);
      }`,
    fragmentShader:`
      varying vec4 tint;
      void main(){
        float falloff=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(tint.rgb,tint.a*falloff);
        #include <colorspace_fragment>
      }`
  }));
  spray.position.set(lake.x,lake.y+.09,lake.z);
  stage.add(spray);
  return (x,z,weather)=>{
    shaft.visible=weather==='night'||weather==='sunset';
    spray.visible=Math.hypot(lake.x-x,lake.z-z)<1250;
  };
}

// Calçada portuguesa in the pedestrian square, aligned with the street.
export function senadoPaving(ctx,[x,z]){
  ctx.save();
  ctx.translate(x,z);ctx.rotate(.84);
  ctx.beginPath();
  ctx.moveTo(-14,26);ctx.lineTo(-22,-12);ctx.lineTo(-9,-72);
  ctx.lineTo(8,-72);ctx.lineTo(19,12);ctx.lineTo(13,26);ctx.closePath();
  ctx.clip();
  ctx.fillStyle='#dad2bc';ctx.fillRect(-23,-72,46,98);
  ctx.lineWidth=1.45;ctx.strokeStyle='#494b46';
  for(let y=-72;y<30;y+=5.6){
    ctx.beginPath();
    for(let i=-23;i<=23;i+=.5)ctx.lineTo(i,y+1.4*Math.sin(i*.37));
    ctx.stroke();
  }
  // Preserve the shared tee and green on top of the paving.
  ctx.globalCompositeOperation='destination-out';
  ctx.beginPath();ctx.arc(0,0,13,0,2*Math.PI);ctx.fill();
  ctx.restore();
}
