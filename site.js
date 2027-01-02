{
  // the bar has no background until the page moves
  const h = document.querySelector('header'), set = () => h.classList.toggle('atop', scrollY < 60);
  addEventListener('scroll', set, {passive: true}); set();
  // it leaves on the way down and comes back on the way up, each only after a real move in that direction, so small scrolls leave it alone
  const SHOW = 140, HIDE = 70;
  let turn = scrollY, last = scrollY;
  addEventListener('scroll', () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)), gone = h.classList.contains('gone');
    if (gone ? y > last : y < last) turn = y;
    if (y < 80 || (gone && turn - y > SHOW)) { h.classList.remove('gone'); turn = y; }
    else if (!gone && y - turn > HIDE) { h.classList.add('gone'); turn = y; }
    last = y;
  }, {passive: true});
  h.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) h.classList.remove('gone'); });
}
// The water tile fills as it does in the app, 250 ml a tap.
(() => {
  'use strict';
  const w = document.querySelector('.wtr'); let ml = 1250;
  if (!w) return;
  w.addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b) return;
    ml = Math.max(0, Math.min(2000, ml + +b.dataset.w));
    w.style.setProperty('--lv', ml / 20 + '%'); w.querySelector('.wv').textContent = ml / 1000;
  });
})();
