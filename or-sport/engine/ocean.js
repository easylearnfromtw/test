import {surfaceFilter} from './surface-filter.js?v=204';
import {auroraShader} from './aurora.js?v=203';
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';

/* OR-sport Ocean Engine v0.6. Original analytic waves, procedural coastal
   distance field and shoreline shading. Three.js MIT planar reflection.
   The visual water level is fixed; gameplay hazard/penalty stays in golf.js. */
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const WATER_BOUNDS={left:-66,right:66,top:-106,bottom:76};
export function waterProfile(id,mobile,canReflect=true){return {size:mobile?512:1024,interval:mobile?3:1,reflect:canReflect,mode:id==='alps'?'lake':id==='maldives'?'lagoon':'coast'}}
export function shoreField(surface,n=192,bounds=WATER_BOUNDS){const {left,right,top,bottom}=bounds,d=new Float32Array(n*n),wet=new Uint8Array(n*n),dx=(right-left)/(n-1),dz=(bottom-top)/(n-1),diag=Math.hypot(dx,dz);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,a=left+x*dx,b=top+y*dz,w=surface(a,b)==='water'||(!bounds.world&&(a< -63||a>63||b< -104||b>74));wet[i]=w?1:0;d[i]=w?1e5:0}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(x>0)d[i]=Math.min(d[i],d[i-1]+dx);if(y>0)d[i]=Math.min(d[i],d[i-n]+dz);if(x>0&&y>0)d[i]=Math.min(d[i],d[i-n-1]+diag);if(x<n-1&&y>0)d[i]=Math.min(d[i],d[i-n+1]+diag)}
 for(let y=n-1;y>=0;y--)for(let x=n-1;x>=0;x--){const i=y*n+x;if(x<n-1)d[i]=Math.min(d[i],d[i+1]+dx);if(y<n-1)d[i]=Math.min(d[i],d[i+n]+dz);if(x<n-1&&y<n-1)d[i]=Math.min(d[i],d[i+n+1]+diag);if(x>0&&y<n-1)d[i]=Math.min(d[i],d[i+n-1]+diag)}
 const rgba=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){rgba[i*4]=Math.round(clamp(d[i]/16,0,1)*255);rgba[i*4+1]=wet[i]*255;rgba[i*4+2]=Math.round(Math.sqrt(clamp(d[i]/16,0,1))*255);rgba[i*4+3]=255}return {rgba,wet,distance:d}}
export function waterWind(mag,mode){const lake=mode==='lake';return {amplitude:clamp(.055+mag*.028,.055,.43)*(lake?.65:1),speed:(.45+mag*.11)*(lake?.78:1),foam:clamp(mag/10,.1,1)*(lake?.22:1)}}
const vertexShader=`
 uniform mat4 textureMatrix;
 uniform sampler2D shoreMap;uniform vec4 shoreBounds;uniform vec2 windDir;uniform float time,waveAmplitude,lake;
 varying vec4 vProj;
 varying vec3 vWorld;
 void main(){
   vec4 p=vec4(position,1.);
   vWorld=(modelMatrix*p).xyz;
   vProj=textureMatrix*p;
   vec2 wp=vWorld.xz,wd=normalize(windDir+vec2(.0001));vec2 uv=(wp-shoreBounds.xy)/shoreBounds.zw;
   float shoreFade=1.;if(uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.){vec4 s=texture2D(shoreMap,uv);shoreFade=smoothstep(.015,.18,s.r)*smoothstep(.4,.9,s.g);}
   vec2 side=vec2(-wd.y,wd.x);float k=mix(.085,1.1,lake);
   float swell=sin(dot(wp,wd)*k-time*1.2)*.65+sin(dot(wp,normalize(wd+side*.6))*k*1.65-time*1.7)*.35;
   p.z+=swell*waveAmplitude*mix(.38,.26,lake)*shoreFade;
   vWorld=(modelMatrix*p).xyz;
   gl_Position=projectionMatrix*modelViewMatrix*p;
 }`;
