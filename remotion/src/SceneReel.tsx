import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/700.css';
import {Character, Look, Act, SetBack, SetFront} from './Toon';
import {Chat} from './Film';
// @ts-ignore: plain JS module shared with scripts/render.mjs
import {sceneTiming, sceneSeconds} from './scene-timing.mjs';

// SceneReel: a short animated story told in beats, readable with the sound off.
// Each beat is one shot (a place, the people in it, what they feel, a camera move) with one caption.
// Extras: a phone notification or chat over the scene, a countdown, a flash or shake on a shock,
// two panels for "Two Sides", and a two-way choice at the end ("Your Move").
// Every reel is fiction, so a small "dramatised" tag stays on screen. No series names or format labels.

type Cam = {x: number; y: number; zoom: number};
type Msg = {from: string; text: string; me?: boolean; at: number};
type Phone = {kind: 'notify'; from: string; text: string} | {kind: 'chat'; title: string; msgs: Msg[]};
export type SceneSet = 'cafe' | 'bedroom' | 'driveway' | 'dinner' | 'hall' | 'train' | 'office' | 'flat' | 'building' | 'street';
type Panel = {set: SceneSet; people?: string[]; acts?: Record<string, Act>; caption?: string; cam?: Cam};
export type Beat = {
  caption?: string; set?: SceneSet; people?: string[]; pos?: number[]; scale?: number; acts?: Record<string, Act>;
  cam?: Cam; camTo?: Cam; phone?: Phone; dur?: number; shake?: boolean; flash?: boolean;
  timer?: {from: number; to?: number}; split?: {a: string; b: string}; lit?: string[]; clock?: string;
  window?: string; windowZoom?: [number, number]; things?: Thing[];
  sides?: {active: 'a' | 'b' | 'both'; a: Panel; b: Panel};
};
export type SceneReelProps = {beats: Beat[]; cast: Record<string, Look>; audio?: string; seed?: number};

const sans = '"Instrument Sans", system-ui, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);

export const sceneReelMeta = ({props}: {props: SceneReelProps}) => ({durationInFrames: Math.ceil(sceneSeconds(props) * 30)});

// ---------- new places (the older ones come from Toon.tsx) ----------
const BUILDING = {cols: 4, floors: 6, x0: 780, y0: 360, w: 150, h: 170};
// The camera that centres a window ("3B" = floor 3, column B) at a given zoom.
export const windowCam = (label: string, zoom: number) => {
  const floor = parseInt(label, 10); const col = label.toUpperCase().charCodeAt(label.length - 1) - 65;
  const x = BUILDING.x0 + col * BUILDING.w + BUILDING.w / 2, y = BUILDING.y0 + (BUILDING.floors - floor) * BUILDING.h + (BUILDING.h - 25) / 2;
  return {x: x - 1080, y: y - 960, zoom};
};

