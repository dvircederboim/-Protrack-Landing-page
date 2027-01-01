// The three numbers count up once, when they come into view. The page already holds the final values,
// so without this file, or with reduced motion, they simply stand there.
(() => {
  'use strict';
  const box = document.querySelector('.nums');
  if (!box || matchMedia('(prefers-reduced-motion:reduce)').matches || box.getBoundingClientRect().top < innerHeight) return;
  const all = [...box.querySelectorAll('[data-n]')], show = k => all.forEach(e => { e.textContent = Math.round(e.dataset.n * k).toLocaleString('en-US'); });
  const run = () => {
    // hold each number's final width, so nothing beside it moves
    all.forEach(e => { e.style.minWidth = e.offsetWidth + 'px'; });
    show(0);
    new IntersectionObserver((es, io) => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      let t0;
      const tick = now => {
        t0 ??= now;
        const x = Math.min(1, (now - t0) / 1500);
        show(x === 1 ? 1 : 1 - Math.pow(2, -9 * x));
        if (x < 1) requestAnimationFrame(tick); else all.forEach(e => { e.style.minWidth = ''; });
      };
      requestAnimationFrame(tick);
    }, {threshold: .35}).observe(box);
  };
  document.fonts ? document.fonts.ready.then(run) : run();
})();
