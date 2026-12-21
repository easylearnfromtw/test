// Lighting is independent of the seeded wind, precipitation and lie. Clear
// nights follow the original six-hole rotation unless the player overrides it.
export function auroraStrength(id,weather,mode){
  if(id!=='iceland'||mode==='off')return 0;
  if(weather==='sun')return 1;
  if(mode!=='always')return 0;
  return ({mist:.47,rain:.55,snow:.67})[weather]??1;
}

// Shared by sky and sea. The polar angles come from the world-space ray so
// the curtains stay over the mountains as the camera turns or follows a shot.
// Phase is periodic over the whole horizon, including the seam at +/- pi.
export const auroraShader=`
  uniform vec2 polar; // visibility, simulation seconds
  float polarNoise(float x,float period){
    float i=floor(x),f=fract(x);
    vec2 v=mod(vec2(i,i+1.),period);
    v=fract(v*.1031);
    v*=v+33.33;
    v=fract(v*(v+v));
    return mix(v.x,v.y,f*f*(3.-2.*f));
  }

  vec3 auroraLayer(float az,float y,float t,float offset,float blur){
    // A curved lower edge with several overlapping folds. Tilt the rays
    // slightly towards the magnetic zenith at the top of the curtains.
    float a=az+offset+.023*t+.12*y*sin(az*2.+offset);
    float fold=a+.13*sin(6.*a+.12*t)+.058*sin(13.*a-.17*t);
    float u=fold*.15915494;
    float arc=.226+.061*sin(4.*a-2.8-.118*t)+.041*cos(8.*fold+.108*t);
    arc+=.052*(polarNoise(u*32.+t*.35,32.)-.5)+.012*sin(fold*26.-t*.22);
    float h=y-arc-offset*.063;
    float sheet=polarNoise(u*53.-.36*t,53.);
    float drift=(a+.021*sin(fold*8.+t*.13))*.15915494;
    float ribs=polarNoise(drift*227.+t*.77,227.);
    float rays=polarNoise(drift*917.-t*1.6,917.);
    float fine=1.-smoothstep(.0025,.015,blur);
    float threads=mix(.56,.21+.4*ribs+.31*rays,fine);
    float energy=.36+.64*polarNoise(u*17.+.13*t,17.);
    float edge=smoothstep(-.012-blur,.009+blur,h);
    float glow=exp(-abs(h)*28.);
    float lower=edge*exp(-max(0.,h)*mix(47.,23.,sheet));
    float veil=edge*exp(-max(0.,h)*12.)*smoothstep(.012,.09,h);
    vec3 green=mix(vec3(.016,1.,.24),vec3(.023,.85,.57),sheet);
    vec3 violet=mix(vec3(.16,.08,.72),vec3(.55,.064,.56),.5+.5*sin(3.*a-t*.18));
    vec3 curtain=green*(lower*(.25+threads)+glow*.22)+violet*veil*threads*1.39;
    return curtain*energy*(.58+.42*sheet);
  }

  vec3 northernLights(vec3 ray,float blur){
    float y=ray.y,t=polar.y;
    float az=atan(ray.z,ray.x);
    vec3 lights=auroraLayer(az,y,t,0.,blur);
    lights+=auroraLayer(az,y,t*.71,1.73,blur)*.34;
    float haze=smoothstep(.008,.074,y)*(1.-smoothstep(.55,.94,y));
    return lights*polar.x*haze*(.93+.10*sin(t*.25));
  }
`;
