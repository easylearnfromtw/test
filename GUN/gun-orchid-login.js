/* GUN / ORCH-ID v3 integration. Local single-player identity, not server authorization. */
(function () {
  'use strict';
  const CFG = {
    client: 'gun',
    orchidUrl: 'https://claude.ai/artifact/PqvFwuye6vSCpFXdja3WXH',
    admins: ['VOB3ZWYzfxvH7QEbDNTYPL9WGBdyXYHU2biFIzbNLaE']
  };
  const params = new URLSearchParams(location.search);
  const preview = (params.get('viewmodel') === 'or-sport' && parent !== window) || /^[a-z]+$/.test(params.get('qa') || '');
  let me = null;
  window.gunSaveKey = () => me ? 'exodus-v1.orchid.' + me.sub : 'exodus-v1';
  if (preview) return;
  const menu = document.getElementById('menu');
  const gate = document.createElement('section');
  gate.id = 'gun-orchid-gate';
  gate.setAttribute('aria-label','ORCH-ID 登入');
  gate.innerHTML = '<div class="gun-auth-card"><div class="gun-auth-kicker">ORCH-ID / GUN</div><h2>灰城撤離</h2><p>使用蘭亭通行證，載入你的專屬遊戲進度。</p><div id="gun-auth-actions"></div><p id="gun-auth-error" role="status" aria-live="polite">正在驗證身分…</p></div>';
  document.body.append(gate);
  menu.inert = true;
  const account = document.createElement('div');
  account.id = 'gun-orchid-account';
  account.hidden = true;
  menu.append(account);
  const actions = gate.querySelector('#gun-auth-actions');
  const error = gate.querySelector('#gun-auth-error');
  const isValid = c => c && c.aud === CFG.client && typeof c.sub === 'string' && c.sub && c.exp > Date.now()/1000;
  function refreshSave() {
    const b = document.getElementById('continue');
    try { b.style.display = localStorage.getItem(window.gunSaveKey()) ? 'block' : 'none'; }
    catch (_) { b.style.display = 'none'; }
  }
  function startGame(c) {
    me = c;
    window.gunOrchidPlayer = c;
    gate.hidden = true;
    menu.inert = false;
    refreshSave();
    account.replaceChildren();
    const name = document.createElement('span');
    name.textContent = c.name + ' · ' + c.oid;
    const back = ORCHID.backButton(CFG);
    back.target = '_self';
    const out = document.createElement('button');
    out.type = 'button'; out.textContent = '登出';
    out.onclick = () => { ORCHID.signOut(); location.reload(); };
    account.append(name,back,out);
    account.hidden = false;
  }
  function showLogin(message) {
    me = null;
    actions.replaceChildren();
    error.textContent = message || '';
    const signIn = ORCHID.button(CFG);
    signIn.target = '_self';
    actions.append(signIn);
    const guest = document.createElement('button');
    guest.type = 'button'; guest.textContent = '訪客遊玩';
    guest.onclick = () => {
      me = null; window.gunOrchidPlayer = null;
      gate.hidden = true; menu.inert = false;
      refreshSave(); account.replaceChildren();
      const label = document.createElement('span'); label.textContent = '訪客 · 本機存檔';
      const login = ORCHID.button(CFG); login.target = '_self';
      account.append(label,login); account.hidden = false;
    };
    actions.append(guest);
  }
  (async () => {
    try {
      const player = await ORCHID.init(CFG);
      isValid(player) ? startGame(player) : showLogin(player ? '請重新登入 GUN。' : '');
    } catch (e) {
      showLogin(e.message || '登入失敗，請重試。');
    }
  })();
})();
