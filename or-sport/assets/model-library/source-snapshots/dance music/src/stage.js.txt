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
function model(scene,side){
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
 window.orchidWardrobe?.applyModel(side,{torso,head,legs,arms,makeTexture:image=>new T.Texture(image)},egg)
 const shadow=mesh(root,new T.CircleGeometry(1,40),ink)
 shadow.scale.set(.98,.255,1);shadow.rotation.x=-Math.PI/2;shadow.material=shadow.material.clone();shadow.material.transparent=true;shadow.material.opacity=.23
 let pose=[0,0,0,0],last=0
 return function(t,move,power,spread,slip,cue){
  const dt=Math.min(.08,Math.abs(t-last));last=t
  pose=pose.map((w,i)=>T.MathUtils.lerp(w,move===i?power:0,1-Math.exp(-13*dt)))
  // Lose footing, reach toward the floor, then plant the leading foot.
  const age=slip?.age??1, sign=slip?.side??1
  const phase=(a,b)=>T.MathUtils.smoothstep(age,a,b)
  const pulse=(a,b,c,d)=>phase(a,b)*(1-phase(c,d))*(slip?.recovery??0)
  const groundTime=slip?.downAge??10
  const ground=T.MathUtils.smoothstep(groundTime,.10,.46)*(1-T.MathUtils.smoothstep(groundTime,2.32,3))
  const push=T.MathUtils.smoothstep(groundTime,2.18,2.52)*(1-T.MathUtils.smoothstep(groundTime,2.52,2.93))
  const droop=Math.sin(Math.PI*T.MathUtils.clamp((groundTime-.36)/1.95,0,1))
  const fall=pulse(0,.15,.21,.53)
  const step=pulse(.07,.24,.33,.59)
  const recoil=pulse(.34,.49,.49,.66)
  const [left,down,jump,right]=pose.map(w=>w*(1-fall)),reach=right-left
  const kick=jump*(.5-.5*Math.cos(t*Math.PI/8))
  const swing=Math.sin(t*Math.PI),bounce=.5+.5*Math.cos(t*Math.PI*2)
  root.position.set(side*spread,side?.23:0,side?-1:0)
  root.scale.setScalar(side?.81:1)
  root.rotation.y=(cue?.turn||0)+(cue?.glance||0)*.24
  const x=.14*swing+.34*reach,y=1.79-.155*bounce-.57*down+.16*jump
  body.position.set(x,y,0)
  body.rotation.set(.09+.35*down,.34*swing-.45*reach,-.125*swing-.38*reach+.08*jump-.43*kick)
  body.position.x+=sign*(.38*fall+.11*step)
  body.position.y-=.39*fall+.14*step
  body.rotation.x+=.54*fall
  body.rotation.z+=sign*(-.94*fall+.19*recoil)
  body.rotation.y+=sign*.34*fall
  head.rotation.set(-.07-.26*down+.1*bounce,-.24*swing+.5*reach,.08*swing+.23*reach)
  pony.rotation.z=-.68+.37*Math.sin(3*t)+.28*reach
  pony.rotation.x=.46+.27*bounce
  head.rotation.y+=(cue?.glance||0)*.82
  head.rotation.z+=sign*(.29*fall-.11*recoil)
  pony.rotation.z+=sign*(.92*step-.42*recoil)
  if(ground>0){
   // Settle onto one hip, brace on one palm, then tuck both legs under the body.
   const mix=(a,b)=>T.MathUtils.lerp(a,b,ground)
   body.position.lerp(vec(.29*sign,.265+.04*Math.cos(groundTime*7),.21),ground)
   body.rotation.set(mix(body.rotation.x,-.24+.29*droop+.59*push),
      mix(body.rotation.y,-sign*.36),mix(body.rotation.z,-sign*(.59-.28*push)))
   head.rotation.set(mix(head.rotation.x,.16+.49*droop),mix(head.rotation.y,sign*.38),mix(head.rotation.z,sign*.22))
   pony.rotation.x=mix(pony.rotation.x,.29)
   pony.rotation.z=mix(pony.rotation.z,sign*(.74+.14*Math.sin(groundTime*5)))
  }
  shadow.scale.x=.98+ground*.46
  for(const {s,thigh,calf,shoe} of legs){
   const hip=vec(s*.171,-.066).applyQuaternion(body.quaternion).add(body.position)
   const lift=s<0?jump:0
   const extend=s<0?kick:0
   const ankle=vec(s*(.53+.14*down+.19*(left+right)-.42*lift+1.59*extend),.14+.75*lift+1.07*extend,.12*s+.39*lift)
   if(s===sign){
    ankle.x+=s*.52*step
    ankle.y+=.16*pulse(.04,.12,.12,.24)
    ankle.z+=.28*step
   }else{
    ankle.y+=.56*fall
    ankle.z-=.64*fall
   }
   if(ground>0){
    const seated=s===sign?vec(.24*s,.14,1.27):vec(1.31*s,.14,.87)
    ankle.lerp(seated.lerp(vec(.59*s,.14,.42),push),ground)
   }
   const dir=ankle.clone().sub(hip)
   const bend=Math.sqrt(Math.max(.01,.91**2-dir.lengthSq()/4))
   dir.normalize()
   const normal=vec(s*(.47+.7*down),0,1)
   if(ground>0)normal.lerp(vec(.14*s,1,.05),ground)
   normal.addScaledVector(dir,-normal.dot(dir)).normalize()
   const knee=hip.clone().lerp(ankle,.5).addScaledVector(normal,bend)
   aim(thigh,hip,knee);aim(calf,knee,ankle)
   shoe.position.copy(ankle);shoe.scale.set(1.09,1.17,1.12);shoe.rotation.set(.59*lift,s*.74,0)
   if(s!==sign)shoe.rotation.x+=.82*fall-.67*ground*(1-push)
   shoe.rotation.y+=ground*(s===sign?-.53*s:.36*s)
  }
  for(const {s,sleeve,fore,hand} of arms){
   const shoulder=vec(s*.341*sw,.808).applyQuaternion(body.quaternion).add(body.position)
   const out=s>0?right:left,back=s>0?left:right
   const a=.60+.34*swing*s+.30*bounce+1.69*out+1.91*jump-(s<0?1.55:.25)*kick+.76*down+.51*back
   const f=-.51+.52*s*swing+.62*bounce+2.67*out+3.04*jump-(s<0?2.8:.17)*kick-.22*down-.56*back
   const arm=vec(s*Math.sin(a),-Math.cos(a),.14-.43*back).normalize()
   const lower=vec(s*Math.sin(f),-Math.cos(f),.78-.59*(out+jump)+.48*back).normalize()
   if(fall>0){
    const brace=s===sign
    arm.lerp(brace?vec(s*.46,-.8,.34):vec(s*.89,.47,-.15),fall)
    lower.lerp(brace?vec(-s*.14,-.92,.38):vec(s*.62,.78,.12),fall)
   }
   const elbow=arm.normalize().multiplyScalar(.547).add(shoulder)
   const wrist=lower.normalize().multiplyScalar(.518).add(elbow)
   if(ground>0){
    if(s===sign){
     wrist.lerp(vec(1.33*s,.09,.12),ground)
     const axis=wrist.clone().sub(shoulder)
     const curve=Math.sqrt(Math.max(0,.53**2-axis.lengthSq()/4))
     axis.normalize()
     const outward=vec(s,0,-.55)
     outward.addScaledVector(axis,-axis.dot(outward)).normalize()
     elbow.lerp(shoulder.clone().lerp(wrist,.5).addScaledVector(outward,curve),ground)
    }else{
     elbow.lerp(shoulder.clone().add(vec(.32*s,-.29,.3)),ground)
     wrist.lerp(elbow.clone().add(vec(-.31*s,-.21,.35)),ground)
    }
   }
   aim(sleeve,shoulder,elbow);aim(fore,elbow,wrist)
   hand.position.copy(wrist);hand.quaternion.copy(fore.quaternion);hand.rotateZ(s*.25);if(s===sign)hand.rotateX(ground*1.32)
  }
 }
}
function smoothOrchidShot(previous,next,ms,reduce=false){
 if(!previous||reduce)return {...next};
 const dt=Math.max(0,Math.min(50,ms||16.7))/1000;
 const blend=1-Math.exp(-dt/0.40),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const angleDiff=Math.atan2(Math.sin(next.angle-previous.angle),Math.cos(next.angle-previous.angle));
 const move=(a,b,max)=>a+clamp((b-a)*blend,-max*dt,max*dt);
 return {...next,angle:previous.angle+clamp(angleDiff*blend,-1.8*dt,1.8*dt),height:move(previous.height,next.height,3.5),target:move(previous.target,next.target,1.5),elevation:move(previous.elevation,next.elevation,2.1)};
}
function cameraCue(beat,options={},aspect=1,blocked=false){
 if(!blocked&&options.slideClose?.(beat))return {kind:'close',angle:.045*Math.sin(beat*.35),height:Math.max(1.55,1.65/aspect),target:2.94-.11*(.5+.5*Math.cos(beat*Math.PI*2)),elevation:.12,turn:0,glance:0};
 const b=Math.max(0,Math.min(127.999,Number(beat)||0)), song=Number(options.song)||0;
 const side=song%2?-1:1, bpm=Number(options.bpm)||130, wave=options.wave||[];
 const clamp=(v,a=0,z=1)=>Math.max(a,Math.min(z,v));
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const mix=(a,z,p)=>a+(z-a)*p;
 const energy=(from,to)=>{
  if(!wave.length)return .5;
  const sample=wave.slice(Math.floor(from*wave.length/128),Math.max(1,Math.ceil(to*wave.length/128)));
  const avg=sample.reduce((s,v)=>s+v,0)/Math.max(1,sample.length);
  const lo=Math.min(...wave),hi=Math.max(...wave);
  return clamp((avg-lo)/Math.max(1,hi-lo));
 };
 const wide=Math.max(4.65,7.55/aspect),medium=Math.max(3.65,3.8/aspect),close=Math.max(2.15,2.3/aspect);
 if(blocked)return {kind:'wide',angle:0,height:wide,target:1.84,elevation:1.25,turn:0,glance:0};
 // The source arrangements have four 32-beat blocks, filtered intros at 0/64,
 // drum fills at 30/62/94 and transitions at 32/96. Reserve wide shots for drops.
 const phrase=Math.floor(b/8),t=(b%8)/8,step=ease(t),power=energy(phrase*8,phrase*8+8);
 const smoothBeat=(1-Math.cos(2*Math.PI*b))/2,fast=bpm>=155;
 const active=side*(phrase%2===0?-1:1);
 let kind='wide',angle=0,height=wide,target=1.84,elevation=1.25,turn=0,glance=0;
 switch(phrase){
  case 0: kind='establish';angle=side*mix(.42,0,step);height=wide*mix(1.09,1,step);elevation=2.05-step*.75;break;
  case 1: kind='side';angle=side*mix(.62,1.08,step);height=medium*1.12;target=1.83;elevation=.7;break;
  case 2: kind='turn';angle=side*mix(.35,1.4,step);height=wide*.97;turn=side*2*Math.PI*ease((b-19.5)/4.5);break;
  case 3: kind='rear';angle=side*mix(Math.PI-.36,Math.PI+.42,step);height=wide*.96;elevation=1.55;glance=side*.93*Math.sin(Math.PI*t);break;
  case 4: kind='drop';angle=side*.13; height=wide*(1.04-.05*step-(fast?.025:.014)*smoothBeat);elevation=.85;break;
  case 5: kind=power>.38||song%3===0?'close':'medium';angle=active*mix(.22,.55,step);height=(kind==='close'?close:medium)*mix(1.12,.96,step);target=kind==='close'?2.43:2.05;elevation=.55;break;
  case 6: kind='low-side';angle=active*mix(.76,1.24,step);height=medium*1.22;target=1.85;elevation=-.55;break;
  case 7: kind='orbit';angle=side*mix(-.88,.88,step);height=wide;break;
  case 8: kind='high';angle=side*mix(.65,.15,step);height=wide*1.02;elevation=3.2;break;
  case 9: kind='close';angle=active*mix(.15,.62,step);height=close*mix(1.16,.97,step);target=2.48;elevation=.38;break;
  case 10: kind='turn';angle=active*mix(.28,1.35,step);height=wide*.96;turn=active*2*Math.PI*ease((b-83.5)/4.5);break;
  case 11: kind='rear';angle=active*mix(Math.PI+.32,Math.PI-.42,step);height=wide*.98;glance=-active*.92*Math.sin(Math.PI*t);elevation=1.72;break;
  case 12: kind='drop';angle=side*.12;height=wide*(1.05-.05*step-(fast?.026:.016)*smoothBeat);elevation=.8;break;
  case 13: kind='close';angle=active*mix(.35,.11,step);height=close*mix(1.12,.94,step);target=2.48;elevation=.65;break;
  case 14: kind='side';angle=side*mix(1.12,.52,step);height=medium*1.12;elevation=.4;break;
  default: kind='finale';angle=side*mix(.46,0,step);height=wide*mix(.94,1.08,step);elevation=mix(.85,1.85,step);break;
 }
 return {kind,angle,height,target,elevation,turn,glance};
}
function lightingCue(beat,options={},shot={},zone=0,steady=false,enabled=true){
 const b=Math.max(0,Math.min(128,Number(beat)||0)),song=Math.max(0,Math.floor(Number(options.song)||0));
 const bpm=Number(options.bpm)||130, wave=options.wave||[];
 const palettes=[[0xf4b78b,0x95c8dc],[0xe7adcd,0x93b5f1],[0xaec1ef,0xecc5dd],[0xf1b065,0x8fd6d0],[0xe9b9cb,0xeacda2],[0xe5d39c,0x9fbddf],[0xcbb3f0,0x7fd8d5],[0xe4a27c,0xaab2ef],[0xeebcc9,0xb9d8c3],[0xb5b9ef,0xefc890],[0xf0a69e,0x95c9e7],[0xd9b7ef,0xf1d2a2],[0xa3d4c2,0xe5b1bf],[0xc3bee9,0xf5c0a2],[0xf2c4d2,0x91afcd],[0xb6d4ea,0xf0b7c9],[0xe9b99e,0xa0c7bf],[0xa4c0ee,0xe3ade0],[0xd0c7a5,0xb2b9ed],[0xc4a6d8,0xeeb6a1],[0x9ccbdc,0xffd1b0],[0xe9b6ce,0xb6dbca],[0xe7ce9c,0x9fb9f2],[0xb9a9e3,0xe2bddc],[0xeab8a6,0x9ac8db],[0xb9d9cb,0xeac2ed],[0xf1baa2,0xa5a5dc],[0x93c6e4,0xf6c3df],[0xdec2e8,0xc3d5a8],[0xeccda7,0xadc3ea]];
 const kicks=[[0,1,2,3],[0,1.5,2,3],[0,1,2,2.75,3.5],[0,2.5],[0,1.5,2.5,3.5],[0,1,2,3],[0,1.5,2,3.5],[0,1.75,2.5],[0,1,2,3.5],[0,1,2,3]][song%10];
 const clamp=x=>Math.max(0,Math.min(1,x));
 const bar=Math.min(31,Math.floor(b/4)),pos=b%4,chorus=(b>=32&&b<64)||b>=96;
 const energy=wave.length?clamp(((wave[Math.min(wave.length-1,Math.floor(b/128*wave.length))]||0)-10)/45):.5;
 const mute=!options.originalAudio&&[15,16,23].includes(bar);
 const rounded=(x,d)=>{const v=(x+d)%d;return Math.min(v,d-v)};
 // Soft beat envelopes, not abrupt flashes; fast tracks use less modulation.
 const pulse=(d,width)=>Math.exp(-.5*(d/width)**2);
 const kick=options.originalAudio?pulse(rounded(b,1),.20):mute?0:Math.max(...kicks.map(k=>pulse(rounded(pos-k,4),.20)));
 const snare=options.originalAudio?0:mute?0:Math.max(...(bpm>155?[2]:[1,3]).map(k=>pulse(rounded(pos-k,4),.23)));
 const downbeat=pulse(rounded(b,4),.45);
 const drop=Math.max(pulse(b-32,1.1),pulse(b-96,1.1));
 const build= !options.originalAudio&&[7,15,23].includes(bar)?clamp((pos-1.5)/2.5):0;
 const slow=.5+.5*Math.sin(b*Math.PI/8+song*.71);
 const impact=steady?0:(bpm>155?.70:1)*(.54*kick+.22*snare+.24*downbeat);
 const close=shot.kind==='close',rear=shot.kind==='rear',side=shot.kind==='side'||shot.kind==='low-side';
 const colors=zone===2?[0xffd38a,0xe99bc9]:zone===1?[0x87e6f1,0xc7b0ed]:palettes[song%palettes.length];
 const fade=clamp((128-b)/3);
 if(!enabled)return {key:2,fill:1.05,rim:zone?2.2:.4,ambient:1.15,keyColor:0xfff5ec,fillColor:0xfff7f3,rimColor:colors[1],beam:0,pool:0,sweep:0,spot:0,impact:0,colors};
 const calm=steady?0:impact;
 return {key:(close?2.7:rear?1.35:side?1.9:2.05)+.26*calm+.24*energy,fill:(close?1.65:rear?1.1:1.0)+.1*calm,rim:(rear?3.2:close?1.7:1.5)+(zone?1.2:0)+.45*calm+.35*(chorus?1:0),ambient:close?1.27:1.08,keyColor:close?0xfff1df:0xfff5ef,fillColor:colors[0],rimColor:colors[1],beam:clamp((rear?.34:close?.13:chorus?.40:.25)+.13*energy+.11*calm+.10*build+.12*drop)*fade,pool:clamp((close?.15:.29)+.12*calm+.14*drop)*fade,sweep:steady?0:(Math.sin(b*Math.PI/8+song)*13+Math.sin(b*Math.PI/4)*5),spot:close?.55:rear?.22:0,impact:calm,colors};
}
function renderScale(state,ms,maxScale,minScale){
 if(!Number.isFinite(ms)||ms<=0||ms>100)return state;
 state.avg=state.avg*.92+ms*.08;
 if(state.avg>20.5){state.slow++;state.fast=0}else if(state.avg<17.6){state.fast++;state.slow=0}else{state.slow=0;state.fast=0}
 if(state.slow>=28){state.scale=Math.max(minScale,Math.round((state.scale-.15)*100)/100);state.slow=0;state.fast=0}
 if(state.fast>=180){state.scale=Math.min(maxScale,Math.round((state.scale+.1)*100)/100);state.fast=0;state.slow=0}
 return state;
}
let renderer,scene,cam,actors,rim
let keyLight,fillLight,ambientLight
export function stage(container,options={}){
 if(!renderer){
  renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.setPixelRatio(1)
  scene=new T.Scene();cam=new T.OrthographicCamera(-5,5,4,-.5,.1,50)
  cam.position.set(0,3.1,12);cam.lookAt(0,0,0)
  ambientLight=new T.HemisphereLight(0xfffaff,0xffebee,1.15);scene.add(ambientLight)
  keyLight=new T.DirectionalLight(0xfff5f0,2);scene.add(keyLight)
  fillLight=new T.DirectionalLight(0xe9c8d7,1.1);scene.add(fillLight)
  rim=new T.DirectionalLight(0x66fcff,0)
  rim.position.set(2,4,-4);scene.add(rim)
 }
 const wardrobeKey=[-1,0,1].map(s=>window.orchidWardrobe?.selected(s)||'default').join('|')
 const actualWardrobeKey=scene.children.filter(actor=>actor.userData.orchidDancer).map(actor=>actor.userData.orchidOutfit||'default').join('|')
 if(!actors||actualWardrobeKey!==wardrobeKey||scene.userData.orchidWardrobeKey!==wardrobeKey){
  for(const actor of [...scene.children])if(actor.userData.orchidDancer){actor.userData.orchidDispose?.();scene.remove(actor)}
  actors=[-1,0,1].map(s=>model(scene,s));scene.userData.orchidWardrobeKey=wardrobeKey
 }
 container.dataset.mainOutfit=window.orchidWardrobe?.selected(0)||'default';container.dataset.backupOutfit=window.orchidWardrobe?.selected(1)||'default'
 const effects=document.createElement('canvas')
 effects.className='particles'
 const ctx=effects.getContext('2d')
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
 const lightLayer=document.createElement('div')
 lightLayer.className='concert-lights';lightLayer.setAttribute('aria-hidden','true')
 lightLayer.innerHTML='<i class="concert-beam beam-left"></i><i class="concert-beam beam-right"></i><i class="concert-beam beam-center"></i><i class="concert-pool"></i><i class="concert-spot"></i>'
 container.append(lightLayer,effects,renderer.domElement)
 let smoothShot=null,shotClock=0,w,h,spread,scaleApplied=0,lastFrame=0,lastFx=-Infinity,lastFxZone=-1,lastFxSteady=null,lastLight=-Infinity,lastLightSignature=''
 const maxScale=Math.min(devicePixelRatio||1,1.5),minScale=Math.min(maxScale,.8)
 const quality={scale:Math.min(maxScale,1.2),avg:16.7,slow:0,fast:0}
 const cssCache=new Map()
 const write=(target,key,value)=>{const k=(target===container.style?'stage:':'light:')+key;if(cssCache.get(k)!==value){target.setProperty(key,value);cssCache.set(k,value)}}
 return (beat,lead,backup,slip)=>{
  const frameNow=performance.now();if(lastFrame)renderScale(quality,frameNow-lastFrame,maxScale,minScale);lastFrame=frameNow
  if(w!==container.clientWidth||h!==container.clientHeight){
   w=container.clientWidth;h=container.clientHeight
   if(!w||!h)return
   let height=Math.max(4.52,7.5*h/w),width=height*w/h
   spread=Math.min(2.85,width*.278)
   scaleApplied=0;effects.width=w;effects.height=h;lastFx=-Infinity
  }
  if(!w||!h)return
  if(scaleApplied!==quality.scale){scaleApplied=quality.scale;renderer.setPixelRatio(scaleApplied);renderer.setSize(w,h);container.dataset.renderScale=scaleApplied.toFixed(2)}
  const reduce=motionPreference.matches
  const fixed=reduce||options.enabled?.()===false
  const down=(slip?.downAge??10)<3
  const baseShot=cameraCue(beat,options,w/h,fixed||down)
  const desiredShot=window.orchidWardrobe?.frameShot?.(baseShot,w/h,spread)||baseShot
  const shot=smoothShot=smoothOrchidShot(smoothShot,desiredShot,frameNow-shotClock,reduce);shotClock=frameNow
  const width=shot.height*w/h, radius=12
  // Actual 3D camera position, not a CSS rotation of the canvas.
  cam.position.set(Math.sin(shot.angle)*radius,shot.target+shot.elevation,Math.cos(shot.angle)*radius)
  cam.lookAt(0,shot.target,0)
  Object.assign(cam,{left:-width/2,right:width/2,top:shot.height/2,bottom:-shot.height/2})
  cam.updateProjectionMatrix()
  container.dataset.shot=shot.kind
  actors.forEach((animate,i)=>animate(beat-.04*Math.abs(i-1),...(i===1?lead:backup),spread,i===1?slip:null,shot))
  const zone=slip?.zone||0
  const lightsOn=options.lights?.()!==false, steady=reduce||down
  const lightSignature=shot.kind+':'+zone+':'+steady+':'+lightsOn
  if(frameNow-lastLight>=32||lastLightSignature!==lightSignature){
  lastLight=frameNow;lastLightSignature=lightSignature
  const light=lightingCue(beat,options,shot,zone,steady,lightsOn)
  // Camera-relative three-point lighting: key/fill illuminate the visible side;
  // the rim is behind the performer even when the camera moves behind them.
  const direction=shot.angle, sx=Math.sin(direction),cz=Math.cos(direction)
  keyLight.position.set(4*cz+5*sx,shot.kind==='close'?5.2:7,5*cz-4*sx)
  fillLight.position.set(-4*cz+3*sx,4.1,3*cz+4*sx)
  rim.position.set(2*cz-5*sx,5,-5*cz-2*sx)
  keyLight.color.setHex(light.keyColor);fillLight.color.setHex(light.fillColor);rim.color.setHex(light.rimColor)
  keyLight.intensity=light.key;fillLight.intensity=light.fill;rim.intensity=light.rim;ambientLight.intensity=light.ambient
  container.dataset.lights=lightsOn?'on':'off'
  const styles=lightLayer.style,toHex=n=>'#'+n.toString(16).padStart(6,'0')
  write(styles,'--light-a',toHex(light.colors[0]));write(styles,'--light-b',toHex(light.colors[1]))
  write(styles,'--beam-strength',light.beam.toFixed(3));write(styles,'--pool-strength',light.pool.toFixed(3))
  write(styles,'--spot-strength',light.spot.toFixed(3));write(styles,'--light-sweep',light.sweep.toFixed(2)+'deg')
  write(styles,'--beat-glow',light.impact.toFixed(3))
  write(container.style,'--stage-beat-scale',(1+.015*light.impact).toFixed(4))
  if(!lightsOn||steady)container.dataset.steady='true';else delete container.dataset.steady
  }
  const fxSteady=steady||!lightsOn,fxZone=lightsOn?zone:0
  if(lastFx===-Infinity||lastFxZone!==fxZone||lastFxSteady!==fxSteady||(fxZone&&!fxSteady&&frameNow-lastFx>=33)){
  lastFx=frameNow;lastFxZone=fxZone;lastFxSteady=fxSteady
  ctx.clearRect(0,0,w,h)
  if(fxZone){
   const clock=steady||!lightsOn?0:beat
   for(let i=0;i<(zone===1?32:72);i++){
    const u=(i*.618+clock*(.018+.005*(i%6)))%1
    const x=w*((i*.309017+.03*Math.sin(i+clock*.21))%1),y=h*(1-u)
    const size=(i%4+1)*Math.sin(Math.PI*u)
    ctx.fillStyle=i%3?'#fff':zone===1?'#54ffff':'#ffdd61'
    ctx.beginPath()
    ctx.ellipse(x,y,size*.48,size*1.56,.35,0,Math.PI*2)
    ctx.fill()
   }
   if(zone===2){
    // Alternating radial sprays timed to the music.
    for(let k=0;k<4;k++){
     const p=(clock/3+.25*k)%1
     const radius=(1-(1-p)**3)*Math.min(w*.26,h*.42)
     const x=w*[.16,.78,.27,.88][k],y=h*[.31,.22,.16,.45][k]
     ctx.globalAlpha=(1-p)**1.5
     for(let i=0;i<18;i++){
      const angle=i*Math.PI/9+k
      const dx=Math.cos(angle)*radius,dy=Math.sin(angle)*radius
      ctx.strokeStyle=i%2?'#fffbd4':'#ffc63a'
      ctx.lineWidth=i%2?1.3:2.4
      ctx.beginPath()
      ctx.moveTo(x+dx*.67,y+dy*.67+p*p*32)
      ctx.lineTo(x+dx,y+dy+p*p*40)
      ctx.stroke()
     }
    }
    ctx.globalAlpha=1
   }
  }
  }
  renderer.render(scene,cam)
 }
}
