// Timing for SaidReel (shared by the picture and scripts/render.mjs): ordinary lines one after another, a breath,
// then the line that cuts, which stays.
export const LINE = 1.45; // each ordinary line is on screen this long
export function saidT(lines) {
  const at = lines.map((_, i) => 0.15 + i * LINE);
  const last = 0.15 + lines.length * LINE + 0.7; // a breath of nothing before it
  return { at, last, end: last + 6.0 };
}
