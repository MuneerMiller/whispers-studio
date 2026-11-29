// DETAILED PLACES for every film, in the films' original bright hand-drawn palette (Muneer, 29 Nov: keep the first
// look, add detail). scripts/render.mjs copies this file into the film's folder as scenes.js before a render.
// Every function draws one place for the current frame (G.t), ground line at about y = 1520.
(function () {
  const G = globalThis.G, U = globalThis.U;
  const W = G.W, H = G.H;
  const GROUND = 1520;
  const T = () => G.t || 0;

  function glow(ctx, x, y, r, a = 0.5, col = '255,214,140') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  }
  function sky(ctx, stops, h = H) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, h);
  }
  function clouds(ctx, t, y0 = 300) {
    for (let i = 0; i < 3; i++) {
      const x = ((t * (8 + i * 4) + i * 420) % (W + 400)) - 200, y = y0 + i * 90;
      for (const [dx, dy, r] of [[0, 0, 60], [60, -20, 70], [130, 0, 55]]) G.ellipse(ctx, x + dx, y + dy, r, r * 0.7, { fill: 'rgba(255,255,255,0.75)', lw: 0, seed: 20 + i * 3 + dx });
    }
  }
  function birds(ctx, t, n = 4, y0 = 420) {
    for (let i = 0; i < n; i++) {
      const x = ((t * (40 + i * 9) + U.hash(i, 9) * W) % (W + 200)) - 100, y = y0 + U.hash(i, 3) * 200 + Math.sin(t * 2 + i) * 10;
      const f = Math.sin(t * 9 + i * 2) * 10;
      G.line(ctx, [[x - 18, y - f], [x, y], [x + 18, y - f]], { color: '#3A3034', lw: 4, seed: 900 + i });
    }
  }
  function building(ctx, x, top, w, col, seed) {
    G.rrect(ctx, x, top, w, GROUND - top + 20, 4, { fill: col, lw: 5, seed, hatch: { color: 'rgba(0,0,0,0.12)', gap: 9 } });
    for (let wy = top + 50; wy < GROUND - 160; wy += 120) for (let wx = x + 32; wx < x + w - 56; wx += 82) {
      G.rrect(ctx, wx, wy, 48, 68, 4, { fill: '#F7E7C4', lw: 3, seed: wx * 3 + wy });
      if (U.hash(wx + 1, wy + seed) > 0.55) G.poly(ctx, [[wx + 2, wy + 2], [wx + 22, wy + 2], [wx + 10, wy + 66], [wx + 2, wy + 66]], { fill: ['#D9824B', '#7FA6C9', '#9C4A5A'][(wx + wy) % 3], lw: 2, seed: wx + wy }); // a curtain
      if (U.hash(wx, wy + seed) > 0.8) { G.rrect(ctx, wx - 6, wy + 68, 60, 14, 3, { fill: '#6B4A35', lw: 3, seed: wx + 5 }); G.ellipse(ctx, wx + 24, wy + 62, 18, 12, { fill: '#5E9A62', lw: 3, seed: wx + 6 }); } // a window box
    }
    G.rrect(ctx, x + w * 0.35, top - 30, 44, 30, 2, { fill: col, lw: 4, seed: seed + 1 }); // a chimney
  }
  function lamp(ctx, x, { h = 560 } = {}) {
    G.line(ctx, [[x, GROUND + 10], [x, GROUND - h]], { color: '#3A3530', lw: 10, seed: x });
    G.line(ctx, [[x, GROUND - h], [x + 60, GROUND - h - 20]], { color: '#3A3530', lw: 8, seed: x + 1 });
    G.ellipse(ctx, x + 66, GROUND - h - 6, 26, 16, { fill: '#F7E7C4', lw: 4, seed: x + 2 });
  }
  function tree(ctx, x, y, s, seed) {
    G.rrect(ctx, x - 16 * s, y - 260 * s, 32 * s, 260 * s, 8, { fill: '#7A5A40', lw: 4, seed });
    for (const [dx, dy, r] of [[0, -360, 150], [-90, -300, 110], [90, -300, 115], [0, -470, 110]]) G.ellipse(ctx, x + dx * s, y + dy * s, r * s, r * 0.9 * s, { fill: U.hash(seed, dx) > 0.5 ? '#5E9A62' : '#6FAE6A', lw: 5, seed: seed + dx, hatch: { color: 'rgba(0,0,0,0.15)', gap: 9 } });
  }
  function car(ctx, x, y, col, seed, dent = false) {
    G.rrect(ctx, x, y - 170, 520, 150, 46, { fill: col, lw: 6, seed, hatch: { color: 'rgba(0,0,0,0.15)', gap: 8 } });
    G.rrect(ctx, x + 90, y - 250, 320, 110, 36, { fill: col, lw: 6, seed: seed + 1 });
    G.rrect(ctx, x + 115, y - 236, 125, 84, 12, { fill: '#BFD6E6', lw: 4, seed: seed + 2 });
    G.rrect(ctx, x + 262, y - 236, 125, 84, 12, { fill: '#BFD6E6', lw: 4, seed: seed + 3 });
    for (const wx of [x + 110, x + 410]) { G.ellipse(ctx, wx, y - 20, 54, 54, { fill: '#26232A', lw: 5, seed: wx }); G.ellipse(ctx, wx, y - 20, 22, 22, { fill: '#B8B4AC', lw: 3, seed: wx + 1 }); }
    G.ellipse(ctx, x + 500, y - 120, 16, 12, { fill: '#F7E7C4', lw: 3, seed: seed + 5 });
    if (dent) G.line(ctx, [[x + 40, y - 140], [x + 70, y - 110], [x + 50, y - 80], [x + 85, y - 60]], { color: '#5E1E1A', lw: 6, seed: seed + 6 });
  }
  function steam(ctx, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i / 3) % 1;
      ctx.save(); ctx.globalAlpha = 0.5 * (1 - k);
      G.line(ctx, [[x + i * 14 - 14, y - k * 120], [x + i * 14 - 4 + Math.sin(t * 3 + i) * 10, y - 40 - k * 120], [x + i * 14 - 14, y - 80 - k * 120]], { color: '#FFFFFF', lw: 4, seed: 950 + i });
      ctx.restore();
    }
  }
  const plant = (ctx, x, y, s, seed) => { G.rrect(ctx, x - 40 * s, y - 70 * s, 80 * s, 70 * s, 8, { fill: '#B5653F', lw: 4, seed }); for (let i = 0; i < 5; i++) G.ellipse(ctx, x + (i - 2) * 22 * s, y - (100 + 20 - Math.abs(i - 2) * 12) * s, 22 * s, 44 * s, { fill: '#5E9A62', lw: 3, seed: seed + i + 1 }); };
  const ground = (ctx, col, seed) => G.poly(ctx, [[-50, GROUND], [W + 50, GROUND], [W + 50, H + 50], [-50, H + 50]], { fill: col, lw: 5, seed, hatch: { color: 'rgba(0,0,0,0.1)', gap: 10 } });

  const bg = {};
  bg.street = (ctx) => {
    const t = T();
    sky(ctx, [[0, '#F3C9A4'], [0.55, '#F8E6CF'], [1, '#E9D8BF']]);
    G.ellipse(ctx, 880, 520, 70, 70, { fill: '#FFE3A0', lw: 4, seed: 1001 }); glow(ctx, 880, 520, 260, 0.35); // the sun
    clouds(ctx, t, 260);
    building(ctx, -40, 900, 300, '#C98F78', 11); building(ctx, 240, 760, 280, '#B87A6A', 12); building(ctx, 500, 860, 260, '#D3A07F', 13); building(ctx, 740, 700, 380, '#A9726B', 14);
    G.line(ctx, [[-20, 640], [W + 20, 590]], { color: '#3A3530', lw: 3, seed: 1002 }); // power line
    for (let i = 0; i < 3; i++) G.line(ctx, [[300 + i * 40, 625 - i * 2], [300 + i * 40, 640 - i * 2]], { color: '#3A3530', lw: 6, seed: 1010 + i }); // birds on the line
    ground(ctx, '#B9AFA2', 1003);
    G.line(ctx, [[-20, GROUND + 140], [W + 20, GROUND + 140]], { color: '#8E867C', lw: 6, seed: 1004 }); // kerb
    for (let x = 40; x < W; x += 220) G.rrect(ctx, x, GROUND + 260, 110, 14, 4, { fill: '#F2EDE2', lw: 0, seed: x }); // road markings
    lamp(ctx, 120); lamp(ctx, 930);
    G.rrect(ctx, 960, GROUND - 90, 70, 100, 8, { fill: '#5E9A62', lw: 4, seed: 1020 }); // a bin
    birds(ctx, t, 3, 380);
  };
  bg.city = bg.street;
  bg.car = (ctx) => { bg.street(ctx); car(ctx, 560, GROUND + 120, '#C2453E', 1101, true); };
  bg.bus = (ctx) => {
    bg.street(ctx);
    G.rrect(ctx, -80, 840, 1240, 740, 40, { fill: '#E7B23B', lw: 6, seed: 1201, hatch: { color: 'rgba(0,0,0,0.12)', gap: 9 } });
    for (let x = 0; x < 1100; x += 260) { G.rrect(ctx, x, 900, 220, 200, 12, { fill: '#BFD6E6', lw: 5, seed: 1202 + x }); G.line(ctx, [[x + 30, 920], [x + 80, 1000]], { color: 'rgba(255,255,255,0.7)', lw: 6, seed: 1203 + x }); }
    G.rrect(ctx, -60, 1180, 1200, 30, 4, { fill: '#B8862B', lw: 0, seed: 1206 });
    G.rrect(ctx, 760, 860, 200, 54, 8, { fill: '#2A2320', lw: 4, seed: 1207 }); G.text(ctx, '42', 860, 902, { size: 40, fam: 'Bungee', weight: 400, color: '#F2C14E', align: 'center', boil: 0 });
  };
  bg.park = (ctx) => {
    const t = T();
    sky(ctx, [[0, '#BFD9E6'], [1, '#EAF1E2']]);
    clouds(ctx, t, 300);
    G.poly(ctx, [[-50, 1180], [300, 1080], [700, 1150], [W + 50, 1060], [W + 50, GROUND], [-50, GROUND]], { fill: '#9CC48A', lw: 4, seed: 1301 }); // far hills
    tree(ctx, 130, GROUND + 20, 1.2, 1310); tree(ctx, 950, GROUND + 20, 1.35, 1320); tree(ctx, 560, 1260, 0.6, 1330);
    ground(ctx, '#86B06E', 1302);
    G.rrect(ctx, 600, GROUND - 120, 300, 26, 6, { fill: '#8A6A4A', lw: 4, seed: 1303 }); G.rrect(ctx, 600, GROUND - 190, 300, 22, 6, { fill: '#8A6A4A', lw: 4, seed: 1304 }); // bench
    lamp(ctx, 380, { h: 480 });
    for (let i = 0; i < 8; i++) G.ellipse(ctx, 60 + i * 130, GROUND + 60 + (i % 2) * 40, 10, 10, { fill: ['#F2C14E', '#E07A8B', '#FFFFFF'][i % 3], lw: 2, seed: 1340 + i }); // flowers
    birds(ctx, t, 3, 400);
  };
  bg.beach = (ctx, sunset = false) => {
    const t = T();
    sky(ctx, sunset ? [[0, '#3E2C5C'], [0.45, '#E0745A'], [0.62, '#F6B76A']] : [[0, '#8FC6E8'], [0.55, '#D8EEF6'], [0.62, '#E8F4F6']]);
    if (!sunset) clouds(ctx, t, 280);
    G.ellipse(ctx, sunset ? 740 : 820, sunset ? 1060 : 560, sunset ? 130 : 80, sunset ? 130 : 80, { fill: sunset ? '#FFD27A' : '#FFF2B0', lw: 4, seed: 1401 });
    glow(ctx, sunset ? 740 : 820, sunset ? 1060 : 560, 320, 0.3);
    G.poly(ctx, [[-50, 1080], [W + 50, 1080], [W + 50, 1300], [-50, 1300]], { fill: sunset ? '#4A5C8C' : '#3E8FB8', lw: 5, seed: 1402 });
    for (let i = 0; i < 9; i++) { const x = ((i * 140 + t * 25) % (W + 100)) - 50, y = 1110 + (i % 3) * 55; G.line(ctx, [[x, y], [x + 70, y]], { color: 'rgba(255,255,255,0.8)', lw: 4, seed: 1403 + i }); }
    G.poly(ctx, [[820, 1080], [880, 990], [900, 1080]], { fill: '#FFFFFF', lw: 3, seed: 1415 }); G.rrect(ctx, 800, 1078, 120, 18, 6, { fill: '#C2453E', lw: 3, seed: 1416 }); // a sailing boat
    G.poly(ctx, [[-50, 1290], [W + 50, 1250], [W + 50, H + 50], [-50, H + 50]], { fill: sunset ? '#C8946A' : '#EBD2A0', lw: 5, seed: 1409, hatch: { color: 'rgba(0,0,0,0.08)', gap: 8 } });
    const fy = 1280 + Math.sin(t * 0.8) * 14; G.line(ctx, [[-20, fy + 10], [W / 2, fy - 8], [W + 20, fy - 18]], { color: 'rgba(255,255,255,0.9)', lw: 6, seed: 1410 }); // the foam
    G.line(ctx, [[160, 1520], [200, 1180]], { color: '#7A5A40', lw: 8, seed: 1411 }); G.poly(ctx, [[40, 1210], [200, 1110], [360, 1210]], { fill: '#D9483B', lw: 5, seed: 1412 }); G.poly(ctx, [[120, 1180], [200, 1110], [280, 1180]], { fill: '#F2EDE2', lw: 0, seed: 1417 }); // umbrella
    G.rrect(ctx, 820, 1500, 120, 80, 10, { fill: '#2F7FA0', lw: 4, seed: 1413 }); G.rrect(ctx, 820, 1500, 120, 22, 6, { fill: '#F2EDE2', lw: 3, seed: 1414 }); // a cool box
    birds(ctx, t, 3, 460);
  };
  bg.sunset = (ctx) => bg.beach(ctx, true);
  bg.kitchen = (ctx) => {
    const t = T();
    ctx.fillStyle = '#3B3350'; ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 90) G.line(ctx, [[x, 0], [x, 1180]], { color: 'rgba(0,0,0,0.1)', lw: 3, seed: 1500 + x }); // wallpaper stripes
    G.rrect(ctx, 600, 520, 340, 420, 6, { fill: '#141833', lw: 6, seed: 1501 }); // window at night, with stars
    for (let i = 0; i < 10; i++) { const a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); G.ellipse(ctx, 620 + U.hash(i, 1) * 300, 540 + U.hash(i, 2) * 380, 3, 3, { fill: `rgba(255,255,230,${a})`, lw: 0, seed: 1530 + i }); }
    G.rrect(ctx, 600, 520, 340, 420, 6, { fill: null, stroke: '#4A3527', lw: 14, seed: 1502 });
    G.line(ctx, [[770, 520], [770, 940]], { color: '#4A3527', lw: 12, seed: 1503 });
    G.poly(ctx, [[570, 500], [640, 500], [620, 980], [570, 980]], { fill: '#9C4A5A', lw: 4, seed: 1504 }); G.poly(ctx, [[970, 500], [900, 500], [920, 980], [970, 980]], { fill: '#9C4A5A', lw: 4, seed: 1505 }); // curtains
    G.rrect(ctx, 60, 560, 380, 18, 4, { fill: '#7A5A40', lw: 4, seed: 1506 }); G.rrect(ctx, 60, 760, 380, 18, 4, { fill: '#7A5A40', lw: 4, seed: 1507 }); // shelves
    for (let i = 0; i < 4; i++) G.rrect(ctx, 80 + i * 90, 470, 60, 90, 10, { fill: ['#E7B23B', '#6E8B74', '#C2453E', '#F2EDE2'][i], lw: 4, seed: 1508 + i });
    plant(ctx, 145, 760, 0.9, 1512);
    G.rrect(ctx, -40, 820, 200, 520, 16, { fill: '#E9E6E0', lw: 5, seed: 1520 }); // fridge with notes and magnets
    for (let i = 0; i < 3; i++) G.rrect(ctx, 20 + (i % 2) * 60, 880 + i * 110, 70, 80, 4, { fill: ['#F2C14E', '#F6F0E2', '#E07A8B'][i], lw: 3, seed: 1521 + i });
    G.line(ctx, [[W / 2 - 120, -50], [W / 2 - 120, 330]], { color: '#1A1420', lw: 5, seed: 1540 }); // the lamp over the table
    G.poly(ctx, [[W / 2 - 210, 410], [W / 2 - 160, 330], [W / 2 - 80, 330], [W / 2 - 30, 410]], { fill: '#C9A15A', lw: 5, seed: 1541 });
  };
  bg.home = bg.kitchen;
  bg.office = (ctx, late = false) => {
    const t = T();
    ctx.fillStyle = late ? '#3A3F55' : '#DCE3E6'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 40, 300, W - 80, 560, 4, { fill: late ? '#141833' : '#BFD6E6', lw: 6, seed: 1599 }); // big windows on the city
    for (let x = 60; x < W - 60; x += 140) { const top = 560 + U.hash(x, 1) * 180; G.rrect(ctx, x, top, 110, 860 - top, 2, { fill: late ? '#262B45' : '#9FB3C8', lw: 3, seed: x }); for (let k = 0; k < 6; k++) if (late ? U.hash(x, k) > 0.5 : true) G.rrect(ctx, x + 14 + (k % 2) * 48, top + 30 + Math.floor(k / 2) * 70, 30, 34, 2, { fill: late ? '#F7E7C4' : '#DCE8F2', lw: 0, seed: x + k }); }
    if (!late) clouds(ctx, t, 360);
    for (let x = 40; x < W; x += (W - 80) / 3) G.line(ctx, [[x, 300], [x, 860]], { color: '#4A4F5E', lw: 10, seed: 1600 + x });
    for (const x of [200, 760]) G.rrect(ctx, x - 120, 120, 240, 30, 8, { fill: late ? '#5A5F72' : '#FFFFFF', lw: 4, seed: 1610 + x }); // strip lights
    G.rrect(ctx, -40, 1180, W + 80, 40, 6, { fill: '#8A6E52', lw: 5, seed: 1620 }); // desks
    for (const x of [120, 700]) { G.rrect(ctx, x, 1010, 220, 150, 10, { fill: '#2F3445', lw: 5, seed: 1621 + x }); G.rrect(ctx, x + 12, 1022, 196, 116, 6, { fill: '#7FB7E6', lw: 0, seed: 1622 + x }); G.rrect(ctx, x + 95, 1160, 30, 22, 2, { fill: '#2F3445', lw: 3, seed: 1623 + x }); }
    G.rrect(ctx, 440, 1140, 70, 40, 6, { fill: '#F6F0E2', lw: 3, seed: 1625 }); steam(ctx, 475, 1130, t); // a mug
    plant(ctx, 600, 1180, 0.9, 1630);
    G.rrect(ctx, 960, 1240, 90, 260, 10, { fill: '#E9E6E0', lw: 4, seed: 1640 }); G.ellipse(ctx, 1005, 1215, 42, 56, { fill: '#7FB7E6', lw: 4, seed: 1641 }); // water cooler
    ground(ctx, late ? '#4A4F5E' : '#9AA3A8', 1650);
  };
  bg.officeLate = (ctx) => bg.office(ctx, true);
  bg.cafe = (ctx) => {
    const t = T();
    ctx.fillStyle = '#E9D2B4'; ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 60) G.line(ctx, [[x, 0], [x, 1200]], { color: 'rgba(0,0,0,0.06)', lw: 3, seed: 1700 + x });
    G.rrect(ctx, 120, 480, 820, 330, 10, { fill: '#2F3A33', lw: 6, seed: 1701 }); // menu board
    for (let i = 0; i < 4; i++) { G.line(ctx, [[170, 560 + i * 60], [520 + U.hash(i, 2) * 200, 560 + i * 60]], { color: 'rgba(255,255,255,0.7)', lw: 4, seed: 1702 + i }); G.text(ctx, ['2.50', '3.00', '3.20', '2.80'][i], 880, 572 + i * 60, { size: 34, fam: 'Gochi Hand', weight: 400, color: '#F2C14E', align: 'right', boil: 0.3 }); }
    for (let x = 80; x < W; x += 250) { G.line(ctx, [[x, -20], [x, 300]], { color: '#2A2320', lw: 4, seed: 1710 + x }); G.ellipse(ctx, x, 330, 50, 34, { fill: '#F2C14E', lw: 4, seed: 1711 + x }); glow(ctx, x, 350, 200, 0.25); }
    G.rrect(ctx, -40, 1200, W + 80, 360, 6, { fill: '#6B4A35', lw: 6, seed: 1720, hatch: { color: 'rgba(0,0,0,0.18)', gap: 9 } }); // counter
    G.rrect(ctx, 720, 1060, 160, 140, 12, { fill: '#8E8A92', lw: 5, seed: 1721 }); steam(ctx, 800, 1050, t); // espresso machine
    for (let i = 0; i < 3; i++) G.rrect(ctx, 120 + i * 70, 1150, 50, 50, 6, { fill: '#F6F0E2', lw: 3, seed: 1722 + i }); // cups
    G.rrect(ctx, 420, 1120, 120, 80, 10, { fill: '#F2EDE2', lw: 4, seed: 1730 }); for (let i = 0; i < 3; i++) G.ellipse(ctx, 445 + i * 35, 1115, 16, 12, { fill: '#C98F4A', lw: 3, seed: 1731 + i }); // cake stand
  };
  bg.classroom = (ctx) => {
    const t = T();
    ctx.fillStyle = '#E8E1CF'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 80, 420, 920, 520, 10, { fill: '#2F4A3A', lw: 8, seed: 1801 });
    G.text(ctx, 'Monday', 160, 540, { size: 54, fam: 'Gochi Hand', weight: 400, color: 'rgba(255,255,255,0.8)', boil: 0.3 });
    G.line(ctx, [[160, 620], [700, 620]], { color: 'rgba(255,255,255,0.6)', lw: 5, seed: 1802 }); G.line(ctx, [[160, 700], [560, 700]], { color: 'rgba(255,255,255,0.6)', lw: 5, seed: 1803 });
    G.rrect(ctx, 80, 940, 920, 24, 4, { fill: '#7A5A40', lw: 4, seed: 1804 });
    G.ellipse(ctx, 900, 260, 60, 60, { fill: '#FFFFFF', lw: 5, seed: 1805 }); G.line(ctx, [[900, 260], [900 + Math.cos(t * 0.4) * 40, 260 + Math.sin(t * 0.4) * 40]], { color: '#1A1420', lw: 5, seed: 1806 });
    for (let i = 0; i < 4; i++) G.rrect(ctx, 120 + i * 170, 230, 120, 150, 6, { fill: ['#E07A8B', '#F2C14E', '#7FA6C9', '#9CC48A'][i], lw: 4, seed: 1810 + i }); // kids' drawings
    ground(ctx, '#B59B78', 1820);
  };
  bg.bedroom = (ctx) => {
    const t = T();
    ctx.fillStyle = '#34304A'; ctx.fillRect(0, 0, W, H);
    G.rrect(ctx, 120, 420, 340, 420, 6, { fill: '#141833', lw: 6, seed: 1900 });
    for (let i = 0; i < 8; i++) G.ellipse(ctx, 140 + U.hash(i, 1) * 300, 440 + U.hash(i, 2) * 380, 3, 3, { fill: '#FFFFE6', lw: 0, seed: 1905 + i });
    G.rrect(ctx, 120, 420, 340, 420, 6, { fill: null, stroke: '#4A3527', lw: 12, seed: 1901 }); G.line(ctx, [[290, 420], [290, 840]], { color: '#4A3527', lw: 10, seed: 1902 });
    for (let i = 0; i < 14; i++) { const x = 60 + i * 72, y = 300 + Math.sin(i * 0.9) * 26; G.ellipse(ctx, x, y, 10, 10, { fill: ['#F2C14E', '#E07A8B', '#7FA6C9'][i % 3], lw: 0, seed: 1910 + i }); glow(ctx, x, y, 40, 0.3 + 0.15 * Math.sin(t * 3 + i)); } // fairy lights
    G.line(ctx, Array.from({ length: 15 }, (_, i) => [60 + i * 72, 300 + Math.sin(i * 0.9) * 26 - 8]), { color: '#1A1420', lw: 3, seed: 1925 });
    for (let i = 0; i < 3; i++) G.rrect(ctx, 620 + i * 130, 440, 110, 150, 6, { fill: ['#9B7BB8', '#E07A8B', '#7FB7BE'][i], lw: 4, seed: 1930 + i }); // posters
    G.rrect(ctx, 600, 820, 300, 16, 4, { fill: '#7A5A40', lw: 4, seed: 1940 }); for (let i = 0; i < 6; i++) G.rrect(ctx, 620 + i * 42, 730, 32, 90, 4, { fill: ['#E7B23B', '#6E8B74', '#C2453E', '#F2EDE2', '#2F7FA0', '#9B7BB8'][i], lw: 3, seed: 1941 + i }); // books
    G.rrect(ctx, 520, 1060, 520, 200, 12, { fill: '#5C6B8A', lw: 6, seed: 1950, hatch: { color: 'rgba(0,0,0,0.2)', gap: 8 } }); G.rrect(ctx, 540, 1000, 180, 80, 20, { fill: '#F2EDE2', lw: 5, seed: 1951 }); // bed
    G.rrect(ctx, 400, 1100, 100, 160, 6, { fill: '#6B4A35', lw: 4, seed: 1952 }); G.rrect(ctx, 425, 1050, 50, 50, 6, { fill: '#2A2320', lw: 3, seed: 1953 }); // bedside + phone
    ground(ctx, '#4A3A34', 1960);
    G.ellipse(ctx, W / 2, GROUND + 140, 300, 60, { fill: '#9C4A5A', lw: 4, seed: 1961 }); // rug
  };
  bg.door = (ctx) => {
    ctx.fillStyle = '#5A5470'; ctx.fillRect(0, 0, W, H);
    for (let y = 100; y < H; y += 70) G.line(ctx, [[-100, y], [W + 100, y + 4]], { color: 'rgba(0,0,0,0.2)', lw: 3, seed: 2000 + y });
    G.rrect(ctx, W / 2 - 250, 400, 500, 1120, 6, { fill: '#4A3527', lw: 6, seed: 2001 });
    G.rrect(ctx, W / 2 - 210, 440, 420, 1080, 6, { fill: '#2F5E6E', lw: 6, seed: 2002, hatch: { color: 'rgba(0,0,0,0.2)', gap: 9 } });
    for (const [px, py] of [[W / 2 - 170, 600], [W / 2 + 20, 600], [W / 2 - 170, 1020], [W / 2 + 20, 1020]]) G.rrect(ctx, px, py, 150, 340, 6, { fill: null, stroke: 'rgba(0,0,0,0.3)', lw: 5, seed: px + py });
    G.ellipse(ctx, W / 2 + 160, 1000, 16, 16, { fill: '#E2B24C', lw: 4, seed: 2003 });
    G.rrect(ctx, W / 2 - 50, 520, 100, 26, 4, { fill: '#C9A15A', lw: 4, seed: 2004 }); // letterbox
    G.text(ctx, '7', W / 2, 500, { size: 56, fam: 'Bungee', weight: 400, color: '#E2B24C', align: 'center', boil: 0 }); // house number
    G.rrect(ctx, W / 2 + 280, 640, 60, 110, 10, { fill: '#FFD98A', lw: 5, seed: 2005 }); glow(ctx, W / 2 + 310, 700, 300, 0.3); // porch lamp
    plant(ctx, W / 2 - 330, 1520, 1.4, 2006);
    ground(ctx, '#6E6A72', 2020);
    G.rrect(ctx, W / 2 - 220, GROUND + 10, 440, 90, 10, { fill: '#8A6A4A', lw: 4, seed: 2021, hatch: { color: 'rgba(0,0,0,0.25)', gap: 6 } }); // doormat
  };

  globalThis.Scenes = { bg, glow };
})();
