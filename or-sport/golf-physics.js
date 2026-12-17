/* SI-like units. Arcade golf: reduced launch distances, enlarged cup and ball.
   Pure functions so trajectory and material behavior can be tested without WebGL. */
export const CLUBS={driver:{name:'1W',speed:79,loft:14,spin:145},wood:{name:'3W',speed:72,loft:16,spin:150},iron3:{name:'3I',speed:65,loft:20,spin:160},iron5:{name:'5I',speed:58,loft:24,spin:170},iron:{name:'7I',speed:50,loft:29,spin:180},iron9:{name:'9I',speed:42,loft:38,spin:205},wedge:{name:'SW',speed:32,loft:51,spin:230},putter:{name:'PT',speed:8,loft:0,spin:0}};
export const SURFACES={tee:{friction:1.9,bounce:.26,slide:.73},fairway:{friction:1.9,bounce:.28,slide:.72},green:{friction:.68,bounce:.22,slide:.84},rough:{friction:4.2,bounce:.19,slide:.52},deepRough:{friction:6.3,bounce:.12,slide:.38},jungle:{friction:9.4,bounce:.08,slide:.24},sand:{friction:7.4,bounce:.08,slide:.24},rock:{friction:2.0,bounce:.58,slide:.84},street:{friction:1.10,bounce:.62,slide:.89},deck:{friction:1.25,bounce:.44,slide:.83},roof:{friction:1.7,bounce:.34,slide:.72},water:{friction:99,bounce:0,slide:0}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),hypot=Math.hypot,R=.115;
export function powerLimit(surface,club){return club==='putter'?1:surface==='sand'?(club==='wedge'?.78:.48):surface==='jungle'?(club==='wedge'?.64:.38):surface==='deepRough'?.65:surface==='rough'?.82:1}
export function swingQuality(raw,surface,club,curve=0){const limit=powerLimit(surface,club),excess=Math.max(0,raw-limit),power=clamp(raw,.025,limit),error=excess*(club==='putter'?.08:.46),bend=clamp(curve,-1,1);return {power,limit,error,bend,over:excess>.015}}
export function startShot(pos,heading,power,club,surface='fairway',curve=0){const c=CLUBS[club]||CLUBS.iron,eff=1,v=c.speed*Math.pow(clamp(power,.025,1),.96)*eff,theta=c.loft*Math.PI/180;return{x:pos.x,y:pos.y,z:pos.z,vx:Math.sin(heading)*v*Math.cos(theta),vy:Math.sin(theta)*v,vz:-Math.cos(heading)*v*Math.cos(theta),spin:c.spin*power,sideSpin:clamp(curve,-1,1)*power,phase:club==='putter'?'roll':'flight',age:0,rollAge:0,carry:0,bounces:0,landed:false,status:'live'} }
export function groundGrade(env,x,z){
 const h=env.height(x,z),at=(a,b)=>env.surface(a,b)==='water'?h:env.height(a,b),r=.30;
 return {x:clamp((at(x+r,z)-at(x-r,z))/(2*r),-.55,.55),z:clamp((at(x,z+r)-at(x,z-r))/(2*r),-.55,.55)}
}
export function slopeBounce(vx,vy,vz,grade,surf,wet){
 const len=hypot(grade.x,1,grade.z),nx=-grade.x/len,ny=1/len,nz=-grade.z/len,dot=vx*nx+vy*ny+vz*nz;
 if(dot>=0)return {vx,vy,vz,hit:false};
 const e=surf.bounce*(1-wet*.28),tx=vx-dot*nx,ty=vy-dot*ny,tz=vz-dot*nz,imp=-dot*e;
 return {vx:tx*surf.slide+imp*nx,vy:ty*surf.slide+imp*ny,vz:tz*surf.slide+imp*nz,hit:true,normalSpeed:imp}
}
export function stepBall(s,dt,env){
 if(s.status!=='live')return s.status;const old={x:s.x,y:s.y,z:s.z};s.age+=dt;const wx=env.wind.x,wz=env.wind.z,wet=env.wet||0;
 if(s.phase==='flight'){const rx=s.vx-wx,rz=s.vz-wz,rel=hypot(rx,s.vy,rz),drag=.0045*env.density,up=clamp(s.spin*.005*rel/12,0,2.2);const side=(s.sideSpin||0)*.045;s.vx+=(-drag*rel*rx-side*rz)*dt;s.vy+=(-9.81-drag*rel*s.vy+up)*dt;s.vz+=(-drag*rel*rz+side*rx)*dt;s.spin*=Math.exp(-dt*.65);s.sideSpin=(s.sideSpin||0)*Math.exp(-dt*.48);s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
 }else{const grade=groundGrade(env,s.x,s.z),gx=grade.x,gz=grade.z,surf=SURFACES[env.surface(s.x,s.z)]||SURFACES.rough;let speed=hypot(s.vx,s.vz);const dec=surf.friction*(1+wet*.58)*dt;if(speed>0){const factor=Math.max(0,1-dec/speed);s.vx*=factor;s.vz*=factor}s.vx+=-gx*6.8*dt;s.vz+=-gz*6.8*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;const nextGround=env.height(s.x,s.z)+R;if(old.y-nextGround>.65){s.phase='flight';s.vy=0;s.y=old.y}else s.y=nextGround;s.rollAge+=dt;if(s.phase==='roll'&&(hypot(s.vx,s.vz)<.15&&hypot(gx,gz)*6.8<surf.friction||s.rollAge>13))s.status='rest'}
 if(env.out(s.x,s.z)||s.age>45){s.status='ob';return s.status}
 for(const box of env.obstacles||[]){if(box.oriented){const ca=Math.cos(box.a),sa=Math.sin(box.a),local=(x,z)=>[(x-box.x)*ca-(z-box.z)*sa,(x-box.x)*sa+(z-box.z)*ca],a=local(old.x,old.z),b=local(s.x,s.z),wx=box.halfW+R,wz=box.halfD+R,inside=(q)=>Math.abs(q[0])<wx&&Math.abs(q[1])<wz,hitY=s.phase==='roll'?old.y:s.y;if(!inside(a)&&inside(b)&&hitY-R<box.top&&hitY+R>box.base){let u=s.vx*ca-s.vz*sa,v=s.vx*sa+s.vz*ca;if(Math.abs(a[0])>=wx)u*=-.48;else v*=-.48;s.vx=u*ca+v*sa;s.vz=-u*sa+v*ca;s.vy*=.65;s.x=old.x;s.z=old.z;s.y=old.y;break}continue}if(s.x>box.minX-R&&s.x<box.maxX+R&&s.z>box.minZ-R&&s.z<box.maxZ+R&&s.y-R<box.top&&s.y+R>box.base){const xhit=old.x<=box.minX-R||old.x>=box.maxX+R,zhit=old.z<=box.minZ-R||old.z>=box.maxZ+R;if(xhit&&!zhit)s.vx*=-.48;else if(zhit&&!xhit)s.vz*=-.48;else{if(Math.abs(s.vx)>Math.abs(s.vz))s.vx*=-.48;else s.vz*=-.48}s.vy*=.68;s.x=old.x;s.z=old.z;s.y=Math.max(old.y,env.height(s.x,s.z)+R);break}}
 const ground=env.height(s.x,s.z)+R,surfName=env.surface(s.x,s.z),surf=SURFACES[surfName]||SURFACES.rough;if(surfName==='water'&&s.y<=Math.max(env.waterLevel??0,ground)+R){s.status='water';return s.status}
 if(s.phase==='flight'&&s.y<=ground){s.y=ground;const r=slopeBounce(s.vx,s.vy,s.vz,groundGrade(env,s.x,s.z),surf,wet);if(r.hit){if(!s.landed){s.landed=true;s.carry=hypot(s.x-env.origin.x,s.z-env.origin.z)}s.bounces++;s.vx=r.vx;s.vy=r.vy;s.vz=r.vz;if(r.normalSpeed<.85||s.bounces>5){s.phase='roll';s.vy=0;s.rollAge=0}}}
 const cup=env.cup,dx=s.x-old.x,dz=s.z-old.z,t=clamp(((cup.x-old.x)*dx+(cup.z-old.z)*dz)/Math.max(.0000001,dx*dx+dz*dz),0,1),near=hypot(old.x+dx*t-cup.x,old.z+dz*t-cup.z);if(near<.30&&s.y<env.height(cup.x,cup.z)+.34&&hypot(s.vx,s.vz)<2.5){s.x=cup.x;s.z=cup.z;s.y=env.height(cup.x,cup.z)-.025;s.status='hole'}
 if(!Number.isFinite(s.x+s.y+s.z+s.vx+s.vy+s.vz))s.status='ob';return s.status;
}
export function gesture(dx,dy,height,baseHeading){return{heading:baseHeading+dx*.0055,power:clamp(dy/Math.max(85,Math.min(235,height*.32)),0,1.25),commit:dy>=16}}
