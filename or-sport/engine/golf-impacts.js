import * as T from 'three';

// One reusable buffer for overlapping puffs and ballistic grains. Sizes are
// world-space diameters, projected for the follow camera and the orbit view.
export function createImpacts(scene,mobile,reduce){
  const capacity=mobile?128:224;
  const geometry=new T.BufferGeometry();
  geometry.setDrawRange(0,0);
  const position=new T.BufferAttribute(new Float32Array(capacity*3),3);
  const tint=new T.BufferAttribute(new Float32Array(capacity*3),3);
  const style=new T.BufferAttribute(new Float32Array(capacity*4),4);
  for(const [name,data] of Object.entries({position,tint,style})){
    geometry.setAttribute(name,data.setUsage(T.DynamicDrawUsage));
  }
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{pixels:{value:1}},
    vertexShader:`
      uniform float pixels;
      attribute vec3 tint;
      attribute vec4 style;
      varying vec3 vColor;
      varying vec3 vShape;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(style.x*pixels*projectionMatrix[1][1]/max(.1,-p.z),1.3,192.);
        vColor=tint;
        vShape=style.yzw;
      }`,
    fragmentShader:`
      varying vec3 vColor;
      varying vec3 vShape;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float c=cos(vShape.z),s=sin(vShape.z);
        q=mat2(c,-s,s,c)*q;
        float r=length(q);
        float alpha;
        if(vShape.y<.5){
          float cloud=1.-smoothstep(.04,.96,r);
          alpha=cloud*cloud*(.89+.11*sin(q.x*9.+sin(q.y*6.)));
        }else{
          q.x*=vShape.y;
          alpha=1.-smoothstep(.55,1.,length(q));
        }
        if(alpha<.008)discard;
        gl_FragColor=vec4(vColor,alpha*vShape.x);
        #include <colorspace_fragment>
      }`
  });
  const points=new T.Points(geometry,material);
  points.name='落點 · 沙塵與草屑';
  points.frustumCulled=false;
  points.visible=false;
  points.renderOrder=4;
  points.onBeforeRender=renderer=>{material.uniforms.pixels.value=renderer.domElement.height*.5};
  scene.add(points);
  const particles=Array.from({length:capacity},()=>({life:0,color:new T.Color()}));
  let cursor=0;
  const rand=Math.random;
  function burst(s,kind,speed,wind,wet,weather){
    if(speed<1.2||kind==='wood'||kind==='wall'||kind==='water')return;
    const sand=kind==='sand',hard=['rock','street','deck','roof'].includes(kind);
    const grass=['deepRough','rough','jungle','leaves'].includes(kind);
    const snow=weather==='snow'&&!hard;
    const strength=Math.min(1.45,Math.sqrt(speed/13));
    const grit=snow?0xe9f6ff:sand?0xb08249:hard?0xa79e92:0x91623b;
    const dust=snow?0xf4fbff:sand?0xf0d1a0:hard?0xc4bcae:0xd9b67b;
    const count=Math.ceil((mobile?40:66)*strength*(sand?1.45:hard?.45:1)*(reduce?.22:1));
    const dry=snow?1:1-wet*.87;
    const speedXZ=Math.max(1,Math.hypot(s.vx,s.vz));
    for(let j=0;j<count;j++){
      const puff=j<count*(grass?.24:sand?.46:.34)*dry;
      const blade=!puff&&!sand&&!snow&&!hard&&(grass||rand()<.38);
      if(kind==='leaves'&&puff)continue;
      const p=particles[cursor++%capacity],a=rand()*Math.PI*2;
      const spread=strength*(reduce?.45:1)*(puff?.65+rand()*1.95:rand()*4.4);
      const drift=rand()*strength*(puff?1.2:2.3);
      p.x=s.x;p.y=s.y-(kind==='leaves'?0:.07);p.z=s.z;
      p.vx=Math.cos(a)*spread+drift*s.vx/speedXZ;
      p.vz=Math.sin(a)*spread+drift*s.vz/speedXZ;
      p.vy=puff?.46+rand()*.86:(.9+rand()*(sand?4.9:3.8))*strength;
      p.wx=wind.x;p.wz=wind.z;
      p.age=0;p.life=(puff?.62+.58*rand():.26+.56*rand())*(reduce?.45:1);
      p.diameter=puff?(.7+1.1*rand())*strength*(sand?1.38:1):.025+rand()*(blade?.115:.065);
      p.opacity=puff?(sand?.37:grass?.24:.34)*dry:.98;
      p.shape=puff?0:blade?3.3:1.16;
      p.angle=rand()*6.28;
      p.color.setHex(puff?dust:blade?(rand()>.43?0x779345:0x35592c):grit).multiplyScalar(.78+rand()*.4);
    }
    points.visible=true;
  }
  function update(dt){
    if(!points.visible)return;
    let n=0;
    for(const p of particles){
      if(!p.life)continue;
      p.age+=dt;
      const t=p.age,f=t/p.life,puff=!p.shape;
      const rise=p.vy*t-(puff?.26:4.905)*t*t;
      if(f>=1||rise<-.07){p.life=0;continue}
      const drift=t*t*(puff?.24:.055),spread=t*(1-f*(puff?.52:.19));
      position.setXYZ(n,p.x+p.vx*spread+p.wx*drift,p.y+rise,p.z+p.vz*spread+p.wz*drift);
      tint.setXYZ(n,p.color.r,p.color.g,p.color.b);
      style.setXYZW(n++,p.diameter*(puff?.38+f*1.55:1),p.opacity*(1-f*f),p.shape,p.angle+t*(puff?.52:11));
    }
    geometry.setDrawRange(0,n);
    points.visible=n>0;
    position.needsUpdate=tint.needsUpdate=style.needsUpdate=true;
  }
  function reset(){for(const p of particles)p.life=0;geometry.setDrawRange(0,0);points.visible=false}
  return {burst,update,reset,dispose(){points.removeFromParent();geometry.dispose();material.dispose()}};
}
