import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { threadTiming } from '../../remotion/src/thread-timing.mjs';
import { sceneTiming, beatLength } from '../../remotion/src/scene-timing.mjs';

test('thread: the first two messages are on screen at frame 0', () => {
  const { tl, start } = threadTiming({ mode: 'dm', items: [{ from: 'them', text: 'a b c' }, { from: 'them', text: 'd e f' }, { from: 'me', text: 'g' }] });
  assert.equal(start, 2);
  assert.equal(tl[0].at, 0); assert.equal(tl[1].at, 0); assert.ok(tl[2].at > 0);
});
test('thread: grey system lines do not count as messages', () => {
  const { start } = threadTiming({ mode: 'unsent', items: [{ system: 'x' }, { from: 'them', text: 'hi' }, { system: 'y' }, { draft: 'abc' }] });
  assert.equal(start, 3);
});
test('thread: a deleted draft never becomes a bubble; a sent one does', () => {
  const { tl } = threadTiming({ mode: 'unsent', items: [{ from: 'them', text: 'hi' }, { draft: 'gone' }, { draft: 'kept', send: true }] });
  assert.equal(tl[1].at, null); assert.ok(tl[2].at > tl[1].delEnd);
});
test('scene: a beat lasts at least as long as its words take to read', () => {
  assert.ok(beatLength({ caption: 'one two three four five six seven eight nine ten eleven twelve' }) >= 12 / 2.7);
  assert.ok(beatLength({ caption: 'hi', phone: { kind: 'notify', text: 'one two three four five six seven eight nine ten' } }) > beatLength({ caption: 'hi' }));
});
test('scene: the last beat holds for the ending', () => {
  const { tl, end } = sceneTiming({ beats: [{ caption: 'a' }, { caption: 'b', dur: 3 }] });
  assert.ok(end - tl[1].at > 3);
});
test('the series test file validates (twists quoted and late enough)', () => {
  execFileSync('node', ['scripts/validate-queue.mjs', 'plan/series-test.json'], { stdio: 'pipe' });
});
test('every series episode has a twist and a person to send it to', () => {
  const q = JSON.parse(fs.readFileSync('plan/series-test.json', 'utf8'));
  for (const p of q.filter((p) => ['ThreadReel', 'SceneReel'].includes(p.composition))) { assert.ok(p.twist?.length > 8, p.code); assert.ok(p.send_to?.length > 8, p.code); }
});
test('no swish sound on scene changes (Muneer, 15 Dec)', async () => {
  const { soundCues } = await import('../../remotion/src/storyboard-timing.mjs');
  const q = JSON.parse(fs.readFileSync('plan/series-test.json', 'utf8'));
  for (const p of q.filter((p) => p.composition === 'SceneReel')) assert.ok(!sceneTiming(p.props).cues.some((c) => c.kind === 'whoosh'), p.code);
  assert.ok(!soundCues([{ type: 'slam', text: 'a' }, { type: 'versus', text: 'b' }]).some((c) => c.kind === 'whoosh'));
});
