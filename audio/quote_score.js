// A score written for one quote, played on real recorded instruments (Muneer, 30 Nov: "there has to be better sound
// than this. this doesnt fit"). An upright piano and string sections (cello, viola, violins) from VSCO 2 CE (CC0),
// fetched by audio/samples.mjs. If the samples can't be fetched, it falls back to audio/quote_score_synth.js.
//   node audio/quote_score.js <spec.json> <out.wav>
// spec: { seconds, words: [...], music: { mood, turn | turn_at, ending, seed, quiet_before } }
//   mood    tender | ache | lonely | nostalgic | hopeful | relatable | awkward | uneasy | longing | bold
//   turn    the word where the quote lands: the music breathes in just before it, then the strings come in under it
//   ending  "resolve" (comfort) or "hang" (leave it open)
//   quiet_before  (SaidReel) the ordinary lines get only a soft piano; everything arrives on the line that cuts
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');
const ENG = path.join(__dirname, '..', 'films', 'secrets', 'engine', 'audio');
const {SR, Bus, reverb} = require(path.join(ENG, 'dsp'));
const MIX = require(path.join(ENG, 'mix'));

const [specFile, outFile] = process.argv.slice(2);
const SAMPLES = path.join(__dirname, '.samples');
try { execFileSync('node', [path.join(__dirname, 'samples.mjs')], {stdio: ['ignore', 'ignore', 'inherit']}); } catch (e) { /* handled below */ }
if (!fs.existsSync(path.join(SAMPLES, 'manifest.json'))) {
  console.warn('samples unavailable: falling back to the synthesised score');
  execFileSync('node', [path.join(__dirname, 'quote_score_synth.js'), specFile, outFile], {stdio: 'inherit'});
  process.exit(0);
}
const MAN = JSON.parse(fs.readFileSync(path.join(SAMPLES, 'manifest.json'), 'utf8'));
if (MAN.sr !== SR) throw new Error(`sample rate ${MAN.sr} != engine ${SR}`);

const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const M = spec.music || {};
const MOODS = ['tender', 'ache', 'lonely', 'nostalgic', 'hopeful', 'relatable', 'awkward', 'uneasy', 'longing', 'bold'];
const mood = MOODS.includes(M.mood) ? M.mood : 'tender';
const DUR = Math.max(4, spec.seconds || 8);
const N = Math.ceil((DUR + 0.2) * SR);

// ---------- seeded randomness: a human hand, never two identical takes ----------
let s0 = (M.seed ?? 7) * 9973 + 17;
const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
const jitter = (ms = 12) => (rnd() * 2 - 1) * ms / 1000;
const vel = (base = 1, spread = 0.2) => base * (1 - spread / 2 + rnd() * spread);

