// The WhatsApp button shows only while scrolling up, and leaves when scrolling down: each only after a real move, the same as the top bar.
(() => {
  'use strict';
  const b = document.querySelector('.wa-fab');
  if (!b) return;
  const SHOW = 140, HIDE = 70;
  let turn = scrollY, last = scrollY;
  addEventListener('scroll', () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)); // ignore the bounce at the edges
    const on = b.classList.contains('up');
    if (on ? y < last : y > last) turn = y;
    if (on ? y - turn > HIDE : turn - y > SHOW) { b.classList.toggle('up', !on); turn = y; }
    last = y;
  }, {passive: true});
})();
