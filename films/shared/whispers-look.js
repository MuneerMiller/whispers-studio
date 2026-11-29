// THE WHISPERS LOOK, shared by every film (scripts/render.mjs copies this file into the film's folder as look.js
// before a render). Matches the app's design system (Base-confessions/docs/design-system.md): an ink background with
// the app's own moving waves, Newsreader serif for whisper text and headings, Instrument Sans for everything else,
// brass for small accents, soft fills (no outlines) and generous spacing. Every function is a pure function of time.
(function () {
  const G = globalThis.G, U = globalThis.U;
  const W = G.W, H = G.H;
  const { clamp, ease } = U;

  const C = {
    ink: '#0d1220', surface: '#161c2e', sheet: '#121828', cardMid: '#232b4a', paper: '#eee6d8', muted: '#a39c90',
    brass: '#c8a35b', brassText: '#e0c48a', line: '#2a3248',
    waves: ['#1b2440', '#26304d', '#2e2a3f', '#3a3324'],
  };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };

  // ---------- the app's waves (WavyBackground.jsx), as a function of time ----------
  const WAVES = [
    { yOffset: 0.05, speed: 0.0008, colorIdx: 2, freq: 2.0, amp: 0.05, scale: 0.12, perspective: 0.08 },
    { yOffset: 0.18, speed: 0.0012, colorIdx: 0, freq: 2.8, amp: 0.07, scale: 0.22, perspective: 0.18 },
    { yOffset: 0.35, speed: 0.0016, colorIdx: 1, freq: 3.8, amp: 0.09, scale: 0.34, perspective: 0.30 },
    { yOffset: 0.52, speed: 0.0022, colorIdx: 2, freq: 5.0, amp: 0.11, scale: 0.50, perspective: 0.50 },
    { yOffset: 0.68, speed: 0.0026, colorIdx: 3, freq: 5.8, amp: 0.12, scale: 0.62, perspective: 0.64 },
    { yOffset: 0.80, speed: 0.0032, colorIdx: 1, freq: 6.5, amp: 0.13, scale: 0.80, perspective: 0.80 },
    { yOffset: 0.93, speed: 0.0038, colorIdx: 0, freq: 8.0, amp: 0.15, scale: 1.00, perspective: 1.00 },
  ];
  const ORBS = [
    { x: 0.15, y: 0.25, r: 0.28, colorIdx: 0, speed: 0.483, phase: 0 }, { x: 0.80, y: 0.15, r: 0.22, colorIdx: 1, speed: 0.460, phase: 2.1 },
    { x: 0.55, y: 0.60, r: 0.35, colorIdx: 2, speed: 0.510, phase: 4.2 }, { x: 0.25, y: 0.75, r: 0.20, colorIdx: 3, speed: 0.470, phase: 1.3 },
    { x: 0.90, y: 0.70, r: 0.25, colorIdx: 0, speed: 0.495, phase: 3.5 },
  ];
  const STEPS_PER_SECOND = 144, STEPS = 120;
  function waves(ctx, t, { colors = C.waves, bg = C.ink, x0 = 0, y0 = 0, w = W, h = H, vignette = true } = {}) {
    ctx.save();
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, w, h);
    ctx.translate(x0, y0);
    const waveY = (xn, wv, wt) => {
      const base = wv.yOffset * h, diag = -xn * h * 0.20;
      return base + diag + Math.sin(xn * wv.freq + wt * 0.6) * h * wv.amp + Math.sin(xn * wv.freq * 1.7 + wt * 0.4 + 1.1) * h * wv.amp * 0.45
        + Math.sin(xn * wv.freq * 3.1 + wt * 0.85 + 2.3) * h * wv.amp * 0.20 + Math.cos(xn * wv.freq * 0.6 + wt * 0.25) * h * wv.amp * 0.30;
    };
    ORBS.forEach((o) => {
      const [r, g, b] = rgb(colors[o.colorIdx % colors.length]);
      const cx = (o.x + Math.sin(t * o.speed + o.phase) * 0.06) * w, cy = (o.y + Math.cos(t * o.speed + o.phase + 1) * 0.04) * h;
      const rad = o.r * Math.min(w, h) * (0.85 + 0.15 * Math.sin(t * o.speed * 0.8 + o.phase));
      const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      gr.addColorStop(0, `rgba(${r},${g},${b},0.18)`); gr.addColorStop(0.4, `rgba(${r},${g},${b},0.07)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
    });
    WAVES.forEach((wv, i) => {
      const wt = i * 1.4 + t * STEPS_PER_SECOND * wv.speed;
      const [r, g, b] = rgb(colors[wv.colorIdx % colors.length]);
      const op = 0.15 + wv.perspective * 0.45 + (0.5 + 0.5 * Math.sin(wt * 0.22 + i * 1.9)) * 0.35;
      const halfW = h * (0.06 + wv.scale * 0.10);
      for (const [wm, a] of [[7, 0.018], [5, 0.04], [3, 0.08], [1.6, 0.16], [0.7, 0.28]]) {
        ctx.beginPath();
        for (let k = 0; k <= STEPS; k++) { const xn = k / STEPS, ps = 0.7 + 0.3 * wv.perspective + xn * 0.15; const x = xn * (w + 200) - 100, y = waveY(xn, wv, wt) - halfW * wm * ps; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        for (let k = STEPS; k >= 0; k--) { const xn = k / STEPS, ps = 0.7 + 0.3 * wv.perspective + xn * 0.15; ctx.lineTo(xn * (w + 200) - 100, waveY(xn, wv, wt) + halfW * wm * ps); }
        ctx.closePath(); ctx.fillStyle = `rgba(${r},${g},${b},${(op * a).toFixed(3)})`; ctx.fill();
      }
      if (wv.perspective > 0.45) {
        ctx.beginPath();
        for (let k = 0; k <= STEPS; k++) { const xn = k / STEPS; const x = xn * (w + 200) - 100, y = waveY(xn, wv, wt) - halfW * 0.08; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        for (let k = STEPS; k >= 0; k--) { const xn = k / STEPS; ctx.lineTo(xn * (w + 200) - 100, waveY(xn, wv, wt) + halfW * 0.08); }
        ctx.closePath(); ctx.fillStyle = `rgba(255,255,255,${(op * 0.12 * wv.perspective).toFixed(3)})`; ctx.fill();
      }
    });
    if (vignette) {
      const gr = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, Math.max(w, h) * 0.85);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.72)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  // ---------- text ----------
  const SERIF = 'Newsreader', SANS = 'Instrument Sans';
  function wrap(ctx, str, size, maxW, fam, weight = 400) {
    const words = String(str).split(' '), lines = []; let cur = '';
    for (const w of words) { const nx = cur ? cur + ' ' + w : w; if (G.measure(ctx, nx, size, fam, weight) > maxW && cur) { lines.push(cur); cur = w; } else cur = nx; }
    if (cur) lines.push(cur); return lines;
  }
  // a feathered ink backing with no edge (the app's ui-on-waves), behind a block of text
  function feather(ctx, cx, cy, w, h, a = 0.7) {
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6);
    g.addColorStop(0, rgba(C.ink, a)); g.addColorStop(0.6, rgba(C.ink, a * 0.75)); g.addColorStop(1, rgba(C.ink, 0));
    ctx.translate(cx, cy); ctx.scale(1, h / Math.max(w, h)); ctx.translate(-cx, -cy);
    ctx.fillStyle = g; ctx.fillRect(cx - w, cy - Math.max(w, h), w * 2, Math.max(w, h) * 2);
    ctx.restore();
  }
  // the story caption: Newsreader, paper colour, on a feathered ink backing
  function caption(ctx, text, { cx, y, maxW, alpha = 1, size = 62 } = {}) {
    const lines = wrap(ctx, text, size, maxW, SERIF, 500);
    const lh = size * 1.18, hgt = lines.length * lh;
    feather(ctx, cx, y + hgt / 2 - size * 0.7, maxW * 0.75, hgt + 120, 0.78 * alpha);
    lines.forEach((ln, i) => G.text(ctx, ln, cx, y + i * lh, { size, fam: SERIF, weight: 500, color: C.paper, align: 'center', alpha, boil: 0 }));
    return hgt;
  }
  function eyebrow(ctx, text, x, y, { align = 'left', alpha = 1, color = C.brassText, size = 30 } = {}) {
    const s = String(text).toUpperCase().split('').join(' ');
    G.text(ctx, s, x, y, { size, fam: SANS, weight: 600, color, align, alpha, boil: 0 });
  }

  // ---------- the whisper card (the app's plain card: linear-gradient(165deg, card-mid, surface), radius 22, grain) ----------
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function card(ctx, x, y, w, h, { r = 44, alpha = 1, seed = 1 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    const ang = (165 * Math.PI) / 180, dx = Math.sin(ang), dy = -Math.cos(ang);
    const cx = x + w / 2, cy = y + h / 2, len = Math.abs(w * dx) / 2 + Math.abs(h * dy) / 2;
    const g = ctx.createLinearGradient(cx - dx * len, cy - dy * len, cx + dx * len, cy + dy * len);
    g.addColorStop(0, C.cardMid); g.addColorStop(1, C.surface);
    rr(ctx, x, y, w, h, r); ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let i = 0; i < 220; i++) ctx.fillRect(x + U.hash(i, seed) * w, y + U.hash(i, seed + 7) * h, 2, 2);
    ctx.restore();
  }
  // A whisper as the app shows it: card, brass eyebrow, serif text. `reveal` 0..1 types the words in.
  function whisper(ctx, text, cx, cy, { w = 820, size = 56, label = 'whisper', reveal = 1, pop = 1, alpha = 1, seed = 1, footer } = {}) {
    const pad = 64, lines = wrap(ctx, text, size, w - pad * 2, SERIF, 400);
    const lh = size * 1.38, h = pad * 2 + 54 + lines.length * lh + (footer ? 56 : 0);
    const s = ease.outBack(clamp(pop), 1.4);
    if (s <= 0.01) return h;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
    const x = cx - w / 2, y = cy - h / 2;
    card(ctx, x, y, w, h, { alpha, seed });
    eyebrow(ctx, String(label).replace(/[.!?]+$/, ''), x + pad, y + pad + 12, { alpha });
    const words = String(text).split(' ');
    let left = Math.ceil(clamp(reveal) * words.length);
    lines.forEach((ln, i) => {
      const lw = ln.split(' '), shown = lw.slice(0, Math.max(0, left)).join(' '); left -= lw.length;
      if (shown) G.text(ctx, shown, x + pad, y + pad + 54 + (i + 0.75) * lh, { size, fam: SERIF, weight: 400, color: C.paper, alpha, boil: 0 });
    });
    if (footer) G.text(ctx, footer, x + pad, y + h - pad + 8, { size: 28, fam: SANS, weight: 500, color: C.muted, alpha, boil: 0 });
    ctx.restore();
    return h;
  }
  // a small folded whisper (before it opens)
  function folded(ctx, cx, cy, { s = 1, seed = 1 } = {}) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    card(ctx, -46, -34, 92, 68, { r: 16, seed });
    ctx.fillStyle = rgba(C.brass, 0.7); ctx.fillRect(-30, -2, 60, 4);
    ctx.restore();
  }

  // ---------- a full-screen card on the waves: the question at the end, or a cliffhanger ----------
  function endCard(ctx, t, text, { t0 = 0, safe = G.SAFE, sub } = {}) {
    waves(ctx, t);
    const cx = safe.x + safe.w / 2, size = text.length > 40 ? 70 : text.length > 18 ? 74 : 88;
    const lines = wrap(ctx, text, size, safe.w - 10, SERIF, 500);
    const lh = size * 1.12, y0 = safe.y + safe.h * 0.42 - (lines.length - 1) * lh / 2;
    feather(ctx, cx, y0 + ((lines.length - 1) * lh) / 2 - 20, safe.w * 0.6, lines.length * lh + 200, 0.6);
    lines.forEach((ln, i) => {
      const a = clamp((t - t0 - 0.15 - i * 0.3) / 0.35);
      G.text(ctx, ln, cx, y0 + i * lh + (1 - a) * 16, { size, fam: SERIF, weight: 500, color: C.paper, align: 'center', alpha: a, boil: 0 });
    });
    // the brass short line, like the current tab
    const la = clamp((t - t0 - 0.4 - lines.length * 0.3) / 0.4);
    ctx.save(); ctx.globalAlpha = la; ctx.fillStyle = C.brass; rr(ctx, cx - 40 * la, y0 + lines.length * lh - 30, 80 * la, 6, 3); ctx.fill(); ctx.restore();
    if (sub) G.text(ctx, sub, cx, y0 + lines.length * lh + 50, { size: 36, fam: SANS, weight: 500, color: C.muted, align: 'center', alpha: la, boil: 0 });
  }

  // ---------- colour grade: pulls any scene into the app's deep, quiet palette ----------
  function grade(ctx, { strength = 1, warm = 0.5, light = [W / 2, H * 0.4] } = {}) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * strength; ctx.fillStyle = '#7880A8'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(light[0], light[1], 60, W / 2, H * 0.55, H * 0.85);
    g.addColorStop(0, 'rgba(255,236,200,0)'); g.addColorStop(1, rgba(C.ink, 0.75 * strength));
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const b = ctx.createRadialGradient(light[0], light[1], 0, light[0], light[1], 520);
    b.addColorStop(0, rgba(C.brass, 0.16 * warm)); b.addColorStop(1, rgba(C.brass, 0));
    ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  function glow(ctx, x, y, r, a = 0.5, col = C.brassText) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  }

  // ---------- detailed places, in the app's palette (ground line ~1520) ----------
  const P = {
    wall: '#2b3150', wall2: '#33304a', wall3: '#3a3552', winOn: '#e0c48a', winOff: '#1a2036', ground: '#262b3e', ground2: '#30364c',
    wood: '#5a4636', wood2: '#4a3a2e', leaf: '#2f4a46', leaf2: '#3a5a52', red: '#8e3a3a', teal: '#2f5e6e', cream: '#d9d0c0',
  };
  const T = () => G.t || 0;
  const GROUND = 1520;
  function skyWaves(ctx, t, h = 1100) { waves(ctx, t, { h, vignette: false }); }
  function building(ctx, x, top, w, col, seed) {
    G.rrect(ctx, x, top, w, GROUND - top + 20, 4, { fill: col, lw: 4, seed, hatch: { color: 'rgba(0,0,0,0.14)', gap: 10 } });
    for (let wy = top + 40; wy < GROUND - 140; wy += 110) for (let wx = x + 30; wx < x + w - 50; wx += 76) {
      const on = U.hash(wx, wy + seed) > 0.45;
      G.rrect(ctx, wx, wy, 42, 62, 3, { fill: on ? P.winOn : P.winOff, lw: 3, seed: wx * 3 + wy });
      if (on && U.hash(wx + 1, wy) > 0.6) G.line(ctx, [[wx + 21, wy], [wx + 21, wy + 62]], { color: 'rgba(0,0,0,0.25)', lw: 3, seed: wx + wy }); // a curtain
    }
    G.rrect(ctx, x + w * 0.35, top - 26, 40, 26, 2, { fill: P.wall3, lw: 3, seed: seed + 1 }); // a chimney
  }
  function lamp(ctx, x, t, { h = 560, on = true } = {}) {
    G.line(ctx, [[x, GROUND + 10], [x, GROUND - h]], { color: '#1a1e2c', lw: 10, seed: x });
    G.line(ctx, [[x, GROUND - h], [x + 60, GROUND - h - 20]], { color: '#1a1e2c', lw: 8, seed: x + 1 });
    G.ellipse(ctx, x + 66, GROUND - h - 6, 26, 16, { fill: on ? P.winOn : '#3a3a44', lw: 4, seed: x + 2 });
    if (on) glow(ctx, x + 66, GROUND - h + 10, 300, 0.32 + 0.03 * Math.sin(t * 7 + x));
  }
  function tree(ctx, x, y, s, seed) {
    G.rrect(ctx, x - 16 * s, y - 260 * s, 32 * s, 260 * s, 8, { fill: P.wood2, lw: 4, seed });
    for (const [dx, dy, r] of [[0, -360, 150], [-90, -300, 110], [90, -300, 115], [0, -470, 110]]) G.ellipse(ctx, x + dx * s, y + dy * s, r * s, r * 0.9 * s, { fill: U.hash(seed, dx) > 0.5 ? P.leaf : P.leaf2, lw: 4, seed: seed + dx, hatch: { color: 'rgba(0,0,0,0.18)', gap: 8 } });
  }
  function car(ctx, x, y, col, seed, dent = false) {
    G.rrect(ctx, x, y - 170, 520, 150, 46, { fill: col, lw: 5, seed, hatch: { color: 'rgba(0,0,0,0.15)', gap: 8 } });
    G.rrect(ctx, x + 90, y - 250, 320, 110, 36, { fill: col, lw: 5, seed: seed + 1 });
    G.rrect(ctx, x + 115, y - 236, 125, 84, 12, { fill: '#41506e', lw: 4, seed: seed + 2 });
    G.rrect(ctx, x + 262, y - 236, 125, 84, 12, { fill: '#41506e', lw: 4, seed: seed + 3 });
    for (const wx of [x + 110, x + 410]) { G.ellipse(ctx, wx, y - 20, 54, 54, { fill: '#14161e', lw: 5, seed: wx }); G.ellipse(ctx, wx, y - 20, 22, 22, { fill: '#6a6e7a', lw: 3, seed: wx + 1 }); }
    G.ellipse(ctx, x + 500, y - 120, 16, 12, { fill: P.winOn, lw: 3, seed: seed + 5 });
    if (dent) G.line(ctx, [[x + 40, y - 140], [x + 70, y - 110], [x + 50, y - 80], [x + 85, y - 60]], { color: '#2a1010', lw: 6, seed: seed + 6 });
  }
  function birds(ctx, t, n = 4, y0 = 420) {
    for (let i = 0; i < n; i++) {
      const x = ((t * (40 + i * 9) + U.hash(i, 9) * W) % (W + 200)) - 100, y = y0 + U.hash(i, 3) * 200 + Math.sin(t * 2 + i) * 10;
      const f = Math.sin(t * 9 + i * 2) * 10;
      G.line(ctx, [[x - 18, y - f], [x, y], [x + 18, y - f]], { color: '#11131c', lw: 4, seed: 900 + i });
    }
  }
  function steam(ctx, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.5 + i / 3) % 1);
      ctx.save(); ctx.globalAlpha = 0.35 * (1 - k);
      G.line(ctx, [[x + i * 14 - 14, y - k * 120], [x + i * 14 - 4 + Math.sin(t * 3 + i) * 10, y - 40 - k * 120], [x + i * 14 - 14, y - 80 - k * 120]], { color: '#d8d4cc', lw: 4, seed: 950 + i });
      ctx.restore();
    }
  }

  const bg = {};
  bg.street = (ctx) => {
    const t = T();
    skyWaves(ctx, t);
    G.ellipse(ctx, 880, 560, 54, 54, { fill: '#e9dfc7', lw: 3, seed: 1001 }); glow(ctx, 880, 560, 220, 0.18, '#e9dfc7'); // the moon
    building(ctx, -40, 840, 280, P.wall, 11); building(ctx, 230, 700, 260, P.wall2, 12); building(ctx, 480, 820, 250, P.wall3, 13); building(ctx, 720, 660, 400, P.wall, 14);
    G.line(ctx, [[-20, 620], [W + 20, 560]], { color: '#11131c', lw: 3, seed: 1002 }); // power line
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: P.ground, lw: 5, seed: 1003, hatch: { color: 'rgba(255,255,255,0.04)', gap: 12 } });
    G.line(ctx, [[-20, GROUND + 140], [W + 20, GROUND + 140]], { color: '#3a4058', lw: 6, seed: 1004 }); // kerb
    for (let x = 40; x < W; x += 220) G.rrect(ctx, x, GROUND + 260, 110, 14, 4, { fill: '#7d7660', lw: 0, seed: x }); // road markings
    lamp(ctx, 120, t); lamp(ctx, 930, t);
    birds(ctx, t, 3, 380);
  };
  bg.city = bg.street;
  bg.car = (ctx) => { bg.street(ctx); car(ctx, 560, GROUND + 120, P.red, 1101, true); };
  bg.bus = (ctx) => {
    bg.street(ctx);
    G.rrect(ctx, -80, 840, 1240, 740, 40, { fill: '#a8843a', lw: 6, seed: 1201, hatch: { color: 'rgba(0,0,0,0.15)', gap: 9 } });
    for (let x = 0; x < 1100; x += 260) { G.rrect(ctx, x, 900, 220, 200, 12, { fill: '#3e4a68', lw: 5, seed: 1202 + x }); glow(ctx, x + 110, 1000, 140, 0.12); }
    G.rrect(ctx, -60, 1180, 1200, 30, 4, { fill: '#6e5626', lw: 0, seed: 1206 });
    G.rrect(ctx, 760, 860, 200, 54, 8, { fill: '#151a28', lw: 4, seed: 1207 }); G.text(ctx, '42', 860, 902, { size: 40, fam: SANS, weight: 700, color: '#f0c070', align: 'center', boil: 0 });
  };
  bg.park = (ctx) => {
    const t = T();
    skyWaves(ctx, t);
    G.poly(ctx, [[-50, 1180], [300, 1080], [700, 1150], [W + 50, 1060], [W + 50, GROUND], [-50, GROUND]], { fill: '#24384a', lw: 4, seed: 1301 }); // far hills
    tree(ctx, 130, GROUND + 20, 1.2, 1310); tree(ctx, 950, GROUND + 20, 1.35, 1320); tree(ctx, 560, 1260, 0.6, 1330);
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#2a4440', lw: 5, seed: 1302, hatch: { color: 'rgba(0,0,0,0.15)', gap: 9 } });
    G.rrect(ctx, 600, GROUND - 120, 300, 26, 6, { fill: P.wood, lw: 4, seed: 1303 }); G.rrect(ctx, 600, GROUND - 190, 300, 22, 6, { fill: P.wood, lw: 4, seed: 1304 }); // bench
    lamp(ctx, 380, t, { h: 480 });
    for (let i = 0; i < 6; i++) { const x = (t * 30 + i * 180) % W, y = GROUND - 300 - Math.abs(Math.sin(t + i)) * 300; glow(ctx, x, y, 14, 0.5, '#f0e0a0'); } // fireflies
  };
  bg.beach = (ctx, sunset = false) => {
    const t = T();
    skyWaves(ctx, t, 1100);
    if (sunset) { const g = ctx.createLinearGradient(0, 700, 0, 1100); g.addColorStop(0, 'rgba(200,120,90,0)'); g.addColorStop(1, 'rgba(210,130,90,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 700, W, 400); }
    G.ellipse(ctx, 740, sunset ? 1060 : 520, sunset ? 120 : 70, sunset ? 120 : 70, { fill: sunset ? '#e8a660' : '#e9dfc7', lw: 4, seed: 1401 });
    glow(ctx, 740, sunset ? 1060 : 520, 360, sunset ? 0.35 : 0.15, sunset ? '#f0b070' : '#e9dfc7');
    G.poly(ctx, [[-50, 1080], [W + 50, 1080], [W + 50, 1300], [-50, 1300]], { fill: '#1f3452', lw: 5, seed: 1402 });
    for (let i = 0; i < 9; i++) { const x = ((i * 140 + t * 25) % (W + 100)) - 50, y = 1110 + (i % 3) * 55; G.line(ctx, [[x, y], [x + 70, y]], { color: 'rgba(238,230,216,0.45)', lw: 4, seed: 1403 + i }); }
    G.poly(ctx, [[820, 1080], [880, 1000], [900, 1080]], { fill: '#e8e0d0', lw: 3, seed: 1415 }); // a sail far out
    G.poly(ctx, [[-50, 1290], [W + 50, 1250], [W + 50, H + 50], [-50, H + 50]], { fill: '#8a7458', lw: 5, seed: 1409, hatch: { color: 'rgba(0,0,0,0.12)', gap: 8 } });
    const fy = 1280 + Math.sin(t * 0.8) * 14; G.line(ctx, [[-20, fy + 10], [W / 2, fy - 8], [W + 20, fy - 18]], { color: 'rgba(238,230,216,0.7)', lw: 6, seed: 1410 }); // the foam line
    G.line(ctx, [[160, 1520], [200, 1180]], { color: P.wood, lw: 8, seed: 1411 }); G.poly(ctx, [[40, 1210], [200, 1110], [360, 1210]], { fill: '#8e3a3a', lw: 5, seed: 1412 }); // umbrella
    G.rrect(ctx, 820, 1500, 120, 80, 10, { fill: '#2f5e6e', lw: 4, seed: 1413 }); // a cool box
    birds(ctx, t, 3, 460);
  };
  bg.sunset = (ctx) => bg.beach(ctx, true);
  bg.kitchen = (ctx) => {
    const t = T();
    ctx.fillStyle = '#272a40'; ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 90) G.line(ctx, [[x, 0], [x, 1180]], { color: 'rgba(0,0,0,0.12)', lw: 3, seed: 1500 + x }); // wallpaper stripes
    ctx.save(); ctx.beginPath(); ctx.rect(600, 520, 340, 420); ctx.clip(); waves(ctx, t, { x0: 600, y0: 520, w: 340, h: 420, vignette: false }); ctx.restore(); // the waves outside
    G.rrect(ctx, 600, 520, 340, 420, 6, { fill: null, stroke: P.wood, lw: 14, seed: 1501 });
    G.line(ctx, [[770, 520], [770, 940]], { color: P.wood, lw: 12, seed: 1502 });
    G.poly(ctx, [[570, 500], [640, 500], [620, 980], [570, 980]], { fill: '#5c3a48', lw: 4, seed: 1503 }); G.poly(ctx, [[970, 500], [900, 500], [920, 980], [970, 980]], { fill: '#5c3a48', lw: 4, seed: 1504 }); // curtains
    G.rrect(ctx, 60, 560, 380, 18, 4, { fill: P.wood, lw: 4, seed: 1505 }); G.rrect(ctx, 60, 760, 380, 18, 4, { fill: P.wood, lw: 4, seed: 1506 }); // shelves
    for (let i = 0; i < 4; i++) G.rrect(ctx, 80 + i * 90, 470, 60, 90, 10, { fill: ['#c8a35b', '#6e8b74', '#8e3a3a', '#d9d0c0'][i], lw: 4, seed: 1507 + i });
    G.rrect(ctx, 110, 690, 70, 70, 8, { fill: '#6b4a35', lw: 4, seed: 1512 }); for (let i = 0; i < 5; i++) G.ellipse(ctx, 145 + (i - 2) * 22, 660 - Math.abs(i - 2) * 10, 22, 40, { fill: P.leaf2, lw: 3, seed: 1513 + i });
    G.rrect(ctx, -40, 820, 200, 520, 16, { fill: '#c9c4bc', lw: 5, seed: 1520 }); // fridge with notes
    for (let i = 0; i < 3; i++) G.rrect(ctx, 20 + (i % 2) * 60, 880 + i * 110, 70, 80, 4, { fill: ['#e0c48a', '#eee6d8', '#c98f8f'][i], lw: 3, seed: 1521 + i });
    G.line(ctx, [[W / 2 - 120, -50], [W / 2 - 120, 330]], { color: '#11131c', lw: 5, seed: 1540 }); // the lamp over the table
    G.poly(ctx, [[W / 2 - 210, 410], [W / 2 - 160, 330], [W / 2 - 80, 330], [W / 2 - 30, 410]], { fill: '#a8843a', lw: 5, seed: 1541 });
    glow(ctx, W / 2 - 120, 440, 520, 0.28);
  };
  bg.home = bg.kitchen;
  bg.office = (ctx, late = false) => {
    const t = T();
    ctx.fillStyle = late ? '#1c2132' : '#2c3246'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(40, 300, W - 80, 560); ctx.clip(); waves(ctx, t, { x0: 40, y0: 300, w: W - 80, h: 560, vignette: false });
    for (let x = 60; x < W; x += 140) { const top = 560 + U.hash(x, 1) * 180; G.rrect(ctx, x, top, 110, 400, 2, { fill: '#151a2a', lw: 0, seed: x }); for (let k = 0; k < 6; k++) if (U.hash(x, k) > 0.5) G.rrect(ctx, x + 14 + (k % 2) * 48, top + 30 + Math.floor(k / 2) * 70, 30, 34, 2, { fill: P.winOn, lw: 0, seed: x + k }); }
    ctx.restore();
    for (let x = 40; x < W; x += (W - 80) / 3) G.line(ctx, [[x, 300], [x, 860]], { color: '#11131c', lw: 10, seed: 1600 + x });
    for (const x of [200, 760]) { G.rrect(ctx, x - 120, 120, 240, 30, 8, { fill: late ? '#3a3f52' : '#dde6f0', lw: 4, seed: 1610 + x }); if (!late) glow(ctx, x, 150, 300, 0.12, '#dde6f0'); } // strip lights
    G.rrect(ctx, -40, 1180, W + 80, 40, 6, { fill: '#5a4f48', lw: 5, seed: 1620 });
    for (const x of [120, 700]) { G.rrect(ctx, x, 1010, 220, 150, 10, { fill: '#151a28', lw: 5, seed: 1621 + x }); G.rrect(ctx, x + 12, 1022, 196, 116, 6, { fill: '#2e4a6a', lw: 0, seed: 1622 + x }); glow(ctx, x + 110, 1080, 180, late ? 0.28 : 0.12, '#8fb4e0'); G.rrect(ctx, x + 95, 1160, 30, 22, 2, { fill: '#151a28', lw: 3, seed: 1623 + x }); }
    G.rrect(ctx, 480, 1100, 80, 80, 8, { fill: '#6b4a35', lw: 4, seed: 1630 }); for (let i = 0; i < 5; i++) G.ellipse(ctx, 520 + (i - 2) * 24, 1070 - Math.abs(i - 2) * 14, 22, 44, { fill: P.leaf2, lw: 3, seed: 1631 + i });
    G.rrect(ctx, 960, 1240, 90, 260, 10, { fill: '#c9c4bc', lw: 4, seed: 1640 }); G.ellipse(ctx, 1005, 1215, 42, 56, { fill: '#5a8ab0', lw: 4, seed: 1641 }); // water cooler
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#30364c', lw: 5, seed: 1650, hatch: { color: 'rgba(255,255,255,0.04)', gap: 12 } });
  };
  bg.officeLate = (ctx) => bg.office(ctx, true);
  bg.cafe = (ctx) => {
    const t = T();
    ctx.fillStyle = '#2e2838'; ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 60) G.line(ctx, [[x, 0], [x, 1200]], { color: 'rgba(0,0,0,0.12)', lw: 3, seed: 1700 + x });
    G.rrect(ctx, 120, 480, 820, 330, 10, { fill: '#1f2a26', lw: 6, seed: 1701 }); // menu board
    for (let i = 0; i < 4; i++) { G.line(ctx, [[170, 560 + i * 60], [520 + U.hash(i, 2) * 200, 560 + i * 60]], { color: 'rgba(238,230,216,0.55)', lw: 4, seed: 1702 + i }); G.text(ctx, ['2.50', '3.00', '3.20', '2.80'][i], 880, 572 + i * 60, { size: 34, fam: SANS, weight: 600, color: '#e0c48a', align: 'right', boil: 0 }); }
    for (let x = 80; x < W; x += 250) { G.line(ctx, [[x, -20], [x, 300]], { color: '#11131c', lw: 4, seed: 1710 + x }); G.ellipse(ctx, x, 330, 50, 34, { fill: '#c8a35b', lw: 4, seed: 1711 + x }); glow(ctx, x, 350, 240, 0.3); }
    G.rrect(ctx, -40, 1200, W + 80, 360, 6, { fill: '#4a3a2e', lw: 6, seed: 1720, hatch: { color: 'rgba(0,0,0,0.18)', gap: 9 } }); // counter
    G.rrect(ctx, 720, 1060, 160, 140, 12, { fill: '#6e6a72', lw: 5, seed: 1721 }); steam(ctx, 800, 1050, t); // the espresso machine
    for (let i = 0; i < 3; i++) G.rrect(ctx, 120 + i * 70, 1150, 50, 50, 6, { fill: '#eee6d8', lw: 3, seed: 1722 + i }); // cups
  };
  bg.classroom = (ctx) => {
    const t = T();
    ctx.fillStyle = '#2a2f3e'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 80, 420, 920, 520, 10, { fill: '#1f3329', lw: 8, seed: 1801 });
    G.text(ctx, 'Monday', 160, 540, { size: 54, fam: 'Gochi Hand', weight: 400, color: 'rgba(238,230,216,0.7)', boil: 0.3 });
    G.line(ctx, [[160, 620], [700, 620]], { color: 'rgba(238,230,216,0.5)', lw: 5, seed: 1802 }); G.line(ctx, [[160, 700], [560, 700]], { color: 'rgba(238,230,216,0.5)', lw: 5, seed: 1803 });
    G.rrect(ctx, 80, 940, 920, 24, 4, { fill: P.wood, lw: 4, seed: 1804 });
    G.ellipse(ctx, 900, 260, 60, 60, { fill: '#e8e0d0', lw: 5, seed: 1805 }); G.line(ctx, [[900, 260], [900 + Math.cos(t * 0.4) * 40, 260 + Math.sin(t * 0.4) * 40]], { color: '#1a1420', lw: 5, seed: 1806 });
    for (let i = 0; i < 5; i++) G.rrect(ctx, 120 + i * 170, 230, 120, 150, 6, { fill: ['#8e3a3a', '#c8a35b', '#2f5e6e', '#6e8b74', '#7e6aa2'][i], lw: 4, seed: 1810 + i }); // kids' drawings
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#4a3c32', lw: 5, seed: 1820, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
  };
  bg.bedroom = (ctx) => {
    const t = T();
    ctx.fillStyle = '#24263a'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(120, 420, 340, 420); ctx.clip(); waves(ctx, t, { x0: 120, y0: 420, w: 340, h: 420, vignette: false }); ctx.restore();
    G.rrect(ctx, 120, 420, 340, 420, 6, { fill: null, stroke: P.wood, lw: 12, seed: 1901 }); G.line(ctx, [[290, 420], [290, 840]], { color: P.wood, lw: 10, seed: 1902 });
    for (let i = 0; i < 14; i++) { const x = 60 + i * 72, y = 300 + Math.sin(i * 0.9) * 26; G.ellipse(ctx, x, y, 9, 9, { fill: '#f0d090', lw: 0, seed: 1910 + i }); glow(ctx, x, y, 40, 0.35 + 0.15 * Math.sin(t * 3 + i)); } // fairy lights
    G.line(ctx, Array.from({ length: 15 }, (_, i) => [60 + i * 72, 300 + Math.sin(i * 0.9) * 26 - 8]), { color: '#11131c', lw: 3, seed: 1925 });
    for (let i = 0; i < 3; i++) G.rrect(ctx, 620 + i * 130, 440, 110, 150, 6, { fill: ['#7e6aa2', '#8e3a3a', '#2f5e6e'][i], lw: 4, seed: 1930 + i }); // posters
    G.rrect(ctx, 600, 820, 300, 16, 4, { fill: P.wood, lw: 4, seed: 1940 }); for (let i = 0; i < 6; i++) G.rrect(ctx, 620 + i * 42, 730, 32, 90, 4, { fill: ['#c8a35b', '#6e8b74', '#8e3a3a', '#d9d0c0', '#2f5e6e', '#7e6aa2'][i], lw: 3, seed: 1941 + i }); // books
    G.rrect(ctx, 520, 1060, 520, 200, 12, { fill: '#3e4a6a', lw: 6, seed: 1950, hatch: { color: 'rgba(0,0,0,0.2)', gap: 8 } }); G.rrect(ctx, 540, 1000, 180, 80, 20, { fill: '#d9d0c0', lw: 5, seed: 1951 }); // bed
    G.rrect(ctx, 400, 1100, 100, 160, 6, { fill: P.wood2, lw: 4, seed: 1952 }); G.rrect(ctx, 425, 1050, 50, 50, 6, { fill: '#151a28', lw: 3, seed: 1953 }); glow(ctx, 450, 1075, 60, 0.3, '#8fb4e0'); // bedside + phone
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#352c32', lw: 5, seed: 1960 });
    G.ellipse(ctx, W / 2, GROUND + 140, 300, 60, { fill: '#5c3a48', lw: 4, seed: 1961 }); // rug
  };
  bg.door = (ctx) => {
    const t = T();
    ctx.fillStyle = '#2e3148'; ctx.fillRect(0, 0, W, H);
    for (let y = 100; y < H; y += 70) G.line(ctx, [[-100, y], [W + 100, y + 4]], { color: 'rgba(0,0,0,0.2)', lw: 3, seed: 2000 + y });
    G.rrect(ctx, W / 2 - 250, 400, 500, 1120, 6, { fill: P.wood2, lw: 6, seed: 2001 });
    G.rrect(ctx, W / 2 - 210, 440, 420, 1080, 6, { fill: P.teal, lw: 6, seed: 2002, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
    for (const [px, py] of [[W / 2 - 170, 600], [W / 2 + 20, 600], [W / 2 - 170, 1020], [W / 2 + 20, 1020]]) G.rrect(ctx, px, py, 150, 340, 6, { fill: null, stroke: 'rgba(0,0,0,0.3)', lw: 5, seed: px + py });
    G.ellipse(ctx, W / 2 + 160, 1000, 16, 16, { fill: '#c8a35b', lw: 4, seed: 2003 });
    G.rrect(ctx, W / 2 - 50, 520, 100, 26, 4, { fill: '#a8843a', lw: 4, seed: 2004 }); // letterbox
    G.text(ctx, '7', W / 2, 500, { size: 56, fam: SERIF, weight: 600, color: '#c8a35b', align: 'center', boil: 0 }); // house number
    G.rrect(ctx, W / 2 + 280, 640, 60, 110, 10, { fill: '#e0c48a', lw: 5, seed: 2005 }); glow(ctx, W / 2 + 310, 700, 380, 0.3 + 0.02 * Math.sin(t * 9)); // porch lamp
    G.rrect(ctx, W / 2 - 400, 1340, 140, 180, 14, { fill: '#6b4a35', lw: 5, seed: 2006 }); for (let i = 0; i < 6; i++) G.ellipse(ctx, W / 2 - 330 + (i - 2.5) * 26, 1300 - Math.abs(i - 2.5) * 16, 24, 56, { fill: P.leaf2, lw: 3, seed: 2007 + i }); // plant
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#3a3642', lw: 5, seed: 2020 });
    G.rrect(ctx, W / 2 - 220, GROUND + 10, 440, 90, 10, { fill: '#5a4636', lw: 4, seed: 2021, hatch: { color: 'rgba(0,0,0,0.25)', gap: 6 } }); // doormat
  };

  globalThis.Look = { C, rgba, waves, wrap, feather, caption, eyebrow, card, whisper, folded, endCard, grade, glow, bg, SERIF, SANS };
})();
