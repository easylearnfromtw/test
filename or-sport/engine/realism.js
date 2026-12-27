import {gizaMoon} from './giza-finish.js?v=207';
import {auroraShader} from './aurora.js?v=203';
import {domeShader,setDome,dressField} from './field-light.js?v=210';
import * as T from 'three';
import {groundEdges} from './ground-edges.js?v=207';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const SKY_PROFILES={
 sun:{top:0x458fce,horizon:0xd4e8e9,cloud:0xf4f5ef,cover:.22,elevation:56,azimuth:225,exposure:1.12,ambient:1.75,stars:0},
 cloud:{top:0x829eaf,horizon:0xcbd8dc,cloud:0xe2e6e6,cover:.76,elevation:47,azimuth:219,exposure:1.08,ambient:1.85,stars:0},
 wind:{top:0x629bbd,horizon:0xc5dde0,cloud:0xe6ebea,cover:.46,elevation:39,azimuth:235,exposure:1.10,ambient:1.75,stars:0},
 mist:{top:0x9eafb6,horizon:0xd1d8d4,cloud:0xd5dad6,cover:.83,elevation:35,azimuth:210,exposure:1.06,ambient:1.88,stars:0},
 rain:{top:0x435a72,horizon:0x8eabb6,cloud:0x8799a4,cover:.97,elevation:28,azimuth:215,exposure:1.03,ambient:1.28,stars:0},
 snow:{top:0x8ca9c1,horizon:0xe2e8e9,cloud:0xe6ebef,cover:.85,elevation:27,azimuth:220,exposure:1.13,ambient:1.9,stars:0},
 sunset:{top:0x47577e,horizon:0xf3ae80,cloud:0xf2b7a0,cover:.38,elevation:6,azimuth:260,exposure:1.05,ambient:1.45,stars:.1},
 aurora:{top:0x040f27,horizon:0x274960,cloud:0x23364e,cover:.09,elevation:32,azimuth:299,exposure:1.08,ambient:1.13,stars:1},
 night:{top:0x101b36,horizon:0x354c62,cloud:0x344459,cover:.23,elevation:23,azimuth:110,exposure:1.15,ambient:.80,stars:1}
};
export function qualityBounds(mode,mobile,dpr=1){const max=Math.min(Math.max(1,dpr),mode==='eco'?1.25:mode==='high'?(mobile?2:2.5):(mobile?1.75:2));return{min:mode==='auto'?Math.min(max,1.25):max,max}}
export function nextScale(scale,ms,bounds){if(ms>30)return Math.max(bounds.min,scale-.15);if(ms<18.2)return Math.min(bounds.max,scale+.08);return scale}
export function surfaceWeights(s){return s==='jungle'||s==='deepRough'||s==='rough'?[1,0,0]:s==='sand'?[0,.58,0]:s==='rock'?[0,1,0]:s==='street'?[0,1,1]:s==='water'?[0,.4,0]:[0,0,0]}
export function ambientLevels(id,weather,wind,active=true,hole=0){
  if(!active)return[0,0,0,0];
  const w=clamp(wind/12,0,1);
  const coast=['iceland','maldives','heping','penghu','hongkong'].includes(id)||
    id==='miami'&&hole<5||id==='capetown'&&hole<6||id==='kaohsiung'&&(hole===12||hole===13);
  const bay=id==='miami'&&hole>=6&&hole<17||id==='capetown'&&hole>=6&&hole<9||
    id==='kaohsiung'&&hole>=14||id==='macau'&&hole>=9&&hole<=13;
  const city=['london','lasvegas','tainan','kaohsiung','macau','chongqing','miami'].includes(id)||
    id==='capetown'&&hole<15;
  return [.022+.060*w,coast?.055+.022*w:bay||id==='alps'?.018:0,
    weather==='rain'?.105:weather==='snow'?.012:0,id==='ginza'?.047:city&&!coast?.028:0];
}
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function textureFromData(data,n,color=false){const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t}
function grassMaps(n=128){const color=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){color.set([245,245,245,255],i*4);normal.set([128,128,255,255],i*4)}return[textureFromData(color,n,true),textureFromData(normal,n)]}
const vert=`
 varying vec3 vWorld;
 void main(){vWorld=cameraPosition+position;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}
`;
const frag=`
 #ifdef POLAR_SKY
 ${auroraShader}
 #endif
 #ifdef FIELD_DOME
 ${domeShader}
 #endif
 #ifdef GIZA_MOON
 uniform sampler2D lunarMap;
 #endif
 varying vec3 vWorld;
 uniform vec3 topColor,horizonColor,cloudColor,sunDir;
 uniform float time,cover,stars;
 uniform vec2 cloudDrift;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise2(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 float fbm(vec2 p){
   float n=0.,a=.55,span=length(fwidth(p));
   for(int i=0;i<4;i++){
     n+=mix(noise2(p),.5,smoothstep(.22,1.,span))*a;
     p=mat2(1.6,-1.2,1.2,1.6)*p;
     span*=2.;a*=.47;
   }
   return n;
 }
 void main(){vec3 dir=normalize(vWorld-cameraPosition);float y=max(0.,dir.y);
 #ifdef WIDE_VIEW
 vec3 col=mix(horizonColor,topColor,pow(smoothstep(0.,1.,y),.16));
 vec2 cloudUV=dir.xz/(max(dir.y,.002)+.18)*4.3;
 #else
 vec3 col=mix(horizonColor,topColor,pow(y,.47));
 vec2 cloudUV=dir.xz/(max(dir.y,.07)+.18)*2.3;
 #endif
 float solar=max(dot(dir,sunDir),0.);float day=1.-stars;col+=vec3(1.,.76,.43)*pow(solar,15.)*.12*day;col+=vec3(1.,.91,.76)*smoothstep(.99945,.99985,solar)*3.0*day;
 if(stars>.01){vec2 cell=vec2(atan(dir.z,dir.x),asin(clamp(dir.y,-1.,1.)))*190.;float span=length(fwidth(cell));
   float radius=clamp(.30+.29*span,.30,.5);
   float s=step(.996,hash(floor(cell)))*(1.-smoothstep(.04,radius,length(fract(cell)-.5)))
     *(.30/radius)*(1.-smoothstep(.44,1.15,span));
   col+=vec3(.55,.65,.84)*s*stars*smoothstep(.04,.25,y);col+=vec3(.67,.76,.89)*smoothstep(.99965,.99990,solar)*stars;}
 vec2 p=cloudUV+cloudDrift;float n=fbm(p),threshold=mix(.77,.32,cover);float cloud=smoothstep(threshold,threshold+.18,n)*smoothstep(.015,.13,y);vec3 cc=cloudColor*(.79+.27*noise2(p*.72+2.1));col=mix(col,cc,cloud*.91);
 #ifdef FIELD_DOME
 col=skyLight(dir,sunDir,horizonColor,col);
 #endif
 #ifdef POLAR_SKY
 if(polar.x>0.){
   float width=min(.035,length(fwidth(dir)));
   vec3 nightSky=min(col,vec3(.06))*vec3(.063,.13,.38)+vec3(.002,.005,.015);
   vec2 starUV=vec2(atan(dir.z,dir.x)*85.94367,asin(clamp(dir.y,-1.,1.))*86.);
   vec2 tile=mod(floor(starUV),540.);
   vec2 centre=.24+.52*vec2(hash(tile+3.2),hash(tile-41.));
   float radius=clamp(width*26.,.088,.235);
   float point=1.-smoothstep(.012,radius,length(fract(starUV)-centre));
   float sparkle=point*smoothstep(.943,1.,hash(tile))*smoothstep(.04,.22,y)*(.10/radius);
   col=nightSky+(northernLights(dir,width)+vec3(.72,.87,1.)*sparkle)*(1.-.72*cloud);
 }
 #endif
 #ifdef GIZA_MOON
 ${gizaMoon}
 #endif
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }
`;
function makeSky(scene,wide,kit){const u={orMeridian:{value:0},orDome:{value:null},orPhoto:{value:0},topColor:{value:new T.Color(0x458fce)},horizonColor:{value:new T.Color(0xd4e8e9)},cloudColor:{value:new T.Color(0xf4f5ef)},sunDir:{value:new T.Vector3(-.4,.8,-.4)},time:{value:0},cover:{value:.3},stars:{value:0},cloudDrift:{value:new T.Vector2()}};const defines=kit?{FIELD_DOME:1}:wide?{WIDE_VIEW:1}:{};
 if(kit?.textures.moon){u.lunarMap={value:kit.textures.moon};defines.GIZA_MOON=1}
 if(kit?.aurora){u.polar=kit.aurora;defines.POLAR_SKY=1}
 const mesh=new T.Mesh(new T.SphereGeometry(11000,32,20),new T.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:frag,defines,side:T.BackSide,depthWrite:false,depthTest:false,fog:false}));mesh.frustumCulled=false;mesh.renderOrder=-100;mesh.name='OR atmospheric sky';scene.add(mesh);return{mesh,u}}