// ---------- when the words arrive, and when the line lands ----------
const words = spec.words || [];
const wordAt = (i) => (i < 3 ? 0 : (i - 2) / 5);
const lastWordAt = words.length ? wordAt(words.length - 1) : 1.5;
let turnAt = M.turn_at;
if (turnAt == null && M.turn && words.length) {
  const tw = String(M.turn).toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9']/g, '');
  const idx = words.findIndex((w, i) => i >= 2 && w.toLowerCase().replace(/[^a-z0-9']/g, '') === tw);
  if (idx >= 0) turnAt = wordAt(idx);
}
if (turnAt == null) turnAt = lastWordAt;
turnAt = Math.min(Math.max(turnAt, 1.2), DUR - 2.2);
const settleAt = Math.max(turnAt + 0.6, lastWordAt + 0.4);

// ---------- the sample player ----------
const cache = new Map();
function load(file) {
  if (!cache.has(file)) {
    const b = fs.readFileSync(path.join(SAMPLES, file));
    const x = new Float32Array(b.buffer, b.byteOffset, b.length / 4);
    const n = x.length / 2, L = new Float32Array(n), R = new Float32Array(n);
    for (let i = 0; i < n; i++) { L[i] = x[2 * i]; R[i] = x[2 * i + 1]; }
    cache.set(file, {L, R});
  }
  return cache.get(file);
}
// nearest recorded note (same dynamic if there is one), shifted to the exact pitch
function note(inst, midi, {dyn = 1, len = 4, attack = 0.004, release = 0.6, offset = 0} = {}) {
  const list = MAN.inst[inst].filter((s) => s.dyn === dyn).length ? MAN.inst[inst].filter((s) => s.dyn === dyn) : MAN.inst[inst];
  const s = list.reduce((a, b) => (Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a));
  const src = load(s.file), ratio = Math.pow(2, (midi - s.midi) / 12);
  const total = Math.min(len + release, (src.L.length - 2) / ratio / SR - offset);
  const n = Math.max(1, Math.floor(total * SR)), L = new Float32Array(n), R = new Float32Array(n);
  const a = Math.max(1, attack * SR), relStart = Math.max(0, (total - release) * SR), relN = Math.max(1, n - relStart);
  for (let i = 0; i < n; i++) {
    const p = (offset * SR + i) * ratio, k = Math.floor(p), f = p - k;
    let env = i < a ? Math.sin((i / a) * Math.PI / 2) : 1;
    if (i > relStart) env *= Math.cos(((i - relStart) / relN) * Math.PI / 2);
    L[i] = (src.L[k] * (1 - f) + src.L[k + 1] * f) * env;
    R[i] = (src.R[k] * (1 - f) + src.R[k + 1] * f) * env;
  }
  return {L, R};
}

// ---------- harmony (same moods as before, voiced for piano and strings) ----------
const NOTE = {C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11};
const n = (s) => { const m = /^([A-G][b#]?)(-?\d)$/.exec(s); return 12 * (+m[2] + 1) + NOTE[m[1]]; };
const chord = (...s) => s.map(n);
const P = {
  tender:   {bpm: 66, pre: [chord('F2', 'C4', 'E4', 'A4'), chord('A2', 'C4', 'E4', 'G4'), chord('D3', 'C4', 'F4', 'A4'), chord('Bb2', 'D4', 'F4', 'A4')], turn: chord('G2', 'F4', 'Bb4', 'D5'), resolve: chord('F2', 'C4', 'F4', 'G4', 'A4'), hang: chord('Bb2', 'C4', 'F4', 'A4'), end: 'resolve'},
  ache:     {bpm: 60, pre: [chord('A2', 'C4', 'E4'), chord('F2', 'C4', 'A4'), chord('C3', 'E4', 'G4'), chord('G2', 'D4', 'B4')], turn: chord('D2', 'F4', 'A4', 'E5'), resolve: chord('A2', 'E4', 'A4', 'C5'), hang: chord('F2', 'C4', 'G4', 'B4'), end: 'hang'},
  lonely:   {bpm: 56, pre: [chord('E2', 'B3', 'G4'), chord('E2', 'G3', 'B4'), chord('C2', 'G3', 'E4'), chord('C2', 'E3', 'G4')], turn: chord('A1', 'E3', 'C4', 'B4'), resolve: chord('E2', 'B3', 'G4'), hang: chord('C2', 'G3', 'D5'), end: 'hang'},
  nostalgic:{bpm: 70, pre: [chord('C3', 'E4', 'G4'), chord('A2', 'E4', 'C5'), chord('F2', 'A4', 'C5'), chord('G2', 'D4', 'B4')], turn: chord('F2', 'Ab4', 'C5'), resolve: chord('C3', 'E4', 'G4', 'D5'), hang: chord('F2', 'Ab4', 'C5', 'Eb5'), end: 'resolve'},
  hopeful:  {bpm: 72, pre: [chord('C3', 'E4', 'G4'), chord('G2', 'D4', 'B4'), chord('A2', 'C4', 'E4'), chord('F2', 'A4', 'C5')], turn: chord('G2', 'D4', 'G4', 'B4'), resolve: chord('C3', 'G4', 'C5', 'E5'), hang: chord('F2', 'A4', 'E5'), end: 'resolve'},
  relatable:{bpm: 100, pre: [chord('C3', 'E4', 'G4'), chord('A2', 'C4', 'E4'), chord('F2', 'A4', 'C5'), chord('G2', 'B4', 'D5')], turn: chord('Ab2', 'C4', 'Eb4'), resolve: chord('C3', 'E4', 'G4', 'C5'), hang: chord('D3', 'F4', 'A4'), end: 'resolve'},
  awkward:  {bpm: 92, pre: [chord('D3', 'F4', 'A4'), chord('Db3', 'F4', 'Ab4'), chord('C3', 'E4', 'G4'), chord('B2', 'D4', 'F4')], turn: chord('Bb2', 'D4', 'E4'), resolve: chord('C3', 'E4', 'G4'), hang: chord('B2', 'F4', 'Ab4'), end: 'hang'},
  uneasy:   {bpm: 80, pre: [chord('D2', 'A3', 'Eb4'), chord('D2', 'A3', 'F4'), chord('Bb1', 'F3', 'D4'), chord('D2', 'Ab3', 'F4')], turn: chord('D2', 'Eb3', 'A3', 'Db5'), resolve: chord('D2', 'A3', 'F4'), hang: chord('D2', 'Ab3', 'Eb4', 'G4'), end: 'hang'},
  longing:  {bpm: 72, pre: [chord('D3', 'F#4', 'A4', 'E5'), chord('B2', 'D4', 'F#4', 'C#5'), chord('G2', 'B3', 'F#4', 'A4'), chord('A2', 'C#4', 'E4', 'F#4')], turn: chord('E3', 'G4', 'B4', 'D5'), resolve: chord('D3', 'A4', 'E5', 'F#5'), hang: chord('G2', 'B3', 'F#4', 'A4'), end: 'hang'},
  bold:     {bpm: 92, pre: [chord('E2', 'B3', 'E4', 'G4'), chord('C2', 'G3', 'C4', 'E4'), chord('D2', 'A3', 'D4', 'F#4'), chord('B1', 'F#3', 'B3', 'D4')], turn: chord('C2', 'G3', 'E4', 'G4'), resolve: chord('E2', 'B3', 'E4', 'G4'), hang: chord('C2', 'G3', 'D4', 'G4'), end: 'resolve'},
}[mood];
const ending = M.ending === 'resolve' || M.ending === 'hang' ? M.ending : P.end;
const beat = 60 / P.bpm, bar = beat * 4;
const LIGHT = mood === 'relatable' || mood === 'awkward';
const QUIET = !!M.quiet_before;

// ---------- buses ----------
const piano = new Bus(N), strings = new Bus(N), verb = new Bus(N);
const pan = (s, p) => (p === 0 ? s : {L: s.L.map((v) => v * Math.min(1, 1 - p)), R: s.R.map((v) => v * Math.min(1, 1 + p))});
function play(bus, s, t, g, p = 0, send = 0.3) { if (t >= DUR) return; t = Math.max(0, t); const x = pan(s, p); bus.addStereo(x.L, x.R, t, g); verb.addStereo(x.L, x.R, t, g * send); }
const pno = (m, t, g, o = {}) => play(piano, note('piano', m, {dyn: o.dyn || 1, len: o.len ?? 3.5, release: o.release ?? 0.8}), t + jitter(), vel(g), o.pan || 0, o.send ?? 0.35);
// a string section holding a note, swelling in and fading out (instrument by register)
const sect = (m) => (m < 55 ? 'cello' : m < 67 ? 'viola' : 'violin');
const str = (m, t, len, g, o = {}) => play(strings, note(o.inst || sect(m), m, {len, attack: o.attack ?? 1.2, release: o.release ?? 1.4, offset: 0.15}), t, g, o.pan || 0, o.send ?? 0.45);

// The breath before the line: nothing new starts in the half beat before it.
const breathIn = turnAt - Math.min(0.55, beat * 0.7);
const free = (t) => t < breathIn;

// ---------- before the line: the piano, played for this mood ----------
const step = bar / 2; // one chord every half bar, moving with the words
// the lead-in sits about 10 dB under the line (a bit lower for SaidReel), so the line still lands but the start isn't empty
const PRE = QUIET ? 1.5 : 2.2;
const pnoPre = (m, t, g, o) => pno(m, t, g * PRE, o);
for (let t = 0, ci = 0; t < breathIn; t += step, ci++) {
  const c = P.pre[ci % P.pre.length], up = c.slice(1);
  // the left hand: a low root, let ring (skipped in the light moods' first bar so it opens on the tune)
  if (!LIGHT || ci > 0) pnoPre(c[0], t, QUIET ? 0.5 : 0.7, {len: LIGHT ? 0.5 : step + 0.6, pan: -0.15});
  if (QUIET) { // SaidReel: one soft note per half bar, high and far away; the ordinary lines stay ordinary
    pnoPre(up[ci % up.length] + 12, t + beat, 0.32, {len: step, pan: 0.2, send: 0.55});
    continue;
  }
  if (mood === 'lonely') { if (ci % 2 === 0) pnoPre(up[up.length - 1] + 12, t + beat * 0.5, 0.45, {len: bar, pan: 0.25, send: 0.7}); continue; }
  if (LIGHT) { // short, bouncing notes; awkward hesitates on the off-beat
    for (let k = 0; k < 4; k++) { const tt = t + k * beat * 0.5 + (mood === 'awkward' && k === 3 ? beat * 0.25 : 0); if (free(tt)) pnoPre(up[k % up.length], tt, 0.55, {len: 0.18, release: 0.12, pan: k % 2 ? 0.2 : -0.2, send: 0.2}); }
    continue;
  }
  if (mood === 'bold') { for (let k = 0; k < 2; k++) { const tt = t + k * beat * 2; if (free(tt)) { pnoPre(c[0], tt, 0.45, {dyn: 2, len: beat * 1.6}); pnoPre(c[0] - 12, tt, 0.35, {dyn: 2, len: beat * 1.6}); } } continue; }
  // the rest: a broken chord in the right hand, one note per beat, rising
  const steps = mood === 'ache' || mood === 'uneasy' ? 2 : 4;
  for (let k = 0; k < steps; k++) { const tt = t + (k * step) / steps; if (free(tt)) pnoPre(up[k % up.length], tt, mood === 'uneasy' ? 0.45 : 0.5, {len: step, pan: 0.1 + 0.08 * k}); }
}
// a quiet string bed under the sad and uneasy moods (not under SaidReel's ordinary lines)
if (!QUIET && ['ache', 'uneasy', 'longing'].includes(mood)) { const c = P.pre[0]; str(c[0] + 12, 0.2, breathIn - 0.2, mood === 'uneasy' ? 0.22 : 0.16, {attack: 1.8, release: 0.6}); if (mood === 'uneasy') str(c[0] + 13, 1.5, breathIn - 1.5, 0.12, {attack: 2, release: 0.6}); }

// ---------- the line lands: a deep low note, a rolled chord, and the strings rise under it ----------
const tc = P.turn, after = DUR - turnAt;
pno(tc[0], turnAt, 1.0, {dyn: 2, len: after, release: 1.5});
if (!LIGHT) pno(tc[0] - 12, turnAt, 0.75, {dyn: 2, len: after, release: 1.5});
tc.slice(1).forEach((m, i) => pno(m, turnAt + i * (mood === 'ache' || mood === 'lonely' || QUIET ? 0.11 : 0.04), LIGHT ? 0.6 : 0.75, {dyn: LIGHT ? 1 : 2, len: after, release: 1.5, pan: (i - 1) * 0.15, send: 0.5}));
if (!LIGHT) {
  const big = mood === 'bold' || mood === 'hopeful' ? 1.3 : 1;
  str(tc[0] + 12, turnAt + 0.1, after, 0.5 * big, {inst: 'cello', attack: 1.6}); // cellos carry the floor
  tc.slice(1).forEach((m, i) => str(m - (m > 76 ? 12 : 0), turnAt + 0.35 + i * 0.12, after - 0.4, 0.34 * big, {attack: 2.0 + i * 0.3, pan: (i - 1) * 0.25})); // then the upper sections, one by one
  if (mood === 'lonely' || mood === 'longing' || mood === 'ache') str(tc[tc.length - 1] + 12 > 88 ? tc[tc.length - 1] : tc[tc.length - 1] + 12, turnAt + 1.2, after - 1.2, 0.26, {inst: 'violin', attack: 2.4, pan: 0.2}); // one high line that won't let go
}

// ---------- after the words: resolve (comfort) or hang (leave it open) ----------
const ec = ending === 'resolve' ? P.resolve : P.hang;
const endAt = Math.min(Math.max(settleAt, turnAt + bar / 2), DUR - 1.6);
pno(ec[0], endAt, 0.85, {dyn: 2, len: DUR - endAt, release: 1.2});
ec.slice(1).forEach((m, i) => pno(m, endAt + 0.07 * i, LIGHT ? 0.5 : 0.6, {len: DUR - endAt, release: 1.2, pan: (i - 1) * 0.15, send: 0.55}));
if (ending === 'hang' && !LIGHT) pno(ec[ec.length - 1] + 12, endAt + 1.2, 0.32, {len: DUR - endAt, pan: 0.3, send: 0.8}); // one high note left in the air
if (LIGHT) for (let t = endAt + bar / 2, k = 0; t < DUR - 0.9; t += beat / 2, k++) pno(ec[1 + (k % (ec.length - 1))], t, 0.35, {len: 0.18, release: 0.12, pan: k % 2 ? 0.2 : -0.2, send: 0.2}); // keep bouncing quietly

// ---------- mix: close piano, strings behind it, a long room ----------
const room = mood === 'lonely' || mood === 'ache' || QUIET ? 0.9 : LIGHT ? 0.72 : 0.85;
const stems = {piano, strings, verb: reverb(verb, {room, damp: 0.5})};
const mix = MIX.mixdown(stems, {piano: 1.0, strings: 0.9, verb: LIGHT ? 0.5 : 0.8});
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DUR - 1.2, DUR);
MIX.master(mix, 0.6, undefined, {lufs: -17});
MIX.writeWav(outFile, mix);
console.log(`scored ${mood} (${ending}) on piano${LIGHT ? '' : ' and strings'}, line lands at ${turnAt.toFixed(2)}s, ${DUR}s -> ${outFile}`);
