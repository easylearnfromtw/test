const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const intro=fs.readFileSync(path.join(__dirname,'../../game-intro/intro.js'),'utf8');
async function simulate(reject,frameAvailable){
 const timers=new Map();let id=0,removed=0,markup='',playCount=0,frameCallback;
 const img={},welcome={hidden:false,querySelector(){return img}},skip={},film={muted:false,readyState:2,currentTime:0,play(){playCount++;return reject?Promise.reject({name:'NotAllowedError'}):Promise.resolve()},pause(){},setAttribute(){},requestVideoFrameCallback(fn){frameCallback=fn}},dialog={showModal(){},close(){}};
 const root={set innerHTML(s){markup=s},querySelector(q){return q==='dialog'?dialog:q==='video'?film:welcome},getElementById(q){return q==='skip'?skip:null}};
 const host={attachShadow(){return root},remove(){removed++}};
 const document={currentScript:{src:'https://example.com/game-intro/intro.js',dataset:{fallbackLogo:'orchid-logo.webp',exit:'push-up',skipLabel:'SKIP'},hasAttribute(q){return q==='data-autoplay-only'}},baseURI:'https://example.com/dance%20music/',createElement(){return host},body:{prepend(){}},readyState:'complete'};
 const window={addEventListener(){},removeEventListener(){}};
 const TestURL=function(relative,base){this.href=base.slice(0,base.lastIndexOf('/')+1)+relative};
 new Function('document','window','URL','setTimeout','clearTimeout','matchMedia',intro)(document,window,TestURL,(fn,ms)=>{timers.set(++id,{fn,ms});return id},i=>timers.delete(i),()=>({matches:false}));
 await Promise.resolve();await Promise.resolve();
 assert.equal(playCount,1);assert.equal(film.muted,true);assert(!markup.includes('id="sound"'));assert(markup.includes('id="skip"'));assert.equal(removed,0);assert.equal(img.src,'https://example.com/dance%20music/orchid-logo.webp');
 if(!reject&&frameAvailable){film.onplaying();frameCallback();assert(welcome.hidden);film.onended({type:'ended'});assert.equal(removed,1)}
 else {if(!reject){const stall=[...timers.values()].find(x=>x.ms===1500);assert(stall);stall.fn()}assert(!welcome.hidden);assert.equal(removed,0);const fallback=[...timers.values()].find(x=>x.ms===3000);assert(fallback);fallback.fn();assert.equal(removed,1)}
}
(async()=>{await simulate(false,true);await simulate(true,false);await simulate(false,false);console.log('original autoplay, blocked fallback, stalled fallback passed')})().catch(e=>{console.error(e);process.exitCode=1});
