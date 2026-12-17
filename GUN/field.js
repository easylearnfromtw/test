// @ts-check
// HUD adapter. All actions go through the same entry points as desktop play.
(() => {
 const icons={
  side:'M3 6h18v5h-7l-2 3H9l-1 5H4l2-9H3z M9 11v3 M17 7v2',
  pan:'M14 13l7 7-1 1-7-7 M16 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M5 9a4 4 0 0 1 4-4',
  club:'M3 21l6-7 8-11q5-3 4 3L10 15z M2 19l3 3 M6 16l2 2',
  blade:'M4 17Q1 8 20 3l-7 7-4 5 3 3-4 4z M7 16l3-3 M8 19h.1',
  claw:'M8 21v-5l-5-5V5l3-3 1 6 3 3V4l2-2 2 2v7l3-3 1-6 3 3v6l-5 5v5z M10 16h4m-2-2v4',
  fists:'M4 13V7q2-3 4 0V5q2-3 4 0v1q2-3 4 0v2q3-3 4 1v5l-3 4v3H8v-3l-5-4q-2-5 4-3l4 2 M8 7v4 M12 6v4 M16 7v4 M8 18h9',
  heal:'M3 6h18v15H3z M8 6V3h8v3 M12 9v9 M8 13.5h8',
  spell:'M12 1l3 8 7 3-7 3-3 8-3-8-7-3 7-3z M3 3l3 3 M18 18l3 3',
  fairy:'M12 11Q6 1 2 4q0 9 8 9-7 2-5 7 5 0 7-6 2 6 7 6 2-5-5-7 8 0 8-9-4-3-10 7z M12 2v4',
  stock:'M3 7h18v14H3z M3 11h18 M7 7V4h10v3 M9 14v4 M12 14v4 M15 14v4',
  pack:'M5 21V9q0-5 7-5t7 5v12z M9 4V2h6v2 M8 20v-8h8v8 M8 15h8 M2 13v5 M22 13v5',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17',
  wheel:'M12 2a10 10 0 1 0 .01 0 M12 8a4 4 0 1 0 .01 0 M12 2v6 M12 16v6 M2 12h6 M16 12h6',
  fire:'M2 12h7 M15 12h7 M12 2v7 M12 15v7 M5 9a8 8 0 0 1 4-4 M15 5a8 8 0 0 1 4 4 M5 15a8 8 0 0 0 4 4 M15 19a8 8 0 0 0 4-4',
  interact:'M9 20l-6-8q0-3 3-1l2 2V5q2-3 3 0v6-8q2-2 3 0v8-6q2-2 3 0v7-4q3-2 3 1v6l-3 5z',
  reload:'M20 9A9 9 0 1 0 20 16 M20 3v6h-6',
  sprint:'M4 15l7-7 7 7 M4 21l7-7 7 7 M4 9l7-7 7 7',
  jump:'M5 10l7-7 7 7 M12 3v14 M4 21h16',
  pedal:'M7 21l-2-4 5-13q1-2 4-1l4 2q2 1 1 4l-6 12z M9 16l5-10 M12 17l5-10',
  brake:'M4 5h16v14H4z M8 8v8 M12 8v8 M16 8v8',
  switch:'M3 8h18l-5-5 M21 16H3l5 5'
 };
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
 const gear=[
  ['side','K-17','遠程','按住右鍵或按 Q 專注'],
  ['pan','鐵鍋','近戰','左鍵連段，第三擊加強'],
  ['club','球棒','近戰','按住右鍵蓄力，放開重擊'],
  ['blade','爪刀','近戰','移動時按空白鍵閃避'],
  ['fists','空拳','近戰','雙拳交替，第三擊加強'],
  ['claw','脈衝機爪','近戰','蓄滿重擊命中，回復最多 12 點生命。消耗 22 點體力'],
  ['heal','醫療包','補給','立即恢復最多 35 點生命'],
  ['spell','靈震','異能','震擊周圍 6 公尺內可見的異常體'],
  ['fairy','引路精靈','異能','召喚 10 秒，定期恢復生命'],
  ['stock','備用彈藥','補給','補滿目前的彈匣']
 ];
 const sectors=9,step=2*Math.PI/sectors;
 const hot='123456HZGR';
 const names=['快捷輪盤','隨身背包','撤離地圖'];
 const tabs=['Tab','B','M'];
 const icon=['wheel','pack','map'];
 const links=names.map((n,i)=>'<button data-page="'+i+'" aria-label="'+n+'">'+svg(icon[i])+'<small>'+tabs[i]+'</small></button>');
 $('hud').insertAdjacentHTML('beforeend','<div id="optics"></div><div id="elite" hidden>灰殼異種 <span></span><div><i></i></div></div><div id="navDrive"><i>➤</i><span></span></div>');
 $('drive').insertAdjacentHTML('beforeend','<div id="gauge"></div>');
 const dialog=document.createElement('dialog');
 dialog.id='field';dialog.setAttribute('aria-label','行動裝備與導航');
 document.body.append(dialog);
 document.body.insertAdjacentHTML('beforeend','<nav id="fieldBar">'+links.join('')+'</nav><div id="belt">'+gear.slice(0,6).map(([k,n],i)=>'<button data-slot="'+i+'" aria-label="'+n+'"><small>'+(i+1)+'</small>'+svg(k)+'</button>').join('')+'</div>');
 const el=id=>document.getElementById(id);
 const relief=new Image();
 // Never recapture the pointer if focus left the game.
 window.addEventListener('blur',()=>{if(dialog.open)restoreLock=false});
 let mode=-1,choice=0,filter='全部',region=false,base=null,restoreLock=false;

 function amount(i){
  return [player.ammo+' / '+player.reserve,1,1,1,'∞',1,player.med,'5 秒','16 秒',player.reserve][i];
 }
 function usable(i){
  if(i===6)return player.med>0&&player.health<100;
  if(riding||expedition?.trip||player.realm.training)return false;
  if(i===9)return player.weapon===1&&player.ammo<12&&player.reserve>0&&!reloadUntil;
  return i<7||(!inWater()&&!reloadUntil&&!exodusCombat.busy()&&!exodusCombat.remaining(i===8));
 }
 function close(){
  if(!dialog.open)return;
  dialog.close();mode=-1;state='play';last=0;renderDeadline=0;keys={};firing=false;
  document.body.classList.remove('field-open');
  if(restoreLock)canvas.requestPointerLock()?.catch?.(()=>{});
  updateHUD();
 }
 function use(i){
  if(!usable(i))return;
  close();
  if(i<6)selectWeapon(i+1);
  else if(i===6)heal();
  else if(i===9)reload();
  else exodusCombat.cast(i===8);
  updateHUD();
 }
 const atStore=()=>nearest()?.type==='shop';
 function show(i){
  if(mode<0){
   if(state!=='play'||realmPanelOpen)return;
   restoreLock=document.pointerLockElement===canvas;
   if(restoreLock)document.exitPointerLock();
   clearAim(true);exodusCombat.cancel();keys={};joy={x:0,y:0};lookId=stickId=null;
   $('knob').style.transform='none';state='field';choice=player.weapon-1;filter='全部';region=!!expedition;
   document.body.classList.add('field-open');
   dialog.showModal();
  }
  mode=i;
  dialog.innerHTML='<header><strong>灰城 <em> / 01</em></strong>'+names.map((n,j)=>'<button data-page="'+j+'" class="'+(i===j?'on':'')+'">'+n+'</button>').join('')+'<button id="leaveField" aria-label="返回遊戲">×</button></header><section id="fieldView"></section>';
  el('leaveField').onclick=close;
  if(i===0)wheel();else if(i===1)bag();else atlas();
 }
 function select(i){
  choice=i;
  dialog.querySelectorAll('[data-item]').forEach(b=>b.classList.toggle('on',Number(b.getAttribute('data-item'))===i));
  const [k,n,type,hint]=gear[i];
  const seconds=i===7||i===8?exodusCombat.remaining(i===8):0;
  const group=i<6?'裝備位置 '+(i+1):i===7||i===8?'冷卻時間':'持有數量';
  const detail='<div class="readout"><span>'+group+'</span><b>'+amount(i)+'</b></div>'+
    (i===6?'<div class="meter" style="--fill:'+player.health+'%"></div>':i===0||i===9?'<div class="meter" style="--fill:'+player.ammo/12*100+'%"></div>':'');
  const action=i<6?'裝備':i===6?'治療':i===9?'換彈':'施放';
  const msg=seconds?seconds+' 秒後可用':usable(i)?action:i===6&&!player.med?'已用完':i===6?'生命已滿':'暫不可用';
  el('inspect').innerHTML='<small>'+type+'　/　'+hot[i]+'</small>'+svg(k)+'<h2>'+n+'</h2>'+(mode===1?detail:'<b>'+amount(i)+'</b>')+
   (mode===1?'<p>'+hint+'</p>':'')+'<button id="useItem" '+(usable(i)?'':'disabled')+'>'+msg+'</button>';
  el('useItem').onclick=()=>use(choice);
  if(mode===1 && [6,9].includes(i)){
   const stock=i===6?'med':'reserve',units=i===6?1:12,price=i===6?60:30;
   if(atStore()){
    el('inspect').insertAdjacentHTML('beforeend','<button id="sell" '+(player[stock]<units?'disabled':'')+'>出售 ×'+units+'　+$'+price+'</button>');
    el('sell').onclick=()=>{
     if(atStore()&&player[stock]>=units){player[stock]-=units;player.cash+=price;bag();}
    };
   }else el('inspect').insertAdjacentHTML('beforeend','<small>到松山街區補給站可出售</small>');
  }
 }
 function wheel(){
  const stats='<aside class="reserve"><small>隨身補給</small><div>'+svg('heal')+'醫療包　'+player.med+'</div><div>'+svg('stock')+'備彈　'+player.reserve+'</div></aside>';
  const abilities='<aside class="reserve"><small>異能冷卻</small>'+[7,8].map(i=>'<div>'+svg(gear[i][0])+gear[i][1]+'　'+(exodusCombat.remaining(i===8)?exodusCombat.remaining(i===8)+' s':'就緒')+'</div>').join('')+'</aside>';
  const point=a=>[50+50*Math.sin(a),50-50*Math.cos(a)].join(' ');
  const rows=gear.slice(0,sectors).map(([k,n],i)=>{
   const a=i*step;
   return '<button data-item="'+i+'" aria-label="'+n+'" style="left:'+(50+37.5*Math.sin(a))+'%;top:'+(50-37.5*Math.cos(a))+'%">'+svg(k)+'<small>'+hot[i]+'</small></button>';
  });
  el('fieldView').innerHTML=stats+'<div id="wheel"><svg viewBox="0 0 100 100">'+rows.map((_,i)=>{
   const a=i*step;
   return '<path data-item="'+i+'" d="M50 50L'+point(a-step*.48)+' A50 50 0 0 1 '+point(a+step*.48)+'Z"/>';
  }).join('')+'</svg>'+rows.join('')+'<div id="inspect"></div></div>'+abilities;
  el('wheel').onpointermove=e=>{
   const box=el('wheel').getBoundingClientRect(),dx=e.clientX-box.x-box.width/2,dy=e.clientY-box.y-box.height/2;
   const r=Math.hypot(dx,dy)/box.width;
   if(r>.245&&r<.5){
    const i=(Math.round(Math.atan2(dx,-dy)/step)+sectors)%sectors;
    if(i!==choice)select(i);
   }
  };
  select(choice%sectors);
 }
 function bag(){
  el('fieldView').innerHTML='<div id="bag"><main><div id="groups">'+['全部','遠程','近戰','補給','異能'].map(f=>'<button data-filter="'+f+'" class="'+(filter===f?'on':'')+'">'+f+'</button>').join('')+'</div><div id="goods">'+gear.map(([k,n,t],i)=>filter==='全部'||t===filter?'<button data-item="'+i+'">'+svg(k)+'<span>'+n+'</span><small>'+amount(i)+'</small></button>':'').join('')+'</div><p>NT$ '+player.cash+'　 /　生命 '+Math.ceil(player.health)+'%</p></main><div id="inspect"></div></div>';
  const footer=el('goods').nextElementSibling;
  footer.insertAdjacentHTML('beforeend','<button id="classMenu">職業</button><button id="classSkill">職業技能</button>');
  el('classMenu').onclick=()=>{restoreLock=false;close();realmShow(true)};
  el('classSkill').onclick=()=>{close();realmSkill()};
  el('classSkill').toggleAttribute('disabled',/** @type {HTMLButtonElement} */($('realmCast')).disabled);
  select(choice);
 }
 function buildBase(world){
  const layer=document.createElement('canvas');layer.width=layer.height=1000;
  const c=layer.getContext('2d');
  c.fillStyle='#192e36';c.fillRect(0,0,1000,1000);
  if(relief.naturalWidth)c.drawImage(relief,0,0);
  c.translate(500,17500/30);c.scale(1/30,-1/30);
  c.beginPath();world.border.forEach(([x,z])=>c.lineTo(x,z));c.closePath();
  c.strokeStyle='#abc2c2';c.lineWidth=32;c.stroke();
  for(const kind of ['water','roads']){
   c.beginPath();
   for(const tile of world.index.values())for(const l of tile[kind]){
    if(kind==='roads'&&l.w<9)continue;
    c.moveTo(l.x,l.z);c.lineTo(l.x+l.ux*l.len,l.z+l.uz*l.len);
   }
   c.strokeStyle=kind==='water'?'#4095bc':'#bddaca63';c.lineWidth=kind==='water'?115:21;c.stroke();
  }
  c.beginPath();world.metro.forEach(o=>c.lineTo(o.x,o.z));c.strokeStyle='#f9bb66';c.lineWidth=65;c.stroke();
  return layer;
 }
 function atlas(){
  const regional=region&&expedition;
  el('fieldView').innerHTML='<div id="atlas"><canvas id="chart" width="1000" height="1000"></canvas><aside><small>TSA　/　01</small><h2>松山機場</h2><b>'+Math.round(hypot(player.x-target.x,player.z-target.z))+' m</b><p>直線距離<br>北方朝上</p>'+
   (expedition?'<button id="scale">'+(region?'查看周邊':'全市地形')+'</button><p>© OpenStreetMap contributors</p>':'<p>松山街區<br>遊戲化地圖</p>')+
   (regional?'<div class="legend"><span>河道</span><span>捷運</span><span>直線方位</span></div><small id="source">produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</small>':'')+'</aside></div>';
  if(expedition)el('scale').onclick=()=>{region=!region;atlas()};
  const c=/** @type {HTMLCanvasElement} */(el('chart')).getContext('2d');
  if(!regional){drawMap(true);c.drawImage(/** @type {HTMLCanvasElement} */($('map')),0,0,1000,1000);drawMap();return;}
  if(!relief.src){
   relief.onload=()=>{base=null;if(mode===2&&region)atlas()};
   relief.onerror=()=>{if(mode===2&&region)el('source').textContent='地形載入失敗，目前顯示路網'};
   relief.src='./assets/taipei/relief.webp';
  }
  base??=buildBase(expedition.map);
  c.drawImage(base,0,0);
  c.font='bold 23px sans-serif';c.lineWidth=5;c.strokeStyle='#10272e';
  function label(x,z,text,fill){
   const u=500+x/30,v=(17500-z)/30;
   c.fillStyle=fill;c.beginPath();c.arc(u,v,9,0,Math.PI*2);c.stroke();c.fill();
   c.strokeText(text,u+17,v+7);c.fillText(text,u+17,v+7);
  }
  const x=500+player.x/30,y=(17500-player.z)/30;
  c.strokeStyle='#fff';c.setLineDash([10,10]);c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(500,17500/30);c.stroke();
  c.setLineDash([]);c.strokeStyle='#0a1b21';c.lineWidth=5;
  c.fillStyle='#f5bb6a';
  for(const o of expedition.map.metro)c.fillRect(497+o.x/30,(17500-o.z)/30-3,6,6);
  label(0,0,'松山機場','#ffcd80');label(player.x,player.z,'目前位置','#80ffe3');
  c.fillStyle='white';c.fillRect(45,944,100,4);c.fillText('3 km',45,932);c.fillText('↑ N',45,60);
 }
 dialog.onclick=e=>{
  const b=/** @type {Element} */(e.target).closest('[data-page],[data-item],[data-filter]');
  if(!b)return;
  if(b.hasAttribute('data-page'))show(Number(b.getAttribute('data-page')));
  else if(b.hasAttribute('data-filter')){
   filter=b.getAttribute('data-filter');choice=filter==='全部'?0:gear.findIndex(g=>g[2]===filter);bag();
  }else{
   const i=Number(b.getAttribute('data-item'));
   if(mode===0)use(i);else select(i);
  }
 };
 dialog.oncancel=e=>{e.preventDefault();close()};
 window.addEventListener('keydown',e=>{
  const key=e.key.toUpperCase(),tab=['TAB','B','M'].indexOf(key);
  if(realmPanelOpen)return;
  if(e.altKey||e.metaKey||e.ctrlKey){if(mode>=0)e.stopImmediatePropagation();return;}
  if(mode<0&&(state!=='play'||tab<0))return;
  e.stopImmediatePropagation();
  if(e.repeat){if(tab>=0)e.preventDefault();return;}
  if(tab>=0){e.preventDefault();if(mode===tab)close();else show(tab)}
  else if(key==='ESCAPE'){e.preventDefault();close()}
  else if(mode===0){
   e.preventDefault();
   if(key==='ENTER')use(choice);
   else if(key.startsWith('ARROW'))select((choice+(['ARROWUP','ARROWLEFT'].includes(key)?sectors-1:1))%sectors);
   else if(key.length===1&&hot.includes(key))use(hot.indexOf(key));
  }
 },true);
 document.querySelectorAll('#fieldBar button').forEach((b,i)=>b.addEventListener('click',()=>show(i)));
 document.querySelectorAll('#belt button').forEach((b,i)=>b.addEventListener('click',()=>{if(state==='play')use(i)}));
 const buttons=Array.from(document.querySelectorAll('#belt button'));
 function symbol(b,k){
  if(icons[k])b.style.setProperty('--symbol','url("data:image/svg+xml,'+encodeURIComponent(svg(k).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="white" stroke-width="1.7"'))+'")');
 }
 for(const b of document.querySelectorAll('#touchbtn button'))symbol(b,b.getAttribute('data-act'));
 let driving=false;
 function refresh(){
  buttons.forEach((b,i)=>b.classList.toggle('on',i===player.weapon-1));
  const elite=enemies.find(e=>!e.dead&&e.type==='husk'&&hypot(e.x-player.x,e.z-player.z)<28&&clearLine(player.x,player.z,e.x,e.z));
  el('elite').hidden=!elite||!!riding||!!expedition?.trip;
  if(elite){
   el('elite').querySelector('i').style.width=clamp(elite.hp/104*100,0,100)+'%';
   el('elite').querySelector('span').textContent=Math.ceil(elite.hp)+' / 104';
  }
  if(driving!==!!riding){
   driving=!!riding;
   symbol(document.querySelector('[data-act=fire]'),driving?'pedal':'fire');
   symbol(document.querySelector('[data-act=sprint]'),driving?'brake':'sprint');
  }
  if(riding){
   const angle=Math.atan2(target.x-player.x,target.z-player.z)-player.yaw;
   el('navDrive').querySelector('i').style.transform='rotate('+(angle-Math.PI/2)+'rad)';
   el('navDrive').querySelector('span').textContent='機場方位　'+Math.round(hypot(target.x-player.x,target.z-player.z))+' m';
  }
  const melee=player.weapon!==1&&!riding&&!inWater();
  const aim=document.querySelector('[data-act=aim] span');
  aim.textContent=melee?'重擊':'瞄準';
  document.querySelector('[data-act=jump]').textContent=melee?'閃避':'跳躍';
  el('belt').hidden=!!riding||!!expedition?.trip||inWater();
  const aimButton=document.querySelector('[data-act=aim]');
  aimButton.setAttribute('aria-label',melee?'蓄力重擊':'瞄準');
  const med=document.querySelector('[data-act=heal]');
  med.setAttribute('data-count',String(player.med));
  med.setAttribute('aria-label','治療，剩餘 '+player.med);
  el('gauge').style.setProperty('--gauge',Math.min(100,riding?Math.abs(riding.speed)*3.6/1.6:0)+'%');
 }
 Object.assign(window,{fieldHUD:{refresh}});
})();
