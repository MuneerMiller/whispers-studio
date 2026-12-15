// Render one planned post to work/<code>.mp4 (+ work/<code>.txt caption).
//   node scripts/render.mjs ig-prm-01
// Reads plan/queue.json. Music is generated fresh (procedural, no licences needed) and deleted after the render.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { saidT } from '../remotion/src/said-timing.mjs';

const code = process.argv[2];
// QUEUE=plan/samples/whisper-files.json renders a sample kept outside the live queue (nothing there is ever posted).
const QUEUE = process.env.QUEUE || 'plan/queue.json';
const queue = JSON.parse(fs.readFileSync(QUEUE, 'utf8'));
const post = queue.find((p) => p.code === code);
if (!post) throw new Error(`No post ${code} in ${QUEUE}`);

const findChrome = () => {
  const root = '/opt/pw-browsers';
  if (!fs.existsSync(root)) return null;
  for (const d of fs.readdirSync(root).filter((d) => d.startsWith('chromium-')).sort().reverse()) {
    const p = path.join(root, d, 'chrome-linux64', 'chrome');
    if (fs.existsSync(p)) return p;
  }
  return null;
};

fs.mkdirSync('work', { recursive: true });
const chrome0 = findChrome();

if (post.composition === 'BingoCard') {
  const out = path.resolve('work', `${code}.jpg`);
  const args = ['remotion', 'still', 'src/index.ts', 'BingoCard', out, '--frame=0', '--image-format=jpeg', '--jpeg-quality=92', `--props=${JSON.stringify(post.props)}`, '--log=error'];
  if (chrome0) args.push(`--browser-executable=${chrome0}`);
  execFileSync('npx', args, { cwd: 'remotion', stdio: 'inherit' });
  fs.writeFileSync(path.join('work', `${code}.txt`), post.caption);
  // As a Reel: 9:16 frame, the card centred on ink, slow push-in, music bed. Image posts barely reach non-followers.
  const bed = path.resolve('work', `${code}.bed.wav`);
  execFileSync('python3', ['audio/mixgen.py', 'none', bed, '10', '2'], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-loop', '1', '-i', out, '-i', bed, '-t', '10',
    '-filter_complex', "[0]scale=1080:-2,pad=1080:1920:0:(1920-ih)/2:color=0x0a0d18,zoompan=z='min(1+on*0.0009,1.09)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=300:s=1080x1920:fps=30[v]",
    '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-c:a', 'aac', '-shortest', path.resolve('work', `${code}.mp4`)], { stdio: 'inherit' });
  fs.rmSync(out); fs.rmSync(bed);
  fs.writeFileSync(path.join('work', `${code}.cover`), '1500');
  console.log(`rendered work/${code}.mp4 (bingo reel)`);
  process.exit(0);
}

// Hand-drawn story films (films/<name>, engine from the MIT-licensed animation-studio plugin). The episode's
// words go into films/<name>/episode.js; the film draws and scores itself from them. Takes about 6 minutes.
const FILMS = { SecretsFilm: 'secrets', StoryFilm: 'story' };
if (FILMS[post.composition]) {
  const name = FILMS[post.composition], dir = path.resolve('films', name);
  fs.copyFileSync(path.resolve('films', 'shared', 'scenes.js'), path.join(dir, 'scenes.js')); // the detailed places
  fs.writeFileSync(path.join(dir, 'episode.js'), `(function(){const E=${JSON.stringify(post.props)};if(typeof module!=='undefined')module.exports=E;else globalThis.EPISODE=E;})();\n`);
  try {
    execFileSync('node', ['song.js'], { cwd: dir, stdio: 'inherit', env: { ...process.env, LUFS: '-14' } });
    execFileSync('node', ['engine/render.js', 'video'], { cwd: dir, stdio: 'inherit' });
    execFileSync('node', ['engine/render.js', 'mux'], { cwd: dir, stdio: 'inherit' });
    fs.copyFileSync(path.join(dir, 'out', `${name}.mp4`), path.resolve('work', `${code}.mp4`));
  } finally {
    fs.rmSync(path.join(dir, 'out'), { recursive: true, force: true });
    fs.rmSync(path.join(dir, 'episode.js'), { force: true });
  }
  fs.writeFileSync(path.join('work', `${code}.txt`), post.caption);
  fs.writeFileSync(path.join('work', `${code}.cover`), String(post.cover_seconds ? post.cover_seconds * 1000 : name === 'secrets' ? 29500 : 9000)); // a note close-up
  console.log(`rendered work/${code}.mp4 (film)`);
  process.exit(0);
}

