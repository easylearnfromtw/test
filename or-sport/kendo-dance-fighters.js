import * as T from 'three';
import {createSharedSportRig} from '../ball/dance-avatars.js?v=refined-all-1';
const V=(...args)=>new T.Vector3(...args),up=V(0,1,0);
const vec=(x,y,z=0)=>V(x,y,z);
function aim(m,a,b){const delta=b.clone().sub(a);m.position.copy(a);m.scale.y=delta.length();if(delta.lengthSq()>1e-9)m.quaternion.setFromUnitVectors(up,delta.normalize());}
// Keep every game's manual grip/foot pose API, but use exactly the character-center model factory.
export function createDanceFighter(scene,id,side=0){
 const rig=createSharedSportRig(scene,id);
 const {root,body,head,pony,legs,arms}=rig;
 const scale=.66; root.scale.setScalar(scale);
 function pose({lean=0,step=0,angle=0,grip=null,gripRotation=null,clock=0}={}){
  body.position.set(0,1.635-.10*Math.abs(lean),0);
  body.rotation.set(-step*.09,0,lean*.32);head.rotation.set(-.04,0,-lean*.12);pony.rotation.set(.12+.06*Math.abs(step),0,lean*.10);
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