const NewBack: React.FC<{set: SceneSet; t: number; lit?: string[]; clock?: string}> = ({set, t, lit = [], clock}) => {
  if (set === 'hall') return (<g>
    <rect width={2160} height={1920} fill="#f1e2cc" />
    <rect y={1040} width={2160} height={880} fill="#e2cdb0" />
    <path d="M760 1040 L760 520 Q1080 300 1400 520 L1400 1040" fill="none" stroke="#e8b4b8" strokeWidth={60} />
    {[...Array(14)].map((_, i) => { const a = Math.PI * (i / 13); return <circle key={i} cx={1080 - Math.cos(a) * 320} cy={520 - Math.sin(a) * 190 + (i % 2) * 16} r={34} fill={i % 3 ? '#fff6f0' : '#f2a7b0'} />; })}
    {[...Array(26)].map((_, i) => <circle key={'l' + i} cx={i * 86} cy={300 + Math.sin(i * 0.5) * 40} r={11} fill="#ffe7a8" opacity={0.75 + 0.25 * Math.sin(t * 3 + i)} />)}
    {[420, 1740].map((x) => <g key={x}><ellipse cx={x} cy={1080} rx={170} ry={40} fill="#fffaf2" /><rect x={x - 170} y={1080} width={340} height={120} fill="#fffaf2" /><circle cx={x} cy={1020} r={36} fill="#f2a7b0" /></g>)}
  </g>);
  if (set === 'train') {
    const off = (t * 420) % 300;
    return (<g>
      <rect width={2160} height={1920} fill="#bcd3d6" />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={300 + i * 420} y={360} width={340} height={380} rx={40} fill="#0f1a33" />
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={300 + i * 420 + ((k * 97 + 340 - off * (1 + k * 0.2)) % 340 + 340) % 340} cy={460 + k * 70} r={6 + k * 2} fill="#ffd98a" opacity={0.8} />)}
        <rect x={300 + i * 420} y={360} width={340} height={380} rx={40} fill="none" stroke="#e8eef0" strokeWidth={18} /></g>)}
      <rect y={980} width={2160} height={300} fill="#1f7a7a" /><rect y={960} width={2160} height={40} fill="#196363" />
      {[700, 1460].map((x) => <rect key={x} x={x - 14} y={0} width={28} height={1920} fill="#e6c34a" />)}
    </g>);
  }
  if (set === 'office') return (<g>
    <rect width={2160} height={1920} fill="#d8dde6" />
    <rect x={380} y={300} width={1400} height={520} rx={10} fill="#9fb4cf" />
    {[...Array(9)].map((_, i) => <rect key={i} x={420 + i * 150} y={460 + (i % 3) * 60} width={110} height={360 - (i % 3) * 60} fill="#6f86a6" />)}
    {[...Array(3)].map((_, i) => <rect key={'m' + i} x={380 + i * 467} y={300} width={16} height={520} fill="#e8ecf2" />)}
    <g transform="translate(300,1000)"><rect x={-30} y={0} width={60} height={160} fill="#7a5a44" /><circle cx={0} cy={-30} r={90} fill="#4f8a4a" /></g>
  </g>);
  if (set === 'flat') return (<g>
    <defs><radialGradient id="flamp" cx="50%" cy="30%" r="60%"><stop offset="0%" stopColor="#ffcf8a" stopOpacity={0.45} /><stop offset="100%" stopColor="#ffcf8a" stopOpacity={0} /></radialGradient></defs>
    <rect width={2160} height={1920} fill="#3a3245" />
    <rect x={1380} y={300} width={360} height={460} rx={8} fill="#0d1328" stroke="#5a4a40" strokeWidth={16} />
    <circle cx={1620} cy={400} r={38} fill="#eef1ff" opacity={0.85} />
    {clock && <g transform="translate(720,420)"><circle r={90} fill="#f4efe6" stroke="#5a4a40" strokeWidth={12} />
      <text y={22} textAnchor="middle" fontFamily="Instrument Sans" fontWeight={700} fontSize={52} fill="#2a2230">{clock}</text></g>}
    <line x1={1080} y1={0} x2={1080} y2={360} stroke="#1a1414" strokeWidth={6} />
    <path d="M1000 360 Q1080 310 1160 360 Z" fill="#c9a45c" />
    <ellipse cx={1080} cy={700} rx={900} ry={700} fill="url(#flamp)" />
  </g>);
  if (set === 'building') {
    const {cols, floors, x0, y0, w, h} = BUILDING;
    return (<g>
      <defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#060a1c" /><stop offset="100%" stopColor="#1a2346" /></linearGradient></defs>
      <rect width={2160} height={1920} fill="url(#sky)" />
      {[...Array(60)].map((_, i) => <circle key={i} cx={(i * 397) % 2160} cy={(i * 173) % 700} r={2 + (i % 3)} fill="#fff" opacity={0.35 + 0.3 * Math.sin(t * 2 + i)} />)}
      <circle cx={1560} cy={260} r={70} fill="#f1f3ff" opacity={0.9} />
      {[[300, 700], [1560, 620]].map(([x, top]) => <rect key={x} x={x} y={top} width={300} height={1300} fill="#10162e" />)}
      <rect x={x0 - 40} y={y0 - 60} width={cols * w + 80} height={floors * h + 120} fill="#232b4d" />
      {[...Array(floors)].map((_, f) => [...Array(cols)].map((_, c) => {
        const label = `${floors - f}${String.fromCharCode(65 + c)}`;
        const on = lit.includes(label);
        return <g key={label}><rect x={x0 + c * w + 15} y={y0 + f * h + 15} width={w - 30} height={h - 40} rx={6} fill={on ? '#ffcf7a' : '#151b36'} />
          {on && <rect x={x0 + c * w + 15} y={y0 + f * h + 15} width={w - 30} height={h - 40} rx={6} fill="#fff3c4" opacity={0.15 + 0.1 * Math.sin(t * 1.5 + c)} />}</g>;
      }))}
      <rect y={y0 + floors * h + 60} width={2160} height={600} fill="#0b0f22" />
    </g>);
  }
  if (set === 'street') return (<g>
    <rect width={2160} height={1920} fill="#0e1328" />
    {[[200, 500], [700, 380], [1300, 450], [1750, 300]].map(([x, top], i) => <g key={i}><rect x={x} y={top} width={360} height={1200} fill="#1b2140" />
      {[...Array(8)].map((_, k) => <rect key={k} x={x + 40 + (k % 3) * 100} y={top + 60 + Math.floor(k / 3) * 160} width={60} height={90} fill={(i + k) % 3 ? '#262d52' : '#ffcf7a'} />)}</g>)}
    {[600, 1560].map((x) => <g key={x}><rect x={x - 8} y={700} width={16} height={700} fill="#3a3f5c" /><circle cx={x} cy={700} r={26} fill="#ffe2a8" /><ellipse cx={x} cy={1380} rx={240} ry={50} fill="#ffe2a8" opacity={0.12} /></g>)}
    <rect y={1380} width={2160} height={540} fill="#191d33" />
  </g>);
  return <SetBack set={set as any} t={t} />;
};

