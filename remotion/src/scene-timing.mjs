// Timing for SceneReel (Your Move, Two Sides, Aftermath, The Building). Shared by SceneReel.tsx and
// scripts/render.mjs so picture, sound effects and length agree.
//
// A scene reel is a list of beats. Each beat is one shot with one caption the viewer reads:
//   {caption, set, people, acts, cam, camTo, phone, dur?, shake?, flash?, timer?, split?, lit?}
// A beat lasts as long as its caption takes to read (READ_WPS), at least MIN_BEAT, unless `dur` says otherwise.
// The last beat holds END_HOLD longer, so the ending (a choice, a reveal) sits on screen.

export const READ_WPS = 2.7;
export const MIN_BEAT = 2.2;
export const END_HOLD = 2.6;

const words = (s) => String(s ?? '').split(/\s+/).filter(Boolean).length;
// words the viewer has to read in this beat: the caption, the captions of the panel(s) that are lit in Two Sides,
// a phone notification, and the two choices
const toRead = (b) => {
  let n = words(b.caption);
  if (b.sides) for (const k of ['a', 'b']) if (b.sides.active === k || b.sides.active === 'both') n += words(b.sides[k]?.caption);
  if (b.phone?.kind === 'notify') n += words(b.phone.text);
  if (b.split) n += words(b.split.a) + words(b.split.b);
  return n;
};
export const beatLength = (b) => b.dur ?? Math.max(MIN_BEAT, toRead(b) / READ_WPS + 0.9);

export const sceneTiming = (props) => {
  const beats = props.beats ?? [];
  let t = 0;
  const tl = beats.map((b, i) => {
    const at = t;
    t += beatLength(b) + (i === beats.length - 1 ? END_HOLD : 0);
    return { at, end: t };
  });
  const cues = [];
  let lastSet = null;
  beats.forEach((b, i) => {
    const at = tl[i].at;
    if (i > 0 && b.set && b.set !== lastSet) cues.push({ t: at, kind: 'whoosh' });
    if (b.set) lastSet = b.set;
    if (b.phone) cues.push({ t: at + 0.3, kind: 'pop' });
    if (b.shake || b.flash) cues.push({ t: at + 0.02, kind: 'boom' });
    if (b.split) cues.push({ t: at + 0.1, kind: 'whoosh' }, { t: at + 0.6, kind: 'ding' });
  });
  // the countdown ticks once a second from the beat where it starts
  const ti = beats.findIndex((b) => b.timer);
  if (ti >= 0) for (let s = tl[ti].at; s < t - 0.5; s += 1) cues.push({ t: s, kind: 'tick' });
  return { tl, end: t, cues };
};

export const sceneSeconds = (props) => sceneTiming(props).end;
