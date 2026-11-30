// A score written for one quote, played on real recorded instruments, built on what music-emotion research says moves
// people (plan/music-emotion.md has the findings and sources). Muneer, 30 Nov: "music is a great way to really get to
// someone... tailor it to each quote", "there has to be better sound than this", "you're still missing quite a lot".
//   node audio/quote_score.js <spec.json> <out.wav>
// spec: { seconds, words: [...], music: { mood, turn | turn_at, ending, seed, quiet_before } }
//   mood    tender | ache | lonely | nostalgic | hopeful | relatable | awkward | uneasy | longing | bold
//   turn    the word where the quote lands. Before it: the bed swells a little, then a breath of silence. On it: a new
//           harmony, a new voice takes the tune, and the range opens up (deep bass + high line): the things listeners
//           most often report chills on.
//   ending  "resolve" (comfort) or "hang" (leave it open). Sad endings slow down and lean on an appoggiatura (a note
//           that leans a step above and then sinks onto the chord).
//   quiet_before  (SaidReel) the ordinary lines get only a soft bed with no tune; the tune first appears on the line.
// Instruments (all CC0, fetched by audio/samples.mjs): upright piano, cello / viola / violin sections, solo violin,
// harp, acoustic guitar, vibraphone, glockenspiel, bass drum. Falls back to audio/quote_score_synth.js if unavailable.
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

const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const M = spec.music || {};
const MOODS = ['tender', 'ache', 'lonely', 'nostalgic', 'hopeful', 'relatable', 'awkward', 'uneasy', 'longing', 'bold'];
const mood = MOODS.includes(M.mood) ? M.mood : 'tender';
const DUR = Math.max(4, spec.seconds || 8);
const N = Math.ceil((DUR + 0.2) * SR);
const QUIET = !!M.quiet_before;

// ---------- a human hand: seeded, so every render of a post is the same, but no two posts are ----------
let s0 = (M.seed ?? 7) * 9973 + 17;
const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
const jitter = (ms = 12) => (rnd() * 2 - 1) * ms / 1000;
const vel = (base = 1, spread = 0.18) => base * (1 - spread / 2 + rnd() * spread);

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

