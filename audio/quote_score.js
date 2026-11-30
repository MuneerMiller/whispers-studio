// A score written for one quote (Muneer, 30 Nov: "music is a great way to really get to someone... tailor it to each quote").
//   node audio/quote_score.js <spec.json> <out.wav>
// spec: { seconds, words: ["they","replied",...], music: { mood, turn, ending, seed } }
//   mood    tender | ache | lonely | nostalgic | hopeful | relatable | awkward | uneasy | longing | bold
//   turn    the word or phrase where the quote lands; the music pulls back just before it and moves as it fades in
//   ending  "resolve" (comfort) or "hang" (leave the feeling open); each mood has its own default
// Timing follows the text: words arrive like TextReel's plain layout (first three at 0s, then one every 0.2s).
// Instruments come from the MIT-licensed animation-studio engine in films/secrets/engine, plus a felt piano below.
const fs = require('fs');
const path = require('path');
const ENG = path.join(__dirname, '..', 'films', 'secrets', 'engine', 'audio');
const { SR, Bus, reverb, pingpong } = require(path.join(ENG, 'dsp'));
const I = require(path.join(ENG, 'instruments'));
const MIX = require(path.join(ENG, 'mix'));

const [specFile, outFile] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const M = spec.music || {};
const MOODS = ['tender', 'ache', 'lonely', 'nostalgic', 'hopeful', 'relatable', 'awkward', 'uneasy', 'longing', 'bold'];
const mood = MOODS.includes(M.mood) ? M.mood : 'tender';
const DUR = Math.max(4, spec.seconds || 8);
const N = Math.ceil((DUR + 0.2) * SR);

// ---------- seeded randomness for human feel ----------
let s0 = (M.seed ?? 7) * 9973 + 17;
const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
const jitter = (ms = 14) => (rnd() * 2 - 1) * ms / 1000;
const vel = (base = 1, spread = 0.18) => base * (1 - spread / 2 + rnd() * spread);

// ---------- when the words arrive, and when the turn lands ----------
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
const settleAt = Math.max(turnAt + 0.6, lastWordAt + 0.4); // all the words are in

// ---------- a felt piano: soft hammers, warm partials, long tail ----------
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function felt(midi, { v = 1, decay = 2.6, bright = 0.5 } = {}) {
  const f = mtof(midi), len = Math.min(decay * 2.2, 7), n = Math.ceil(len * SR), out = new Float32Array(n);
  const parts = [[1, 1, 1], [2, 0.5 * bright + 0.12, 0.7], [3, 0.25 * bright, 0.5], [4, 0.12 * bright, 0.35], [5, 0.06 * bright, 0.25]];
  const B = 0.00012 * (midi / 60); // a little inharmonicity
  for (const [k, a, dmul] of parts) {
    const fk = f * k * Math.sqrt(1 + B * k * k), tau = decay * dmul * (midi > 72 ? 0.7 : 1);
    if (fk > 9000) continue;
    for (let i = 0; i < n; i++) { const t = i / SR; out[i] += a * Math.sin(2 * Math.PI * fk * t + k) * Math.exp(-t / tau) * Math.min(1, t / 0.004); }
  }
  // the felt: a soft thump of filtered noise at the start
  let lp = 0;
  for (let i = 0; i < Math.min(n, SR * 0.03); i++) { lp += 0.08 * ((rnd() * 2 - 1) - lp); out[i] += lp * 0.5 * Math.exp(-i / (SR * 0.006)); }
  const g = 0.22 * v * (midi < 48 ? 1.2 : 1);
  for (let i = 0; i < n; i++) out[i] *= g;
  return out;
}

