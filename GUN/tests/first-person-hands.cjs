const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.EXODUS_ORIGIN||'http://127.0.0.1:18731';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:760,height:440}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/?qa=sidearm');
  for(const [qa,hands] of [['sidearm',2],['blade',1],['moto',2]]){
   await page.evaluate(id=>applyQAScene(id),qa);
   await page.waitForFunction(n=>window.exodusFirstPerson?.handGrip>0&&firstPersonMeshes.filter(p=>p.which==='handGrip').length===n,hands,{timeout:27000});
   assert.equal(await page.evaluate(()=>gl.getError()),0);
   console.log(qa,await page.evaluate(()=>firstPersonMeshes.map(p=>[p.which,!!p.mirror])));
   if(process.env.SCREEN_DIR&&qa==='sidearm')await page.screenshot({path:process.env.SCREEN_DIR+'/hands-sidearm.png'});
  }
  await page.goto(origin+'/?qa=hands');
  await page.waitForFunction(()=>window.exodusFirstPerson?.handOpen>0&&firstPersonMeshes.filter(p=>p.which==='handOpen').length===2,undefined,{timeout:25000});
  assert.equal(await page.evaluate(()=>gl.getError()),0);
  assert.deepEqual(await page.evaluate(()=>firstPersonMeshes.map(p=>!!p.mirror)),[true,false]);
  if(process.env.SCREEN_DIR)await page.screenshot({path:process.env.SCREEN_DIR+'/hands-swim.png'});
  await page.goto(origin+'/?qa=blade&safe=1');
  await page.waitForFunction(()=>window.exodusReady&&software&&state==='qa'&&viewBuf.count>0,undefined,{timeout:25000});
  assert.equal(await page.evaluate(()=>window.exodusFirstPerson.handGrip),0);
  assert.deepEqual(errors,[]);
  console.log('Posed hand GLBs, mirrored side, swim pose, and Canvas fallback verified.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
