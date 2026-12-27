import {surfaceFilter} from './surface-filter.js?v=204';
import * as T from 'three';
import {surfaceWeights} from './realism.js?v=210';
import {noise, smooth} from './mountain-terrain.js?v=167';
import {marbleBelt,marbleExposure,marbleShader} from './taroko-marble.js?v=204';

const {sin,cos,abs,min,max,PI} = Math;
const color = hex => new T.Color(hex);
const turf = {green:0x9fc768,tee:0x689641,fairway:0x6d9937,sand:0xf3d7a7,water:0x27616a};
const ice=color(0xe4f1ff), fir=color(0x214637), fern=color(0x597438);
const moss=color(0x99ad49), granite=color(0x605d61), shale=color(0x444a57);
const marbleColor=color(0xd5d6ce);
const rust=color(0x9e4435),ochre=color(0xf1a063),sandstone=color(0xd57044);
const normal=new T.Vector3(),paint=new T.Color();

function tint(c,s,x,y,z,n) {
  const fleck=noise(x*.16,z*.16),cloud=noise(x/158,z/196);
  if(c.id==='alps'&&n.y<.78&&y>1&&s!=='water'){
    const strata=noise(x/12+y/5,z/18)+.35*noise(x/5,z/7),ledge=smooth(.28,.76,n.y),growth=smooth(.05,.65,noise(x/13,z/17)+ledge*.65);
    paint.copy(shale).lerp(granite,.48+.24*strata).lerp(moss,growth*ledge*.72).lerp(fern,growth*ledge*.25);
    return paint.multiplyScalar(.94+.12*strata);
  }
  if(c.id==='iceland'&&s==='sand'){
    return paint.setHex(0x393b41).multiplyScalar(.93+cloud*.39+fleck*.18);
  }
  if(c.id==='miami'&&s==='sand')return paint.setHex(0xffe2ad).multiplyScalar(.96+.091*cloud+.051*fleck);
  if(c.id==='capetown'&&y>110&&(s==='rock'||s==='deepRough')){
    const patch=noise(x/61+y/26,z/44)+cloud*.29;
    const ledge=sin(y*.153+.0057*x+patch*.37);
    const crag=smooth(.05,.31,1-n.y+patch*.076+y*.000059);
    paint.copy(fern).lerp(moss,.47+.26*patch).lerp(granite,crag);
    paint.lerp(shale,crag*(.46+.23*ledge));
    return paint.multiplyScalar((.89+.22*cloud+.14*patch+.079*fleck)*(.71+.29*n.y));
  }
  if(c.desert){
    const wind=sin(.033*x+.016*z+cloud*3),face=smooth(.05,.31,1-n.y);
    return paint.setHex(0xe2b87a).lerp(ochre,face*.68).multiplyScalar(.94+.11*cloud+.055*fleck+.049*wind-.17*face);
  }
  if(turf[s]){
    paint.setHex(turf[s]);
    const stripe=0;
    return paint.multiplyScalar(.91+.05*fleck+stripe+cloud*.17);
  }
  if(c.regional){
    if(c.id==='iceland'){
      if(s==='street')return paint.setHex(0x676a6f);
      const tuft=noise(x/35,z/29)+.45*cloud;
      const crag=smooth(.08,.42,1-n.y+.08*tuft),ash=s==='rock'?.68:.04;
      paint.copy(fern).lerp(moss,smooth(-.72,.62,tuft)).lerp(shale,max(ash,crag));
      // Glacial tongue descending from Mýrdalsjökull, inland of stop 8.
      const channel=Math.abs(x+5140+.52*(z+6900));
      const icefield=smooth(0,165,-z-6830+tuft*38)*(1-smooth(175,480,channel+tuft*52));
      paint.lerp(ice,max(icefield,smooth(385,580,y+tuft*69)*smooth(.39,.79,n.y)));
      return paint.multiplyScalar((.9+.18*tuft+.11*fleck)*(.77+.23*n.y));
    }
    if(c.id==='taroko'){
      const patch=noise(x/53,z/46)+.52*noise(x/15,z/25)+.21*fleck;
      const face=smooth(.11,.38,1-n.y+patch*.091);
      const crest=smooth(2470,3100,y+patch*192);
      const strata=sin(y*.21+z*.071+x*.035+patch*.65);
      paint.copy(fir).lerp(fern,.32+.25*patch+(s==='rough'?.29:0)).lerp(moss,crest);
      paint.lerp(granite,face).lerp(shale,face*(.43+.31*strata));
      paint.lerp(ice,.107*face*smooth(.13,.95,strata));
      return paint.multiplyScalar((.93+.26*cloud+.13*patch+.11*fleck)*(.76+.24*n.y));
    }
    if(c.rampart){
      if(s==='street')return paint.setHex(0xb3a592);
      const leaf=noise(x/63,z/84)+.48*cloud+.15*fleck;
      paint.copy(fir).lerp(fern,smooth(-.5,.13,leaf));
      paint.lerp(ochre,.59*smooth(.15,.57,leaf)).lerp(shale,smooth(.19,.52,1-n.y));
      return paint.multiplyScalar((.82+.14*cloud+.11*fleck)*(.6+.4*n.y));
    }
    if(c.voyage){
      const green=c.id==='london'||c.id==='capetown'||c.id==='miami';
      const base=s==='street'?0x66686a:s==='deepRough'?0x61814e:s==='rock'?0x8d8778:
        c.id==='lasvegas'?0xc5a17c:green?0x779854:c.id==='chongqing'?0x848579:0x9c9881;
      return paint.setHex(base).multiplyScalar(.95+.152*cloud+.071*fleck);
    }
    if(c.heritageCity||c.usCity||c.id==='shanghai'||c.id==='nanjing'){
      const city=c.heritageCity||c.usCity||c.id==='shanghai'||x<840;
      const base=s==='street'?0x6c6e70:s==='deepRough'?0x667a54:s==='rock'?0x938c7f:
        city?0x9e9986:s==='jungle'?0x3d6050:0x849958;
      return paint.setHex(base).multiplyScalar(.93+.17*cloud+.075*fleck);
    }
    const urban=c.urban||c.tokyo||c.id==='taipei';
    const base=s==='rock'?0x96918a:s==='deck'||s==='street'?0x777b80:
      urban?0x858f79:s==='jungle'?0x315f45:s==='deepRough'?0x51733f:
      c.id==='penghu'?0x9da553:y>2700?0x96a257:0x719349;
    return paint.setHex(base).multiplyScalar(.92+.26*cloud+.1*fleck);
  }
  const alpine=c.id==='alps';
  const canyon=alpine?0:smooth(865,1580,x+cloud*132+fleck*22);
  const patch=noise(x/61,z/63)+.39*noise(z/21,x/14)+.14*fleck;
  const slope=1-n.y;
  if(canyon>0){
    const band=sin(y*.143+x*.006+z*.012+cloud);
    paint.copy(rust).lerp(sandstone,.43+.26*band+.13*patch).lerp(ochre,.76*smooth(.76,1,n.y));
    paint.lerp(n.y<.74?granite:fern,1-canyon);
  }else{
    const stone=smooth(.21,.43,slope+.055*patch)+smooth(alpine?229:401,alpine?369:721,y+patch*70);
    paint.copy(fern).lerp(moss,smooth(-.65,.45,patch+cloud*.34));
    if(s==='jungle')paint.lerp(fir,.69);
    paint.lerp(granite,min(1,stone));
    paint.lerp(shale,.64*smooth(.14,.7,slope));
    if(alpine){
      const snowLine=412+152*patch+385*slope+144*n.x;
      paint.lerp(ice,smooth(-45,24,y-snowLine)*smooth(.30,.72,n.y+patch*.08));
    }
  }
  // Broad patches of cloud shadow and small-scale differences in exposure.
  return paint.multiplyScalar((1.+.28*cloud+.12*fleck+.08*patch)*(.84+.16*n.y));
}

