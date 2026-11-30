// The music under a quote: one real instrument, played simply and quietly from start to finish.
// Muneer, 30 Nov: "you're doing too much. The music doesnt feel natural. It feels overproduced. like its forcing you
// to feel something." So: no strings swelling in, no drum hits, no silence before the line, no second instrument.
// The words carry the feeling; the music just sits under them, like someone playing quietly in the next room.
//   node audio/quote_score.js <spec.json> <out.wav>
// spec: { seconds, words: [...], music: { mood, turn | turn_at, ending, seed } }
//   mood    picks the key, the speed and the instrument (piano, or acoustic guitar for the warm and light moods)
//   turn    where the quote lands: a new bar (and chord) starts there, nothing more
//   ending  "resolve" ends on the home chord, "hang" on an open one
// Instruments are recorded and CC0 (audio/samples.mjs, credits in audio/CREDITS.md). If they can't be fetched, it
// falls back to audio/quote_score_synth.js.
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
const DUR = Math.max(4, spec.seconds || 8);
const N = Math.ceil((DUR + 0.2) * SR);

let s0 = (M.seed ?? 7) * 9973 + 17;
const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
const loose = (ms) => (rnd() * 2 - 1) * ms / 1000; // a person's timing, not a grid's
const touch = (g) => g * (0.85 + rnd() * 0.25); // and a person's touch

