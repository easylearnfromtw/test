
(function(){
'use strict';
const CFG={client:'or-sport',orchidUrl:'https://claude.ai/artifact/PqvFwuye6vSCpFXdja3WXH',admins:['VOB3ZWYzfxvH7QEbDNTYPL9WGBdyXYHU2biFIzbNLaE'],autoReload:false};
const $=id=>document.getElementById(id);
const account=$('orchidAccount'),panel=$('orchidPanel'),label=$('orchidAccountLabel'),actions=$('orchidActions'),status=$('orchidStatus');
let me=null,error='';
function eligible(c){return c&&typeof c.sub==='string'&&c.aud===CFG.client&&Number(c.exp)>Date.now()/1000?c:null}
function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b}
function close(){if(panel.open)panel.close()}
function render(){
  const api=window.ORCHID;
  label.textContent=me?String(me.name||'玩家'):'ORCH-ID 登入';
  $('orchidAccountSub').textContent=me?'已連結帳號':'訪客模式';
  $('orchidTitle').textContent=me?'歡迎回來，'+String(me.name||'玩家'):'你的運動旅程';
  $('orchidDesc').textContent=me?'你的 ORCH-ID 已連結。繼續探索運動城市，或返回 ORCHID。':'使用 ORCH-ID 連結你的玩家身分，或不登入直接開始遊玩。';
  $('orchidInfo').hidden=!me;
  $('orchidID').textContent=me?String(me.oid||''):'';
  $('orchidLevel').textContent=me?'Lv.'+(Number(me.lv)||0):'';
  actions.replaceChildren();
  if(api){
    try{
      if(me){actions.append(api.backButton(CFG));}
      else{actions.append(api.button({...CFG,label:'使用 ORCHID 登入'}));}
    }catch(e){error='暫時無法連結 ORCHID，仍可直接遊玩。'}
  }
  actions.append(button(me?'繼續遊玩':'以訪客身分繼續',close));
  if(me&&api){const out=button('登出 ORCH-ID',()=>{api.signOut();me=null;error='已登出，可繼續訪客遊玩。';render()});out.className='orchidLogout';actions.append(out)}
  status.textContent=error;status.hidden=!error;
  account.setAttribute('aria-label',me?'ORCH-ID 帳號：'+String(me.name||'玩家'):'ORCH-ID 登入（選填）');
}
function startGame(c){me=eligible(c);render()}
account.addEventListener('click',()=>{if(window.ORCHID)me=eligible(ORCHID.current());render();if(!panel.open)panel.showModal()});
$('orchidClose').addEventListener('click',close);
panel.addEventListener('close',()=>account.focus({preventScroll:true}));
panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
if(!window.ORCHID){error='帳號服務暫時無法使用，不影響訪客遊玩。';startGame(null);return}
$('orchidAccountIcon').src=ORCHID.logo;$('orchidBrand').src=ORCHID.logo;
ORCHID.onChange(c=>{error='';startGame(c)});
(async()=>{
  try{const c=await ORCHID.init(CFG);startGame(c);}
  catch(e){error=String(e&&e.message||'登入失敗，請稍後重試');startGame(ORCHID.current());}
})();
})();
