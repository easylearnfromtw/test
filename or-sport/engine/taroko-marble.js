import {noise,smooth} from './mountain-terrain.js?v=167';

const {abs,max}=Math;

// Broad scenic bands in Taroko's local metre coordinates. The lower Liwu
// gorge and the sea cliffs expose marble, while the high Hehuan slopes
// and the plains around Xincheng keep their existing vegetation.
export function marbleBelt(x,z,y){
  if(y>1900||x< -600||x>23600)return 0;
  const gorge=smooth(-600,1900,x)*(1-smooth(12300,14800,x))
    *(1-smooth(900,2300,abs(z-2350-x*.13)));
  const coast=smooth(15900,17900,x)*(1-smooth(21600,23600,x))
    *(1-smooth(2900,5100,abs(z+1750)));
  return max(gorge,coast)*(1-smooth(1420,1900,y));
}

export function marbleExposure(belt,x,z,grade,bank){
  if(!belt)return 0;
  const patches=noise(x/70,z/53);
  const shoulder=smooth(-.36,.51,patches+.48*noise(x/136,z/111));
  const face=smooth(4.2,10.4,grade+patches*2.5)*(.66+.34*shoulder);
  const gravel=bank<0?1-smooth(5,26,-bank+patches*7):0;
  return belt*max(face,gravel*.92);
}

// Weathered ribs and gullies are part of the height field. Fade them out
// on gentle slopes and on the lowest shelf beside the river or ocean.
export function marbleRelief(belt,x,y,z,grade){
  const wall=smooth(5,13,grade)*smooth(3,24,y);
  if(!wall)return 0;
  const grain=x*.72-z*.69,across=x*.69+z*.72;
  const rib=noise((grain+y*.64)/29,across/77);
  const chips=noise((grain-y*.37)/10,across/25);
  return belt*wall*(rib*6.8+chips*2.3);
}

export const marbleShader=`
  // Work in world metres so folds cross adjacent terrain tiles seamlessly.
  // Antialias the thin seams separately from the wide mineral bands.
  {
    vec2 fault=vec2(pR.x*.82-pR.z*.57,pR.y+pR.x*.36+pR.z*.25);
    float powder=orSample(orGrit,fault/vec2(19.,26.)).g;
    float weathering=orSample(orForest,fault/vec2(166.,221.)).g;
    float warp=2.1*sin(fault.x*.021+pR.z*.013+6.*weathering)
      +.62*sin(fault.x*.078-pR.y*.036);
    float fold=fault.y*.143+warp+(powder-.18)*.94;
    float bands=.66*filteredSine(fold)+.24*filteredSine(fold*2.18-fault.x*.041)+.14*filteredSine(fold*4.4+1.5708);
    float calcite=smoothstep(-.8,.52,bands);
    vec3 marble=mix(vec3(.181,.207,.213),vec3(.665,.665,.612),calcite);
    float seam=fold*1.61+powder*1.9+.53*sin(fault.x*.092);
    float aa=fwidth(seam);
    float veins=(1.-smoothstep(.02,.078+.3*aa,abs(sin(seam))))*(1.-smoothstep(.08,.55,aa));
    float seamColor=smoothstep(-.4,.73,filteredSine(fold*.72+fault.x*.026))*smoothstep(.08,.29,powder);
    marble=mix(marble,mix(vec3(.141,.164,.173),vec3(.86,.843,.762),seamColor),veins*.75);
    float joint=fault.x*.081+pR.y*.020+powder*.7;
    float jointWidth=fwidth(joint);
    float cracks=(1.-smoothstep(.017,.068+.3*jointWidth,abs(sin(joint))))
        *(1.-smoothstep(.07,.5,jointWidth))*smoothstep(.08,.75,bands);
    marble*=clamp(.88+1.24*(powder-.15)+.81*(weathering-.095)-.23*cracks,.62,1.31);
    float patina=smoothstep(.14,.33,weathering)*smoothstep(.19,.33,powder);
    marble=mix(marble,marble*vec3(.66,.65,.54),patina*.85);
    marble*=1.-.17*orWet;
    diffuseColor.rgb=mix(diffuseColor.rgb,marble,vMarble);
  }
`;
