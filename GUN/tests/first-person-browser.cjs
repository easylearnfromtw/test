const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.EXODUS_ORIGIN||'http://127.0.0.1:18731';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:840,height:490}});
  page.setDefaultNavigationTimeout(90000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [qa,key] of [['sidearm','sidearm'],['blade','blade']]){
   await page.goto(origin+'/?qa='+qa);
   await page.waitForFunction(k=>window.exodusFirstPerson?.[k]>0&&window.exodusFirstPerson[k==="sidearm"?"halo":"lily"]>0,key,{timeout:65000});
   assert.equal(await page.evaluate(()=>gl.getError()),0);
   const info=await page.evaluate(()=>({slot:player.weapon,rendered:{...firstPersonStats},triangles:sceneryModels.get(firstPersonMeshFiles[player.weapon===1?'sidearm':'blade'].key)?.triangles}));
   assert.equal(info.slot,key==='sidearm'?1:4);
   assert.equal(info.triangles,key==='sidearm'?568:1185);
   if(process.env.SCREEN_DIR)await page.screenshot({path:process.env.SCREEN_DIR+'/'+key+'.png'});
   console.log(qa,info);
  }
  await page.goto(origin+'/?qa=blade&safe=1');
  await page.waitForFunction(()=>window.exodusReady&&software&&state==='qa'&&viewBuf.count>0);
  assert.equal(await page.evaluate(()=>window.exodusFirstPerson.blade),0);
  assert.deepEqual(errors,[]);
  console.log('First-person GLBs and Canvas fallback verified.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