// Carousels are stills, one JPEG per slide (Instagram only takes JPEG), into work/<code>/.
if (post.composition === 'MemeCarousel') {
  const dir = path.resolve('work', code);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const n = post.props.slides.length + 2;
  for (let i = 0; i < n; i++) {
    const args = ['remotion', 'still', 'src/index.ts', 'MemeCarousel', path.join(dir, `slide-${String(i + 1).padStart(2, '0')}.jpg`), `--frame=${i}`, '--image-format=jpeg', '--jpeg-quality=92', `--props=${JSON.stringify(post.props)}`, '--log=error'];
    if (chrome0) args.push(`--browser-executable=${chrome0}`);
    execFileSync('npx', args, { cwd: 'remotion', stdio: 'inherit' });
  }
  fs.writeFileSync(path.join('work', `${code}.txt`), post.caption);
  console.log(`rendered work/${code}/ (${n} slides)`);
  process.exit(0);
}
const audio = `bed-${code}.wav`;
const audioPath = path.join('remotion', 'public', audio);
// Chat stories: length comes from the messages (same timing as ChatReel.tsx).
const chatSeconds = (msgs) => { let t = 1.6; for (const m of msgs) { const at = t + (m.from === 'them' ? 0.9 : 0.35); t = at + Math.min(3.2, 0.9 + m.text.length * 0.045); } return t + 1.6; };
// Lengths for the other timed templates (same formulas as MoreReels.tsx, plus the 3.2s question card).
const P = post.props ?? {};
const lengths = {
  ChatReel: () => chatSeconds(P.messages),
  TierList: () => 1.3 + P.items.length * 1.25 + 0.6 + 1.6,
  NotesReel: () => P.lines.reduce((t, l) => t + 0.5 + l.length * 0.05, 1.2) + 1.2 + 1.6,
  SearchReel: () => 1.4 + P.query.length * 0.07 + 0.4 + P.suggestions.length * 0.55 + 1.8 + 1.6,
  SaidReel: () => saidT(P.lines).end,
  TwistReel: () => P.setup.reduce((t, l) => t + 1 + l.length * 0.05, 1.4) + 0.3 + 3.3 + 1.6 + P.ending.length * 0.045 + 1.6,
};
// Voice stories: narrate first (Kokoro TTS), then the video length follows the narration.
let voice = null;
if (post.composition === 'VoiceStory') {
  const story = path.join('work', `${code}.story.txt`);
  fs.writeFileSync(story, P.story);
  const vo = path.join('work', `${code}.vo.wav`), words = path.join('work', `${code}.words.json`);
  execFileSync('python3', ['audio/tts_story.py', story, vo, words], { stdio: 'inherit' });
  voice = JSON.parse(fs.readFileSync(words, 'utf8'));
  voice.vo = vo;
  lengths.VoiceStory = () => voice.duration + 3.4;
}
// Spoken hook (A/B test from 24 Nov): a TextReel with `props.voice: true` reads its hook aloud from the first
// frame (props.say, or the title), because the one narrated Reel kept far more viewers past second 1 than
// silent text. The video stays at least as long as planned and always leaves time to answer after the voice.
if (post.composition === 'TextReel' && P.voice) {
  const story = path.join('work', `${code}.story.txt`);
  fs.writeFileSync(story, String(P.say || P.title).replace(/[…]+$/, '...'));
  const vo = path.join('work', `${code}.vo.wav`), words = path.join('work', `${code}.words.json`);
  execFileSync('python3', ['audio/tts_story.py', story, vo, words], { stdio: 'inherit' });
  const spoken = JSON.parse(fs.readFileSync(words, 'utf8'));
  voice = { vo, duration: spoken.duration, textOnly: true };
  lengths.TextReel = () => Math.max(post.seconds ?? P.seconds ?? 8, spoken.duration + 4);
}
// Whisper Files: the length follows the words at reading pace (remotion/src/file-timing.mjs), never a typed number.
if (post.composition === 'TextReel' && P.layout === 'file') {
  const { fileTiming } = await import('../remotion/src/file-timing.mjs');
  lengths.TextReel = () => fileTiming(P).end;
}
if (post.composition === 'SceneReel') {
  const { sceneSeconds, sceneTiming, beatLength } = await import('../remotion/src/scene-timing.mjs');
  // Voiced scene reels (props.voice: true, the voice arm of the Your Move test): each beat's caption is spoken
  // during its own beat (free local Kokoro voice). A beat lasts long enough to read AND to hear it.
  if (P.voice) {
    try { execFileSync('python3', ['-c', 'import kokoro_onnx'], { stdio: 'ignore' }); }
    catch { execFileSync('python3', ['-m', 'pip', 'install', '--break-system-packages', '-q', '-r', 'audio/requirements.txt'], { stdio: 'inherit' }); }
    const said = (b) => [b.caption, ...(b.sides ? ['a', 'b'].filter((k) => b.sides.active === k || b.sides.active === 'both').map((k) => b.sides[k]?.caption) : [])].filter(Boolean).join(' ');
    const spec = path.join('work', `${code}.story.txt`), vo = path.join('work', `${code}.vo.wav`), meta = path.join('work', `${code}.words.json`);
    fs.writeFileSync(spec, JSON.stringify({ texts: P.beats.map(said), starts: null, voice: P.voiceName }));
    execFileSync('python3', ['audio/tts_beats.py', spec, vo, meta], { stdio: 'inherit' });
    const { durs } = JSON.parse(fs.readFileSync(meta, 'utf8'));
    P.beats.forEach((b, i) => { if (durs[i]) b.dur = Math.max(beatLength(b), durs[i] + 0.7); });
    const st = sceneTiming(P);
    fs.writeFileSync(spec, JSON.stringify({ texts: P.beats.map(said), starts: st.tl.map((e) => e.at), total: st.end, voice: P.voiceName }));
    execFileSync('python3', ['audio/tts_beats.py', spec, vo, meta], { stdio: 'inherit' });
    voice = { vo, duration: st.end, textOnly: true };
  }
  lengths.SceneReel = () => sceneSeconds(P);
}
if (post.composition === 'ThreadReel') {
  const { threadSeconds } = await import('../remotion/src/thread-timing.mjs');
  lengths.ThreadReel = () => threadSeconds(P);
}
if (post.composition === 'StoryboardReel') {
  const { totalSeconds } = await import('../remotion/src/storyboard-timing.mjs');
  lengths.StoryboardReel = () => totalSeconds(P.scenes);
}
const seconds = lengths[post.composition] ? Math.ceil(lengths[post.composition]()) : (post.seconds ?? 8);
// Scheduled runs start on a fresh machine: install the music generator's packages if they're missing.
try { execFileSync('python3', ['-c', 'import numpy, scipy, soundfile'], { stdio: 'ignore' }); }
catch { execFileSync('python3', ['-m', 'pip', 'install', '--break-system-packages', '-q', '-r', 'audio/requirements.txt'], { stdio: 'inherit' }); }
// A score written for this quote (props.music: mood, turn, ending), timed to the words fading in. Voiced posts keep mixgen.
// 6 Dec test: props.music.style "old" plays the 28-30 Nov bed (mixgen), the best numbers so far
// Series episodes (15 Dec, Muneer: "what is that mundane music? remove that and add better music"): a score written
// around this video's twist: it builds through the setup, goes silent just before the twist and hits on it.
const STORY = ['ThreadReel', 'SceneReel'];
if (STORY.includes(post.composition)) {
  let twistAt = null;
  const tw = String(post.twist ?? '').trim();
  if (post.composition === 'ThreadReel') {
    const { threadTiming } = await import('../remotion/src/thread-timing.mjs');
    const { tl } = threadTiming(P); const i = (P.items ?? []).findIndex((it) => tw && String(it.text ?? it.draft ?? '').includes(tw));
    if (i >= 0) twistAt = tl[i].at ?? tl[i].typeStart;
  } else {
    const { sceneTiming } = await import('../remotion/src/scene-timing.mjs');
    const { tl } = sceneTiming(P); const txt = (b) => [b.caption, b.phone?.text, b.split?.a, b.split?.b, b.sides?.a?.caption, b.sides?.b?.caption].filter(Boolean).join(' ');
    const i = (P.beats ?? []).findIndex((b) => tw && txt(b).includes(tw));
    if (i >= 0) twistAt = tl[i].at + (P.beats[i].phone ? 0.3 : 0);
  }
  const DEFAULT_MOOD = { 'Wrong Chat': 'comedy', 'The Group Chat': 'comedy', Unsent: 'tender', 'Your Move': 'suspense', 'Two Sides': 'suspense', Aftermath: 'suspense', 'The Building': 'tender', 'Small Mercies': 'tender' };
  const spec = path.join('work', `${code}.music.json`);
  fs.writeFileSync(spec, JSON.stringify({ seconds, twist_at: twistAt, mood: P.music?.mood ?? DEFAULT_MOOD[post.series] ?? 'suspense', seed: P.seed ?? 1 }));
  execFileSync('node', ['audio/story_score.js', spec, audioPath], { stdio: 'inherit' });
  fs.rmSync(spec, { force: true });
  // a voiced episode: the music dips under the voice
  if (voice?.vo) {
    const tmp = audioPath.replace(/\.wav$/, '.mix.wav');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', audioPath, '-i', voice.vo, '-filter_complex',
      '[1:a]aresample=48000,asplit=2[vo][key];[0:a][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[bed];[bed][vo]amix=inputs=2:normalize=0:weights=0.8 1.25,loudnorm=I=-15:TP=-1.5[out]',
      '-map', '[out]', '-ar', '48000', '-ac', '2', tmp]);
    fs.renameSync(tmp, audioPath);
  }
} else if (P.music && !voice && P.music.style !== 'old' && process.env.MUSIC !== 'old') {
  // Default since 1 Dec: the held, slowed "wash" sound (audio/wash_score.js), in two versions on trial for a week:
  // props.music.style "wash" or "wash-piano". "solo" keeps the 30 Nov solo piano/guitar (audio/quote_score.js).
  const style = process.env.MUSIC || P.music.style || 'wash';
  if (!P.music.style) P.music.style = style;
  const spec = path.join('work', `${code}.music.json`);
  fs.writeFileSync(spec, JSON.stringify({ seconds, words: String(P.title ?? P.hook ?? '').split(' ').filter(Boolean), music: { seed: P.seed ?? 1, ...P.music, style } }));
  const scorer = style === 'solo' ? 'audio/quote_score.js' : 'audio/wash_score.js';
  execFileSync('node', [scorer, spec, audioPath], { stdio: 'inherit' });
  fs.rmSync(spec, { force: true });
} else if (!voice) {
  // 15 Dec (Muneer: "what is that mundane music? remove that"): the looping electric-piano bed (mixgen "old") is retired.
  // Every other post gets a story score in the mood of its music tag, landing its hit where the post turns.
  const MOOD = { uneasy: 'suspense', bold: 'suspense', awkward: 'comedy', relatable: 'comedy', tender: 'tender', ache: 'tender', lonely: 'tender', nostalgic: 'tender', hopeful: 'tender', longing: 'tender' };
  const spec = path.join('work', `${code}.music.json`);
  fs.writeFileSync(spec, JSON.stringify({ seconds, twist_at: P.music?.turn_at ?? Math.max(2, seconds * 0.7), mood: MOOD[P.music?.mood] ?? 'tender', seed: P.seed ?? 1 }));
  execFileSync('node', ['audio/story_score.js', spec, audioPath], { stdio: 'inherit' });
  fs.rmSync(spec, { force: true });
} else execFileSync('python3', ['audio/mixgen.py', voice.vo, audioPath, String(seconds), String(post.props?.seed ?? 1)], { stdio: 'inherit' });
// Scene reels: a whoosh on a change of place, a pop for a phone, a boom on a shock, ticks for a countdown.
if (post.composition === 'SceneReel') {
  const { sceneTiming } = await import('../remotion/src/scene-timing.mjs');
  const cuesFile = path.join('work', `${code}.cues.json`);
  fs.writeFileSync(cuesFile, JSON.stringify(sceneTiming(P).cues));
  execFileSync('python3', ['audio/sfx.py', audioPath, cuesFile, audioPath], { stdio: 'inherit' });
  fs.rmSync(cuesFile);
}
// Chat threads: a soft pop for every message and key taps while a draft is typed or deleted.
if (post.composition === 'ThreadReel') {
  const { threadTiming } = await import('../remotion/src/thread-timing.mjs');
  const cuesFile = path.join('work', `${code}.cues.json`);
  fs.writeFileSync(cuesFile, JSON.stringify(threadTiming(P).cues));
  execFileSync('python3', ['audio/sfx.py', audioPath, cuesFile, audioPath], { stdio: 'inherit' });
  fs.rmSync(cuesFile);
}
// Storyboards get sound effects on every cut and hit, timed from the same timeline the picture uses.
if (post.composition === 'StoryboardReel') {
  const { soundCues } = await import('../remotion/src/storyboard-timing.mjs');
  const cuesFile = path.join('work', `${code}.cues.json`);
  fs.writeFileSync(cuesFile, JSON.stringify(soundCues(P.scenes)));
  execFileSync('python3', ['audio/sfx.py', audioPath, cuesFile, audioPath], { stdio: 'inherit' });
  fs.rmSync(cuesFile);
}

