import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/700.css';
// @ts-ignore: plain JS module shared with scripts/render.mjs
import {threadTiming, threadSeconds} from './thread-timing.mjs';

// ThreadReel: a phone chat that plays out in real time. Three modes, one look:
//   dm      one contact (Wrong Chat): the twist is a message, usually the last one
//   group   a named cast with fixed colours (The Group Chat)
//   unsent  drafts typed and deleted in the input bar, then the one that's sent (Unsent)
// No hook bar, series name or format label on screen: the first frame is the chat itself, already
// mid-situation. A small "dramatised" tag sits under the header (it's fiction).
type Item = {from?: string; text?: string; typing?: number; pause?: number; system?: string; draft?: string; send?: boolean; hold?: number};
export type ThreadReelProps = {mode: 'dm' | 'group' | 'unsent'; contact: string; sub?: string; cast?: Record<string, string>; start?: number; items: Item[]; audio?: string; time?: string};

const sans = '"Instrument Sans", system-ui, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ME = '#0b84fe';
const THEM = '#26252a';
const AREA_TOP = 340;
const AREA_BOTTOM = 1400; // above Instagram's caption area
const FONT = 56;

export const threadReelMeta = ({props}: {props: ThreadReelProps}) => ({durationInFrames: Math.ceil(threadSeconds(props) * 30)});

// rough bubble height, to keep the newest bubbles in view
const bubbleH = (text: string, named: boolean) => {
  const lines = Math.max(1, Math.ceil(text.length / 18));
  return lines * FONT * 1.25 + 40 + 18 + (named ? 40 : 0);
};

const Avatar: React.FC<{name: string; color: string; size: number}> = ({name, color, size}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontWeight: 700, fontSize: size * 0.44, color: '#fff', flexShrink: 0}}>
    {name.slice(0, 1).toUpperCase()}
  </div>
);

const Dots: React.FC<{t: number}> = ({t}) => (
  <div style={{background: THEM, borderRadius: 40, padding: '26px 32px', display: 'flex', gap: 12}}>
    {[0, 1, 2].map((k) => <div key={k} style={{width: 17, height: 17, borderRadius: 9, background: '#8e8e93', opacity: 0.35 + 0.65 * Math.abs(Math.sin(t * 5 - k * 0.7))}} />)}
  </div>
);

const Keyboard: React.FC = () => {
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 470, background: '#1c1c1e', paddingTop: 26}}>
      {rows.map((r, i) => (
        <div key={i} style={{display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 18}}>
          {r.split('').map((c) => <div key={c} style={{width: 88, height: 100, borderRadius: 12, background: '#4a4a4c', color: '#fff', fontFamily: sans, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{c}</div>)}
        </div>
      ))}
    </div>
  );
};

