// The WhatsApp button shows only while scrolling up, and leaves when scrolling down.
(() => {
  'use strict';
  const b = document.querySelector('.wa-fab');
  if (!b) return;
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)); // ignore the bounce at the edges
    if (Math.abs(y - last) < 8) return;
    b.classList.toggle('up', y < last);
    last = y;
  }, {passive: true});
})();
