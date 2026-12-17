// Run against a static server rooted at GUN. No external services or clock waits.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:800,height:450}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'||/District .*fallback|EXODUS scenery/.test(m.text()))errors.push(m.text())});
    await page.addInitScript(()=>{
      Math.random=()=>.45;
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb);
    });
    await page.goto(origin);
    await page.waitForFunction(()=>window.exodusReady&&window.districtStats?.loaded===8);
    await page.locator('#expedition').click();
    await page.waitForFunction(()=>state==='play'&&expedition);
    console.log(await page.evaluate(async()=>{
      const pass=[];
      function check(k,v){if(!v)throw Error(k);pass.push(k)}
      const m=taipeiMap;
      check('16 distant starts',m.spawns.length===16&&m.metro.length===24);
      for(const s of m.spawns){
        m.area(s.x,s.z);
        if(!(m.inside(s.x,s.z)&&!m.wet(s.x,s.z)&&!m.blocked(s.x,s.z,.38)&&hypot(s.x,s.z)>3100))throw Error(s.name);
        for(const [u,v,r] of [[1.65,3,.55],[-1.65,-6,1.15],[-3.58,10.6,.38],[-1.1,-10.7,.38],[2.79,13.6,.38]]){
          const p=expedition.offset(s,s.yaw,u,v);
          if(m.blocked(p.x,p.z,r)||m.wet(p.x,p.z))throw Error('occupied '+s.name);
        }
      }
      check('all pickups clear of walls and water',true);
      m.area(player.x,player.z);
      let now=1000;const render=()=>{frame(now+=110);if(gl.getError()||!G.every(Number.isFinite))throw Error('invalid frame')};
      render();
      check('13 kinds',new Set(enemies.map(e=>e.type)).size===13);
      check('streamed WebGL street',expedition.scene.tiles.size>0&&expedition.scene.tiles.size<90&&districtStats.failed===0);
      check('occupied facade',expedition.nests.size===1);
      const drawActor=fn=>{beginStream();fn();finishStream();if(G.length<360||!G.every(Number.isFinite))throw Error('invalid actor mesh')};
      const b=m.close.find(b=>expedition.nests.has(b.id));
      drawActor(()=>expedition.actors.nest(b,expedition));
      const gaze=expedition.actors.gaze;
      player.x+=2;elapsed+=.25;
      drawActor(()=>expedition.actors.nest(b,expedition));player.x-=2;
      check('eye tracks player',expedition.actors.gaze.x!==gaze.x);
      const spirit=expedition.actors.spirits;
      for(const kind of ['horse','devourer','wire'])drawActor(()=>spirit.giant(expedition.giant,kind));
      for(const type of ['jiangshi','shrine','lantern','pilgrim'])drawActor(()=>spirit.wanderer({x:2,z:4,type,gait:.5,a:0,phase:0},7));
      drawActor(()=>spirit.grin(b));drawActor(()=>spirit.river(expedition.giant));
      check('folklore and giant meshes finite',true);
      const manifest=await (await fetch('./assets/taipei/models.json')).json();
      check('CC0 asset inventory',manifest.assets.length>=13 && manifest.license==='CC0-1.0');
      for(const {file} of manifest.assets){
        const url='taipei/'+file;
        if(!sceneryModels.has(url)){sceneryInflight++;await sceneryLoad({url})}
      }
      for(const {file} of manifest.assets){
        const model=sceneryModels.get('taipei/'+file);
        check(file+' decoded',model?.gpu?.length>0 && model.triangles>0);
      }
      const car=vehicles[1];
      Object.assign(player,{x:car.x+1.3,z:car.z});interact();
      check('car entry',riding===car);
      keys={w:true};for(let i=0;i<22;i++)update(.05);keys={};
      check('engine noise alerts group',enemies.filter(e=>e.alert>elapsed).length>=4&&car.speed>2);
      render();pause();saveGame();await loadGame();
      check('vehicle save and district restore',riding?.type==='car'&&expedition.origin.name===m.spawns[7].name);
      riding.speed=0;interact();
      check('vehicle exit',!riding);
      const run=expedition;
      const house=m.close.find(b=>b.id===[...run.nests][0]);
      const test=m.close.find(b=>{
        for(let i=-2;i<2;i+=.25){
          const p=m.at(b,0,b.d/2+i);
          if(m.blocked(p.x,p.z,.38))return false;
        }
        return run.distance(b)<70;
      });
      const doorway=m.at(test,0,test.d/2+1.4);
      Object.assign(player,doorway,{yaw:test.a+Math.PI});
      const walk=(k,n)=>{keys=k;for(let j=0;j<n;j++)update(.05);keys={}};
      walk({w:true},14);
      check('continuous entry',run.room?.id===test.id);
      walk({s:true},14);check('continuous exit',!run.room);
      run.blast(house,true);
      const y=run.pieces[0].y,v=run.pieces[0].vy;
      run.hazards(.05);
      check('fracture, ballistic fragments',run.pieces[0].vy<v&&run.pieces[0].y>y&&run.broken.has(house.id));
      run.blast(traffic[0]);check('vehicle explosion',traffic[0].charred&&run.event&&!run.event.house);
      const water=[...m.index.values()].flatMap(c=>c.water).find(l=>l.w===105&&m.inside(l.x,l.z)&&m.wet(l.x,l.z));
      Object.assign(player,{x:water.x,z:water.z,y:.12,health:100});run.locate();
      walk({x:true},50);check('dive and oxygen',run.under&&run.o2<99&&!!run.waterSpirit);
      render();check('water HUD',!$('oxygen').hidden);
      run.o2=.01;walk({x:true},3);check('hypoxia',player.health<100&&run.o2===0);
      walk({' ':true},74);check('surface and breathe',!run.under&&run.o2>0);
      const before=run.o2;
      pause();saveGame();await loadGame();
      check('save oxygen',before===expedition.o2&&expedition.swimming);
      for(const mode of ['metro','airship','heli']){
        await launchTaipei();
        const r=expedition;
        const s=r.stops.find(s=>s.kind===mode&&s.i===r.origin.i);
        Object.assign(player,{x:s.x,z:s.z});interact();
        check('board '+mode,r.trip?.kind===mode);
        if(mode==='metro'){
          render();pause();saveGame();await loadGame();check('saved train route',expedition.trip?.kind==='metro');
        }
        for(let i=0;i<16000&&expedition.trip&&state==='play';i++)update(.05);
        check(mode+' arrival',state==='play'&&!expedition.trip&&hypot(player.x,player.z)<10);
        interact();check(mode+' extraction',state==='end'&&$('paneltitle').textContent.includes('成功'));
      }
      $('home').click();$('start').click();render();
      check('classic restart',!expedition&&target.x===160&&remaining<721&&state==='play');
      return pass;
    }));
    await page.waitForFunction(()=>['covered_car','street_lamp_02','street_rat','trashbag'].every(k=>sceneryModels.get('taipei/'+k+'.glb')?.gpu));
    assert.deepEqual(errors,[]);
    console.log('Full CC0 manifest loaded, no browser exceptions.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
