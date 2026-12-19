import * as T from 'three';
import {garmentShell,garmentPatch,garmentLimb} from './garment-mesh.js?v=original-2';
import * as K from './refined-kit.js?v=original-2';
// 韓月亮 / Han Yueliang — refined v6. Broad gentle face, bald crown with a close-cropped
// horseshoe of grey-black hair, wide smile; navy suit with notch lapels, white shirt,
// red striped tie, black derby shoes. Shares the OR SPORT animated rig.
const V=K.V;
const SKIN=0xd6a487,LID=0xc8937a,SHIRT=0xf6f6f3,SHIRT_D=0xd9dade,SHIRT_L=0xffffff,SUIT=0x1b2233,SUIT_L=0x262f45,SUIT_D=0x121827,TIE=0xa8202f,TIE_S=0x1e2a4a,PANTS=0x1d2434,BELT=0x17171a,SHOE=0x141519,HAIR=0x2e2b2a;
const SPEC={W:.275,Hu:.272,Hd:.305,Df:.255,Db:.262,jaw:.10,jawStart:-.25,fat:.07,crown:.012,backBulge:.012,
 eyeX:.40,eyeY:-.02,eyeSX:.19,eyeSY:.13,socket:.011,brow:.010,browY:.19,foreheadSlope:.02,
 nose:.032,noseY:-.33,noseW:.105,noseTip:.018,alae:.014,noseRoot:.35,
 mouthY:-.575,lip:.0048,lipW:.235,smile:1.6,muzzle:.013,chin:.010,chinY:-.87,
 cheekbone:.012,cheek:.016,nlf:.006,bags:.0035,underJaw:.012,temple:.04};
