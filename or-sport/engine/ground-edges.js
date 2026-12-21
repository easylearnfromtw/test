import {surfaceFilter} from './surface-filter.js?v=204';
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
    // A rooftop tee has no grass circle on the street underneath it.
    if(course.highTee&&h===course.holes[0])target.x=1e6;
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
    uniforms.orRoadCells={value:street.cells};
    uniforms.orRoadOrigin={value:street.origin};
    uniforms.orRoadAtlas={value:street.atlas};
    uniforms.orRoadGrid={value:street.grid};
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
    ${street?'uniform sampler2D orPavement,orRoadCells,orCloseRoad; uniform vec4 orCloseBounds,orRoadAtlas,orTraps[5],orLegs[8]; uniform vec3 orRoadOrigin; uniform vec2 orRoadGrid; uniform float orWidth,orBridge,orRoadPlay;':
      'uniform vec4 orGreen[3],orLane[3],orBunker['+course.sand.length+']; uniform vec3 orBend;'}
    float ovalMargin(vec2 p,vec4 q){
      return (length((p-q.xy)/q.zw)-1.)*min(q.z,q.w);
    }
    float routeMargin(vec2 p,vec4 l){
      vec2 a=p-l.xy, u=l.zw-l.xy;
      return length(a-u*clamp(dot(a,u)/max(.001,dot(u,u)),0.,1.));
    }
    float edgeCover(float d,float w){return 1.-smoothstep(-w,w,d);}
    ${surfaceFilter}
  `;
  const layout=street?`
    vec2 worldTile=(gpw-orRoadOrigin.xy)/orRoadOrigin.z;
    vec2 cell=floor(worldTile);
    vec2 insideGrid=step(vec2(0.),cell)*(1.-step(orRoadGrid,cell));
    vec3 slot=texture2D(orRoadCells,(cell+.5)/orRoadGrid).rgb;
    float padding=orRoadAtlas.w;
    float core=orRoadAtlas.z-2.*padding;
    vec2 atlasUV=(floor(slot.rg*255.+.5)*orRoadAtlas.z+padding+fract(worldTile)*core)/orRoadAtlas.xy;
    vec2 atlasScale=vec2(core,-core)/orRoadAtlas.xy;
    vec2 footprint=vec2(padding)/orRoadAtlas.xy;
    vec2 ddx=clamp(dFdx(worldTile)*atlasScale*1.35,-footprint,footprint);
    vec2 ddy=clamp(dFdy(worldTile)*atlasScale*1.35,-footprint,footprint);
    vec4 asphalt=textureGrad(orPavement,vec2(atlasUV.x,1.-atlasUV.y),ddx,ddy);
    asphalt.a*=slot.b*insideGrid.x*insideGrid.y*(1.-smoothstep(16.,55.,pixel));
    vec2 localUV=(gpw-orCloseBounds.xy)/orCloseBounds.zw;
    float nearMask=1.-smoothstep(.21,.48,max(abs(localUV.x-.5),abs(localUV.y-.5)));
    vec4 closeRoad=orSample(orCloseRoad,vec2(localUV.x,1.-localUV.y));
    asphalt=mix(asphalt,closeRoad,nearMask);
    asphalt.rgb*=1.+.12*fibre;
    float pavement=asphalt.a;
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

    float pixel=max(.018,.52*length(fwidth(gpw)));
    float edgePixel=min(pixel,2.4);
    float groundSpan=orSpan(gpw);
    float grainWeight=1.-smoothstep(.028,.29,groundSpan);
    float fibre=grainWeight*clamp((forestLum-.16)*2.5+(gritLum-.28)*1.8,-1.,1.);
    float laneD=90000.,greenD=90000.,teeD=90000.,sandD=90000.;
    vec3 groundColor=vColor.rgb;
    vec3 orWeights=vOrSurface;
    float orWindMask=vOrGrassMask;
    ${layout}
    float shade=.935+.04*filteredSine(gpw.x*.19+gpw.y*.13)+.085*fibre;
    float lane=edgeCover(laneD+fibre*.12,edgePixel+.42);
    float cut=edgeCover(laneD-1.8+fibre*.24,edgePixel+.72);
    float stripe=.027*filteredSine(gpw.y*.58+gpw.x*.15);
    ${street?`
      ${course.tokyo?`
        float plaza=1.-smoothstep(22.5,23.,length(gpw-vec2(${course.holes[0].tee.join(',')})));
        lane*=1.-plaza;cut*=1.-plaza;
      `:''}
      float streetPlay=step(.5,orRoadPlay);
      float grassLane=(1.-streetPlay)*(1.-pavement*(1.-orBridge));
      lane*=grassLane;cut*=grassLane;
      vec3 cutGrass=vec3(${course.desert?'.197,.283,.082':'.145,.306,.062'})*(shade+stripe);
      vec3 deck=vec3(.13,.14,.156)+vec3(.55,.45,.25)*edgeCover(abs(laneD+1.)-.14,pixel);
      groundColor=mix(groundColor,vec3(.102,.204,.057)*shade,cut*(1.-orBridge)*.73);
      groundColor=mix(groundColor,mix(cutGrass,deck,orBridge),lane);
    `:`
      groundColor=mix(groundColor,vec3(.116,.223,.047)*shade,cut*.78*dryLand);
      groundColor=mix(groundColor,vec3(.187,.338,.060)*(shade+stripe),lane*dryLand);
    `}
    float lip=edgeCover(sandD+fibre*.09,edgePixel+.13);
    float bank=edgeCover(sandD-.36+fibre*.16,edgePixel+.28);
    groundColor=mix(groundColor,vec3(.14,.125,.045)*shade,bank*.82);
    vec3 sand=mix(vec3(.57,.361,.158),vec3(.91,.712,.407),smoothstep(0.,1.3,-sandD));
    groundColor=mix(groundColor,sand*(shade+.105*fibre),lip);
    float tee=edgeCover(teeD,edgePixel+.21);
    ${course.tokyo?`tee*=1.-plaza*(1.-edgeCover(teeD+1.,pixel+.11));`:''}
    groundColor=mix(groundColor,vec3(.198,.37,.103)*(shade+.028*filteredSine(gpw.x*2.)),tee);
    float apron=edgeCover(greenD-1.18+fibre*.07,edgePixel+.28);
    float green=edgeCover(greenD,edgePixel+.105);
    groundColor=mix(groundColor,vec3(.114,.268,.063)*shade,apron*.95);
    float mow=filteredSine(gpw.y*1.75+gpw.x*.52);
    groundColor=mix(groundColor,vec3(.337,.558,.161)*(.976+.028*mow+.021*fibre),green);
    float turf=max(lane,max(apron,tee));
    orWeights=mix(orWeights,vec3(0.),turf);
    orWeights=mix(orWeights,vec3(0.,.94,0.),lip*(1.-green));
    orWindMask=mix(orWindMask,.75,turf)*(1.-lip)*(1.-.68*green);
    ${course.desert?`
      // Inlaid turquoise edging and slabs share the existing terrain surface.
      vec2 forecourt=gpw-vec2(282.,318.);
      float aisle=abs(dot(forecourt,vec2(.7096,-.7046)));
      float progress=dot(forecourt,vec2(-.7046,-.7096));
      float apronMask=(1.-smoothstep(109.,123.,progress))*smoothstep(-16.,-8.,progress);
      float edging=edgeCover(abs(aisle-10.6)-.61,edgePixel);
      float trim=edgeCover(abs(abs(aisle-10.6)-.64)-.094,edgePixel);
      float flank=smoothstep(9.,10.2,aisle)*(1.-smoothstep(26.,32.,aisle));
      vec2 tile=vec2(aisle*.44,progress*.6);
      float grout=1.-smoothstep(.45,.5,max(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5)));
      float seams=mix(.68,1.,grout)*(1.-smoothstep(.05,.45,groundSpan));
      vec3 paving=vec3(.48,.258,.127)*(.95+.08*fibre-.32*(1.-grout)*seams);
      paving=mix(paving,vec3(.035,.23,.205),edging);
      paving=mix(paving,vec3(.89,.55,.14),trim);
      float pool=exp(-abs(aisle-12.)*.26)*(.5+.5*cos((progress-48.)*.26));
      groundColor=mix(groundColor,paving,flank*apronMask*(1.-green));
      groundColor+=vec3(.73,.34,.075)*pool*apronMask;
    `:''}
    diffuseColor.rgb*=groundColor/max(vColor.rgb,vec3(.00001));
    if(dot(toPin,toPin)<${CUP_RADIUS*CUP_RADIUS})discard;
  `;
  return {head,paint,uniforms};
}
