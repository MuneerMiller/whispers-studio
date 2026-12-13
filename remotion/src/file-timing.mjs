// Timing for the Whisper Files (TextReel layout "file"), shared by the picture, scripts/render.mjs and the validator.
// Approved 13 Dec (strategy doc "Whispers content innovation strategy", section "Whisper Files: readable first"):
// readable variants are timed at about 3 words a second, so the length follows the words instead of a typed number;
// the Dense loop is the comparison arm (everything on one screen for a fixed 13 s, too much to read in one pass).
export const WPS = 3; // comfortable reading pace on a phone (strategy assumption)
export const MAX_WPS = 3.2; // the validator refuses a readable beat faster than this
export const PAD = 0.8; // seconds added to every beat to take it in
export const END_HOLD = 1.5; // the ending stays a little longer
export const DENSE_SECONDS = 13;
export const VARIANTS = {
  // words: the story's own words (pages + ending, not the headline); pages: how many body pages; max: longest Reel
  short: {words: [40, 60], pages: [1, 1], max: 30},
  paged: {words: [100, 130], pages: [3, 4], max: 60},
  dense: {words: [100, 130], pages: [1, 1], max: DENSE_SECONDS},
};

export const countWords = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;

// beats: what is on screen when. Page 1 shares its time with the headline (both are there from frame 0).
export function fileTiming({variant, title, pages = [], ending}) {
  const storyWords = pages.reduce((n, p) => n + countWords(p), 0) + countWords(ending);
  if (variant === 'dense') {
    const words = countWords(title) + storyWords;
    return {beats: [{kind: 'all', at: 0, end: DENSE_SECONDS, words}], end: DENSE_SECONDS, storyWords};
  }
  const beats = [];
  let t = 0;
  pages.forEach((p, i) => {
    const words = countWords(p) + (i === 0 ? countWords(title) : 0);
    const dur = words / WPS + PAD;
    beats.push({kind: 'page', index: i, at: t, end: t + dur, words});
    t += dur;
  });
  const ew = countWords(ending);
  const dur = ew / WPS + PAD + END_HOLD;
  beats.push({kind: 'ending', at: t, end: t + dur, words: ew});
  t += dur;
  return {beats, end: +t.toFixed(2), storyWords};
}
