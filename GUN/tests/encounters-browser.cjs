const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1060,height:600}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  });
  await page.goto(process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000/');
  await page.click('#start');
  await page.waitForFunction(()=>window.districtStats?.loaded===8&&sceneryModels.get('view/halo')?.gpu);
  const check=await page.evaluate(()=>{
   const pass=[];
   function ok(test,name){if(!test)throw Error(name);pass.push(name)}
   const fresh=()=>{
    Object.assign(player,{x:-2,z:-154,y:1.72,yaw:0,pitch:0,health:100,stamina:100});
    window.combat.reset();encounters.reset();
    enemies=[{x:-2,z:-152.55,a:Math.PI,hp:500,attack:0,dead:false,type:'robot',gait:0,phase:0}];
    player.realm.spawnAt=9999;traffic=[];elapsed=6;
    lastFire=-10;hit=fxHitUntil=fxDangerUntil=fxHitValue=realmQuake=0;
    return enemies[0];
   };
   let e=fresh();
   update(.04);
   ok(encounters.locked(e)&&player.health===100,'wind-up before damage');
   const wall={x:-2,z:-153.3,w:1,d:.14};
   colliders.push(wall);
   ok(!clearLine(e.x,e.z,player.x,player.z),'thin obstruction');
   elapsed+=.5;update(.01);
   ok(!encounters.locked(e)&&player.health===100,'cover cancels pending strike');
   colliders.pop();
   e=fresh();update(.04);elapsed+=.5;update(.01);
   ok(player.health===91,'street strike');
   update(.04);ok(player.health===91,'attack cooldown');
   e=fresh();update(.04);player.z-=2;update(.04);
   ok(!encounters.locked(e)&&player.health===100,'retreat cancels');
   e=fresh();selectWeapon(6);exodusCombat.begin();elapsed++;update(.04);exodusCombat.strike(true);
   ok(!encounters.locked(e)&&e.hp===371&&e.attack>elapsed,'charged interrupt');
   e=fresh();update(.04);elapsed+=.41;exodusCombat.dodge();update(.1);
   ok(player.health===100,'dodge');
   e=fresh();selectWeapon(1);update(.04);elapsed+=.28;
   toastUntil=0;frame(last+100);updateHUD();
   ok(gl.getError()===0&&G.every(Number.isFinite),'warning render');
   return pass;
  });
  console.log(check);
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/warning.png'});
  assert.deepEqual(await page.evaluate(()=>{
   fire();frame(last+50);updateHUD();
   return [player.ammo,enemies[0].hp,gl.getError()];
  }),[11,466,0]);
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/hit.png'});
  assert.deepEqual(await page.evaluate(async()=>{
   await launchTaipei();
   const e={...enemies[0],x:player.x,z:player.z+1,a:Math.PI,alert:90,attack:0,type:'robot',hp:85,dead:false};
   enemies=[e];elapsed=5;expedition.nextHorde=80;player.health=100;
   expedition.chase(.01);
   const first=encounters.locked(e);
   elapsed+=.51;expedition.chase(.01);
   return [first,player.health,gl.getError()];
  }),[true,95,0]);
  assert.deepEqual(errors,[]);
  console.log('Encounter checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
