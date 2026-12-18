import * as T from 'three';
import {createSharedSportRig} from '../ball/dance-avatars.js?v=20261219-result-emotions';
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
 // Separate result animation, driven by the existing articulated character rig.
 function resultPose(won,t){
  const V=vec,PI=Math.PI,wave=Math.sin(t*PI*3.2),jumpPhase=(t*1.5)%1;
  const hop=won?Math.max(0,Math.sin(jumpPhase*PI))**1.25:0;
  const ready=won?Math.max(0,Math.cos(jumpPhase*PI*2))*.11:0;
  const crouch=won?ready:.50+.025*Math.sin(t*9);
  root.userData.orSportResultEmotion=won?'win':'lose';
  body.position.set(won?.045*wave:0,1.635-crouch,0);
  body.rotation.set(won?-.055-.08*hop:.22+.035*Math.sin(t*10),0,won?.07*wave:.035*Math.sin(t*8));
  head.rotation.set(won?-.12:.26,won?.07*wave:0,won?.11*wave:-.055*Math.sin(t*8));
  pony.rotation.set(.12+.25*hop,0,.08*wave);
  for(const {s,thigh,calf,shoe} of legs){
   const hip=V(s*.21,-.065,0).applyQuaternion(body.quaternion).add(body.position);
   const foot=V(s*(won?.32:.45),.14+(won?.12*hop:0),won?s*.13*hop:s*.10);
   const knee=hip.clone().lerp(foot,.51).add(V(s*.10,0,.18+crouch*.62));
   aim(thigh,hip,knee);aim(calf,knee,foot);shoe.position.copy(foot);shoe.rotation.set(won?-.24*hop:0,s*.16,0);
  }
  for(const {s,sleeve,fore,hand} of arms){
   const shoulder=V(s*.36,.81).applyQuaternion(body.quaternion).add(body.position);
   // Both fists lift above the shoulders for victory. Defeat alternates the
   // rubbing hand against the eye while the other hand supports the knee.
   const rubbing=Math.sin(t*3.6)>=0?-1:1, rub=Math.sin(t*17+s*.7);
   const wrist=won?V(s*(.56+.11*wave*s),2.77+.36*hop+.07*wave*s,.28):
      s===rubbing?V(s*.14+.045*rub,body.position.y+1.23+.047*Math.cos(t*17),.32):
      V(s*.41,body.position.y-.13,.40);
   const elbow=shoulder.clone().lerp(wrist,.5).add(V(s*(won?.26:.18),won?-.12:-.25,.14));
   aim(sleeve,shoulder,elbow);aim(fore,elbow,wrist);hand.position.copy(wrist);hand.quaternion.copy(fore.quaternion);hand.rotateZ(s*(won?.32:.11));
  }
  root.userData.caiyisuSync?.({motionX:0,fall:false,resultEmotion:won?'win':'lose'},t);
  root.updateMatrixWorld(true);
  return hop*.33;
 }
 function resetResult(){delete root.userData.orSportResultEmotion;pose();}
 pose();
 return {root,rig,pose,resultPose,resetResult,dispose(){root.userData.orchidDispose?.();root.removeFromParent()}};
}
