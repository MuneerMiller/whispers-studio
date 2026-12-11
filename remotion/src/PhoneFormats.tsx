import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, CalculateMetadataFunction} from 'remotion';
import '@fontsource/newsreader/500.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/700.css';

// Format sprint (11 Dec, Muneer: "there's 100s of formats you can try"): faceless formats built from things people
// see on their own phones, each with something new on screen about every second. All three are fiction, so each
// carries the quiet "dramatised" tag the rules require.

const sans = '"Instrument Sans", system-ui, sans-serif';
const serif = 'Newsreader, Georgia, serif';
const mono = '"DejaVu Sans Mono", "Courier New", monospace';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.out(Easing.cubic);
const secondsMeta: CalculateMetadataFunction<{seconds?: number}> = ({props}) => ({durationInFrames: Math.round((props.seconds ?? 9) * 30)});
const Tag: React.FC<{color?: string; bottom?: number}> = ({color = 'rgba(255,255,255,0.4)', bottom = 430}) => (
  <div style={{position: 'absolute', bottom, left: 0, right: 0, textAlign: 'center', fontFamily: sans, fontSize: 22, letterSpacing: 1, color}}>dramatised</div>
);

// ---------- 1. Lock screen: messages arrive one by one, and the last one says what nobody would say out loud ----------
export type LockReelProps = {time: string; date: string; items: {from: string; text: string}[]; seconds?: number; audio?: string; hue?: number};
export const lockReelMeta = secondsMeta as CalculateMetadataFunction<LockReelProps>;
export const LockReel: React.FC<LockReelProps> = ({time, date, items, audio, hue = 250}) => {
  const t = useCurrentFrame() / 30;
  const EVERY = 1.15, START = 0.35;
  const arrived = items.map((_, i) => START + i * EVERY);
  const n = arrived.filter((a) => t >= a).length;
  const glow = (h: number, x: number, y: number) => `radial-gradient(45% 35% at ${x}% ${y}%, hsla(${h},55%,38%,0.9), transparent 70%)`;
  return (
    <AbsoluteFill style={{background: `${glow(hue, 30 + 6 * Math.sin(t * 0.4), 25)}, ${glow(hue + 40, 75, 70 + 5 * Math.cos(t * 0.3))}, #07070c`}}>
      {audio && <Audio src={staticFile(audio)} />}
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', color: 'rgba(255,255,255,0.92)'}}>
        <div style={{fontFamily: sans, fontWeight: 500, fontSize: 40}}>{date}</div>
        <div style={{fontFamily: sans, fontWeight: 700, fontSize: 230, lineHeight: 1, letterSpacing: -6}}>{time}</div>
      </div>
      {/* newest on top, older ones pushed down, like a real lock screen */}
      {items.map((it, i) => {
        if (t < arrived[i]) return null;
        const p = interpolate(t, [arrived[i], arrived[i] + 0.35], [0, 1], {...clamp, easing: ease});
        const slot = n - 1 - i; // 0 = newest
        const y = 640 + slot * 215 - (1 - p) * 120;
        return (
          <div key={i} style={{position: 'absolute', left: 50, right: 50, top: y, opacity: p * (slot > 4 ? 0 : 1), transition: 'none', borderRadius: 44, background: 'rgba(40,40,52,0.62)', padding: '30px 36px', display: 'flex', gap: 26, alignItems: 'flex-start'}}>
            <div style={{width: 76, height: 76, borderRadius: 18, background: '#34c759', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width="44" height="44" viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.6 3.4 6.1L4.5 21l4.2-2.2c1 .3 2.1.4 3.3.4 5.5 0 10-3.6 10-8.1S17.5 3 12 3z" fill="#fff" /></svg>
            </div>
            <div style={{flex: 1, minWidth: 0}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: sans, fontSize: 34}}>
                <span style={{fontWeight: 700, color: '#fff'}}>{it.from}</span>
                <span style={{color: 'rgba(255,255,255,0.55)'}}>{slot === 0 ? 'now' : `${slot * 2 + 1}m ago`}</span>
              </div>
              <div style={{fontFamily: sans, fontWeight: 500, fontSize: 38, lineHeight: 1.2, color: 'rgba(255,255,255,0.92)', marginTop: 6}}>{it.text}</div>
            </div>
          </div>
        );
      })}
      <Tag />
    </AbsoluteFill>
  );
};

// ---------- 2. Redacted: a confession written like a note, with the words that matter blacked out, then revealed ----------
// lines use [brackets] around the hidden words: "i never told [my sister] that i [still have her ring]"
export type CensorReelProps = {lines: string[]; seconds?: number; audio?: string};
export const censorReelMeta = secondsMeta as CalculateMetadataFunction<CensorReelProps>;
export const CensorReel: React.FC<CensorReelProps> = ({lines, audio}) => {
  const t = useCurrentFrame() / 30;
  const LINE = 0.55; // a new line every 0.55 s, then the bars come off one at a time
  let k = 0;
  const parts = lines.map((l) => l.split(/(\[[^\]]+\])/).filter(Boolean).map((s) => (s.startsWith('[') ? {hidden: true, text: s.slice(1, -1), idx: k++} : {hidden: false, text: s, idx: -1})));
  const revealStart = lines.length * LINE + 1.0;
  return (
    <AbsoluteFill style={{background: '#efe9dd'}}>
      {audio && <Audio src={staticFile(audio)} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(60,40,20,0.25) 100%)'}} />
      <div style={{position: 'absolute', top: 360, left: 90, right: 90}}>
        {parts.map((ps, li) => {
          const a = interpolate(t, [li * LINE, li * LINE + 0.3], [0, 1], {...clamp, easing: ease});
          return (
            <div key={li} style={{fontFamily: serif, fontWeight: 500, fontSize: 76, lineHeight: 1.3, color: '#1d1a16', opacity: a, transform: `translateY(${(1 - a) * 14}px)`, marginBottom: 18}}>
              {ps.map((p, j) => {
                if (!p.hidden) return <span key={j}>{p.text}</span>;
                const at = revealStart + p.idx * 0.9;
                const r = interpolate(t, [at, at + 0.35], [1, 0], {...clamp, easing: Easing.in(Easing.quad)});
                const shake = t > at - 0.5 && t < at ? Math.sin(t * 60) * 3 : 0;
                return (
                  <span key={j} style={{position: 'relative', color: r < 1 ? '#a3261b' : 'transparent', fontStyle: 'italic'}}>
                    {p.text}
                    <span style={{position: 'absolute', left: -6, right: -6, top: 12, bottom: 6, background: '#111', transformOrigin: 'right center', transform: `scaleX(${r}) translateX(${shake}px)`}} />
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <Tag color="rgba(29,26,22,0.4)" />
    </AbsoluteFill>
  );
};

// ---------- 3. Receipt: what something cost, printed line by line ----------
export type ReceiptReelProps = {store: string; when: string; items: {name: string; cost: string}[]; total: string; seconds?: number; audio?: string};
export const receiptReelMeta = secondsMeta as CalculateMetadataFunction<ReceiptReelProps>;
export const ReceiptReel: React.FC<ReceiptReelProps> = ({store, when, items, total, audio}) => {
  const t = useCurrentFrame() / 30;
  const EVERY = 0.5, START = 0.9;
  const rows = [...items.map((it) => ({...it, total: false})), {name: 'TOTAL', cost: total, total: true}];
  const printed = rows.filter((_, i) => t >= START + i * EVERY + (i === rows.length - 1 ? 0.6 : 0)).length;
  const paperH = 330 + printed * 78 + 140;
  const feed = interpolate(t, [0, 0.6], [-200, 0], {...clamp, easing: ease});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 40%, #2a2a33, #0b0b10)'}}>
      {audio && <Audio src={staticFile(audio)} />}
      <div style={{position: 'absolute', top: 230 + feed, left: 150, width: 780, height: paperH, background: '#f7f4ec', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', padding: '54px 56px', fontFamily: mono, color: '#222', transform: 'rotate(-1.2deg)'}}>
        <div style={{textAlign: 'center', fontSize: 46, fontWeight: 700, letterSpacing: 2}}>{store}</div>
        <div style={{textAlign: 'center', fontSize: 30, marginTop: 10, color: '#555'}}>{when}</div>
        <div style={{borderTop: '3px dashed #999', margin: '30px 0 18px'}} />
        {rows.slice(0, printed).map((r, i) => (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', fontSize: r.total ? 44 : 34, fontWeight: r.total ? 700 : 400, lineHeight: '78px', borderTop: r.total ? '3px dashed #999' : 'none', color: r.total ? '#a3261b' : '#222'}}>
            <span>{r.name}</span>
            <span>{r.cost}</span>
          </div>
        ))}
      </div>
      <Tag />
    </AbsoluteFill>
  );
};
