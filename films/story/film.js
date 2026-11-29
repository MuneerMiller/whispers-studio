// THE FILM: one part of a weekly story serial. Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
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
  function kitchenBg(ctx) { return Scenes.bg.kitchen(ctx); }
  function _oldKitchenBg(ctx) {
    ctx.fillStyle = '#3B3350'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 600, 520, 340, 420, 6, { fill: '#141833', lw: 6, seed: 80 });
    G.line(ctx, [[770, 520], [770, 940]], { color: '#4A3527', lw: 12, seed: 81 });
    G.line(ctx, [[W / 2 - 120, -50], [W / 2 - 120, 330]], { color: '#1A1420', lw: 5, seed: 82 });
    G.poly(ctx, [[W / 2 - 210, 410], [W / 2 - 160, 330], [W / 2 - 80, 330], [W / 2 - 30, 410]], { fill: '#C9A15A', lw: 5, seed: 83 });
  }
  // the light at home sets the tone: warm, bright, cold, sickly green
  const LIGHT = { mystery: ['#C4CCEE', '#555C88', '#0B0D20'], tender: ['#FFF1D6', '#C9A9A8', '#2A2238'], funny: ['#FFF6E0', '#E6CFB8', '#4A3A50'], sad: ['#DDE8F2', '#8E9AB4', '#1A1E30'], creepy: ['#E2F0D8', '#7C8C80', '#0C100E'], twist: ['#FFF1D6', '#9A8AA0', '#14101C'], guilty: ['#F2E4D0', '#A89290', '#221C28'] };
  function kitchenLight(ctx) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createRadialGradient(W / 2 - 120, 420, 60, W / 2, H * 0.55, H * 0.8);
    const L = LIGHT[S.TONE] || LIGHT.tender;
    g.addColorStop(0, L[0]); g.addColorStop(0.5, L[1]); g.addColorStop(1, L[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }

  CAST.neighbour_old = { skin: SK[1], hair: '#E4E0DA', hairStyle: 'bun', outfit: 'dress', shirt: '#D9A13B', bottoms: 'skirt', shorts: '#5A4A30', glasses: 'round' };

  // ---------- more places for stories ----------
  function bedroomBg(ctx) { return Scenes.bg.bedroom(ctx); }
  function _oldBedroomBg(ctx) {
    ctx.fillStyle = '#34304A'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 120, 420, 340, 420, 6, { fill: '#141833', lw: 6, seed: 700 });
    G.line(ctx, [[290, 420], [290, 840]], { color: '#4A3527', lw: 10, seed: 701 });
    G.rrect(ctx, 520, 1060, 520, 200, 12, { fill: '#5C6B8A', lw: 6, seed: 702, hatch: { color: 'rgba(0,0,0,0.2)', gap: 8 } }); // bed
    G.rrect(ctx, 540, 1000, 180, 80, 20, { fill: '#D9D6CE', lw: 5, seed: 703 });
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#4A3A34', lw: 5, seed: 704 });
  }
  function doorBg(ctx) { return Scenes.bg.door(ctx); }
  function _oldDoorBg(ctx) {
    ctx.fillStyle = '#5A5470'; ctx.fillRect(0, 0, W, H);
    for (let y = 100; y < H; y += 70) G.line(ctx, [[-100, y], [W + 100, y + 4]], { color: 'rgba(0,0,0,0.2)', lw: 3, seed: y });
    G.rrect(ctx, W / 2 - 250, 400, 500, 1120, 6, { fill: '#4A3527', lw: 6, seed: 710 });
    G.rrect(ctx, W / 2 - 210, 440, 420, 1080, 6, { fill: '#2F5E6E', lw: 6, seed: 711, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
    G.ellipse(ctx, W / 2 + 160, 1000, 16, 16, { fill: '#E2B24C', lw: 4, seed: 712 });
    G.rrect(ctx, W / 2 - 50, 520, 100, 26, 4, { fill: '#C9A15A', lw: 4, seed: 713 }); // letterbox
    G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: '#6E6A72', lw: 5, seed: 714 });
  }
  function postbox(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -90, -520, 180, 520, 30, { fill: '#B8312B', lw: 6, seed: 720, hatch: { color: 'rgba(0,0,0,0.18)', gap: 8 } });
    G.ellipse(ctx, 0, -520, 110, 40, { fill: '#8E231F', lw: 6, seed: 721 });
    G.rrect(ctx, -60, -400, 120, 22, 6, { fill: '#1A1014', lw: 4, seed: 722 }); // the slot
    G.rrect(ctx, -110, -20, 220, 30, 6, { fill: '#5A1B18', lw: 5, seed: 723 });
    ctx.restore();
  }
  const PLACES = {
    street: (ctx) => streetBg(ctx), home: kitchenBg, kitchen: kitchenBg, bedroom: bedroomBg, door: doorBg,
    office: officeBg, cafe: cafeBg, park: parkBg, beach: (ctx) => beachBg(ctx), sunset: (ctx) => beachBg(ctx, true), classroom: classBg, bus: busBg,
  };
  const FACES = {
    calm: { eyes: 'normal', mouth: 'flat' }, happy: { eyes: 'happy', mouth: 'smile', blush: 0.5 }, laugh: { eyes: 'happy', mouth: 'open', blush: 0.5 },
    nervous: { eyes: 'normal', mouth: 'wavy', sweat: true, brows: 'worried' }, scared: { eyes: 'wide', mouth: 'o', brows: 'up' },
    sad: { eyes: 'normal', mouth: 'wavy', brows: 'worried', lookY: 0.5 }, shock: { eyes: 'wide', mouth: 'o', brows: 'up' },
    suspicious: { eyes: 'normal', mouth: 'smirk', look: 0.6 }, shy: { eyes: 'normal', mouth: 'smile', blush: 0.7, look: -0.5 },
  };
  const NIGHT = { street: true, door: true, bedroom: true, home: true, kitchen: true };

  // ---------- beats ----------
  function sceneBeat(ctx, t, b) {
    const u = clamp((t - b.t0) / b.dur);
    const z = lerp(1.0, b.push ? 1.18 : 1.06, ease.inOutCubic(u));
    withCam(ctx, W / 2, H / 2 + (b.push ? 120 : 0), z, () => {
      (PLACES[b.place] || PLACES.street)(ctx);
      if (b.postbox) postbox(ctx, b.postbox === 'right' ? 820 : b.postbox === 'left' ? 230 : CX, GROUND + 40, 1.1);
      const cast = b.cast || [];
      cast.forEach((c, i) => {
        const x = c.at != null ? SAFE.x + SAFE.w * c.at : cast.length === 1 ? CX : SAFE.x + SAFE.w * (0.28 + (0.44 * i) / Math.max(1, cast.length - 1));
        const s = c.pose === 'sit' ? 1.35 : 1.3;
        const y = c.pose === 'sit' ? 1360 : GROUND + 150;
        Ch.person(ctx, { x, y, pose: c.pose === 'sit' ? 'sit' : 'stand', s, style: CAST[c.who] || CAST.you, ...(FACES[c.mood] || FACES.calm), ...(c.lookAt ? { look: c.lookAt } : {}) });
      });
      if (b.place === 'home' || b.place === 'kitchen') if ((b.cast || []).some((c) => c.pose === 'sit')) G.rrect(ctx, -60, 1330, W + 120, 600, 8, { fill: '#6B4A35', lw: 6, seed: 84, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
      if (b.paper) {
        const at = b.paper.at === 'door' ? [W / 2, 900] : b.paper.at === 'postbox' ? [CX, 1100] : [CX, 820];
        note(ctx, at[0], at[1], t, { text: b.paper.text, at: b.t0 + 0.5 }, { seed: 40 + b.i, size: 62, w: 640 });
      }
    });
    if (b.night && b.place === 'street') { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#585E92'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (NIGHT[b.place] || b.night) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(W / 2, H * 0.4, 80, W / 2, H * 0.55, H * 0.8); const L = LIGHT[S.TONE] || LIGHT.twist; g.addColorStop(0, L[0]); g.addColorStop(0.5, L[1]); g.addColorStop(1, L[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  function noteBeat(ctx, t, b) {
    ctx.fillStyle = '#2A2238'; ctx.fillRect(0, 0, W, H);
    const words = b.text.split(' ');
    const k = clamp((t - b.t0 - 0.3) / Math.max(1.2, b.dur - 1.6)) * words.length;
    const shown = words.slice(0, Math.ceil(k)).join(' ');
    withCam(ctx, W / 2, H / 2, lerp(1.0, 1.06, clamp((t - b.t0) / b.dur)), () => {
      G.tornPaper(ctx, 90, 540, W - 180, 800, { fill: '#F6F0E2', seed: 95 + b.i, tear: 4 });
      const fam = 'Gochi Hand', size = 84;
      const lines = wrapLines(ctx, b.text, size, W - 340, fam);
      let left = shown.length;
      const y0 = 940 - (lines.length - 1) * size * 0.62;
      lines.forEach((ln, i) => {
        const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1;
        if (part) G.text(ctx, part, W / 2, y0 + i * size * 1.25, { size, fam, weight: 400, color: '#2A2320', align: 'center', boil: 0.5 });
      });
    });
    kitchenLight(ctx);
  }
  function cardBeat(ctx, t, b) {
    ctx.fillStyle = '#07060B'; ctx.fillRect(0, 0, W, H);
    const size = 76, lines = wrapLines(ctx, b.text, size, SAFE.w - 80, 'Inter');
    const y0 = SAFE.y + SAFE.h * 0.42 - (lines.length - 1) * size * 0.6;
    lines.forEach((ln, i) => {
      const a = clamp((t - b.t0 - 0.15 - i * 0.35) / 0.3);
      G.text(ctx, ln, CX, y0 + i * size * 1.2, { size, fam: 'Inter', weight: 800, color: '#F6F0E2', align: 'center', alpha: a, boil: 0 });
    });
  }

  function captions(ctx, t) {
    for (const c of S.captions) {
      if (t < c.t || t >= c.end) continue;
      const a = Math.min(c.t === 0 ? 1 : clamp((t - c.t) / 0.18), clamp((c.end - t) / 0.2));
      const size = 64, lines = wrapLines(ctx, c.text, size, SAFE.w - 120, 'Inter');
      const y0 = SAFE.y + 110;
      const bot = y0 + (lines.length - 1) * size * 1.2 + size * 0.6;
      const gb = ctx.createLinearGradient(0, y0 - 140, 0, bot + 70);
      gb.addColorStop(0, 'rgba(20,14,28,0)'); gb.addColorStop(0.35, `rgba(20,14,28,${0.55 * a})`); gb.addColorStop(0.75, `rgba(20,14,28,${0.55 * a})`); gb.addColorStop(1, 'rgba(20,14,28,0)');
      ctx.fillStyle = gb; ctx.fillRect(0, y0 - 140, W, bot - y0 + 210);
      lines.forEach((ln, i) => G.text(ctx, ln, CX, y0 + i * size * 1.2, { size, fam: 'Inter', weight: 800, color: '#FFFFFF', align: 'center', alpha: a, boil: 0, stroke: 'rgba(20,14,28,0.8)', strokeW: 10 }));
    }
  }

  Studio.film({
    draw(ctx, t) {
      const b = S.beatAt(t);
      if (b.kind === 'note') noteBeat(ctx, t, b);
      else if (b.kind === 'card') cardBeat(ctx, t, b);
      else sceneBeat(ctx, t, b);
      captions(ctx, t);
    },
    post: { paper: 0.45, vignette: 0.35, grain: 0.05 },
    fadeOut: 0.8,
  });
})();
