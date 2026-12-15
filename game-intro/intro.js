// Shared, inline brand film. Keep the game's CSS and dialog handlers separate.
(() => {
  const script = document.currentScript;
  const source = new URL('orcild.mp4', script.src).href;
  let current;
  const autoplayOnly = script.hasAttribute('data-autoplay-only');
  const videoOnly = script.hasAttribute('data-video-only');
  function play({ muted = false } = {}) {
    if (current) return current;
    let resolve;
    const done = current = new Promise(complete => { resolve = complete });
    const host = document.createElement('div');
    host.id = 'orchid-intro';
    const root = host.attachShadow({mode: 'open'});
    const fallbackLogo = script.dataset.fallbackLogo;
    const guaranteedIntro = autoplayOnly && !!fallbackLogo;
    root.innerHTML = `
      <style>
        dialog { position:fixed; inset:0; margin:0; padding:0; border:0; overflow:hidden;
          width:100%; height:100%; max-width:none; max-height:none; background:#090909;
          color:white; touch-action:none; -webkit-user-select:none; user-select:none }
        dialog::backdrop { background:#090909 }
        dialog.leaving::backdrop { background:transparent }
        video { width:100%; height:100%; object-fit:cover; display:block; pointer-events:none }
        @media (max-aspect-ratio: 2/5), (min-aspect-ratio: 5/2) { video { object-fit:contain } }
        button { position:absolute; bottom:max(18px,env(safe-area-inset-bottom)); border-radius:30px;
          padding:0 17px; height:42px; background:rgba(30,30,30,.52); color:white;
          font:600 14px system-ui; border:1px solid #ffffff59; cursor:pointer;
          -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px) }
        #sound { left:max(18px,env(safe-area-inset-left)) }
        #skip { right:max(18px,env(safe-area-inset-right)); z-index:3 }
        .welcome {position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:20px;background:radial-gradient(ellipse at 50% 46%,#453a4b 0%,#18161d 42%,#090909 76%);pointer-events:none;z-index:1}
        .welcome[hidden] {display:none}
        .welcome img {width:min(68vw,390px);max-height:35vh;object-fit:contain;border-radius:16px;animation:brandReveal 3s cubic-bezier(.18,.7,.24,1) both}
        .welcome span {font:600 12px system-ui;letter-spacing:.32em;color:#ded3df;animation:brandCaption 3s ease both}
        @keyframes brandReveal {0%{opacity:0;transform:scale(.92) translateY(12px)}18%,70%{opacity:1;transform:scale(1) translateY(0)}100%{opacity:1;transform:scale(1.035)}}
        @keyframes brandCaption {0%,12%{opacity:0;transform:translateY(8px)}35%,100%{opacity:1;transform:translateY(0)}}
        @media(prefers-reduced-motion:reduce){.welcome img,.welcome span{animation:none}}
      </style>
      <dialog aria-label="ORCHID 片頭">
        <video playsinline webkit-playsinline preload="auto" disablepictureinpicture aria-label="ORCHID 標誌"></video>
        ${guaranteedIntro ? '<div class="welcome" role="img" aria-label="ORCHID 歡迎動畫"><img alt="ORトウオン"><span>ORCHID · WELCOME</span></div>' : ''}
        ${autoplayOnly ? '' : '<button id="sound" hidden>開啟聲音</button>'}
        <button id="skip" part="skip">略過</button>
      </dialog>`;
    const dialog = root.querySelector('dialog'), film = root.querySelector('video');
    const sound = root.getElementById('sound');
    const welcome = root.querySelector('.welcome');
    if (welcome) welcome.querySelector('img').src = new URL(fallbackLogo, document.baseURI).href;
    document.body.prepend(host);
    let fallbackTimer, firstFrameTimer, fallbackActive = false;
    let leaving = false;
    let animations = [];
    function finish(event) {
      if (current !== done || leaving) return;
      leaving = true;
      clearTimeout(limit); clearTimeout(fallbackTimer); clearTimeout(firstFrameTimer);
      film.onplaying = null;
      film.pause();
      if (script.dataset.exit !== 'push-up' || event?.type === 'error' ||
          !dialog.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cleanup();
        return;
      }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', slideUp, {once:true});
      } else {
        slideUp();
      }
    }
    function slideUp() {
      if (current !== done) return;
      const layers = document.querySelectorAll(script.dataset.slideIn || 'main');
      if (!layers.length) return cleanup();
      // Use the same viewport distance and timeline so the two edges stay together.
      const height = dialog.getBoundingClientRect().height;
      const timing = {duration:620, easing:'cubic-bezier(.65,0,.22,1)', fill:'both'};
      dialog.classList.add('leaving');
      animations = [
        dialog.animate({transform:['translateY(0)', 'translateY(-' + height + 'px)']}, timing),
        ...Array.from(layers, layer => layer.animate({
          transform:['translateY(' + (height - 1) + 'px)', 'translateY(0)']
        }, timing))
      ];
      Promise.all(animations.map(animation => animation.finished)).then(cleanup, cleanup);
    }
    function cleanup() {
      if (current !== done) return;
      current = null;
      clearTimeout(limit); clearTimeout(fallbackTimer); clearTimeout(firstFrameTimer);
      animations.forEach(animation => animation.cancel());
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('pagehide', cleanup);
      film.pause();
      dialog.close();
      host.remove();
      resolve();
    }
    function key(event) {
      if (event.key === 'Escape') finish();
      event.stopImmediatePropagation();
    }
    let limit = setTimeout(finish, 9500);
    function fallback() {
      if (current !== done || leaving || fallbackActive) return;
      if (!guaranteedIntro) { finish({type:'error'}); return; }
      fallbackActive = true;
      clearTimeout(limit); clearTimeout(firstFrameTimer);
      film.pause(); welcome.hidden = false;
      fallbackTimer = setTimeout(finish, 3000);
    }
    function revealFilm() {
      if (current !== done || leaving || fallbackActive) return;
      clearTimeout(firstFrameTimer);
      if (welcome) welcome.hidden = true;
    }
    film.onplaying = () => {
      if (fallbackActive || leaving) return;
      clearTimeout(limit);
      limit = setTimeout(finish, 6500);
      if (!welcome) return;
      if (typeof film.requestVideoFrameCallback === 'function') {
        film.requestVideoFrameCallback(revealFilm);
      } else if (film.readyState >= 2) revealFilm();
    };
    film.ontimeupdate = () => {
      if (welcome && film.currentTime > .04 && film.readyState >= 2) revealFilm();
    };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pagehide', cleanup);
    film.onended = event => { if (!fallbackActive) { if (welcome && !welcome.hidden) fallback(); else finish(event); } };
    film.onerror = event => { if (guaranteedIntro) fallback(); else finish(event); };
    const skip = root.getElementById('skip');
    if (script.dataset.skipLabel) skip.textContent = script.dataset.skipLabel;
    skip.onclick = finish;
    dialog.oncancel = event => {
      event.preventDefault();
      finish(event);
    };
    if (sound) sound.onclick = () => {
      film.muted = muted;
      sound.hidden = true;
      film.play().catch(finish);
    };
    dialog.showModal();
    film.muted = videoOnly || guaranteedIntro || muted;
    if (videoOnly) {film.defaultMuted=true;film.setAttribute('muted','');film.autoplay=true;film.style.objectFit='contain';}
    if (guaranteedIntro) {film.defaultMuted = true;film.setAttribute('muted','');film.autoplay = true;firstFrameTimer = setTimeout(fallback, 1500);}
    film.src = source;
    // Some mobile power-saving modes require a tap even for muted video.
    function blocked(error) {
      if (current !== done || leaving || fallbackActive) return;
      if (guaranteedIntro) { fallback(); return; }
      if (videoOnly) { finish({type:'error'}); return; }
      if (error.name !== 'NotAllowedError') { finish(); return }
      if (autoplayOnly) {
        if (!film.muted) { film.muted = true; film.play().catch(blocked); }
        else finish({type:'error'});
        return;
      }
      sound.hidden = false;
      if (!film.muted) {
        film.muted = true;
        film.play().catch(blocked);
      } else {
        sound.textContent = '播放片頭';
      }
    }
    try { const playing = film.play(); if (playing?.catch) playing.catch(blocked); } catch (error) { blocked(error); }
    return done;
  }
  window.orchidIntro = { play, get active() { return current } };
  if (!script.hasAttribute('data-manual')) play();
})();