const NewFront: React.FC<{set: SceneSet}> = ({set}) => {
  if (set === 'hall') return (<g><rect x={0} y={1320} width={2160} height={600} fill="#fffaf3" /><rect x={0} y={1320} width={2160} height={24} fill="#efe3d3" />
    {[860, 1300].map((x) => <g key={x}><rect x={x - 18} y={1210} width={36} height={110} rx={8} fill="rgba(255,255,255,0.6)" /><rect x={x - 14} y={1250} width={28} height={60} fill="#f2d68a" /></g>)}
    <g transform="translate(1080,1300)"><circle cx={-40} cy={-40} r={40} fill="#f2a7b0" /><circle cx={30} cy={-50} r={46} fill="#fff6f0" /><circle cx={0} cy={-80} r={34} fill="#e8b4b8" /></g></g>);
  if (set === 'train') return <g><rect y={1330} width={2160} height={600} rx={60} fill="#228888" /><rect y={1330} width={2160} height={30} fill="#1a6c6c" /></g>;
  if (set === 'office') return <g><rect y={1330} width={2160} height={600} fill="#8a6a4e" /><rect x={1280} y={1100} width={300} height={200} rx={10} fill="#1d2230" /><rect x={1420} y={1300} width={20} height={40} fill="#1d2230" /></g>;
  if (set === 'flat') return <g><ellipse cx={1080} cy={1360} rx={700} ry={130} fill="#6e4229" /><rect x={380} y={1360} width={1400} height={600} fill="#4e2e1c" />
    {[880, 1280].map((x) => <g key={x}><ellipse cx={x} cy={1340} rx={110} ry={30} fill="#efe9df" /><ellipse cx={x} cy={1336} rx={70} ry={18} fill="#d9d1c4" /></g>)}</g>;
  if (set === 'building' || set === 'street') return null;
  return <SetFront set={set as any} plateLift={0} />;
};

// A message notification, big enough to read on a phone, below the caption.
const Notification: React.FC<{from: string; text: string; t: number}> = ({from, text, t}) => {
  const k = interpolate(t - 0.25, [0, 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.5))});
  return (
    <div style={{position: 'absolute', top: 470, left: 50, right: 50, transform: `translateY(${(1 - k) * -120}px)`, opacity: k}}>
      <div style={{background: 'rgba(30,30,34,0.96)', borderRadius: 40, padding: '28px 34px', fontFamily: sans, boxShadow: '0 24px 70px rgba(0,0,0,0.55)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(#5cf777,#0bbd2a)'}} />
          <div style={{flex: 1, color: '#fff', fontSize: 38, fontWeight: 700}}>{from}</div>
          <div style={{color: 'rgba(255,255,255,0.5)', fontSize: 30}}>now</div>
        </div>
        <div style={{marginTop: 14, color: '#fff', fontSize: 48, lineHeight: 1.22, fontWeight: 500}}>{text}</div>
      </div>
    </div>
  );
};

