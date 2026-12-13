// The readout: sample sizes, missing data vs zero, held-back and too-new posts, and no verdict on small samples.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '../..');
const NOW = '2026-02-01T12:00:00Z';
const day = (d) => `2026-01-${String(d).padStart(2, '0')}T10:00:00+0000`;

function fixture({ test, control, extra = [] }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'exp-'));
  fs.mkdirSync(path.join(dir, 'plan')); fs.mkdirSync(path.join(dir, 'log'));
  const plan = [], posts = [], metrics = [];
  const add = (code, role, arm, m, posted = day(5)) => {
    plan.push({ code, account: 'stories', seconds: 10, experiment: { name: 'wf-stage-a', arm, role }, props: {} });
    posts.push({ code, account: 'stories', media_id: `m-${code}`, posted_at: posted });
    if (m) metrics.push({ code, media_id: `m-${code}`, account: 'stories', ...m });
  };
  test.forEach((m, i) => add(`ig-wf-${i}`, 'test', 'short', m));
  control.forEach((m, i) => add(`ig-ctl-${i}`, 'control', 'control', m));
  extra.forEach((x) => add(...x));
  fs.writeFileSync(path.join(dir, 'plan/queue.json'), JSON.stringify(plan));
  fs.writeFileSync(path.join(dir, 'log/posts.jsonl'), posts.map((p) => JSON.stringify(p)).join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'log/metrics.json'), JSON.stringify({ posts: metrics }));
  return dir;
}
const run = (dir, ...args) => execFileSync('node', [path.join(ROOT, 'scripts/experiment.mjs'), '--dir', dir, '--now', NOW, ...args], { encoding: 'utf8' });
const json = (dir) => JSON.parse(run(dir, '--json'));
const m = (views, shares, extra = {}) => ({ views, shares, saves: 0, avg_watch_s: 6, skip_rate: 50, ...extra });

test('a small sample is inconclusive, however good it looks', () => {
  const dir = fixture({ test: [m(150, 9), m(160, 8)], control: [m(150, 0), m(140, 0)] });
  const t = json(dir).find((g) => g.role === 'test');
  assert.equal(t.verdict.call, 'INCONCLUSIVE');
  assert.match(t.verdict.why, /insufficient sample: 2 test and 2 control/);
});

test('ten posts each with a clear, consistent lead meet the share criteria; follows unverifiable when not reported', () => {
  const dir = fixture({ test: Array.from({ length: 10 }, () => m(200, 2)), control: Array.from({ length: 10 }, (_, i) => m(200, i < 3 ? 1 : 0)) });
  const t = json(dir).find((g) => g.role === 'test');
  assert.equal(t.n, 10);
  assert.equal(t.verdict.call, 'MEETS SHARE CRITERIA (follows unverifiable)');
});

test('one outlier does not carry a format', () => {
  const dir = fixture({ test: [m(200, 20), ...Array.from({ length: 9 }, () => m(200, 0))], control: Array.from({ length: 10 }, (_, i) => m(200, i < 2 ? 1 : 0)) });
  const t = json(dir).find((g) => g.role === 'test');
  assert.notEqual(t.verdict.call, 'MEETS KEEP CRITERIA');
  assert.notEqual(t.verdict.call, 'MEETS SHARE CRITERIA (follows unverifiable)');
});

test('missing data is not zero', () => {
  const dir = fixture({ test: [m(150, null, { avg_watch_s: null, skip_rate: null })], control: [] });
  const t = json(dir)[0];
  assert.equal(t.shares.rate, null);
  assert.equal(t.medianWatch, null);
  const text = run(dir);
  assert.match(text, /shares per 1,000 views \(pooled\): not reported/);
  assert.match(text, /not collected yet/);
});

test('follows reported as null read as unavailable, never estimated', () => {
  const dir = fixture({ test: [m(150, 1, { follows: null })], control: [] });
  assert.match(run(dir), /unavailable: Instagram did not report post-level follows/);
});

test('held-back and too-new posts are counted but left out', () => {
  const dir = fixture({ test: [m(150, 1)], control: [], extra: [['ig-wf-held', 'test', 'short', m(2, 0)], ['ig-wf-new', 'test', 'short', m(90, 0), '2026-02-01T08:00:00+0000']] });
  const t = json(dir).find((g) => g.role === 'test');
  assert.equal(t.posted, 3); assert.equal(t.heldBack, 1); assert.equal(t.tooYoung, 1); assert.equal(t.n, 1);
});

test('the watch ratio is labelled an estimate, not a completion rate', () => {
  const dir = fixture({ test: [m(150, 1)], control: [] });
  assert.match(run(dir), /estimated watch-time-to-duration ratio: 0\.60 .*NOT Instagram's completion rate/);
});
