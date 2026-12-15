const {chromium}=require('playwright'),assert=require('assert');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
p.setDefaultTimeout(6000)
p.on('pageerror',e=>console.error(e))
await p.addInitScript(()=>{const NativeAudio=Audio;window.Audio=function(){return window.audio=new NativeAudio()}})
await p.goto(process.argv[2]||'http://localhost:3000')
const click=a=>p.locator('[data-a="'+a+'"]').first().click()
await click('play');await p.waitForFunction(()=>audio.currentTime>.07);await click('play')
await click('heart0');await click('tab1');assert.equal(await p.locator('.row').count(),1);await click('tab0')
await p.click('#search');await p.fill('form input','jet');await p.click('form button');assert.equal(await p.locator('.row').count(),1);await p.click('#search')
for(let i=0;i<10;i++){
 await p.locator('#dots button').nth(i).click();await click('start')
 await p.waitForFunction(()=>audio.currentTime>.1)
 console.log(i,await p.evaluate(()=>[document.querySelector('#hud strong').textContent,audio.duration,document.querySelectorAll('.note').length]))
 if(i===0){
  console.log('time',await p.evaluate(()=>audio.currentTime))
  await p.evaluate(()=>{audio.pause();audio.currentTime=8*60/130});await p.waitForFunction(()=>!audio.seeking);await p.evaluate(()=>{document.querySelectorAll('.lane')[3].dispatchEvent(new PointerEvent('pointerdown'))})
  console.log(await p.evaluate(()=>[audio.currentTime,[...document.querySelectorAll('.lane')].map(l=>l.querySelector('.note').style.top)]));console.log(await p.textContent('#feedback'));console.log('score',await p.textContent('#score'));assert.notEqual(await p.textContent('#score'),'000000')
  await click('pause');await click('resume');await p.waitForTimeout(120);await p.screenshot({path:'/tmp/hit.jpg'})
 }
 await p.evaluate(()=>audio.currentTime=audio.duration-.24)
 await p.waitForSelector('.rank');await click('exit')
}
await click('tab2');assert.equal(await p.locator('.row').count(),10)
console.log('All passed')
}finally{await b.close()}
})()
