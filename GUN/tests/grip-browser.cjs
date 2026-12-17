const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:760}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
  });
  await page.goto(process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000/');
  await page.click('#start');
  await page.waitForFunction(()=>Object.values(firstPersonMeshFiles).every(it=>sceneryModels.get(it.key)?.gpu));
  await page.evaluate(()=>{
    document.body.classList.remove('play');
    document.querySelectorAll('#grain,#vignette,#weather').forEach(x=>x.style.display='none');
    elapsed=10;player.x=0;player.z=-150;
    canvas.width=1200;canvas.height=760;
  });
  for(const pose of ['inspect','reload','sidearm','ads','blade','swing','pan','club']){
   const result=await page.evaluate(pose=>{
     selectWeapon(pose==='pan'?2:pose==='club'?3:['blade','swing'].includes(pose)?4:1);
     keys.v=pose==='inspect';
     for(let i=0;i<15;i++)sprintTick(.04);
     if(keys.v&&inspectBlend<.95)throw Error('inspection input');
     if(pose==='ads')player.ammo=3;
     lastFire=pose==='swing'?elapsed-.19:0;
     aimBlend=pose==='ads'?1:0;
     reloadUntil=pose==='reload'?elapsed+.525:0;
     gl.useProgram(pr);gl.viewport(0,0,canvas.width,canvas.height);
     gl.clearColor(.23,.28,.31,1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
     setCam(0,0,0,0,0,1);viewModel();draw(viewBuf);drawFirstPersonMeshes();
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
     if(pose==='ads'){
       const pixel=new Uint8Array(4);
       gl.readPixels(canvas.width/2,canvas.height/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
       if([59,71,79].some((v,i)=>Math.abs(v-pixel[i])>1))throw Error('Blocked sight centre');
       if(sceneryModels.get('view/halo').gpu.length!==1)throw Error('Chassis batching');
     }
     if(!closeProgram||gl.getParameter(gl.CURRENT_PROGRAM)!==pr)throw Error('Close-up shader unavailable or leaked');
     if(pose==='reload'){
       const hand=firstPersonMeshes.find(p=>p.which==='handGrip'&&p.mirror);
       if(!hand||cellPose(.5).drop<.09||cellPose(.25).drop!==0||cellPose(.8).drop!==0)throw Error('Cell travel');
     }
     return [gl.getError(),firstPersonMeshes.map(o=>o.which),sceneryModels.get('view/hand-grip').triangles];
   },pose);
   console.log(pose,result);
   assert.equal(result[0],0);
   assert.equal(result[1].filter(n=>n==='handGrip').length,['blade','swing','pan','club'].includes(pose)?1:2);
   assert(result[2]>15000);
   {
     const overlay=pose==='pan'?'pan':pose==='club'?'reed':['blade','swing'].includes(pose)?'lily':'halo';
     assert.ok(result[1].includes(overlay));
     assert.ok(await page.evaluate(key=>firstPersonStats[key]>0,overlay));
   }
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+pose+'.png'});
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
