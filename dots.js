// The page's background: one field of dots that takes a new shape for every section, moved only by the scroll.
// The shapes are the app's own: the assistant's sphere, the trainee dots, the weight graph, the goal rings, the month columns.
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), TAU = Math.PI * 2;
  c.id = 'dots'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  let W = 0, H = 0, N = 0, small = false, S = {}, raf = 0, now = -1, seed = 5;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const many = f => Array.from({length: N}, (_, i) => f(i, (i + .5) / N));
  const ball = (cx, cy, r) => ({turn: [cx, r], p: many((i, t) => { const y = 1 - 2 * t, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * q, cy + y * r, .5, Math.sin(a) * q]; })});

  const build = () => {
    const m = Math.min(W, H), px = small ? 34 : 54, cols = Math.ceil(W / px) + 1;
    const curve = t => H * (.72 - .38 * t - .05 * Math.sin(t * 9));
    seed = 5;
    S = {
      hero: ball(W * (small ? .2 : .17), H * (small ? .62 : .5), m * (small ? .62 : .46)),
      // one dot per trainee, a few of them lit
      features: {p: many(i => { const k = i % (cols * Math.ceil(N / cols)), r = Math.floor(k / cols); return [(k % cols) * px + px / 4, (r + .5) * H / Math.ceil(N / cols), i % 17 === 3 ? 1 : .28]; })},
      // the weight graph: a clear line and a fading area under it
      coach: {p: many((i, t) => { if (i % 3 === 0) return [t * W, curve(t), .95]; const u = rnd(), d = rnd() ** 1.7; return [u * W, curve(u) + d * H * .55, .5 * (1 - d)]; })},
      // three goal rings
      tour: {p: many((i, t) => { const k = i % 3, a = t * TAU * (k === 0 ? .78 : k === 1 ? .55 : 1) - Math.PI / 2, r = (small ? W * .62 : H * .62) * (1 - k * .17); return [W / 2 + Math.cos(a) * r * (small ? 1 : 1.25), H * .5 + Math.sin(a) * r, k === 0 ? .95 : .5]; })},
      // twelve months, each a column
      dashboard: {p: many((i, t) => { const k = i % 12, h = .25 + .6 * k / 11 + .07 * Math.sin(k * 2.1), s = Math.floor(i / 12) / Math.ceil(N / 12); return [W * (1 - (k + .5) / 12) + (i % 2 ? 5 : -5), H * (1 - s * h), s > .93 ? 1 : .4]; })},
      assistant: ball(W * .5, H * .5, m * (small ? .8 : .72)),
      // the road from a link to the first workout
      start: {p: many((i, t) => { const k = i % 4; return [W * (1.04 - 1.08 * t), H * (.66 + .1 * Math.sin(t * 7 + k * .35)) + (k - 1.5) * 16, k === 1 ? .9 : .4]; })},
      faq: ball(W * (small ? .9 : .86), H * .68, m * .36),
      // the sphere comes up from under the page
      signup: ball(W * .5, H * (small ? .95 : 1.25), small ? W * .8 : W * .46)
    };
  };
  const size = () => {
    const w = innerWidth, h = innerHeight;
    if (w === W && Math.abs(h - H) < 130) return; // a phone's address bar coming and going is not a new size
    W = w; H = h; small = w < 700; N = small ? 420 : 900;
    const d = Math.min(devicePixelRatio || 1, 2);
    c.width = W * d; c.height = H * d; c.style.height = H + 'px'; x.setTransform(d, 0, 0, d, 0, 0);
    build(); now = -1; ask();
  };

  const ease = t => t * t * (3 - 2 * t);
  const at = (s, i, y, out) => {
    const q = s.p[i];
    if (!s.turn) { out[0] = q[0]; out[1] = q[1]; out[2] = q[2]; return; }
    const a = y / 900, k = Math.cos(a), n = Math.sin(a), z = q[3] * k - q[0] * n;
    out[0] = s.turn[0] + (q[0] * k + q[3] * n) * s.turn[1]; out[1] = q[1]; out[2] = .12 + .44 * (z + 1);
  };
  const A = [0, 0, 0], B = [0, 0, 0];
  const draw = y => {
    x.clearRect(0, 0, W, H);
    // which two sections are around the middle of the window
    const off = scrollY - y, mid = H / 2, secs = [...document.querySelectorAll('main>section')].filter(s => S[s.id] && s.offsetHeight).map(s => { const r = s.getBoundingClientRect(); return [s.id, r.top + off, r.bottom + off]; });
    if (!secs.length) return;
    let a = secs[0][0], b = a, t = 0;
    for (let i = 0; i < secs.length; i++) {
      if (secs[i][1] <= mid) { a = b = secs[i][0]; t = 0; }
      const nx = secs[i + 1]; if (!nx) break;
      const edge = nx[1], span = H * .42; // the change happens around the edge between them
      if (Math.abs(edge - mid) < span) { a = secs[i][0]; b = nx[0]; t = (mid - edge + span) / (2 * span); break; }
    }
    // dots step back behind words that sit straight on the background
    const words = [...document.querySelectorAll('main h1,main h2,main .say,main .cat,main .d,.path li,main>section>.small,footer .w')].map(e => e.getBoundingClientRect()).filter(r => r.bottom > 0 && r.top < H && r.width);
    const red = getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#E11D2E';
    x.fillStyle = red;
    const SA = S[a], SB = S[b];
    for (let i = 0; i < N; i++) {
      at(SA, i, y, A);
      if (t > 0 && a !== b) {
        at(SB, i, y, B);
        const e = ease(Math.max(0, Math.min(1, t * 1.35 - (i * .618 % 1) * .35))), w = Math.sin(e * Math.PI) * 46;
        A[0] += (B[0] - A[0]) * e + Math.cos(i * 2.4) * w; A[1] += (B[1] - A[1]) * e + Math.sin(i * 2.4) * w; A[2] += (B[2] - A[2]) * e;
      }
      const [X, Y, v] = A;
      if (X < -6 || X > W + 6 || Y < -6 || Y > H + 6) continue;
      let o = v * (small ? .62 : .78);
      for (const r of words) if (X > r.left - 14 && X < r.right + 14 && Y > r.top - 8 && Y < r.bottom + 8) { o *= .22; break; }
      x.globalAlpha = o; x.beginPath(); x.arc(X, Y, (small ? 1.1 : 1.4) + v * (small ? 1.2 : 1.7), 0, TAU); x.fill();
    }
  };
  // follows the scroll with a little weight, and rests when the page rests
  const tick = () => {
    raf = 0;
    const to = scrollY;
    if (now < 0 || Math.abs(to - now) > H * 3) now = to;
    now += (to - now) * .16;
    if (Math.abs(to - now) < .4) now = to;
    if (!document.documentElement.classList.contains('film-open')) draw(now);
    if (now !== to) ask();
  };
  function ask() { if (!raf && !document.hidden) raf = requestAnimationFrame(tick); }
  addEventListener('scroll', ask, {passive: true}); addEventListener('resize', () => { size(); ask(); });
  document.addEventListener('visibilitychange', ask); addEventListener('load', ask); document.fonts?.ready.then(ask);
  size();
})();