function setSunDirection(u,p,course){const az=(p.azimuth+(course.desert?76:course.mountain?75:course.id==='maldives'?15:course.id==='ginza'?-12:0))*Math.PI/180,e=p.elevation*Math.PI/180;u.sunDir.value.set(Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e));return u.sunDir.value}
function makeEnvironmentTexture(p,dir){const w=256,h=128,a=new Uint8Array(w*h*4),top=new T.Color(p.top),hor=new T.Color(p.horizon),col=new T.Color();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const theta=(x+.5)/w*Math.PI*2,phi=(y+.5)/h*Math.PI,vy=Math.cos(phi),sx=-Math.cos(theta)*Math.sin(phi),sz=Math.sin(theta)*Math.sin(phi),solar=Math.max(0,sx*dir.x+vy*dir.y+sz*dir.z);col.copy(hor).lerp(top,Math.pow(Math.max(vy,0),.47));if(vy<0)col.lerp(new T.Color(0x535947),Math.min(1,-vy*1.8));const k=(y*w+x)*4,light=Math.pow(solar,90)*(1-p.stars)*.28;a[k]=Math.round(clamp(col.r+light,0,1)*255);a[k+1]=Math.round(clamp(col.g+light*.85,0,1)*255);a[k+2]=Math.round(clamp(col.b+light*.6,0,1)*255);a[k+3]=255}const tex=new T.DataTexture(a,w,h);tex.mapping=T.EquirectangularReflectionMapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex}
function groundDetail(terrain,surface,renderer,course){
 const edges=groundEdges(course,terrain),kit=terrain.userData.fieldKit;
 const g=terrain.geometry;for(const mesh of [terrain,...(terrain.userData.detailMeshes||[])]){const geo=mesh.geometry;if(geo.attributes.orSurface)continue;const pos=geo.attributes.position,weights=[],grassMask=[];for(let i=0;i<pos.count;i++){const s=surface(pos.getX(i),pos.getZ(i));weights.push(...surfaceWeights(s));grassMask.push(s==='jungle'||s==='deepRough'||s==='rough'?1:s==='fairway'?.78:s==='tee'?.52:s==='green'?.32:0)}geo.setAttribute('orSurface',new T.Float32BufferAttribute(weights,3));geo.setAttribute('orGrassMask',new T.Float32BufferAttribute(grassMask,1));}const [grass,normal]=kit?.textures.turf&&kit.textures["turf-n"]?[kit.textures.turf,kit.textures["turf-n"]]:grassMaps();grass.repeat.set((g.parameters.width||126)/1.4,(g.parameters.height||178)/1.4);normal.repeat.copy(grass.repeat);const mat=terrain.material;mat.map=grass;mat.normalMap=normal;mat.normalScale.set(.12,.12);for(const t of [grass,normal]){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true};const u={orForest:{value:grass},orForestN:{value:normal},orGrit:{value:grass},orGritN:{value:normal},orGritORM:{value:grass},orWet:{value:0},orDetail:{value:1},orGrassWind:{value:new T.Vector2(1,0)},orGrassPhase:{value:0},orGrassStrength:{value:0},orCloudOffset:{value:new T.Vector2()},orCloudCover:{value:.3},orCloudShade:{value:.3}};let disposed=false;const owned=grass===kit?.textures.turf?[]:[grass,normal];let loaded=0;
 const mappings=[['forest_color.webp','orForest',true],['forest_normal.webp','orForestN',false],['grit_color.webp','orGrit',true],['grit_normal.webp','orGritN',false],['grit_orm.webp','orGritORM',false]];
 const loader=new T.TextureLoader();for(const [name,key,color] of mappings)loader.load(new URL('../assets/materials/'+name,import.meta.url).href,t=>{if(disposed){t.dispose();return}t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;owned.push(t);u[key].value=t;loaded++},undefined,()=>{});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u,edges.uniforms);s.vertexShader='varying float orElevation;attribute vec3 orSurface;attribute float orGrassMask;varying vec3 vOrSurface;varying float vOrGrassMask;varying vec2 vOrGrassPos;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\norElevation=position.y;vOrSurface=orSurface;vOrGrassMask=orGrassMask;vOrGrassPos=(modelMatrix*vec4(position,1.)).xz;');s.fragmentShader=edges.head+'varying vec3 vOrSurface;varying float vOrGrassMask;varying vec2 vOrGrassPos;uniform vec2 orGrassWind;uniform float orGrassPhase,orGrassStrength;uniform sampler2D orForest,orForestN,orGrit,orGritN,orGritORM;uniform float orWet,orDetail; uniform vec2 orCloudOffset; uniform float orCloudCover,orCloudShade;\n'+s.fragmentShader;
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 #ifdef USE_MAP
 vec3 orBase=orSample(map,vMapUv).rgb;
 vec2 gw=normalize(orGrassWind+vec2(.00001));vec2 gs=vec2(-gw.y,gw.x);
 float gp=dot(vOrGrassPos,gw)*.62-orGrassPhase;
 float gustWave=.64*filteredSine(gp+sin(dot(vOrGrassPos,gs)*.24)*1.25)+.36*filteredSine(gp*2.17+dot(vOrGrassPos,gs)*.69);


 vec3 forest=orSample(orForest,vMapUv*.58).rgb;
 vec3 grit=orSample(orGrit,vMapUv*.73).rgb;

 float forestLum=dot(forest,vec3(.299,.587,.114)),gritLum=dot(grit,vec3(.299,.587,.114));
 ${edges.paint}
 float f=clamp(orWeights.x,0.,1.),r=clamp(orWeights.y,0.,1.);
 float grassMotion=orWindMask*orGrassStrength;
 float bladeLight=${kit?".23":"dot(orBase,vec3(.28,.56,.16))"};
 diffuseColor.rgb*=1.+orWindMask*(clamp((bladeLight-.23)*.88,-.22,.24)+gustWave*.016);
 diffuseColor.rgb*=1.+clamp((forestLum-.16)*.64,-.12,.2)*f*grainWeight;
 vec3 detail=mix(vec3(1.),vec3(.64+mix(.28,gritLum,grainWeight)*.68),r*.35);
 vec2 cp=(vOrGrassPos-orCloudOffset)*.012; float cloudField=.5+.23*sin(cp.x+sin(cp.y*.63))+.16*cos(cp.y*.87+sin(cp.x*.71))+.09*sin(cp.x*.47+cp.y*.52); float cloudShadow=smoothstep(.64-orCloudCover*.28,.86-orCloudCover*.28,cloudField); diffuseColor.rgb*=1.-cloudShadow*orCloudShade;\n float macro=.97+.018*filteredSine(vOrGrassPos.x*.037+vOrGrassPos.y*.051)+.012*filteredSine(vOrGrassPos.x*.071-vOrGrassPos.y*.063+1.5708);diffuseColor.rgb*=mix(vec3(1.),detail,orDetail*(1.-smoothstep(.035,.19,groundSpan)))*mix(1.,macro,orWindMask)*(1.-orWet*(.09+.14*orWeights.z))*(1.+gustWave*grassMotion*.065);
 #endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
 float roughnessFactor=roughness;
 float orStoneRough=orSample(orGritORM,vMapUv*.73).g;
 roughnessFactor=mix(roughnessFactor,clamp(mix(.78,orStoneRough,grainWeight),.42,.97),clamp(orWeights.y,0.,1.)*.46*orDetail);
 roughnessFactor=mix(roughnessFactor,.38,orWet*clamp(orWeights.z,0.,1.)*.92);
 `);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
 #ifdef USE_NORMALMAP_TANGENTSPACE
 vec3 rN=orSample(orGritN,vNormalMapUv*.73).xyz*2.-1.;
 vec3 mapN=mix(vec3(0.,0.,1.),rN,clamp(orWeights.y,0.,1.)*.35);mapN.xy*=normalScale*orDetail*(1.-smoothstep(.035,.19,groundSpan));
 vec2 gdir=normalize(orGrassWind+vec2(.00001));
 float gphase=dot(vOrGrassPos,gdir)*.62-orGrassPhase;
 float lean=filteredSine(gphase+sin(dot(vOrGrassPos,vec2(-gdir.y,gdir.x))*.24)*1.25);
 mapN.xy+=vec2(gdir.x,-gdir.y)*lean*orWindMask*orGrassStrength*.018*(1.-smoothstep(.035,.31,groundSpan));
 normal=normalize(tbn*mapN);
 #endif`);if(kit)dressField(s,kit,course.rampart);};mat.customProgramCacheKey=()=> 'or-ground-180-'+course.id;mat.needsUpdate=true;
 return{u,count:()=>loaded,dispose(){disposed=true;mat.map=null;mat.normalMap=null;for(const t of owned)t.dispose()}}}
