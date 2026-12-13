import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, CalculateMetadataFunction} from 'remotion';
import '@fontsource/newsreader/500.css';
import '@fontsource/newsreader/500-italic.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/700.css';
import {EscapeRing, BallDrop, Spiro} from './Backgrounds';
import {Waves, moodInk} from './Waves';
import {fileTiming} from './file-timing.mjs';

// Text formats with no voice and no invented whispers: questions, finish-the-sentence, this-or-that,
// rankings and "red flag or fair enough". Every one asks the viewer for an answer in the comments.
export type TextReelProps = {
  layout: 'question' | 'finish' | 'choice' | 'rank' | 'flag' | 'scale' | 'whisper' | 'list' | 'file';
  bg: 'plain' | 'gradient' | 'ring' | 'drop' | 'spiro';
  kicker?: string;
  title: string;
  items?: string[];
  cta: string;
  seconds?: number;
  seed?: number;
  audio?: string;
  music?: {mood?: string};
  // Whisper Files (layout 'file'): a dramatised story told in pages, then its ending. Timing: file-timing.mjs.
  variant?: 'short' | 'paged' | 'dense';
  pages?: string[];
  ending?: string;
};

// The Whisper Files' length follows their words (file-timing.mjs); every other layout uses `seconds`.
export const textReelMetadata: CalculateMetadataFunction<TextReelProps> = ({props}) => ({
  durationInFrames: Math.round((props.layout === 'file' ? Math.ceil(fileTiming(props).end) : props.seconds ?? 10) * 30),
});

