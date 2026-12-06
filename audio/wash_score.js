// "Wash": the sound of the reference reels Muneer sent on 1 Dec (an ocean at golden hour over a slowed song, dusk
// landscapes over an ambient drone, a sax and piano by a night window). What they share, measured:
//   - sustained, legato sound with almost no sharp attacks; chords held 3-4 s and blurred into each other
//   - the same loudness from start to end (loudness range 1.6-2 LU on the music-only ones): no builds, no drops
//   - darker than bright: little above 4 kHz (the "slowed" songs are almost all low-mids)
//   - long, washed reverb; slowed down (pitch and speed lowered together)
// So: real string sections held under a soft piano chord, played, then slowed and darkened as a whole.
//   node audio/wash_score.js <spec.json> <out.wav>       spec: { seconds, music: { mood, seed, ending } }
const fs = require('fs');
const path = require('path');
const os = require('os');
const {execFileSync} = require('child_process');
const ENG = path.join(__dirname, '..', 'films', 'secrets', 'engine', 'audio');
const {SR, Bus, reverb} = require(path.join(ENG, 'dsp'));
const MIX = require(path.join(ENG, 'mix'));

const [specFile, outFile] = process.argv.slice(2);
const SAMPLES = path.join(__dirname, '.samples');
execFileSync('node', [path.join(__dirname, 'samples.mjs')], {stdio: ['ignore', 'ignore', 'inherit']});
const MAN = JSON.parse(fs.readFileSync(path.join(SAMPLES, 'manifest.json'), 'utf8'));
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const M = spec.music || {};
const DUR = Math.max(6, spec.seconds || 30);
// two versions on trial for the week of 1 Dec (Muneer: trial and error it): "wash" = held strings under a soft piano,
// "wash-piano" = the piano alone, slowed and washed. props.music.style picks; render.mjs passes it through.
const PIANO_ONLY = M.style === 'wash-piano';
const SLOW = 0.82; // the "slowed" feel: everything plays at 82% speed, so it's lower and longer
const RDUR = DUR * SLOW + 0.5; // render this long, then slow it to DUR
const N = Math.ceil((RDUR + 0.2) * SR);
let s0 = (M.seed ?? 7) * 9973 + 17;
const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);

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
// a held note: long fade in and out, so nothing has an edge; strings start past their bow attack
function held(inst, midi, len, {attack = 1.6, release = 2.2, dyn = 1} = {}) {
  const list = MAN.inst[inst].filter((s) => s.dyn === dyn), s = list.reduce((a, b) => (Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a));
  const src = load(s.file), ratio = Math.pow(2, (midi - s.midi) / 12), off = inst === 'piano' ? 0 : 0.4;
  const total = Math.min(len + release, (src.L.length - 2) / ratio / SR - off);
  const n = Math.floor(total * SR), L = new Float32Array(n), R = new Float32Array(n), a = attack * SR, rel = Math.max(a, (total - release) * SR);
  for (let i = 0; i < n; i++) {
    const p = (off * SR + i) * ratio, k = Math.floor(p), f = p - k;
    let env = i < a ? Math.sin((i / a) * Math.PI / 2) ** 2 : 1;
    if (i > rel) env *= Math.cos(((i - rel) / (n - rel)) * Math.PI / 2) ** 2;
    L[i] = (src.L[k] * (1 - f) + src.L[k + 1] * f) * env;
    R[i] = (src.R[k] * (1 - f) + src.R[k + 1] * f) * env;
  }
  return {L, R};
}

// four chords per mood, voiced low and close; each held about 4 s (after slowing)
const PC = {C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11};
const n = (s) => { const m = /^([A-G][b#]?)(\d)$/.exec(s); return 12 * (+m[2] + 1) + PC[m[1]]; };
const ch = (s) => s.split(' ').map(n);
const LOOPS = {
  warm:   ['Eb2 Bb3 Eb4 G4', 'C2 G3 C4 Eb4', 'Ab1 Eb3 C4 Eb4', 'Bb1 F3 D4 F4'], // golden, tender, nostalgic, hopeful, longing
  ache:   ['G1 D3 Bb3 D4', 'Eb2 Bb3 Eb4 G4', 'C2 G3 C4 Eb4', 'D2 A3 D4 F#4'], // ache, lonely
  night:  ['Db2 Ab3 C4 F4', 'Bb1 F3 Db4 F4', 'Gb1 Db3 Bb3 F4', 'Ab1 Eb3 C4 Eb4'], // late night, uneasy, bold
};
const which = ['ache', 'lonely'].includes(M.mood) ? 'ache' : ['uneasy', 'bold', 'awkward'].includes(M.mood) ? 'night' : 'warm';
const loop = LOOPS[which].map(ch);
const hold = 4.0 * SLOW; // seconds per chord, before slowing

const strings = new Bus(N), piano = new Bus(N), verb = new Bus(N);
const put = (bus, s, t, g, pan = 0, send = 0.6) => {
  const a = ((pan + 1) * Math.PI) / 4, gl = Math.cos(a) * Math.SQRT2, gr = Math.sin(a) * Math.SQRT2;
  bus.addStereo(s.L.map((v) => v * gl), s.R.map((v) => v * gr), t, g); verb.addStereo(s.L, s.R, t, g * send);
};
const sect = (m) => (m < 55 ? 'cello' : m < 67 ? 'viola' : 'violin');
for (let t = 0, i = 0; t < RDUR - 1; t += hold, i++) {
  const c = loop[i % loop.length], len = hold + 1.2; // each chord overlaps the next: they blur
  if (!PIANO_ONLY) c.forEach((m, k) => put(strings, held(sect(m), m, len, {attack: i === 0 ? 0.05 : 1.8}), t, k === 0 ? 0.45 : 0.3, (k - 1.5) * 0.3));
  // the piano: one soft chord as each new one arrives (rolled slowly and left to ring when it plays alone)
  c.forEach((m, k) => put(piano, held('piano', k === 0 ? m + 12 : m, PIANO_ONLY ? len : hold, {attack: 0.01, release: PIANO_ONLY ? 2.2 : 1.5}), t + (PIANO_ONLY ? 0.12 : 0.05) * k + rnd() * 0.02, PIANO_ONLY ? 0.42 : 0.22, (k - 1.5) * 0.2, PIANO_ONLY ? 1 : 0.8));
}
// ending: the last chord just keeps ringing into the fade (resolve or hang only changes nothing audible here)

const mix = MIX.mixdown({strings, piano, verb: reverb(verb, {room: 0.94, damp: 0.7})}, {strings: 0.9, piano: 0.8, verb: 1.0});
MIX.highpass(mix, 35);
MIX.fadeOut(mix, RDUR - 2, RDUR);
const tmp = path.join(os.tmpdir(), `wash-${process.pid}.wav`);
MIX.writeWav(tmp, mix);
// slow it down (speed and pitch together, like a "slowed" edit), darken it, and level it
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-af',
  `asetrate=${SR * SLOW},aresample=${SR},lowpass=f=3800,lowpass=f=3800,acompressor=threshold=-24dB:ratio=2:attack=200:release=1500,loudnorm=I=-16:TP=-1.5:LRA=4,atrim=0:${DUR}`,
  '-ar', String(SR), outFile]);
fs.rmSync(tmp, {force: true});
console.log(`${PIANO_ONLY ? 'wash-piano' : 'wash'} (${which}): ${PIANO_ONLY ? 'piano alone' : 'strings and piano'}, slowed to ${SLOW}, ${DUR}s -> ${outFile}`);
