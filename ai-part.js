(() => {
  'use strict';
  const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  // made-up trainees, in the assistant's own manner: one reason, one short message, numbers only from the facts
  const T = [
    {n: 'יובל עמר', img: 'img/ai-p1.webp?v=12', r: 'ירד מ־4 אימונים בשבוע לאחד', bad: 1, w: 'פחות אימונים ורישום, אחרי הודעה על עומס בעבודה.', s: [['אימונים השבוע', '1 במקום 4'], ['ימי רישום אוכל', '2 במקום 6'], ['בצ׳אט', '״שבוע עמוס בעבודה״']], m: 'היי יובל, נשמע שהשבוע היה עמוס. מתאים לך שנבחר יחד אימון קצר אחד לימים הקרובים?'},
    {n: 'רוני מזרחי', img: 'img/ai-p2.webp?v=12', r: 'כאב בברך, ומאז אין אימונים', bad: 1, w: 'אין אימונים מאז ההודעה על כאב בברך.', s: [['אימון אחרון', 'לפני 6 ימים'], ['בתוכנית', '3 אימונים בשבוע'], ['בצ׳אט', '״הברך קצת מציקה״']], m: 'היי רוני, איך הברך מרגישה היום? אפשר לדבר ולחשוב יחד איך ממשיכים.'},
    {n: 'גל אדרי', img: 'img/ai-p3.webp?v=12', r: 'שאלה על התפריט בלי מענה', w: 'חסר חלבון, ושאלה על התפריט מחכה לתשובה.', s: [['חלבון ביום', '82 מתוך 130 גרם'], ['ימי רישום אוכל', '7 מתוך 7'], ['בצ׳אט', '״מה במקום גבינה?״']], m: 'היי גל, ראיתי את השאלה על הגבינה. מה יותר נוח לך במקומה, יוגורט או טונה?'},
  ];
  const DATA = ['אימון אחד השבוע', '82 גרם חלבון', '״הברך מציקה״', '70.6 ק״ג', 'יומיים של רישום', 'הודעה חדשה', '4 אימונים', 'התשלום התקבל'];
  const L = {note: '', zero: 'הכול טופל להיום', run: 'בדיקה עכשיו', busy: 'בודק את המתאמנים…'}, CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const list = $('ai-list'), det = $('ai-det'), rows = $('ai-rows'), fly = $('ai-fly'), spring = 'cubic-bezier(.2,.8,.2,1)';
  let open = [0, 1, 2], cur = 0, think = 0, beat = 0, busy = false, done = false;

  const face = (box, t) => { const i = el('img'); i.src = t.img; i.alt = ''; i.width = i.height = 168; box.replaceChildren(i); if (t.bad) box.append(el('i')); };
  const draw = () => {
    $('ai-ct').textContent = open.length; $('ai-ct').hidden = !open.length;
    if (!open.length) { const z = el('li', 'ai-zero', L.zero); return rows.replaceChildren(z); }
    rows.replaceChildren(...open.map(k => {
      const t = T[k], li = el('li'), b = el('button', 'ai-op'), a = el('span', 'ai-av'), x = el('span'), c = el('button', 'ai-ck');
      face(a, t); a.setAttribute('aria-hidden', 'true'); x.append(el('b', '', t.n), el('small', t.bad ? 'ai-bad' : '', t.r)); b.append(a, x); b.type = c.type = 'button'; b.dataset.ai = k; c.dataset.c = k; c.innerHTML = CHECK; c.setAttribute('aria-label', t.n + ': סימון כבוצע'); li.append(b, c); return li;
    }));
  };
  const fill = () => { const t = T[cur]; face($('ai-av'), t); $('ai-nm').textContent = t.n; $('ai-why').textContent = t.w; $('ai-txt').value = t.m;
    $('ai-sig').replaceChildren(...t.s.map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); return d; })); };
  const show = d => { list.inert = d; det.inert = !d; };
  const finish = (k, say) => {
    const li = rows.querySelector(`[data-ai="${k}"]`)?.closest('li'); $('ai-st').textContent = say;
    const end = () => { const was = [...rows.children].map(x => [x.querySelector('.ai-op')?.dataset.ai, x.offsetTop]); open = open.filter(x => x !== k); draw();
      if (!still.matches) [...rows.children].forEach(x => { const o = was.find(w => w[0] === x.querySelector('.ai-op')?.dataset.ai); if (o) x.animate([{transform: `translateY(${o[1] - x.offsetTop}px)`}, {transform: 'none'}], {duration: 380, easing: spring}); else x.animate([{opacity: 0}, {opacity: 1}], 300); }); };
    if (!li || still.matches) return end();
    li.querySelector('.ai-ck').style.cssText = 'background:#E11D2E;border-color:#E11D2E;color:#fff'; li.inert = true;
    li.animate([{opacity: 1, transform: 'none'}, {opacity: 1, transform: 'none', offset: .45}, {opacity: 0, transform: 'translateX(36px)'}], {duration: 520, easing: 'ease-in', fill: 'forwards'}).finished.then(end);
  };
  rows.addEventListener('click', e => {
    const o = e.target.closest('.ai-op'), c = e.target.closest('.ai-ck');
    if (c) return finish(+c.dataset.c, 'סומן כבוצע. ' + L.note);
    if (!o) return;
    cur = +o.dataset.ai; fill();
    show(true); $('ai-nm').focus({preventScroll: true}); $('ai-st').textContent = L.note;
  });
  $('ai-back').addEventListener('click', () => { show(false); rows.querySelector(`[data-ai="${cur}"]`)?.focus({preventScroll: true}); });
  $('ai-send').addEventListener('click', () => { const k = cur; show(false); $('ai-run').focus({preventScroll: true}); setTimeout(() => finish(k, `ההודעה ל${T[k].n.split(' ')[0]} נשלחה. זו דוגמה בלבד.`), still.matches ? 0 : 300); });

  /* the check: what the trainees logged is drawn into the sphere, and today's tasks come out of it */
  const check = async () => {
    if (busy) return; busy = true; const first = !done; done = true; open = [0, 1, 2]; $('ai-run').disabled = true; $('ai-run').textContent = L.busy; $('ai-st').textContent = L.note;
    if (!still.matches) {
      if (!first) await Promise.all([...rows.children].map(x => x.animate([{opacity: 1}, {opacity: 0}], {duration: 180, fill: 'forwards'}).finished));
      rows.style.visibility = 'hidden'; draw(); $('ai-ct').hidden = true; think = performance.now() + 2500;
      const box = list.closest('.ai-card').getBoundingClientRect(), at = fly.getBoundingClientRect(), L = box.left - at.left + 62, R = box.right - at.left - 62, top = box.top - at.top + 40, wide = innerWidth > 999;
      const H = wide ? 330 : 300;
      await Promise.all(DATA.map(async (txt, n) => {
        const s = el('span'), b = el('b', '', txt); s.append(b); fly.append(s);
        const side = n % 2 ? R : L, x = side * (1 - (n % 3) * .07), y = top + (Math.floor(n / 2) + .5) * H / 4, o = {duration: 1250, delay: n * 130, fill: 'both'};
        // sideways it starts slowly, downwards quickly: the path bends like something falling into orbit
        s.animate([{transform: `translateX(${x}px)`}, {transform: 'translateX(0)'}], {...o, easing: 'cubic-bezier(.6,0,.75,.5)'});
        b.animate([{transform: `translateY(${y}px)`}, {transform: 'translateY(0)'}], {...o, easing: 'cubic-bezier(.45,.1,.4,1)'});
        await b.animate([{opacity: 0, scale: .8}, {opacity: 1, scale: 1, offset: .22}, {opacity: 1, scale: .86, offset: .72}, {opacity: 0, scale: .12}], o).finished;
        beat = 1; s.remove();
      }));
      rows.style.visibility = ''; $('ai-ct').hidden = false; const c = $('ai-orb').getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
      [...rows.children].forEach((x, n) => { const r = x.getBoundingClientRect(); x.animate([{opacity: 0, transform: `translate(${(cx - r.left - r.width / 2) * .55}px,${(cy - r.top - r.height / 2) * .55}px) scale(.5)`, filter: 'blur(6px)'}, {opacity: 1, filter: 'blur(0)', offset: .5}, {opacity: 1, transform: 'none', filter: 'blur(0)'}], {duration: 620, delay: n * 110, easing: spring, fill: 'backwards'}); });
    } else draw();
    $('ai-run').disabled = false; $('ai-run').textContent = L.run; busy = false;
  };
  $('ai-run').addEventListener('click', check);
  $('ai-st').textContent = L.note; draw();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); check(); } }, {threshold: .6}).observe($('ai-orb'));

  // the system's own sphere of dots
  const cv = $('ai-orb'), c = cv.getContext('2d'), N = 420, g = Math.PI * (3 - Math.sqrt(5));
  const P = Array.from({length: N}, (_, k) => { const y = 1 - k / (N - 1) * 2, r = Math.sqrt(1 - y * y), t = g * k; return [Math.cos(t) * r, y, Math.sin(t) * r, (k * 2.4) % 6.28]; });
  let a = 0, heat = 0, last = performance.now(), seen = true;
  new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(cv);
  function frame(now) {
    const dt = Math.min(50, Math.max(0, now - last)); last = now; heat += ((now < think ? 1 : 0) - heat) * Math.min(1, dt / 260); beat *= Math.exp(-dt / 170); a += dt * (.00018 + heat * .0016);
    const W = cv.width, R = W * .37 * (1 + beat * .07), sa = Math.sin(a), ca = Math.cos(a), st = Math.sin(.35), ct = Math.cos(.35);
    c.clearRect(0, 0, W, W); c.fillStyle = '#c9142a';
    for (const p of P) { const x = p[0] * ca - p[2] * sa, z0 = p[0] * sa + p[2] * ca, y = p[1] * ct - z0 * st, d = (p[1] * st + z0 * ct + 1) / 2, n = 1 + heat * .07 * Math.sin(now / 120 + p[3]);
      c.globalAlpha = Math.min(1, .14 + d * .82 + beat * .2); c.beginPath(); c.arc(W / 2 + x * n * R, W / 2 + y * n * R, (1.1 + d * 2.7) * (1 + heat * .2 + beat * .25), 0, 6.283); c.fill(); }
    if (seen && !still.matches) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
