// Story score: music written around one video's twist (Muneer, 15 Dec: "what is that mundane music? ... add better music").
// The old bed was the same looping electric piano under every post, whatever happened on screen. This scores the story:
// it builds while the setup plays, cuts to silence just before the twist, hits on the twist, then lets it ring.
//   node audio/story_score.js <spec.json> <out.wav>
//   spec: { seconds, twist_at, mood: suspense | comedy | tender | eerie, seed }
// Real recorded instruments (CC0, audio/samples.mjs) plus the film engine's synthesised drums and hits. No swish sounds.
const fs = require('fs');
const path = require('path');
const os = require('os');
const {execFileSync} = require('child_process');
const ENG = path.join(__dirname, '..', 'films', 'secrets', 'engine', 'audio');
const {SR, Bus, reverb} = require(path.join(ENG, 'dsp'));
const MIX = require(path.join(ENG, 'mix'));
const I = require(path.join(ENG, 'instruments'));

const [specFile, outFile] = process.argv.slice(2);
const SAMPLES = path.join(__dirname, '.samples');
execFileSync('node', [path.join(__dirname, 'samples.mjs')], {stdio: ['ignore', 'ignore', 'inherit']});
const MAN = JSON.parse(fs.readFileSync(path.join(SAMPLES, 'manifest.json'), 'utf8'));
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const DUR = Math.max(6, spec.seconds || 30);
const MOOD = ['suspense', 'comedy', 'tender', 'eerie'].includes(spec.mood) ? spec.mood : 'suspense';
const TW = Math.min(Math.max(2, spec.twist_at ?? DUR * 0.7), DUR - 1.5); // the twist lands here
const N = Math.ceil((DUR + 0.5) * SR);
let s0 = (spec.seed ?? 7) * 9973 + 17;
const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);

// ---------- sampled instruments ----------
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
function note(inst, midi, len, {attack = 0.01, release = 0.4, dyn = 1, off} = {}) {
  const pool = MAN.inst[inst].filter((s) => s.dyn === dyn);
  const list = pool.length ? pool : MAN.inst[inst];
  const s = list.reduce((a, b) => (Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a));
  const src = load(s.file), ratio = Math.pow(2, (midi - s.midi) / 12), o = off ?? (['cello', 'viola', 'violin', 'solo'].includes(inst) ? 0.25 : 0);
  const total = Math.max(0.05, Math.min(len + release, (src.L.length - 2) / ratio / SR - o));
  const n = Math.floor(total * SR), L = new Float32Array(n), R = new Float32Array(n), a = Math.max(1, attack * SR), rel = Math.max(a, (total - release) * SR);
  for (let i = 0; i < n; i++) {
    const p = (o * SR + i) * ratio, k = Math.floor(p), f = p - k;
    let env = i < a ? Math.sin((i / a) * Math.PI / 2) ** 2 : 1;
    if (i > rel) env *= Math.cos(((i - rel) / Math.max(1, n - rel)) * Math.PI / 2) ** 2;
    L[i] = (src.L[k] * (1 - f) + src.L[k + 1] * f) * env;
    R[i] = (src.R[k] * (1 - f) + src.R[k + 1] * f) * env;
  }
  return {L, R};
}
const has = (inst) => !!MAN.inst[inst]?.length;

const music = new Bus(N), drums = new Bus(N), hit = new Bus(N), verb = new Bus(N);
const put = (s, t, g, pan = 0, send = 0.35, bus = music) => {
  if (t >= DUR) return;
  const a = ((pan + 1) * Math.PI) / 4, gl = Math.cos(a) * Math.SQRT2, gr = Math.sin(a) * Math.SQRT2;
  bus.addStereo(s.L.map((v) => v * gl), s.R.map((v) => v * gr), t, g); verb.addStereo(s.L, s.R, t, g * send);
};
const mono = (b, t, g, pan = 0, bus = drums, send = 0.1) => { if (t < DUR) { bus.addMono(b, t, g, pan); verb.addMono(b, t, g * send, pan); } };