const fragmentShader=`
 ${surfaceFilter}
 uniform sampler2D tDiffuse,shoreMap;
 uniform vec3 color,shallowColor,deepColor,skyColor,sunColor,sunDir;
 uniform vec2 windDir;
 uniform vec4 shoreBounds;
 uniform float time,waveAmplitude,waveSpeed,foamStrength,reflectStrength,lake,lagoon,fogDensity,sunStrength;
 varying vec4 vProj;
 varying vec3 vWorld;
 void main(){
   vec2 p=vWorld.xz,wd=normalize(windDir+vec2(.0001)),side=vec2(-wd.y,wd.x);
   vec2 d1=wd,d2=normalize(wd*.8+side*.55),d3=normalize(wd*.38-side*.92);
   float t=time;
   float a=dot(p,d1)*1.18-t*1.8;
   float b=dot(p,d2)*2.75-t*2.4;
   float c=dot(p,d3)*5.1-t*3.15;
   float d=dot(p,normalize(wd*.87+side*.49))*13.6-t*5.4;
   float e=dot(p,normalize(wd*.76-side*.65))*20.1-t*7.1;
   // Use one visibility weight per wave for both colour and normal.
   vec3 waves=vec3(orBand(fwidth(a)),orBand(fwidth(b)),orBand(fwidth(c)));
   vec2 ripples=vec2(orBand(fwidth(d)),orBand(fwidth(e)));
   float gustBand=.78+.22*sin(dot(p,wd)*.29-t*.67+sin(dot(p,side)*.17));
   vec2 grad=waveAmplitude*gustBand*(d1*cos(a)*waves.x*.74+d2*cos(b)*waves.y*.49+d3*cos(c)*waves.z*.30+normalize(wd*.87+side*.49)*cos(d)*ripples.x*.20+normalize(wd*.76-side*.65)*cos(e)*ripples.y*.075);
   // Suppress subpixel wave highlights at glancing angles and high altitudes.
   float footprint=length(fwidth(p));
   float detail=1.-smoothstep(.045,.65,footprint);
   grad*=detail;
   vec3 N=normalize(vec3(-grad.x,1.,-grad.y));
   vec3 V=normalize(cameraPosition-vWorld);
   float fresnel=.025+.975*pow(1.-clamp(dot(N,V),0.,1.),5.);
   vec2 uv=(p-shoreBounds.xy)/shoreBounds.zw;
   vec4 shore=vec4(1.,1.,1.,1.);
   if(uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.)shore=texture2D(shoreMap,uv);
   // Evaluate derivatives before discarding any shoreline fragments.
   float causticU=dot(p,d2)*2.1+sin(dot(p,d3)*2.4-t*.7)+t*.2;
   float causticV=dot(p,d3)*2.9+sin(dot(p,d1)*1.8+t*.4);
   float focus=1.-smoothstep(.09,.56,max(fwidth(causticU),fwidth(causticV)));
   float shoreDist=shore.r*16.;
   float crestPhase=shoreDist*3.1-t*2.25+sin(dot(p,side)*.8)*.95+sin(dot(p,d3)*1.6)*.36;
   float crest=mix(.31,smoothstep(.16,.81,sin(crestPhase)),orBand(fwidth(crestPhase)*1.5));
   #if !defined(COASTAL) && !defined(VALLEY)
   if(shore.g<.42)discard;
   #endif
   float depth=smoothstep(0.,.92,shore.r);
   vec3 base=mix(shallowColor,deepColor,depth);
   #ifdef ATOLL
     float rad=length(p),bearing=atan(p.y,p.x);
     float reefs=sin(.062*p.x+sin(.03*p.y)*3.)*.4+sin(.107*p.y+p.x*.044)*.31+sin(dot(p,vec2(.148,.081)))*.24;
     float shelf=smoothstep(480.,690.,rad+33.*sin(bearing*5.)+55.*reefs);
     float turquoise=smoothstep(-.6,.75,reefs+.4*sin(p.x*.017-p.y*.023));
     base=mix(vec3(.012,.38,.52),vec3(.045,.77,.67),turquoise);
     base=mix(base,vec3(.009,.095,.26),shelf);
     base=mix(vec3(.43,.89,.76),base,smoothstep(0.,.86,shore.r));
   #endif
   float caustic=focus*pow(max(0.,1.-abs(sin(causticU))),7.);
   caustic*=pow(max(0.,1.-abs(sin(causticV))),4.);
   base+=vec3(.10,.20,.16)*caustic*detail*.35*(1.-depth)*mix(.32,1.,lagoon);
   float ripple=sin(a)*waves.x*.38+sin(b)*waves.y*.23+sin(c)*waves.z*.15+sin(d)*ripples.x*.035+sin(e)*ripples.y*.01;
   base*=1.+ripple*detail*clamp(waveAmplitude*1.1,.025,.22)*gustBand;
   vec2 refUV=vProj.xy/max(.001,vProj.w);
   vec3 reflection=skyColor;
   #ifdef POLAR_SKY
   if(polar.x>0.){
     // This coast does not use a second render pass. Sample the same curtains
     // along the reflection vector, broadened by the normal of the swell.
     vec3 reflected=reflect(-V,normalize(mix(vec3(0.,1.,0.),N,.36)));
     reflection+=northernLights(reflected,.025)*.62;
     base*=vec3(.28,.35,.48);
   }
   #endif
   if(reflectStrength>.001&&vProj.w>0.){
     vec2 edge=clamp(refUV,vec2(.002),vec2(.998));
     vec2 distort=grad*.021*(1.-lake*.55);
     vec3 refl=texture2D(tDiffuse,clamp(edge+distort,vec2(.002),vec2(.998))).rgb;
     reflection=mix(skyColor,refl,reflectStrength);
   }
   #ifdef COASTAL
   vec3 col=mix(base,reflection,clamp(fresnel*.60+.065,0.,.94));
   #else
   vec3 col=mix(base,reflection,clamp(fresnel*.90+.13,0.,.94));
   #endif
   vec3 H=normalize(V+normalize(sunDir));
   float spec=pow(max(dot(N,H),0.),mix(48.,20.,clamp(waveAmplitude*2.5,0.,1.)));
   col+=sunColor*spec*sunStrength*.16*mix(.35,1.,detail);
   float shoreFoam=(1.-smoothstep(.15,1.7+foamStrength*1.2,shoreDist))*crest;
   float lip=(1.-smoothstep(.05,.70,shoreDist))*.47;
   float whitecap=0.;
   float foam=clamp((shoreFoam+lip)*mix(.90,.20,lake)*(.4+foamStrength*.65)+whitecap,0.,.92);
   col=mix(col,vec3(.82,.92,.88),foam);
   float distanceToCamera=length(cameraPosition-vWorld);
   #ifdef COASTAL
   float fog=1.-exp(-pow(fogDensity*distanceToCamera*.65,2.));
   #else
   float fog=1.-exp(-fogDensity*fogDensity*distanceToCamera*distanceToCamera);
   #endif
   col=mix(col,skyColor,clamp(fog,0.,.98));
   gl_FragColor=vec4(max(col,vec3(0.)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
function createWaterShader(course,texture){const mode=course.id,lagoon=mode==='maldives'||mode==='miami',lake=mode==='alps'||course.mountain||!!course.lake,river=mode==='shanghai'||mode==='london'||mode==='chongqing';return{name:'OR Ocean v0.7 wind',uniforms:{color:{value:new T.Color(course.water)},tDiffuse:{value:texture},textureMatrix:{value:new T.Matrix4()},shoreMap:{value:texture},shallowColor:{value:new T.Color(lagoon?0x56d8ca:river?0x938c70:lake?0x6399a0:0x5695a0)},deepColor:{value:new T.Color(lagoon?0x126c91:river?0x48585a:lake?0x315f78:0x254f65)},skyColor:{value:new T.Color(course.sky)},sunColor:{value:new T.Color(0xffecd0)},sunDir:{value:new T.Vector3(-.4,.8,.4)},windDir:{value:new T.Vector2(1,0)},shoreBounds:{value:new T.Vector4(WATER_BOUNDS.left,WATER_BOUNDS.top,WATER_BOUNDS.right-WATER_BOUNDS.left,WATER_BOUNDS.bottom-WATER_BOUNDS.top)},time:{value:0},waveAmplitude:{value:.15},waveSpeed:{value:1},foamStrength:{value:.5},reflectStrength:{value:0},lake:{value:lake?1:0},lagoon:{value:lagoon?1:0},fogDensity:{value:.004},sunStrength:{value:1}},vertexShader,fragmentShader}}
export function createOcean({windAxis,scene,stage,renderer,course,mobile,surface,aurora}){if(!course.water)return null;
 const isLake=course.id==='alps'||course.mountain||!!course.lake,canReflect=!course.regional&&!!renderer.extensions.has('EXT_color_buffer_float'),profile=waterProfile(isLake?'alps':course.id,mobile,canReflect),n=course.regional?180:course.world?(mobile?320:512):(mobile?144:224),wb=course.lake?{left:course.lake.x-course.lake.rx,right:course.lake.x+course.lake.rx,top:course.lake.z-course.lake.rz,bottom:course.lake.z+course.lake.rz,world:true}:course.world?{left:course.bounds.x0,right:course.bounds.x1,top:course.bounds.z0,bottom:course.bounds.z1,world:true}:WATER_BOUNDS,field=shoreField(surface,n,wb),mask=new T.DataTexture(field.rgba,n,n,T.RGBAFormat);mask.minFilter=T.LinearFilter;mask.magFilter=T.LinearFilter;mask.generateMipmaps=false;mask.needsUpdate=true;
 const group=new T.Group();group.name='OR Ocean Engine v0.6';stage.add(group);
 const areas=course.waterAreas||[];const bounds=isLake&&areas.length?{x0:Math.min(...areas.map(q=>q[0]-q[2]))-1,x1:Math.max(...areas.map(q=>q[0]+q[2]))+1,z0:Math.min(...areas.map(q=>q[1]-q[3]))-1,z1:Math.max(...areas.map(q=>q[1]+q[3]))+1}:null;const geometry=bounds?new T.PlaneGeometry(bounds.x1-bounds.x0,bounds.z1-bounds.z0,mobile?48:80,mobile?64:100):new T.PlaneGeometry(course.designed&&!course.regional?11000:course.world?course.width*1.8:700,course.designed&&!course.regional?11000:course.world?course.depth*1.8:700,mobile?80:128,mobile?80:128);
 const shader=createWaterShader(course,mask);
 if(course.designed)shader.fragmentShader='#define COASTAL\n'+
   (course.id==='maldives'?'#define ATOLL\n':'')+fragmentShader;
 // A mountain stream can be narrower than one shore texel. The heightfield
 // itself clips the water at its exact bank; the mask only shades shallows.
 if(course.mountain){
   shader.fragmentShader='#define VALLEY\n'+fragmentShader;
   profile.interval=mobile?5:2;
 }
 if(aurora){
   shader.uniforms.polar=aurora;
   shader.fragmentShader='#define POLAR_SKY\n'+auroraShader+shader.fragmentShader;
 }
 let water,reflection=false;
 try{if(profile.reflect){water=new Reflector(geometry,{shader,textureWidth:profile.size,textureHeight:profile.size,clipBias:.002,multisample:2,color:course.water});reflection=true}}catch(e){console.warn('Planar reflection unavailable',e)}
 if(!water){water=new T.Mesh(geometry,new T.ShaderMaterial(shader));water.material.uniforms.reflectStrength.value=0}
 water.name=isLake?'ALPINE LAKE':'COASTAL WATER';water.rotation.x=-Math.PI/2;water.position.set(0,course.waterLevel??-.49,course.world?0:-15);
 if(bounds)water.position.set((bounds.x0+bounds.x1)/2,course.waterLevel??-.49,(bounds.z0+bounds.z1)/2);
 water.castShadow=false;water.receiveShadow=false;group.add(water);
 const u=water.material.uniforms;if(windAxis)u.windDir.value=windAxis;u.shoreMap.value=mask;u.shoreBounds.value.set(wb.left,wb.top,wb.right-wb.left,wb.bottom-wb.top);u.reflectStrength.value=reflection?.76:0;
 let renderTick=0,lastRender=-Infinity,first=true;
 if(reflection){const renderReflection=water.onBeforeRender;water.onBeforeRender=function(r,s,c,...rest){if(r.getRenderTarget()!==null)return;if(first||renderTick-lastRender>=profile.interval){first=false;lastRender=renderTick;renderReflection.call(this,r,s,c,...rest)}}}
 const N=mobile?24:48,particles=new Float32Array(N*3),particleVel=new Float32Array(N*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(particles,3).setUsage(T.DynamicDrawUsage));
 const spray=new T.Points(g,new T.PointsMaterial({color:0xd3f1ed,size:mobile?.10:.13,transparent:true,opacity:.85,depthWrite:false,sizeAttenuation:true}));spray.frustumCulled=false;spray.visible=false;group.add(spray);
 const ripple=new T.Mesh(new T.RingGeometry(.88,1,64),new T.MeshBasicMaterial({color:0xe1f3ed,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));ripple.rotation.x=-Math.PI/2;ripple.visible=false;group.add(ripple);let splashAge=10,splashX=0,splashZ=0,splashY=0;
 function splash(x,z,level=course.waterLevel??-.49){splashY=level;if(surface(x,z)!=='water')return;splashAge=0;splashX=x;splashZ=z;for(let i=0;i<N;i++){const a=i*2.3999632297,k=.65+(i%9)*.16;particles[i*3]=x;particles[i*3+1]=splashY+.06;particles[i*3+2]=z;particleVel[i*3]=Math.cos(a)*k;particleVel[i*3+1]=1.5+(i%7)*.38;particleVel[i*3+2]=Math.sin(a)*k}g.attributes.position.needsUpdate=true;spray.visible=true;ripple.visible=true;ripple.position.set(x,splashY+.035,z);ripple.scale.setScalar(.12)}
 function update(dt,w,weather,clock,sun){renderTick++;const mode=profile.mode,q=waterWind(w.mag,mode),alpha=1-Math.exp(-dt*4);u.time.value+=dt*u.waveSpeed.value;u.waveAmplitude.value=T.MathUtils.lerp(u.waveAmplitude.value,q.amplitude,alpha);u.waveSpeed.value=T.MathUtils.lerp(u.waveSpeed.value,q.speed,alpha);u.foamStrength.value=T.MathUtils.lerp(u.foamStrength.value,q.foam,alpha);u.skyColor.value.copy(scene.fog.color);u.fogDensity.value=scene.fog.density;u.sunColor.value.copy(sun.color);u.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();u.sunStrength.value=clamp(sun.intensity/2.8,.08,1.15);if(reflection)u.reflectStrength.value=mode==='lake'?.87:mode==='lagoon'?.68:.79;
 if(splashAge<1.35){splashAge+=dt;const a=g.attributes.position;for(let i=0;i<N;i++){const k=i*3;particleVel[k+1]-=9.81*dt;particles[k]+=particleVel[k]*dt;particles[k+1]=Math.max(splashY+.01,particles[k+1]+particleVel[k+1]*dt);particles[k+2]+=particleVel[k+2]*dt}a.needsUpdate=true;spray.material.opacity=Math.max(0,1-splashAge*1.2);spray.visible=splashAge<.83;ripple.visible=true;ripple.position.set(splashX,splashY+.035,splashZ);ripple.scale.setScalar(.12+splashAge*2.1);ripple.material.opacity=Math.max(0,.75*(1-splashAge/1.35))}else{spray.visible=false;ripple.visible=false}}
 function dispose(){group.removeFromParent();if(reflection)water.dispose();else water.material.dispose();geometry.dispose();mask.dispose();g.dispose();spray.material.dispose();ripple.geometry.dispose();ripple.material.dispose()}
 return {update,splash,dispose,reflection,profile};
}
