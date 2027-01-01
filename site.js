{
  // the assistant's dotted sphere, as in the app
  const c = document.getElementById('orb'), x = c.getContext('2d'), N = 620, calm = matchMedia('(prefers-reduced-motion:reduce)');
  c.width = c.height = 1100;
  const pts = [...Array(N)].map((_, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const draw = t => {
    const s = Math.sin(t / 9000), k = Math.cos(t / 9000);
    x.clearRect(0, 0, 1100, 1100);
    for (const [a, y, b] of pts) {
      const X = a * k + b * s, Z = b * k - a * s, d = (Z + 1) / 2;
      x.globalAlpha = .1 + .8 * d; x.fillStyle = d > .75 ? '#ff5a68' : '#E11D2E';
      x.beginPath(); x.arc(550 + X * 535, 550 + y * 535, 2 + 4 * d, 0, 7); x.fill();
    }
  };
  let raf = 0;
  const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
  draw(0);
  new IntersectionObserver(es => { cancelAnimationFrame(raf); if (es.at(-1).isIntersecting && !calm.matches) raf = requestAnimationFrame(loop); }).observe(c);
}
{
  // the bar has no background until the page moves
  const h = document.querySelector('header'), set = () => h.classList.toggle('atop', scrollY < 60);
  addEventListener('scroll', set, {passive: true}); set();
}
{
  // tap a screenshot to see it at reading size
  const z = document.getElementById('zoom'), box = z.querySelector('.zoom-in'), big = z.querySelector('img');
  document.querySelectorAll('.full').forEach(b => b.addEventListener('click', () => {
    if (document.documentElement.classList.contains('ed-on')) return;
    const i = b.querySelector('img'); big.src = i.src; big.alt = i.alt; z.showModal(); box.scrollLeft = 0; box.scrollTop = 0; box.focus();
  }));
  z.addEventListener('click', e => { if (e.target === z || e.target.closest('.lead-close')) z.close(); });
}
