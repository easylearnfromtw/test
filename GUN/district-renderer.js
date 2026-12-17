// @ts-check
// Songshan: defer lighting to visible pixels. No changes to the GLB vertex format.
// Units 0–4 belong to the original renderer. G-buffer and local maps use 5–15.
function createDistrictRenderer(gl, vertex, shader, common, mobile) {
  const fullscreen = `#version 300 es
  out vec2 uv;
  void main(){
    uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(uv*2.-1.,0.,1.);
  }`;
  const geometry = `#version 300 es
  precision highp float;
  in vec3 P,N,C,T; in float D;
  uniform sampler2D atlas,assetTex,sceneryTex,streetSigns;
  layout(location=0) out vec4 base;
  layout(location=1) out vec4 normalMat;
  void main(){
    float m=floor(T.z+.5);
    vec3 color=C;
    if(m==21.||m==22.){
      vec4 s=texture(sceneryTex,T.xy);
      if(m==22. && s.a<.42)discard;
      color*=s.rgb;
    }else if(m==3.)color=texture(atlas,vec2((floor(T.x*4.)+.5)*.5-T.x,T.y)).rgb;
    else if(m==24.)color=texture(streetSigns,T.xy).rgb;
    else if(m==19.){
      vec2 wall=abs(N.y)>.65?P.xz:vec2(abs(N.x)>.5?P.z:P.x,P.y);
      float ao=texture(assetTex,vec2(clamp(T.x,.002,.998)*.5,T.y)).r;
      color*=mix(vec3(.47),texture(assetTex,vec2(.5+.5*fract(wall.x*.52),fract(wall.y*.52))).rgb,.72)*(.52+.48*ao);
    }else if(m==14.){
      vec2 q=fract(T.xy*3.)-.5;
      q.x+=q.y*.48;
      if(abs(q.x)*2.65+pow(abs(q.y)*2.,1.6)>.97)discard;
      color*=.8+.35*q.y;
    }
    base=vec4(color,1.);
    normalMat=vec4(normalize(N)*.5+.5,m/255.);
  }`;
  const world = `
  precision highp float;
  precision highp sampler2D;
  in vec2 uv;
  uniform sampler2D depthMap,normalMap,clouds,storm;
  uniform vec3 eye,right,up,forward;
  uniform vec2 lens,pixel;
  uniform float time,wetness,daylight,detailLevel,environmentOn;
  out vec4 result;
  float depthAt(vec2 st){return .16/(1.0002-(texture(depthMap,st).r*2.-1.));}
  vec3 ray(vec2 st){vec2 k=(st*2.-1.)/lens;return forward+right*k.x+up*k.y;}
  vec2 skyUV(vec3 r){return vec2(.606+atan(r.x,r.z)*.159155,.5+asin(clamp(r.y,0.,1.))*.31831);}
  vec3 sky(vec3 r, float blur){
    vec2 st=skyUV(r);
    float rain=smoothstep(.48,.94,wetness);
    vec3 a=textureLod(clouds,st+vec2(time*.00019,0.),blur).rgb;
    vec3 b=textureLod(storm,st+vec2(.207+time*.00043,0.),blur).rgb;
    a=mix(vec3(dot(a,vec3(.26,.62,.12))),a,.52)*vec3(1.13,1.04,.94);
    b*=vec3(.9,.99,1.02);
    vec3 c=mix(a,b,rain)*vec3(daylight,daylight*.92+.08,daylight*.84+.16);
    return mix(vec3(.78,.73,.65)*daylight,c,smoothstep(-.14,.11,r.y));
  }
  `;
  const light = '#version 300 es\n'+world+`
  uniform sampler2D baseMap,shadowTex,microTex,asphalt,roadNormal,arm,wallMap,paving,tiles;
  uniform float artProfile,shadowOn,shadowStep,flash;
  uniform vec4 contact[8];
  uniform int contactCount;
  const float viewModel=0.;
  `+common+`
  // Short-range obscurance, using metric eye-relative distances instead of raw Z.
  float obscurance(vec3 p,vec3 n,float d){
    if(detailLevel>1.5||d>95.)return 1.;
    float radius=min(50.,.67*lens.y/(d*pixel.y));
    vec2 v=vec2(.707,.707);
    float occlusion=0.;
    for(int i=0;i<10;i++){
      v=mat2(-.737,.676,-.676,-.737)*v;
      vec2 st=uv+v*pixel*(1.5+radius*(.05+.095*float(i)));
      vec3 delta=depthAt(st)*ray(st)-p;
      float r=length(delta);
      occlusion+=max(0.,dot(n,delta)/max(.001,r)-.08)*max(0.,1.-r*.56);
    }
    return 1.-min(.68,occlusion*.24)*(1.-smoothstep(60.,95.,d));
  }
  uniform vec2 wreck,burst,shadowAnchor;
  uniform float dive;
  uniform float wind;
  float turbulence(vec2 p){
    float f=0.;
    mat2 turn=mat2(1.76,1.13,-1.13,1.76);
    for(int i=0;i<5;i++){f+=noise(p)*exp2(-float(i)-1.);p=turn*p+vec2(1.2,4.6);}
    return f;
  }
  // Intersect the sightline with a wind-advected column above the wreck.
  vec3 plume(vec3 background,vec3 dir,float depth){
    vec2 toFire=wreck-eye.xz;
    float dist=dot(toFire,dir.xz)/max(.001,dot(dir.xz,dir.xz));
    if(dist<0.||dist>depth+1.1)return background;
    vec3 hit=eye+dir*dist-vec3(wreck.x,0.,wreck.y);
    float h=hit.y-burst.y;
    if(burst.x>=0.){
      float t=burst.x;
      // Expanding hot core and rising, curling soot. Depth occludes each layer.
      if(t<3.6){
        float radius=1.1+4.3*(1.-exp(-t*3.4));
        vec2 radial=vec2(dot(hit.xz,normalize(vec2(dir.z,-dir.x)+.001)),h-1.9*t);
        float gas=turbulence(radial*.52-vec2(t*.72,t*1.7));
        float edge=length(radial)/radius+.77*(.49-gas);
        float opacity=(1.-smoothstep(.71,1.1,edge))*(1.-smoothstep(2.1,3.55,t));
        vec3 blackSmoke=mix(vec3(.026,.022,.025),vec3(.36,.32,.31),gas*.79);
        vec3 flame=mix(vec3(1.8,.16,.022),vec3(3.,1.36,.38),smoothstep(.33,.78,gas));
        vec3 cloud=mix(flame,blackSmoke,smoothstep(.22,1.28,t*.57+edge*.53-gas*.54));
        background=mix(background,cloud,opacity*smoothstep(-1.,.55,depth-dist));
      }
      h+=.6;
    }
    if(h<.24||h>34.)return background;
    float width=1.27+h*.34+(burst.x<0.?0.:1.25);
    float x=length(hit.xz+vec2(h*wind*.47,0.));
    if(x>width*1.5)return background;
    vec2 pos=vec2(dot(hit.xz,normalize(vec2(dir.z,-dir.x)+.0001)),h);
    float smoke=turbulence(pos*.49-vec2(time*.22,time*1.04));
    float density=smoothstep(.025,.51,smoke*1.36-x/width)*(1.-smoothstep(8.,34.,h));
    vec3 ash=mix(vec3(.053,.049,.046),vec3(.35,.33,.29),smoke);
    vec3 c=mix(background,ash,density*.94*exp(-dist*.005));
    if(h<6.){
      float flame=turbulence(pos*vec2(2.55,1.08)-vec2(time*.25,time*3.9));
      float heat=(flame*1.3+.22-length(vec2(x*.52,(h-.76)*.308)));
      c+=vec3(1.,.245,.024)*exp(-x*x*.93-abs(h-1.2)*.67)*1.3;
      c+=vec3(1.,.37,.035)*smoothstep(.03,.32,heat)*2.2+vec3(1.,.82,.41)*smoothstep(.34,.7,heat);
    }
    return mix(background,c,smoothstep(.24,.81,h)*smoothstep(-1.1,.15,depth-dist));
  }
  void main(){
    vec3 dir=ray(uv);float d=depthAt(uv);
    if(dive>.5&&d>55.){result=vec4(.029,.145,.16,0.);return;}
    if(d>770.){
      vec3 n=normalize(dir);
      vec3 distant=sky(n,0.);
      float rain=smoothstep(.18,.88,wetness);
      vec3 haze=mix(vec3(.84,.787,.691),vec3(.59,.69,.74),rain)*daylight;
      float ridge=.011+.086*turbulence(n.xz*6.8);
      distant=mix(haze*.94,distant,smoothstep(ridge-.005,ridge+.002,n.y));
      result=vec4(plume(distant,dir,d),0.);return;
    }
    vec3 p=dir*d+eye,V=normalize(-dir);
    vec4 nm=texture(normalMap,uv);
    vec3 n=normalize(nm.xyz*2.-1.);float m=floor(nm.a*255.+.5);
    vec3 color=texture(baseMap,uv).rgb;
    vec2 wall=vec2(abs(n.x)>.5?p.z:p.x,p.y);
    vec2 st=abs(n.y)>.65?p.xz:wall;
    vec3 grain=texture(microTex,st*.31).rgb-.5;
    float occlusion=obscurance(dir*d,n,d);
    float sun=directVisibility(p-vec3(shadowAnchor.x,0.,shadowAnchor.y),n);
    float rain=smoothstep(.18,.88,wetness);
    float specular=0.,glow=0.,mirror=0.;
    float damp=1.-smoothstep(.18,2.9,p.y);
    if(m==2.||m==25.){
      // Two rotated samples break up the repetition of the 3 m scan.
      vec2 road=p.xz/3.6;
      float patchMix=smoothstep(.29,.68,noise(p.xz*.23));
      vec3 t=mix(texture(asphalt,road).rgb,texture(asphalt,road.yx*.89+.3).rgb,patchMix);
      vec2 ar=texture(arm,road).rg;
      float pool=noise(p.xz*.29)*.68+noise(p.xz*1.1)*.24+ar.r*.08;
      float water=smoothstep(.77-wetness*.56,.89-wetness*.55,pool)*smoothstep(.21,.6,wetness);
      vec2 crossRoad=abs(mod(p.xz+40.,80.)-40.);
      float lateral=min(crossRoad.x,crossRoad.y);
      float tracks=1.-smoothstep(.1,.6,abs(abs(lateral-3.5)-.87));
      if(m==2.)color=t*vec3(.71,.74,.78)*(1.-tracks*.27)*(.74+.32*ar.r);
      else color=mix(color*(.65+t),t*.55,smoothstep(.70,.96,noise(p.xz*13.)+grain.r*.37));
      color*=1.-wetness*.39-water*.19;
      vec2 bump=texture(roadNormal,road).rg*2.-1.;
      n=normalize(vec3(bump.x*(.6-.57*water),1.,-bump.y*(.6-.57*water)));
      // Shallow water breaks up the reflection in a narrow highlight at the pool edge.
      float rim=water*(1.-water)*4.;
      color+=vec3(.064,.077,.081)*rim*max(0.,n.y);
      mirror=(.025+water*.84+wetness*.14)*(1.-ar.g*.19)*(.16+.84*pow(1.-max(dot(V,n),0.),3.));
      specular=water*.38;
    }else if(m==4.){
      float a=p.x*.65+p.z*.31-time*1.35,b=p.x*.28-p.z*1.2-time*.8;
      n=normalize(vec3(-.075*cos(a)-.025*cos(b),1.,-.04*cos(a)+.085*cos(b)));
      color=mix(vec3(.22,.34,.27),vec3(.031,.13,.14),smoothstep(0.,17.,-207.-p.x));
      mirror=.13+.83*pow(1.-max(dot(V,n),0.),4.);
      specular=.55;
    }else if(m==3.||m==24.||m==5.){
      glow=m==5.?1.9:m==24.?1.24:.83;
    }else if(m==7.||m==12.||m==20.||m==27.){
      vec3 R=reflect(-V,n);
      float f=pow(1.-max(0.,abs(dot(n,V))),4.);
      vec3 glass=sky(R,3.)*vec3(.65,.81,.82)*(.45+.55*smoothstep(-.45,.4,R.y));
      color=mix(color*.60,glass,.28+f*.55);
      specular=.45;
    }else if(m==1.||m==26.||m==8.||m==28.){
      vec3 concrete=texture(wallMap,st*.22).rgb;
      if(m==28.)color*=texture(paving,st*.35).rgb*1.65;
      else if(m==26.||m==8.)color*=texture(tiles,st*.31).rgb*1.98;
      else{
        color*=concrete*1.57;
        vec2 grid=wall/vec2(2.8,3.1),f=fract(grid);
        float id=hash(floor(grid)+floor(p.xz*.1));
        float recess=smoothstep(.17,.20,f.x)*(1.-smoothstep(.80,.83,f.x))*smoothstep(.23,.26,f.y)*(1.-smoothstep(.8,.83,f.y));
        vec3 glass=mix(vec3(.046,.082,.092),vec3(.32,.41,.42),id);
        // Vary closed blinds and recessed window frames without extra geometry.
        float closePane=1.-smoothstep(24.,68.,d);
        float blind=step(.57,id)*smoothstep(.46,.48,f.y+id*.21);
        float slat=.5+.5*sin(f.y*98.);
        glass=mix(glass,vec3(.43,.46,.44)*(.72+.28*slat),blind*closePane);
        glass*=.65+.42*f.y;
        glass*=1.-closePane*.42*smoothstep(.68,.8,f.y);
        float lintel=smoothstep(.19,.21,f.y)*(1.-smoothstep(.21,.23,f.y));
        color*=1.-.37*lintel*closePane*step(.15,f.x)*step(f.x,.85);
        color=mix(color,glass,recess*(.56+.44*step(.019,abs(f.x-.51))));
        if(id>.93&&recess>.5){color=vec3(.99,.67,.34)*(.7+.3*f.y);glow=1.;}
      }
      float stains=noise(st*vec2(2.,.21));
      color*=.88+.21*stains-damp*.28;
    }else if(m==29.){
      color*=.66+.34*smoothstep(-.9,.69,sin(85.*p.y));
      color*=texture(wallMap,wall*.3).rgb*1.49;
    }else if(m==30.){
      color*=texture(wallMap,st*.25).rgb*1.52;
    }else if(m==33.){
      float thread=sin(p.y*200.)*sin((p.x+p.z)*213.);
      float weave=noise(st*vec2(32.,3.));
      color*=.64+.56*weave+.098*thread;
      color+=vec3(.13,.112,.146)*pow(1.-abs(dot(n,V)),3.);
    }else if(m==31.||m==32.){
      float tissue=turbulence(st*vec2(4.7,2.75)+p.y*.23);
      color*=.58+.96*tissue;
      color+=vec3(.14,.025,.016)*smoothstep(.44,.5,tissue)*(1.-smoothstep(.5,.54,tissue));
      color+=sky(reflect(-V,n),3.)*(.085+.33*pow(1.-abs(dot(n,V)),3.));
      specular=.79;
      if(m==32.)glow=1.4;
    }else if(m==9.){
      specular=.63;
      float fresnel=pow(1.-abs(dot(n,V)),3.);
      color+=sky(reflect(-V,n),3.)*(.09+.24*fresnel);
      color*=.93+.14*grain.g;
    }else if(m==6.||m==14.)color*=.69+.54*noise(st*5.);
    else if(m==15.||m==16.)color*=.63+.6*noise(st*vec2(10.,1.3));
    if(glow==0.)color*=1.+grain.r*.12;
    float diff=max(dot(n,SUN),0.)*sun;
    float highlight=pow(max(dot(n,normalize(SUN+V)),0.),72.)*specular*sun;
    vec3 skyLight=mix(vec3(.37,.37,.32),vec3(.79,.9,1.),.5+.5*n.y);
    vec3 ambient=skyLight*(.76+.18*rain)*occlusion*(1.-.18*damp);
    vec3 key=vec3(1.,.844,.625)*(1.-rain*.81)*diff*1.02;
    vec3 lit=color*(ambient+key)*daylight+highlight*vec3(1.,.87,.65)*(1.-rain*.85);
    if(abs(p.x+32.)<5.1&&abs(p.z+152.5)<2.94&&p.y<3.1){
      vec3 lamp=vec3(2.5-abs(p.x+32.),2.92-p.y,-152.2-p.z);
      if(p.x< -32.)lamp.x=-lamp.x;
      lit+=color*vec3(.83,1.,.91)*max(.12,dot(n,normalize(lamp)))*2./(1.+dot(lamp,lamp));
    }
    if(p.y<.35 && p.y>-.05 && n.y>.72 && d<42.){
      float shade=0.;
      for(int i=0;i<8;i++){
        if(i>=contactCount)break;
        vec2 delta=p.xz-contact[i].xy;
        vec2 axes=contact[i].zw;
        vec2 local=vec2(dot(delta,axes),dot(delta,vec2(axes.y,-axes.x)));
        float k=dot(local*vec2(.65,1.),local*vec2(.65,1.));
        shade=max(shade,1.-smoothstep(.01,1.,k));
      }
      lit*=1.-.58*shade;
      mirror*=1.-.68*shade;
    }
    if(glow>0.)lit=color*glow;
    if(m==7.||m==12.||m==27.)lit=mix(lit,color,.42);
    vec3 toFire=vec3(wreck.x,1.5+burst.y,wreck.y)-p;
    float firePower=(.85+.24*noise(vec2(time*8.,2.)))*max(.08,dot(normalize(toFire),n));
    lit+=vec3(1.,.28,.047)*firePower*7./(2.+dot(toFire,toFire));
    if(burst.x>=0.)lit+=vec3(1.,.41,.12)*exp(-burst.x*2.9)*107./(4.+dot(toFire,toFire));
    vec3 muzzle=eye+forward*.65+right*.23-up*.17;
    vec3 delta=muzzle-p;
    lit+=flash*vec3(1.,.52,.13)*(.12+max(0.,dot(n,normalize(delta))))*3./(1.+dot(delta,delta));
    float mist=1.-exp(-d*(.0045+rain*.004+max(0.,1.-p.y/30.)*.002));
    mist=mix(mist,1.,smoothstep(139.,226.,d)*(1.-smoothstep(10.,68.,eye.y)));
    vec3 air=mix(vec3(.84,.787,.691),vec3(.59,.69,.74),rain)*daylight;
    lit=mix(lit,air,mist);
    if(artProfile>1.5)lit*=vec3(.85,1.01,1.09);
    else if(artProfile>.5)lit=lit*.88+.09;
    else lit*=mix(vec3(.84,.98,1.08),vec3(1.05,1.,.93),smoothstep(.11,.58,dot(lit,vec3(.22,.69,.09))));
    if(dive>.5){
      float caustic=noise(p.xz*.93+cos(p.zx*1.12+time*.91));
      lit=lit*vec3(.43,.9,.86)+vec3(.19,.43,.33)*pow(caustic,6.);
      result=vec4(mix(lit,vec3(.029,.145,.16),1.-exp(-d*.105)),0.);
      return;
    }
    result=vec4(outputGrade(max(plume(lit,dir,d),vec3(0.))),mirror*environmentOn);
  }`;
  const composite='#version 300 es\n'+world+`
  uniform sampler2D scene;
  float luma(vec3 c){return dot(c,vec3(.275,.60,.125));}
  vec3 softened(vec3 center){
    vec3 a=texture(scene,uv+pixel*vec2(1.,0.)).rgb,b=texture(scene,uv-pixel*vec2(1.,0.)).rgb;
    vec3 c=texture(scene,uv+pixel*vec2(0.,1.)).rgb,d=texture(scene,uv-pixel*vec2(0.,1.)).rgb;
    vec2 g=vec2(luma(a-b),luma(c-d));
    float contrast=length(g);
    vec2 edge=pixel*vec2(-g.y,g.x)/max(.001,contrast);
    vec3 filtered=texture(scene,uv+edge*.61).rgb+texture(scene,uv-edge*.61).rgb;
    return mix(center,filtered*.5,smoothstep(.06,.25,contrast)*.58);
  }
  vec3 reflection(float z){
    vec3 p=ray(uv)*z;
    vec2 st=p.xz+eye.xz;
    bool river=abs(texture(normalMap,uv).a*255.-4.)<.5;
    vec2 wobble=sin(st.yx*vec2(22.,19.)+time*2.)+cos(st*vec2(34.,24.)+time);
    vec3 normal=normalize(vec3(wobble.x*(river?.025:.002),1.,wobble.y*(river?.025:.002)));
    vec3 dir=reflect(normalize(p),normal);
    vec3 env=sky(dir,3.);
    if(detailLevel>1.5)return env;
    // Project the reflected ray, then refine its first intersection with scene depth.
    float t=.09,prev=0.;
    for(int i=0;i<32;i++){
      vec3 w=p+t*dir;
      float distanceZ=dot(w,forward);
      if(distanceZ<.1)break;
      vec2 q=.5+.5*lens*vec2(dot(w,right),dot(w,up))/distanceZ;
      if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))break;
      float hit=depthAt(q);
      if(distanceZ>hit+.022&&hit>z+.035){
        for(int j=0;j<4;j++){
          float mid=(prev+t)*.5;
          vec3 test=p+mid*dir;
          float tz=dot(test,forward);
          vec2 s=.5+.5*lens*vec2(dot(test,right),dot(test,up))/tz;
          if(tz>=depthAt(s)){t=mid;q=s;}else prev=mid;
        }
        vec2 edge=min(q,1.-q);
        float fade=smoothstep(.002,.085,min(edge.x,edge.y));
        vec4 sampleHit=texture(scene,q);
        if(sampleHit.a<.02)return mix(env,sampleHit.rgb,fade);
      }
      prev=t;t=t*1.171+.065;
    }
    return env;
  }
  void main(){
    vec4 sample0=texture(scene,uv);
    vec3 c=softened(sample0.rgb);
    // Avoid a full ray march for barely reflective surfaces.
    if(sample0.a>.025)c=mix(c,reflection(depthAt(uv)),sample0.a*smoothstep(.025,.055,sample0.a));
    vec3 glow=vec3(0.);
    for(int i=0;i<8;i++){
      if(detailLevel>1.5&&i>=4)break;
      float k=float(i)*2.4;
      vec2 offset=vec2(sin(k),cos(k))*pixel*(2.+float(i)*1.65);
      glow+=max(vec3(0.),texture(scene,uv+offset).rgb-.74);
    }
    c+=glow*(detailLevel>1.5?.19:.099);
    // A gentle lens roll-off keeps bright signs out of the corners.
    vec2 edge=uv*(1.-uv);
    c*=.89+.11*smoothstep(0.,.8,16.*edge.x*edge.y);
    result=vec4(c,1.);
  }`;
  function program(vs,fs) {
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const s=shader(type,source);
      gl.attachShader(program,s);
      gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    const u={};
    for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);++i){
      const name=gl.getActiveUniform(program,i).name;
      u[name]=gl.getUniformLocation(program,name);
    }
    return {program,u};
  }
  const g=program(vertex,geometry), lighting=program(fullscreen,light), post=program(fullscreen,composite);
  const triangle=gl.createVertexArray();
  const maps=['asphalt','roadNormal','arm','tiles','paving','wallMap','clouds','storm'];
  const files=['asphalt_02','normal','arm','facade','paving','wall','clouds','storm'];
  const units={atlas:0,shadowTex:1,microTex:2,assetTex:3,sceneryTex:4,baseMap:5,normalMap:6,depthMap:7,scene:5,streetSigns:5};
  maps.forEach((key,i)=>units[key]=8+i);
  for(const {program,u} of [g,lighting,post]){
    gl.useProgram(program);
    for(const [name,unit] of Object.entries(units))if(u[name])gl.uniform1i(u[name],unit);
  }
  gl.useProgram(g.program);
  gl.uniform4f(g.u.modelPlace,0,0,0,1);
  gl.uniform2f(g.u.modelYaw,1,0);
  gl.uniform2f(g.u.modelBank,1,0);
  gl.uniform3f(g.u.modelStretch,1,1,1);
  const bind=(i,texture)=>{
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,texture);
  };
  const stats={loaded:0,failed:0,passes:0};
  const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  const filter=ext?Math.min(mobile?2:4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1;
  function upload(i,source){
    const lim=Math.min(max,mobile?1024:4096);
    if(source.width>lim){
      const c=document.createElement('canvas');
      c.width=lim;c.height=Math.round(source.height*lim/source.width);
      c.getContext('2d').drawImage(source,0,0,c.width,c.height);
      source=c;
    }
    const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    if(ext&&(i===8||i===11||i===12))gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,filter);
    gl.activeTexture(gl.TEXTURE0);
  }
  const defaults=[[86,85,83],[128,128,255],[246,180,0],[130,126,121],[150,145,137],[165,159,147],[165,184,199],[132,151,163]];
  files.forEach((file,i)=>{
    const map=gl.createTexture();
    bind(8+i,map);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([...defaults[i],255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const img=new Image();
    img.onload=()=>{bind(8+i,map);upload(8+i,img);stats.loaded++;};
    img.onerror=()=>{stats.failed++;};
    img.src='./assets/songshan/'+file+'.webp';
  });
  const signs=gl.createTexture();
  bind(5,signs);
  upload(5,songshanAtlas());
  const albedo=gl.createTexture(),normal=gl.createTexture(),depth=gl.createTexture(),lit=gl.createTexture();
  const surface=gl.createFramebuffer(),frame=gl.createFramebuffer();
  let width=0,height=0;
  function attach(texture,slot,isDepth=false){
    bind(5,texture);
    const format=isDepth?gl.DEPTH_COMPONENT:gl.RGBA;
    gl.texImage2D(gl.TEXTURE_2D,0,isDepth?gl.DEPTH_COMPONENT24:gl.RGBA8,width,height,0,format,isDepth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,key,texture===lit?gl.LINEAR:gl.NEAREST);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,slot,gl.TEXTURE_2D,texture,0);
  }
  function validate(){
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete district framebuffer');
  }
  function begin(){
    gl.bindFramebuffer(gl.FRAMEBUFFER,surface);
    if(width!==gl.drawingBufferWidth||height!==gl.drawingBufferHeight){
      width=gl.drawingBufferWidth;height=gl.drawingBufferHeight;
      attach(albedo,gl.COLOR_ATTACHMENT0);attach(normal,gl.COLOR_ATTACHMENT1);attach(depth,gl.DEPTH_ATTACHMENT,true);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
      validate();
      gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
      attach(lit,gl.COLOR_ATTACHMENT0);
      validate();
      gl.bindFramebuffer(gl.FRAMEBUFFER,surface);
    }
    bind(5,signs);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(g.program);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  }
  const contacts=new Float32Array(32);
  function contactShadows(u){
    let count=0;
    if(renderTier<2 && /** @type {HTMLSelectElement} */($('shadows')).value==='on'){
      const add=(v,r)=>{
        if(count>=8||!entityVisible(v.x,.6,v.z,2,40))return;
        const i=count++*4;
        contacts[i]=v.x;contacts[i+1]=v.z;
        contacts[i+2]=Math.sin(v.a||0)/r;contacts[i+3]=Math.cos(v.a||0)/r;
      };
      for(const e of enemies)if(!e.dead)add(e,e.type==='spider'?.92:.59);
      for(const v of vehicles)if(v!==riding)add(v,v.type==='moto'?.62:1.48);
      for(const v of traffic)add(v,1.45);
    }
    gl.uniform1i(u.contactCount,count);
    if(count)gl.uniform4fv(u['contact[0]'],contacts);
  }
  function resolve(setCamera){
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(triangle);
    bind(6,normal);bind(7,depth);
    for(const pass of [lighting,post]){
      gl.bindFramebuffer(gl.FRAMEBUFFER,pass===lighting?frame:null);
      bind(5,pass===lighting?albedo:lit);
      gl.useProgram(pass.program);
      setCamera(pass.u);
      if(pass===lighting)contactShadows(pass.u);
      gl.uniform2f(pass.u.pixel,1/width,1/height);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.DEPTH_TEST);
    stats.passes++;
  }
  return {begin,resolve,geometry:g.u,stats};
};
