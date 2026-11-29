// THE FILM: Floating Secrets. Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, notes } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const CX = SAFE.x + SAFE.w / 2;
  const GROUND = 1520;

  const SK = Ch.SKIN_TONES || ['#F1C9A5', '#E0AC86', '#C68863', '#A86B48', '#7F4E33', '#5C3824'];
  const CAST = {
    // walkers in the opening street
    a: { skin: SK[1], hair: '#2A1C14', hairStyle: 'curly', outfit: 'tee', shirt: '#D9824B', bottoms: 'pants', shorts: '#38405A' },
    b: { skin: SK[3], hair: '#15100C', hairStyle: 'short', outfit: 'shirt', shirt: '#7FA6C9', bottoms: 'pants', shorts: '#2E3340', glasses: 'square' },
    c: { skin: SK[0], hair: '#8A5A2B', hairStyle: 'ponytail', outfit: 'hoodie', shirt: '#9B7BB8', bottoms: 'skirt', shorts: '#3B3550' },
    you: { skin: SK[2], hair: '#1A120E', hairStyle: 'quiff', outfit: 'hoodie', shirt: '#2F6B6B', bottoms: 'pants', shorts: '#272B38' },
    // people in the middle of the film (episode.people[].cast)
    driver: { skin: SK[2], hair: '#1E1612', hairStyle: 'short', facialHair: 'mustache', outfit: 'shirt', shirt: '#3F5E8C', bottoms: 'pants', shorts: '#232838', headwear: 'cap', headwearColor: '#1F2B45' },
    neighbour: { skin: SK[0], hair: '#C9A26B', hairStyle: 'buzz', facialHair: 'stubble', outfit: 'hoodie', shirt: '#7A8A7A', bottoms: 'pants', shorts: '#3A3A44' },
    friend: { skin: SK[4], hair: '#140E0B', hairStyle: 'curly', outfit: 'tee', shirt: '#E8B84B', bottoms: 'pants', shorts: '#2F3A52' },
    teacher: { skin: SK[1], hair: '#5A3A22', hairStyle: 'bun', outfit: 'shirt', shirt: '#6E8B74', bottoms: 'skirt', shorts: '#3A3A44', glasses: 'square' },
    boss: { skin: SK[3], hair: '#1A1410', hairStyle: 'short', outfit: 'suit', robe: '#2F3445', trim: '#8E2A2A', bottoms: 'pants', shorts: '#2F3445' },
    barista: { skin: SK[0], hair: '#B5462E', hairStyle: 'ponytail', outfit: 'tee', shirt: '#4B3A2E', bottoms: 'pants', shorts: '#2E2A28' },
    coach: { skin: SK[5], hair: '#0E0A08', hairStyle: 'buzz', facialHair: 'trimmed', outfit: 'tee', shirt: '#C0392B', bottoms: 'pants', shorts: '#222' , headwear: 'cap', headwearColor: '#C0392B' },
    nurse: { skin: SK[2], hair: '#24180F', hairStyle: 'hijab', hijab: '#3E6E8E', outfit: 'tee', shirt: '#7FB7BE', bottoms: 'pants', shorts: '#7FB7BE' },
    cousin: { skin: SK[1], hair: '#3B2416', hairStyle: 'quiff', outfit: 'jersey', shirt: '#2E7D4F', bottoms: 'shorts', shorts: '#1F2B45' },
    classmate: { skin: SK[3], hair: '#100B08', hairStyle: 'long', outfit: 'hoodie', shirt: '#E07A8B', bottoms: 'pants', shorts: '#2F3A52' },
    stranger: { skin: SK[4], hair: '#9A938C', hairStyle: 'bald', facialHair: 'beard', outfit: 'shirt', shirt: '#A6865A', bottoms: 'pants', shorts: '#3A3040' },
    // the person at home at the end (episode.reveal.cast)
    mom: { skin: SK[2], hair: '#9A938C', hairStyle: 'bun', outfit: 'shirt', shirt: '#9C4A5A', bottoms: 'skirt', shorts: '#3A3040', glasses: 'round' },
    dad: { skin: SK[3], hair: '#6E6862', hairStyle: 'short', facialHair: 'trimmed', outfit: 'shirt', shirt: '#4F6D8A', bottoms: 'pants', shorts: '#2E3340', glasses: 'square' },
    grandma: { skin: SK[1], hair: '#E4E0DA', hairStyle: 'bun', outfit: 'dress', shirt: '#7E6AA2', bottoms: 'skirt', shorts: '#4A3E5C', glasses: 'round' },
    grandpa: { skin: SK[4], hair: '#E4E0DA', hairStyle: 'bald', facialHair: 'mustache', outfit: 'shirt', shirt: '#8A7A5A', bottoms: 'pants', shorts: '#3A3428', glasses: 'round' },
    sister: { skin: SK[2], hair: '#1A120E', hairStyle: 'long', outfit: 'hoodie', shirt: '#C77DA0', bottoms: 'pants', shorts: '#2F3A52' },
    brother: { skin: SK[2], hair: '#1A120E', hairStyle: 'curlytop', outfit: 'tee', shirt: '#5B8C5A', bottoms: 'pants', shorts: '#2E3340' },
    partner: { skin: SK[1], hair: '#3B2416', hairStyle: 'long', outfit: 'hoodie', shirt: '#D98F6B', bottoms: 'pants', shorts: '#2E3340' },
    colleague: { skin: SK[3], hair: '#2A1C14', hairStyle: 'bun', outfit: 'shirt', shirt: '#C9D6E2', bottoms: 'pants', shorts: '#2F3445', glasses: 'bold' },
    roommate: { skin: SK[4], hair: '#0E0A08', hairStyle: 'curlytop', outfit: 'tee', shirt: '#6B7FBF', bottoms: 'pants', shorts: '#2E2A28', glasses: 'bold' },
  };
  globalThis.CAST = CAST;

  const withCam = (ctx, cx, cy, zoom, fn) => { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy); fn(); ctx.restore(); };

  // ---------- a secret on a scrap of paper, floating ----------
  function wrapLines(ctx, str, size, maxW, fam) {
    const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const nx = cur ? cur + ' ' + w : w; if (G.measure(ctx, nx, size, fam, 400) > maxW && cur) { lines.push(cur); cur = w; } else cur = nx; }
    if (cur) lines.push(cur); return lines;
  }
  function note(ctx, x, y, t, n, { s = 1, seed = 1, folded = false, size = 46, w = 420 } = {}) {
    const bob = Math.sin(t * 1.6 + seed) * 10;
    const open = folded ? 0 : ease.outBack(clamp((t - n.at) / 0.35), 1.8);
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s); ctx.rotate(Math.sin(t * 0.9 + seed) * 0.04);
    if (open <= 0.02) {
      // folded: a small square of paper with a crease
      G.rrect(ctx, -38, -30, 76, 60, 4, { fill: '#F6F0E2', lw: 4, seed });
      G.line(ctx, [[-38, 0], [38, 0]], { color: 'rgba(0,0,0,0.25)', lw: 3, seed: seed + 1 });
    } else {
      const fam = 'Gochi Hand';
      const lines = wrapLines(ctx, n.text, size, w - 60, fam);
      const h = lines.length * size * 1.15 + 50;
      ctx.scale(open, open);
      G.tornPaper(ctx, -w / 2, -h / 2, w, h, { fill: '#F6F0E2', seed, tear: 3 });
      lines.forEach((ln, i) => G.text(ctx, ln, 0, -h / 2 + 30 + size * 0.9 + i * size * 1.15, { size, fam, weight: 400, color: '#2A2320', align: 'center', boil: 0.5 }));
    }
    ctx.restore();
  }
  const headTop = (y, s) => y - 470 * s; // roughly the top of a standing person's head

  // ---------- backgrounds ----------
  function streetBg(ctx) { return Scenes.bg.street(ctx); }
  function _oldStreetBg(ctx, warm = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F3C9A4'); g.addColorStop(0.55, '#F8E6CF'); g.addColorStop(1, '#E9D8BF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const bl = [[-40, 900, 300, '#C98F78'], [240, 760, 280, '#B87A6A'], [500, 860, 260, '#D3A07F'], [740, 700, 380, '#A9726B']];
    for (const [x, top, w, c] of bl) {
      G.rrect(ctx, x, top, w, GROUND - top + 20, 4, { fill: c, lw: 5, seed: x + 7, hatch: { color: 'rgba(0,0,0,0.12)', gap: 9 } });
      for (let wy = top + 50; wy < GROUND - 160; wy += 130) for (let wx = x + 40; wx < x + w - 60; wx += 90) G.rrect(ctx, wx, wy, 50, 70, 4, { fill: '#F7E7C4', lw: 3, seed: wx * 3 + wy });
    }
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#B9AFA2', lw: 5, seed: 3, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
  }

  // ---------- shots ----------
  // where the episode happens (episode.place): the opening and the ending follow it
  const PLACE = ['city', 'holiday', 'work'].includes(S.E.place) ? S.E.place : 'city';
  function beachBg(ctx, sunset = false) { return Scenes.bg.beach(ctx, sunset); }
  function _oldBeachBg(ctx, sunset = false) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (sunset) { g.addColorStop(0, '#3E2C5C'); g.addColorStop(0.45, '#E0745A'); g.addColorStop(0.62, '#F6B76A'); }
    else { g.addColorStop(0, '#8FC6E8'); g.addColorStop(0.55, '#D8EEF6'); g.addColorStop(0.62, '#E8F4F6'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    G.ellipse(ctx, sunset ? W * 0.68 : W * 0.8, sunset ? 1060 : 620, sunset ? 130 : 90, sunset ? 130 : 90, { fill: sunset ? '#FFD27A' : '#FFF2B0', lw: 4, seed: 501 });
    G.poly(ctx, [[-50, 1080], [W + 50, 1080], [W + 50, 1300], [-50, 1300]], { fill: sunset ? '#4A5C8C' : '#3E8FB8', lw: 5, seed: 502, hatch: { color: 'rgba(255,255,255,0.18)', gap: 14, angle: 0 } });
    for (let i = 0; i < 5; i++) G.line(ctx, [[80 + i * 210, 1150 + (i % 2) * 60], [160 + i * 210, 1150 + (i % 2) * 60]], { color: 'rgba(255,255,255,0.7)', lw: 4, seed: 503 + i });
    G.poly(ctx, [[-50, 1280], [W + 50, 1250], [W + 50, H + 50], [-50, H + 50]], { fill: sunset ? '#C8946A' : '#EBD2A0', lw: 5, seed: 509, hatch: { color: 'rgba(0,0,0,0.08)', gap: 8 } });
    // an umbrella
    G.line(ctx, [[160, 1520], [200, 1180]], { color: '#5A4636', lw: 8, seed: 510 });
    G.poly(ctx, [[40, 1210], [200, 1110], [360, 1210]], { fill: '#D9483B', lw: 5, seed: 511 });
  }
  function openingBg(ctx) { if (PLACE === 'holiday') beachBg(ctx); else if (PLACE === 'work') officeBg(ctx); else streetBg(ctx); }

  function street(ctx, t) {
    openingBg(ctx);
    const people = [['a', 130, 85, 0.9], ['b', 560, 70, 0.95], ['c', -150, 70, 0.9]];
    people.forEach(([who, x0, speed, s], i) => {
      const wk = Ch.walk(t, { x0, speed, t0: 0, s });
      const y = GROUND + 40 - i * 10;
      Ch.person(ctx, { ...wk, y, s, style: CAST[who], eyes: 'normal', mouth: 'flat', look: 0.4 });
      note(ctx, clamp(wk.x, 230, 840), headTop(y, s) - (i === 2 ? 330 : 120), t, notes.street[i], { seed: 10 + i, size: 44, w: 380 });
    });
  }

  function portrait(ctx, t, who, n, t0, bg, opts = {}) {
    const u = clamp((t - t0) / 4.8);
    withCam(ctx, W / 2, H / 2, lerp(1.0, 1.08, ease.inOutCubic(u)), () => {
      bg(ctx, t);
      const s = 1.55, x = CX, y = GROUND + 260;
      Ch.person(ctx, { x, y, pose: 'stand', s, style: CAST[who], ...opts });
      note(ctx, x, headTop(y, s) - 150, t, n, { seed: 30, size: 52, w: 520 });
    });
  }
  const busBg = (ctx) => Scenes.bg.bus(ctx);
  const _old_busBg = (ctx) => {
    streetBg(ctx);
    G.rrect(ctx, -80, 820, 1240, 760, 40, { fill: '#E7B23B', lw: 6, seed: 40, hatch: { color: 'rgba(0,0,0,0.12)', gap: 9 } });
    for (let x = 0; x < 1100; x += 260) G.rrect(ctx, x, 880, 220, 200, 12, { fill: '#BFD6E6', lw: 5, seed: 41 + x });
  };
  const carBg = (ctx) => Scenes.bg.car(ctx);
  const _old_carBg = (ctx) => {
    streetBg(ctx);
    G.rrect(ctx, 520, 1180, 620, 260, 60, { fill: '#C2453E', lw: 6, seed: 50, hatch: { color: 'rgba(0,0,0,0.15)', gap: 8 } });
    G.rrect(ctx, 600, 1090, 400, 140, 40, { fill: '#C2453E', lw: 6, seed: 51 });
    G.rrect(ctx, 630, 1110, 160, 100, 14, { fill: '#BFD6E6', lw: 4, seed: 52 });
    G.ellipse(ctx, 640, 1440, 70, 70, { fill: '#26232A', lw: 5, seed: 53 });
    // the dent
    G.line(ctx, [[560, 1260], [600, 1300], [580, 1340], [620, 1370]], { color: '#5E1E1A', lw: 6, seed: 54 });
  };
  const parkBg = (ctx) => Scenes.bg.park(ctx);
  const _old_parkBg = (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#BFD9E6'); g.addColorStop(1, '#EAF1E2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const [x, r] of [[120, 260], [930, 300]]) { G.rrect(ctx, x - 30, 1000, 60, 520, 10, { fill: '#7A5A40', lw: 5, seed: x }); G.ellipse(ctx, x, 900, r, r * 0.9, { fill: '#5E9A62', lw: 6, seed: x + 1, hatch: { color: 'rgba(0,0,0,0.15)', gap: 9 } }); }
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#86B06E', lw: 5, seed: 60, hatch: { color: 'rgba(0,0,0,0.12)', gap: 9 } });
  };

  const officeBg = (ctx) => Scenes.bg.office(ctx);
  const _old_officeBg = (ctx) => {
    ctx.fillStyle = '#DCE3E6'; ctx.fillRect(0, 0, W, H);
    for (let x = 60; x < W; x += 330) G.rrect(ctx, x, 380, 260, 420, 6, { fill: '#BFD6E6', lw: 5, seed: x });
    G.rrect(ctx, -40, 1250, W + 80, 120, 6, { fill: '#8A6E52', lw: 6, seed: 401 });
    G.rrect(ctx, 640, 1080, 260, 180, 10, { fill: '#2F3445', lw: 5, seed: 402 });
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#9AA3A8', lw: 5, seed: 403 });
  };
  const cafeBg = (ctx) => Scenes.bg.cafe(ctx);
  const _old_cafeBg = (ctx) => {
    ctx.fillStyle = '#E9D2B4'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, -40, 1200, W + 80, 360, 6, { fill: '#6B4A35', lw: 6, seed: 411, hatch: { color: 'rgba(0,0,0,0.18)', gap: 9 } });
    for (let x = 80; x < W; x += 250) { G.line(ctx, [[x, -20], [x, 300]], { color: '#2A2320', lw: 4, seed: x }); G.ellipse(ctx, x, 330, 50, 34, { fill: '#F2C14E', lw: 4, seed: x + 1 }); }
    G.rrect(ctx, 120, 520, 820, 300, 10, { fill: '#2F3A33', lw: 6, seed: 412 });
  };
  const classBg = (ctx) => Scenes.bg.classroom(ctx);
  const _old_classBg = (ctx) => {
    ctx.fillStyle = '#E8E1CF'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 80, 420, 920, 520, 10, { fill: '#2F4A3A', lw: 8, seed: 421 });
    G.line(ctx, [[160, 560], [520, 560]], { color: 'rgba(255,255,255,0.6)', lw: 5, seed: 422 });
    G.line(ctx, [[160, 640], [700, 640]], { color: 'rgba(255,255,255,0.6)', lw: 5, seed: 423 });
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#B59B78', lw: 5, seed: 424, hatch: { color: 'rgba(0,0,0,0.12)', gap: 10 } });
  };
  const BGS = { beach: (ctx) => beachBg(ctx), bus: busBg, car: carBg, park: parkBg, street: (ctx) => streetBg(ctx), office: officeBg, cafe: cafeBg, classroom: classBg };
  const MOODS = {
    calm: { eyes: 'normal', mouth: 'flat', look: -0.3 },
    nervous: { eyes: 'normal', mouth: 'wavy', sweat: true, look: 0.5, brows: 'worried' },
    shy: { eyes: 'normal', mouth: 'smile', blush: 0.7, look: -0.5, lookY: 0.4 },
    sad: { eyes: 'normal', mouth: 'flat', brows: 'worried', lookY: 0.6, look: 0.2 },
    proud: { eyes: 'happy', mouth: 'smile', look: 0 },
  };

  function you(ctx, t) {
    const t0 = ev.you;
    streetBg(ctx);
    // evening: the street darkens
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#9C8AB0'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const wk = Ch.walk(t, { x0: 120, speed: 120, t0, s: 1.3 });
    const y = GROUND + 160;
    Ch.person(ctx, { ...wk, y, s: 1.3, style: CAST.you, eyes: 'normal', lookY: 1, look: 0.2, mouth: 'flat', brows: 'worried' });
    note(ctx, wk.x, headTop(y, 1.3) - 110, t, { text: '', at: 999 }, { seed: 70, folded: true });
  }

  function revealBg(ctx) {
    if (PLACE === 'holiday') return beachBg(ctx, true);
    if (PLACE === 'work') { Scenes.bg.officeLate(ctx); return; }
    if (false) {
      ctx.fillStyle = '#2C3140'; ctx.fillRect(0, 0, W, H);
      for (let x = 60; x < W; x += 330) { G.rrect(ctx, x, 380, 260, 420, 6, { fill: '#121628', lw: 5, seed: x + 600 }); for (let k = 0; k < 6; k++) G.rrect(ctx, x + 30 + (k % 3) * 70, 440 + Math.floor(k / 3) * 150, 40, 50, 3, { fill: U.hash(x, k) > 0.5 ? '#F2D58A' : '#20253A', lw: 0, seed: x + k }); }
      G.line(ctx, [[W / 2 - 120, -50], [W / 2 - 120, 300]], { color: '#1A1420', lw: 5, seed: 610 });
      G.rrect(ctx, W / 2 - 240, 300, 240, 40, 8, { fill: '#DDE6F0', lw: 4, seed: 611 }); // strip light
      return;
    }
    kitchenBg(ctx);
  }
  function kitchenBg(ctx) { return Scenes.bg.kitchen(ctx); }
  function _oldKitchenBg(ctx) {
    ctx.fillStyle = '#3B3350'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 600, 520, 340, 420, 6, { fill: '#141833', lw: 6, seed: 80 });
    G.line(ctx, [[770, 520], [770, 940]], { color: '#4A3527', lw: 12, seed: 81 });
    G.line(ctx, [[W / 2 - 120, -50], [W / 2 - 120, 330]], { color: '#1A1420', lw: 5, seed: 82 });
    G.poly(ctx, [[W / 2 - 210, 410], [W / 2 - 160, 330], [W / 2 - 80, 330], [W / 2 - 30, 410]], { fill: '#C9A15A', lw: 5, seed: 83 });
  }
  // the light at home sets the tone: warm, bright, cold, sickly green
  const LIGHT = { tender: ['#FFF1D6', '#C9A9A8', '#2A2238'], funny: ['#FFF6E0', '#E6CFB8', '#4A3A50'], sad: ['#DDE8F2', '#8E9AB4', '#1A1E30'], creepy: ['#E2F0D8', '#7C8C80', '#0C100E'], twist: ['#FFF1D6', '#9A8AA0', '#14101C'], guilty: ['#F2E4D0', '#A89290', '#221C28'] };
  function kitchenLight(ctx) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createRadialGradient(W / 2 - 120, 420, 60, W / 2, H * 0.55, H * 0.8);
    const L = LIGHT[S.TONE] || LIGHT.tender;
    g.addColorStop(0, L[0]); g.addColorStop(0.5, L[1]); g.addColorStop(1, L[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function momScene(ctx, t, { zoom = 1, cy = H / 2, look = 0, smile = 0 } = {}) {
    withCam(ctx, W / 2, cy, zoom, () => {
      revealBg(ctx);
      const x = CX, y = 1330, s = 1.5;
      // how they react when they read yours (episode.reveal.react, or the tone's default)
      const react = S.E.reveal.react || { tender: 'smile', funny: 'laugh', sad: 'cry', creepy: 'stare', twist: 'shock', guilty: 'cry' }[S.TONE] || 'smile';
      const FACE = {
        smile: { eyes: 'happy', mouth: 'smile', brows: 'neutral', blush: 0.8 },
        laugh: { eyes: 'happy', mouth: 'open', brows: 'up', blush: 0.6 },
        cry: { eyes: 'normal', mouth: 'wavy', brows: 'worried', blush: 0.3 },
        shock: { eyes: 'wide', mouth: 'o', brows: 'up', blush: 0 },
        stare: { eyes: 'wide', mouth: 'smirk', brows: 'neutral', blush: 0 },
      }[react];
      const after = smile > 0.5 ? FACE : look > 0.5 ? { eyes: 'wide', mouth: 'flat', brows: 'up', blush: 0 } : { eyes: 'normal', mouth: 'flat', brows: 'neutral', blush: 0 };
      Ch.person(ctx, { x, y, pose: 'sit', s, style: CAST[S.E.reveal.cast] || CAST.mom, ...after, lookY: look > 0.5 ? -1 : 0.6, handL: [x - 150, y - 40], handR: [x + 150, y - 40] });
      // the table in front of her
      if (PLACE === 'holiday') {
        G.poly(ctx, [[-60, y - 10], [W + 60, y - 40], [W + 60, H + 60], [-60, H + 60]], { fill: '#B98A62', lw: 6, seed: 84, hatch: { color: 'rgba(0,0,0,0.12)', gap: 9 } }); // the sand in front
        G.rrect(ctx, x - 300, y - 30, 600, 70, 10, { fill: '#3E8FB8', lw: 5, seed: 86 }); // a towel
      } else {
        G.rrect(ctx, -60, y - 30, W + 120, 600, 8, { fill: PLACE === 'work' ? '#8A8F9A' : '#6B4A35', lw: 6, seed: 84, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
        if (PLACE === 'work') G.rrect(ctx, x - 420, y - 200, 260, 180, 10, { fill: '#1F2433', lw: 5, seed: 87 }); // a laptop
        G.ellipse(ctx, x + 260, y - 40, 60, 22, { fill: '#E9E2D6', lw: 4, seed: 85 }); // a mug
      }
      const n = notes.mom;
      note(ctx, x, y - 156 * s - 340, t, n, { seed: 90, size: 50, w: 560, folded: t < n.at });
    });
    kitchenLight(ctx);
  }

  function readNote(ctx, t) {
    // close on mom's note: the words appear one by one, as if you're reading them
    ctx.fillStyle = '#2A2238'; ctx.fillRect(0, 0, W, H);
    const words = notes.mom.text.split(' ');
    const k = clamp((t - ev.read - 0.3) / 2.6) * words.length;
    const shown = words.slice(0, Math.ceil(k)).join(' ');
    const z = lerp(1.0, 1.06, clamp((t - ev.read) / 3.6));
    withCam(ctx, W / 2, H / 2, z, () => {
      G.tornPaper(ctx, 90, 560, W - 180, 760, { fill: '#F6F0E2', seed: 95, tear: 4 });
      const fam = 'Gochi Hand', size = 88;
      const lines = wrapLines(ctx, notes.mom.text, size, W - 340, fam);
      let left = shown.length;
      lines.forEach((ln, i) => {
        const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1;
        if (part) G.text(ctx, part, W / 2, 760 + i * size * 1.25, { size, fam, weight: 400, color: '#2A2320', align: 'center', boil: 0.5 });
      });
    });
    kitchenLight(ctx);
  }

  function askCard(ctx, t) {
    const a = S.ask;
    ctx.fillStyle = { tender: '#2A2238', funny: '#3A2A48', sad: '#1C2236', creepy: '#0C100E', twist: '#14101C', guilty: '#241C2A' }[S.TONE] || '#2A2238'; ctx.fillRect(0, 0, W, H);
    // a few folded notes drifting up, softly
    for (let i = 0; i < 9; i++) {
      const x = 80 + U.hash(i, 1) * (W - 160), sp = 40 + U.hash(i, 2) * 50;
      const y = H + 100 - ((t - a.t) * sp + U.hash(i, 3) * H) % (H + 200);
      ctx.save(); ctx.globalAlpha = 0.35; ctx.translate(x, y); ctx.rotate(Math.sin(t + i) * 0.2);
      G.rrect(ctx, -30, -24, 60, 48, 4, { fill: '#F6F0E2', lw: 3, seed: 200 + i }); ctx.restore();
    }
    const size = 70, lines = wrapLines(ctx, a.q, size, SAFE.w - 20, 'Inter');
    const y0 = SAFE.y + SAFE.h * 0.42 - (lines.length - 1) * size * 0.6;
    const p = ease.outBack(clamp((t - a.t) / 0.4), 1.6);
    ctx.save(); ctx.translate(CX, y0); ctx.scale(p, p);
    lines.forEach((ln, i) => G.text(ctx, ln, 0, i * size * 1.2, { size, fam: 'Inter', weight: 800, color: '#F6F0E2', align: 'center', boil: 0 }));
    ctx.restore();
  }

  // ---------- captions: white, centred, near the top so they never cover faces or notes ----------
  function captions(ctx, t) {
    for (const c of S.captions) {
      if (t < c.t || t >= c.end) continue;
      const a = Math.min(c.t === 0 ? 1 : clamp((t - c.t) / 0.18), clamp((c.end - t) / 0.2));
      const size = 64, lines = wrapLines(ctx, c.text, size, SAFE.w - 120, 'Inter');
      const low = t >= S.ev.read + 3.6 && t < S.ev.end; // over the table in mom's close-ups
      const y0 = low ? SAFE.y + SAFE.h - 200 - (lines.length - 1) * size * 1.2 : SAFE.y + 110;
      const bot = y0 + (lines.length - 1) * size * 1.2 + size * 0.6;
      const gb = ctx.createLinearGradient(0, y0 - 140, 0, bot + 70);
      gb.addColorStop(0, 'rgba(20,14,28,0)'); gb.addColorStop(0.35, `rgba(20,14,28,${0.55 * a})`); gb.addColorStop(0.75, `rgba(20,14,28,${0.55 * a})`); gb.addColorStop(1, 'rgba(20,14,28,0)');
      ctx.fillStyle = gb; ctx.fillRect(0, y0 - 140, W, bot - y0 + 210);
      lines.forEach((ln, i) => G.text(ctx, ln, CX, y0 + i * size * 1.2, { size, fam: 'Inter', weight: 800, color: '#FFFFFF', align: 'center', alpha: a, boil: 0, stroke: 'rgba(20,14,28,0.8)', strokeW: 10 }));
    }
  }

  Studio.film({
    draw(ctx, t) {
      if (t < ev.driver) street(ctx, t);
      else if (t < ev.you) {
        const i = t < ev.neighbour ? 0 : t < ev.friend ? 1 : 2, p = notes.people[i];
        portrait(ctx, t, p.cast, p, [ev.driver, ev.neighbour, ev.friend][i], BGS[p.bg] || BGS.street, MOODS[p.mood] || MOODS.calm);
      }
      else if (t < ev.mom) { you(ctx, t); if (t >= ev.hush) { ctx.fillStyle = 'rgba(10,6,16,0.5)'; ctx.fillRect(0, 0, W, H); } }
      else if (t < ev.read) momScene(ctx, t, { zoom: lerp(1.0, 1.12, clamp((t - ev.mom) / 4.8)) });
      else if (t < ev.read + 3.6) readNote(ctx, t);
      else if (t < ev.end) {
        const lk = clamp((t - ev.look) / 0.3), sm = clamp((t - ev.look - 1.4) / 0.4);
        momScene(ctx, t, { zoom: lerp(1.25, 1.45, clamp((t - ev.read - 3.6) / 7)), cy: 1050, look: lk, smile: sm });
      } else askCard(ctx, t);
      captions(ctx, t);
    },
    post: { paper: 0.45, vignette: 0.35, grain: 0.05 },
    fadeOut: 1.6,
  });
})();