const PC = {C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11};
const n = (s) => { const m = /^([A-G][b#]?)(\d)$/.exec(s); return 12 * (+m[2] + 1) + PC[m[1]]; };
const ch = (s) => s.split(' ').map(n);
const GAP = MOOD === 'tender' ? 0.3 : 0.55;           // the breath before the twist
const PRE = TW - GAP;                                 // everything before this builds
const build = (t) => Math.min(1, Math.max(0, t / Math.max(1, PRE)));  // 0 at the start, 1 at the twist

if (MOOD === 'suspense' || MOOD === 'eerie') {
  const bpm = MOOD === 'eerie' ? 72 : 96, beat = 60 / bpm, bar = beat * 4;
  const prog = MOOD === 'eerie' ? ['D2', 'Eb2', 'D2', 'C2'] : ['A1', 'F1', 'D2', 'E2'];
  // a low pulse that never lets go: cello eighths (suspense) or a held drone (eerie)
  for (let t = 0, b = 0; t < PRE - 0.05; t += bar, b++) {
    const root = n(prog[b % 4]);
    if (MOOD === 'suspense') {
      for (let e = 0; e < 8; e++) {
        const tt = t + e * beat / 2; if (tt >= PRE - 0.05) break;
        const m = root + 12 + ([0, 0, 7, 0, 0, 0, 3, 0][e]);
        put(note(has('cello') ? 'cello' : 'piano', m, beat * 0.34, {attack: 0.005, release: 0.08}), tt, 0.32 + 0.45 * build(tt), -0.2, 0.15);
      }
    } else {
      put(note('cello', root + 12, Math.min(bar + 0.6, PRE - t), {attack: 0.8, release: 0.3}), t, 0.4, -0.3, 0.5);
      if (b % 2 === 0 && has('vibes')) put(note('vibes', root + 36 + [0, 3, 8, 11][b % 4], 2, {release: 1.5}), t + beat, 0.25, 0.4, 0.8);
    }
    // a piano note on each bar, low and dark
    put(note('piano', root + 12, bar, {release: 0.8}), t, 0.28, 0, 0.4);
  }
  // heartbeat creeps in for the last stretch before the twist
  const hbFrom = Math.max(0.5, PRE * 0.45);
  for (let t = hbFrom; t < PRE - 0.15; t += beat * (MOOD === 'eerie' ? 2 : 1)) mono(I.heartbeat(), t, 0.25 + 0.55 * build(t), 0);
  // high violins swell toward the twist (held, rising)
  if (has('violin')) {
    const from = PRE * 0.5;
    const top = MOOD === 'eerie' ? n('D6') : n('E5');
    const sw = note('violin', top, PRE - from, {attack: (PRE - from) * 0.9, release: 0.05});
    put(sw, from, 0.38, 0.25, 0.7);
  }
  // THE TWIST: silence (the gap), then a deep hit, a dark piano cluster, and full strings that ring out
  mono(I.subBoom(2.6), TW, 0.95, 0, hit, 0.3);
  if (I.timpani) mono(I.timpani(n('A1') - 12 + 12), TW, 0.6, 0, hit, 0.3);
  const after = DUR - TW;
  const cl = MOOD === 'eerie' ? ch('D2 D3 Eb3 A3 Bb3') : ch('D2 A2 D3 F3 Bb3');
  cl.forEach((m, k) => put(note('piano', m, after, {release: Math.min(3, after)}), TW + k * 0.01, 0.36, (k - 2) * 0.2, 0.6));
  if (has('cello')) ch(MOOD === 'eerie' ? 'D3 A3 Eb4 D5' : 'D3 A3 F4 A4 D5').forEach((m, k) =>
    put(note(m < 55 ? 'cello' : m < 67 ? 'viola' : 'violin', m, after, {attack: 0.6, release: Math.min(2.5, after)}), TW + 0.05, 0.5, (k - 2) * 0.3, 0.7));
  // the tension stays while the ending (a choice, a reveal) sits on screen: a low drone and a slow heartbeat
  if (has('cello')) put(note('cello', n('D2'), after, {attack: 0.3, release: 1}), TW + 0.1, 0.55, -0.2, 0.4);
  for (let t = TW + 1.2; t < DUR - 0.6; t += beat * 2) mono(I.heartbeat(), t, 0.45, 0);
} else if (MOOD === 'comedy') {
  const bpm = 118, beat = 60 / bpm, bar = beat * 4;
  const prog = ['C3', 'A2', 'F2', 'G2'], third = [4, 3, 4, 4];
  const scale = [0, 2, 4, 7, 9, 12, 14, 16];
  const groove = (from, to, bright) => {
    for (let t = from, b = 0; t < to - 0.05; t += bar, b++) {
      const r = n(prog[b % 4]);
      for (let q = 0; q < 4; q++) {
        const tt = t + q * beat; if (tt >= to - 0.05) break;
        mono(I.pizz(r - 12 + (q % 2 ? 7 : 0), {seed: b * 4 + q}), tt, 0.55, -0.2, music, 0.15);           // walking pizzicato bass
        if (q % 2 === 1) mono(I.rim(1, b + q), tt, 0.22, 0.3);                                           // light backbeat
        mono(I.woodTick(1.2), tt + beat / 2, 0.12 + (bright ? 0.08 : 0), 0.4);                             // ticking eighths
        if (bright) mono(I.kick({punch: 0.7}), tt, q % 2 ? 0 : 0.35, 0);
      }
      // a bouncy melody on marimba (or vibes), a few notes a bar
      for (let e = 0; e < 8; e++) {
        const tt = t + e * beat / 2; if (tt >= to - 0.05 || rnd() < 0.45) continue;
        const m = r + 12 + scale[Math.floor(rnd() * scale.length)] + (b % 4 === 1 ? third[1] - 4 : 0);
        mono(I.marimba(m + 12), tt, 0.3 + (bright ? 0.1 : 0), (rnd() - 0.5) * 0.6, music, 0.25);
      }
    }
  };
  groove(0, PRE, false);
  // THE TWIST: the band stops dead, a thud, a little rising chime, then the groove comes back bigger
  mono(I.thud(80, 0.12), TW, 0.8, 0, hit, 0.2);
  if (has('glock')) [0, 4, 7, 12].forEach((iv, k) => put(note('glock', n('C6') + iv, 0.8, {release: 0.8}), TW + 0.05 + k * 0.07, 0.3, 0.3, 0.5));
  groove(TW + 0.45, DUR, true);
} else {
  // tender: real piano arpeggios over held strings, harp on the way in, everything opens up at the twist
  const bpm = 72, beat = 60 / bpm, bar = beat * 4;
  const prog = ['F2 C3 F3 A3 C4', 'C2 G2 E3 G3 C4', 'D2 A2 D3 F3 A3', 'Bb1 F2 D3 F3 Bb3'].map(ch);
  for (let t = 0, b = 0; t < DUR - 0.5; t += bar, b++) {
    const c = prog[b % 4], late = t >= TW;
    if (t < PRE || late) {
      const pat = [0, 2, 3, 4, 3, 2, 3, 4];
      pat.forEach((k, e) => { const tt = t + e * beat / 2; if ((tt < PRE - 0.05 || tt >= TW) && tt < DUR - 0.3) put(note('piano', c[k] + (late ? 12 : 0), beat * 1.4, {release: 1.2}), tt + rnd() * 0.01, 0.3 + (e === 0 ? 0.08 : 0), (k - 2) * 0.15, 0.55); });
      put(note('piano', c[0], bar, {release: 1.5}), t, 0.32, -0.2, 0.5);
    }
    // strings enter at a third of the way and swell toward the twist; after it they sit higher
    if (t >= PRE * 0.33 && has('cello')) {
      const len = Math.min(bar + 0.8, DUR - t);
      c.slice(1).forEach((m, k) => put(note(m < 55 ? 'cello' : m < 67 ? 'viola' : 'violin', m + (late ? 12 : 0), len, {attack: 1.0, release: 1.2}), t, (0.12 + 0.18 * build(t)) * (late ? 1.3 : 1), (k - 1.5) * 0.3, 0.7));
    }
    if (b === 0 && has('harp')) c.forEach((m, k) => put(note('harp', m + 12, 2, {release: 1.5}), 0.1 + k * 0.09, 0.22, 0.4, 0.6));
  }
  // THE TWIST: a short breath, then harp and glockenspiel shimmer upward
  if (has('harp')) prog[0].forEach((m, k) => put(note('harp', m + 24, 2.5, {release: 2}), TW + k * 0.06, 0.26, 0.3, 0.7));
  if (has('glock')) [0, 7, 12].forEach((iv, k) => put(note('glock', n('F5') + iv, 1.5, {release: 1.2}), TW + 0.25 + k * 0.12, 0.2, -0.3, 0.6));
}

// the breath before the twist: everything (and its reverb tail) drops out, so the hit lands in silence
music.applyGain((t) => (t > PRE && t < TW ? Math.max(0, 1 - (t - PRE) / 0.06) : 1));
drums.applyGain((t) => (t > PRE && t < TW ? 0 : 1));
const wet = reverb(verb, {room: 0.86, damp: 0.5});
wet.applyGain((t) => (t > PRE + 0.05 && t < TW ? 0.15 : 1));
const mix = MIX.mixdown({music, drums, hit, wet}, {music: 1, drums: 0.9, hit: 1, wet: 0.8});
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DUR - 1.2, DUR);
const tmp = path.join(os.tmpdir(), `story-${process.pid}.wav`);
MIX.writeWav(tmp, mix);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-af', `loudnorm=I=-16:TP=-1.5:LRA=9,atrim=0:${DUR}`, '-ar', String(SR), '-ac', '2', outFile]);
fs.rmSync(tmp, {force: true});
console.log(`story score (${MOOD}): ${DUR.toFixed(1)}s, twist at ${TW.toFixed(1)}s -> ${outFile}`);
