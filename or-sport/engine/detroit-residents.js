import * as T from 'three';
import {hash} from './tokyo-field.js?v=191';

const {sin,cos,atan2,hypot,PI}=Math;
const coats=[0xa65739,0x38556a,0x817652,0x345b55,0xb2874c,0x6d4050,0x424854,0x443c36,0x877a70];
const skin=[0x804831,0xc38d69,0x663f2c,0xd6a079,0x98664c,0xe3b190];
const canvas=[0x3d6864,0xa96730,0x405d76,0x78704b,0x605266];
const choose=(palette,k)=>palette[Math.floor(k*palette.length)];

function shelterShape(){
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute([
    -1,0,-.95, 1,0,-.95, 1,0,.95, -1,0,.95, -1,1.35,0, 1,1.35,0
  ],3));
  shape.setIndex([0,4,5,0,5,1, 3,2,5,3,5,4, 0,3,4,1,5,2]);
  const flat=shape.toNonIndexed();flat.computeVertexNormals();shape.dispose();
  return flat;
}

// A few shared draws for the entire neighbourhood. The local +Z direction
// faces the road. Placement and clothing never depend on camera heading.
export function createResidents(parent,field,sites,mobile,reduce){
  const group=new T.Group();
  group.name='Detroit · sidewalk residents';parent.add(group);
  const fabric=new T.MeshLambertMaterial({side:T.DoubleSide});
  // A little reflected street light keeps faces and clothing legible at night.
  fabric.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.115;');
  };
  function batch(geo,n){
    const mesh=new T.InstancedMesh(geo,fabric,n);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.count=0;
    group.add(mesh);
    return mesh;
  }
  const limit=mobile?46:82;
  const box=batch(new T.BoxGeometry(),limit*22);
  const round=batch(new T.SphereGeometry(.5,9,6),limit*24);
  const pole=batch(new T.CylinderGeometry(.46,.5,1,8),limit*9);
  const tent=batch(shelterShape(),limit);
  const obj=new T.Object3D(),world=new T.Matrix4(),color=new T.Color();
  function origin(x,y,z,angle){
    world.makeRotationY(angle);world.setPosition(x,y,z);
  }
  function part(mesh,x,y,z,w,h,d,c,tilt=0,side=0){
    const n=mesh.count;
    obj.position.set(x,y,z);obj.rotation.set(tilt,0,side);obj.scale.set(w,h,d);obj.updateMatrix();
    mesh.setMatrixAt(n,obj.matrix.premultiply(world));
    mesh.setColorAt(n,color.setHex(c));mesh.count++;
  }
  function pack(x,y,z,c){
    part(round,x,y+.24,z,.43,.56,.31,c);
    part(box,x,y+.22,z-.082,.33,.29,.18,0x414443);
    for(const a of [-.12,.12])part(box,x+a,y+.27,z+.116,.038,.37,.038,0x292a2a);
    part(pole,x,y+.51,z,.173,.51,.173,0xbfb19a,0,PI/2);
  }
  function belongings(q,dist){
    const {x,z,X,Z,key}=q;
    const yaw=atan2(-Z,X),cloth=choose(canvas,hash(key,501));
    const px=x+Z*.68,pz=z-X*.68;
    origin(px,field.ground(px,pz),pz,yaw);
    if(q.tent){
      origin(x+Z*1.57,q.floor,z-X*1.57,yaw);
      part(tent,0,0,0,1,1,1,cloth);
      part(box,-.25,.48,.632,.73,1.12,.035,0x253039,-.614);
      part(box,-.62,.48,.638,.032,1.15,.04,0xe4ac59,-.614);
      part(box,0,1.35,0,2.09,.04,.043,0xd4d5c9);
      for(const k of [-1,1])part(box,0,.047,.93*k,2.04,.094,.09,0x35373b);
    }else if(hash(773,key)>.61){
      // Small trolley with wire rails, wheels and a rolled blanket.
      part(box,0,.25,0,.78,.046,.44,0x696e72);
      part(box,0,.43,0,.68,.36,.42,cloth);
      part(box,.41,.61,0,.041,.79,.041,0x7b8185,0,-.13);
      part(box,.46,1,0,.042,.045,.48,0x252831);
      part(pole,-.12,.64,0,.25,.54,.25,0xc8b899,0,1.571);
      for(const k of [-1,1]){
        part(box,0,.61,k*.23,.84,.028,.027,0xc1c3c0);
        for(const j of [-1,1]){
          part(round,j*.28,.127,k*.19,.24,.24,.092,0x20202a);
          part(box,j*.39,.44,k*.23,.02,.39,.025,0x9a9c99);
        }
        if(dist<42)for(let i=-2;i<=2;i++)part(box,i*.124,.43,k*.231,.014,.36,.015,0x919899);
      }
    }else{
      part(box,0,.045,0,1.68,.085,.61,cloth);
      part(round,-.62,.18,0,.34,.25,.58,0xb8ad93);
      part(box,.21,.11,0,1.19,.125,.62,0x625c61);
      part(box,.68,.173,0,.064,.021,.59,0xb4a99a);
    }
  }
  function person(q,i,t,dist){
    const {x,z,X,Z,count,walker}=q,k=q.key+i*1031;
    const phase=t*.48+hash(k,773)*6.28,walk=walker&&!reduce;
    const a=walker?(walk?sin(phase)*2.42:0):(i-(count-1)*.5)*1.19;
    const b=walker?0:.25+hash(143,k)*.29;
    const px=x+a*X-b*Z,pz=z+a*Z+b*X;
    const turn=walker?Math.atan(12*cos(phase)):-a*1.12+hash(48,k)*.93-.47;
    origin(px,field.ground(px,pz),pz,atan2(-Z,X)+turn);
    const sitting=!walker&&(i===0||q.tent&&i===1),detail=dist<57;
    const coat=choose(coats,hash(k,831)),face=choose(skin,hash(41,k));
    const jeans=hash(k,14)>.5?0x344453:0x39363a;
    const cap=hash(k*41,17)>.35,bag=choose(canvas,hash(93,k));
    const gait=walk?sin(8*t+phase)*.25*Math.abs(cos(phase)):0;
    const hip=sitting?.43:.86+hash(31,k)*.085+Math.abs(gait)*.105;
    const lean=sitting?.12:.022,breath=reduce?0:sin(t*1.73+k)*.01;
    if(sitting)part(box,0,.19,-.03,.4,.38,.35,0x785841);
    part(round,0,.006,.07,.69,.013,.49,0x59554b);
    for(const side of [-1,1]){
      const foot=sitting?.41:side*gait;
      if(sitting){
        part(round,side*.131,.412,.214,.219,.213,.525,jeans);
        part(pole,side*.144,.25,.41,.168,.4,.175,jeans);
      }else{
        part(pole,side*.112,hip*.55,foot*.5,.185,hip,.19,jeans,-foot/hip);
      }
      part(round,side*.134,.082,foot+.067,.18,.157,.337,0x242427);
      if(detail)part(box,side*.134,.041,foot+.08,.16,.042,.292,0x8d8880);
    }
    part(round,0,hip+.24+breath,lean*.55,.531,.765,.392,coat,sitting?.19:0);
    part(round,0,hip+.5,lean-.033,.53,.283,.419,coat);
    const nod=reduce?0:.019*sin(t*1.4+k);
    part(round,0,hip+.698+breath,lean+nod,.265,.332,.279,face);
    part(round,0,hip+.789+breath,lean-.029+nod,.298,cap?.242:.197,.313,cap?bag:0x332925);
    if(detail){
      part(round,0,hip+.685+breath,lean+.131+nod,.05,.055,.045,face);
      part(box,0,hip+.644+breath,lean+.128+nod,.061,.012,.012,0x643e33);
      part(round,0,hip+.578,lean,.435,.121,.398,bag);
      part(box,0,hip+.251,lean*.55+.19,.018,.48,.014,0xc2b8a0,sitting?.19:0);
      if(cap)part(pole,0,hip+.776+breath,lean+nod,.3,.055,.32,0x2e343b);
      if(hash(k,714)>.62)part(round,0,hip+.632+breath,lean+.053+nod,.256,.164,.222,0x43372f);
    }
    for(const side of [-1,1]){
      const talk=!reduce&&!walker&&side===1?.115*(1+sin(t*2.23+phase)):0;
      const dz=sitting?.245:.062-side*gait;
      part(round,side*.267,hip+.238+talk*.43,lean+dz*.46,.172,.608,.196,coat,-dz*1.8-talk);
      part(round,side*.272,hip+.01+talk,lean+dz,.119,.15,.141,face);
      if(detail){
        part(round,side*.055,hip+.713+breath,lean+.128+nod,.028,.024,.022,0x191722);
        part(round,side*.127,hip+.694+breath,lean+nod,.044,.084,.061,face);
        part(box,side*.053,hip+.738+breath,lean+.121+nod,.056,.011,.012,0x413226);
      }
    }
    if(walker||i===1)pack(0,hip+.02,-.208,bag);
  }
  let next=0;
  function update(time,anchor){
    if(time<next)return;
    next=time+(mobile?.09:.067);
    for(const m of group.children)m.count=0;
    const {x,z}=anchor,r=mobile?114:149,local=[];
    for(const q of sites.range(x-r,z-r,x+r,z+r)){
      const d=hypot(q.x-x,q.z-z);
      if(d<r)local.push({q,d});
    }
    local.sort((a,b)=>a.d-b.d);
    let n=0;
    for(const {q,d} of local){
      if(n+q.count>limit)break;
      if(!q.walker)belongings(q,d);
      for(let i=0;i<q.count;i++)person(q,i,time,d);
      n+=q.count;
    }
    for(const m of group.children){
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
    }
  }
  return {update,dispose(){
    group.removeFromParent();
    for(const mesh of group.children){mesh.geometry.dispose();mesh.dispose()}
    fabric.dispose();
  }};
}
