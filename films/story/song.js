// THE SONG for a story part: tone-driven keys + pad, a paper sound on every note, a hit on the cliffhanger.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { DURATION, m, BEAT, TONE, cliff } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const keys = bus(), pad = bus(), strings = bus(), fx = bus(), verb = bus(), dly = bus();
const hush0 = cliff.t0 - 0.45, hush1 = cliff.t0; // a breath of silence before the cliffhanger
const dark = ['creepy', 'mystery', 'twist'].includes(TONE);

for (const c of sc.chords) {
  for (let t = c.t0, i = 0; t < c.t1 - 1e-6; t += BEAT / 2, i++) {
    if (t >= hush0 && t < hush1 + 0.6) continue;
    if ((dark || TONE === 'sad') && i % 2) continue;
    const n = c.notes[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]] + 12;
    const x = TONE === 'funny' ? I.marimba(n, { decay: 0.3 }) : dark ? I.musicBox(n + 12 - (TONE === 'creepy' ? 0.35 : 0), { decay: 1.3 }) : I.epiano(n, BEAT * 0.9, { decay: TONE === 'sad' ? 2.2 : 1.4 });
    keys.addMono(x, t, i % 2 ? 0.12 : 0.17, i % 2 ? 0.2 : -0.2);
    verb.addMono(x, t, 0.1);
  }
  const t1 = Math.min(c.t1, c.t0 < hush0 && c.t1 > hush0 ? hush0 : c.t1);
  if (c.t0 >= hush0 && c.t0 < hush1) continue;
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, { cutoff: dark ? 700 : 1100, attack: 0.8, release: 1.0 }); pad.addStereo(L, R, c.t0, 0.05); }
  const b = I.bass(c.bass + 12, t1 - c.t0, { bright: 0.1, sub: 0.7 }); pad.addMono(b, c.t0, 0.22);
}
// a heartbeat under the second half of dark parts
if (dark) for (let t = sc.beats[Math.floor(sc.beats.length / 2)].t0; t < hush0 - 0.3; t += 0.9) fx.addMono(I.heartbeat(), t, 0.35);
// every note and every taped paper gets a paper sound
for (const b of sc.beats) {
  if (b.kind === 'note' || b.paper) fx.addMono(I.paperFwip(0.9, b.i + 3), b.t0 + (b.kind === 'note' ? 0.05 : 0.5), 0.3);
}
// the cliffhanger: a low hit, a string cluster that doesn't resolve, one high note
fx.addMono(I.thud(55, 0.12), cliff.t0, 0.8);
fx.addMono(I.subBoom(2.8), cliff.t0, 0.55);
for (const n of (TONE === 'tender' || TONE === 'funny' ? ['F3', 'C4', 'A4'] : ['D3', 'Ab3', 'Db5'])) { const { L, R } = I.strings(m(n), DURATION - cliff.t0, { attack: 0.03, release: 1.2, bright: 0.4, seed: m(n) }); strings.addStereo(L, R, cliff.t0, 0.1); }
{ const b = I.musicBox(m(dark ? 'Db6' : 'C6')); fx.addMono(b, cliff.t0 + 1.2, 0.25); verb.addMono(b, cliff.t0 + 1.2, 0.35); }

const stems = { keys, pad, strings, fx, verb: reverb(verb, { room: 0.88, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3000) };
const GAIN = { keys: 1.0, pad: 1.6, strings: 2.6, fx: 1.0, verb: 0.9, dly: 0.8 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 24);
MIX.gate(mix, hush0, hush1);
MIX.fadeOut(mix, DURATION - 1.6, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