let cache=null;
// short horseshoe hair: sides and back only, bald crown and temples
function hairMask(d){if(d.z>.42)return 0;const ang=Math.atan2(d.x,-d.z),c=Math.cos(ang);const line=.16+.10*c+.04*Math.max(0,d.z);const wob=.04*Math.sin(ang*7)+.025*Math.sin(ang*13+1);const m=K.smooth(-.06,.26,line+wob-d.y)*K.smooth(-.82,-.5,d.y);return m*K.smooth(.44,.12,d.z+.08*K.smooth(.1,-.4,d.y))}
function build(){
 if(cache)return cache;
 const H=K.headShape(SPEC),P=K.painter(1536,768);
 K.paintSkin(P,{skin:SKIN,seed:31,blush:.08,cool:.05,warm:0xc97c66});
 K.paintShortHair(P,{mask:hairMask,color:0x1d1a19,color2:0x8d877f,count:110000,len:.011,base:.62,grey:.22,width:.0024});
 K.paintEyeArea(P,{x:.40,y:0,alpha:.14,shadow:0x7d4c3e});
 K.paintBrows(P,{x0:.10,x1:.53,y:.20,arch:.025,th:.052,color:0x2a2523,alpha:.85,count:260,seed:5,tail:.5});
 K.paintLips(P,{y:-.575,w:.215,up:.026,down:.040,color:0xa5665a,alpha:.72,smile:1.6,open:.024,teeth:.6,line:0x5e322b,gloss:.08});
 for(const s of [-1,1])P.blob(s*.23,-.55,.05,.05,0x7a4a3c,.18);
 // forehead and smile lines, very soft
 const {ctx,px}=P;ctx.lineCap='round';
 for(const [y,a] of [[.47,.10],[.55,.08],[.40,.07]]){ctx.strokeStyle=K.rgba(0x8a5a48,a);ctx.lineWidth=px*.006;P.path(Array.from({length:21},(_,i)=>{const x=-.32+.64*i/20;return [x,y+.015*Math.sin(i*.7)]}));ctx.stroke()}
 for(const s of [-1,1])for(let k=0;k<3;k++){ctx.strokeStyle=K.rgba(0x8a5a48,.10);ctx.lineWidth=px*.004;P.path([[s*.60,.02+k*.035-.03],[s*.70,.0+k*.05-.04]]);ctx.stroke()}
 cache={H,tex:K.skinTexture(P)};return cache;
}
function head(h){
 const {H,tex}=build();
 K.headMesh(h,H,{texture:tex,name:'Han Yueliang sculpted head'});
 K.addEyes(h,H,{r:.039,sx:1.26,open:.34,lower:-.24,corner:.86,iris:0x3b2a22,irisR:.64,lid:LID,lash:0x231b18,lashW:.0021,lashOuter:1.3,tilt:.03,yaw:.4});
 const ears=K.addEars(h,H,{y:-.10,z:-.05,h:.092,w:.056,t:.021,flare:.5,color:0xd39c80});
 return ears;
}
function suit(torso){
 // white shirt underneath: only the V between the lapels shows
 const sh=garmentShell(torso,'Han white dress shirt',[[.10,.300,.258,0],[.40,.316,.268,0],[.62,.326,.266,0],[.76,.312,.250,0],[.84,.262,.214,0],[.90,.200,.172,0],[.955,.158,.140,0]],()=>SHIRT,{thickness:.008,rows:40,cols:96,fold:.002,fabric:'poplin'});
 const S=(y,a,o=.003)=>sh.point(y,a,o);
 garmentShell(torso,'Han collar band',[[.90,.172,.152,.18],[.95,.160,.142,.16],[.995,.152,.136,.15]],()=>SHIRT,{thickness:.008,rows:10,cols:64,fold:.001});
 for(const sgn of [-1,1])K.surfacePatch(torso,(u,v,o)=>{const y=.965-.12*v,a=.16+.30*u*(1-.55*v)+.10*v;return S(y,sgn*a,.016+o-.006*v)},{nu:6,nv:8,color:SHIRT_L,thickness:.006,name:'Han collar point'});
 const k=S(.885,0,.014);K.ellipsoid(torso,TIE,k.x,k.y,k.z,.022,.026,.012,{rough:.5});
 K.surfacePatch(torso,(u,v,o)=>{const y=.87-.44*v,w=v<.85?.05+(.115-.05)*v/.85:.115*(1-(v-.85)/.15);return S(y,(u*2-1)*w,.012+o)},{nu:10,nv:44,color:TIE,thickness:.006,name:'Han red striped tie',rough:.5,paint:(u,v)=>Math.sin((v*44-u*6)*1.1)>.72?TIE_S:TIE});
 // navy jacket with a real front opening, notch lapels, buttons and pockets
 const prof=[[-.30,.322,.286,.10],[-.20,.324,.288,.10],[.0,.328,.292,.11],[.22,.336,.298,.13],[.42,.350,.302,.24],[.60,.364,.298,.38],[.71,.385,.288,.50],[.79,.400,.262,.62],[.855,.335,.215,.76],[.91,.235,.172,.88],[.95,.178,.156,.92]];
 const j=garmentShell(torso,'Han navy suit jacket',prof,(y,a)=>Math.abs(Math.sin(a))>.985&&y<.6?SUIT_D:SUIT,{thickness:.014,rows:64,cols:112,fold:.004,fabric:'wool'});
 const J=(y,a,o=.004)=>j.point(y,a,o);
 for(const sgn of [-1,1]){
  K.surfacePatch(torso,(u,v,o)=>{const y=.93-.62*v,g=j.profileAt(y)[2],w=v<.20?.12+.18*v/.2:v<.26?.20:.30*(1-(v-.26)/.74)**1.1;return J(y,sgn*(g+u*w),.006+o)},{nu:6,nv:30,color:SUIT_L,thickness:.010,name:'Han notch lapel'});
  const pw=new K.Batch();pw.sweep([J(.02,sgn*.70,.008),J(.02,sgn*.95,.008),J(.02,sgn*1.20,.008)],{w:.006,d:.003,color:SUIT_D,sides:6});
  pw.sweep([J(.03,sgn*.68,.012),J(.03,sgn*.95,.013),J(.03,sgn*1.22,.012)],{w:.004,d:.0025,color:SUIT_L,sides:6});
  K.sew(pw,[J(.023,sgn*.69,.015),J(.023,sgn*.95,.016),J(.023,sgn*1.21,.015)],{color:0x5b6272,spacing:.012});
  pw.mesh(torso,'Han stitched pocket welt');
 }
 const bp=new K.Batch();bp.sweep([J(.62,.45,.008),J(.625,.62,.008),J(.63,.80,.008)],{w:.004,color:SUIT_L,sides:6});
 for(const y of [.24,.04])K.sewnButton(bp,J(y,-.13,.013),0x171b24,0x5b6171,.011);
 for(const sgn of [-1,1])K.sew(bp,[J(.54,sgn*1.38),J(.28,sgn*1.44),J(-.27,sgn*1.46)],{color:0x424e64,spacing:.021});
 K.surfacePatch(torso,(u,v,o)=>J(.624+v*(.034+.008*Math.sin(u*Math.PI)),.49+.28*u,.013+o),
   {nu:12,nv:5,color:0xe5e1d7,thickness:.004,name:'Folded white pocket square'});
 const bar=S(.596,0,.023);
 bp.sweep([bar.clone().add(V(-.026,0,0)),bar.clone().add(V(.026,0,0))],{w:.0025,d:.0019,color:0xb6aa91,sides:8});
 bp.sweep([J(-.29,Math.PI,.004),J(.10,Math.PI,.004),J(.55,Math.PI,.004),J(.85,Math.PI,.004)],{w:.0022,color:SUIT_D,sides:5});
 bp.mesh(torso,'Han breast pocket, buttons, back seam',{rough:.5});
}
export function applyHanyueliang(rig){const {root,body,torso,head:h,arms,legs,pony}=rig;
 for(const p of [torso,h,...arms.flatMap(a=>[a.sleeve,a.fore,a.hand]),...legs.flatMap(l=>[l.thigh,l.calf,l.shoe])])p.clear();if(pony)pony.visible=false;
 h.position.y=1.185;h.scale.set(1,1,1);
 head(h);
 // neck and open-collar chest skin
 const neck=new T.LatheGeometry([[.66,.20],[.78,.19],[.86,.165],[.95,.142],[1.04,.136],[1.10,.14]].map(([y,r])=>new T.Vector2(r,y)),48);const nm=K.addMesh(torso,neck,K.material(SKIN,{rough:.6}),'Han neck');nm.scale.z=.92;
 suit(torso);K.pelvis(torso,PANTS);
 const items=[];
 for(const a of arms){const cloth=garmentLimb(root,'Han suit sleeve '+a.s,[.132,.140,.124,.106,.090],(u,ang)=>u>.955?SHIRT:SUIT,{thickness:.010,rows:40,cols:30,fold:.010,cuff:true,buttons:true,fabric:"wool"});items.push({a,cloth});
  const hand=a.hand;K.ellipsoid(hand,SKIN,0,.042,0,.066,.080,.045);for(let j=0;j<4;j++){const x=(j-1.5)*.029,len=[.070,.084,.081,.065][j];K.ellipsoid(hand,SKIN,x,.095+len*.25,.008,.0155,len*.54,.021);K.ellipsoid(hand,0xe9c0a6,x,.106+len*.52,.024,.0095,.015,.004)}const th=K.ellipsoid(hand,SKIN,-a.s*.058,.070,.022,.020,.045,.025);th.rotation.z=a.s*.48;}
 for(const l of legs){const cloth=garmentLimb(root,'Han trousers '+l.s,[.13,.172,.146,.132,.112],(u,ang)=>Math.abs(Math.sin(ang))<.03&&Math.cos(ang)>0?0x2a3246:PANTS,{thickness:.009,rows:40,cols:30,fold:.011,cuff:false});items.push({l,cloth});
  K.shoe(l.shoe,{type:'derby',color:SHOE,sole:0x0b0b0d,lace:0x2a2c30,shine:true,len:.50,wid:.14,toeH:.068,instep:.13,collar:.12,stitch:0x2a2a2e});}
 const prev=root.userData.orchidDispose;root.userData.orchidDispose=()=>{items.forEach(x=>x.cloth.dispose());prev?.()};
 root.userData.caiyisuSync=()=>{for(const {cloth,a,l} of items){if(a){cloth.update(K.armPoints(a,body,{inX:.19,inY:.70}))}else{const hp=V(l.s*.10,.07,0).applyQuaternion(body.quaternion).add(body.position);cloth.update([hp,l.thigh.position,l.calf.position,l.shoe.position])}}};
 root.userData.orchidOutfit='hanyueliang';root.userData.caiyisuSync();
}
