// node --test scripts/test   (Node's built-in test runner; no extra packages)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileTiming, VARIANTS, MAX_WPS, countWords } from '../../remotion/src/file-timing.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SAMPLES = JSON.parse(fs.readFileSync(path.join(ROOT, 'plan/samples/whisper-files.json'), 'utf8'));

function validate(entries) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wf-')), 'q.json');
  fs.writeFileSync(f, JSON.stringify(entries));
  try { return { ok: true, out: execFileSync('node', ['scripts/validate-queue.mjs', f], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' }) }; }
  catch (e) { return { ok: false, out: String(e.stderr) }; }
}
const clone = (o) => JSON.parse(JSON.stringify(o));
const sample = (variant) => clone(SAMPLES.find((s) => s.props.variant === variant));

test('readable variants never go faster than the reading-speed limit', () => {
  for (const s of SAMPLES.filter((x) => x.props.variant !== 'dense')) {
    const t = fileTiming(s.props);
    for (const b of t.beats) assert.ok(b.words / (b.end - b.at) <= MAX_WPS, `${s.code} ${b.kind}`);
    assert.ok(t.end <= VARIANTS[s.props.variant].max);
  }
});

test('dense is the fixed 13 s comparison arm', () => {
  const t = fileTiming(sample('dense').props);
  assert.equal(t.end, 13);
  assert.equal(t.beats.length, 1);
});

test('story words count pages and ending, not the headline', () => {
  const p = sample('short').props;
  assert.equal(fileTiming(p).storyWords, p.pages.reduce((n, x) => n + countWords(x), 0) + countWords(p.ending));
});

test('the three samples pass the validator', () => {
  const r = validate(SAMPLES);
  assert.ok(r.ok, r.out);
});

const bad = [
  ['wrong account', (e) => { e.account = 'brand'; e.code = 'igb-wf-09'; }, /belong to @whispers_anon/],
  ['wrong format name', (e) => { e.format = 'Thought'; }, /format must be "Whisper Files"/],
  ['narrated is not approved', (e) => { e.props.variant = 'narrated'; }, /variant must be one of/],
  ['real source before launch', (e) => { e.props.source = 'real'; }, /source must be "dramatised"/],
  ['missing turn', (e) => { delete e.props.turn; }, /turn missing/],
  ['turn not in the story', (e) => { e.props.turn = 'Something that never happens.'; }, /quoted exactly/],
  ['missing ending', (e) => { e.props.ending = ''; }, /ending missing/],
  ['too many words for short', (e) => { e.props.pages[0] += ' and then a lot more happened that nobody expected at all, which went on for quite a while longer than anyone thought.'; }, /stories are 40-60 words/],
  ['empty page', (e) => { e.props.pages = ['']; }, /page is empty/],
  ['caption without the label', (e) => { e.caption = e.caption.replace(/^Dramatised story\. /, ''); }, /Dramatised story/],
  ['voice on', (e) => { e.props.voice = true; }, /no voice/],
  ['experiment arm mismatch', (e) => { e.experiment.arm = 'paged'; }, /must match the Whisper File's variant/],
  ['bad experiment role', (e) => { e.experiment.role = 'winner'; }, /experiment.role/],
];
for (const [name, mutate, expect] of bad) {
  test(`validator rejects: ${name}`, () => {
    const e = sample('short'); mutate(e);
    const r = validate([e]);
    assert.equal(r.ok, false, `accepted: ${name}`);
    assert.match(r.out, expect);
  });
}

test('paged with too few pages is rejected', () => {
  const e = sample('paged'); e.props.pages = [e.props.pages.join(' ')];
  const r = validate([e]);
  assert.equal(r.ok, false);
  assert.match(r.out, /needs 3-4 page/);
});
