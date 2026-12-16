// Staged art-review cameras. Real WebGL output; never used to measure performance.
const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const output=process.env.SCREEN_DIR;
if(!output)throw Error('Set SCREEN_DIR to the local image output directory.');
fs.mkdirSync(output,{recursive:true});
const scenes=process.argv.slice(2);
if(!scenes.length)scenes.push('city','cockpit','folklore','eye','blast','giant','room','river','dive','metro');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1120,height:630}});
    page.on('pageerror',e=>console.error(e.stack));
    await page.addInitScript(()=>{
      Math.random=()=>.45;
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    await page.goto(process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000/');
    await page.waitForFunction(()=>window.exodusReady&&window.districtStats?.loaded===8);
    await page.evaluate(async()=>{
      await launchTaipei();
      for(const it of [firstPersonMeshFiles.sidearm,firstPersonMeshFiles.handGrip,firstPersonMeshFiles.handOpen]){
        sceneryInflight++;await sceneryLoad(it);
      }
    });
    for(const id of scenes){
      await page.evaluate(id=>{
        const run=expedition,m=run.map;
        riding=null;run.trip=null;run.event=null;run.pieces=[];run.next=150;run.nextHorde=130;
        elapsed=92;naturalUpdate(elapsed);toastUntil=0;
        Object.assign(player,run.origin,{y:1.68,pitch:.06,vy:0});
        run.locate();
        $('hud').style.display=['city','cockpit','dive'].includes(id)?'':'none';
        if(id!=='city')enemies=[];
        if(id==='cockpit'){
          riding=vehicles[1];riding.speed=12;player.x=riding.x;player.z=riding.z;player.yaw=riding.a;
        }else if(id==='folklore'){
          vehicles=[];run.giant=null;
          for(const [n,type] of ['jiangshi','shrine','lantern','pilgrim','lizard'].entries()){
            enemies.push({...run.offset(player,player.yaw,(n-2)*1.87,4.7),a:player.yaw+Math.PI,type,hp:50,phase:n,gait:n,attack:0,alert:0});
          }
          player.pitch=-.036;
        }else if(id==='giant'){
          run.giant={...run.offset(player,player.yaw,0,36),a:player.yaw+Math.PI,kind:'devourer'};
          player.pitch=.247;
        }else if(id==='eye'||id==='room'){
          const b=id==='eye'?m.close.find(b=>run.nests.has(b.id)):m.close.find(b=>b.seed<.34&&b.d>=6&&b.d<10);
          Object.assign(player,m.at(b,0,id==='eye'?b.d/2+12:b.d*.15),{yaw:b.a+Math.PI,pitch:id==='eye'?.32:.063});
        }else if(id==='blast'){
          run.blast(traffic[0]);
          for(let i=0;i<21;i++){elapsed+=.05;run.hazards(.05)}
          player.pitch=.13;
        }else if(id==='river'||id==='dive'){
          const w=[...m.index.values()].flatMap(c=>c.water).find(l=>l.w===105&&m.inside(l.x,l.z)&&m.wet(l.x,l.z));
          Object.assign(player,{x:w.x,z:w.z,y:id==='dive'?-4:.1,pitch:id==='dive'?-.09:.1,yaw:0});
          run.locate();run.tick(.015);
          if(id==='river')player.yaw=Math.atan2(run.waterSpirit.x-player.x,run.waterSpirit.z-player.z);
        }else if(id==='metro'){
          run.board(run.stops.find(s=>s.i===run.origin.i));
          for(let j=0;j<200;j++)run.tick(.05);
        }
        run.locate();
        for(let j=0;j<2;j++){
          frame((last||0)+110);
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
          if(gl.getError())throw Error('WebGL error during '+id);
        }
      },id);
      await page.screenshot({path:path.join(output,id+'.png'),timeout:60000});
      console.log('Captured',id);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
