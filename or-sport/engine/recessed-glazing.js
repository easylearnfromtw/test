import * as T from 'three';

export function glazingDepth(width,height,repeat=false){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=4;
  if(repeat)map.wrapT=T.RepeatWrapping;
  return {ctx,map};
}

// Window reveals use a depth atlas next to the facade's colour atlas.
// This keeps the stone edge fixed as the glass shifts behind it at angles.
export function insetGlazing(material,depth,slots=8,metres=.28){
  material.userData.glazingDepth=depth;
  material.onBeforeCompile=shader=>{
    shader.uniforms.orGlazingDepth={value:depth};
    shader.fragmentShader='uniform sampler2D orGlazingDepth;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 glazeUV=vMapUv;
      vec2 texX=dFdx(glazeUV),texY=dFdy(glazeUV);
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      // Keep the ray geometry exact and filter all three atlases identically.
      vec2 sampleX=texX*1.55,sampleY=texY*1.55;
      float reveal=0.;
      float depth=textureGrad(orGlazingDepth,glazeUV,sampleX,sampleY).r;
      float range=length(vViewPosition);
      float facadeSpan=max(length(dx),length(dy));
      float inset=(1.-smoothstep(82.,190.,range))*(1.-smoothstep(.13,.75,facadeSpan))
          *smoothstep(.025,.14,depth);
      if(inset>0.){
        vec3 eye=normalize(vViewPosition);
        vec3 normalArea=cross(dx,dy);
        float area=max(length(normalArea),1.e-7);
        vec3 face=normalArea/area;
        vec2 ray=(texX*dot(cross(dy,face),eye)+texY*dot(cross(face,dx),eye))
          *(${metres.toFixed(3)}*inset/(area*max(.27,abs(dot(face,eye)))));
        float slot=floor(vMapUv.x*${slots.toFixed(1)});
        for(int step=1;step<=5;step++){
          float f=float(step)*.2;
          vec2 nextUV=vMapUv-ray*f;
          nextUV.x=clamp(nextUV.x,(slot+.012)/${slots.toFixed(1)},(slot+.988)/${slots.toFixed(1)});
          float nextDepth=textureGrad(orGlazingDepth,nextUV,sampleX,sampleY).r;
          if(f>=nextDepth){
            reveal=inset*smoothstep(.0,.47,depth-nextDepth);
            glazeUV=mix(glazeUV,nextUV,.74);
            break;
          }
          glazeUV=nextUV;
        }
      }
      diffuseColor*=textureGrad(map,glazeUV,sampleX,sampleY);
      diffuseColor.rgb*=1.-reveal*.35;
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #ifdef USE_EMISSIVEMAP
        totalEmissiveRadiance*=textureGrad(emissiveMap,glazeUV,sampleX,sampleY).rgb*(1.-reveal*.83);
      #endif
    `);
  };
  material.customProgramCacheKey=()=> 'inset-glazing-'+slots+'-'+metres;
  return material;
}
