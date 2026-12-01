import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/newsreader/500.css';
import '@fontsource/newsreader/500-italic.css';
import '@fontsource/instrument-sans/500.css';
import {Waves, moodInk} from './Waves';
import {saidT, LINE} from './said-timing.mjs';

// "Things my mom says" (Muneer, 30 Nov): ordinary things someone close says, one after another, then it lingers on the
// line that cuts deep ("I'm proud of you", "I miss you") and the music digs in there. No question at the end.
export type SaidReelProps = {label: string; lines: string[]; last: string; audio?: string; seed?: number; music?: {mood?: string}};

export const saidReelMeta = ({props}: {props: SaidReelProps}) => ({durationInFrames: Math.round(saidT(props.lines).end * 30)});

const PAPER = '#f6efe2';
const MUTED = 'rgba(246,239,226,0.55)';
const serif = 'Newsreader, Georgia, serif';
const sans = '"Instrument Sans", system-ui, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.out(Easing.quad);

export const SaidReel: React.FC<SaidReelProps> = ({label, lines, last, audio, music}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const {at, last: lastAt, end} = saidT(lines);
  // which ordinary line is showing, and how visible it is (fade in 0.35s, out 0.3s; the first is there on frame 0)
  const idx = Math.min(lines.length - 1, Math.max(0, Math.floor((t - 0.15) / LINE)));
  const showing = t < lastAt - 0.7 + 0.05;
  const inA = idx === 0 ? interpolate(t, [0, 0.4], [0.55, 1], {...clamp, easing: ease}) : interpolate(t, [at[idx], at[idx] + 0.35], [0, 1], {...clamp, easing: ease});
  const outA = interpolate(t, [at[idx] + LINE - 0.3, at[idx] + LINE], [1, 0], clamp);
  const a = showing ? Math.min(inA, outA) : 0;
  // the line that cuts: slow to arrive, and it stays
  const la = interpolate(t, [lastAt, lastAt + 1.4], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const push = interpolate(t, [lastAt, end], [1, 1.05], clamp);
  const lastSize = last.length > 60 ? 70 : last.length > 34 ? 82 : 96;
  return (
    <AbsoluteFill style={{background: moodInk(music?.mood)}}>
      {audio && <Audio src={staticFile(audio)} />}
      <Waves frame={frame} mood={music?.mood} strength={t >= lastAt ? 1 + 0.3 * la : 1} />
      {/* who is speaking, quiet, at the top, from frame 0 */}
      <div style={{position: 'absolute', top: 260, left: 90, right: 160, fontFamily: sans, fontWeight: 500, fontSize: 38, letterSpacing: 0.5, color: MUTED, opacity: interpolate(t, [lastAt, lastAt + 0.8], [1, 0.35], clamp)}}>{label}<span style={{opacity: 0.6}}>{'  ·  dramatised'}</span></div>
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 160px 0 90px'}}>
        {showing && (
          <div style={{fontFamily: serif, fontWeight: 500, fontSize: 78, lineHeight: 1.15, color: PAPER, opacity: a, transform: `translateY(${(1 - inA) * 10}px)`}}>{lines[idx]}</div>
        )}
        {t >= lastAt && (
          <div style={{fontFamily: serif, fontStyle: 'italic', fontWeight: 500, fontSize: lastSize, lineHeight: 1.12, color: PAPER, opacity: la, transform: `scale(${push})`, transformOrigin: 'left center'}}>{last}</div>
        )}
      </AbsoluteFill>
      {/* the "dramatised" tag (CLAUDE.md) sits at the end of the label line, in the same quiet type: no separate watermark (Muneer, 1 Dec) */}
    </AbsoluteFill>
  );
};
