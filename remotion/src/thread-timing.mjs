// Timing for ThreadReel (Wrong Chat, The Group Chat, Unsent). Shared by ThreadReel.tsx and scripts/render.mjs,
// so the picture, the sound effects and the video length always agree.
//
// props: {mode: 'dm' | 'group' | 'unsent', contact, sub?, cast?: {Name: '#colour'}, start?: n, items: Item[]}
// Item:
//   {from: 'me' | 'them' | '<cast name>', text, typing?: s, pause?: s}   a message bubble
//   {system: 'Today 02:14'}                                               a small grey line
//   {draft: 'text', send?: true, hold?: s}                                typed letter by letter in the input bar,
//                                                                         then deleted (or sent, becoming a bubble)
// The first `start` items are already on screen at frame 0 (default 2 for dm/group, 1 for unsent), so the
// first frame shows the situation, not an empty chat.

export const READ_WPS = 3.0;      // reading speed for a bubble
export const TYPE_CPS = 13;       // letters a second while drafting
export const DELETE_CPS = 32;     // letters a second while deleting
export const END_HOLD = 2.8;      // the last message stays this long

const words = (s) => String(s).split(/\s+/).filter(Boolean).length;
export const readTime = (text) => Math.min(4.2, Math.max(1.2, words(text) / READ_WPS + 0.6));

export const threadTiming = (props) => {
  const items = props.items ?? [];
  // `start` counts messages, not grey system lines: system lines before or between them come along too.
  const want = props.start ?? (props.mode === 'unsent' ? 1 : 2);
  let start = 0;
  for (let seen = 0; start < items.length; start++) {
    if (!items[start].system) { if (seen === want) break; seen++; }
  }
  // a grey line right after the shown messages (e.g. "Today 21:40") is shown too
  while (start < items.length && items[start].system) start++;
  let t = 0;
  const tl = [];
  const cues = [];
  items.forEach((it, i) => {
    if (i < start) {
      // on screen from frame 0; the viewer still needs time to read them before anything new arrives
      tl.push({ i, at: 0, end: 0 });
      t += it.system ? 0.2 : readTime(it.text ?? it.draft ?? '') * 0.8;
      return;
    }
    if (i === start && it.draft != null) {
      // drafting starts almost at once: the typing is the action, and it gives time to read what's above
      t = Math.min(t, 0.6);
    }
    t += it.pause ?? 0;
    if (it.system) {
      tl.push({ i, at: t, end: t + 0.6 });
      t += 0.6;
      return;
    }
    if (it.draft != null) {
      const n = it.draft.length;
      const typeStart = t + 0.3;
      const typeEnd = typeStart + n / TYPE_CPS;
      const hold = it.hold ?? (it.send ? 0.5 : 1.1);
      for (let k = 0; k < n; k += 3) cues.push({ t: typeStart + k / TYPE_CPS, kind: 'tick' });
      if (it.send) {
        const at = typeEnd + hold;
        cues.push({ t: at, kind: 'pop' });
        tl.push({ i, typeStart, typeEnd, at, end: at + readTime(it.draft) });
        t = at + readTime(it.draft);
      } else {
        const delStart = typeEnd + hold;
        const delEnd = delStart + n / DELETE_CPS;
        for (let k = 0; k < n; k += 5) cues.push({ t: delStart + k / DELETE_CPS, kind: 'tick' });
        tl.push({ i, typeStart, typeEnd, delStart, delEnd, at: null, end: delEnd + 0.25 });
        t = delEnd + 0.25;
      }
      return;
    }
    const mine = it.from === 'me';
    const typing = it.typing ?? (mine ? 0 : 0.9);
    const typingFrom = t;
    const at = t + typing + (mine ? 0.25 : 0);
    cues.push({ t: at, kind: 'pop' });
    tl.push({ i, typingFrom: mine ? null : typingFrom, at, end: at + readTime(it.text) });
    t = at + readTime(it.text);
  });
  const end = t + END_HOLD;
  return { tl, end, cues, start };
};

export const threadSeconds = (props) => threadTiming(props).end;
