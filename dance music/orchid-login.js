/* ORトウオン — ORCH-ID entry gate. Local game progress is left intact. */
(()=>{
'use strict';
const CFG=Object.freeze({client:'music-dance',orchidUrl:'https://claude.ai/artifact/PqvFwuye6vSCpFXdja3WXH',admins:['VOB3ZWYzfxvH7QEbDNTYPL9WGBdyXYHU2biFIzbNLaE']});
const root=document.documentElement;
root.classList.add('orchid-auth-pending');
const css=document.createElement('style');
css.textContent=`
html.orchid-auth-pending main,html.orchid-auth-pending #orchid-welcome,html.orchid-auth-pending #game,html.orchid-auth-pending dialog{visibility:hidden!important;pointer-events:none!important}
html.orchid-auth-pending{overflow:hidden}
#orchid-auth-gate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;overflow:auto;background:radial-gradient(ellipse at 22% 12%,#e7ddfa,transparent 55%),radial-gradient(ellipse at 80% 90%,#f8e1e9,transparent 60%),#f4f1f8;color:#30263c;font:16px/1.55 system-ui,-apple-system,sans-serif}
#orchid-auth-gate[hidden]{display:none!important}
#orchid-auth-gate .oa-card{width:min(100%,380px);box-sizing:border-box;background:#ffffffb8;border:1px solid white;border-radius:30px;padding:30px 22px;text-align:center;box-shadow:0 24px 80px #51406b24;backdrop-filter:blur(24px)}
#orchid-auth-gate img.oa-logo{display:block;width:min(230px,100%);height:auto;margin:0 auto 14px}
#orchid-auth-gate h1{font-size:25px;margin:0 0 8px;color:inherit}
#orchid-auth-gate p{margin:8px 0 18px;color:#685d73}
#orchid-auth-gate a{color:#58436e}
#orchid-auth-gate .oa-error{color:#a92549;min-height:1.5em;font-size:14px;overflow-wrap:anywhere}
#orchid-auth-gate .oa-retry,#orchid-account button{border:1px solid #c8bdd4;background:#ffffffc9;color:#3d3150;border-radius:999px;padding:8px 14px;font:600 13px system-ui;cursor:pointer}
#orchid-account{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:8px 14px;color:inherit;font:600 12px/1.4 system-ui}
#orchid-account .oa-name{max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#orchid-account a{font-size:12px;color:inherit;text-decoration:underline}
`;
document.head.append(css);
const gate=document.createElement('section');
gate.id='orchid-auth-gate';gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');gate.setAttribute('aria-labelledby','oa-heading');
gate.innerHTML='<div class="oa-card"><img class="oa-logo" src="orchid-logo.webp" alt="ORトウオン"><h1 id="oa-heading">歡迎來到節奏舞台</h1><p>使用 ORCH-ID 登入，開始你的音樂旅程。</p><div id="oa-slot" aria-live="polite">正在確認登入狀態…</div><p class="oa-error" role="alert"></p><small><a href="privacy.html" target="_blank" rel="noopener noreferrer">隱私權與 Cookie 政策</a></small></div>';
document.body.append(gate);
const slot=gate.querySelector('#oa-slot'),error=gate.querySelector('.oa-error');
const account=document.createElement('div');account.id='orchid-account';account.hidden=true;
const header=document.querySelector('main > header');if(header)header.after(account);else document.querySelector('main')?.prepend(account);
let resolveReady;
window.orchidAuthReady=new Promise(resolve=>{resolveReady=resolve});
window.orchidAccount=null;
let started=false,busy=false;
function valid(me){return !!(me&&typeof me.sub==='string'&&me.sub&&me.aud===CFG.client&&Number(me.exp)>Date.now()/1000)}
function showLogin(message=''){
 window.orchidAccount=null;root.classList.add('orchid-auth-pending');gate.hidden=false;account.hidden=true;
 error.textContent=message;slot.replaceChildren();
 if(window.ORCHID){const button=ORCHID.button(CFG);button.target='_self';slot.append(button);button.focus({preventScroll:true})}
 else{const retry=document.createElement('button');retry.className='oa-retry';retry.textContent='重新載入';retry.onclick=()=>location.reload();slot.append(retry)}
}
function startGame(me){
 if(!valid(me)){showLogin('登入已過期或不是此作品的憑證，請重新登入。');return}
 window.orchidAccount=Object.freeze({name:String(me.name||'玩家'),oid:String(me.oid||''),sub:me.sub,lv:Math.max(0,Number(me.lv)||0)});
 account.replaceChildren();
 const name=document.createElement('span');name.className='oa-name';name.textContent=window.orchidAccount.name;
 const meta=document.createElement('span');meta.textContent='ORCH-ID '+window.orchidAccount.oid+' · Lv.'+window.orchidAccount.lv;
 const back=ORCHID.backButton(CFG);back.removeAttribute('style');back.querySelector('img')?.remove();back.textContent='回到 ORCHID';back.target='_self';
 const out=document.createElement('button');out.type='button';out.textContent='登出';out.onclick=()=>{ORCHID.signOut();location.reload()};
 account.append(name,meta,back,out);account.hidden=false;
 gate.hidden=true;root.classList.remove('orchid-auth-pending');if(!started){started=true;resolveReady(me)}
}
async function init(){
 if(busy)return;busy=true;
 try{
  if(!window.ORCHID)throw Error('登入元件載入失敗，請重新載入。');
  const cached=ORCHID.current();if(cached&&!valid(cached))ORCHID.signOut();
  const me=await ORCHID.init(CFG);
  if(valid(me))startGame(me);else showLogin(me?'登入已過期，請重新登入。':'');
 }catch(e){const cached=window.ORCHID?.current();if(valid(cached)){startGame(cached)}else showLogin(e?.message||'登入失敗，請重新試一次。')}
 finally{busy=false}
}
window.addEventListener('keydown',e=>{if(root.classList.contains('orchid-auth-pending')&&!gate.contains(e.target)){e.stopImmediatePropagation();e.preventDefault()}},true);
if(window.ORCHID)ORCHID.onChange(me=>{if(valid(me)){if(started&&window.orchidAccount?.sub!==me.sub)location.reload();else startGame(me)}else if(started)location.reload();else showLogin()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
setInterval(()=>{if(started&&!valid(window.ORCHID?.current()))location.reload()},30000);
init();
})();
