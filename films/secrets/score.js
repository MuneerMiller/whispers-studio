// FLOATING SECRETS: one morning, everyone's biggest secret floats above their head.
// Tender story, second person, silent captions, ends on a narrow ask. The single source of truth.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const E = node ? require('./episode.js') : globalThis.EPISODE; // this episode's words (written by scripts/render.mjs)

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 75, offset: 0 }); // 1 beat = 0.8s, 1 bar = 3.2s
  const { T, BEAT } = clock;
  const DURATION = 44;

  const ev = {
    street: 0,
    driver: 4.8, // HIT-ish cuts on bar-ish lines
    neighbour: 9.6,
    friend: 14.4,
    you: 19.2,
    hush: 22.0, // a breath of silence
    mom: 22.4, // HIT: cut to the kitchen
    unfold: 25.6, // her note opens
    read: 27.2, // close on the note
    look: 35.2, // she looks up, at yours
    end: 38.4, // HIT: the ask
  };

  // the notes: what each one says and when it pops open
  const notes = {
    street: E.street.map((text, i) => ({ text, at: [1.2, 2.0, 2.8][i] })),
    people: E.people.map((p, i) => ({ ...p, text: p.note, at: [ev.driver, ev.neighbour, ev.friend][i] + 0.9 })),
    mom: { text: E.reveal.note, at: ev.unfold },
  };
  notes.driver = notes.people[0]; notes.neighbour = notes.people[1]; notes.friend = notes.people[2];

  const captions = [
    { t: 0, end: 4.6, text: E.hook },
    { t: ev.driver, end: ev.neighbour - 0.2, text: E.people[0].label },
    { t: ev.neighbour, end: ev.friend - 0.2, text: E.people[1].label },
    { t: ev.friend, end: ev.you - 0.2, text: E.people[2].label },
    { t: ev.you, end: ev.hush - 0.1, text: E.you },
    { t: ev.mom + 0.2, end: ev.unfold, text: E.reveal.setup },
    { t: ev.read + 3.6, end: ev.look - 0.2, text: E.reveal.after },
    { t: ev.look, end: ev.end - 0.1, text: E.reveal.look },
  ];
  const ask = { t: ev.end, q: E.ask };

  // ---------- music: the episode's tone picks the harmony (tender, funny, sad, creepy, twist, guilty) ----------
  const TONE = ['tender', 'funny', 'sad', 'creepy', 'twist', 'guilty'].includes(E.tone) ? E.tone : 'tender';
  const CHORDS = {
    F: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'F2' }, C: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Dm: { notes: ['D3', 'F3', 'A3', 'C4'], bass: 'D2' }, Bb: { notes: ['D3', 'F3', 'Bb3', 'C4'], bass: 'Bb1' },
    G: { notes: ['D3', 'G3', 'B3', 'D4'], bass: 'G2' }, Am: { notes: ['C3', 'E3', 'A3', 'C4'], bass: 'A1' },
    E7: { notes: ['D3', 'E3', 'G#3', 'B3'], bass: 'E2' }, Fmaj: { notes: ['C3', 'F3', 'A3', 'C4'], bass: 'F1' },
    Dmb: { notes: ['D3', 'F3', 'Ab3', 'C4'], bass: 'D2' }, Bbm: { notes: ['Db3', 'F3', 'Bb3', 'C4'], bass: 'Bb1' },
  };
  const PROG = {
    tender: ['F', 'C', 'Dm', 'Bb'], twist: ['F', 'C', 'Dm', 'Bb'], funny: ['C', 'F', 'G', 'C'],
    sad: ['Am', 'Fmaj', 'C', 'E7'], guilty: ['Dm', 'Bb', 'F', 'C'], creepy: ['Dmb', 'Dmb', 'Bbm', 'Dmb'],
  }[TONE];
  // after the cut to home the twist turns minor and uneasy
  const PROG2 = TONE === 'twist' ? ['Dmb', 'Bbm', 'Dmb', 'Bbm'] : PROG;
  const rows = [];
  for (let b = 0; b < 14; b++) {
    if (b === 6) { rows.push([6, 0, 2.75, PROG[(6) % 4]]); continue; }
    rows.push([b, 0, 4, (b < 7 ? PROG : PROG2)[b % 4]]);
  }
  const { chords, chordAt } = makeChords(clock, CHORDS, rows);
  // a pluck for every note that pops open (the picture plays the melody)
  const pops = [...notes.street.map((n) => n.at), notes.driver.at, notes.neighbour.at, notes.friend.at];
  const popMidi = ['C5', 'E5', 'G5', 'A5', 'F5', 'D5'].map(m);

  const markers = {
    driver: { t: ev.driver, sync: 'v' },
    momHit: { t: ev.mom, sync: 'av' }, // cut to the kitchen + low chord
    unfold: ev.unfold,
    look: ev.look,
    endHit: { t: ev.end, sync: 'av' }, // cut to the ask + bell
  };

  const SCORE = { E, TONE, FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, ev, notes, captions, ask, chords, chordAt, pops, popMidi, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
