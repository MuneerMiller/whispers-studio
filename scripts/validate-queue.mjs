// Check plan/queue.json before saving it. Exits 1 with the problems listed.  node scripts/validate-queue.mjs [file]
// (another file, e.g. plan/samples/whisper-files.json, can be checked the same way)
import fs from 'node:fs';
import { fileTiming, countWords, VARIANTS, MAX_WPS } from '../remotion/src/file-timing.mjs';
const q = JSON.parse(fs.readFileSync(process.argv[2] ?? 'plan/queue.json', 'utf8'));
const LAYOUTS = ['question', 'finish', 'choice', 'rank', 'flag', 'scale', 'whisper', 'list', 'file'];
// codes already on Instagram (rules added later don't apply to them)
const POSTED = new Set((fs.existsSync('log/posts.jsonl') ? fs.readFileSync('log/posts.jsonl', 'utf8').split('\n') : []).filter(Boolean).map((l) => { try { return JSON.parse(l).code; } catch { return null; } }));
const BGS = ['plain', 'gradient', 'ring', 'drop', 'spiro'];
const BANNED = [/link in bio/i, /download (the|our) app/i, /whisper #\d/i, /#southafrica/i];
const norm = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 80);
const problems = [];

// Whisper Files (TextReel layout "file", approved 13 Dec): a complete dramatised story with a hook (title),
// development (pages), a turning point (turn, quoted from the pages) and an ending, readable at its variant's pace.
function checkWhisperFile(p, where) {
  const out = [], pr = p.props ?? {}, v = VARIANTS[pr.variant];
  if (p.account !== 'stories') out.push(`${where}: Whisper Files belong to @whispers_anon (account "stories")`);
  if (p.format !== 'Whisper Files') out.push(`${where}: format must be "Whisper Files"`);
  if (!v) { out.push(`${where}: variant must be one of ${Object.keys(VARIANTS)} (narrated is not approved yet)`); return out; }
  if (pr.source !== 'dramatised') out.push(`${where}: source must be "dramatised" (real whispers can't exist before launch, and need consent after it)`);
  if (pr.bg !== 'plain') out.push(`${where}: Whisper Files use bg "plain"`);
  if (pr.voice) out.push(`${where}: no voice on Whisper Files (narration is not approved)`);
  const pages = Array.isArray(pr.pages) ? pr.pages : [];
  if (pages.length < v.pages[0] || pages.length > v.pages[1]) out.push(`${where}: ${pr.variant} needs ${v.pages[0] === v.pages[1] ? v.pages[0] : `${v.pages[0]}-${v.pages[1]}`} page(s) of story, got ${pages.length}`);
  if (pages.some((x) => typeof x !== 'string' || !x.trim())) out.push(`${where}: a page is empty or not text`);
  if (pr.variant !== 'dense' && pages.some((x) => String(x).length > 330)) out.push(`${where}: a page is over 330 characters (it won't fit the screen at a readable size); split it`);
  if (typeof pr.ending !== 'string' || !pr.ending.trim() || pr.ending.length > 120) out.push(`${where}: ending missing or over 120 characters (the last line must be an act, not a moral)`);
  if (typeof pr.turn !== 'string' || !pr.turn.trim()) out.push(`${where}: turn missing: quote the sentence where the story turns`);
  else if (!pages.join(' ').includes(pr.turn.trim())) out.push(`${where}: turn must be quoted exactly from the pages`);
  if (pages.length && pr.turn && pages[0].includes(pr.turn.trim()) && pages.length > 1) out.push(`${where}: the turn comes on page 1; it should come after the setup`);
  const tm = fileTiming(pr), [lo, hi] = v.words;
  if (tm.storyWords < lo || tm.storyWords > hi) out.push(`${where}: ${pr.variant} stories are ${lo}-${hi} words (pages + ending), this one is ${tm.storyWords}`);
  if (tm.end > v.max) out.push(`${where}: ${pr.variant} runs ${tm.end.toFixed(1)} s, over its ${v.max} s limit; shorten the story`);
  if (pr.variant !== 'dense') for (const b of tm.beats) {
    const wps = b.words / (b.end - b.at);
    if (wps > MAX_WPS) out.push(`${where}: a ${b.kind} reads at ${wps.toFixed(1)} words/s, over ${MAX_WPS}`);
  }
  if (!/^dramatised story\./i.test(String(p.caption ?? '').trim())) out.push(`${where}: a Whisper File caption starts with "Dramatised story."`);
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify([pr.title, pages, pr.ending]))) out.push(`${where}: no emoji in the video text`);
  if (pr.title && countWords(pr.title) > 20) out.push(`${where}: the headline is over 20 words; the hook must read at a glance`);
  return out;
}
const codes = new Set(), starts = new Map();
for (const p of q) {
  const where = p.code ?? '(no code)';
  if (!/^igb?-[a-z]+-\d{2,3}$/.test(p.code ?? '')) problems.push(`${where}: code must look like ig-xxx-01 (stories) or igb-xxx-01 (brand)`);
  if (codes.has(p.code)) problems.push(`${where}: duplicate code`); codes.add(p.code);
  if (!['stories', 'brand'].includes(p.account)) problems.push(`${where}: account must be stories or brand`);
  if ((p.account === 'brand') !== p.code?.startsWith('igb-')) problems.push(`${where}: brand codes start igb-, stories codes start ig-`);
  if (p.composition === 'TextReel') {
    const pr = p.props ?? {};
    if (!LAYOUTS.includes(pr.layout)) problems.push(`${where}: layout must be one of ${LAYOUTS}`);
    if (!BGS.includes(pr.bg)) problems.push(`${where}: bg must be one of ${BGS}`);
    if (!pr.title || pr.title.length > 90) problems.push(`${where}: title missing or over 90 characters`);
    if (!pr.cta || pr.cta.length > 34) problems.push(`${where}: cta missing or over 34 characters`);
    if (pr.layout === 'list' && (!(pr.items?.length >= 8 && pr.items.length <= 16) || pr.items.some((i) => i.length > 38))) problems.push(`${where}: list needs 8-16 items, each up to 38 characters`);
    if (pr.layout === 'choice' && (pr.items?.length !== 2 || pr.items.some((i) => i.length > 60))) problems.push(`${where}: choice needs exactly 2 items, each up to 60 characters`);
    if (pr.layout === 'rank' && (!(pr.items?.length >= 3 && pr.items.length <= 5) || pr.items.some((i) => i.length > 55))) problems.push(`${where}: rank needs 3-5 items, each up to 55 characters`);
    // The still gradient lost 80% of viewers in the first seconds (18 Nov 2026 numbers); moving backgrounds held them far better.
    if (pr.bg === 'gradient') problems.push(`${where}: don't use the still gradient background; use plain`);
    if (pr.layout === 'file') problems.push(...checkWhisperFile(p, where));
    if (['drop', 'spiro'].includes(pr.bg) && !POSTED.has(p.code)) problems.push(`${where}: no ball/ring/spiro animations behind the text (Muneer, 30 Nov); use plain`);
  }
  if (p.composition === 'MemeCarousel') {
    const pr = p.props ?? {};
    if (!pr.hook || pr.hook.length > 70) problems.push(`${where}: hook missing or over 70 characters`);
    if (!(pr.slides?.length >= 3 && pr.slides.length <= 8) || pr.slides.some((x) => x.length > 140)) problems.push(`${where}: 3-8 slides, each up to 140 characters`);
    if (!pr.question || pr.question.length > 80) problems.push(`${where}: question missing or over 80 characters`);
  }
  if (p.composition === 'ChatReel') {
    const pr = p.props ?? {};
    if (!pr.hook || pr.hook.length > 60) problems.push(`${where}: hook missing or over 60 characters`);
    if (!(pr.messages?.length >= 4 && pr.messages.length <= 12) || pr.messages.some((m) => !['me', 'them'].includes(m.from) || !m.text || m.text.length > 90)) problems.push(`${where}: 4-12 messages, from me/them, each up to 90 characters`);
    if (!/dramatised story/i.test(p.caption ?? '')) problems.push(`${where}: chat stories must say "Dramatised story" in the caption`);
    if (/\p{Extended_Pictographic}/u.test(JSON.stringify(pr))) problems.push(`${where}: no emoji inside the video text (they don't render); use them in the caption only`);
  }
  const FICTION = ['ChatReel', 'NotesReel', 'TwistReel', 'VoiceStory', 'SecretsFilm', 'StoryFilm', 'SaidReel', 'LockReel', 'CensorReel', 'ReceiptReel'];
  const storyLayout = ['whisper', 'file'].includes(p.props?.layout);
  if ((FICTION.includes(p.composition) || p.props?.tag || storyLayout) && !/dramatised story/i.test(p.caption ?? '')) problems.push(`${where}: fiction formats must say "Dramatised story." in the caption`);
  if (!FICTION.includes(p.composition) && !p.props?.tag && !storyLayout && /dramatised/i.test(p.caption ?? '')) problems.push(`${where}: only chat stories are dramatised; prompt posts must not invent stories`);
  // `experiment` (13 Dec): the structured tag the readout uses. Older entries carry `exp` (a trend-topic string from
  // 7 Dec) and `ab` (a look or sprint arm); those stay as they are.
  if (p.experiment !== undefined) {
    const e = p.experiment ?? {};
    if (typeof e.name !== 'string' || !/^[a-z0-9-]{3,40}$/.test(e.name)) problems.push(`${where}: experiment.name must be a short slug like "wf-stage-a"`);
    if (typeof e.arm !== 'string' || !/^[a-z0-9-]{2,30}$/.test(e.arm)) problems.push(`${where}: experiment.arm must be a short slug like "short" or "control"`);
    if (!['test', 'control'].includes(e.role)) problems.push(`${where}: experiment.role must be "test" or "control"`);
    if (e.role === 'test' && p.props?.layout === 'file' && e.arm !== p.props?.variant) problems.push(`${where}: experiment.arm must match the Whisper File's variant (${p.props?.variant})`);
  }
  const pr2 = p.props ?? {};
  if (p.composition === 'SecretsFilm') {
    const e = pr2, CASTS = ['driver', 'neighbour', 'friend', 'teacher', 'boss', 'barista', 'coach', 'nurse', 'cousin', 'classmate', 'stranger'], HOME = ['mom', 'dad', 'grandma', 'grandpa', 'sister', 'brother', 'partner', 'roommate', 'friend', 'colleague', 'boss'], PLACES = ['city', 'holiday', 'work'], TONES = ['tender', 'funny', 'sad', 'creepy', 'twist', 'guilty'], REACTS = ['smile', 'laugh', 'cry', 'shock', 'stare'], BGS = ['bus', 'car', 'park', 'street', 'office', 'cafe', 'classroom', 'beach'], MOODS = ['calm', 'nervous', 'shy', 'sad', 'proud'];
    const long = (s, n) => typeof s !== 'string' || !s.trim() || s.length > n;
    if (long(e.hook, 80) || long(e.you, 60) || long(e.ask, 40)) problems.push(`${where}: film needs hook (<=80), you (<=60) and ask (<=40)`);
    if (!Array.isArray(e.street) || e.street.length !== 3 || e.street.some((s) => long(s, 36))) problems.push(`${where}: film needs 3 street notes, each up to 36 characters`);
    if (!Array.isArray(e.people) || e.people.length !== 3 || e.people.some((x) => long(x.label, 32) || long(x.note, 48) || !CASTS.includes(x.cast) || !BGS.includes(x.bg) || !MOODS.includes(x.mood))) problems.push(`${where}: film needs 3 people with label (<=32), note (<=48), cast in ${CASTS}, bg in ${BGS}, mood in ${MOODS}`);
    const rv = e.reveal ?? {};
    if (e.place && !PLACES.includes(e.place)) problems.push(`${where}: place must be one of ${PLACES}`);
    if (!TONES.includes(e.tone)) problems.push(`${where}: film needs a tone: ${TONES}`);
    if (rv.react && !REACTS.includes(rv.react)) problems.push(`${where}: reveal.react must be one of ${REACTS}`);
    if (!HOME.includes(rv.cast) || long(rv.setup, 40) || long(rv.note, 72) || long(rv.after, 45) || long(rv.look, 45)) problems.push(`${where}: film reveal needs cast in ${HOME}, setup (<=40), note (<=72), after (<=45), look (<=45)`);
  }
  // every new post with a music bed gets its own score (Muneer, 30 Nov)
  if (['TextReel', 'TierList', 'ChatReel', 'TwistReel', 'SaidReel'].includes(p.composition) && !pr2.voice && !POSTED.has(p.code)) {
    const MOODS = ['tender', 'ache', 'lonely', 'nostalgic', 'hopeful', 'relatable', 'awkward', 'uneasy', 'longing', 'bold'];
    const mu = pr2.music ?? {};
    if (!MOODS.includes(mu.mood)) problems.push(`${where}: needs props.music.mood, one of ${MOODS} (see RUN.md "Music")`);
    if (mu.ending && !['resolve', 'hang'].includes(mu.ending)) problems.push(`${where}: music.ending is "resolve" or "hang"`);
  }
  if (!POSTED.has(p.code) && ['TwistReel', 'TierList'].includes(p.composition)) problems.push(`${where}: no new ${p.composition} (Muneer, 30 Nov: no Guess the ending; tier lists became SaidReel)`);
  if (p.composition === 'SaidReel') {
    const e = pr2, long = (s, n) => typeof s !== 'string' || !s.trim() || s.length > n;
    if (long(e.label, 60)) problems.push(`${where}: SaidReel needs a label (who says it, up to 60 characters)`);
    if (!Array.isArray(e.lines) || e.lines.length < 3 || e.lines.length > 6 || e.lines.some((l) => long(l, 40))) problems.push(`${where}: SaidReel needs 3-6 ordinary lines, each up to 40 characters`);
    if (long(e.last, 80)) problems.push(`${where}: SaidReel needs the last line (the one that cuts), up to 80 characters`);
  }
  if (p.composition === 'StoryFilm') {
    const e = pr2, TONES = ['tender', 'funny', 'sad', 'creepy', 'twist', 'guilty', 'mystery'], PLACES = ['street', 'home', 'kitchen', 'bedroom', 'door', 'office', 'cafe', 'park', 'beach', 'sunset', 'classroom', 'bus'];
    const WHO = ['you', 'a', 'b', 'c', 'driver', 'neighbour', 'friend', 'teacher', 'boss', 'barista', 'coach', 'nurse', 'cousin', 'classmate', 'stranger', 'mom', 'dad', 'grandma', 'grandpa', 'sister', 'brother', 'partner', 'roommate', 'colleague', 'neighbour_old'];
    const FACES = ['calm', 'happy', 'laugh', 'nervous', 'scared', 'sad', 'shock', 'suspicious', 'shy'];
    const B = e.beats ?? [];
    if (!TONES.includes(e.tone)) problems.push(`${where}: story needs a tone: ${TONES}`);
    if (!p.series || !(p.part >= 1 && p.part <= 4)) problems.push(`${where}: story needs "series" (name) and "part" (1-4)`);
    if (!(B.length >= 6 && B.length <= 12)) problems.push(`${where}: story needs 6-12 beats`);
    if (B[0]?.kind !== 'scene' || !B[0]?.caption) problems.push(`${where}: the first beat must be a scene with a caption (the hook on frame 0)`);
    if (B[B.length - 1]?.kind !== 'card') problems.push(`${where}: the last beat must be a card (the cliffhanger, or the ending in part 4)`);
    B.forEach((b, i) => {
      const at = `${where} beat ${i + 1}`;
      if (!['scene', 'note', 'card'].includes(b.kind)) problems.push(`${at}: kind must be scene, note or card`);
      if (b.kind === 'scene' && !PLACES.includes(b.place)) problems.push(`${at}: place must be one of ${PLACES}`);
      if (b.caption && b.caption.length > 70) problems.push(`${at}: caption over 70 characters`);
      if (b.kind === 'note' && (!b.text || b.text.length > 90)) problems.push(`${at}: note text missing or over 90 characters`);
      if (b.kind === 'card' && (!b.text || b.text.length > 80)) problems.push(`${at}: card text missing or over 80 characters`);
      if (b.paper && (!b.paper.text || b.paper.text.length > 64)) problems.push(`${at}: taped note over 64 characters`);
      if ((b.cast ?? []).some((c) => !WHO.includes(c.who) || (c.mood && !FACES.includes(c.mood)))) problems.push(`${at}: cast who must be in ${WHO}, mood in ${FACES}`);
      if ((b.cast ?? []).length > 2) problems.push(`${at}: at most 2 people in a scene`);
      if (b.dur && (b.dur < 2.5 || b.dur > 6)) problems.push(`${at}: dur between 2.5 and 6 seconds`);
    });
  }
  if (p.composition === 'TierList' && (!(pr2.items?.length >= 4 && pr2.items.length <= 8) || pr2.items.some((x) => !'SABCD'.includes(x.tier) || x.text.length > 40))) problems.push(`${where}: tier list needs 4-8 items, tier S/A/B/C/D, each up to 40 characters`);
  if (p.composition === 'NotesReel' && (!(pr2.lines?.length >= 3 && pr2.lines.length <= 7) || pr2.lines.some((x) => x.length > 70))) problems.push(`${where}: notes need 3-7 lines, each up to 70 characters`);
  if (p.composition === 'SearchReel' && (!pr2.query || pr2.query.length > 22 || !(pr2.suggestions?.length >= 3 && pr2.suggestions.length <= 5) || pr2.suggestions.some((x) => (pr2.query + x).length > 46))) problems.push(`${where}: search needs a query up to 22 characters and 3-5 suggestions; query+suggestion up to 46 characters`);
  if (p.composition === 'TwistReel' && (!(pr2.setup?.length >= 2 && pr2.setup.length <= 4) || pr2.setup.some((x) => x.length > 70) || !pr2.ending || pr2.ending.length > 110)) problems.push(`${where}: twist needs 2-4 setup lines up to 70 characters and an ending up to 110`);
  if (p.composition === 'VoiceStory' && (!pr2.story || pr2.story.split(/\s+/).length < 40 || pr2.story.split(/\s+/).length > 110)) problems.push(`${where}: voice story needs 40-110 words`);
  if (p.composition === 'BingoCard' && (pr2.cells?.length !== 24 || pr2.cells.some((x) => x.length > 40))) problems.push(`${where}: bingo needs exactly 24 cells, each up to 40 characters`);
  if (p.composition === 'StoryboardReel') {
    const sc = p.props?.scenes ?? [];
    const TYPES = ['slam', 'type', 'chat', 'emoji', 'versus', 'redact', 'list', 'glitch', 'zoom', 'question', 'clock', 'meme'];
    if (sc.length < 2 || sc.length > 8) problems.push(`${where}: storyboard needs 2-8 scenes`);
    if (sc.some((x) => !TYPES.includes(x.type))) problems.push(`${where}: scene type must be one of ${TYPES}`);
    if (sc.some((x) => (x.text ?? '').length > 90 || (x.items ?? []).some((i) => i.length > 55))) problems.push(`${where}: scene text up to 90 characters, list items up to 55`);
    if (sc.some((x) => /\p{Extended_Pictographic}/u.test(`${x.text ?? ''}${x.sub ?? ''}${(x.items ?? []).join('')}`))) problems.push(`${where}: emoji only in an 'emoji' scene's emoji field (inline emoji don't render)`);
    if (sc.some((x) => x.type === 'clock' && !/^\d{2}:\d{2}$/.test(x.time ?? ''))) problems.push(`${where}: clock scenes need time like "02:47"`);
    if (sc.some((x) => x.type === 'meme' && (!x.me || !x.alsoMe || x.me.length > 60 || x.alsoMe.length > 60))) problems.push(`${where}: meme scenes need me and alsoMe, each up to 60 characters`);
    if (sc.at(-1)?.type !== 'question') problems.push(`${where}: a storyboard ends on a question scene`);
  }
  if (/\bwhispers?\b is a place|opening soon|follow to be first/i.test(p.caption ?? '')) problems.push(`${where}: no ad lines in captions; keep them organic`);
  if (!p.caption || p.caption.length > 2000) problems.push(`${where}: caption missing or too long`);
  // 3 Dec: captions are one quiet line, never a question or a call to comment, tag or send (Muneer, 30 Nov: not organic)
  if (!POSTED.has(p.code) && (/\?|👇|\b(comment|tag (a|your|the|someone)|send (it|this) to|pick a side|say why|be honest|finish the sentence|drop (a|your)|let me know|tell (me|us))\b/i.test((p.caption ?? '').split('\n\n')[0]))) problems.push(`${where}: caption asks for engagement (a question or a call to comment/tag/send); write one quiet line instead`);
  if (!POSTED.has(p.code) && ['SaidReel', 'MemeCarousel'].includes(p.composition)) problems.push(`${where}: ${p.composition} is parked (3 Dec data review: weakest formats); write a Thought or another TextReel`);
  const k = norm(p.caption);
  if (starts.has(k)) problems.push(`${where}: caption starts the same as ${starts.get(k)} (first 80 characters must differ)`); else starts.set(k, p.code);
  const text = `${p.caption} ${JSON.stringify(p.props ?? {})}`;
  for (const b of BANNED) if (b.test(text)) problems.push(`${where}: contains banned text ${b} (see CLAUDE.md content rules)`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`queue ok: ${q.length} posts`);
