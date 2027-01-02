// The coach's own brand: a colour and a logo, shown at once on the trainee's home screen. Everything stays on the device.
(() => {
  const root = document.getElementById('brand'); if (!root) return;
  const $ = (s) => root.querySelector(s), scr = $('.br-s'), app = $('.ap'), any = $('#br-any'), file = $('#br-file'), name = $('#br-name'), st = $('#br-st'), hex = $('#br-hex');
  const btns = [...root.querySelectorAll('button[data-c]')], calm = matchMedia('(prefers-reduced-motion: reduce)'), NOTE = st.textContent;
  let cur = '#E11D2E', timer = 0, old = null, anim = null;
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const clear = () => { anim?.cancel(); anim = null; old?.remove(); old = null; };
  // the change spreads out from the thing that was pressed
  const spread = (from, change) => {
    clear();
    if (calm.matches || !from) return change();
    old = app.cloneNode(true); scr.insertBefore(old, app); change();
    const a = from.getBoundingClientRect(), b = scr.getBoundingClientRect(), k = b.width / 390;
    const x = Math.max(0, Math.min(390, (a.left + a.width / 2 - b.left) / k)), y = Math.max(0, Math.min(820, (a.top + a.height / 2 - b.top) / k));
    anim = app.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(920px at ${x}px ${y}px)` }], { duration: 800, easing: 'cubic-bezier(.3,.7,.2,1)' });
    anim.onfinish = clear;
  };
  const paint = (h) => { cur = h; if (document.activeElement !== hex) { hex.value = h.toUpperCase(); hex.removeAttribute('aria-invalid'); } app.style.setProperty('--b', h); app.style.setProperty('--on', lum(h) > 0.45 ? '#111' : '#fff'); };
  const mark = (h) => {
    const hit = btns.some((b) => b.dataset.c.toUpperCase() === h.toUpperCase());
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.c.toUpperCase() === h.toUpperCase()));
    any.parentElement.classList.toggle('on', !hit); if (!hit) { any.value = h; any.parentElement.style.setProperty('--c', h); }
  };
  const stop = () => { clearTimeout(timer); timer = -1; };
  btns.forEach((b) => b.addEventListener('click', () => { stop(); if (b.dataset.c === cur) return; spread(b, () => paint(b.dataset.c)); mark(b.dataset.c); }));
  any.addEventListener('input', () => { stop(); clear(); paint(any.value); mark(any.value); });
  // a colour code: with or without #, three or six characters
  const code = (v) => { v = v.trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(v)) v = [...v].map((c) => c + c).join(''); return /^[0-9a-f]{6}$/i.test(v) ? '#' + v.toUpperCase() : null; };
  hex.addEventListener('focus', () => { stop(); hex.select(); });
  hex.addEventListener('input', () => { const v = hex.value.replace('#', ''), c = v.length === 6 ? code(v) : null; hex.toggleAttribute('aria-invalid', false); if (/[^0-9a-f]/i.test(v)) hex.setAttribute('aria-invalid', 'true'); if (c) { clear(); paint(c); mark(c); } });
  hex.addEventListener('change', () => { const c = code(hex.value); if (c) { clear(); paint(c); mark(c); st.textContent = NOTE; } else st.textContent = 'קוד צבע נראה כך: ⁦#2E9BFF⁩'; hex.value = cur.toUpperCase(); hex.removeAttribute('aria-invalid'); });
  hex.addEventListener('keydown', (e) => { if (e.key === 'Enter') hex.blur(); });
  const title = () => { const v = name.value.trim(), img = app.querySelector('.ap-l img'), t = app.querySelector('.ap-n'); t.textContent = v || 'העסק שלכם'; t.hidden = !!img && (img.dataset.wide === '1' || !v); };
  name.addEventListener('input', () => { stop(); clear(); title(); });
  // the same rules as in the app: a dark logo gets a white plate, a wide one stands without the name. Also finds the logo's own colour.
  const look = (img) => {
    const w = 48, h = Math.max(1, Math.min(96, Math.round((48 * img.height) / img.width))), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, bins = {}; let n = 0, low = 0, hue = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] <= 128) continue; n++; const [r, g, b] = [d[i], d[i + 1], d[i + 2]]; if (0.2126 * r + 0.7152 * g + 0.0722 * b < 70) low++;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 90 || (mx - mn) / mx < 0.35) continue; hue++;
      const t = mx - mn, a = Math.round(((mx === r ? ((g - b) / t + 6) % 6 : mx === g ? (b - r) / t + 2 : (r - g) / t + 4) * 60) / 20) % 18, k = (bins[a] ||= [0, 0, 0, 0]); k[0]++; k[1] += r; k[2] += g; k[3] += b;
    }
    const top = Object.values(bins).sort((a, b) => b[0] - a[0])[0];
    return { dark: n > 0 && n < w * h * 0.97 && low / n > 0.45, wide: img.width / img.height > 1.8, color: top && hue > n * 0.06 ? '#' + top.slice(1).map((v) => Math.round(v / top[0]).toString(16).padStart(2, '0')).join('') : null };
  };
  file.addEventListener('change', async () => {
    const f = file.files[0]; if (!f) return; stop(); file.value = '';
    try {
      const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
      const src = new Image(); src.src = url; await src.decode();
      const w0 = src.naturalWidth || 320, h0 = src.naturalHeight || 320, k = Math.min(1, 480 / Math.max(w0, h0)), c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w0 * k)), height: Math.max(1, Math.round(h0 * k)) });
      c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
      const l = look(c), near = l.color && btns.find((b) => [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(b.dataset.c.slice(i, i + 2), 16) - parseInt(l.color.slice(i, i + 2), 16)), 0) < 40), img = new Image(); img.src = c.toDataURL('image/png'); img.alt = ''; img.dataset.wide = l.wide ? '1' : ''; if (near) l.color = near.dataset.c; if (l.dark) img.className = 'pl'; await img.decode();
      spread(file.parentElement, () => { app.querySelector('.ap-l').replaceChildren(img); title(); if (l.color) paint(l.color); });
      if (l.color) mark(l.color);
      $('#br-upt').textContent = 'החלפת לוגו'; st.textContent = NOTE;
    } catch { st.textContent = 'לא הצלחנו לפתוח את הקובץ. נסו תמונה מסוג PNG או JPG.'; }
  });
  // plays the colours once by itself on the first view, until something is pressed
  name.addEventListener('focus', stop);
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); if (calm.matches || timer === -1) return;
    let n = 0; const step = () => { const b = btns[++n % btns.length]; spread(b, () => paint(b.dataset.c)); mark(b.dataset.c); if (n < btns.length) timer = setTimeout(step, 1500); };
    timer = setTimeout(step, 1300);
  }, { threshold: 0.6 }).observe($('.br-p'));
})();
