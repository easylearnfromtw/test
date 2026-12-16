const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
  });
  await page.goto(process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000/');
  await page.waitForFunction(()=>window.exodusReady);
  await page.click('#start');
  await page.waitForFunction(()=>Object.values(firstPersonMeshFiles).every(it=>sceneryModels.get(it.key)?.gpu));
  const press=k=>page.keyboard.press(k);
  async function shot(name){
    assert.equal(await page.evaluate(()=>{
      frame(last+100);updateHUD();
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      return gl.getError();
    }),0);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
    console.log(name);
  }
  await page.evaluate(()=>{
    Object.assign(player,{x:-2,z:-154,y:1.72,yaw:0,pitch:0,health:50,med:1});
    enemies=[{...enemies[0],x:-2,z:-152.5,hp:900,dead:false,attack:1000}];
    traffic=[];elapsed=1;
  });
  await press('5');
  assert.equal(await page.evaluate(()=>player.weapon),5);
  await shot('fists');
  assert.deepEqual(await page.evaluate(()=>{
    const hits=[];
    for(let i=0;i<3;i++){const hp=enemies[0].hp;fire();fire();hits.push(hp-enemies[0].hp);elapsed+=.3;}
    return hits;
  }),[27,27,42]);
  await press('Space');
  assert.equal(await page.evaluate(()=>{
    const hp=player.health;hurt(9,enemies[0]);update(.09);
    return player.health===hp && player.z< -154;
  }),true);
  await press('4');
  await page.evaluate(()=>{
    elapsed+=1;player.z=-154;enemies[0].z=-152.5;
    canvas.dispatchEvent(new PointerEvent('pointerdown',{button:2,pointerType:'mouse'}));
    elapsed+=1;
  });
  assert.equal(await page.evaluate(()=>window.combat.charge()),1);
  assert.equal(await page.evaluate(()=>{
    const hp=enemies[0].hp;
    window.dispatchEvent(new PointerEvent('pointerup',{button:2,pointerType:'mouse'}));
    return hp-enemies[0].hp;
  }),114);
  await shot('blade');
  await press('1');await press('q');
  assert.equal(await page.evaluate(()=>{
    for(let i=0;i<9;i++)update(.1);
    const hp=enemies[0].hp;fire();return hp-enemies[0].hp;
  }),50);
  await page.evaluate(()=>{for(let i=0;i<9;i++)update(.1)});
  await shot('focus');
  await press('z');
  assert.equal(await page.evaluate(()=>arcanaCast.kind),'magic');
  await page.evaluate(()=>{update(.1);update(.1);update(.1)});
  await shot('spell');
  await page.evaluate(()=>{elapsed+=1;update(.05)});
  await press('z');
  assert.equal(await page.evaluate(()=>arcanaCast),null);
  await press('h');
  assert.equal(await page.evaluate(()=>player.health),85);
  await page.evaluate(()=>{elapsed+=.28});
  await shot('heal');
  await page.evaluate(()=>{elapsed+=1;update(.05)});
  await press('g');
  assert.equal(await page.evaluate(()=>arcanaCast.kind),'holy');
  await page.evaluate(()=>{elapsed+=1;update(.05)});
  assert.equal(await page.evaluate(()=>player.health),88);
  await shot('spirit');
  await press('5');
  assert.equal(await page.evaluate(()=>{saveGame();selectWeapon(1);loadGame();return player.weapon}),5);
  assert.deepEqual(errors,[]);
  console.log('Combat browser PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
