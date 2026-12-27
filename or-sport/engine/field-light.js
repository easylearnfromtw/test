// Each photograph covers the upper hemisphere. Align the bright meridian
// with the directional light and unwrap the derivative at longitude ±π.
export const domeShader=`
  uniform sampler2D orDome;
  uniform float orMeridian,orPhoto;
  vec3 skyLight(vec3 ray,vec3 sun,vec3 air,vec3 fallback){
    float sunAzimuth=atan(sun.x,sun.z);
    vec2 st=vec2((atan(ray.x,ray.z)-sunAzimuth)*.15915494+orMeridian,
                 asin(clamp(ray.y,0.,1.))*.63661977);
    vec2 dx=dFdx(st),dy=dFdy(st);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 sky=textureGrad(orDome,st,dx,dy).rgb;
    sky=mix(sky,air,.54*(1.-smoothstep(.0,.17,ray.y)));
    return mix(fallback,sky,orPhoto*smoothstep(-.02,.045,ray.y));
  }
`;
export function setDome(uniforms,kit,key){
  const name=key==='sunset'?'dusk':key==='night'?'night':
    ['cloud','mist','rain','snow'].includes(key)?'overcast':'day';
  const tex=kit.textures[name];
  uniforms.orDome.value=tex||null;
  uniforms.orPhoto.value=tex?(key==='mist'?.52:key==='night'?.75:.89):0;
  uniforms.orMeridian.value=({day:.59473,dusk:.60449,night:.60,overcast:.58154})[name];
}

// Mapped at physical scale in world coordinates so the fine and coarse
// road tiles share their grain. Do not replace paint or cover the cup lip.
export function dressField(shader,kit,rampart){
  const t=kit.textures,p=kit.plan.paving,a=rampart?p:'asphalt';
  if(![t.turf,t['turf-n'],t[p],t[p+'-n'],t[a],t[a+'-n']].every(Boolean))return;
  Object.assign(shader.uniforms,{
    orPavers:{value:t[p]},orPaversN:{value:t[p+'-n']},
    orAsphalt:{value:t[a]},orAsphaltN:{value:t[a+'-n']}
  });
  shader.fragmentShader='uniform sampler2D orPavers,orPaversN,orAsphalt,orAsphaltN;\n'+shader.fragmentShader;
  if(kit.shade){
    shader.uniforms.neighbourShade={value:kit.shade.mask};
    shader.uniforms.neighbourCentre={value:kit.shade.centre};
    shader.fragmentShader='uniform sampler2D neighbourShade; uniform vec2 neighbourCentre;\n'+shader.fragmentShader;
  }
  const nature=kit.plan.wall==='lava'||rampart;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float onTurf=clamp(max(turf,orWindMask)*(1.-lip),0.,1.);
    float onStreet=clamp(max(pavement,orWeights.z)*(1.-turf)*(1.-lip),0.,1.);
    float onStone=${nature||kit.plan.desert?'0.':'(1.-turf)*(1.-onStreet)*(1.-lip)*smoothstep(.3,1.4,orElevation)*smoothstep(.136,.225,groundColor.r)'};
    ${kit.plan.beach?`
      // A bright beach would otherwise be classified as a paved square.
      // Preserve the actual footpaths painted over the dunes.
      float beach=smoothstep(.1,.56,orWeights.y)*(1.-onStreet)*(1.-turf);
      onStone*=1.-beach;
      float ripple=filteredSine(dot(gpw,vec2(9.4,3.8))+1.6*sin(gpw.x*.62+gpw.y*.84));
      diffuseColor.rgb*=1.+beach*(.034*ripple+.11*fibre+clamp((gritLum-.28)*.52,-.12,.16)*grainWeight);
    `:''}
    onTurf*=1.-onStone;
    ${kit.shade?`
      vec2 around=(gpw-neighbourCentre)/768.;
      float farWeight=1.-smoothstep(.34,.49,max(abs(around.x),abs(around.y)));
      float mask=texture2D(neighbourShade,.5+around*vec2(1.,-1.),.82).r;
      float reach=smoothstep(31.,71.,length(gpw-cameraPosition.xz));
      diffuseColor.rgb*=mix(vec3(1.),vec3(mask,mask,.93*mask+.07),farWeight*reach);
    `:''}
    vec2 plazaUV=gpw*${p==='cobble'?'.39':'.27'};
    vec2 roadUV=gpw*${rampart?'.39':'.25'};
    vec3 tread=orSample(orAsphalt,roadUV).rgb;
    vec3 slab=orSample(orPavers,plazaUV).rgb;
    float slabGrain=clamp(slab.g*${p==='cobble'?'3.65':'4.92'},.37,1.55);
    float streetGrain=clamp(tread.g*${rampart?'3.65':'9.10'},.34,1.65);
    slabGrain=mix(slabGrain,1.,smoothstep(.021,.15,orSpan(plazaUV)));
    streetGrain=mix(streetGrain,1.,smoothstep(.018,.12,orSpan(roadUV)));
    streetGrain=mix(streetGrain,slabGrain,smoothstep(.27,.39,asphalt.r));
    float clipped=clamp(max(tee,green),0.,1.);
    // A rotated, broader pass keeps the tint without repeating the blade pattern.
    vec2 turfUV=mat2(.8,.6,-.6,.8)*gpw*.059;
    float macroTurf=orSample(map,turfUV).g;
    float turfLight=clamp((orBase.g-.12)*2.65*(1.-smoothstep(.012,.17,groundSpan))
        +(macroTurf-.12)*1.32*(1.-smoothstep(.16,2.2,groundSpan)),-.37,.35);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.96,.84)*(1.+turfLight*(1.-clipped*.32)),onTurf);
    diffuseColor.rgb*=mix(1.,mix(.96,slabGrain,.83),onStone);
    diffuseColor.rgb*=mix(1.,streetGrain,onStreet*.83);
    ${rampart?`
      diffuseColor.rgb*=mix(vec3(1.),vec3(.77,.80,.84),onStreet);
    `:''}
    ${nature?`
      float slopeRock=clamp(orWeights.y*(1.-onStreet)*(1.-lip),0.,1.);
      float ridgeLight=orSample(orPavers,(gpw+vec2(orElevation*.19,orElevation*.87))*.041).g;
      diffuseColor.rgb*=1.+(1.-turf)*(1.-onStreet)*clamp((ridgeLight-${rampart?'.27':'.15'})*2.3,-.28,.29);
      diffuseColor.rgb*=1.+slopeRock*clamp((slab.g-${rampart?'.27':'.15'})*3.,-.26,.32);
    `:''}
  `).replace('normal=normalize(tbn*mapN);',`
    vec3 pavingN=orSample(orPaversN,plazaUV).xyz*2.-1.;
    vec3 streetN=orSample(orAsphaltN,roadUV).xyz*2.-1.;
    vec3 turfN=orSample(normalMap,vNormalMapUv).xyz*2.-1.;
    vec3 relief=mix(mapN,vec3(turfN.xy*.38,1.),onTurf);
    relief=mix(relief,vec3(pavingN.xy*.61,1.),onStone);
    relief=mix(relief,vec3(streetN.xy*.46,1.),onStreet);
    relief.xy*=orDetail*(1.-smoothstep(.02,.16,groundSpan));
    normal=normalize(tbn*relief);
  `);
}