export function createRealism({windAxis,scene,renderer,course,terrain,surface,sun,hemi,mobile,reduce,onQuality,onAssets}){const kit=terrain.userData.fieldKit,sky=makeSky(scene,course.mountain||course.designed,kit),ground=groundDetail(terrain,surface,renderer,course);let mode='auto',scale=qualityBounds(mode,mobile,devicePixelRatio||1).max,pmrem=null,env=null,lastWeather='',frames=0,sum=0,lastSample=0,disposed=false,pendingPMREM=false,reportedAssets=-1;
 if(windAxis)ground.u.orGrassWind.value=windAxis;
 function setScale(v){scale=v;renderer.setPixelRatio(scale);onQuality?.(mode,scale)}
 function setQuality(m){mode=['auto','eco','high'].includes(m)?m:'auto';const b=qualityBounds(mode,mobile,devicePixelRatio||1);setScale(b.max);ground.u.orDetail.value=mode==='eco'?.65:1;sum=frames=0}
 function weather(key,w,strength=0){
 if(disposed)return;
 if(kit?.aurora)kit.aurora.value.x=strength;
 if(strength)key='aurora';
 const p=SKY_PROFILES[key]||SKY_PROFILES.sun,u=sky.u;u.topColor.value.setHex(p.top);u.horizonColor.value.setHex(p.horizon);u.cloudColor.value.setHex(p.cloud);u.cover.value=p.cover;
 if(course.mountain||course.designed){
   if(key==='sun'||key==='wind'){
     u.topColor.value.setHex(0x125cb6);
     u.horizonColor.value.setHex(0x91c5e9);
     u.cloudColor.value.setHex(0xfcffff);
     u.cover.value=course.id==='maldives'?.46:.54;
   }
   if(key==='sunset')u.cover.value=.5;
 }
 if(kit){setDome(u,kit,key==='aurora'?'night':key);kit.dome.value=u.orDome.value;kit.skyMix.value.set(u.orMeridian.value-p.azimuth/360,u.orPhoto.value)}
 u.stars.value=p.stars;const dir=setSunDirection(u,p,course);sun.position.copy(sun.target.position).addScaledVector(dir,92);sun.intensity=w.light;sun.color.setHex(key==='sunset'?0xffbc87:key==='night'?0xb3c8f2:0xffeed8);hemi.intensity=p.ambient;hemi.color.setHex(key==='night'?0x839abd:0xe6f0ff);scene.fog.color.copy(u.horizonColor.value);renderer.toneMappingExposure=p.exposure;if(kit){
    if(key==='sun'||key==='wind'||key==='sunset'){
      const alt=(key==='sunset'?3:course.desert?34:48)*Math.PI/180;
      dir.y=0;dir.normalize().multiplyScalar(Math.cos(alt));dir.y=Math.sin(alt);
      sun.position.copy(sun.target.position).addScaledVector(dir,92);
    }
    if(course.desert){
      const dust=key==='night'?0x975134:key==='sunset'?0xffad5c:0xecd0a4;
      scene.fog.color.setHex(dust);u.horizonColor.value.setHex(dust);
    }
    kit.light=dir;
    hemi.intensity*=.83;hemi.groundColor.setHex(0x736654);
    if(course.voyage&&key==='night'){
      // Warm streetlight reflected by the pavement keeps the player's
      // hands and club legible against the dark greens.
      hemi.intensity=1.21;
      hemi.groundColor.setHex(0xcb9773);
      hemi.color.setHex(0xa5b4d2);
    }
    if(course.desert){
      hemi.intensity*=.81;sun.intensity*=1.25;
      if(key==='night'){
        hemi.color.setHex(0xf4b283);hemi.intensity=.74;hemi.groundColor.setHex(0x925541);
        sun.color.setHex(0xffc384);sun.intensity=1.03;
        dir.set(-.82,.51,.46).normalize();
        sun.position.copy(sun.target.position).addScaledVector(dir,92);
      }
    }
    if(key==='aurora'){
      // Cool directional light keeps the flag, terrain contours and ball readable.
      sun.intensity=1.04;sun.color.setHex(0xb6d8ff);
      u.cover.value+=(1-strength)*.68;
      hemi.color.setHex(0x87bed5);hemi.groundColor.setHex(0x3b5366);
    }
    if(key==='sun')sun.intensity*=1.18;
    if(key==='sunset'){sun.color.setHex(0xffb274);hemi.color.setHex(0xffdfd5)}
  }
  ground.u.orWet.value=w.wet;lastWeather=key;pendingPMREM=true}
 function refreshEnv(){if(!pendingPMREM||disposed)return;pendingPMREM=false;let tex;try{pmrem ||= new T.PMREMGenerator(renderer);const p=SKY_PROFILES[lastWeather]||SKY_PROFILES.sun;tex=makeEnvironmentTexture(p,sky.u.sunDir.value);const next=pmrem.fromEquirectangular(tex);scene.environment=next.texture;scene.environmentIntensity=lastWeather==='night'?.30:.52;env?.dispose();env=next}catch(e){console.warn('Sky environment fallback',e)}finally{tex?.dispose()}}
 function update(dt,w,clock,rawMs){const u=sky.u;u.time.value=clock;if(kit)kit.time.value=clock;if(kit?.aurora)kit.aurora.value.y=reduce?0:clock;const gu=ground.u;gu.orCloudOffset.value.x+=w.x*dt*.65;gu.orCloudOffset.value.y+=w.z*dt*.65;gu.orCloudCover.value=u.cover.value;gu.orCloudShade.value=(1-u.stars.value)*(.34-.17*u.cover.value);gu.orGrassPhase.value+=dt*(.35+w.mag*.38);gu.orGrassStrength.value=T.MathUtils.lerp(gu.orGrassStrength.value,clamp(w.mag/8,0,1.25),1-Math.exp(-dt*4));if(w.mag>.01){
   const delta=.022*dt*(.35/w.mag+.12);
   u.cloudDrift.value.x+=w.x*delta;u.cloudDrift.value.y+=w.z*delta;
  }
  if(pendingPMREM)refreshEnv();if(mode==='auto'&&rawMs>0&&rawMs<150){frames++;sum+=rawMs;if(clock-lastSample>3&&frames>=30){const next=nextScale(scale,sum/frames,qualityBounds(mode,mobile,devicePixelRatio||1));if(Math.abs(next-scale)>.015)setScale(next);sum=frames=0;lastSample=clock}}if(ground.count()!==reportedAssets){reportedAssets=ground.count();onAssets?.(reportedAssets)}}
 return{weather,update,setQuality,dispose(){disposed=true;scene.environment=null;env?.dispose();pmrem?.dispose();sky.mesh.removeFromParent();sky.mesh.geometry.dispose();sky.mesh.material.dispose();ground.dispose()}}}
