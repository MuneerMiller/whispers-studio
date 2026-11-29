// THE SONG: soft keys, strings and a music box, all from score.js.  LUFS=-14 node song.js
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { DURATION, m, ev, BEAT, TONE } = sc;
const home = (t) => t >= ev.mom; // the second half, at home

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const keys = bus(), pad = bus(), strings = bus(), fx = bus(), verb = bus(), dly = bus();

// keys: broken chords on every beat (soft), resting during the hush
for (const c of sc.chords) {
  const notes = c.notes;
  for (let t = c.t0, i = 0; t < c.t1 - 1e-6; t += BEAT / 2, i++) {
    if (t >= ev.hush && t < ev.mom) continue;
    const n = notes[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]] + 12;
    const creepy = TONE === 'creepy' || (TONE === 'twist' && home(t));
    if (creepy && i % 2) continue; // sparse
    if (TONE === 'sad' && i % 2) continue; // slower
    const x = TONE === 'funny' ? I.marimba(n, { decay: 0.3 })
      : creepy ? I.musicBox(n + 12 - 0.35, { decay: 1.2 })
      : I.epiano(n, BEAT * 0.9, { decay: TONE === 'sad' ? 2.2 : 1.4 });
    keys.addMono(x, t, (i % 2 ? 0.12 : 0.17) * (TONE === 'funny' ? 1.3 : 1), (i % 2 ? 0.2 : -0.2));
    if (TONE === 'funny' && i % 4 === 0) fx.addMono(I.pizz(c.bass + 12), t, 0.25);
    verb.addMono(x, t, 0.08);
  }
  if (!(c.t0 >= ev.hush && c.t0 < ev.mom)) { const b = I.bass(c.bass + 12, Math.min(c.t1, ev.hush > c.t0 && ev.hush < c.t1 ? ev.hush : c.t1) - c.t0, { bright: 0.1, sub: 0.6 }); pad.addMono(b, c.t0, 0.25); }
}
// a warm pad underneath from the start, cut for the hush
for (const c of sc.chords) {
  const t1 = c.t1 > ev.hush && c.t0 < ev.hush ? ev.hush : c.t1;
  if (c.t0 >= ev.hush && c.t0 < ev.mom) continue;
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, { cutoff: 1100, attack: 0.8, release: 1.2 }); pad.addStereo(L, R, c.t0, 0.05); }
}
// each note that pops open plays a music-box note
sc.pops.forEach((t, i) => { const b = I.musicBox(sc.popMidi[i % sc.popMidi.length] + 12); fx.addMono(b, t, 0.22, i % 2 ? 0.25 : -0.25); verb.addMono(b, t, 0.15); dly.addMono(b, t, 0.06); fx.addMono(I.paperFwip(1.1, i + 3), t - 0.03, 0.12); });

// the kitchen: a low held chord on the cut (the hit), then strings swell under mom's note
hits(ev.mom);
function hits(t) { const b = I.bass(m('F1') + 12, 3, { bright: 0.2, sub: 1 }); fx.addMono(b, t, 0.5); fx.addMono(I.thud(70, 0.07), t, 0.5); }
fx.addMono(I.paperFwip(0.8, 9), ev.unfold - 0.03, 0.3);
const STR = { tender: ['F3', 'C4', 'A4', 'E5'], funny: ['C4', 'E4', 'G4', 'C5'], sad: ['A2', 'E3', 'C4', 'A4'], creepy: ['D3', 'Ab3', 'D4', 'Eb5'], twist: ['D3', 'Ab3', 'C4', 'Db5'], guilty: ['D3', 'A3', 'F4', 'C5'] }[TONE];
if (TONE !== 'funny') for (const n of STR) { const { L, R } = I.strings(m(n), ev.end - ev.unfold + 1.5, { attack: TONE === 'creepy' || TONE === 'twist' ? 0.6 : 2.2, release: 1.5, bright: 0.35, seed: m(n) }); strings.addStereo(L, R, ev.unfold, 0.09); }
if (TONE === 'creepy' || TONE === 'twist') { fx.addMono(I.subBoom(3), ev.mom, 0.6); for (let t = ev.unfold + 0.5; t < ev.end - 0.4; t += 0.85) fx.addMono(I.heartbeat(), t, 0.45); }
if (TONE === 'funny') { fx.addMono(I.boing(), ev.read + 0.2, 0.3); fx.addMono(I.bwomp(), ev.look + 0.4, 0.3); }
// she looks up: one high music-box note
if (TONE !== 'funny') { const b = I.musicBox(m(TONE === 'creepy' || TONE === 'twist' ? 'Db6' : TONE === 'sad' ? 'A5' : 'C6')); fx.addMono(b, ev.look + 0.3, 0.3); verb.addMono(b, ev.look + 0.3, 0.3); }
// the ask: a soft bell, then the hook rings out on a held chord
{ const b = I.bell(523.25, 3, 2, 2); fx.addMono(b, ev.end, 0.35); verb.addMono(b, ev.end, 0.3); fx.addMono(I.thud(90, 0.05), ev.end, 0.4); }
({ tender: [['A5', 0.6], ['G5', 1.4], ['F5', 2.2], ['C6', 3.4]], funny: [['E5', 0.5], ['G5', 0.9], ['C6', 1.3]], sad: [['E5', 0.6], ['C5', 1.6], ['A4', 2.6]], creepy: [['Db6', 0.8], ['C6', 2.2]], twist: [['Db6', 0.8], ['C6', 2.2]], guilty: [['F5', 0.6], ['E5', 1.6], ['D5', 2.6]] }[TONE]).forEach(([n, d]) => { const b = I.musicBox(m(n)); fx.addMono(b, ev.end + d, 0.22); verb.addMono(b, ev.end + d, 0.2); });

const stems = { keys, pad, strings, fx, verb: reverb(verb, { room: 0.88, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3000) };
const GAIN = { keys: 1.0, pad: 1.6, strings: 3.2, fx: 1.0, verb: 0.9, dly: 0.8 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 24);
MIX.gate(mix, ev.hush, ev.mom);
MIX.fadeOut(mix, DURATION - 2.4, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
