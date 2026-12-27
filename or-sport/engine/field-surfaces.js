import {surfaceFilter} from './surface-filter.js?v=204';
// The same material is shared across the spatial building batches. Project
// courses of brick in metres, independent of facade UVs or triangle size.
import * as T from 'three';
export function architectureFinish(mat,kit,kind,course,lamps){
  if(!kit)return;
  const t=kit.textures,wall=kit.plan.wall,base=t[wall],bump=t[wall+'-n'];
  if(!base||!bump)return;
  const textured=kind==='facade'||kind==='shops',water=kind==='falls';
  const tiles=!!t.roof&&kind==='landmark',cliff=wall==='lava'&&!textured;
  const pyramid=kind==='pyramid',sandstone=kind==='sandstone';
  const metal=kind==='iron',glass=kind==='glass',mixed=kind==='voyage';
  const inherited=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
  const size=course.rampart?'3.40':wall==='ancient'?'6.90':wall==='stone'?'6.0':cliff?'13.0':'3.1';
  const gain=({brick:7.5,stone:2.78,lava:6.36,ancient:5.0})[wall];
  mat.customProgramCacheKey=()=>[cache,kind,course.id,tiles].join('.');
  mat.onBeforeCompile=function(s,renderer){
    inherited.call(this,s,renderer);
    Object.assign(s.uniforms,{
      fieldStone:{value:sandstone?(t.lava||base):base},fieldRelief:{value:bump},
      fieldRoof:{value:t.roof},fieldDome:kit.dome,fieldSkyMix:kit.skyMix,fieldTime:kit.time
    });
    if(mixed)s.uniforms.fieldLamps=lamps;
    const shared='varying vec3 site,siteNormal;\n'+(pyramid?'varying vec3 stonePos;\n':'')+
      (mixed?'varying float finishType; uniform float fieldLamps;\n':'');
    s.vertexShader=shared+(mixed?'attribute float finishIndex;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ${mixed?'finishType=finishIndex;':''}
      site=(modelMatrix*vec4(position,1.)).xyz;
      siteNormal=normal;
      ${pyramid?'stonePos=position;':''}
    `);
    s.fragmentShader=shared+surfaceFilter+`
      uniform sampler2D fieldStone,fieldRelief,fieldRoof,fieldDome;
      uniform float fieldTime;
      uniform vec2 fieldSkyMix;
    `+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 outward=normalize(siteNormal);
      ${pyramid?`
        // Below a pixel per step, shade the whole pyramid face continuously
        // instead of alternating normals on individual treads and risers.
        vec3 face=abs(stonePos.x)>abs(stonePos.z)?
          vec3(sign(stonePos.x),.79,0.):vec3(0.,.79,sign(stonePos.z));
        float merge=smoothstep(54.,210.,distance(cameraPosition,site));
        outward=mix(outward,normalize(face),merge);
      `:''}
      vec3 axis=abs(outward);
      vec2 blockUV=(axis.y>.69?site.xz:vec2(axis.x>axis.z?site.z:site.x,site.y))/${size};
      ${sandstone?`
        vec2 bedding=vec2((site.x+site.z*.54)*.024,(site.y+.069*site.x-.03*site.z)*.078);
        float gust=orSample(fieldStone,bedding*.24).r;
        blockUV=bedding+vec2(gust*.135,.03*sin(bedding.x*7.)+.08*gust);
      `:''}
      vec3 stone=orSample(fieldStone,blockUV).rgb;
      vec2 irregular=orSample(fieldRelief,blockUV).xy*2.-1.;
      float weathering=orSample(fieldStone,blockUV*.107).g;
      float grain=clamp(${gain.toFixed(3)}*(stone.g*.82+weathering*.18),.29,1.51);
      ${sandstone?`
        float fine=orSample(fieldStone,blockUV*4.7).r;
        float layer=filteredSine(blockUV.y*47.+gust*11.);
        grain=clamp(.54+stone.r*1.92+fine*.82+.1*layer,.43,1.42);
        float foot=smoothstep(74.,167.,site.y);
        diffuseColor.rgb*=mix(vec3(.5,.41,.38),vec3(1.1,1.03,.95),foot);
      `:''}
      float blockSpan=orSpan(blockUV);
      grain=mix(grain,1.,smoothstep(.035,.27,blockSpan));
      float glazing=${mixed?'step(1.5,finishType)':textured?'smoothstep(.29,.65,depth)':glass?'smoothstep(.035,.16,diffuseColor.b-diffuseColor.r)':'0.'};
      float strength=${mixed?'.55*(1.-step(.5,finishType))':textured?'.44':metal?'.17':'.86'}*(1.-glazing);
      diffuseColor.rgb*=mix(1.,grain,strength);
      ${pyramid?`
        float stoneU=axis.x>axis.z?site.z:site.x;
        vec2 coursing=vec2(stoneU*.51,stonePos.y*1.43);
        float breadth=orSpan(coursing);
        coursing.x+=.46*floor(coursing.y)+.08*sin(stoneU*.86);
        vec2 joint=abs(fract(coursing)-.5);
        float seam=smoothstep(.455,.494,max(joint.x,joint.y));
        float block=fract(sin(dot(floor(coursing),vec2(3.17,27.572)))*435.64);
        vec2 worn=vec2(stoneU*.018,site.y*.033);
        worn+=.11*sin(worn.yx*vec2(2.1,3.6)+.65*sin(worn*8.));
        float aged=orSample(fieldStone,worn).g;
        float ochre=orSample(fieldStone,site.xz*.007+site.y*.006).g;
        diffuseColor.rgb*=1.+(.23*(block-.5)-.31*seam)*(1.-smoothstep(.036,.44,breadth));
        diffuseColor.rgb*=clamp(.54+aged*.72+ochre*.48,.65,1.2);
      `:''}
      ${tiles?`
        float glazeTile=smoothstep(.30,.54,diffuseColor.r)*smoothstep(.13,.27,diffuseColor.g)
            *(1.-smoothstep(.07,.22,diffuseColor.b));
        vec3 tile=orSample(fieldRoof,site.xz/vec2(2.8,3.1)).rgb;
        float tileShade=clamp(tile.g*8.6,.36,1.45);
        float flute=filteredSine(site.x*25.6);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.94,.71,.56)*(tileShade+.14*flute),glazeTile);
      `:''}
      ${textured||glass||mixed?`
        vec3 eyeRay=normalize(site-cameraPosition);
        vec3 skyRay=reflect(eyeRay,outward);
        float fresnel=pow(max(0.,1.-abs(dot(outward,eyeRay))),3.);
        vec2 skyUV=vec2(atan(skyRay.x,skyRay.z)*.15915494+fieldSkyMix.x,
            asin(clamp(skyRay.y+.15,0.,1.))*.63662);
        vec3 mirrorSky=texture2D(fieldDome,skyUV).rgb;
        diffuseColor.rgb=mix(diffuseColor.rgb,mirrorSky*vec3(.77,.90,1.04),
            glazing*(.24+.47*fresnel)*fieldSkyMix.y);
      `:''}
      ${water?`
        float whiteWater=smoothstep(.43,.61,vColor.b);
        vec2 cascade=vec2(site.x*.119+site.z*.025,(site.y+fieldTime*13.)*.027);
        float streak=orSample(fieldRelief,cascade).r;
        float foam=smoothstep(.32,.76,streak+sin(site.y*.93+fieldTime*6.)*.065);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.36,.57,.66),vec3(.98),foam),whiteWater);
      `:''}
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      ${mixed?`
        // Glazing reflects the same dome as the playing view. Only specified
        // fittings light up. Preserve the night silhouette of the masonry.
        float lamp=step(.5,finishType)*(1.-glazing);
        totalEmissiveRadiance+=vColor.rgb*(lamp*fieldLamps+glazing*.042);
        ${course.id==='chongqing'?`
          // Amber light spills onto the timber galleries beneath the eaves.
          float timber=smoothstep(.015,.12,vColor.r-vColor.b);
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.50,.21)*timber*(1.-lamp-glazing)*max(0.,fieldLamps-.4);
        `:''}
      `:''}
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.185,glazing);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 tangentSite=axis.y>.69||axis.z>=axis.x?vec3(1.,0.,0.):vec3(0.,0.,1.);
      vec3 binormalSite=axis.y>.69?vec3(0.,0.,1.):vec3(0.,1.,0.);
      vec3 reliefSite=mat3(viewMatrix)*(irregular.x*tangentSite+irregular.y*binormalSite);
      float fadeRelief=1.-smoothstep(.012,.105,blockSpan);
      ${pyramid?'normal=normalize(mix(normal,mat3(viewMatrix)*outward,merge));':''}
      normal=normalize(normal+reliefSite*strength*fadeRelief*.66);
    `);
  };
}

export function structureFinish(name,kit,course,lamps){
  const glass=/玻璃/.test(name),iron=/鐵塔|大使橋|飛機/.test(name);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:kit?(iron?.46:.78):.68,metalness:kit?(glass?.22:iron?.59:0):0});
  architectureFinish(mat,kit,lamps?'voyage':name==='赤砂岩峽谷'?'sandstone':course.desert&&name.includes('塔')?'pyramid':glass?'glass':iron?'iron':name==='斯科加瀑布'?'falls':'landmark',course,lamps);
  return mat;
}