export function createAmbience(context){const sampleRate=context.sampleRate,buffer=context.createBuffer(1,sampleRate*3,sampleRate),a=buffer.getChannelData(0),r=random(958);let prev=0;for(let i=0;i<a.length;i++){prev=.72*prev+.28*(r()*2-1);a[i]=prev*.85}const master=context.createGain();master.gain.value=0;master.connect(context.destination);const nodes=[['lowpass',430],['lowpass',260],['highpass',1250],['bandpass',150]].map(([type,f])=>{const src=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain();src.buffer=buffer;src.loop=true;filter.type=type;filter.frequency.value=f;filter.Q.value=.65;g.gain.value=0;src.connect(filter).connect(g).connect(master);src.start();return{src,filter,g}});let enabled=false,nextBird=5,lastClock=-1;
 function setEnabled(v){enabled=!!v;if(!enabled)master.gain.setTargetAtTime(0,context.currentTime,.12)}
 function update({id,hole,weather,wind,active,clock}){const now=context.currentTime,levels=ambientLevels(id,weather,wind,active&&enabled,hole);master.gain.setTargetAtTime(active&&enabled?1:0,now,.15);for(let i=0;i<nodes.length;i++){let level=levels[i];if(i===1)level*=.66+.34*Math.sin(clock*.8)**2;nodes[i].g.gain.setTargetAtTime(level,now,.18)}nodes[0].filter.frequency.setTargetAtTime(260+wind*70,now,.3);if(clock<lastClock)nextBird=clock+5;lastClock=clock;if(active&&enabled&&id!=='ginza'&&['sun','cloud','wind','sunset'].includes(weather)&&clock>nextBird){nextBird=clock+6+(Math.sin(clock*12.9)+1)*3;const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.setValueAtTime(2200,now);o.frequency.exponentialRampToValueAtTime(3300,now+.075);o.frequency.exponentialRampToValueAtTime(1900,now+.19);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.012,now+.025);g.gain.exponentialRampToValueAtTime(.0001,now+.22);o.connect(g).connect(master);o.start(now);o.stop(now+.23);o.onended=()=>{o.disconnect();g.disconnect()}}}
 return{setEnabled,update,dispose(){for(const n of nodes){try{n.src.stop()}catch{}n.src.disconnect();n.filter.disconnect();n.g.disconnect()}master.disconnect()}}}
