// Use --baseline from a checkout containing the original 45d8b4a commit.
const origin=process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000';
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  for(const version of process.argv.includes('--city')?['city']:process.argv.includes('--baseline')?['base','work']:['work']){
   const page=await browser.newPage({viewport:{width:800,height:450}});
   const cdp=await page.context().newCDPSession(page);
   await page.addInitScript(()=>{Math.random=()=>0;const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb)});
   if(version==='base')await page.route(origin+'/',route=>route.fulfill({contentType:'text/html',body:execFileSync('git',['show','45d8b4a:GUN/index.html'])}));
   await page.goto(origin+'/');
   if(version==='city'){
    await page.evaluate(async()=>{
     Math.random=()=>.45;
     await launchTaipei();
     $('detailMode').value='0';$('quality').value='1080';resize();
     elapsed=85;expedition.next=100;expedition.nextHorde=100;
     for(const it of [firstPersonMeshFiles.sidearm,firstPersonMeshFiles.handGrip]){
       sceneryInflight++;await sceneryLoad(it);
     }
    });
   }else{
   await page.evaluate(()=>{$('start').click();$('detailMode').value='0';$('quality').value='1080';resize();elapsed=85;});
   // Preload an identical set of in-view models outside the timing interval.
   await page.evaluate(async()=>{
    const sites=scenerySites.filter(v=>Math.hypot(v.x-player.x,v.z-player.z)<109);
    const models=[...sites,vehicleScenery(vehicles[1]),firstPersonMeshFiles.sidearm,firstPersonMeshFiles.handGrip];
    for(const site of models){sceneryInflight++;await sceneryLoad(site)}
    sceneryClock=Infinity;
   });
   }
   const rows=[];
   for(let j=0;j<12;j++){
    if(j===4){await cdp.send('HeapProfiler.collectGarbage');console.log(version,'heap',await cdp.send('Runtime.getHeapUsage'))}
    const row=await page.evaluate(()=>{
     const a=performance.now();frame((last||0)+100);const b=performance.now();
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
     return {submission:b-a,total:performance.now()-a,models:sceneryVisible,err:gl.getError()};
    });
    console.log(version,j,row);
    if(row.err||version==='work'&&row.models!==14||version==='base'&&row.models!==13)throw Error('Scene diverged');
    if(j>=4)rows.push(row);
   }
   const avg=k=>rows.reduce((s,r)=>s+r[k],0)/rows.length;
   await cdp.send('HeapProfiler.collectGarbage');
   const frameTimes=rows.map(r=>r.total).sort((a,b)=>a-b);
   console.log('RESULT',JSON.stringify({version,chromium:browser.version(),submissionMs:avg('submission'),
     avgFrameMs:avg('total'),avgFps:1000/avg('total'),p1FrameTimeMs:frameTimes[0],slowestMs:frameTimes.at(-1),
     GPUTime:'NOT MEASURED',CPUTime:'NOT MEASURED',memory:await cdp.send('Runtime.getHeapUsage')}));
   await page.close();
  }
 }finally{await browser.close()}
})();
