// Width of a pixel on the surface, including steep and grazing projections.
// Stop periodic detail below Nyquist. Bias the texture gradients, not the UVs,
// so the GPU still filters along the long axis of an oblique footprint.
export const surfaceFilter=`
  float orSpan(vec2 uv){
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    return sqrt(max(dot(dx,dx),dot(dy,dy)));
  }
  float orBand(float radiansPerPixel){
    return 1.-smoothstep(.5,2.45,radiansPerPixel);
  }
  float filteredSine(float phase){
    return sin(phase)*orBand(fwidth(phase));
  }
  vec4 orSample(sampler2D tex,vec2 uv){
    return textureGrad(tex,uv,dFdx(uv)*1.55,dFdy(uv)*1.55);
  }
`;

// For repeating canvas maps on masonry, slates and wood. At grazing angles
// bump derivatives become unreliable before the diffuse pattern disappears.
export function filterMappedSurface(mat){
  if(!mat.map)return mat;
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=surfaceFilter+shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor*=orSample(map,vMapUv);');
    if(mat.bumpMap)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      vec3 flatNormal=normal;
      #include <normal_fragment_maps>
      float relief=1.-smoothstep(.002,.03,orSpan(vBumpMapUv));
      normal=normalize(mix(flatNormal,normal,relief));
    `);
  };
  return mat;
}
