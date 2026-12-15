const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',error=>errors.push(error.message))
 await p.addInitScript(()=>{
  const Original=Audio
  window.Audio=function(){
   const a=new Original()
   Object.defineProperty(a,'currentTime',{get:()=>window.time,set:t=>window.time=t})
   a.play=()=>Promise.resolve()
   return a
  }
 })
 await p.goto(process.argv[2]||'http://localhost:3000/')
 if(await p.locator('#orchid-intro').count())await p.locator('#orchid-intro #skip').tap()
 await p.locator('#deck [data-a=start]').tap()
 const beat=60/130
 const zone=()=>p.locator('#game').getAttribute('data-zone')
 const advance=t=>p.evaluate(async t=>{window.time=t;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},t)
 const tap=(t,lane)=>p.evaluate(([t,lane])=>{window.time=t;document.querySelectorAll('.lane')[lane].dispatchEvent(new PointerEvent('pointerdown'))},[t,lane])
 const snap=async label=>{await p.waitForTimeout(350);await p.screenshot({path:'/tmp/'+label+'.png'})}
 const locked=()=>p.locator('.lane button:disabled').count()
 // Opening notes in Summer High
 const beats=[4,6,8,9,10,12,13,14,16,18,19,20,22,24,25,26]
 const dirs=[2,2,3,0,2,1,1,3,1,2,2,0,1,2,1,1]
 for(let i=0;i<15;i++){
  await tap(beats[i]*beat,dirs[i])
  assert.equal(await zone(),i<6?'0':i<14?'1':'2','step '+(i+1))
  if(i===6||i===14){
   await advance(beats[i]*beat+.09)
   await snap(i===6?'zone1':'zone2')
  }
 }
 console.log('Zone 1 at 7, Zone 2 at 15')
 await tap(26*beat+.12,1)
 assert.equal(await zone(),'0')
 assert.equal(await p.textContent('#feedback'),'GOOD!')
 await advance(30*beat+.19)
 assert.equal(await locked(),0)
 await advance(32*beat+.19)
 assert.equal(await locked(),4)
 const start=32*beat+.19
 await advance(start+1.1)
 await snap('fell')
 const score=await p.textContent('#score')
 await tap(start+1.2,0);await p.keyboard.press('ArrowDown')
 await advance(start+2.99)
 assert.equal(await locked(),4)
 assert.equal(await p.textContent('#score'),score)
 await advance(start+3)
 assert.equal(await locked(),0)
 await snap('back')
 await tap(39*beat,1)
 assert.equal(await p.textContent('#feedback'),'EXCELLENT!')
 await p.keyboard.press('Escape')
 await p.locator('dialog [data-a=start]').click()
 assert.equal(await zone(),'0')
 assert.equal(await p.textContent('#score'),'000000')
 for(const step of [4,6,8])await tap(step*beat,0)
 assert.equal(await locked(),0)
 await tap(9*beat,0)
 assert.equal(await p.textContent('#feedback'),'EXCELLENT!')
 for(const step of [10,12,13])await tap(step*beat,0)
 assert.equal(await locked(),0)
 await tap(14*beat,0)
 assert.equal(await locked(),4)
 await p.keyboard.press('Escape')
 await p.locator('[data-a=resume]').click()
 assert.equal(await locked(),4)
 await advance(14*beat+3.1)
 assert.equal(await locked(),0)
 console.log('Successful hit resets misses, wrong taps cause fall, pause preserves recovery')
 assert.deepEqual(errors,[])
 console.log('Good resets Zone, fall on fourth, locked until 3 seconds, unlocked')
 }finally{await browser.close()}
})()
