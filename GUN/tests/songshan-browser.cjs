// Chromium integration. Step the game's own loop explicitly to test exact boundaries.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:800,height:450}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='error'||/District .*fallback/.test(msg.text()))errors.push(msg.text())});
    await page.addInitScript(()=>{
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb);
      Math.random=()=>0;
    });
    await page.goto(origin+'/');
    await page.waitForFunction(()=>window.exodusReady&&window.districtStats?.loaded===8);
    assert.equal(await page.evaluate(()=>software),false);
    await page.locator('#start').click();
    const report=await page.evaluate(()=>{
      const checks=[];
      function check(label,pass){if(!pass)throw Error(label);checks.push(label)}
      const press=key=>{
        window.dispatchEvent(new KeyboardEvent('keydown',{key}));
        window.dispatchEvent(new KeyboardEvent('keyup',{key}));
      };
      check('cold start',state==='play'&&remaining===720);
      frame(1000);
      check('G-buffer, lighting and reflection',districtStats.passes===1&&districtStats.failed===0&&gl.getError()===0);
      const original=new Set(streetBuffers.keys());
      check('near detail loaded',original.size>0);
      const bike=vehicles.find(v=>v.id===7);
      player.z=bike.z;player.x=bike.x-2;
      press('e');check('2 m excluded',!riding);
      player.x+=.01;press('e');
      check('1.99 m accepted',riding===bike&&player.y===1.58);
      keys.w=true;keys.d=true;
      const initialZ=bike.z;
      for(let i=0;i<24;i++)update(1/60);
      keys={};
      check('throttle, steering, fuel',bike.speed>1.4&&bike.z>initialZ&&bike.fuel<100&&steering>0&&bike.a>0);
      bike.speed=-5.01/3.6;press('e');check('reverse exit blocked',riding===bike);
      bike.speed=5.01/3.6;press('e');check('forward exit blocked',riding===bike);
      pause();const clock=remaining;
      frame(9000);check('paused clock',remaining===clock);
      saveGame();reset(false);loadGame();
      check('save preserves timer and vehicle',riding?.id===7&&remaining===clock&&riding.fuel===bike.fuel);
      riding.speed=5/3.6;
      const old=colliders.length;
      for(const k of [-1,1])solid(riding.x+1.2*k*Math.cos(riding.a),riding.z-1.2*k*Math.sin(riding.a),.6,.6);
      press('e');check('no safe exit',!!riding);
      colliders.length=old;
      press('e');check('exit at 5 km/h',!riding&&canStand(player.x,player.z,.38));
      const parked=vehicles.find(v=>v.id===7);
      move(player,parked.x-player.x,parked.z-player.z,.38);
      check('parked bike blocks player',!parkedAt(player.x,player.z,.38));
      const car=vehicles.find(v=>v.id===2);
      player.x=car.x+1.7;player.z=car.z;press('e');
      check('car entry',riding===car&&player.y===1.35);
      car.fuel=0;keys.w=true;update(.1);keys={};
      check('empty tank cannot accelerate',car.speed===0);
      car.x=target.x;car.z=target.z;update(.01);
      press('e');check('dismount before extraction',!riding&&state==='play');
      frame(9500);
      check('old detail released',![...streetBuffers.keys()].some(k=>original.has(k)));
      press('e');check('extraction',state==='end'&&$('paneltitle').textContent.includes('成功'));
      $('resume').click();check('restart',state==='play'&&remaining===720);
      update(.016,719.99);update(.016,.02);
      check('timeout',remaining===0&&state==='end'&&$('paneltitle').textContent.includes('失敗'));
      $('resume').click();
      const walk=(input,seconds)=>{
        keys=input;
        for(let j=0;j<seconds*60&&state==='play';j++)update(1/60);
        keys={};
      };
      // Traverse two streets using only the same inputs used by the player.
      walk({w:true,d:true},.7);press('e');
      check('walk to spawn bike',riding?.id===7);
      for(const [x,z] of [[1,159],[159,160]]){
        for(let i=0;i<2400&&state==='play'&&riding;i++){
          const distance=hypot(x-player.x,z-player.z);
          if(distance<2.4&&Math.abs(riding.speed)<.8)break;
          const angle=Math.atan2(x-player.x,z-player.z)-riding.a;
          const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
          keys={w:distance>2&&riding.speed<Math.max(3,distance*1.25),
                shift:distance<2||riding.speed>Math.max(4,distance*1.7),
                d:delta>.014,a:delta<-.014};
          update(1/60);
        }
        keys={};
        check('ride to '+x+','+z+' at '+player.x.toFixed(1)+','+player.z.toFixed(1),state==='play'&&!!riding&&hypot(player.x-x,player.z-z)<3);
      }
      press('e');press('e');
      check('complete live route',state==='end'&&$('paneltitle').textContent.includes('成功'));
      $('resume').click();
      Object.assign(player,{x:-32,z:-156,yaw:0});
      walk({w:true},.85);
      check('sheltered shop entry',district.sheltered(player.x,player.z)&&nearest()?.type==='shop');
      const cash=player.cash;
      press('e');check('inside supply purchase',player.cash===cash-100);
      walk({s:true},1.2);
      check('leave shop',player.z< -155.6&&!district.sheltered(player.x,player.z));
      $('detailMode').value='2';
      applyQAScene('rain');frame(10000);
      check('eco detail released',streetBuffers.size===0&&gl.getError()===0);
      return checks;
    });
    console.log(report);
    await page.setViewportSize({width:390,height:844});
    await page.goto(origin+'/?safe=1');
    assert.equal(await page.evaluate(()=>software),true);
    for(const id of ['start','settings','continue']){
      const rect=await page.locator('#'+id).boundingBox();
      assert(rect&&rect.x>=0&&rect.x+rect.width<=390&&rect.y>=0&&rect.y+rect.height<=844,id);
    }
    await page.locator('#continue').click();
    assert.equal(await page.evaluate(()=>state==='play'&&riding?.id===7),true);
    assert.deepEqual(errors,[]);
    console.log('Portrait controls and saved ride on Canvas passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
