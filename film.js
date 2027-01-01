/* The film screen: opens with the scroll, plays by itself with sound, stops when you leave. Where the browser refuses sound before a tap it starts silent, and the first tap or key turns the sound on. */
(() => {
  'use strict';
  const film = document.getElementById('film'), v = document.getElementById('filmVideo');
  if (!film || !v) return;
  const box = film.querySelector('.film-box'), hit = document.getElementById('filmHit'), sound = document.getElementById('filmSound'), bar = document.getElementById('filmBar');
  const label = sound.querySelector('span'), calm = matchMedia('(prefers-reduced-motion:reduce)'), tall = matchMedia('(max-aspect-ratio:1/1)');
  let cut = '', stopped = calm.matches, visible = false, raf = 0, quiet = false; // quiet: the visitor chose silence

  // phones held upright get the tall cut of the same film, everything else gets the wide one
  const pick = () => {
    const next = tall.matches ? 'tall' : 'wide';
    if (next === cut) return;
    const at = v.currentTime || 0;
    cut = next;
    v.poster = `video/film-${cut}.jpg`;
    v.src = `video/film-${cut}.mp4?v=2`;
    if (at) v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, {once: true});
    if (visible) play();
  };
  const paint = () => {
    box.classList.toggle('paused', stopped || v.ended);
    box.classList.toggle('loud', !v.muted);
    hit.setAttribute('aria-label', stopped || v.ended ? 'הפעלת הסרטון' : 'השהיית הסרטון');
    label.textContent = v.muted ? 'להפעלה עם קול' : 'השתקת הסרטון';
  };
  const halt = () => { stopped = true; paint(); };
  const play = () => {
    if (stopped || v.ended) return;
    v.muted = quiet;
    v.play().then(paint, e => {
      if (e.name !== 'NotAllowedError' || !visible) return;
      if (v.muted) return halt();
      v.muted = true; paint();
      v.play().catch(e => { if (e.name === 'NotAllowedError') halt(); });
    });
  };
  // called from a tap or a key: with sound it starts from the first word
  const loud = () => { quiet = false; stopped = false; v.muted = false; v.currentTime = 0; v.play().catch(e => { if (e.name === 'NotAllowedError') halt(); }); paint(); };
  hit.addEventListener('click', () => {
    if (v.ended) return quiet ? (v.currentTime = 0, stopped = false, play(), paint()) : loud();
    if (!stopped && v.muted && !quiet) return loud();
    stopped = !stopped;
    if (stopped) v.pause(); else play();
    paint();
  });
  sound.addEventListener('click', () => { if (v.muted) loud(); else { quiet = v.muted = true; paint(); } });
  // the first tap or key anywhere is what lets the browser play sound
  const first = e => {
    if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab' || e.ctrlKey || e.metaKey || e.altKey)) return;
    removeEventListener('click', first, true); removeEventListener('keydown', first, true);
    if (e.target.closest?.('#film')) return;
    if (!visible) { v.muted = false; v.play().catch(() => {}); v.pause(); } // Safari remembers the permission per video
    else if (v.muted && !quiet && !e.target.closest?.('[data-lead-open],dialog,#ed,#edOpen')) loud();
  };
  addEventListener('click', first, true); addEventListener('keydown', first, true);
  v.addEventListener('ended', paint);
  v.addEventListener('timeupdate', () => bar.style.setProperty('--t', v.duration ? (v.currentTime / v.duration).toFixed(4) : 0));

  // load only when the visitor gets close; pause when most of it is out of view
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); pick(); tall.addEventListener('change', pick); v.preload = 'auto'; } }, {rootMargin: '60% 0px'}).observe(film);
  new IntersectionObserver(es => { visible = es[es.length - 1].intersectionRatio >= .55; if (visible) play(); else v.pause(); }, {threshold: [0, .55, .9]}).observe(box);

  const tick = () => {
    raf = 0;
    const r = film.getBoundingClientRect(), vh = innerHeight, x = Math.max(0, Math.min(1, 1 - r.top / (vh * .8)));
    film.style.setProperty('--o', (x * x * (3 - 2 * x)).toFixed(4));
    document.documentElement.classList.toggle('film-open', r.top < vh * .12 && r.bottom > vh * .6);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', on, {passive: true});
  addEventListener('resize', on);
  tick(); paint();
})();
