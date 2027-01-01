(() => {
  'use strict';
  // The header button shows only while no other sign-up button is on screen.
  const top = document.querySelector('header .cta'), seen = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target));
    top.classList.toggle('away', seen.size > 0);
  }, {rootMargin: '-72px 0px 0px 0px'});
  document.querySelectorAll('#hero .cta,#signup .cta').forEach(b => io.observe(b));

  // Form in two steps.
  const d = document.getElementById('lead'), form = d.querySelector('form'), s1 = d.querySelector('#s1'), s2 = d.querySelector('#s2');
  const bars = d.querySelectorAll('.step-bar i'), count = d.querySelector('.step-bar span');
  let step = 1;
  const show = (n, focus) => {
    step = n;
    s1.hidden = n !== 1; s2.hidden = n !== 2;
    bars[1].classList.toggle('on', n === 2);
    count.textContent = `שלב ${n} מתוך 2`;
    if (focus) d.querySelector(n === 1 ? '#lead-name' : '#lead-email').focus();
  };
  const next = () => {
    if ([...s1.querySelectorAll('input')].every(i => i.reportValidity())) show(2, true);
  };
  d.querySelector('.lead-next').addEventListener('click', next);
  d.querySelector('.lead-back').addEventListener('click', () => show(1, true));
  s1.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next(); } });
  d.addEventListener('close', () => show(1));
  show(1);
})();