// ---------- where the quote lands ----------
const words = spec.words || [];
const wordAt = (i) => (i < 3 ? 0 : (i - 2) / 5);
let turnAt = M.turn_at;
if (turnAt == null && M.turn && words.length) {
  const tw = String(M.turn).toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9']/g, '');
  const idx = words.findIndex((w, i) => i >= 2 && w.toLowerCase().replace(/[^a-z0-9']/g, '') === tw);
  if (idx >= 0) turnAt = wordAt(idx);
}

// ---------- the sample player ----------
const cache = new Map();
function load(file) {
  if (!cache.has(file)) {
    const b = fs.readFileSync(path.join(SAMPLES, file)), x = new Float32Array(b.buffer, b.byteOffset, b.length / 4);
    const n = x.length / 2, L = new Float32Array(n), R = new Float32Array(n);
    for (let i = 0; i < n; i++) { L[i] = x[2 * i]; R[i] = x[2 * i + 1]; }
    cache.set(file, {L, R});
  }
  return cache.get(file);
}
function note(inst, midi, len) {
  const list = MAN.inst[inst].filter((s) => s.dyn === 1);
  const s = list.reduce((a, b) => (Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a));
  const src = load(s.file), ratio = Math.pow(2, (midi - s.midi) / 12), release = 0.9;
  const total = Math.min(len + release, (src.L.length - 2) / ratio / SR);
  const n = Math.floor(total * SR), L = new Float32Array(n), R = new Float32Array(n), rel = Math.max(0, (total - release) * SR);
  for (let i = 0; i < n; i++) {
    const p = i * ratio, k = Math.floor(p), f = p - k, env = i > rel ? Math.cos(((i - rel) / (n - rel)) * Math.PI / 2) : 1;
    L[i] = (src.L[k] * (1 - f) + src.L[k + 1] * f) * env;
    R[i] = (src.R[k] * (1 - f) + src.R[k + 1] * f) * env;
  }
  return {L, R};
}

// ---------- each mood: a key, a slow speed, four plain chords, and who plays ----------
const PC = {C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11};
const n = (s) => { const m = /^([A-G][b#]?)(\d)$/.exec(s); return 12 * (+m[2] + 1) + PC[m[1]]; };
const ch = (s) => s.split(' ').map(n);
const MOOD = {
  tender:    {bpm: 64, inst: 'piano', loop: ['F2 C4 F4 A4', 'D2 C4 F4 A4', 'Bb1 D4 F4 A4', 'C2 C4 E4 G4'], home: 'F2 C4 F4 A4', open: 'Bb1 D4 F4 C5'},
  ache:      {bpm: 56, inst: 'piano', loop: ['A1 E3 A3 C4', 'F1 C3 A3 C4', 'C2 G3 C4 E4', 'G1 D3 G3 B3'], home: 'A1 E3 A3 C4', open: 'F1 C3 G3 A3'},
  lonely:    {bpm: 52, inst: 'piano', loop: ['E2 B3 G4', 'C2 G3 E4', 'E2 B3 G4', 'A1 E3 C4'], home: 'E2 B3 G4', open: 'C2 G3 D4'},
  nostalgic: {bpm: 66, inst: 'guitar', loop: ['C3 G3 C4 E4', 'A2 E3 A3 C4', 'F2 C3 F3 A3', 'G2 D3 G3 B3'], home: 'C3 G3 C4 E4', open: 'F2 C3 F3 A3'},
  hopeful:   {bpm: 70, inst: 'guitar', loop: ['G2 D3 G3 B3', 'D3 A3 D4 F#4', 'E2 B2 E3 G3', 'C3 G3 C4 E4'], home: 'G2 D3 G3 B3', open: 'C3 G3 C4 D4'},
  relatable: {bpm: 84, inst: 'guitar', loop: ['C3 G3 C4 E4', 'G2 D3 G3 B3', 'A2 E3 A3 C4', 'F2 C3 F3 A3'], home: 'C3 G3 C4 E4', open: 'F2 C3 F3 G3'},
  awkward:   {bpm: 76, inst: 'piano', loop: ['D2 A3 D4 F4', 'G1 B3 D4 F4', 'D2 A3 D4 F4', 'A1 G3 C#4 E4'], home: 'D2 A3 D4 F4', open: 'G1 A3 C4 F4'},
  uneasy:    {bpm: 60, inst: 'piano', loop: ['D2 A3 D4 F4', 'D2 Bb3 D4 F4', 'D2 A3 D4 F4', 'D2 Bb3 Eb4 G4'], home: 'D2 A3 D4 F4', open: 'D2 Bb3 Eb4 G4'},
  longing:   {bpm: 62, inst: 'piano', loop: ['D2 A3 D4 F#4', 'B1 A3 D4 F#4', 'G1 B3 D4 F#4', 'A1 C#4 E4 G4'], home: 'D2 A3 D4 F#4', open: 'G1 B3 D4 A4'},
  bold:      {bpm: 72, inst: 'piano', loop: ['E2 B3 E4 G4', 'C2 G3 C4 E4', 'G1 B3 D4 G4', 'D2 A3 D4 F#4'], home: 'E2 B3 E4 G4', open: 'C2 G3 D4 G4'},
};
const mood = MOOD[M.mood] ? M.mood : 'tender';
const P = MOOD[mood];
const loop = P.loop.map(ch), ending = M.ending === 'resolve' || M.ending === 'hang' ? M.ending : 'resolve';
const last = ch(ending === 'resolve' ? P.home : P.open);
const beat = 60 / P.bpm, bar = beat * 4;
const guitar = P.inst === 'guitar';

// ---------- play it: one chord per bar, the same simple figure every bar ----------
// The bars are lined up so one starts where the quote lands; the first bar may be cut short to make that fit.
const lastBarAt = Math.max(bar * 1.5, DUR - bar * 1.6); // the final chord rings out over the last bar and a half
let t0 = 0;
if (turnAt != null && turnAt > 0.5 && turnAt < lastBarAt) t0 = turnAt - Math.floor(turnAt / bar) * bar - bar;
const out = new Bus(N), verb = new Bus(N);
const put = (inst, m, t, len, g, pan) => {
  if (t >= DUR || t < 0) return;
  const s = note(inst, m, len), a = ((pan + 1) * Math.PI) / 4, gl = Math.cos(a) * Math.SQRT2, gr = Math.sin(a) * Math.SQRT2;
  out.addStereo(s.L.map((v) => v * gl), s.R.map((v) => v * gr), t, g);
  verb.addStereo(s.L, s.R, t, g * 0.3);
};
// piano: the bass note, then the chord broken gently upward; guitar: thumb on the bass, fingers on the rest
const FIG = guitar ? [[0, 0], [0.5, 2], [1, 3], [1.5, 1], [2, 0], [2.5, 2], [3, 3], [3.5, 1]] : [[0, 0], [1, 1], [1.5, 2], [2, 3], [3, 2]];
if (t0 < -0.05) put(P.inst, loop[0][0], 0, -t0 + 0.6, 0.5, -0.15); // the first, shortened bar still starts with its bass note
let i = 0;
for (let t = t0; t < lastBarAt - 0.05; t += bar, i++) {
  const c = loop[i < 0 ? 0 : ((i % loop.length) + loop.length) % loop.length];
  for (const [b, k] of FIG) {
    const tt = t + b * beat + loose(guitar ? 10 : 18);
    if (tt < 0 || tt >= lastBarAt - 0.05) continue;
    const m = c[Math.min(k, c.length - 1)];
    put(P.inst, m, tt, k === 0 ? bar * 1.1 : bar - b * beat + 0.4, touch(k === 0 ? 0.55 : 0.4), k === 0 ? -0.15 : 0.1 + 0.05 * k);
  }
}
// the last chord, rolled slowly, left to ring
last.forEach((m, k) => put(P.inst, m, lastBarAt + k * 0.06 + loose(8), DUR - lastBarAt, touch(k === 0 ? 0.55 : 0.38), k === 0 ? -0.15 : 0.1));

// ---------- mix: close and quiet, a small room, nothing squashed ----------
const mix = MIX.mixdown({out, verb: reverb(verb, {room: 0.8, damp: 0.6})}, {out: 1, verb: 0.6});
MIX.highpass(mix, 35);
MIX.fadeOut(mix, DUR - 1.2, DUR);
MIX.master(mix, 0.5, undefined, {lufs: -20});
MIX.writeWav(outFile, mix);
console.log(`${mood}: solo ${P.inst}, ${P.bpm} bpm, ${ending}${turnAt != null ? `, a bar starts at the line (${turnAt.toFixed(2)}s)` : ''}, ${DUR}s -> ${outFile}`);