// Things in the scene that the captions talk about. They stay until the place changes.
export type Thing = 'cake' | 'cake-floor' | 'envelope' | 'ringbox' | 'snow' | 'shovel' | 'bread' | 'letters';
const Things: React.FC<{items: Thing[]; t: number}> = ({items, t}) => (<g>
  {items.includes('snow') && <g>
    <rect x={0} y={1480} width={2160} height={440} fill="#eef3fb" />
    {[...Array(90)].map((_, i) => { const x = (i * 211) % 2160, sp = 40 + (i % 5) * 18; return <circle key={i} cx={x + Math.sin(t * 1.3 + i) * 20} cy={((i * 97 + t * sp) % 1600) + 100} r={3 + (i % 4)} fill="#fff" opacity={0.85} />; })}
  </g>}
  {items.includes('cake') && <g transform="translate(1080,1290)">
    <rect x={-130} y={-120} width={260} height={120} rx={14} fill="#fbe3ea" /><rect x={-130} y={-120} width={260} height={30} rx={14} fill="#f2a7b0" />
    <rect x={-150} y={-6} width={300} height={16} rx={8} fill="#e8e1d6" />
    <text y={-48} textAnchor="middle" fontFamily="Instrument Sans" fontWeight={700} fontSize={26} fill="#b0476a">marry me?</text></g>}
  {items.includes('cake-floor') && <g transform="translate(1080,1640)">
    <ellipse rx={260} ry={60} fill="#fbe3ea" /><ellipse cx={-40} cy={-10} rx={160} ry={40} fill="#f2a7b0" />
    {[...Array(9)].map((_, i) => <circle key={i} cx={-240 + i * 60} cy={30 + (i % 2) * 20} r={14} fill="#fbe3ea" />)}</g>}
  {items.includes('envelope') && <g transform="translate(1080,1300) rotate(-6)">
    <rect x={-120} y={-70} width={240} height={140} rx={8} fill="#f4ead8" /><path d="M-120 -70 L0 10 L120 -70" fill="none" stroke="#c9b48e" strokeWidth={6} /></g>}
  {items.includes('ringbox') && <g transform="translate(1080,1300)">
    <rect x={-60} y={-40} width={120} height={70} rx={10} fill="#7a1f3a" /><path d="M-60 -40 Q0 -110 60 -40 Z" fill="#922a4a" />
    <circle cx={0} cy={-30} r={22} fill="none" stroke="#f2d27a" strokeWidth={8} /><circle cx={0} cy={-54} r={9} fill="#dff3ff" /></g>}
  {items.includes('shovel') && <g transform="translate(1500,1150) rotate(18)">
    <rect x={-8} y={-260} width={16} height={300} fill="#7a5a44" /><path d="M-60 40 L60 40 L50 140 L-50 140 Z" fill="#9aa3b5" /></g>}
  {items.includes('bread') && <g transform="translate(1080,1310)"><ellipse rx={130} ry={50} fill="#d9a35b" />{[-60, 0, 60].map((x) => <path key={x} d={`M${x - 20} -30 Q${x} -10 ${x + 20} -30`} stroke="#b07a35" strokeWidth={8} fill="none" />)}</g>}
  {items.includes('letters') && <g transform="translate(1080,1300)">{[0, 1, 2, 3].map((i) => <rect key={i} x={-150 + i * 20} y={-60 - i * 14} width={220} height={130} rx={6} fill={i % 2 ? '#f4ead8' : '#efe1c6'} stroke="#c9b48e" strokeWidth={4} transform={`rotate(${-8 + i * 5})`} />)}</g>}
</g>);

const SLOTS = (n: number) => (n <= 1 ? [1080] : n === 2 ? [840, 1320] : [700, 1080, 1460]);

