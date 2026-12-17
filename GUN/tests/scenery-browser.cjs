const { chromium }=require('playwright'),assert=require('node:assert/strict');
const origin=process.env.EXODUS_ORIGIN||'http://127.0.0.1:18731';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
   const page=await browser.newPage({viewport:{width:900,height:550}});
   const errors=[],assets=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',msg=>{if(msg.type()==='error'||/EXODUS scenery|Main shader/.test(msg.text()))errors.push(msg.text())});
   page.on('response',r=>{if(r.url().includes('/assets/')&&r.url().endsWith('.glb'))assets.push([r.url().split('/').at(-1),r.status()])});
   await page.goto(origin+'/?qa=car');
   await page.waitForFunction(()=>window.exodusReady&&window.exodusScenery.visible>0&&sceneryModels.get(auth+'koenigsegg_agera_game.glb')?.gpu,undefined,{timeout:30000});
   await page.waitForFunction(()=>sceneryVehicles.some(v=>v.url.includes('koenigsegg')),undefined,{timeout:15000});
   assert.equal(await page.evaluate(()=>software),false);
   assert.equal(await page.evaluate(()=>gl.getError()),0);
   console.log('car',await page.evaluate(()=>({...window.exodusScenery})),assets.slice(0,7));
   await page.goto(origin+'/?qa=assets');
   await page.waitForFunction(()=>window.exodusScenery.visible>=2,undefined,{timeout:30000});
   assert.equal(await page.evaluate(()=>gl.getError()),0);
   const inventory=await page.evaluate(()=>[...new Set(scenerySites.map(x=>x.url).concat(vehicleScenery({type:'car',style:'hyper',x:0,z:0}).url))]);
   assert.equal(inventory.filter(u=>u.endsWith('.glb')).length,33);
   assert(inventory.includes('cc0-starter/fire_hydrant/fire_hydrant_4k.gltf'));
   const status=await page.evaluate(async paths=>await Promise.all(paths.map(async p=>[p,(await fetch('./assets/'+p,{method:'HEAD'})).status])),inventory);
   assert(status.every(([,st])=>st===200),JSON.stringify(status.filter(([,st])=>st!==200)));
   console.log('asset count:',inventory.length,'visible',await page.evaluate(()=>sceneryVisible));
   if(process.env.SCENE_SHOT)await page.screenshot({path:process.env.SCENE_SHOT});
   await page.addInitScript(()=>{Math.random=()=>0;});
   await page.goto(origin+'/');
   await page.locator('#start').click({timeout:15000});
   await page.waitForFunction(()=>window.exodusScenery.visible>0,undefined,{timeout:30000});
   assert.equal(await page.evaluate(()=>state),'play');
   assert.equal(await page.evaluate(()=>gl.getError()),0);
   await page.goto(origin+'/?safe=1');
   assert.equal(await page.evaluate(()=>software),true);
   assert.equal(await page.evaluate(()=>window.exodusScenery.loaded),0);
   assert.deepEqual(errors,[]);
   console.log('Normal gameplay and safe-mode fallback verified');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