const out = path.resolve('work', `${code}.mp4`);
const args = ['remotion', 'render', 'src/index.ts', post.composition, out, `--props=${JSON.stringify({ ...post.props, ...(voice && !voice.textOnly ? { words: voice.words, duration: voice.duration, story: undefined } : {}), ...(voice?.textOnly ? { seconds } : {}), audio })}`, '--log=error'];
const chrome = findChrome();
if (chrome) args.push(`--browser-executable=${chrome}`);
try {
  execFileSync('npx', args, { cwd: 'remotion', stdio: 'inherit' });
} finally {
  fs.rmSync(audioPath, { force: true });
  for (const f of fs.readdirSync('work')) if (f.startsWith(`${code}.`) && /\.(story\.txt|vo\.wav|words\.json)$/.test(f)) fs.rmSync(path.join('work', f));
}
fs.writeFileSync(path.join('work', `${code}.txt`), post.caption);
// Cover frame: when everything is on screen (just after the call to action appears), unless the plan says otherwise.
const cover = post.cover_seconds ?? (P.layout === 'file' || ['ThreadReel', 'SceneReel'].includes(post.composition) ? 1 : Math.max(1, seconds - 1.5)); // a Whisper File's cover is its hook, not its ending
fs.writeFileSync(path.join('work', `${code}.cover`), String(Math.round(cover * 1000)));
console.log(`rendered work/${code}.mp4`);
