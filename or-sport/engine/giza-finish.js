import * as T from 'three';

// An original frieze, not a translation. Render the subset once at startup,
// so the relief and the painted bands share the same filtered texture.
function frieze(family){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e0ad75';ctx.fillRect(0,0,512,1024);
  for(let x=0;x<512;x+=128){
    ctx.fillStyle='#81502c';ctx.fillRect(x,0,4,1024);
    ctx.fillStyle='#ffd990';ctx.fillRect(x+4,0,3,1024);
    for(let i=0;i<7;i++){
      const n=i*4+x/128;
      const bases=[0x13000,0x13050,0x13070,0x130b0,0x13138,0x13190,0x13200,0x13290,0x13300,0x13340,0x13380];
      const glyph=family?String.fromCodePoint(bases[(n*7)%bases.length]+(5*n)%16):['☥','◈','☼','⚶'][n%4];
      ctx.font='97px '+(family||'serif');ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#ffdf99';ctx.fillText(glyph,x+67,133+127*i,104);
      ctx.fillStyle=n%5?'#77452c':'#24665e';ctx.fillText(glyph,x+64,129+127*i,104);
    }
  }
  for(const y of [0,953]){
    ctx.fillStyle='#123e49';ctx.fillRect(0,y,512,71);
    for(const a of [4,57]){ctx.fillStyle='#eebf60';ctx.fillRect(0,y+a,512,7)}
    for(let x=0;x<512;x+=32){
      ctx.beginPath();ctx.moveTo(x,y+52);ctx.lineTo(x+16,y+14);ctx.lineTo(x+32,y+52);
      ctx.fillStyle=x%64?'#278c82':'#ffb64c';ctx.fill();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return map;
}

export async function loadGizaArt(textures){
  const src=file=>new URL('../assets/regions/giza/'+file,import.meta.url).href;
  const [font,moon]=await Promise.all([
    new FontFace('GizaRelief','url('+src('signs.ttf')+')').load().catch(()=>null),
    new T.TextureLoader().loadAsync(src('moon.jpg')).catch(()=>null)
  ]);
  if(font)document.fonts.add(font);
  textures.frieze=frieze(font?.family);
  if(font)document.fonts.delete(font);
  if(moon)textures.moon=moon;
}

export function courtMaterial(kit){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.72});
  if(!kit?.textures.frieze)return mat;
  mat.onBeforeCompile=s=>{
    s.uniforms.glyphs={value:kit.textures.frieze};
    s.uniforms.stoneGrain={value:kit.textures.stone||kit.textures.frieze};
    s.uniforms.pulse=kit.time;
    const shared='varying vec3 motif,localStone;\n';
    s.vertexShader=shared+'attribute vec3 ornament;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      motif=ornament;localStone=position;
    `);
    s.fragmentShader=shared+'uniform sampler2D glyphs,stoneGrain;uniform float pulse;\n'+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float carved=step(.5,motif.z)*(1.-step(1.5,motif.z));
      float metal=step(1.5,motif.z)*(1.-step(3.5,motif.z));
      float lamp=step(3.5,motif.z);
      vec2 coords=vec2(localStone.x+.71*localStone.z,localStone.y+.38*localStone.z);
      vec3 inscription=texture2D(glyphs,motif.xy,.45).rgb;
      float roughStone=texture2D(stoneGrain,coords*.103,.5).r;
      diffuseColor.rgb=mix(diffuseColor.rgb,inscription,carved);
      diffuseColor.rgb*=mix(clamp(.68+.72*roughStone,.62,1.25),1.,metal);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,motif.z>2.5?.235:.33,metal);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor=metal*(motif.z>2.5?.24:.67);
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float bounce=.76*exp(-.105*abs(localStone.y-4.))+.16;
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      float shimmer=.93+.045*sin(pulse*4.2+localStone.z)+.025*sin(pulse*11.);
      totalEmissiveRadiance+=vec3(1.,.46,.11)*(
        diffuseColor.rgb*bounce*shimmer*(.47+.22*metal)+vec3(metal*rim*.22+lamp*5.*shimmer));
    `);
  };
  return mat;
}

// One additive, depth-tested halo per brazier. No unbounded point-light loop.
export function courtLamps(stage,structures){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),light=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[.11,.78],[.32,.32],[.66,.066],[1,0]])light.addColorStop(r,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=light;ctx.fillRect(0,0,128,128);
  const mat=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color:0xff9f38,transparent:true,
    opacity:.79,blending:T.AdditiveBlending,depthWrite:false});
  for(const {mesh,x,y,z} of structures)for(const [a,b,c,k] of mesh.lamps||[]){
    const glow=new T.Sprite(mat);glow.position.set(x+a,y+b+.9*k,z+c);glow.scale.setScalar(11*k);
    stage.add(glow);
  }
}

// Fixed on the celestial sphere. Its angular size intentionally evokes a
// telephoto shot. The actual pyramid occludes the lower limb from the tee.
export const gizaMoon=`
  if(stars>.6){
    vec3 pole=normalize(vec3(-.664,.365,-.748));
    vec3 right=normalize(cross(pole,vec3(0.,1.,0.)));
    vec2 uv=vec2(dot(dir,right),dot(dir,cross(right,pole)))/.153;
    float d=length(uv),width=max(.002,fwidth(d));
    float disc=(1.-smoothstep(.983-width,.983+width,d))*step(0.,dot(dir,pole));
    float lunar=texture2D(lunarMap,.5+uv*.425).r;
    float halo=exp(-3.1*max(0.,d-1.))*step(0.,dot(dir,pole));
    vec3 amber=mix(vec3(.33,.129,.048),vec3(.025,.009,.012),smoothstep(.0,.79,y));
    col=amber*(.84+.31*n)+vec3(.17,.072,.019)*halo+min(col,.26)*.047;
    col=mix(col,vec3(1.,.515,.157)*(.25+pow(lunar,2.)*2.65),disc);
  }
`;