const INK = '#0a0d18';
const PAPER = '#f6efe2';
const BRASS = '#e2b964';
const serif = 'Newsreader, Georgia, serif';
const sans = '"Instrument Sans", system-ui, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pop = (t: number, at: number) => interpolate(t, [at, at + 0.25], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.7))});
const fade = (t: number, at: number) => interpolate(t, [at, at + 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
const settle = (t: number, at: number) => interpolate(t, [at, at + 0.5], [0.96, 1], {...clamp, easing: Easing.out(Easing.quad)});
const HUES = [['#3a2150', '#1d3550'], ['#4a2638', '#24304f'], ['#1d3550', '#3a2a18'], ['#2b1d4a', '#14363a']];
const stroke = {WebkitTextStroke: '10px #000', paintOrder: 'stroke fill'} as const;

const Brand: React.FC = () => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
    <svg width={52} height={52} viewBox="0 0 32 32"><path d="M16 7c1 3.5 5 5.6 5 10a5 5 0 0 1-10 0c0-2 1-3.4 2.2-4.6.2 1.6 1 2.6 2.1 3-.4-3.2.2-6 .7-8.4z" fill="none" stroke={BRASS} strokeWidth={1.6} strokeLinejoin="round" /></svg>
    <span style={{fontFamily: sans, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: BRASS}}>WHISPERS</span>
  </div>
);

export const TextReel: React.FC<TextReelProps> = (props) => {
  const {layout, bg, title, items = [], seconds = 10, seed = 0, audio, music} = props;
  const mood = music?.mood;
  const frame = useCurrentFrame();
  const t = frame / 30;
  const busy = bg === 'ring' || bg === 'drop' || bg === 'spiro'; // physics backgrounds fill the lower half, so text sits in the top half with an outline
  // 'plain' (Muneer, 30 Nov: just the text): no animation behind it; the movement is the words arriving one by one
  // (the first three are there on frame 0, so the hook reads at once), plus a slow push-in.
  const plain = bg === 'plain';
  const shownWords = plain && layout !== 'finish' ? title.split(' ').length : Infinity;
  const push = plain ? interpolate(t, [0, seconds], [1, 1.06]) : 1;
  const [a, b] = HUES[seed % HUES.length];
  const grad = `radial-gradient(60% 45% at ${30 + 20 * Math.sin(t * 0.5)}% ${35 + 10 * Math.cos(t * 0.4)}%, ${a} 0%, transparent 70%), radial-gradient(60% 45% at ${70 - 20 * Math.sin(t * 0.45)}% ${70 + 10 * Math.sin(t * 0.35)}%, ${b} 0%, transparent 70%), ${INK}`;
  const ctaAt = Math.max(2.5, seconds - 3.2);
  const titleSize = title.length > 60 ? 74 : title.length > 36 ? 88 : 104;

  // finish-the-sentence: the sentence types itself out, with a blinking cursor at the end
  const typed0 = layout === 'finish' ? title.slice(0, Math.floor(interpolate(t, [0.3, 0.3 + title.length * 0.045], [Math.min(14, title.length), title.length], clamp))) : title;
  const typed = Number.isFinite(shownWords) ? title.split(' ').slice(0, shownWords).join(' ') : typed0;
  const cursor = layout === 'finish' && Math.floor(t * 2) % 2 === 0;

  // 'list' (11 Dec, from @airxashish's "Who's gonna tell vibe coders about…", 5,160 sends): one hook line fixed at the
  // top from frame 0, and a list that grows under it, a new item every half second with the newest in brass. Something
  // changes on screen every half second, and each item is a small "that's me" worth sending.
  // 'file' (Whisper Files, approved 13 Dec): a complete dramatised story. The headline (the hook) and page 1 are on
  // screen from frame 0; pages turn at reading pace (file-timing.mjs); the ending then stands alone. The Dense
  // variant shows everything at once for 13 s (the comparison arm). The quiet "dramatised" tag is always on.
  if (layout === 'file') {
    const {beats, end: total} = fileTiming({variant: props.variant, title, pages: props.pages ?? [], ending: props.ending});
    const dense = props.variant === 'dense';
    const pageList = props.pages ?? [];
    const XF = 0.35; // crossfade between beats
    // one page leaves before the next arrives, so two pages never overlap on screen
    const vis = (at: number, end: number) => (at === 0 ? 1 : interpolate(t, [at, at + XF], [0, 1], clamp)) * (1 - interpolate(t, [end - XF, end], [0, 1], clamp));
    const endBeat = beats.find((b) => b.kind === 'ending');
    const shadow = '0 2px 14px rgba(0,0,0,0.55)';
    const bodySize = dense ? 36 : (pageList.reduce((n, p) => Math.max(n, p.length), 0) > 230 ? 46 : 52);
    return (
      <AbsoluteFill style={{background: moodInk(mood)}}>
        {audio && <Audio src={staticFile(audio)} />}
        <Waves frame={frame} mood={mood} strength={0.7} />
        <AbsoluteFill style={{transform: `scale(${interpolate(t, [0, Math.max(total, 1)], [1, 1.03])})`}}>
          <div style={{position: 'absolute', top: 190, left: 84, right: 84, fontFamily: serif, fontWeight: 500, fontSize: title.length > 60 ? 56 : 64, lineHeight: 1.14, color: PAPER, textShadow: shadow}}>{title}</div>
          <div style={{position: 'absolute', top: title.length > 60 ? 470 : 420, bottom: 470, left: 84, right: 84}}>
            {dense ? (
              <div style={{fontFamily: serif, fontSize: bodySize, lineHeight: 1.3, color: PAPER, textShadow: shadow}}>
                {pageList.join(' ')}
                <div style={{marginTop: 28, fontStyle: 'italic', color: BRASS}}>{props.ending}</div>
              </div>
            ) : (
              <>
                {beats.filter((b) => b.kind === 'page').map((b) => (
                  <div key={b.index} style={{position: 'absolute', inset: 0, opacity: vis(b.at, b.end), fontFamily: serif, fontSize: bodySize, lineHeight: 1.32, color: PAPER, textShadow: shadow}}>{pageList[b.index ?? 0]}</div>
                ))}
                {endBeat && (
                  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', opacity: interpolate(t, [endBeat.at, endBeat.at + XF], [0, 1], clamp), fontFamily: serif, fontStyle: 'italic', fontSize: 60, lineHeight: 1.2, color: BRASS, textShadow: shadow}}>{props.ending}</div>
                )}
              </>
            )}
          </div>
        </AbsoluteFill>
        <div style={{position: 'absolute', bottom: 430, left: 0, right: 0, textAlign: 'center', fontFamily: sans, fontSize: 22, letterSpacing: 1, color: 'rgba(246,239,226,0.45)'}}>dramatised</div>
      </AbsoluteFill>
    );
  }

  if (layout === 'list') {
    const START = 0.5, EVERY = 0.5;
    const shown = items.filter((_, i) => t >= START + i * EVERY);
    const itemSize = items.length > 12 ? 44 : items.length > 8 ? 50 : 58;
    return (
      <AbsoluteFill style={{background: plain ? moodInk(mood) : grad}}>
        {audio && <Audio src={staticFile(audio)} />}
        {plain && <Waves frame={frame} mood={mood} />}
        {bg === 'ring' && <EscapeRing frame={frame} />}
        <div style={{position: 'absolute', top: 210, left: 80, right: 80, textAlign: 'center', fontFamily: serif, fontWeight: 500, fontSize: title.length > 34 ? 70 : 82, lineHeight: 1.08, color: PAPER, ...stroke}}>{title}</div>
        <div style={{position: 'absolute', top: 520, left: 80, right: 80, textAlign: 'center', fontFamily: sans, fontWeight: 700, fontSize: itemSize, lineHeight: 1.22, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill'}}>
          {shown.map((it, i) => {
            const newest = i === shown.length - 1;
            return <div key={i} style={{color: newest ? BRASS : PAPER, opacity: newest ? fade(t, START + i * EVERY) * 0.6 + 0.4 : 0.92, transform: `scale(${newest ? settle(t, START + i * EVERY) : 1})`}}>{it}</div>;
          })}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{background: plain ? moodInk(mood) : grad}}>
      {audio && <Audio src={staticFile(audio)} />}
      {plain && <Waves frame={frame} mood={mood} />}
      {bg === 'ring' && <EscapeRing frame={frame} />}
      {bg === 'drop' && <BallDrop frame={frame} />}
      {bg === 'spiro' && <Spiro frame={frame} />}
      <AbsoluteFill style={{padding: busy ? '150px 80px 0' : '0 90px', justifyContent: busy ? 'flex-start' : 'center', transform: `scale(${push})`}}>
        {/* 'whisper' (9 Dec, Muneer: "what are we selling?"): the line sits on a card like the app's own whisper card
            (plain dark surface, no border or shadow, a hanging brass quote mark, a quiet footer), so every post is a
            preview of the product. The footer carries the "dramatised" tag the rules require for invented whispers. */}
        <div style={layout === 'whisper' ? {position: 'relative', background: 'rgba(12,15,28,0.72)', borderRadius: 10, padding: '64px 64px 44px 76px', marginTop: busy ? 40 : 0} : {}}>
        {layout === 'whisper' && <div style={{position: 'absolute', left: 26, top: 30, fontFamily: serif, fontSize: 110, lineHeight: 1, color: BRASS, opacity: 0.85}}>“</div>}
        <div style={{marginTop: 0, fontFamily: serif, fontWeight: 500, fontSize: layout === 'whisper' ? Math.round(titleSize * 0.82) : titleSize, lineHeight: layout === 'whisper' ? 1.16 : 1.08, color: PAPER, ...(busy && layout !== 'whisper' ? stroke : {})}}>
          {Number.isFinite(shownWords) ? title.split(' ').map((w, i, all) => {
            // 3 Dec: the whole line is readable by ~1.5 s (it used to take 3+ s and the hook was 3 words): the first five
            // words are there on frame 0, then nine words a second
            const at = i < 5 ? 0 : (i - 4) / 9;
            const o = i < 5 ? 0.6 + 0.4 * fade(t, 0) : fade(t, at);
            return <span key={i} style={{opacity: o}}>{w}{i < all.length - 1 ? ' ' : ''}</span>;
          }) : typed}{layout === 'finish' && <span style={{opacity: cursor ? 1 : 0, color: BRASS}}>|</span>}
        </div>
        {layout === 'whisper' && <div style={{marginTop: 40, fontFamily: sans, fontWeight: 500, fontSize: 26, letterSpacing: 1, color: 'rgba(246,239,226,0.45)'}}>anonymous · dramatised</div>}
        </div>

        {layout === 'choice' && (
          <div style={{marginTop: 46, display: 'flex', flexDirection: 'column', gap: 24}}>
            {items.slice(0, 2).map((it, i) => (
              <div key={i} style={{opacity: fade(t, 0.8 + i * 0.5), transform: `scale(${settle(t, 0.8 + i * 0.5)})`, transformOrigin: 'left center', display: 'flex', gap: 24, alignItems: 'center', background: 'rgba(246,239,226,0.94)', borderRadius: 28, padding: '26px 32px'}}>
                <span style={{fontFamily: sans, fontWeight: 700, fontSize: 44, color: INK, background: BRASS, borderRadius: 999, width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{'AB'[i]}</span>
                <span style={{fontFamily: serif, fontSize: 50, lineHeight: 1.12, color: INK}}>{it}</span>
              </div>
            ))}
          </div>
        )}

        {layout === 'rank' && (
          <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 18}}>
            {items.map((it, i) => (
              <div key={i} style={{opacity: fade(t, 0.8 + i * 0.7), transform: `translateX(${(1 - fade(t, 0.8 + i * 0.7)) * -40}px)`, display: 'flex', gap: 22, alignItems: 'baseline'}}>
                <span style={{fontFamily: sans, fontWeight: 700, fontSize: 46, color: BRASS, ...(busy ? stroke : {})}}>{i + 1}</span>
                <span style={{fontFamily: serif, fontSize: 52, lineHeight: 1.12, color: PAPER, ...(busy ? stroke : {})}}>{it}</span>
              </div>
            ))}
          </div>
        )}

        {layout === 'flag' && (
          <div style={{marginTop: 50, display: 'flex', gap: 24}}>
            <div style={{opacity: fade(t, 1.6), transform: `scale(${settle(t, 1.6)})`, fontFamily: sans, fontWeight: 700, fontSize: 48, color: PAPER, background: '#c2414b', padding: '22px 36px', borderRadius: 999}}>{items[0] ?? 'Red flag'}</div>
            <div style={{opacity: fade(t, 1.9), transform: `scale(${settle(t, 1.9)})`, fontFamily: sans, fontWeight: 700, fontSize: 48, color: INK, background: '#7fd1a8', padding: '22px 36px', borderRadius: 999}}>{items[1] ?? 'Fair enough'}</div>
          </div>
        )}

        {layout === 'scale' && (
          <div style={{marginTop: 50, display: 'flex', gap: 10, flexWrap: 'wrap'}}>
            {Array.from({length: 10}).map((_, i) => (
              <div key={i} style={{opacity: fade(t, 1.2 + i * 0.08), transform: `scale(${settle(t, 1.2 + i * 0.08)})`, width: 80, height: 80, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontWeight: 700, fontSize: 40, color: INK, background: `hsl(${i * 12}, 70%, ${72 - i * 2}%)`}}>{i + 1}</div>
            ))}
          </div>
        )}

      </AbsoluteFill>
    </AbsoluteFill>
  );
};
