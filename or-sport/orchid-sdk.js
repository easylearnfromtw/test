/*! ORCH-ID SDK v3.2 · ORCHID 蘭亭 · 一鍵登入、成就、遊玩時間（ES256 自我認證，不需後端） */
(function (g) {
  'use strict';
  var enc = new TextEncoder(), dec = new TextDecoder(), KEY = 'orchid.session';
  function b2(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
  function u2(b) { b = new Uint8Array(b); var s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function thumb(j) { return crypto.subtle.digest('SHA-256', enc.encode('{"crv":"' + j.crv + '","kty":"' + j.kty + '","x":"' + j.x + '","y":"' + j.y + '"}')).then(u2); }
  function oid(sub) { var b = b2(sub), A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', acc = 0, bits = 0, o = ''; for (var i = 0; i < 5; i++) { acc = (acc << 8) | b[i]; bits += 8; while (bits >= 5) { bits -= 5; o += A[(acc >>> bits) & 31]; acc &= (1 << bits) - 1; } } return 'OR-' + o.slice(0, 4) + '-' + o.slice(4, 8); }
  var B32 = 'abcdefghijklmnopqrstuvwxyz234567';
  function tob32(str) { var b = enc.encode(str), o = '', acc = 0, bits = 0; for (var i = 0; i < b.length; i++) { acc = (acc << 8) | b[i]; bits += 8; while (bits >= 5) { bits -= 5; o += B32[(acc >>> bits) & 31]; acc &= (1 << bits) - 1; } } if (bits) o += B32[(acc << (5 - bits)) & 31]; return o; }
  var CAT = 'data:image/png;base64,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';
  function unb32(s) { var out = [], acc = 0, bits = 0; for (var i = 0; i < s.length; i++) { var v = B32.indexOf(s[i]); if (v < 0) throw new Error('登入憑證格式不對'); acc = (acc << 5) | v; bits += 5; if (bits >= 8) { bits -= 8; out.push((acc >>> bits) & 255); acc &= (1 << bits) - 1; } } return dec.decode(new Uint8Array(out)); }
  async function verify(token, opt) {
    opt = opt || {};
    var p = String(token).trim().split('.');
    if (p.length !== 3) throw new Error('登入憑證格式不對');
    var H, P;
    try { H = JSON.parse(dec.decode(b2(p[0]))); P = JSON.parse(dec.decode(b2(p[1]))); } catch (e) { throw new Error('登入憑證無法解析'); }
    if (H.alg !== 'ES256' || !H.jwk) throw new Error('不支援的簽章');
    var jwk = { kty: H.jwk.kty, crv: H.jwk.crv, x: H.jwk.x, y: H.jwk.y };
    var key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b2(p[2]), enc.encode(p[0] + '.' + p[1]))) throw new Error('簽章不符');
    if (await thumb(jwk) !== P.sub) throw new Error('身分指紋不符');
    if (oid(P.sub) !== P.oid) throw new Error('ORCH-ID 不符');
    if (!(P.exp > Date.now() / 1000)) throw new Error('登入憑證已過期，請回 ORCHID 再進一次');
    if (opt.client && P.aud !== opt.client) throw new Error('這份登入憑證不是給這個作品的');
    /* 「管理員」稱號只有 ORCHID 公布的管理員身分指紋才能使用，其他人自己簽出來的一律拿掉 */
    if (P.title === '管理員' && !(Array.isArray(opt.admins) && opt.admins.indexOf(P.sub) >= 0)) P.title = '';
    if (typeof P.name !== 'string') P.name = '玩家'; P.name = P.name.slice(0, 24);
    var seen = [];
    try { seen = JSON.parse(localStorage.getItem('orchid.jti') || '[]'); } catch (e) {}
    if (seen.indexOf(P.jti) >= 0) throw new Error('這份登入憑證已經用過');
    seen.push(P.jti);
    try { localStorage.setItem('orchid.jti', JSON.stringify(seen.slice(-50))); } catch (e) {}
    await takeHome(P.hc, opt); delete P.hc;
    return P;
  }
  /* ORCHID 網址自動更新：管理員在 ORCHID 後台改網址時會簽一張「網址證明」，玩家下次從 ORCHID 進來就帶過來。
     只接受 opt.admins 裡的管理員簽的證明，別人偽造的一律忽略；沒有證明時用 opt.orchidUrl。 */
  var HOME = 'orchid.home', URLOK = /^https:\/\/[^\s"'<>`]+$/;
  function homeOf(opt) { try { var h = JSON.parse(localStorage.getItem(HOME)); if (h && typeof h.home === 'string' && URLOK.test(h.home)) return h.home; } catch (e) {} return (opt && opt.orchidUrl) || ''; }
  async function takeHome(hc, opt) {
    try {
      if (!hc || !opt || !Array.isArray(opt.admins) || !opt.admins.length) return;
      var p = String(hc).split('.'); if (p.length !== 3) return;
      var H = JSON.parse(dec.decode(b2(p[0]))), P = JSON.parse(dec.decode(b2(p[1])));
      if (H.alg !== 'ES256' || !H.jwk || P.typ !== 'orchid-home') return;
      var jwk = { kty: H.jwk.kty, crv: H.jwk.crv, x: H.jwk.x, y: H.jwk.y };
      if (opt.admins.indexOf(await thumb(jwk)) < 0) return;
      var key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, b2(p[2]), enc.encode(p[0] + '.' + p[1]))) return;
      if (typeof P.home !== 'string' || P.home.length > 300 || !URLOK.test(P.home)) return;
      var old = null; try { old = JSON.parse(localStorage.getItem(HOME)); } catch (e) {}
      if (old && +old.iat >= +P.iat) return;
      localStorage.setItem(HOME, JSON.stringify({ home: P.home.split('#')[0], iat: +P.iat || 0 }));
    } catch (e) {}
  }
  function loginUrl(opt) {
    opt = opt || {};
    var base = homeOf(opt);
    if (!/^https:\/\//.test(base)) throw new Error('請設定 orchidUrl（ORCHID 蘭亭網址）');
    if (!/^[a-z0-9-]{1,60}$/.test(opt.client || '')) throw new Error('client 只能用小寫英文、數字與連字號');
    return base.split('#')[0] + '#login-' + opt.client;
  }
  function takeHash() {
    var h = location.hash, m = h.match(/^#orchid-([a-z2-7]+)$/), t = null;
    if (m) t = unb32(m[1]);
    else { m = h.match(/orchid_token=([\w.-]+)/); if (m) t = m[1]; }
    if (t) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } }
    return t;
  }
  function fromHash(opt) { var t = takeHash(); return t ? verify(t, opt) : null; }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} LAST = skey(); }
  function current() { try { var c = JSON.parse(localStorage.getItem(KEY)); return c && c.sub ? c : null; } catch (e) { return null; } }
  function signOut() { try { localStorage.removeItem(KEY); } catch (e) {} LAST = skey(); }
  /* 跨分頁同步：玩家在 ORCHID 登入後會開新分頁回到遊戲；原本開著的遊戲分頁回到前景時，也會自動變成已登入。
     有 onChange 就交給遊戲處理；沒有的話（且 init 沒關掉 autoReload）就重新整理這一頁。 */
  function skey() { var c = current(); return c ? c.sub + '|' + (c.jti || '') : ''; }
  var LAST = skey(), HANDLERS = [], AUTO = false, WATCH = false;
  function check() { var k = skey(); if (k === LAST) return; LAST = k; var c = current();
    if (HANDLERS.length) { for (var i = 0; i < HANDLERS.length; i++) { try { HANDLERS[i](c); } catch (e) {} } }
    else if (AUTO) { try { location.reload(); } catch (e) {} } }
  function watch() { if (WATCH) return; WATCH = true;
    addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) check(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
    addEventListener('focus', check); addEventListener('pageshow', check); }
  /* 每次進站呼叫：從 ORCHID 回來的會自動登入並記住，否則回傳之前記住的玩家（沒有就是 null） */
  var CLIENT = '', t0 = 0, acc = 0;
  function playKey(c) { return 'orchid.play.' + (c && c.jti || ''); }
  function tick() { if (!t0) return; acc += (Date.now() - t0) / 60000; t0 = document.hidden ? 0 : Date.now(); var c = current(); if (c) try { localStorage.setItem(playKey(c), String(Math.round((+localStorage.getItem(playKey(c)) || 0) + acc))); acc = 0; } catch (e) {} }
  function startClock() { t0 = Date.now(); document.addEventListener('visibilitychange', function () { if (document.hidden) tick(); else t0 = Date.now(); }); setInterval(tick, 60000); }
  async function init(opt) { opt = opt || {}; CLIENT = opt.client || CLIENT; AUTO = opt.autoReload !== false; watch(); var t = takeHash(), c; if (t) { c = await verify(t, opt); save(c); } else c = current(); if (c && !t0) startClock(); return c; }
  function achKey(c) { return 'orchid.ach.' + (c && c.sub || ''); }
  function achList(c) { try { return JSON.parse(localStorage.getItem(achKey(c)) || '[]'); } catch (e) { return []; } }
  /* 解鎖成就：玩家回到 ORCHID 時同步 */
  function achieve(id) { var c = current(); if (!c || !/^[a-z0-9_-]{1,24}$/.test(id)) return false; if ((c.ach || []).indexOf(id) >= 0) return false; var L = achList(c); if (L.indexOf(id) >= 0) return false; L.push(id); try { localStorage.setItem(achKey(c), JSON.stringify(L.slice(-100))); } catch (e) {} return true; }
  function unlocked() { var c = current(); return c ? (c.ach || []).concat(achList(c)) : []; }
  function syncUrl(opt) { opt = opt || {}; tick(); var c = current(), base = String(homeOf(opt)).split('#')[0]; if (!/^https:\/\//.test(base)) throw new Error('請設定 orchidUrl'); if (!c) return base; var m = +localStorage.getItem(playKey(c)) || 0; return base + '#ach-' + (opt.client || CLIENT || c.aud) + '-' + tob32(JSON.stringify({ j: c.jti, a: achList(c), m: Math.round(m) })); }
  function onChange(cb) { if (typeof cb === 'function') HANDLERS.push(cb); watch(); }
  function signIn(opt) { var u = loginUrl(opt), w = null; try { w = window.open(u, '_blank', 'noopener'); } catch (e) {} if (!w) location.assign(u); }
  /* 霧面玻璃「ORCHID 登入」按鈕：一般網頁與 Claude artifact 都適用 */
  function button(opt) {
    opt = opt || {};
    var a = document.createElement('a');
    a.href = loginUrl(opt); a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', 'ORCHID 登入');
    a.setAttribute('style', 'display:inline-flex;align-items:center;justify-content:center;gap:10px;height:54px;padding:0 24px 0 8px;border-radius:999px;text-decoration:none;color:#1d1b24;font:700 17px/1 -apple-system,BlinkMacSystemFont,"Nunito","PingFang TC",system-ui,sans-serif;letter-spacing:.01em;background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(255,255,255,.5));-webkit-backdrop-filter:blur(22px) saturate(180%);backdrop-filter:blur(22px) saturate(180%);border:1px solid rgba(255,255,255,.9);box-shadow:inset 0 1px 0 #fff,0 0 0 .5px rgba(30,30,60,.1),0 14px 34px -14px rgba(30,30,60,.35);transition:transform .25s cubic-bezier(.22,1.4,.36,1)');
    a.innerHTML = '<img alt="" src="' + CAT + '" style="width:38px;height:38px;border-radius:50%;background:#fff;object-fit:contain;box-shadow:0 0 0 .5px rgba(30,30,60,.12)">' + (opt.label || 'ORCHID 登入');
    a.addEventListener('pointerdown', function () { a.style.transform = 'scale(.96)'; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { a.addEventListener(n, function () { a.style.transform = ''; }); });
    return a;
  }
  /* 「回到 ORCHID」玻璃按鈕：按下時同步成就與遊玩時間 */
  function backButton(opt) { opt = opt || {}; var a = button({ client: opt.client || CLIENT || 'x', orchidUrl: opt.orchidUrl, label: opt.label || '回到 ORCHID' }); a.setAttribute('aria-label', '回到 ORCHID'); a.addEventListener('click', function () { try { a.href = syncUrl(opt); } catch (e) {} }); try { a.href = syncUrl(opt); } catch (e) {} return a; }
  function link(opt) { return Promise.reject(new Error('綁定 ' + ((opt && opt.provider) || '') + ' 帳號即將開放')); }
  g.ORCHID = { init: init, button: button, backButton: backButton, signIn: signIn, loginUrl: loginUrl, onChange: onChange, verify: verify, fromHash: fromHash, oid: oid, save: save, current: current, signOut: signOut, achieve: achieve, unlocked: unlocked, syncUrl: syncUrl, link: link, logo: CAT, home: homeOf, version: '3.2' };
})(window);
