// Shared, inline brand film. Keep the game's CSS and dialog handlers separate.
(() => {
  const script = document.currentScript;
  const source = new URL('orcild.mp4', script.src).href;
  let current;
  const autoplayOnly = script.hasAttribute('data-autoplay-only');
  function play({ muted = false } = {}) {
    if (current) return current;
    let resolve;
    const done = current = new Promise(complete => { resolve = complete });
    const host = document.createElement('div');
    host.id = 'orchid-intro';
    const root = host.attachShadow({mode: 'open'});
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
        #skip { right:max(18px,env(safe-area-inset-right)) }
      </style>
      <dialog aria-label="ORCHID 片頭">
        <video playsinline webkit-playsinline preload="auto" disablepictureinpicture aria-label="ORCHID 標誌"></video>
        ${autoplayOnly ? '' : '<button id="sound" hidden>開啟聲音</button>'}
        <button id="skip" part="skip">略過</button>
      </dialog>`;
    const dialog = root.querySelector('dialog'), film = root.querySelector('video');
    const sound = root.getElementById('sound');
    document.body.prepend(host);
    let leaving = false;
    let animations = [];
    function finish(event) {
      if (current !== done || leaving) return;
      leaving = true;
      clearTimeout(limit);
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
      clearTimeout(limit);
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
    film.onplaying = () => {
      clearTimeout(limit);
      limit = setTimeout(finish, 6500);
    };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pagehide', cleanup);
    film.onended = film.onerror = finish;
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
    film.muted = muted;
    film.src = source;
    // Some mobile power-saving modes require a tap even for muted video.
    function blocked(error) {
      if (current !== done || leaving) return;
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
    film.play().catch(blocked);
    return done;
  }
  window.orchidIntro = { play, get active() { return current } };
  if (!script.hasAttribute('data-manual')) play();
})();