// Keep the PBR turf and wind from the main game, adding rock strata and
// long-range colour variation in metres (the close-up textures mip out).
export function dressMountainMaterial(material,course) {
  const base=material.onBeforeCompile;
  material.customProgramCacheKey=()=> 'or-mountain-197-'+course.id;
  material.onBeforeCompile=function(shader,renderer){
    base.call(this,shader,renderer);
    if(course.id==='taroko'){
      shader.vertexShader='attribute float orBank, orMarble; varying float vBank, vMarble;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nvBank=orBank; vMarble=orMarble;');
      shader.fragmentShader='varying float vBank, vMarble;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace(
        '#include <metalnessmap_fragment>', 'roughnessFactor=mix(roughnessFactor,.66,vMarble*.49*orWet);\n#include <metalnessmap_fragment>');
    }
    shader.vertexShader='varying vec3 vRangePos;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvRangePos=position;');
    shader.fragmentShader='varying vec3 vRangePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 pR = vRangePos;
      float redCliff = ${course.id==='central'?'smoothstep(1280.,1500.,pR.x)':'0.'};
      float distR = length(cameraPosition - pR);
      vec2 rockUv = vec2(pR.x + pR.z * .57,pR.y + pR.z*.18 - pR.x*.075);
      float gritR = orSample(orGrit,rockUv/48.).g;
      float field = orSample(orForest,pR.xz/120.).g;
      float layers = filteredSine(rockUv.y*.63 + .8*sin(pR.z*.09)+gritR*4.);
      float stripes = smoothstep(.48,.95,layers) * .085 - smoothstep(.78,1.,-layers)*.09;
      float ridge = smoothstep(30.,165.,distR);
      float gravel = clamp(orWeights.y,0.,1.);
      float ridgeGrain=1.-smoothstep(.55,5.,orSpan(rockUv));
      diffuseColor.rgb *= 1.+ridge*ridgeGrain*clamp((field-.14)*.68+(gritR-.26)*.86*gravel,-.28,.38);
      ${course.desert?`
        float ripple=filteredSine(dot(pR.xz,vec2(13.2,8.3))+1.4*sin(.62*pR.z)+sin(2.1*pR.x));
        float drift=orSample(orGrit,pR.xz*.019).g;
        float sandMask=(1.-turf)*(1.-pavement);
        diffuseColor.rgb*=1.+sandMask*(.048*ripple+clamp((drift-.27)*.84,-.14,.15));
      `:''}
      float mountainRock=orSample(orGrit,rockUv/vec2(124.,340.)).r;
      float stoneMask=ridge*gravel;
      float detailR=(mountainRock-.25)*1.65+(gritR-.25)*.78+(field-.12)*.95;
      diffuseColor.rgb*=1.+stoneMask*ridgeGrain*clamp(detailR,-.39,.42);
      diffuseColor.rgb *= 1.+gravel*(.14+redCliff)*stripes*ridge;
      ${course.id==='taroko'?`
        ${marbleShader}
        // The signed bank follows the water rule. At a steep triangle
        // touching the river, keep the water colour near the level bed.
        vec3 bankNormal=cross(dFdx(pR),dFdy(pR));
        float levelBed=smoothstep(.19,.59,abs(bankNormal.y)/max(length(bankNormal),.0001));
        if(vBank> -9.){
          float widthR=max(.12,.48*fwidth(vBank));
          float shoreR=smoothstep(-9.,-1.,vBank+2.*gritR);
          float wetR=smoothstep(-widthR,widthR,vBank)*levelBed;
          float current=orSample(orGrit,(pR.xz+vec2(-orGrassPhase,orGrassPhase*.47))/14.).g;
          float waveR=filteredSine(pR.x*.43+pR.z*.32-orGrassPhase*.68+13.*current+9.*field);
          float rapids=smoothstep(.2,.49,current+.078*waveR+.07*gritR)
            *smoothstep(.1,1.8,vBank)*(1.-smoothstep(4.,16.,vBank));
          vec3 channelR=mix(vec3(.086,.294,.254),vec3(.013,.147,.164),smoothstep(.3,11.,vBank));
          channelR=(.89+.62*current+.032*waveR)*channelR+vec3(.33,.40,.39)*rapids;
          float cobble=orSample(orGrit,pR.xz/4.8).r;
          vec3 shoreColor=mix(vec3(.36,.342,.318),vec3(.61,.63,.591),vMarble);
          diffuseColor.rgb=mix(diffuseColor.rgb,shoreColor*(.65+cobble*1.72),shoreR*.88*levelBed);
          diffuseColor.rgb=mix(diffuseColor.rgb,channelR,wetR);
        }
      `:''}
    `);
  };
}

export function makeMountainGround(c,world,stage) {
  // Batches of neighbouring tiles allow frustum culling. Physics reads the
  // very same vertex heights and diagonal split, including refined greens.
  const batches=new Map();
  for(const t of world.tiles) {
    const key=Math.floor((t.i+2)/5)+','+Math.floor((t.j+2)/5);
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(t);
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
  const meshes=[];
  for(const tiles of batches.values()){
    const nv=tiles.reduce((sum,t)=>sum+(t.n+1)**2,0),ni=tiles.reduce((sum,t)=>sum+6*t.n*t.n,0);
    const orSurface=new Float32Array(nv*3),orGrassMask=new Float32Array(nv);
    const bank=c.id==='taroko'?new Float32Array(nv):null;
    const marble=bank?new Float32Array(nv):null;
    const pos=new Float32Array(nv*3),norm=new Float32Array(nv*3),rgb=new Float32Array(nv*3),
      uv=new Float32Array(nv*2),idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    let v=0,k=0;
    for(const {n,x0,z0,step,stepZ=step,values,banks} of tiles){
      for(let j=0;j<=n;j++)for(let i=0;i<=n;i++,v++){
        const x=x0+i*step,z=z0+j*stepZ,m=j*(n+1)+i,y=values[m];
        const dx=i>0&&i<n?values[m-1]-values[m+1]:world.ground(x-step,z)-world.ground(x+step,z);
        const dz=j>0&&j<n?values[m-n-1]-values[m+n+1]:world.ground(x,z-stepZ)-world.ground(x,z+stepZ);
        normal.set(dx,2*step,dz*step/stepZ).normalize().toArray(norm,3*v);
        if(bank)bank[v]=banks?.[m]??-50;
        const lie=world.surface(x,z,y);
        if(marble&&(lie==='rock'||lie==='rough'||lie==='deepRough'||lie==='jungle')){
          const grade=(abs(dx)/step+abs(dz)/stepZ)*4;
          const cover=marbleExposure(marbleBelt(x,z,y),x,z,grade,bank[v]);
          marble[v]=cover*(lie==='rock'?1:.58);
        }
        orSurface.set(surfaceWeights(lie),3*v);
        orGrassMask[v]=({jungle:1,deepRough:1,rough:1,fairway:.78,tee:.52,green:.32})[lie]??0;
        const base=tint(c,lie,x,y,z,normal);
        if(marble){
          const cover=marble[v];
          orGrassMask[v]*=1-cover;
          base.lerp(marbleColor,cover*.55);
        }
        base.toArray(rgb,3*v);
        pos[3*v]=x;pos[3*v+1]=y;pos[3*v+2]=z;
        uv[2*v]=x/c.width;uv[2*v+1]=-z/c.depth;
        if(i<n&&j<n){
          idx[k++]=v;idx[k++]=v+n+1;idx[k++]=v+1;
          idx[k++]=v+1;idx[k++]=v+n+1;idx[k++]=v+n+2;
        }
      }
    }
    const g=new T.BufferGeometry();
    for(const [name,buf] of Object.entries({position:pos,normal:norm,color:rgb,uv}))
      g.setAttribute(name,new T.BufferAttribute(buf,buf===uv?2:3));
    if(bank){
      g.setAttribute('orBank',new T.BufferAttribute(bank,1));
      g.setAttribute('orMarble',new T.BufferAttribute(marble,1));
    }
    g.setAttribute('orSurface',new T.BufferAttribute(orSurface,3));
    g.setAttribute('orGrassMask',new T.BufferAttribute(orGrassMask,1));
    g.setIndex(new T.BufferAttribute(idx,1));
    g.parameters={width:c.width,height:c.depth};
    const mesh=new T.Mesh(g,material);
    mesh.receiveShadow=true;
    stage.add(mesh);meshes.push(mesh);
  }
  const main=meshes.shift();
  main.userData.detailMeshes=meshes;
  return main;
}

// A pine is a stack of torn, drooping whorls. Use a simpler silhouette for
// distant stands, and vary height, shade and yaw within each stand.
export function firGeometry(close){
  const positions=[],rgb=[],idx=[];
  function ring(y,r,sides,shade,rough,phase){
    const start=positions.length/3;
    for(let j=0;j<sides;j++){
      const a=j*2*PI/sides+phase;
      const s=r*(1+rough*(.23*sin(31*a)+.26*cos(j*PI)));
      positions.push(cos(a)*s,y+rough*r*.48*sin(a*17),sin(a)*s);
      rgb.push(shade*.83,shade,shade*.85);
    }
    return start;
  }
  function connect(a,b,n) {
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      idx.push(a+j,b+j,a+k,a+k,b+j,b+k);
    }
  }
  const layers=close?7:3,sides=close?12:4;
  if(close)connect(ring(-.05,.015,5,.44,0,0),ring(.8,.004,5,.5,0,0),5);
  for(let i=0;i<layers;i++){
    const p=i/layers,y=.12+p*.81,r=(.17-.125*p)*(1+.09*sin(i*4)),a=i*2.4;
    const bottom=ring(y,r,sides,.36+.29*p,1,a);
    const top=ring(i===layers-1?1:y+(close?.255:.43),0,sides,1.23+.28*p,0,a);
    if(close){
      const mid=ring(y+r*.56,r*.61,sides,.76+.3*p,.86,a+.04);
      connect(bottom,mid,sides);connect(mid,top,sides);
    }else connect(bottom,top,sides);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function scatter(parent,g,items,cast=false){
  if(!items.length){g.dispose();return}
  const mat=new T.MeshLambertMaterial({vertexColors:!!g.attributes.color,flatShading:true});
  const mesh=new T.InstancedMesh(g,mat,items.length),o=new T.Object3D();
  items.forEach(([x,y,z,w,h,d,yaw,hex],i)=>{
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;o.updateMatrix();
    mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,color(hex));
  });
  mesh.castShadow=cast;
  mesh.receiveShadow=cast;
  parent.add(mesh);
}

function vegetation(c,h,group,world,mobile,random,trees){
  const {ground,surface}=world, [cx,cz]=h.tee;
  const red=c.id==='central'&&cx>1200;
  const pine=red?[0x6a682e,0x6a803f]:[0x163b31,0x17433b,0x295535,0x325533,0x25452e];
  const pebbles=red?[0x923927,0xb55030,0xe68e59]:[0x665f55,0x787773,0x454741,0x8f907b];
  const pick=a=>a[Math.floor(random()*a.length)];
  const close=[],far=[],stones=[],flowers=[];
  const step=mobile?20:15;
  for(let t=-190;t<1740;t+=step)for(let u=-805;u<805;u+=step){
    const x=cx+u+random()*step,z=cz-t+random()*step,y=ground(x,z);
    if(y<2||y>312||abs(y-ground(x+6,z))>5)continue;
    const kind=surface(x,z);
    if(h.side*u>0 && abs(u)<160 && (c.id==='alps'||cx<0) && random()<.91)continue;
    const density=kind==='jungle'?.95:kind==='deepRough'?.34:kind==='rough'?.045:0;
    if(random()>density*(red?.32:1))continue;
    const height=(.45+.65*random())*(red?6:23)*(1-.66*smooth(185,320,y));
    const w=height*(.8+random()*.5),near=abs(u)<146&&t<h.length+112&&t>-80;
    trees?.add(x,y,z,height*.91,height*.012,w*.155,.065);
    (near?close:far).push([x,y-height*.09,z,w,height,w,random()*6.28,pick(pine)]);
  }
  for(let i=0;i<340;i++){
    const x=cx+(random()-.5)*810,z=cz+130-random()*(h.length+370),y=ground(x,z);
    if(!['rock','rough','deepRough'].includes(surface(x,z))||y<1)continue;
    const size=.7+random()**3*(abs(x-cx)<70?2:13);
    for(let j=0;j<4;j++){
      const xx=x+(random()-.5)*size*4,zz=z+(random()-.5)*size*4,r=size*(.26+.74*random());
      stones.push([xx,ground(xx,zz)-r*.24,zz,r*1.4,r*(.61+random()),r,random()*6.28,pick(pebbles)]);
    }
  }
  // Clusters of wildflowers along both edges of the tee shelf.
  for(let i=0;i<84;i++){
    const xx=cx+(i%2?1:-1)*(3.3+random()*16),zz=cz+4-random()*34;
    const shade=pick([0xfffbde,0xfeb939,0xbc9bf3,0xffedbc]);
    for(let j=0;j<21;j++){
      const x=xx+(random()-.5)*3,z=zz+(random()-.5)*3;
      if(abs(x-cx)<6.3||surface(x,z)==='tee')continue;
      const y=ground(x,z),r=.033+random()*.049;
      flowers.push([x,y,z,r*1.7,r*2.4,r*1.7,i,0x587731],
        [x,y+r*2.1,z,r,r*.62,r,j,shade]);
    }
  }
  scatter(group,firGeometry(true),close,true);
  scatter(group,firGeometry(false),far);
  scatter(group,new T.DodecahedronGeometry(1,0),stones);
  scatter(group,new T.OctahedronGeometry(1,0),flowers,true);
}

export function buildMountainScenery(c,stage,world,mobile,random,trees){
  const time={value:0},mist=mistTexture(),wisps=[];
  const groups=c.holes.map(h=>{
    const g=new T.Group();
    g.name=h.name;stage.add(g);
    vegetation(c,h,g,world,mobile,random,trees);
    if(c.id==='alps'&&h===c.holes[0]){const rocks=[],weeds=[];for(let t=30;t<950;t+=mobile?8:5){const z=h.tee[1]-t;for(let u=24;u<115;u+=5){const x=h.tee[0]+u,y=world.ground(x,z),slope=Math.abs(world.ground(x+2,z)-world.ground(x-2,z))/4;if(y<2||slope<.65||world.surface(x,z)==='sand')continue;const r=1.2+random()*2.8;rocks.push([x,y-r*.35,z,r,r*.85,r*1.4,random()*6.28,random()<.35?0x66734a:0x66696a]);if(slope<1.5&&random()<.48)weeds.push([x,y-.12,z,.65,1.1+random(),.65,random()*6.28,0x647d38]);}}scatter(g,new T.DodecahedronGeometry(1,0),rocks);scatter(g,new T.ConeGeometry(.5,1,5),weeds);}
    const falls=geology(c,h,g,random);
    if(c.id==='central'&&h===c.holes[2])canyonTrail(g,h,world,random);
    for(const f of falls){
      waterfall(g,f,time);
      for(let i=0;i<6;i++)vapour(g,mist,f.x+random()*45-22,10+random()*28,f.z+51,126,89,.58);
    }
    for(let i=0;i<19;i++){
      const x=h.tee[0]+(random()-.5)*2050,z=h.tee[1]-850-random()*1350;
      const y=154+random()*220;
      const sprite=vapour(g,mist,x,y,z,560+random()*580,85+random()*176,.36+random()*.41);
      wisps.push({sprite,x});
    }
    return g;
  });
  return {
    update(camera,quality,clock){
      time.value=clock;
      for(const w of wisps)w.sprite.position.x=w.x+sin(clock*.029+w.x)*54;
      groups.forEach((g,i)=>{
        const d=abs(camera.position.x-c.holes[i].tee[0]);
        g.visible=d<(quality==='eco'?1350:1750);
      });
    },
    dispose(){
      for(const g of groups)g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    }
  };
}

// Layered outcrops, spires and natural bridges. The overhangs are separate
// meshes, so the openings are real and visible from both sides.
function geology(c,h,parent,random){
  const [cx,cz]=h.tee,alpine=c.id==='alps',red=!alpine&&cx>1200;
  const positions=[],rgb=[],idx=[],temp=new T.Color();
  function vertex(x,y,z,light,cap=0) {
    const stratum=sin(y*.31+x*.035+z*.018)+.4*sin(y*.84);
    if(red)temp.copy(rust).lerp(sandstone,.46+stratum*.23).lerp(ochre,cap);
    else temp.copy(shale).lerp(granite,.68+.13*stratum).lerp(alpine?ice:moss,cap);
    temp.multiplyScalar(light*(.94+random()*.17));
    rgb.push(temp.r,temp.g,temp.b);
    positions.push(cx+x,y,cz-z);
  }
  function connect(ring,n){
    for(let j=0;j<n;j++){
      const a=ring+j,b=ring+(j+1)%n;
      idx.push(a,b,a+n,b,b+n,a+n);
    }
  }
  function cliff(x,t,base,height,width,depth,lean=0,taper=.3){
    const n=34,rows=23,seed=random()*31;
    for(let k=0;k<=rows;k++){
      const p=k/rows,s=positions.length/3;
      const lip=.98+.029*sin(k*3.1+seed)+.045*smooth(.93,1,p);
      const r=k===rows?0:lip*(1-taper*p+.46*(1-smooth(0,.37,p))-
        .06*smooth(.32,.37,p)-.047*smooth(.57,.61,p)+.03*smooth(.75,.8,p));
      for(let j=0;j<n;j++){
        const a=j/n*PI*2,slot=sin(7*a+seed)*.09+.115*sin(a*3)+.05*sin(k*.87+j)+.076*cos(a*14+seed);
        const w=r*(1+slot),rugged=(.12+.88*taper)*sin(a*3+seed);
        const y=base+height*(k===rows?1:p+(.04+rugged*.049)*sin(a+seed)+.011*cos(k*1.6+a*3));
        vertex(x+lean*p+cos(a)*w*width,y,t+sin(a)*w*depth,
          .68+.52*p+.93*slot,k>=rows-1?(red?.8:alpine?(height>200?.66:0):.58):0);
      }
      if(k>0)connect(s-n,n);
    }
  }
  function bridge(x,t,y,w,rise,thick,skew){
    const n=17;
    for(let i=0;i<=48;i++){
      const p=i/48,a=PI*p,s=positions.length/3;
      const span=x-w*cos(a)+rise*.045*sin(2*a);
      const center=y+rise*sin(a)+skew*(p-.5)+thick*.12*sin(a*4);
      const r=thick*(1.18-.65*sin(a)+noise(i*.19,4)*.23);
      for(let j=0;j<n;j++){
        const theta=2*PI*j/n,k=r*(1+.12*sin(theta*5)+.12*noise(i*.6,j));
        vertex(span-cos(a)*cos(theta)*k,center+sin(a)*cos(theta)*k,
          t+sin(theta)*k*1.32+sin(a*2)*thick,.83+.48*cos(theta),max(0,cos(theta))*.46);
      }
      if(i>0)connect(s-n,n);
    }
  }
  if(red){
    // Twin sandstone windows across a side canyon and a distant needle field.
    bridge(-214,684,170,138,146,31,25);
    cliff(-357,680,30,311,111,89,12,.48);
    cliff(-99,686,12,222,49,64,16,.27);
    cliff(-122,660,40,144,41,52,7,.36);
    cliff(-107,713,24,206,39,56,14,.44);
    bridge(-321,832,170,96,89,24,-28);
    cliff(-420,825,95,203,91,90,15,.42);
    for(let i=0;i<16;i++){
      const x=165+random()*243;
      cliff(x,427+random()*660,35,86+random()*159,25+random()*41,57,-17,.51);
    }
    for(let i=0;i<17;i++){
      const x=random()*815-380,t=1260+random()*300;
      cliff(x,t,75,200+random()*275,47+random()*87,130,random()*64-32,.83);
    }
  }else if(!alpine&&cx===0){
    bridge(-235,860,152,125,138,40,35);
    cliff(-374,867,15,318,102,103,17,.44);
    cliff(-109,861,8,214,48,72,-8,.25);
    cliff(-134,847,14,146,54,49,-12,.49);
    cliff(-92,887,9,179,34,49,-18,.36);

  }
  const falls=[];
  function cascade(x,t,top,w){
    cliff(x,t+65,-20,top+30,57,59,0,.22);
    cliff(x+Math.sign(x)*30,t+183,-34,top+61,100,144,Math.sign(x)*41,.32);
    for(const sign of [-1,1])for(let i=0;i<5;i++){
      const side=x+sign*(51+random()*104);
      if(abs(side)<140)continue;
      cliff(side,t+44+random()*85,-9,top*(.58+random()*.65),83,76,sign*29,.44);
      cliff(side,t-5+random()*35,-15,top*(.24+random()*.46),52,43,sign*11,.6);
    }
    falls.push({x:cx+x,z:cz-t,y:top,w});
  }
  if(h.falls)cascade(...h.falls);

  if(alpine&&cx<0){
    for(let i=0;i<12;i++)cliff(358+random()*188,626+random()*429,0,65+random()*108,96,84,-34,.59);
  }
  if(alpine&&cx===0)for(let i=0;i<10;i++)cliff(183+i*41,974+i*22,0,185+random()*213,93,137,-28,.74);
  if(positions.length){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();
    parent.add(new T.Mesh(g,stoneMaterial(red)));
  }
  return falls;
}

// Ribbons accelerate down the face. The irregular edges and thin white
// streaks use the game clock, so a paused round freezes the falls too.
function waterfall(parent,{x,z,y,w},time){
  const g=new T.PlaneGeometry(1,1,24,34),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),t=.5-p.getY(i);
    p.setXYZ(i,x+a*w*(.9+t*t*.71+.09*sin(22*t+a*7))+w*.07*sin(t*6),
      y*(1-t*t)-13-t*6,z-20+100*t+3*sin(a*17+t*4));
  }
  const material=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{time},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform float time;
      void main(){
        float u=v.x+.018*sin(v.y*11.+time*.5), y=v.y+.62*time;
        float ribbon=.54+.24*sin(49.*u+sin(y*8.))+.17*cos(123.*u+y*14.)+.08*sin(u*83.-y*6.);
        float edge=smoothstep(0.,.18,min(u,1.-u));
        float foam=clamp(ribbon+.24*(1.-v.y),.0,1.);
        vec3 col=mix(vec3(.23,.53,.69),vec3(1.35,1.59,1.62),foam);
        gl_FragColor=vec4(col,edge*min(1.,foam+.26)*smoothstep(0.,.12,v.y));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  parent.add(new T.Mesh(g,material));
}

function mistTexture(){
  const n=128,buf=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const u=(i%n)/n*2-1,v=Math.floor(i/n)/n*2-1;
    const a=1-u*u-v*v;
    const w=.52+.32*noise(5*u,4*v)+.17*noise(11*u,7*v)+.08*noise(28*u,18*v);
    buf.set([245,250,255,Math.round(255*smooth(0,.94,a)*w)],4*i);
  }
  const map=new T.DataTexture(buf,n,n);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.needsUpdate=true;
  return map;
}

function vapour(parent,texture,x,y,z,w,h,opacity){
  const m=new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,opacity});
  const sprite=new T.Sprite(m);
  sprite.position.set(x,y,z);sprite.scale.set(w,h,1);
  parent.add(sprite);
  return sprite;
}

// One tileable, four-octave noise texture for the cliffs. World-space
// projection avoids UV seams across intersecting strata and the arch soffit.
function stoneMaterial(red){
  const n=256,texels=new Uint8Array(n*n);
  for(let i=0;i<n*n;i++){
    const x=i%n,y=Math.floor(i/n);
    const u=x/n,v=y/n;
    const tile=s=>lerpNoise(s,u,v);
    texels[i]=Math.round(128+62*tile(8)+34*tile(20)+20*tile(45)+11*tile(90));
  }
  function lerpNoise(s,u,v){
    const x=u*s,y=v*s;
    return (1-v)*((1-u)*noise(x,y)+u*noise(x-s,y))+v*((1-u)*noise(x,y-s)+u*noise(x-s,y-s));
  }
  const map=new T.DataTexture(texels,n,n,T.RedFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  const m=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});

  m.alphaMap=map;
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 rockXYZ;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nrockXYZ=position;');
    s.fragmentShader=surfaceFilter+'varying vec3 rockXYZ;\n'+s.fragmentShader.replace('#include <alphamap_fragment>',`
      vec2 panel=vec2(rockXYZ.x+.53*rockXYZ.z,rockXYZ.y+rockXYZ.x*.11-.09*rockXYZ.z);
      float blockNoise=orSample(alphaMap,panel/184.).r-.5;
      vec2 uvBed=panel+vec2(rockXYZ.y*.105,blockNoise*14.);
      float strata=orSample(alphaMap,uvBed/vec2(175.,43.)).r-.5;
      float cracks=orSample(alphaMap,uvBed/vec2(49.,164.)).r-.5;
      float fine=orSample(alphaMap,panel/37.).r-.5;
      float grit=orSample(alphaMap,panel/8.).r-.5;
      float rockSpan=orSpan(panel);
      grit*=1.-smoothstep(.16,1.6,rockSpan);
      fine*=1.-smoothstep(.65,6.,rockSpan);
      float v = blockNoise*.6+strata*${red?'1.54':'1.06'}+cracks*1.5+fine*.93+grit*.6;
      float seam=smoothstep(-.18,-.1,min(cracks,strata));
      diffuseColor.rgb*=clamp(1.06+v+.26*(seam-1.),.31,1.88);
    `);
  };
  m.customProgramCacheKey=()=> 'or-cliff-135-'+red;
  return m;
}

function canyonTrail(parent,h,world,random){
  // A timber footbridge suspended between two shelves on the west rim.
  const [cx,cz]=h.tee,boards=[],posts=[],shrubs=[];
  const z=cz-520,x=cx-220,length=165;
  const y0=world.ground(x,z)+1,y1=world.ground(x+length,z)+1;
  const deck=t=>y0+(y1-y0)*t-12*sin(PI*t);
  const ropes=[];
  for(let i=0;i<122;i++){
    const t=i/121;
    boards.push([x+length*t,deck(t),z,1.39,.64,5.2,0,i%3?0x8a5836:0xab794b]);
  }
  for(const side of [-1,1]){
    const points=[];
    for(let i=0;i<=28;i++){
      const t=i/28,xx=x+t*length,zz=z+side*2.36;
      const tall=2.1+10*(1-sin(PI*t));
      posts.push([xx,deck(t)+tall*.5,zz,.34,tall,.34,0,0x573d2c]);
      points.push(new T.Vector3(xx,deck(t)+tall,zz));
    }
    ropes.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),56,.22,5,false));
  }
  const rope=new T.MeshLambertMaterial({color:0x45372c});
  for(const g of ropes)parent.add(new T.Mesh(g,rope));
  scatter(parent,new T.BoxGeometry(),boards);
  scatter(parent,new T.BoxGeometry(),posts);
  for(let i=0;i<430;i++){
    const xx=cx+(random()-.5)*680,zz=cz+20-random()*1140,y=world.ground(xx,zz);
    if(abs(xx-cx)<44||y<2||abs(y-world.ground(xx+3,zz))>1.7)continue;
    for(let j=0;j<5;j++){
      const a=xx+random()*11,b=zz+random()*8,r=1+random()**2*4;
      shrubs.push([a,world.ground(a,b),b,r,r*.72,r,random()*6.28,j%2?0x65652b:0x47532f]);
    }
  }
  scatter(parent,new T.IcosahedronGeometry(1),shrubs);
}
