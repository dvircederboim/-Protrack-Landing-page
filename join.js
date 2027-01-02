// After the form is sent: the install page greets the coach by first name (a short code in the link, as in the app's own invite).
(() => {
  'use strict';
  const HE = 'אבגדהוזחטיךכלםמןנסעףפץצקרשת', AZ = 'abcdefghijklmnopqrstuvwxyz0';
  const form = document.getElementById('lead-form'), go = document.querySelector('.lead-app');
  if (!form || !go) return;
  const base = go.getAttribute('href');
  const code = n => [...n.trim().split(/\s+/)[0].slice(0, 20)].map(c => {
    const i = HE.indexOf(c);
    return i >= 0 ? AZ[i] : /[a-z]/i.test(c) ? c.toUpperCase() : c === '-' ? '-' : /['׳’]/.test(c) ? '1' : '';
  }).join('');
  // capture: the name is read before the form is cleared
  document.addEventListener('submit', e => {
    if (e.target !== form) return;
    const c = code(form.elements.name.value);
    go.href = base + (c ? '?' + c : '');
  }, true);
  // the button says what happens next; lead.js puts its own label back each time the form opens
  const send = form.querySelector('.lead-send'), LABEL = 'להתקנת המערכת';
  const name = () => { if (/^שליחת/.test(send.textContent)) send.textContent = LABEL; };
  new MutationObserver(name).observe(send, {childList: true, characterData: true, subtree: true}); name();
  // once the details are in, straight to the install page; the thank-you screen stays behind it with the same link.
  // Inside a frame (the sketch) the page cannot leave, so only the thank-you screen shows.
  const d = document.getElementById('lead'); let was = false;
  new MutationObserver(() => {
    const now = d.classList.contains('sent');
    if (now && !was && window.top === window) location.assign(go.href);
    was = now;
  }).observe(d, {attributes: true, attributeFilter: ['class']});
})();