// ---------- the sample player: nearest recorded note, shifted to pitch, shaped by an envelope ----------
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
function note(inst, midi, {dyn = 1, len = 4, attack = 0.003, release = 0.6, offset = 0} = {}) {
  const all = MAN.inst[inst], same = all.filter((s) => s.dyn === dyn), list = same.length ? same : all;
  const s = list.reduce((a, b) => (Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a));
  const src = load(s.file), ratio = inst === 'drum' ? 1 : Math.pow(2, (midi - s.midi) / 12);
  const total = Math.max(0.05, Math.min(len + release, (src.L.length - 2) / ratio / SR - offset));
  const n = Math.floor(total * SR), L = new Float32Array(n), R = new Float32Array(n);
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

// ---------- harmony ----------
const PC = {C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11};
const n = (s) => { const m = /^([A-G][b#]?)(-?\d)$/.exec(s); return 12 * (+m[2] + 1) + PC[m[1]]; };
const chord = (...s) => s.map(n);
const scale = (root, steps) => steps.map((x) => (PC[root] + x) % 12);
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PHRYG = [0, 1, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10];

// One recipe per mood, from the research: mode and tempo carry most of it; then register, loudness, articulation
// (legato vs short) and timbre (dark and bowed for sadness, plucked and bright for lightness).
//   bed    the accompaniment before the line      lead   who plays the tune before the line (not in SaidReel)
//   voice  who takes the tune on the line         rise   how strongly the strings come in on the line (0 = none)
//   step   melody rhythm, in beats                dir    melody contour: -1 sinks, 1 climbs, 0 hovers
//   lo/hi  melody register                       art    note length as a share of its slot (1 = legato)
//   slow   sad: the ending arrives late and leans on an appoggiatura         hit  a bass drum under the line
const R = {
  tender:   {bpm: 66, key: scale('F', MAJ), pre: [chord('F2', 'C4', 'E4', 'A4'), chord('A2', 'C4', 'E4', 'G4'), chord('D3', 'C4', 'F4', 'A4'), chord('Bb2', 'D4', 'F4', 'A4')], turn: chord('G2', 'F4', 'Bb4', 'D5'), resolve: chord('F2', 'C4', 'F4', 'G4', 'A4'), hang: chord('Bb2', 'C4', 'F4', 'A4'), end: 'resolve',
    bed: 'pianoArp', lead: 'piano', voice: 'violin', rise: 0.8, step: [1.5, 0.5, 2], dir: 0, lo: 65, hi: 79, art: 1.1, color: 'harp'},
  ache:     {bpm: 58, key: scale('A', MIN), pre: [chord('A2', 'C4', 'E4'), chord('F2', 'C4', 'A4'), chord('C3', 'E4', 'G4'), chord('G2', 'D4', 'B4')], turn: chord('D2', 'F4', 'A4', 'E5'), resolve: chord('A2', 'E4', 'A4', 'C5'), hang: chord('F2', 'C4', 'G4', 'B4'), end: 'hang',
    bed: 'pianoBlock', lead: 'piano', voice: 'cello', rise: 1, step: [2, 1, 1], dir: -1, lo: 57, hi: 72, art: 1.15, slow: true},
  lonely:   {bpm: 54, key: scale('E', MIN), pre: [chord('E2', 'B3', 'G4'), chord('E2', 'G3', 'B4'), chord('C2', 'G3', 'E4'), chord('C2', 'E3', 'G4')], turn: chord('A1', 'E3', 'C4', 'B4'), resolve: chord('E2', 'B3', 'G4'), hang: chord('C2', 'G3', 'D5'), end: 'hang',
    bed: 'pianoSparse', lead: 'piano', voice: 'solo', rise: 0.35, step: [3, 1], dir: -1, lo: 71, hi: 83, art: 1.2, slow: true},
  nostalgic:{bpm: 70, key: scale('C', MAJ), pre: [chord('C3', 'E4', 'G4'), chord('A2', 'E4', 'C5'), chord('F2', 'A4', 'C5'), chord('G2', 'D4', 'B4')], turn: chord('F2', 'Ab4', 'C5'), resolve: chord('C3', 'E4', 'G4', 'D5'), hang: chord('F2', 'Ab4', 'C5', 'Eb5'), end: 'resolve',
    bed: 'guitarPick', lead: 'piano', voice: 'violin', rise: 0.6, step: [1, 1, 2], dir: -1, lo: 67, hi: 81, art: 1.05, color: 'harp'},
  hopeful:  {bpm: 74, key: scale('C', MAJ), pre: [chord('C3', 'E4', 'G4'), chord('G2', 'D4', 'B4'), chord('A2', 'C4', 'E4'), chord('F2', 'A4', 'C5')], turn: chord('Ab2', 'C4', 'Eb4', 'G4'), resolve: chord('C3', 'G4', 'C5', 'E5'), hang: chord('F2', 'A4', 'E5'), end: 'resolve',
    bed: 'guitarPick', lead: 'piano', voice: 'violin', rise: 1.1, step: [1, 1, 1, 1], dir: 1, lo: 67, hi: 84, art: 1.05, color: 'glock'},
  relatable:{bpm: 104, key: scale('C', MAJ), pre: [chord('C3', 'E4', 'G4'), chord('A2', 'C4', 'E4'), chord('F2', 'A4', 'C5'), chord('G2', 'B4', 'D5')], turn: chord('Ab2', 'C4', 'Eb4'), resolve: chord('C3', 'E4', 'G4', 'C5'), hang: chord('D3', 'F4', 'A4'), end: 'resolve',
    bed: 'guitarPick', lead: 'vibes', voice: 'glock', rise: 0, step: [0.5, 0.5, 1], dir: 1, lo: 72, hi: 86, art: 0.45},
  awkward:  {bpm: 92, key: scale('D', DOR), pre: [chord('D3', 'F4', 'A4'), chord('Db3', 'F4', 'Ab4'), chord('C3', 'E4', 'G4'), chord('B2', 'D4', 'F4')], turn: chord('Bb2', 'D4', 'E4'), resolve: chord('C3', 'E4', 'G4'), hang: chord('B2', 'F4', 'Ab4'), end: 'hang',
    bed: 'pianoStab', lead: 'vibes', voice: 'vibes', rise: 0, step: [0.5, 1, 0.5, 2], dir: 0, lo: 64, hi: 76, art: 0.4},
  uneasy:   {bpm: 76, key: scale('D', PHRYG), pre: [chord('D2', 'A3', 'Eb4'), chord('D2', 'A3', 'F4'), chord('Bb1', 'F3', 'D4'), chord('D2', 'Ab3', 'F4')], turn: chord('D2', 'Eb3', 'A3', 'Db5'), resolve: chord('D2', 'A3', 'F4'), hang: chord('D2', 'Ab3', 'Eb4', 'G4'), end: 'hang',
    bed: 'pianoPulse', lead: 'solo', voice: 'solo', rise: 0.5, step: [2, 2], dir: 0, lo: 74, hi: 82, art: 1.1, drone: true, hit: 1},
  longing:  {bpm: 70, key: scale('D', MAJ), pre: [chord('D3', 'F#4', 'A4', 'E5'), chord('B2', 'D4', 'F#4', 'C#5'), chord('G2', 'B3', 'F#4', 'A4'), chord('A2', 'C#4', 'E4', 'F#4')], turn: chord('E3', 'G4', 'B4', 'D5'), resolve: chord('D3', 'A4', 'E5', 'F#5'), hang: chord('G2', 'B3', 'F#4', 'A4'), end: 'hang',
    bed: 'pianoArp', lead: 'solo', voice: 'violin', rise: 1, step: [2, 1, 1], dir: 1, lo: 69, hi: 83, art: 1.1, slow: true},
  bold:     {bpm: 92, key: scale('E', MIN), pre: [chord('E2', 'B3', 'E4', 'G4'), chord('C2', 'G3', 'C4', 'E4'), chord('D2', 'A3', 'D4', 'F#4'), chord('B1', 'F#3', 'B3', 'D4')], turn: chord('C2', 'G3', 'E4', 'G4'), resolve: chord('E2', 'B3', 'E4', 'G4'), hang: chord('C2', 'G3', 'D4', 'G4'), end: 'resolve',
    bed: 'pianoOct', lead: 'piano', voice: 'violin', rise: 1.3, step: [1, 1, 2], dir: 1, lo: 71, hi: 83, art: 0.9, hit: 2},
}[mood];
const ending = M.ending === 'resolve' || M.ending === 'hang' ? M.ending : R.end;
const beat = 60 / R.bpm, bar = beat * 4, half = bar / 2;
const LIGHT = mood === 'relatable' || mood === 'awkward';
const SLOW = !!R.slow;

// ---------- buses and players ----------
const B = {bed: new Bus(N), lead: new Bus(N), str: new Bus(N), color: new Bus(N), perc: new Bus(N)}, verb = new Bus(N);
const panS = (s, p) => (p === 0 ? s : {L: s.L.map((v) => v * Math.min(1, 1 - p)), R: s.R.map((v) => v * Math.min(1, 1 + p))});
function put(bus, s, t, g, p = 0, send = 0.3) { if (t >= DUR) return; t = Math.max(0, t); const x = panS(s, p); bus.addStereo(x.L, x.R, t, g); verb.addStereo(x.L, x.R, t, g * send); }
const BOWED = {cello: 1, viola: 1, violin: 1, solo: 1};
// play one note on any instrument; bowed notes swell in, struck and plucked notes start at once
function play(bus, inst, m, t, len, g, o = {}) {
  const bowed = BOWED[inst];
  const s = note(inst, m, {dyn: o.dyn || (g > 0.8 && inst === 'piano' ? 2 : 1), len, attack: o.attack ?? (bowed ? Math.min(0.6, len * 0.3) : 0.003), release: o.release ?? 0.5, offset: bowed ? 0.12 : 0});
  put(bus, s, t + (o.exact ? 0 : jitter()), o.exact ? g : vel(g), o.pan || 0, o.send ?? 0.35);
}
const sect = (m) => (m < 55 ? 'cello' : m < 67 ? 'viola' : 'violin');
const into = (m, lo, hi) => { while (m < lo) m += 12; while (m > hi) m -= 12; return m; };

// the bed swells a little into the line (a crescendo), then breathes in: nothing new starts in the last half beat
const breathIn = turnAt - Math.min(0.5, beat * 0.6);
const swell = (t) => 1 + 0.35 * Math.max(0, Math.min(1, (t - (breathIn - bar)) / bar));
const before = (t) => t < breathIn;

// ---------- the bed, before the line ----------
const bedG = QUIET ? 0.8 : 1.15; // SaidReel keeps its ordinary lines ordinary
for (let t = 0, ci = 0; before(t); t += half, ci++) {
  const c = R.pre[ci % R.pre.length], up = c.slice(1), g = bedG * swell(t);
  const bass = (len, gg = 0.6) => play(B.bed, 'piano', c[0], t, len, gg * g, {pan: -0.15});
  if (QUIET && R.bed !== 'guitarPick') { // a soft pulse of the chord and one high note: enough to hold the room
    bass(half + 0.6, 0.75);
    play(B.bed, 'piano', up[ci % up.length] + 12, t + beat, half, 0.42 * g, {pan: 0.2, send: 0.6});
    continue;
  }
  switch (R.bed) {
    case 'pianoArp': // broken chord, pedal down: each note rings into the next
      bass(half + 0.5);
      [0, 1, 2, 3].forEach((k) => { const tt = t + k * beat * 0.5 + beat; if (before(tt)) play(B.bed, 'piano', up[k % up.length], tt, half - k * beat * 0.5, 0.32 * g, {pan: 0.1 + 0.06 * k}); });
      break;
    case 'pianoBlock': // a low, soft chord per half bar, nothing moving: weight, not motion
      bass(half + 0.6, 0.75);
      up.forEach((m, i) => play(B.bed, 'piano', m - 12 > 52 ? m - 12 : m, t + 0.03 * i, half + 0.4, 0.4 * g, {pan: (i - 1) * 0.1}));
      break;
    case 'pianoSparse': // single high notes with long gaps (fragile, alone)
      if (ci % 2 === 0) bass(bar + 0.5, 0.7);
      play(B.bed, 'piano', up[up.length - 1] + 12, t + beat * 0.5, half + 1, 0.55 * g, {pan: 0.25, send: 0.7});
      break;
    case 'pianoPulse': // the same low note repeating, a heartbeat that won't settle
      for (let k = 0; k < 2; k++) { const tt = t + k * beat * 2; if (before(tt)) { play(B.bed, 'piano', c[0], tt, beat * 1.5, 0.6 * g); play(B.bed, 'piano', c[0] + 12, tt + beat, beat, 0.32 * g); } }
      break;
    case 'pianoOct': // low octaves on the beat, firm
      for (let k = 0; k < 2; k++) { const tt = t + k * beat * 2; if (before(tt)) { play(B.bed, 'piano', c[0], tt, beat * 1.7, 0.6 * g, {dyn: 2}); play(B.bed, 'piano', c[0] - 12, tt, beat * 1.7, 0.45 * g, {dyn: 2}); } }
      up.forEach((m, i) => play(B.bed, 'piano', m, t + beat, beat * 0.8, 0.22 * g, {pan: (i - 1) * 0.15}));
      break;
    case 'pianoStab': // short chords that land a little late
      [0, 1.5, 3].forEach((b, k) => { const tt = t + b * beat * 0.5 + (k === 2 ? beat * 0.2 : 0); if (before(tt)) up.forEach((m) => play(B.bed, 'piano', m, tt, 0.16, 0.24 * g, {release: 0.1})); });
      bass(0.4, 0.4);
      break;
    case 'guitarPick': { // fingerpicking: thumb on the bass, fingers on the top strings (warm, low tension)
      const gb = into(c[0], 40, 52), gu = up.map((m) => into(m, 55, 71)).sort((a, b) => a - b);
      const pat = LIGHT ? [gb, gu[2] ?? gu[1], gu[1], gu[0], gb + 7, gu[2] ?? gu[1], gu[1], gu[0]] : [gb, gu[0], gu[1], gu[2] ?? gu[1], gb + 7, gu[1], gu[2] ?? gu[0], gu[1]];
      const stepT = beat * 0.5;
      pat.forEach((m, k) => { const tt = t + k * stepT; if (before(tt) && tt < t + half) play(B.bed, 'guitar', m, tt, LIGHT ? 0.35 : stepT * 3, (k % 4 === 0 ? 0.55 : 0.38) * g * (QUIET ? 0.7 : 1), {dyn: k % 4 === 0 ? 2 : 1, pan: k % 4 === 0 ? -0.2 : 0.2, send: 0.25}); });
      break;
    }
  }
}
// a held string drone under the uneasy mood (the interval rubs a half step), and a soft one under ache
if (R.drone && !QUIET) { play(B.str, 'cello', R.pre[0][0] + 12, 0.2, breathIn - 0.2, 0.32, {attack: 1.8}); play(B.str, 'viola', R.pre[0][0] + 25, 1.4, breathIn - 1.4, 0.18, {attack: 2}); }
if (mood === 'ache' && !QUIET) play(B.str, 'cello', R.pre[0][0] + 12, 0.4, breathIn - 0.4, 0.2, {attack: 2});

// ---------- the tune ----------
const inKey = (m) => R.key.includes(((m % 12) + 12) % 12);
const stepFrom = (m, d) => { let x = m + d; while (!inKey(x)) x += d; return x; };
const nearest = (tones, prev, lo, hi, dir) => {
  const opts = [];
  for (const t of tones) for (let o = -24; o <= 24; o += 12) { const x = t + o; if (x >= lo && x <= hi) opts.push(x); }
  return opts.sort((a, b) => Math.abs(a - prev) - Math.abs(b - prev) + (dir ? 0.1 * dir * (b - a) : 0))[0] ?? into(tones[0], lo, hi);
};
// one phrase per chord: land on a chord tone near the last note (small steps, as sad melodies do), then move by
// step in the mood's direction. Returns [{t, m, d}].
function tune(t0, t1, chordAt, lo, hi, dir) {
  const out = [];
  let prev = Math.round((lo + hi) / 2), k = 0;
  for (let t = t0; t < t1 - 0.05; ) {
    const ci = Math.floor((t + 0.01) / half), c = chordAt(ci), segEnd = Math.min(t1, (ci + 1) * half);
    let first = true;
    if (segEnd - t <= 0.05) { t = segEnd + 0.001; continue; } // a sliver before the next chord: skip to it
    while (t < segEnd - 0.05) {
      const d = Math.min(R.step[k++ % R.step.length] * beat, t1 - t);
      let m;
      if (first) m = nearest(c.slice(1), prev, lo, hi, dir);
      else { const dd = dir || (rnd() < 0.5 ? -1 : 1), x = stepFrom(prev, rnd() < 0.8 ? dd : -dd); m = x < lo || x > hi ? stepFrom(prev, -dd) : x; }
      out.push({t, m, d}); prev = m; t += d; first = false;
    }
  }
  return out;
}
const leadG = {piano: 0.65, solo: 0.42, vibes: 0.45, violin: 0.4, cello: 0.5, glock: 0.25}[R.lead] || 0.45;
// before the line, the lead plays the tune (not in SaidReel: there the tune first appears on the line)
if (!QUIET) {
  const start = LIGHT ? 0 : Math.min(beat, breathIn / 3); // the tune starts within the first second: it's the hook
  for (const x of tune(start, breathIn, (ci) => R.pre[ci % R.pre.length], R.lo, R.hi, R.dir))
    if (before(x.t)) play(B.lead, R.lead, x.m, x.t, x.d * R.art, leadG * swell(x.t) * (x.d >= beat * 1.5 ? 1.05 : 0.9), {pan: 0.08});
}

// ---------- the line lands ----------
const tc = R.turn, after = DUR - turnAt;
const ec = ending === 'resolve' ? R.resolve : R.hang;
const endAt = Math.min(Math.max(settleAt, turnAt + half) + (SLOW ? beat * 0.35 : 0), DUR - 1.6); // sad endings arrive late
// 1. new harmony, low: the range opens downward (a deep octave under the chord)
play(B.bed, 'piano', tc[0], turnAt, after, LIGHT ? 0.55 : 0.85, {dyn: LIGHT ? 1 : 2, exact: true, release: 1.5});
if (!LIGHT) play(B.bed, 'piano', tc[0] - 12, turnAt, after, 0.6, {dyn: 2, exact: true, release: 1.5});
tc.slice(1).forEach((m, i) => play(B.bed, 'piano', m, turnAt + i * (SLOW || QUIET ? 0.1 : 0.035), endAt - turnAt + 0.6, LIGHT ? 0.45 : 0.55, {pan: (i - 1) * 0.15, send: 0.5}));
if (R.hit) play(B.perc, 'drum', 60, turnAt, 3, R.hit === 2 ? 0.9 : 0.5, {dyn: R.hit, exact: true, send: 0.4});
// 2. a new voice takes the tune, higher than before (the range opens upward), leaning in on an appoggiatura:
//    it starts a step above a note of the new chord and sinks onto it
const vLo = R.voice === 'cello' ? 50 : R.voice === 'glock' ? 79 : R.lo + 5, vHi = R.voice === 'cello' ? 64 : R.voice === 'glock' ? 96 : R.hi + 7;
const target = nearest(tc.slice(1), R.voice === 'cello' ? 58 : R.hi, vLo, vHi, 0);
const lean = stepFrom(target, 1);
const vG = {violin: 0.5, cello: 0.62, solo: 0.5, vibes: 0.5, glock: 0.3, piano: 0.55}[R.voice];
const vLegato = !LIGHT;
const vt = turnAt + (QUIET ? 0.25 : 0.12);
play(B.lead, R.voice, lean, vt, beat * (vLegato ? 1.2 : 0.4), vG * 1.05, {pan: 0.12, exact: true});
play(B.lead, R.voice, target, vt + beat * (vLegato ? 1 : 0.5), beat * (vLegato ? 2 : 0.5), vG, {pan: 0.12, exact: true});
// then a short answer from the voice that sinks (sad) or climbs (hopeful) toward the ending chord
const answer = tune(vt + beat * (vLegato ? 3 : 1.5), endAt, (ci) => (ci * half < endAt ? tc : ec), vLo, vHi, R.dir || -1);
answer.forEach((x) => play(B.lead, R.voice, x.m, x.t, x.d * (vLegato ? 1.1 : 0.45), vG * 0.85, {pan: 0.12}));
// 3. the strings rise under it, one section at a time (an entrance and a crescendo at once)
if (R.rise) {
  play(B.str, 'cello', tc[0] + 12, turnAt + 0.1, after - 0.2, 0.45 * R.rise, {attack: 1.4, release: 1.4});
  tc.slice(1).forEach((m, i) => { const mm = m > 76 ? m - 12 : m; play(B.str, sect(mm), mm, turnAt + 0.4 + i * 0.25, after - 0.6, 0.3 * R.rise, {attack: 1.8 + 0.3 * i, release: 1.4, pan: (i - 1) * 0.25}); });
}

// ---------- the ending: resolve (comfort) or hang (leave it open) ----------
play(B.bed, 'piano', ec[0], endAt, DUR - endAt, 0.75, {dyn: 2, release: 1.2});
ec.slice(1).forEach((m, i) => play(B.bed, 'piano', m, endAt + (SLOW ? 0.09 : 0.05) * i, DUR - endAt, LIGHT ? 0.4 : 0.5, {pan: (i - 1) * 0.15, send: 0.55}));
// the voice settles too: a last appoggiatura onto the top of the final chord (sad moods), or straight onto it
const fin = nearest(ec.slice(1), answer.length ? answer[answer.length - 1].m : target, vLo, vHi, 0);
if (!LIGHT && SLOW) { play(B.lead, R.voice, stepFrom(fin, 1), endAt + 0.15, beat * 1.3, vG * 0.8, {pan: 0.12}); play(B.lead, R.voice, fin, endAt + 0.15 + beat * 1.2, DUR - endAt - beat, vG * 0.75, {pan: 0.12}); }
else play(B.lead, R.voice, fin, endAt + 0.1, LIGHT ? 0.3 : DUR - endAt, vG * 0.8, {pan: 0.12});
if (R.rise) ec.slice(1).forEach((m, i) => { const mm = m > 76 ? m - 12 : m; play(B.str, sect(mm), mm, endAt, DUR - endAt, 0.22 * R.rise, {attack: 0.8, release: 1.4, pan: (i - 1) * 0.25}); });
// a colour on top: a harp roll (warm), a glockenspiel twinkle (hope), or one high piano note left in the air (hang)
if (R.color === 'harp') ec.slice(1).forEach((m, i) => play(B.color, 'harp', into(m, 67, 84), endAt + 0.6 + i * 0.09, 2.5, 0.35, {pan: 0.3, send: 0.5}));
if (R.color === 'glock') [0, 1].forEach((i) => play(B.color, 'glock', into(ec[ec.length - 1 - i], 84, 96), endAt + 0.5 + i * beat, 1.5, 0.18, {pan: 0.35, send: 0.6}));
if (ending === 'hang' && !LIGHT) play(B.color, 'piano', into(ec[ec.length - 1], 84, 96), endAt + 1.4, DUR - endAt - 1.4, 0.24, {pan: 0.3, send: 0.85});
if (LIGHT) for (let t = endAt + half, k = 0; t < DUR - 0.9; t += beat, k++) { const gu = ec.slice(1).map((m) => into(m, 55, 71)); play(B.bed, mood === 'relatable' ? 'guitar' : 'piano', gu[k % gu.length], t, 0.3, 0.3, {pan: k % 2 ? 0.2 : -0.2, send: 0.2}); }

// ---------- mix: close piano and voice, strings just behind, a room that matches the mood ----------
const room = SLOW || QUIET ? 0.9 : LIGHT ? 0.7 : 0.85;
const stems = {...B, verb: reverb(verb, {room, damp: 0.5})};
const mix = MIX.mixdown(stems, {bed: 1.0, lead: 1.0, str: 0.85, color: 0.9, perc: 0.9, verb: LIGHT ? 0.45 : 0.8});
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DUR - 1.2, DUR);
MIX.master(mix, 0.6, undefined, {lufs: -17});
MIX.writeWav(outFile, mix);
console.log(`scored ${mood} (${ending}): ${R.bed}${QUIET ? '' : ' + ' + R.lead}, then ${R.voice}${R.rise ? ' and strings' : ''} on the line at ${turnAt.toFixed(2)}s, ${DUR}s -> ${outFile}`);
