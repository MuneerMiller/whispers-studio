// STORY SERIAL: one part of a weekly 4-part series. The part's beats (scenes, notes, a cliffhanger card) come from
// episode.js (written by scripts/render.mjs from plan/queue.json). The single source of truth for music and picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const E = node ? require('./episode.js') : globalThis.EPISODE;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 75, offset: 0 });
  const { T, BEAT } = clock;

  // ---------- the beats, laid end to end ----------
  // kind: 'scene' (a place, people, an optional taped note), 'note' (a handwritten close-up, words appear),
  // 'card' (white words on black: the cliffhanger). Every beat is a cut.
  let t = 0;
  const beats = E.beats.map((b, i) => {
    const dur = b.dur || (b.kind === 'card' ? 3.6 : b.kind === 'note' ? 4.4 : 3.8);
    const o = { ...b, i, t0: t, t1: t + dur, dur };
    t += dur;
    return o;
  });
  const DURATION = Math.ceil((t + 0.8) * 10) / 10;
  const beatAt = (tt) => beats.find((b) => tt >= b.t0 && tt < b.t1) || beats[beats.length - 1];
  const captions = beats.filter((b) => b.caption).map((b) => ({ t: b.t0, end: b.t1 - 0.12, text: b.caption }));
  const cliff = beats[beats.length - 1];

  // ---------- music: the tone picks the harmony ----------
  const TONE = ['tender', 'funny', 'sad', 'creepy', 'twist', 'guilty', 'mystery'].includes(E.tone) ? E.tone : 'mystery';
  const CHORDS = {
    F: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'F2' }, C: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Dm: { notes: ['D3', 'F3', 'A3', 'C4'], bass: 'D2' }, Bb: { notes: ['D3', 'F3', 'Bb3', 'C4'], bass: 'Bb1' },
    G: { notes: ['D3', 'G3', 'B3', 'D4'], bass: 'G2' }, Am: { notes: ['C3', 'E3', 'A3', 'C4'], bass: 'A1' },
    E7: { notes: ['D3', 'E3', 'G#3', 'B3'], bass: 'E2' }, Fmaj: { notes: ['C3', 'F3', 'A3', 'C4'], bass: 'F1' },
    Dmb: { notes: ['D3', 'F3', 'Ab3', 'C4'], bass: 'D2' }, Bbm: { notes: ['Db3', 'F3', 'Bb3', 'C4'], bass: 'Bb1' },
    Gm: { notes: ['D3', 'G3', 'Bb3', 'D4'], bass: 'G1' }, A7: { notes: ['C#3', 'E3', 'G3', 'A3'], bass: 'A1' },
  };
  const PROG = {
    tender: ['F', 'C', 'Dm', 'Bb'], twist: ['Dm', 'Bb', 'Gm', 'A7'], funny: ['C', 'F', 'G', 'C'], mystery: ['Dm', 'Bb', 'Gm', 'A7'],
    sad: ['Am', 'Fmaj', 'C', 'E7'], guilty: ['Dm', 'Bb', 'F', 'C'], creepy: ['Dmb', 'Dmb', 'Bbm', 'Dmb'],
  }[TONE];
  // the last part of a series resolves warm if its tone is tender
  const bars = Math.ceil(DURATION / (BEAT * 4));
  const rows = [];
  for (let b = 0; b < bars; b++) rows.push([b, 0, 4, PROG[b % 4]]);
  const { chords, chordAt } = makeChords(clock, CHORDS, rows);

  const markers = { cliff: { t: cliff.t0, sync: 'av' } };
  beats.forEach((b, i) => { if (i > 0 && i < beats.length - 1) markers[`cut${i}`] = { t: b.t0, sync: 'v' }; });

  const SCORE = { E, TONE, FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, beats, beatAt, captions, cliff, chords, chordAt, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