// ---------- harmony ----------
const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const n = (s) => { const m = /^([A-G][b#]?)(-?\d)$/.exec(s); return 12 * (+m[2] + 1) + NOTE[m[1]]; };
const chord = (...s) => s.map(n);

// Each mood: tempo, a progression before the turn, what happens at the turn, and the two possible endings.
const P = {
  tender:   { bpm: 66, pre: [chord('F2', 'C4', 'E4', 'A4'), chord('A2', 'C4', 'E4', 'G4'), chord('D3', 'C4', 'F4', 'A4'), chord('Bb2', 'D4', 'F4', 'A4')], turn: chord('G2', 'F4', 'Bb4', 'D5'), resolve: chord('F2', 'C4', 'F4', 'G4', 'A4'), hang: chord('Bb2', 'C4', 'F4', 'A4'), end: 'resolve', top: 'musicbox' },
  ache:     { bpm: 60, pre: [chord('A2', 'C4', 'E4'), chord('F2', 'C4', 'A4'), chord('C3', 'E4', 'G4'), chord('G2', 'D4', 'B4')], turn: chord('D2', 'F4', 'A4', 'E5'), resolve: chord('A2', 'E4', 'A4', 'C5'), hang: chord('F2', 'C4', 'G4', 'B4'), end: 'hang', top: 'strings' },
  lonely:   { bpm: 56, pre: [chord('E2', 'B3'), chord('E2', 'G3'), chord('C2', 'G3'), chord('C2', 'E3')], turn: chord('A1', 'E3', 'B4'), resolve: chord('E2', 'B3', 'G4'), hang: chord('C2', 'G3', 'D5'), end: 'hang', top: 'high' },
  nostalgic:{ bpm: 70, pre: [chord('C3', 'E4', 'G4'), chord('A2', 'E4', 'C5'), chord('F2', 'A4', 'C5'), chord('G2', 'D4', 'B4')], turn: chord('F2', 'Ab4', 'C5'), resolve: chord('C3', 'E4', 'G4', 'D5'), hang: chord('F2', 'Ab4', 'C5', 'Eb5'), end: 'resolve', top: 'musicbox' },
  hopeful:  { bpm: 72, pre: [chord('C3', 'E4', 'G4'), chord('G2', 'D4', 'B4'), chord('A2', 'C4', 'E4'), chord('F2', 'A4', 'C5')], turn: chord('G2', 'D4', 'G4', 'B4'), resolve: chord('C3', 'G4', 'C5', 'E5'), hang: chord('F2', 'A4', 'E5'), end: 'resolve', top: 'strings' },
  relatable:{ bpm: 108, pre: [chord('C3', 'E4', 'G4'), chord('A2', 'C4', 'E4'), chord('F2', 'A4', 'C5'), chord('G2', 'B4', 'D5')], turn: chord('Ab2', 'C4', 'Eb4'), resolve: chord('C3', 'E4', 'G4', 'C5'), hang: chord('D3', 'F4', 'A4'), end: 'resolve', top: 'marimba' },
  awkward:  { bpm: 96, pre: [chord('D3', 'F4', 'A4'), chord('Db3', 'F4', 'Ab4'), chord('C3', 'E4', 'G4'), chord('B2', 'D4', 'F4')], turn: chord('Bb2', 'D4', 'E4'), resolve: chord('C3', 'E4', 'G4'), hang: chord('B2', 'F4', 'Ab4'), end: 'hang', top: 'pizz' },
  uneasy:   { bpm: 84, pre: [chord('D2', 'A3', 'Eb4'), chord('D2', 'A3', 'F4'), chord('Bb1', 'F3', 'D4'), chord('D2', 'Ab3', 'F4')], turn: chord('D2', 'Eb3', 'A3', 'Db5'), resolve: chord('D2', 'A3', 'F4'), hang: chord('D2', 'Ab3', 'Eb4', 'G4'), end: 'hang', top: 'pulse' },
  longing:  { bpm: 76, pre: [chord('D3', 'F#4', 'A4', 'E5'), chord('B2', 'D4', 'F#4', 'C#5'), chord('G2', 'B3', 'F#4', 'A4'), chord('A2', 'C#4', 'E4', 'F#4')], turn: chord('E3', 'G4', 'B4', 'D5'), resolve: chord('D3', 'A4', 'E5', 'F#5'), hang: chord('G2', 'B3', 'F#4', 'A4'), end: 'hang', top: 'rhodes' },
  bold:     { bpm: 100, pre: [chord('E2', 'B3', 'E4', 'G4'), chord('C2', 'G3', 'C4', 'E4'), chord('D2', 'A3', 'D4', 'F#4'), chord('B1', 'F#3', 'B3', 'D4')], turn: chord('C2', 'G3', 'E4', 'G4'), resolve: chord('E2', 'B3', 'E4', 'G4'), hang: chord('C2', 'G3', 'D4', 'G4'), end: 'resolve', top: 'drums' },
}[mood];
const ending = M.ending === 'resolve' || M.ending === 'hang' ? M.ending : P.end;
const beat = 60 / P.bpm, bar = beat * 4;

// ---------- buses ----------
const bus = () => new Bus(N);
const keys = bus(), low = bus(), top = bus(), pad = bus(), perc = bus(), verb = bus(), echo = bus();
const add = (b, buf, t, g, pan = 0, send = 0.25) => { if (t >= 0 && t < DUR) { b.addMono(buf, t, g, pan); verb.addMono(buf, t, g * send, pan); } };
const addSt = (b, s, t, g, send = 0.3) => { if (t >= 0 && t < DUR) { b.addStereo(s.L, s.R, t, g); verb.addStereo(s.L, s.R, t, g * send); } };

// The quiet moment before the turn: the music breathes in (thins out) for half a beat.
const breathIn = turnAt - Math.min(0.5, beat * 0.6);
const quiet = (t) => t >= breathIn && t < turnAt;

// ---------- before the turn: the progression, played for this mood ----------
const QUIET = !!M.quiet_before; // ordinary lines first: keep the music almost nothing until the line that cuts
const preChordAt = (t) => P.pre[Math.floor(t / (bar / 2)) % P.pre.length]; // a chord every half bar: it moves with the words
for (let t = 0; t < turnAt; t += bar / 2) {
  const c = preChordAt(t), dur = Math.min(bar / 2, turnAt - t);
  // the bed: a soft pad under everything except the brightest moods
  if (!QUIET && !['relatable', 'awkward', 'bold'].includes(mood)) for (const m of c.slice(1)) addSt(pad, I.padNote(m - 12, dur + 0.4, { cutoff: mood === 'uneasy' ? 700 : 1100, attack: 0.9, release: 1.2, seed: m }), t, 0.035, 0.4);
  // the bass note
  if (mood === 'relatable') add(low, I.marimba(c[0] + 12, { decay: 0.5 }), t + jitter(), vel(0.4), 0, 0.15);
  else if (mood === 'awkward') add(low, felt(c[0] + 12, { v: vel(0.6), decay: 0.9 }), t + jitter(), 1, 0, 0.2);
  else if (mood === 'bold') { add(low, I.bass(c[0] + 12, dur * 0.9, { bright: 0.5, sub: 0.8 }), t, 0.32, 0, 0.05); }
  else if (mood !== 'lonely' || t === 0) add(low, felt(c[0], { v: vel(0.85), decay: 3.2 }), t + jitter(), 1, -0.1, 0.35);
  // the figure in the right hand
  const steps = QUIET ? 1 : mood === 'relatable' || mood === 'bold' ? 4 : mood === 'awkward' ? 3 : mood === 'lonely' ? 1 : 2;
  for (let k = 0; k < steps; k++) {
    const tt = t + (k * (bar / 2)) / steps + jitter();
    if (tt >= turnAt || quiet(tt)) continue;
    const m = c[1 + ((k + Math.floor(t / bar)) % (c.length - 1))];
    if (mood === 'relatable') add(keys, I.marimba(m, { decay: 0.32 }), tt, vel(0.42), k % 2 ? 0.25 : -0.25, 0.15);
    else if (mood === 'awkward') add(keys, felt(m + 12, { v: vel(0.45), decay: 0.7, bright: 0.3 }), tt + (k === 2 ? beat * 0.25 : 0), 1, k % 2 ? 0.3 : -0.3, 0.25);
    else if (mood === 'longing') add(keys, I.epiano(m, beat * 1.6, { index: 0.9, decay: 1.6 }), tt, vel(0.26), k % 2 ? 0.2 : -0.2, 0.3);
    else if (mood === 'uneasy') add(keys, felt(m - 12, { v: vel(0.5), decay: 1.4, bright: 0.25 }), tt, 1, 0, 0.35);
    else if (mood === 'bold') add(keys, I.strings(m, beat * 0.4, { attack: 0.01, release: 0.12, bright: 0.8, seed: m }).L, tt, vel(0.12), k % 2 ? 0.3 : -0.3, 0.15);
    else add(keys, felt(m + (mood === 'lonely' ? 12 : 0), { v: vel(mood === 'lonely' ? 0.55 : 0.6), decay: mood === 'lonely' ? 4 : 2.4 }), tt, 1, k % 2 ? 0.2 : -0.15, mood === 'lonely' ? 0.6 : 0.35);
  }
  // rhythm for the moods that move
  if (mood === 'bold') for (let k = 0; k < 2; k++) { const tt = t + k * beat * 2; if (!quiet(tt) && tt < turnAt) { perc.addMono(I.kick({ punch: 0.8 }), tt, 0.5); } }
  if (mood === 'longing') for (let k = 0; k < 2; k++) { const tt = t + k * beat * 2; if (!quiet(tt) && tt < turnAt) perc.addMono(I.kick({ punch: 0.4, tail: 0.25 }), tt, 0.22); }
  if (mood === 'uneasy') for (let k = 0; k < 2; k++) { const tt = t + k * beat * 2 + 0.3; if (!quiet(tt) && tt < turnAt) perc.addMono(I.heartbeat(), tt, 0.3); }
}
if (mood === 'nostalgic' || mood === 'longing') perc.addMono(I.vinyl(DUR, { crackle: 0.5, hiss: 0.25, seed: M.seed ?? 3 }), 0, 0.05);

// ---------- the turn: the music moves as the line lands ----------
const tc = P.turn;
add(low, mood === 'relatable' ? I.marimba(tc[0] + 12, { decay: 0.8 }) : felt(tc[0], { v: 1, decay: 4 }), turnAt, mood === 'relatable' ? 0.5 : 1.05, 0, 0.5);
tc.slice(1).forEach((m, i) => {
  const tt = turnAt + i * (mood === 'ache' || mood === 'lonely' ? 0.09 : 0.03); // a rolled chord for the sad ones
  if (mood === 'relatable') add(keys, I.marimba(m, { decay: 0.5 }), tt, 0.5, (i - 1) * 0.3, 0.3);
  else if (mood === 'awkward') add(keys, felt(m, { v: 0.6, decay: 2 }), tt, 1, (i - 1) * 0.3, 0.4);
  else if (mood === 'longing') add(keys, I.epiano(m, 2.5, { index: 1.1, decay: 2.4 }), tt, 0.3, (i - 1) * 0.25, 0.45);
  else add(keys, felt(m, { v: 0.85, decay: 4.5 }), tt, 1, (i - 1) * 0.25, 0.5);
});
if (QUIET) { add(low, felt(tc[0] - 12, { v: 1, decay: 6 }), turnAt, 0.9, 0, 0.6); for (const m of tc) addSt(top, I.strings(m, DUR - turnAt, { attack: 2.2, release: 1.8, bright: 0.4, seed: m + 11 }), turnAt + 0.2, 0.07, 0.6); }
// the voice that answers the line: what carries the feeling
const topNote = tc[tc.length - 1] + 12;
if (P.top === 'musicbox') [0.35, 0.95, 1.6].forEach((d, i) => add(top, I.musicBox(topNote - [0, 2, 5][i], { decay: 1.8 }), turnAt + d, 0.22, 0.3, 0.6));
if (P.top === 'strings' || mood === 'ache') for (const m of tc.slice(1)) addSt(top, I.strings(m - 12, DUR - turnAt, { attack: 1.4, release: 1.5, bright: 0.35, seed: m }), turnAt, 0.06, 0.5);
if (P.top === 'high') add(top, felt(topNote + 12, { v: 0.5, decay: 5 }), turnAt + 0.5, 1, 0.35, 0.9);
if (P.top === 'pulse') { add(perc, I.subBoom(2.2), turnAt, 0.25, 0, 0.1); for (const m of tc.slice(1)) addSt(top, I.strings(m, DUR - turnAt, { attack: 0.05, release: 1.2, bright: 0.5, seed: m }), turnAt, 0.05, 0.4); }
if (P.top === 'marimba') add(perc, I.woodTick(1.2), turnAt - beat * 0.5, 0.25, 0, 0.1);

if (P.top === 'rhodes') echo.addMono(I.epiano(topNote, 1.2, { index: 1.4, decay: 2 }), turnAt + 0.4, 0.2, 0.2);
if (P.top === 'drums') { perc.addMono(I.kick({ punch: 1.2 }), turnAt, 0.7); perc.addMono(I.crash ? I.crash() : I.subBoom(1.5), turnAt, 0.18); }

// ---------- after the words: resolve (comfort) or hang (leave it open) ----------
const ec = ending === 'resolve' ? P.resolve : P.hang;
const endAt = Math.min(Math.max(settleAt, turnAt + bar / 2), DUR - 1.4);
add(low, mood === 'relatable' ? I.marimba(ec[0] + 12, { decay: 0.8 }) : felt(ec[0], { v: 0.9, decay: 5 }), endAt + jitter(), mood === 'relatable' ? 0.45 : 1, 0, 0.5);
ec.slice(1).forEach((m, i) => {
  const tt = endAt + 0.06 * i + jitter(8);
  if (mood === 'relatable') add(keys, I.marimba(m, { decay: 0.6 }), tt, 0.42, (i - 1) * 0.3, 0.35);
  else if (mood === 'awkward') add(keys, felt(m, { v: 0.55, decay: 3 }), tt, 1, (i - 1) * 0.3, 0.45);
  else if (mood === 'longing') add(keys, I.epiano(m, 3, { index: 0.8, decay: 3 }), tt, 0.26, (i - 1) * 0.25, 0.5);
  else add(keys, felt(m, { v: 0.7, decay: 5 }), tt, 1, (i - 1) * 0.25, 0.6);
});
// the light moods keep a soft groove on the last chord until the fade, so the answer time isn't silent
if (['relatable', 'awkward'].includes(mood)) for (let t = endAt + bar / 2, k = 0; t < DUR - 0.8; t += beat / 2, k++) {
  const m = ec[1 + (k % (ec.length - 1))];
  add(keys, mood === 'relatable' ? I.marimba(m, { decay: 0.3 }) : felt(m + 12, { v: vel(0.35), decay: 0.8, bright: 0.3 }), t + jitter(), mood === 'relatable' ? vel(0.22) : 1, k % 2 ? 0.25 : -0.25, 0.2);
}
if (ending === 'hang' && !['relatable', 'awkward'].includes(mood)) add(top, felt(ec[ec.length - 1] + 12, { v: 0.35, decay: 6 }), endAt + 1.1, 1, 0.4, 1); // one high note left in the air
if (!['relatable', 'awkward', 'bold'].includes(mood)) for (const m of ec.slice(1)) addSt(pad, I.padNote(m - 12, DUR - endAt, { cutoff: 900, attack: 0.6, release: 1.5, seed: m + 3 }), endAt, 0.03, 0.5);

// ---------- mix: soft, close, a long room ----------
const stems = { keys, low, top, pad, perc, verb: reverb(verb, { room: mood === 'lonely' || mood === 'ache' ? 0.93 : 0.86, damp: 0.45 }), echo: pingpong(echo, beat * 0.75, 0.35, 3500) };
const GAIN = { keys: 1.0, low: 0.9, top: 1.0, pad: 1.4, perc: 1.0, verb: 0.85, echo: 0.8 };
const mix = MIX.mixdown(stems, GAIN);
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DUR - 1.2, DUR);
MIX.master(mix, 0.7, undefined, { lufs: -17 });
MIX.writeWav(outFile, mix);
console.log(`scored ${mood} (${ending}), turn at ${turnAt.toFixed(2)}s, ${DUR}s -> ${outFile}`);
