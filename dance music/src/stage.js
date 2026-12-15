import * as T from 'three'
const V=(...args)=>new T.Vector3(...args),up=V(0,1,0)
const vec=(x,y,z=0)=>V(x,y,z)
const ink=0x171620,trim=0xfaf6ef,skin=0x7b7172,red=0xff3d24,hair=0x100e18
function group(parent,x=0,y=0,z=0){
 let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const sphere=new T.SphereGeometry(1,20,16)
function mesh(p,g,c,x=0,y=0,z=0){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.74,side:T.DoubleSide}))
 p.add(m);m.position.set(x,y,z);return m
}
function egg(p,c,x,y,z,w,h,d){
 let m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m
}
function form(p,c,points,depth=1){
 const m=mesh(p,new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),24),c)
 m.scale.z=depth;return m
}
function strand(p,c,points,r){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),16,r,7,false),c)
}
function aim(m,a,b){
 const delta=b.clone().sub(a)
 m.position.copy(a);m.scale.y=delta.length();m.quaternion.setFromUnitVectors(up,delta.normalize())
}
function model(scene,side){
 const root=group(scene),body=group(root),head=group(body,0,1.22,.02)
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
 const shadow=mesh(root,new T.CircleGeometry(1,40),ink)
 shadow.scale.set(.98,.255,1);shadow.rotation.x=-Math.PI/2;shadow.material.transparent=true;shadow.material.opacity=.23
 let pose=[0,0,0,0],last=0
 return function(t,move,power,spread,slip){
  const dt=Math.min(.08,Math.abs(t-last));last=t
  pose=pose.map((w,i)=>T.MathUtils.lerp(w,move===i?power:0,1-Math.exp(-13*dt)))
  // Lose footing, reach toward the floor, then plant the leading foot.
  const age=slip?.age??1, sign=slip?.side??1
  const phase=(a,b)=>T.MathUtils.smoothstep(age,a,b)
  const pulse=(a,b,c,d)=>phase(a,b)*(1-phase(c,d))*(slip?.recovery??0)
  const fall=pulse(0,.15,.21,.53)
  const step=pulse(.07,.24,.33,.59)
  const recoil=pulse(.34,.49,.49,.66)
  const [left,down,jump,right]=pose.map(w=>w*(1-fall)),reach=right-left
  const kick=jump*(.5-.5*Math.cos(t*Math.PI/8))
  const swing=Math.sin(t*Math.PI),bounce=.5+.5*Math.cos(t*Math.PI*2)
  root.position.set(side*spread,side?.23:0,side?-1:0)
  root.scale.setScalar(side?.81:1)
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
  head.rotation.z+=sign*(.29*fall-.11*recoil)
  pony.rotation.z+=sign*(.92*step-.42*recoil)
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
   const dir=ankle.clone().sub(hip)
   const bend=Math.sqrt(Math.max(.01,.91**2-dir.lengthSq()/4))
   dir.normalize()
   const normal=vec(s*(.47+.7*down),0,1)
   normal.addScaledVector(dir,-normal.dot(dir)).normalize()
   const knee=hip.clone().lerp(ankle,.5).addScaledVector(normal,bend)
   aim(thigh,hip,knee);aim(calf,knee,ankle)
   shoe.position.copy(ankle);shoe.scale.set(1.09,1.17,1.12);shoe.rotation.set(.59*lift,s*.74,0)
   if(s!==sign)shoe.rotation.x+=.82*fall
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
   aim(sleeve,shoulder,elbow);aim(fore,elbow,wrist)
   hand.position.copy(wrist);hand.quaternion.copy(fore.quaternion);hand.rotateZ(s*.25)
  }
 }
}
let renderer,scene,cam,actors
export function stage(container){
 if(!renderer){
  renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  scene=new T.Scene();cam=new T.OrthographicCamera(-5,5,4,-.5,.1,50)
  cam.position.set(0,3.1,12);cam.lookAt(0,0,0)
  scene.add(new T.HemisphereLight(0xfffaff,0xffebee,1.65))
  for(const [x,y,z,k] of [[4,7,4,2],[-4,4,-3,5]]){
   let light=new T.DirectionalLight(0xfff5f0,k);light.position.set(x,y,z);scene.add(light)
  }
  actors=[-1,0,1].map(s=>model(scene,s))
 }
 container.append(renderer.domElement)
 let w,h,spread
 return (beat,lead,backup,slip)=>{
  if(w!==container.clientWidth||h!==container.clientHeight){
   w=container.clientWidth;h=container.clientHeight
   if(!w||!h)return
   let height=Math.max(4.52,7.5*h/w),width=height*w/h
   spread=Math.min(2.85,width*.278)
   Object.assign(cam,{left:-width/2,right:width/2,top:1.91+height/2,bottom:1.91-height/2})
   cam.updateProjectionMatrix();renderer.setSize(w,h)
  }
  actors.forEach((animate,i)=>animate(beat-.04*Math.abs(i-1),...(i===1?lead:backup),spread,i===1?slip:null))
  renderer.render(scene,cam)
 }
}