export const ThreadReel: React.FC<ThreadReelProps> = (props) => {
  const {mode, contact, sub, cast = {}, items, audio, time} = props;
  const frame = useCurrentFrame();
  const t = frame / 30;
  const {tl, end, start} = threadTiming(props);
  // the last message lands, then the screen leans in slowly while it sinks in
  const push = interpolate(t, [end - 2.6, end], [1, 1.07], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const colorOf = (name: string) => cast[name] ?? '#8e8e93';

  // what's on screen now
  type Shown = {kind: 'msg' | 'sys'; it: Item; at: number};
  const shown: Shown[] = [];
  let typingNow: string | null = null;
  let draftText = '';
  items.forEach((it, i) => {
    const e = tl[i];
    if (it.system) { if (i < start || t >= e.at) shown.push({kind: 'sys', it, at: i < start ? 0 : e.at}); return; }
    if (it.draft != null) {
      if (e.typeStart != null && t >= e.typeStart && (e.at == null ? t < e.delEnd : t < e.at)) {
        const n = it.draft.length;
        const typed = Math.min(n, Math.floor(interpolate(t, [e.typeStart, e.typeEnd], [0, n], clamp)));
        const left = e.delStart != null ? Math.max(0, n - Math.floor(interpolate(t, [e.delStart, e.delEnd], [0, n], clamp))) : n;
        draftText = it.draft.slice(0, Math.min(typed, left));
      }
      if (e.at != null && t >= e.at) shown.push({kind: 'msg', it: {from: 'me', text: it.draft}, at: e.at});
      return;
    }
    if (e.typingFrom != null && t >= e.typingFrom && t < e.at) typingNow = it.from ?? 'them';
    if (t >= e.at) shown.push({kind: 'msg', it, at: e.at});
  });

  // keep the newest messages in view
  const bottom = mode === 'unsent' ? 1250 : AREA_BOTTOM;
  let room = bottom - AREA_TOP - (typingNow ? 130 : 0);
  const visible: Shown[] = [];
  for (let k = shown.length - 1; k >= 0; k--) {
    const s = shown[k];
    const h = s.kind === 'sys' ? 70 : bubbleH(s.it.text ?? '', mode === 'group' && s.it.from !== 'me');
    if (room - h < 0 && visible.length) break;
    room -= h;
    visible.unshift(s);
  }

  const headerName = mode === 'group' ? contact : contact;
  const headerSub = mode === 'group' ? (sub ?? Object.keys(cast).join(', ')) : sub;

  return (
    <AbsoluteFill style={{background: '#000', transform: `scale(${push})`, transformOrigin: '50% 62%'}}>
      {audio && <Audio src={staticFile(audio)} />}
      {/* status bar + header */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 290, background: '#111214', borderBottom: '1px solid #26282e'}}>
        <div style={{position: 'absolute', top: 40, left: 70, fontFamily: sans, fontWeight: 700, fontSize: 32, color: '#fff'}}>{time ?? '23:47'}</div>
        <div style={{position: 'absolute', top: 150, left: 40, fontFamily: sans, fontSize: 64, color: ME, lineHeight: 1}}>‹</div>
        <div style={{position: 'absolute', top: 108, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          {mode === 'group'
            ? <div style={{display: 'flex'}}>{Object.keys(cast).slice(0, 4).map((n, i) => <div key={n} style={{marginLeft: i ? -22 : 0, border: '4px solid #111214', borderRadius: 50}}><Avatar name={n} color={colorOf(n)} size={76} /></div>)}</div>
            : <Avatar name={contact} color="#5b6170" size={92} />}
          <div style={{marginTop: 10, fontFamily: sans, fontWeight: 600, fontSize: 34, color: '#fff'}}>{headerName}</div>
          {headerSub && <div style={{marginTop: 2, fontFamily: sans, fontSize: 24, color: 'rgba(255,255,255,0.5)'}}>{headerSub}</div>}
        </div>
      </div>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: sans, fontWeight: 500, fontSize: 22, letterSpacing: 1, color: 'rgba(255,255,255,0.38)'}}>dramatised</div>

      {/* messages */}
      <div style={{position: 'absolute', top: AREA_TOP + 20, height: bottom - AREA_TOP - 20, left: 44, right: 44, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: 18}}>
        {visible.map((s, k) => {
          if (s.kind === 'sys') return <div key={k} style={{alignSelf: 'center', fontFamily: sans, fontSize: 26, color: 'rgba(255,255,255,0.45)', margin: '8px 0'}}>{s.it.system}</div>;
          const me = s.it.from === 'me';
          const pop = s.at === 0 ? 1 : interpolate(t - s.at, [0, 0.18], [0.75, 1], {...clamp, easing: Easing.out(Easing.back(2))});
          const name = !me && mode === 'group' ? s.it.from ?? '' : '';
          return (
            <div key={k} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '80%', display: 'flex', alignItems: 'flex-end', gap: 14}}>
              {name && <Avatar name={name} color={colorOf(name)} size={58} />}
              <div style={{transform: `scale(${pop})`, transformOrigin: me ? 'right bottom' : 'left bottom'}}>
                {name && <div style={{fontFamily: sans, fontWeight: 600, fontSize: 26, color: colorOf(name), margin: '0 0 6px 20px'}}>{name}</div>}
                <div style={{background: me ? ME : THEM, color: '#fff', fontFamily: sans, fontWeight: 500, fontSize: FONT, lineHeight: 1.25, padding: '20px 30px', borderRadius: 40}}>{s.it.text}</div>
              </div>
            </div>
          );
        })}
        {typingNow && (
          <div style={{alignSelf: 'flex-start', display: 'flex', alignItems: 'flex-end', gap: 14}}>
            {mode === 'group' && <Avatar name={typingNow} color={colorOf(typingNow)} size={58} />}
            <Dots t={t} />
          </div>
        )}
      </div>

      {/* input bar (+ keyboard while drafting) */}
      {mode === 'unsent' && <Keyboard />}
      <div style={{position: 'absolute', left: 30, right: 30, top: mode === 'unsent' ? 1290 : 1440, minHeight: 96, borderRadius: 48, border: '2px solid #3a3a3c', background: '#0d0d0f', display: 'flex', alignItems: 'center', padding: '14px 34px'}}>
        <div style={{flex: 1, fontFamily: sans, fontSize: draftText ? 44 : 34, color: draftText ? '#fff' : 'rgba(255,255,255,0.3)', lineHeight: 1.25}}>
          {draftText || 'Message'}
          {mode === 'unsent' && draftText && <span style={{display: 'inline-block', width: 4, height: 48, marginLeft: 4, verticalAlign: 'middle', background: ME, opacity: Math.floor(t * 2.4) % 2 ? 0 : 1}} />}
        </div>
        {draftText && <div style={{width: 62, height: 62, borderRadius: 31, background: ME, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontFamily: sans}}>↑</div>}
      </div>
    </AbsoluteFill>
  );
};
