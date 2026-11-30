import React from 'react';

// The Whispers app's moving waves (Base-confessions/src/components/WavyBackground.jsx), drawn per frame as SVG so the
// video matches the app. Used behind text posts on the `plain` background (Muneer, 30 Nov: just the text, with some
// background animation). Deterministic: the same frame always draws the same waves.
const WAVES = [
  {yOffset: 0.05, speed: 0.0008, colorIdx: 2, freq: 2.0, amp: 0.05, scale: 0.12, perspective: 0.08},
  {yOffset: 0.18, speed: 0.0012, colorIdx: 0, freq: 2.8, amp: 0.07, scale: 0.22, perspective: 0.18},
  {yOffset: 0.35, speed: 0.0016, colorIdx: 1, freq: 3.8, amp: 0.09, scale: 0.34, perspective: 0.30},
  {yOffset: 0.52, speed: 0.0022, colorIdx: 2, freq: 5.0, amp: 0.11, scale: 0.50, perspective: 0.50},
  {yOffset: 0.68, speed: 0.0026, colorIdx: 3, freq: 5.8, amp: 0.12, scale: 0.62, perspective: 0.64},
  {yOffset: 0.80, speed: 0.0032, colorIdx: 1, freq: 6.5, amp: 0.13, scale: 0.80, perspective: 0.80},
  {yOffset: 0.93, speed: 0.0038, colorIdx: 0, freq: 8.0, amp: 0.15, scale: 1.00, perspective: 1.00},
];
// the app's ink waves, a little brighter so they read on a phone
const COLORS = ['#2a3866', '#33427a', '#4a3a6a', '#5a4a2e'];
// One palette per mood (Muneer, 30 Nov: "for different moods, change the background colors"): four wave colours and
// the ink behind them. Same waves, same motion; only the light changes. Keyed by props.music.mood.
export const MOODS: Record<string, {waves: string[]; ink: string}> = {
  tender:    {waves: ['#6b3550', '#7a4560', '#5e3a5e', '#7a5a3a'], ink: '#120a10'}, // warm rose
  ache:      {waves: ['#1e2c66', '#26387a', '#33306a', '#1e3a5a'], ink: '#05070f'}, // cold deep blue
  lonely:    {waves: ['#33404f', '#3c4a5c', '#444c5e', '#2e3a48'], ink: '#07090c'}, // grey blue, almost colourless
  nostalgic: {waves: ['#6a4f2c', '#7a5c34', '#5a4030', '#80603a'], ink: '#100b06'}, // old photo amber
  hopeful:   {waves: ['#1f6060', '#2a706a', '#7a6630', '#3a705e'], ink: '#051110'}, // first light, teal and gold
  relatable: {waves: ['#4e3e86', '#5e4e96', '#844e66', '#5e5a34'], ink: '#0c0916'}, // easy violet and coral
  awkward:   {waves: ['#64622c', '#526234', '#725634', '#424e3e'], ink: '#0d0d07'}, // mustard and olive
  uneasy:    {waves: ['#1e3c2c', '#284c34', '#4e2228', '#1c2e28'], ink: '#040a07'}, // sick green, a vein of red
  longing:   {waves: ['#502e74', '#603a84', '#743e64', '#3e3270'], ink: '#0c0614'}, // dusk violet
  bold:      {waves: ['#862e2e', '#963e24', '#742c3e', '#865e24'], ink: '#120505'}, // crimson and ember
};
export const moodInk = (mood?: string) => (mood && MOODS[mood] ? MOODS[mood].ink : '#0a0d18');
const W = 1080, H = 1920, STEPS = 60, STEPS_PER_SECOND = 144;

const waveY = (xn: number, wv: typeof WAVES[number], wt: number) =>
  wv.yOffset * H - xn * H * 0.2 + Math.sin(xn * wv.freq + wt * 0.6) * H * wv.amp + Math.sin(xn * wv.freq * 1.7 + wt * 0.4 + 1.1) * H * wv.amp * 0.45
  + Math.sin(xn * wv.freq * 3.1 + wt * 0.85 + 2.3) * H * wv.amp * 0.2 + Math.cos(xn * wv.freq * 0.6 + wt * 0.25) * H * wv.amp * 0.3;

export const Waves: React.FC<{frame: number; strength?: number; mood?: string}> = ({frame, strength = 1, mood}) => {
  const t = frame / 30;
  const PAL = mood && MOODS[mood] ? MOODS[mood].waves : COLORS;
  const paths: React.ReactNode[] = [];
  WAVES.forEach((wv, i) => {
    const wt = i * 1.4 + t * STEPS_PER_SECOND * wv.speed;
    const op = 0.15 + wv.perspective * 0.45 + (0.5 + 0.5 * Math.sin(wt * 0.22 + i * 1.9)) * 0.35;
    const halfW = H * (0.06 + wv.scale * 0.1);
    const col = PAL[wv.colorIdx % PAL.length];
    for (const [wm, a] of [[7, 0.018], [5, 0.04], [3, 0.08], [1.6, 0.16], [0.7, 0.28]] as const) {
      let d = '';
      for (let k = 0; k <= STEPS; k++) { const xn = k / STEPS, ps = 0.7 + 0.3 * wv.perspective + xn * 0.15; d += `${k ? 'L' : 'M'}${(xn * (W + 200) - 100).toFixed(1)},${(waveY(xn, wv, wt) - halfW * wm * ps).toFixed(1)}`; }
      for (let k = STEPS; k >= 0; k--) { const xn = k / STEPS, ps = 0.7 + 0.3 * wv.perspective + xn * 0.15; d += `L${(xn * (W + 200) - 100).toFixed(1)},${(waveY(xn, wv, wt) + halfW * wm * ps).toFixed(1)}`; }
      paths.push(<path key={`${i}-${wm}`} d={d + 'Z'} fill={col} fillOpacity={Math.min(1, op * a * 1.6 * strength)} />);
    }
    if (wv.perspective > 0.45) {
      let d = '';
      for (let k = 0; k <= STEPS; k++) { const xn = k / STEPS; d += `${k ? 'L' : 'M'}${(xn * (W + 200) - 100).toFixed(1)},${(waveY(xn, wv, wt) - halfW * 0.08).toFixed(1)}`; }
      for (let k = STEPS; k >= 0; k--) { const xn = k / STEPS; d += `L${(xn * (W + 200) - 100).toFixed(1)},${(waveY(xn, wv, wt) + halfW * 0.08).toFixed(1)}`; }
      paths.push(<path key={`${i}-hi`} d={d + 'Z'} fill="#ffffff" fillOpacity={op * 0.12 * wv.perspective * strength} />);
    }
  });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      {paths}
      <defs><radialGradient id="wv-vig" cx="50%" cy="50%" r="75%"><stop offset="40%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.6} /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#wv-vig)" />
    </svg>
  );
};