const Stage: React.FC<{set: SceneSet; people: string[]; pos?: number[]; scale?: number; acts: Record<string, Act>; cast: Record<string, Look>; t: number; cam: Cam; lit?: string[]; clock?: string; shake?: number; things?: Thing[]}> =
  ({set, people, pos, scale = 1.35, acts, cast, t, cam, lit, clock, shake = 0, things = []}) => (
  <AbsoluteFill style={{transform: `translate(${shake}px,0) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`, transformOrigin: '540px 960px'}}>
    <svg width={2160} height={1920} viewBox="0 0 2160 1920" style={{position: 'absolute', left: -540, top: 0}}>
      <NewBack set={set} t={t} lit={lit} clock={clock} />
      {set !== 'building' && people.map((id, i) => cast[id] && (
        <g key={id} transform={`translate(${(pos ?? SLOTS(people.length))[i] ?? 1080}, 860) scale(${scale})`}><Character look={cast[id]} act={acts[id] ?? {}} t={t} blinkSeed={i * 1.3} /></g>
      ))}
      <NewFront set={set} />
      <Things items={things} t={t} />
    </svg>
  </AbsoluteFill>
);

const Caption: React.FC<{text: string; t: number; top?: number; size?: number; instant?: boolean}> = ({text, t, top = 240, size = 56, instant}) => {
  // the first caption is there from frame 0: the opening frame has to carry the hook
  const k = instant ? 1 : interpolate(t, [0, 0.22], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  return (
    <div style={{position: 'absolute', top, left: 60, right: 60, textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 16}px)`}}>
      <span style={{fontFamily: sans, fontWeight: 700, fontSize: size, lineHeight: 1.3, color: '#111', background: '#fff', padding: '8px 22px', borderRadius: 18, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', boxShadow: '0 10px 30px rgba(0,0,0,0.25)'}}>{text}</span>
    </div>
  );
};

export const SceneReel: React.FC<SceneReelProps> = (props) => {
  const {beats, cast, audio} = props;
  const frame = useCurrentFrame();
  const t = frame / 30;
  const {tl, end} = sceneTiming(props);
  const idx = tl.reduce((k: number, e: {at: number}, i: number) => (t >= e.at ? i : k), 0);
  const beat = beats[idx];
  const st = t - tl[idx].at;
  const len = tl[idx].end - tl[idx].at;
  // the place, people and feelings carry over from earlier beats until a beat changes them
  let things: Thing[] = [];
  let set: SceneSet = 'flat'; let people: string[] = []; let pos: number[] | undefined; let scale: number | undefined; let lit: string[] | undefined; let clock: string | undefined;
  const acts: Record<string, Act> = {};
  for (const b of beats.slice(0, idx + 1)) {
    if (b.set) { set = b.set; pos = undefined; scale = undefined; things = []; }
    if (b.things) things = b.things;
    if (b.people) people = b.people;
    if (b.pos) pos = b.pos;
    if (b.scale) scale = b.scale;
    if (b.lit) lit = b.lit;
    if (b.clock) clock = b.clock;
    Object.assign(acts, b.acts ?? {});
  }
  const p = interpolate(st, [0, len], [0, 1], {...clamp, easing: ease});
  const c0 = beat.window ? windowCam(beat.window, beat.windowZoom?.[0] ?? 1.6) : beat.cam ?? {x: 0, y: 0, zoom: 1};
  const c1 = beat.camTo ?? (beat.window ? windowCam(beat.window, beat.windowZoom?.[1] ?? 2.4) : {...c0, zoom: c0.zoom * 1.04}); // a slow push-in by default
  const cam = {x: c0.x + (c1.x - c0.x) * p, y: c0.y + (c1.y - c0.y) * p, zoom: c0.zoom + (c1.zoom - c0.zoom) * p};
  const shake = beat.shake ? Math.sin(t * 50) * 9 * Math.max(0, 1 - st * 2) : 0;
  const flash = beat.flash ? interpolate(st, [0, 0.25], [0.8, 0], clamp) : idx > 0 && beat.set ? interpolate(st, [0, 0.12], [0.3, 0], clamp) : 0;
  const ti = beats.findIndex((b) => b.timer);
  const timer = ti >= 0 && idx >= ti ? (() => {
    const {from, to = 0} = beats[ti].timer!; const s0 = tl[ti].at;
    return Math.max(to, Math.ceil(from - (t - s0) * ((from - to) / Math.max(1, end - 1.5 - s0))));
  })() : null;
  const sk = beat.split ? interpolate(st, [0.1, 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))}) : 0;

  return (
    <AbsoluteFill style={{background: '#0c0a10', overflow: 'hidden'}}>
      {audio && <Audio src={staticFile(audio)} />}
      {beat.sides ? (
        // Two Sides: two panels, the active one bright, the other dimmed
        <>
          {(['a', 'b'] as const).map((k, i) => {
            const pn = beat.sides![k]; const on = beat.sides!.active === k || beat.sides!.active === 'both';
            return (
              <div key={k} style={{position: 'absolute', left: 0, right: 0, top: i ? 906 : 340, height: 560, overflow: 'hidden', opacity: on ? 1 : 0.28}}>
                <div style={{position: 'absolute', left: 0, top: -600, width: 1080, height: 1920}}>
                  <Stage set={pn.set} people={pn.people ?? []} acts={pn.acts ?? {}} cast={cast} t={t} cam={pn.cam ?? {x: 0, y: 0, zoom: 1}} />
                </div>
                {pn.caption && <div style={{position: 'absolute', left: 40, right: 40, top: 24, textAlign: 'center'}}>
                  <span style={{fontFamily: sans, fontWeight: 700, fontSize: 44, lineHeight: 1.3, color: '#fff', background: 'rgba(0,0,0,0.72)', padding: '6px 18px', borderRadius: 14, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>{pn.caption}</span></div>}
              </div>
            );
          })}
        </>
      ) : (
        <Stage set={set} people={people} pos={pos} scale={scale} acts={acts} cast={cast} t={t} cam={cam} lit={lit} clock={clock} shake={shake} things={things} />
      )}
      <AbsoluteFill style={{boxShadow: 'inset 0 0 240px rgba(0,0,0,0.55)', pointerEvents: 'none'}} />
      {beat.phone?.kind === 'notify' && <Notification from={beat.phone.from} text={beat.phone.text} t={st} />}
      {beat.phone?.kind === 'chat' && <Chat title={beat.phone.title} msgs={beat.phone.msgs} t={st} />}
      {beat.split && (
        <AbsoluteFill style={{background: `rgba(0,0,0,${0.55 * sk})`}}>
          {(['a', 'b'] as const).map((k, i) => (
            <div key={k} style={{position: 'absolute', top: 600, height: 700, width: 520, left: i ? 550 : 10, transform: `translateX(${(1 - sk) * (i ? 600 : -600)}px)`, background: i ? '#e2554d' : '#2f6fe4', borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, boxSizing: 'border-box'}}>
              <div style={{fontFamily: sans, fontWeight: 700, fontSize: 60, lineHeight: 1.15, color: '#fff', textAlign: 'center'}}>{beat.split![k]}</div>
            </div>
          ))}
          <div style={{position: 'absolute', top: 900, left: 480, width: 120, height: 120, borderRadius: 60, background: '#fff', opacity: sk, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontWeight: 700, fontSize: 44, color: '#111'}}>or</div>
        </AbsoluteFill>
      )}
      {beat.caption && !beat.sides && <Caption key={idx} text={beat.caption} t={st} instant={idx === 0} />}
      {beat.caption && beat.sides && <Caption key={idx} text={beat.caption} t={st} top={226} size={46} instant={idx === 0} />}
      {timer != null && (
        <div style={{position: 'absolute', top: beat.split ? 1340 : 470, right: beat.split ? 400 : 60, width: 280, textAlign: 'center', fontFamily: sans, fontWeight: 700, fontSize: 76, color: timer <= 5 ? '#ff5a4e' : '#fff', background: 'rgba(0,0,0,0.6)', borderRadius: 24, padding: '6px 0', transform: `scale(${1 + 0.06 * Math.max(0, 1 - ((t * 1) % 1) * 4)})`}}>
          0:{String(timer).padStart(2, '0')}
        </div>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', bottom: 440, left: 0, right: 0, textAlign: 'center', fontFamily: sans, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.8)', textShadow: '0 0 8px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)'}}>dramatised</div>
    </AbsoluteFill>
  );
};
