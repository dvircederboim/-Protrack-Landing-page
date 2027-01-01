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
  // lead.js writes the button's label with an arrow; the page has none
  const send = form.querySelector('.lead-send'), plain = () => { const t = send.textContent.replace(' ←', ''); if (t !== send.textContent) send.textContent = t; };
  new MutationObserver(plain).observe(send, {childList: true, characterData: true, subtree: true}); plain();
})();
