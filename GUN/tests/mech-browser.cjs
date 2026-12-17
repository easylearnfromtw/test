const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1060,height:600},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
  });
  await page.goto(process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000/');
  await page.click('#start');
  await page.waitForFunction(()=>['aegis','servo','talon'].every(k=>sceneryModels.get('view/'+k)?.gpu));
  const shot=async name=>{
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
  };
  await page.keyboard.press('6');
  assert.equal(await page.evaluate(()=>player.weapon),6);
  await page.keyboard.press('Tab');
  await shot('wheel');
  await page.tap('#wheel button[data-item="5"]');
  await page.evaluate(()=>{
   Object.assign(player,{x:-2,z:-154,y:1.72,yaw:0,pitch:0,health:50,stamina:100});
   enemies=[{...enemies[0],x:-2,z:-151,hp:900,dead:false,attack:1000}];
   traffic=[];elapsed=6;toastUntil=0;
   frame(last+100);updateHUD();
  });
  await shot('street');
  await page.evaluate(()=>{
   document.body.classList.remove('play');
   document.querySelectorAll('#grain,#vignette,#weather').forEach(x=>x.style.display='none');
   canvas.width=1060;canvas.height=600;
  });
  for(const pose of ['idle','inspect','charged','strike']){
   const result=await page.evaluate(pose=>{
    keys.v=pose==='inspect';for(let i=0;i<16;i++)sprintTick(.04);
    if(pose==='charged'){exodusCombat.begin();elapsed+=1;}
    if(pose==='strike'){exodusCombat.strike(true);elapsed+=.25;}
    gl.useProgram(pr);gl.viewport(0,0,1060,600);
    gl.clearColor(.19,.24,.29,1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    setCam(0,0,0,0,0,1);viewModel();draw(viewBuf);drawFirstPersonMeshes();
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    if(pose==='inspect' && inspectBlend<.98)throw Error('inspection did not engage');
    if(armPanel.key!==(pose==='charged'?10150:pose==='strike'?62:50))throw Error('instrument readout');
    if(['aegis','servo','talon'].some(k=>sceneryModels.get('view/'+k).gpu.length!==1))throw Error('link batch count');
    return [gl.getError(),firstPersonMeshes.map(p=>p.which),player.health,player.stamina,enemies[0].hp];
   },pose);
   console.log(pose,result);
   assert.equal(result[0],0);
   assert.deepEqual(result[1],['aegis','servo','talon','servo','talon','servo','talon']);
   if(pose==='strike')assert.deepEqual(result.slice(2),[62,78,771]);
   await shot(pose);
  }
  assert.deepEqual(await page.evaluate(()=>{
   elapsed+=1;enemies[0].z=player.z+5;
   exodusCombat.begin();elapsed++;exodusCombat.strike(true);
   const miss=player.health;
   enemies[0].z=player.z+2;elapsed++;fire();
   const hp=enemies[0].hp;
   elapsed++;player.health=96;exodusCombat.begin();elapsed++;exodusCombat.strike(true);
   saveGame();selectWeapon(1);loadGame();
   return [miss,hp,player.health,player.weapon];
  }),[62,728,100,6]);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
