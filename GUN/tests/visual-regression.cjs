// Node.js 18+; run from GUN: node tests/visual-regression.cjs
// This test uses mocked browser/GPU APIs, not physical rendering or a device.
'use strict';
const fs=require('node:fs'),path=require('node:path');
function runVisualChecks(html, mode) {
const src=html.split('<script>')[1].split('</script>')[0], els=new Map(),events={},grad={addColorStop(){}};
const g2=new Proxy({}, {get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:k==='measureText'?()=>({width:10}):()=>{}});
const fakeGL=new Proxy({}, {get:(_,k)=>{if(k==='getShaderParameter')return ()=>mode!=='shaderfail';if(k==='getShaderInfoLog')return ()=>'simulated shader rejection';if(k==='getProgramParameter')return ()=>true;if(k==='getParameter')return ()=>2048;if(k==='getExtension')return ()=>null;if(k==='checkFramebufferStatus')return ()=>1;if(k==='FRAMEBUFFER_COMPLETE')return 1;if(typeof k==='string'&&k.startsWith('create'))return ()=>({});return ()=>{}}});
function el(id,force2d=false){if(els.has(id))return els.get(id);let cls=new Set(),attrs={};let e={id,style:{},cls,attrs,classList:{add(x){cls.add(x)},remove(x){cls.delete(x)},toggle(x,v){if(v===undefined)v=!cls.has(x);v?cls.add(x):cls.delete(x)}},disabled:id==='start',value:({quality:'auto',cap:'auto',sound:'off',sensitivity:'1',motion:'on',shadows:'on',aimMode:'toggle',aimSensitivity:'.65',artProfile:'0',combatFeedback:'on'})[id]||'',clientWidth:844,clientHeight:390,width:180,height:180,getContext:k=>k==='webgl2'?(mode==='nogl'||force2d?null:fakeGL):g2,cloneNode:()=>el(id+'clone',true),replaceWith(){},addEventListener(k,f){events[id+':'+k]=f},getBoundingClientRect(){return {left:0,top:0,width:104,height:104}},setPointerCapture(){},requestPointerLock(){},appendChild(){},setAttribute(k,v){attrs[k]=v},querySelector:k=>el(id+':'+k)};els.set(id,e);return e}
const acts=['fire','aim','interact','reload','heal','switch','sprint','jump'].map(act=>Object.assign(el('[data-act='+act+']'),{dataset:{act}})),doc={getElementById:el,createElement:()=>el('temp'+els.size),body:el('body'),addEventListener(k,f){events['doc:'+k]=f},querySelector:el,querySelectorAll:()=>acts,hidden:false},win={addEventListener(k,f){events['win:'+k]=f},visualViewport:{addEventListener(){}}};
const assertions=`
let checks=[];function check(n,v){if(!v)throw Error(n);checks.push(n)}
$('start').onclick();check('start',state==='play');reset(false);state='play';traffic=[];enemies=[];
const aimButton=document.querySelector('[data-act=aim]');aimButton.onpointerdown({pointerId:1,stopPropagation(){}});aimButton.onpointerup({pointerId:1});for(let i=0;i<40;i++)aimTick(.016);check('touch ADS',aimBlend>.99);
let e={x:player.x,z:player.z+5,a:0,type:'robot',phase:0,hp:85,dead:false,attack:0};enemies=[e];let ammo=player.ammo;fire();check('hit feedback',player.ammo===ammo-1&&e.hp===51&&fxHitValue===34);updateCombatFx();check('damage text',$('hitNumber').textContent==='34'&&Number($('hitNumber').style.opacity)>0);hurt(7,e);updateCombatFx();check('direction alert',Number($('damageArc').style.opacity)>0);
$('combatFeedback').value='off';updateCombatFx();check('minimal feedback',$('damageArc').style.opacity==='0'&&$('hitNumber').style.opacity==='0');$('combatFeedback').value='on';
$('artProfile').value='1';updateHUD();check('clarity profile',document.body.cls.has('profile1'));$('artProfile').value='2';updateHUD();check('cold profile',document.body.cls.has('profile2')&&!document.body.cls.has('profile1'));$('artProfile').value='0';
G=[];tree(0,0);check('finite tree',G.length>1000&&G.every(Number.isFinite));let leafCards=0;for(let i=11;i<G.length;i+=12)if(G[i]===14)leafCards++;check('foliage LOD',software?leafCards===0:leafCards>0);
let characterCounts={};for(let type of ['robot','skeleton','infected']){G=[];e.type=type;e.visualMotion=.8;e.gait=1;enemyNear(e);check(type+' mesh finite',G.length>1000&&G.every(Number.isFinite));characterCounts[type]=G.length/12;}
let oldZ=e.z;update(.016,.016);check('movement animation',Number.isFinite(e.gait)&&Number.isFinite(e.visualMotion)&&e.z<=oldZ);
setCam(player.x,player.y,player.z,player.yaw,player.pitch);updateDynamic();if(software){drawSky();drawSoft(statBuf.faces,dynBuf.faces)}else{renderSky();draw(statBuf);draw(dynBuf)}setCam(0,0,0,0,0,1);viewModel();draw(viewBuf);check('view render',viewBuf.count>0);
if(statBuf.chunks)check('geometry conserved',statBuf.chunks.reduce((a,c)=>a+c.count,0)===statBuf.count);
pause();check('pause resets ADS',!aimIntent&&!firing);startPlay();check('resume',state==='play');return{checks:checks.length,coverage:checks,staticVertices:statBuf.count,characterCounts,software};
`;
return new Function('document','window','matchMedia','innerWidth','devicePixelRatio','requestAnimationFrame','localStorage','performance','setTimeout','location','console','events',src+'\n'+assertions)(doc,win,()=>({matches:true}),844,2,()=>{},{getItem:()=>null,setItem(){}},{now:()=>0},()=>{},{search:mode==='safe'?'?safe=1':''},{warn(){},error(){}},events);
}
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const modes=['nogl','shaderfail','safe','gpuMock'];
for(const mode of modes){console.log(JSON.stringify({mode,...runVisualChecks(html,mode)}));}
