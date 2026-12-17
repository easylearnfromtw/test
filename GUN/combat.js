// @ts-check
// Short-lived, simulation-time actions. No persistent state or wall-clock timers.
const exodusCombat = (() => {
  const setting = id => /** @type {HTMLSelectElement} */ ($(id)).value;
  const ready = () => state === 'play' && !riding && !expedition?.trip && !inWater() && !player.realm.training;
  const fresh = () => ({
    chain:0, next:0, charge:-1, swing:-10, heavy:false, visualCharge:0, impact:-10,
    dodge:-10, dx:0, dz:0, focus:0, spell:0, spirit:0, pulse:0, heal:-10
  });
  let s = fresh();
  const charge = () => s.charge < 0 ? 0 : clamp((elapsed-s.charge)/.88,0,1);
  const cancel = () => { s.charge=-1; s.focus=0; s.dodge=-10; s.chain=0; s.swing=-10; };
  const reset = () => { s=fresh(); };
  const casting = () => !!arcanaCast && elapsed<arcanaCast.end && ready();
  const busy = () => casting() || elapsed-s.dodge<.22;
  function begin(){
    if(ready() && player.weapon!==1 && !busy() && elapsed>=s.next && !sprintActive) s.charge=elapsed;
  }
  function strike(heavy=false){
    const power=charge();
    if(heavy && s.charge<0)return;
    if(heavy)s.charge=-1;
    if(!ready() || busy() || sprintActive || sprintBlend>.15 || elapsed<s.next || s.charge>=0 || player.weapon===1)return;
    const fist=player.weapon===5,claw=player.weapon===6;
    if(heavy && player.stamina<22){notify('重擊需要 22 點體力');return;}
    if(heavy)player.stamina-=22;
    s.chain=heavy?0:elapsed-s.swing<.86?s.chain%3+1:1;
    s.swing=lastFire=elapsed;
    s.heavy=heavy;s.visualCharge=heavy?power:0;
    s.next=elapsed+(heavy?.72:s.chain===3?.53:claw?.43:fist?.26:.36);
    sound(heavy?165:240,.16,'triangle',.09,38);
    let best=null, distance=claw?3.35:fist?2.05:2.8;
    for(const e of enemies){
      if(e.dead)continue;
      const x=e.x-player.x,z=e.z-player.z,d=hypot(x,z);
      if(d>distance || x*Math.sin(player.yaw)+z*Math.cos(player.yaw)<.66*d ||
        Math.abs(player.pitch+Math.atan2(player.y-1.24,d))>1.05 || !clearLine(player.x,player.z,e.x,e.z))continue;
      best=e;distance=d;
    }
    if(best){
      realmAct('melee');
      const boost=player.realm.gear*4+(player.realm.second && player.realm.first==='近身'?12:0);
      deal(best,Math.round((claw?43:fist?27:38)*(heavy?1.55+power*1.45:s.chain===3?1.55:1))+boost,heavy||s.chain===3);
      if(claw && heavy && power>=1){
        const gain=Math.min(12,100-player.health);
        player.health+=gain;
        s.heal=elapsed;
        sound(460,.31,'sine',.08,920);
        if(gain>0)notify('機爪回充　+'+Math.ceil(gain)+' HP');
      }
    }
  }
  function deal(e,value,interrupt=false){
    const dealt=Math.min(value,e.hp);
    e.hp-=dealt;
    encounters.impact(e,interrupt);
    fxHitValue=dealt;fxHitUntil=elapsed+.54;hit=.22;s.impact=elapsed;
    sound(185,.11,'triangle',.12,43);
    if(e.hp<=0)realmKill(e);
  }
  function dodge(){
    if(!ready() || casting() || elapsed-s.dodge<.78 || player.stamina<18 || player.y>1.75)return;
    const x=Number(!!keys.d)-Number(!!keys.a),z=Number(!!keys.w)-Number(!!keys.s);
    const a=player.yaw+Math.atan2(x,z||(!x?-1:0));
    s.dodge=elapsed;s.dx=Math.sin(a);s.dz=Math.cos(a);s.charge=-1;
    player.stamina-=18;clearAim();sound(240,.2,'sine',.08,40);
  }
  function cast(spirit){
    if(!ready() || busy() || reloadUntil)return;
    const until=spirit?s.spirit:s.spell;
    if(until>elapsed){notify('靈力恢復中 · '+Math.ceil(until-elapsed)+' 秒');return;}
    clearAim(true);s.charge=-1;
    if(spirit){s.spirit=elapsed+16;s.pulse=elapsed+1;}
    else{
      s.spell=elapsed+5;
      for(const e of enemies)if(!e.dead && hypot(e.x-player.x,e.z-player.z)<=6 &&
        clearLine(player.x,player.z,e.x,e.z))deal(e,42);
    }
    arcanaEmit(spirit?'holy':'magic',player.x,player.z,spirit?3:6);
    sound(spirit?660:330,.62,'sine',.1,1320);
  }
  function heal(){
    if(!ready())return;
    s.heal=elapsed;s.charge=-1;clearAim(true);
    arcanaEmit('heal',player.x,player.z,3);
  }
  function tick(dt){
    if(!ready()){cancel();return;}
    const t=elapsed-s.dodge;
    if(t-dt<.24){
      const delta=2.45*(Math.min(1,t/.24)-Math.max(0,(t-dt)/.24));
      const n=Math.ceil(delta/.18);
      for(let i=0;i<n;i++)move(player,s.dx*delta/n,s.dz*delta/n,.38);
    }
    if(sprintActive||casting())s.charge=-1;
    s.focus=aimIntent&&!busy()?Math.min(1,s.focus+dt*1.35):0;
    if(elapsed<s.spirit-6 && elapsed>=s.pulse){
      player.health=Math.min(100,player.health+3);s.pulse=elapsed+1;s.heal=elapsed;
    }
  }
  function focused(){
    const bonus=s.focus>=1 && aimBlend>.95;
    s.focus=0;return bonus?16:0;
  }
  const origin={x:0,z:0,a:0};
  function mechanicalArm(run,motion){
    const age=elapsed-s.swing;
    const strike=Math.sin(Math.PI*clamp(age/(s.heavy?.56:.35),0,1));
    const power=charge(), t=motion?elapsed:0;
    const x=.308-.21*strike+.025*power,y=-.214+.045*strike-.58*run+.005*Math.sin(t*2);
    const z=.735+.19*strike-.024*power;
    const bank=.43+.08*power-.43*strike;
    const inspect=software?0:inspectBlend*(1-run)*(1-strike)*(1-power);
    if(inspect>.001)setCam(x*inspect,y*inspect,(z-.43)*inspect,0,0,1);
    // Both joints use the same local transform so the knuckle never detaches.
    const advance=(p,a,d)=>[p[0]-Math.sin(a)*d,p[1]+Math.cos(a)*d,p[2]];
    const part=(name,p,a)=>stageFirstPersonMesh(name,{x:p[0],y:p[1],z:p[2],bank:a,socketSpace:true,power});
    const palm=[x,y,z],core=advance(palm,bank,.153);
    if(!part('aegis',palm,bank)){
      jointSegment(origin,advance(palm,bank,-.41),palm,.07,.09,color('28505b'),9);
      ellipsoid(origin,x,y,z,.094,.085,.064,color('d1e3df'),9);
    }
    // Keep the flexible sleeve connected even at maximum extension.
    const elbow=advance(palm,bank,-.36),cuff=[.54,-.82,.48];
    jointSegment(origin,elbow,cuff,.062,.102,color('233440'),10);
    for(let i=0;i<4;i++){
      const a=i*.063;
      jointSegment(origin,mix(elbow,cuff,a),mix(elbow,cuff,a+.031),
        .071+a*.04,.072+a*.04,color(i===1?'20aea6':'4a5963'),9);
    }
    for(const k of [-1,0,1]){
      const base=advance(palm,bank,.015);
      base[0]+=k*.066*Math.cos(bank);base[1]+=k*.066*Math.sin(bank);
      if(!k)base[2]+=.054;
      const a=bank-k*(.49+.34*power-.59*strike+.045*Math.sin(t*3+k));
      const b=bank+k*(.59-.26*power-.20*strike);
      const hinge=advance(base,a,.112);
      // Flexible control leads follow both sockets on each outside finger.
      if(k){
        const root=advance(palm,bank,-.083);
        root[0]+=k*.076*Math.cos(bank);root[1]+=k*.076*Math.sin(bank);root[2]-=.032;
        const end=advance(base,a,.071);end[2]-=.006;
        const ctrl=advance(base,bank,-.02);
        ctrl[0]+=k*.135*Math.cos(bank);ctrl[1]+=k*.135*Math.sin(bank);ctrl[2]-=.045;
        let prev=root;
        for(let j=1;j<=14;j++){
          const f=j/14;
          const next=mix(mix(root,ctrl,f),mix(ctrl,end,f),f);
          const collar=j===2||j===13;
          const radius=collar?.006:.0035;
          jointSegment(origin,prev,next,radius,radius,color(collar?'ff9941':'192133'),9);
          prev=next;
        }
      }
      if(!part('servo',base,a))jointSegment(origin,base,hinge,.025,.021,color('259f96'),9);
      if(!part('talon',hinge,b))jointSegment(origin,hinge,advance(hinge,b,.142),.022,.004,color('e0eeec'),9);
    }
    const energy=power>=1?'fff4a8':'50ffee';
    const r=.019+.023*power+.006*strike;
    ellipsoid(origin,core[0],core[1],z-.044,r*.73,r*.73,r*.73,color(energy),5,12,7);
    for(let ring=0;ring<2;ring++){
      const a=t*(ring?1:-1)*2;
      const orbit=u=>[core[0]+r*Math.cos(u+a),core[1]+r*Math.sin(u+a),z-.044+r*.5*Math.sin(u)];
      for(let i=0;i<12;i++){
        jointSegment(origin,orbit(i*.21+ring*Math.PI),orbit((i+1)*.21+ring*Math.PI),
          .002,.002,color(ring?'d9ffff':energy),5);
      }
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+t*(2+power*3);
      arcanaOct(core[0]+Math.cos(a)*r*1.44,core[1]+Math.sin(a)*r*1.44,z-.044,.003+.002*power,color(energy));
    }
  }
  function hands(run){
    if(!ready())return false;
    const motion=setting('motion')!=='off';
    if(s.spirit-6>elapsed){
      const t=motion?elapsed:0,x=-.49+.035*Math.sin(t*2),y=.125+.038*Math.cos(t*3);
      arcanaOct(x,y,1,.039,color('fffbd6'));
      for(const k of [-1,1]){
        const h=.04+.028*Math.sin(t*16);
        jointSegment(origin,[x,y,1],[x+k*.079,y+h,1.04],.009,.018,color('8ffde0'),5);
        jointSegment(origin,[x,y,1],[x+k*.05,y-.028,1.01],.011,.002,color('e7bf67'),5);
      }
      for(let i=1;i<9;i++)arcanaOct(x+.013*Math.cos(t*5-i*.62),y-.012*i,1,.009-i*.0009,color('baffdf'));
    }
    if(casting()){
      const wave=Math.sin(Math.PI*clamp((elapsed-arcanaCast.start)/.85,0,1));
      for(const k of [-1,1])drawPlayerHand(k,k*(.37-.1*wave),-.29+.13*wave,.73+.13*wave,
        {open:true,bank:-k*.54,turn:-k*.54,reach:[k*.18,-.32,-.35]});
      return true;
    }
    if(player.weapon===6){mechanicalArm(run,motion);return true;}
    if(player.weapon!==5)return false;
    const t=clamp((elapsed-s.swing)/(s.heavy?.59:.31),0,1);
    for(const k of [-1,1]){
      const reach=(s.heavy || s.chain===3 || k===(s.chain===1?-1:1))?Math.sin(Math.PI*Math.pow(t,.72)):0;
      const wind=k===1?charge():0;
      const x=k*(.305-.205*reach+.07*wind),y=-.18+.137*reach-.09*wind-.42*run+(motion?.009*Math.sin(elapsed*3+k):0);
      const z=.69+.31*reach-.08*wind;
      // Extend the visible forearm toward the lower screen; keep fist motion and combat range unchanged.
      const wrist=[x+k*.035,y-.08,z-.045],end=[x+k*.20,y-.66,Math.min(.035,z-.78)]; // Keep the proximal end behind the viewmodel near plane in every punch pose.
      jointSegment(origin,end,wrist,.106,.069,color('2c3939'),10);
      ellipsoid(origin,x,y,z,.091,.085,.091,color('253133'),10,16,10);
      for(let j=0;j<4;j++){
        const xx=x+k*(j-1.5)*.042,yy=y+.04-.006*j;
        ellipsoid(origin,xx,yy,z+.033,.026,.059,.058,color('151e22'),10);
        ellipsoid(origin,xx,yy+.035,z+.005,.022,.022,.037,color('596163'),9);
      }
      ellipsoid(origin,x-k*.072,y-.016,z-.012,.039,.06,.06,color('354143'),10);
      jointSegment(origin,wrist,[x+k*.068,y-.139,z-.116],.081,.09,color('151f23'),10);
      jointSegment(origin,wrist,[x+k*.005,y-.021,z-.01],.077,.082,color('484e49'),10);
      for(let j=0;j<3;j++){
        const band=t=>[x+k*(.035+.033*t),y-.08-.059*t,z-.045-.071*t];
        const q=.2+.31*j,r=.085+.009*q;
        jointSegment(origin,band(q),band(q+.09),r,r+.001,color(j===1?'b99b66':'47524e'),9);
      }
      for(let j=-1;j<=1;j++){
        const px=x+k*j*.032;
        jointSegment(origin,[px,y+.047,z-.076],[px+.013*k,y-.024,z-.088],.008,.005,color('434e50'),10);
      }
    }
    return true;
  }
  function draw(){
    if(!ready() || setting('combatFeedback')==='off')return;
    const ctx=weatherCtx,w=ctx.canvas.width,h=ctx.canvas.height;
    const age=elapsed-s.swing,evade=elapsed-s.dodge;
    const focus=player.weapon===1?aimBlend:charge();
    if(age>.44 && evade>.35 && !focus && !casting() && elapsed-s.heal>.72 && elapsed-s.impact>.22)return;
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(h/720,h/720);
    ctx.globalCompositeOperation='lighter';
    const ring=(r,a,b,c,l)=>{
      ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.strokeStyle=c;ctx.lineWidth=l;ctx.stroke();
    };
    const tau=Math.PI*2;
    if(focus){
      const gun=player.weapon===1;
      ctx.globalAlpha=focus*.8;
      for(let j=0;j<4;j++){
        const a=j*tau/4;
        ring(gun?43-12*s.focus:51,a+.12,a+1.45,gun?'#6cdac6':'#ffba59',1.6);
      }
      ring(gun?38:58,-1.57,-1.57+tau*(gun?s.focus:focus),'#fff7cd',2);
    }
    const motion=setting('motion')!=='off';
    if(age<(s.heavy?.44:.28) && motion){
      const t=age/(s.heavy?.44:.28);
      ctx.save();ctx.scale(s.chain===2?-1:1,1);ctx.rotate(s.heavy?-.47:.41);
      ctx.translate(0,555);
      for(let i=0;i<28;i++){
        ctx.globalAlpha=(1-t)*(1-i/28)*.68;
        const a=-1.05-t*.98+i*.009;
        ring(534+i*.83,a-.32,a+.08,i<3?'#fff6cd':s.heavy?'#fb9137':'#addefe',i<3?2:3);
      }
      ctx.restore();
    }
    if(casting() || elapsed-s.heal<.72){
      const t=casting()?(elapsed-arcanaCast.start)/.85:(elapsed-s.heal)/.72;
      const tint=casting()?'#'+ARCANA_PALETTE[arcanaCast.kind][0]:'#44ecab';
      ctx.save();ctx.translate(0,95);ctx.globalAlpha=Math.sin(t*Math.PI)*.8;
      const glow=ctx.createRadialGradient(0,0,0,0,0,208);
      glow.addColorStop(0,tint);glow.addColorStop(1,'transparent');
      ctx.fillStyle=glow;ctx.fillRect(-208,-208,416,416);
      for(let j=0;j<12;j++){
        ctx.rotate(tau/12);ring(133,0,.41,tint,2);
        ring(128,0,.30,'#fff9ec',.8);
        const phase=motion?t*2:0;
        for(let m=0;m<4;m++){
          const angle=j*2.4+m*5.1+phase;
          const radius=96+55*Math.sin(angle*2+m*j);
          ctx.fillStyle=m%2?tint:'#ffffdd';
          ctx.fillRect(Math.cos(angle)*radius,Math.sin(angle)*radius,2+m,2+m);
        }
        ctx.beginPath();ctx.moveTo(0,117);ctx.lineTo(6,142);ctx.lineTo(0,160);ctx.lineTo(-6,142);
        ctx.closePath();ctx.strokeStyle='#fff7db';ctx.lineWidth=1;ctx.stroke();
      }
      ctx.restore();
    }
    const dt=elapsed-s.impact;
    if(motion && (dt<.22 || evade<.35)){
      const dodge=evade<.35,t=dodge?evade/.35:dt/.22;
      ctx.globalAlpha=(1-t)*.8;
      for(let j=0;j<24;j++){
        ctx.rotate(2.4);
        const r=(dodge?270:24)+t*(60+(j%6)*16);
        ctx.fillStyle=dodge?'#addeff':'#ffda7c';ctx.fillRect(r,0,(dodge?120:18)*(1-t),1+j%2);
      }
    }
    ctx.restore();
  }
  return {remaining:spirit=>Math.max(0,Math.ceil((spirit?s.spirit:s.spell)-elapsed)),reset,cancel,begin,strike,dodge,cast,tick,heal,hands,draw,focused,busy,charge,
    evade:enemy=>ready() && elapsed-s.dodge<.21 && enemies.includes(enemy),
    propPose:()=>({age:elapsed-s.swing,heavy:s.heavy,chain:s.chain,charge:charge(),releasedCharge:s.visualCharge,duration:s.heavy?.72:s.chain===3?.53:.36}),
    swing:()=>s.heavy?1.6:s.chain===2?-.75:1};
})();
Object.assign(window,{combat:exodusCombat});
