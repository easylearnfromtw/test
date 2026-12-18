import {applyHanyueliang} from './hanyueliang-model.js?v=20261218';
import {applyZhangshufen} from './zhangshufen-model.js?v=20261218';
import {applyCaijiaming} from './caijiaming-model.js?v=20261218';
import {applyZhangjiahao} from './zhangjiahao-model.js?v=20261218';
import {applyNulijie} from './nulijie-model.js?v=20261218';
import {applyAuthor} from './author-model.js?v=20261218';
import {applyCaiyisu} from './caiyisu-model.js?v=8';
import * as T from 'three'
const V=(...args)=>new T.Vector3(...args),up=V(0,1,0)
const vec=(x,y,z=0)=>V(x,y,z)
const ink=0x171620,trim=0xfaf6ef,skin=0x7b7172,red=0xff3d24,hair=0x100e18
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const sphere=new T.SphereGeometry(1,16,12)
const sharedMaterials=new Map(),sharedGeometry=new Map()
function cachedGeometry(key,create){if(!sharedGeometry.has(key))sharedGeometry.set(key,create());return sharedGeometry.get(key)}
function mesh(p,g,c,x=0,y=0,z=0){
 if(!sharedMaterials.has(c))sharedMaterials.set(c,new T.MeshStandardMaterial({color:c,roughness:.74,side:T.DoubleSide}))
 const m=new T.Mesh(g,sharedMaterials.get(c))
 p.add(m);m.position.set(x,y,z);return m
}
function egg(p,c,x,y,z,w,h,d){
 let m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m
}
function form(p,c,points,depth=1){
 const m=mesh(p,cachedGeometry('lathe'+JSON.stringify(points),()=>new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),18)),c)
 m.scale.z=depth;return m
}
function strand(p,c,points,r){
 return mesh(p,cachedGeometry('tube'+JSON.stringify([points,r]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),12,r,6,false)),c)
}
function aim(m,a,b){
 const delta=b.clone().sub(a)
 m.position.copy(a);m.scale.y=delta.length();m.quaternion.setFromUnitVectors(up,delta.normalize())
}
export function createDanceFighter(scene,id,side=0){
 const root=group(scene),body=group(root),head=group(body,0,1.22,.02)
 root.userData.orchidDancer=true
 const accent=side?trim:red
 const sw=side<0?1.16:1
 const torso=group(body)
 torso.scale.x=sw
 form(torso,skin,[[0,.29],[.24,.215],[.46,.25],[.7,.32],[.86,.16],[1.12,.105]],.71)
 form(torso,ink,[[.35,.27],[.45,.33],[.49,.32],[.54,.36],[.68,.39],[.82,.35],[.88,.37],[.96,.14],[.97,.11]],.68)
 form(torso,trim,[[.36,.274],[.388,.298]],.7)
 form(torso,ink,[[.94,.155],[1.015,.14]])
 form(torso,accent,[[.965,.152],[.99,.147]])
 form(torso,ink,[[-.27,0],[-.19,.336],[-.08,.372],[.09,.306],[.135,.28]],.74)
 form(torso,accent,[[.085,.31],[.14,.291]],.75)
 egg(torso,trim,0,.114,.23,.068,.036,.014)
 for(let j=0;j<3;j++){
  let stripe=mesh(torso,new T.BoxGeometry(.034,.108,.016),accent,(j-1)*.06,.67,.26)
  stripe.rotation.z=-.36
 }
 // chin, ears, hairline and asymmetric fringe
 form(head,skin,[[-.218,.028],[-.18,.101],[-.075,.177],[.066,.192],[.17,.14],[.22,0]],1.04)
 egg(head,hair,0,.055,-.054,.22,.244,.211)
 for(let s of [-1,1]){
  egg(head,skin,s*.18,-.035,0,.037,.065,.035)
  mesh(head,new T.TorusGeometry(.045,.009,7,16),trim,s*.205,-.114,.015)
  egg(head,hair,s*.157,.109,.095,.067,.163,.073).rotation.z=s*.46
  strand(head,hair,[[s*.08,.21,.14],[s*.177,.07,.126],[s*.191,-.072,.09],[s*.167,-.155,.135]],.013)
 }
 egg(head,hair,-.051,.194,.115,.195,.091,.086).rotation.z=.51
 const pony=group(head,0,.19,-.184)
 if(!side){
  egg(pony,accent,0,0,0,.102,.1,.097)
  form(pony,hair,[[-1.09,.001],[-.86,.076],[-.49,.14],[-.13,.163],[.04,.105],[.095,0]],.87)
  for(let s of [-1,1])strand(pony,hair,[[0,0,0],[s*.145,-.28,0],[s*.155,-.65,.03],[s*.23,-.94,.05]],.022)
 }else if(side>0){
  egg(pony,hair,0,.077,0,.17,.172,.17)
 }else{
  for(let j=0;j<7;j++)egg(head,hair,(j-3)*.052,.2,.016,.07,.155,.154).rotation.z=-.8
 }
 const legs=[],arms=[]
 for(const s of [-1,1]){
  const thigh=group(root),calf=group(root),shoe=group(root)
  form(thigh,ink,[[-.15,0],[-.06,.17],[.23,.234],[.76,.217],[.9,.219],[1,.19],[1.08,.08],[1.1,0]])
  egg(thigh,ink,0,.99,0,.203,.197,.209)
  form(calf,ink,[[-.09,0],[0,.193],[.23,.23],[.49,.27],[.65,.275],[.72,.25],[.77,.271],[.84,.235],[.87,.108],[.97,.098],[1,0]])
  form(calf,trim,[[.86,.152],[.9,.119],[.99,.113]])
  for(let j=0;j<2;j++){
   const z=.075*j
   strand(thigh,trim,[[s*.184,.17,z],[s*.232,.33,z],[s*.224,.61,z],[s*.185,.75,z]],.012)
   strand(calf,trim,[[s*.185,.07,z],[s*.249,.35,z],[s*.274,.66,z],[s*.248,.82,z]],.012)
  }
  egg(shoe,ink,0,.016,.086,.14,.134,.283)
  egg(shoe,trim,0,-.054,.103,.154,.073,.303)
  egg(shoe,ink,0,-.091,.103,.157,.044,.309)
  egg(shoe,accent,0,.018,.22,.139,.086,.082)
  for(let j=0;j<3;j++)egg(shoe,trim,0,.127-j*.016,.077+j*.051,.096,.012,.016)
  legs.push({s,thigh,calf,shoe})
  const sleeve=group(root),fore=group(root),hand=group(root)
  egg(sleeve,ink,0,0,0,.152,.28,.15)
  form(sleeve,ink,[[-.16,.05],[0,.155],[.47,.162],[.75,.146],[.85,.165],[1,.141],[1.09,.066]])
  form(sleeve,accent,[[.56,.16],[.63,.157]])
  form(fore,ink,[[-.12,0],[0,.148],[.17,.155],[.4,.154],[.58,.139],[.67,.15],[.81,.086],[.9,.072],[.97,.07]])
  form(fore,trim,[[.85,.085],[.91,.08]])
  egg(hand,skin,0,.04,0,.061,.101,.047)
  for(let j=-2;j<=2;j++)egg(hand,skin,j*.033,.123-.013*Math.abs(j),0,.015,.101-.014*Math.abs(j),.024).rotation.z=-j*.22
  arms.push({s,sleeve,fore,hand})
 }
 const rig={torso,head,legs,arms,makeTexture:image=>new T.Texture(image)};
 const custom={caiyisu:applyCaiyisu,hanyueliang:applyHanyueliang,zhangshufen:applyZhangshufen,caijiaming:applyCaijiaming,zhangjiahao:applyZhangjiahao,nulijie:applyNulijie,author:applyAuthor};if(Object.hasOwn(custom,id)){custom[id]({...rig,root,body});}else window.orchidWardrobe.applyModelById(id,rig,egg,side);

 const scale=.66; root.scale.setScalar(scale);
 function pose({lean=0,step=0,angle=0,grip=null,gripRotation=null,clock=0}={}){
  body.position.set(0,1.635-.10*Math.abs(lean),0);
  body.rotation.set(-step*.09,0,lean*.32);head.rotation.set(-.04,0,-lean*.12);
  const v=vec;
  for(const {s,thigh,calf,shoe} of legs){
   const hip=v(s*.21,1.57,0),foot=v(s*.37,.14,s*.27+step*(s<0?.28:0)),knee=hip.clone().lerp(foot,.51).add(v(s*.10,0,.20));
   aim(thigh,hip,knee);aim(calf,knee,foot);shoe.position.copy(foot);shoe.rotation.set(0,s*.18,0)
  }
  for(const {s,sleeve,fore,hand} of arms){
   const shoulder=v(s*.36,.81).applyQuaternion(body.quaternion).add(body.position);
   const wrist=grip?grip[s<0?0:1].clone().multiplyScalar(1/scale):v(s*.13,2.0,.67);
   const elbow=shoulder.clone().lerp(wrist,.47).add(v(s*.24,-.20,.12));
   aim(sleeve,shoulder,elbow);aim(fore,elbow,wrist);hand.position.copy(wrist);if(gripRotation){hand.quaternion.copy(gripRotation);hand.rotateY(s*Math.PI/2);hand.position.add(new T.Vector3(0,-.065,0).applyQuaternion(hand.quaternion));}else{hand.quaternion.copy(fore.quaternion);hand.rotateZ(s*.16)}
  }
  root.userData.caiyisuSync?.({motionX:Math.abs(step)*2,fall:Math.abs(lean)>.7},clock);
  root.updateMatrixWorld(true);
 }
 pose();
 return {root,rig,pose,dispose(){root.userData.orchidDispose?.();root.removeFromParent()}};
}
