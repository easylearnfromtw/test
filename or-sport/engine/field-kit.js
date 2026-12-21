import {surfaceFilter} from './surface-filter.js?v=204';
// Local CC0 assets. Everything is resolved before scene assembly: no late
// geometry swaps during a shot and no dependency on a third-party asset host.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {sculptCollider} from './sculpt-collision.js?v=191';

import {fieldManifest} from './field-manifest.js?v=207';

export async function loadFieldKit(course){
  const plan=fieldManifest(course);
  if(!plan)return null;
  const textures={},models={},abort=new AbortController(),timer=setTimeout(()=>abort.abort(),14000);
  const loader=new GLTFLoader(),imageLoader=new T.TextureLoader();
  const base=new URL('../assets/field/',import.meta.url);
  const files=[...plan.models.map(k=>k+'.glb'),...plan.textures.map(k=>k+'.webp')];
  const art=plan.desert?import('./giza-finish.js?v=207').then(m=>m.loadGizaArt(textures)):null;
  await Promise.all(files.map(async file=>{
    const [key,ext]=file.split('.');
    try{
      const response=await fetch(new URL(file,base),{signal:abort.signal});
      if(!response.ok)throw Error('HTTP '+response.status);
      if(ext==='glb'){
        const {scene}=await loader.parseAsync(await response.arrayBuffer(),base.href);
        scene.updateMatrixWorld(true);
        models[key]=scene;
      }else{
        const url=URL.createObjectURL(await response.blob());
        try{
          const tex=await imageLoader.loadAsync(url);
          tex.name=key;
          if(!key.endsWith('-n'))tex.colorSpace=T.SRGBColorSpace;
          tex.wrapS=T.RepeatWrapping;
          if(!['day','dusk','night','overcast'].includes(key))tex.wrapT=T.RepeatWrapping;
          tex.anisotropy=4;
          textures[key]=tex;
        }finally{URL.revokeObjectURL(url)}
      }
    }catch(error){console.warn('Local scenery fallback',file,error.message)}
  }));
  clearTimeout(timer);
  if(art)await art;
  const aurora=course.id==='iceland'?{value:new T.Vector2()}:null;
  return {textures,models,plan,aurora,dome:{value:textures.day||null},skyMix:{value:new T.Vector2(0,0)},time:{value:0},dispose(){
    const maps=new Set(Object.values(textures));
    for(const root of Object.values(models))root.traverse(o=>{
      if(!o.isMesh)return;
      for(const v of Object.values(o.material))if(v?.isTexture)maps.add(v);
      o.geometry.dispose();o.material.dispose();
    });
    maps.forEach(t=>t.dispose());
  }};
}

// Project moss and fissures at a fixed scale, independent of the height
// of each cliff. Keep the underlying scan visible in recesses.
function rockFace(material,lava){
  material.color.setRGB(2.13,2.36,2.15);
  material.side=T.DoubleSide;
  material.roughness=.89;
  if(!lava)return;
  material.onBeforeCompile=s=>{
    s.uniforms.lavaRock={value:lava};
    s.vertexShader='varying vec3 cliffSite;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      cliffSite=(modelMatrix*vec4(position,1.)).xyz;
    `);
    s.fragmentShader=surfaceFilter+'uniform sampler2D lavaRock; varying vec3 cliffSite;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvFace=cliffSite.xy+vec2(.41,.23)*cliffSite.z;
      vec3 rock=orSample(lavaRock,uvFace/vec2(15.,10.)).rgb;
      float bands=orSample(lavaRock,uvFace/vec2(41.,7.)).g;
      diffuseColor.rgb=mix(diffuseColor.rgb,rock*vec3(.68,.76,.81),.64)*clamp(.62+bands*2.55,.69,1.3);
    `);
  };
}

// A single draw call for the spray. Droplets rise from the foot of the
// water sheet, drift outward and disappear before their cycle repeats.
function plungeMist(stage,falls,kit){
  const g=new T.BufferGeometry(),points=[];
  for(let i=0;i<110;i++)points.push(17*Math.sin(i*7.1),i/110,4*Math.cos(i*3.3));
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.boundingSphere=new T.Sphere(new T.Vector3(0,7,5),40);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock:kit.time},
    vertexShader:`
      uniform float clock;
      varying float opacity;
      void main(){
        float age=fract(clock*(.18+.008*position.z)+position.y);
        vec3 p=vec3(position.x*(1.+age*.32),age*(9.+position.z),position.z+age*10.);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((4500.+5500.*age)/max(1.,-eye.z),1.,170.);
        opacity=.16*sin(age*3.14159);
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.80,.90,.96,opacity*(1.-smoothstep(.015,.5,d)));
        #include <colorspace_fragment>
      }`
  });
  const mist=new T.Points(g,mat);
  mist.position.set(falls.x,falls.y+1,falls.z+38);
  stage.add(mist);
}

// The cliffs use their actual, transformed indexed faces for both the camera
// and the ball. They flank the falls, well outside the landing corridor.
export function addCoast(stage,field,kit){
  const model=kit?.models.cliff,falls=field.structures.find(s=>s.mesh.name==='斯科加瀑布');
  if(!model||!falls)return;
  plungeMist(stage,falls,kit);
  model.traverse(o=>{
    if(!o.isMesh)return;
    rockFace(o.material,kit.textures.lava);
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const g=o.geometry.clone().applyMatrix4(o.matrixWorld);
      // The scan faces +Z. Sink its toe into the scree, varying the
      // upper edge according to distance from the lip.
      const pos=g.attributes.position;
      for(let j=0;j<pos.count;j++){
        const u=pos.getX(j),v=pos.getY(j);
        const relief=1-.00152*Math.abs(side*u+48)-i*.21+.042*Math.sin(u*.45+i);
        const fold=1.42*Math.sin(v*4+u*.25)+.62*Math.sin(u*1.23+v*2.1);
        // Keep the waterfall's opening free of thin slivers of the scan.
        const edge=Math.max(-54,side*u*1.38);
        pos.setXYZ(j,side*edge,v*8.06*relief,2.6*pos.getZ(j)+.048*u*side+fold);
      }
      g.computeVertexNormals();
      g.rotateY(side*(.07-i*.13));
      const x=falls.x+side*(76+i*112),z=falls.z+32+i*13;
      const y=falls.y-9;
      const rock=new T.Mesh(g,o.material);rock.position.set(x,y,z);
      rock.name='Skógar · Coastal Cliff';rock.receiveShadow=rock.castShadow=true;
      stage.add(rock);
      const index=g.index?.array??Uint32Array.from({length:g.attributes.position.count},(_,j)=>j);
      field.structures.push(sculptCollider({name:rock.name,position:g.attributes.position.array,index},x,y,z,6));
    }
  });
}
