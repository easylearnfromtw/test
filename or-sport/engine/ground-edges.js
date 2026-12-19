import * as T from 'three';
import {CUP_RADIUS} from '../golf-physics.js?v=191';

// Evaluate the course shapes in metres per pixel. A coarse terrain triangle
// can span a whole bunker on mobile, so interpolation alone loses its edge.
export function groundEdges(course,terrain){
  const street=terrain.userData.street;
  const cup=new T.Vector2(1e6,1e6);
  const target=new T.Vector4();
  terrain.userData.setPin=(h)=>{
    cup.set(...h.cup);
    target.set(...h.tee,...h.cup);
    if(street){
      uniforms.orWidth.value=h.width;
      uniforms.orBridge.value=Number(h.bridge);
      uniforms.orRoadPlay.value=h.roadPlay||0;
      for(let i=0;i<8;i++)uniforms.orLegs.value[i].set(...(h.path[i]||h.cup),...(h.path[i+1]||h.cup));
      for(let i=0;i<5;i++)uniforms.orTraps.value[i].set(...(h.traps[i]||[1e5,1e5,1,1]));
    }
  };
  const uniforms={orPin:{value:cup},orLine:{value:target}};
  if(street){
    uniforms.orWidth={value:14};uniforms.orBridge={value:0};uniforms.orRoadPlay={value:0};
    uniforms.orLegs={value:Array.from({length:8},()=>new T.Vector4())};
    uniforms.orTraps={value:Array.from({length:5},()=>new T.Vector4())};
    uniforms.orPavement={value:street.road};
    uniforms.orWindow={value:street.window};
    uniforms.orCloseRoad={value:street.detail};
    uniforms.orCloseBounds={value:street.near};
  }else{
    uniforms.orGreen={value:course.greens.map(q=>new T.Vector4(...q))};
    uniforms.orBunker={value:course.sand.map(q=>new T.Vector4(...q))};
    uniforms.orLane={value:course.holes.map(h=>new T.Vector4(...h.tee,...h.cup))};
    uniforms.orBend={value:new T.Vector3(...course.holes.map(h=>h.bend||0))};
  }
  const head=`
    varying float orElevation;
    uniform vec2 orPin;
    uniform vec4 orLine;
    ${street?'uniform sampler2D orPavement,orCloseRoad; uniform vec4 orCloseBounds,orWindow,orTraps[5],orLegs[8]; uniform float orWidth,orBridge,orRoadPlay;':
      'uniform vec4 orGreen[3],orLane[3],orBunker['+course.sand.length+']; uniform vec3 orBend;'}
    float ovalMargin(vec2 p,vec4 q){
      return (length((p-q.xy)/q.zw)-1.)*min(q.z,q.w);
    }
    float routeMargin(vec2 p,vec4 l){
      vec2 a=p-l.xy, u=l.zw-l.xy;
      return length(a-u*clamp(dot(a,u)/max(.001,dot(u,u)),0.,1.));
    }
    float edgeCover(float d,float w){return 1.-smoothstep(-w,w,d);}
  `;
  const layout=street?`
    vec2 roadUV=(gpw-orWindow.xy)/orWindow.zw;
    vec4 asphalt=texture2D(orPavement,vec2(roadUV.x,1.-roadUV.y));
    vec2 localUV=(gpw-orCloseBounds.xy)/orCloseBounds.zw;
    float nearMask=1.-smoothstep(.37,.48,max(abs(localUV.x-.5),abs(localUV.y-.5)));
    vec4 closeRoad=texture2D(orCloseRoad,vec2(localUV.x,1.-localUV.y));
    asphalt=mix(asphalt,closeRoad,nearMask);
    asphalt.rgb*=1.+.12*fibre;
    float outside=max(abs(roadUV.x-.5),abs(roadUV.y-.5));
    float pavement=asphalt.a*(1.-smoothstep(.46,.5,outside));
    pavement*=smoothstep(.6,1.8,orElevation);
    float bankWet=1.-smoothstep(.07,1.65,orElevation+.22*fibre);
    groundColor=mix(groundColor,groundColor*vec3(.51,.65,.69),bankWet);
    groundColor=mix(groundColor,asphalt.rgb,pavement);
    orWeights=mix(orWeights,vec3(0.,1.,1.),pavement);
    orWindMask*=1.-pavement;
    greenD=length(gpw-orLine.zw)-13.;
    teeD=length(gpw-orLine.xy)-7.;
    for(int i=0;i<8;i++)laneD=min(laneD,routeMargin(gpw,orLegs[i])-orWidth);
    for(int i=0;i<5;i++)sandD=min(sandD,ovalMargin(gpw,orTraps[i]));
  `:`
    for(int i=0;i<3;i++){
      vec4 l=orLane[i];
      greenD=min(greenD,ovalMargin(gpw,orGreen[i]));
      teeD=min(teeD,length(gpw-l.xy)-${course.mountain?'7.':'6.'});
      ${course.mountain?`
        float travel=l.y-gpw.y, extent=l.y-l.w;
        float t=clamp(travel/extent,0.,1.);
        float axis=mix(l.x,l.z,t)+orBend[i]*sin(6.283185*t)*sin(3.141593*t);
        float width=21.+3.*sin(travel*.036)+3.*cos(travel*.013);
        laneD=min(laneD,max(abs(gpw.x-axis)-width,max(-6.-travel,travel-extent)));
      `:`laneD=min(laneD,routeMargin(gpw,l)-15.-2.5*sin(gpw.y*.057+gpw.x*.044));`}
    }
    for(int i=0;i<${course.sand.length};i++)sandD=min(sandD,ovalMargin(gpw,orBunker[i]));
    float above=orElevation-(${course.waterLevel.toFixed(3)});
    float shore=1.-smoothstep(.04,${course.mountain?'1.6':'1.14'},above+.16*fibre);
    groundColor*=mix(vec3(1.),vec3(.56,.67,.72),shore);
    float dryLand=smoothstep(-.02,.08,above);
    sandD=max(sandD,-above);
    laneD=max(laneD,-above);
  `;
  const paint=`
    vec2 gpw=vOrGrassPos;
    vec2 toPin=gpw-orPin;
    if(dot(toPin,toPin)<${CUP_RADIUS*CUP_RADIUS})discard;
    float pixel=clamp(.52*length(fwidth(gpw)),.018,2.4);
    float fibre=clamp((forestLum-.16)*2.5+(gritLum-.28)*1.8,-1.,1.);
    float laneD=90000.,greenD=90000.,teeD=90000.,sandD=90000.;
    vec3 groundColor=vColor.rgb;
    vec3 orWeights=vOrSurface;
    float orWindMask=vOrGrassMask;
    ${layout}
    float shade=.935+.04*sin(gpw.x*.19+gpw.y*.13)+.085*fibre;
    float lane=edgeCover(laneD+fibre*.12,pixel+.42);
    float cut=edgeCover(laneD-1.8+fibre*.24,pixel+.72);
    float stripe=.052*sin(gpw.y*.58+gpw.x*.15)*(1.-smoothstep(.5,2.,pixel));
    ${street?`
      ${course.tokyo?`
        float plaza=1.-smoothstep(22.5,23.,length(gpw-vec2(${course.holes[0].tee.join(',')})));
        lane*=1.-plaza;cut*=1.-plaza;
      `:''}
      float streetPlay=step(.5,orRoadPlay);
      // Continue the paved corridor through plazas and short approaches.
      // Asphalt and stone travel in the same terrain and collision space.
      float stonePlay=step(1.5,orRoadPlay);
      vec2 slab=(gpw+vec2(.29*floor(gpw.y/.56),0.))/vec2(.58,.56);
      vec2 tile=min(fract(slab),1.-fract(slab));
      float grout=1.-smoothstep(.012,.044+pixel*.8,min(tile.x,tile.y));
      grout*=1.-smoothstep(.06,.27,pixel);
      vec3 roadFill=mix(vec3(.116,.124,.127),vec3(.34,.321,.29)*(1.-.20*grout),stonePlay)*(.94+.14*fibre);
      float routePavement=lane*streetPlay;
      groundColor=mix(groundColor,roadFill,routePavement*(1.-pavement*.96));
      orWeights=mix(orWeights,vec3(0.,1.,1.),routePavement);
      orWindMask*=1.-routePavement;
      lane*=1.-streetPlay;cut*=1.-streetPlay;
      vec3 cutGrass=vec3(.145,.306,.062)*(shade+stripe);
      vec3 deck=vec3(.13,.14,.156)+vec3(.55,.45,.25)*edgeCover(abs(laneD+1.)-.14,pixel);
      groundColor=mix(groundColor,vec3(.102,.204,.057)*shade,cut*(1.-orBridge)*.73);
      groundColor=mix(groundColor,mix(cutGrass,deck,orBridge),lane);
    `:`
      groundColor=mix(groundColor,vec3(.116,.223,.047)*shade,cut*.78*dryLand);
      groundColor=mix(groundColor,vec3(.187,.338,.060)*(shade+stripe),lane*dryLand);
    `}
    float lip=edgeCover(sandD+fibre*.09,pixel+.13);
    float bank=edgeCover(sandD-.36+fibre*.16,pixel+.28);
    groundColor=mix(groundColor,vec3(.14,.125,.045)*shade,bank*.82);
    vec3 sand=mix(vec3(.57,.361,.158),vec3(.91,.712,.407),smoothstep(0.,1.3,-sandD));
    groundColor=mix(groundColor,sand*(shade+.105*fibre),lip);
    float tee=edgeCover(teeD,pixel+.21);
    ${course.tokyo?`tee*=1.-plaza*(1.-edgeCover(teeD+1.,pixel+.11));`:''}
    groundColor=mix(groundColor,vec3(.198,.37,.103)*(shade+.044*sin(gpw.x*2.)),tee);
    float apron=edgeCover(greenD-1.18+fibre*.07,pixel+.28);
    float green=edgeCover(greenD,pixel+.105);
    groundColor=mix(groundColor,vec3(.114,.268,.063)*shade,apron*.95);
    float mow=sin(gpw.y*1.75+gpw.x*.52)*(1.-smoothstep(.25,.95,pixel));
    groundColor=mix(groundColor,vec3(.337,.558,.161)*(.976+.053*mow+.021*fibre),green);
    float turf=max(lane,max(apron,tee));
    orWeights=mix(orWeights,vec3(0.),turf);
    orWeights=mix(orWeights,vec3(0.,.94,0.),lip*(1.-green));
    orWindMask=mix(orWindMask,.75,turf)*(1.-lip)*(1.-.68*green);
    diffuseColor.rgb*=groundColor/max(vColor.rgb,vec3(.00001));
  `;
  return {head,paint,uniforms};
}
