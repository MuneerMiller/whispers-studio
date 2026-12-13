// Experiment readout (13 Dec, strategy doc "Whispers content innovation strategy", Testing plan).
//   node scripts/experiment.mjs                       every experiment tagged with `experiment` in the plan
//   node scripts/experiment.mjs --exp wf-stage-a      one experiment
//   node scripts/experiment.mjs --by ab               the older `ab` arms (e.g. the format sprint), described only
//   options: --min-age-hours 48  --min-posts 10  --json  --dir <repo root>  --now <ISO time>
// Reads log/posts.jsonl (what was posted, when, by which account), log/metrics.json (latest numbers per post) and
// plan/queue.json + plan/parked.json (experiment tags and planned lengths). It never invents a number:
// a metric Instagram didn't report is shown as "not reported", which is not the same as 0.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileTiming } from '../remotion/src/file-timing.mjs';

const { values: o } = parseArgs({ options: {
  exp: { type: 'string' }, by: { type: 'string', default: 'experiment' }, json: { type: 'boolean' },
  dir: { type: 'string', default: '.' }, now: { type: 'string' },
  'min-age-hours': { type: 'string', default: '48' }, 'min-posts': { type: 'string', default: '10' },
} });
const root = o.dir, now = o.now ? Date.parse(o.now) : Date.now();
const MIN_AGE = Number(o['min-age-hours']) * 3600e3, MIN_POSTS = Number(o['min-posts']);
const MIN_SHARES = 5; // fewer shares than this in an arm can't support a comparison of share rates

const readJsonl = (f) => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8').split('\n').filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : []);
const readJson = (f, d) => (fs.existsSync(path.join(root, f)) ? JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')) : d);
const plan = new Map([...readJson('plan/parked.json', []), ...readJson('plan/queue.json', [])].map((p) => [p.code, p]));
const metrics = readJson('log/metrics.json', { posts: [] }).posts ?? [];
const byMedia = new Map(metrics.filter((m) => m.media_id).map((m) => [m.media_id, m]));
const byCode = new Map(metrics.filter((m) => m.code).map((m) => [m.code, m]));

// Planned length when the posting log has no measured duration (posts before 13 Dec).
function plannedSeconds(p) {
  if (!p) return null;
  if (p.props?.layout === 'file') return Math.ceil(fileTiming(p.props).end);
  if (p.composition === 'SecretsFilm') return 44;
  return p.seconds ?? p.props?.seconds ?? null;
}

const posts = readJsonl('log/posts.jsonl').map((l) => {
  const p = plan.get(l.code);
  const m = byMedia.get(l.media_id) ?? byCode.get(l.code) ?? null;
  const experiment = l.experiment ?? p?.experiment ?? null;
  const duration = l.duration_s ?? plannedSeconds(p);
  return { ...l, experiment, ab: l.ab ?? p?.ab ?? null, m, duration, durationSource: l.duration_s ? 'measured' : duration ? 'planned' : null };
});

const median = (xs) => { const a = xs.filter((x) => x != null && Number.isFinite(x)).sort((x, y) => x - y); if (!a.length) return null; const h = a.length >> 1; return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; };
const reported = (rows, k) => rows.filter((r) => r.m && r.m[k] != null);
const fmt = (x, d = 1) => (x == null ? 'not reported' : Number(x).toFixed(d));

// One group of posts (an arm on an account): sample sizes first, then pooled rates, then medians.
function summarise(rows) {
  const old = rows.filter((r) => now - Date.parse(r.posted_at) >= MIN_AGE);
  const withM = old.filter((r) => r.m && r.m.views != null);
  const held = withM.filter((r) => r.m.views <= 2);
  const eligible = withM.filter((r) => r.m.views > 2);
  const pooled = (k) => { const rs = reported(eligible, k); if (!rs.length) return { rate: null, n: 0, total: null }; const v = rs.reduce((s, r) => s + r.m.views, 0), x = rs.reduce((s, r) => s + r.m[k], 0); return { rate: v ? (x / v) * 1000 : null, n: rs.length, total: x }; };
  const ratio = eligible.filter((r) => r.m.avg_watch_s != null && r.duration).map((r) => r.m.avg_watch_s / r.duration);
  return {
    posted: rows.length, tooYoung: rows.length - old.length, noMetrics: old.length - withM.length, heldBack: held.length, n: eligible.length,
    views: eligible.reduce((s, r) => s + r.m.views, 0),
    shares: pooled('shares'), follows: pooled('follows'), saves: pooled('saves'),
    followsAsked: eligible.some((r) => r.m && 'follows' in r.m), // metrics.mjs asks for follows from 13 Dec
    postsWithShare: reported(eligible, 'shares').filter((r) => r.m.shares > 0).length,
    medianWatch: median(eligible.map((r) => r.m.avg_watch_s)), watchN: reported(eligible, 'avg_watch_s').length,
    medianWatchRatio: median(ratio), ratioN: ratio.length, ratioPlanned: eligible.filter((r) => r.durationSource === 'planned').length,
    medianSkip: median(eligible.map((r) => r.m.skip_rate)), skipN: reported(eligible, 'skip_rate').length,
    perPostShareRates: reported(eligible, 'shares').map((r) => (r.m.views ? (r.m.shares / r.m.views) * 1000 : 0)),
  };
}

// The strategy's rule, applied only when the evidence can carry it. Anything short of that is INCONCLUSIVE.
function verdict(t, c) {
  if (!c || c.n === 0) return { call: 'INCONCLUSIVE', why: 'no eligible control posts on this account' };
  if (t.n < MIN_POSTS || c.n < MIN_POSTS) return { call: 'INCONCLUSIVE', why: `insufficient sample: ${t.n} test and ${c.n} control posts (need ${MIN_POSTS} each, at least 48 h old, held-back posts excluded)` };
  if (t.shares.rate == null || c.shares.rate == null) return { call: 'INCONCLUSIVE', why: 'shares not reported for one of the arms' };
  if (t.shares.total + c.shares.total < MIN_SHARES) return { call: 'INCONCLUSIVE', why: `too few shares to compare rates (${t.shares.total} test, ${c.shares.total} control)` };
  const shareRatio = c.shares.rate > 0 ? t.shares.rate / c.shares.rate : null;
  const ctrlMedian = median(c.perPostShareRates);
  const beat = t.perPostShareRates.filter((x) => x > ctrlMedian).length / (t.perPostShareRates.length || 1);
  const followsKnown = t.follows.rate != null && c.follows.rate != null;
  const followsOk = followsKnown ? t.follows.rate >= c.follows.rate : null;
  const sharesPass = (shareRatio == null ? t.shares.rate > 0 : shareRatio >= 2) && beat >= 0.6;
  const attention = t.medianWatchRatio != null && c.medianWatchRatio != null && t.medianWatchRatio > c.medianWatchRatio && (t.medianSkip ?? 100) < (c.medianSkip ?? 100);
  const detail = `pooled shares/1,000 views ${fmt(t.shares.rate, 2)} vs ${fmt(c.shares.rate, 2)}${shareRatio == null ? ' (control had none)' : ` (x${shareRatio.toFixed(2)})`}; ${Math.round(beat * 100)}% of test posts beat the control's median share rate`;
  if (sharesPass && followsOk === false) return { call: 'CHANGE CANDIDATE', why: `${detail}; but follows per 1,000 views are lower than control` };
  if (sharesPass) return { call: followsKnown ? 'MEETS KEEP CRITERIA' : 'MEETS SHARE CRITERIA (follows unverifiable)', why: `${detail}${followsKnown ? '' : '; post-level follows were not reported, so the follow criterion cannot be checked'}` };
  if (attention) return { call: 'CHANGE CANDIDATE', why: `attention beats control (watch ratio, skip) but sharing does not: ${detail}` };
  return { call: 'DROP CANDIDATE', why: `neither attention nor sharing beats control after ${t.n} posts: ${detail}` };
}

const groups = new Map();
for (const r of posts) {
  const key = o.by === 'ab' ? (r.ab ? `${r.ab}|${r.account}|${r.ab}|test` : null)
    : r.experiment && (!o.exp || r.experiment.name === o.exp) ? `${r.experiment.name}|${r.account}|${r.experiment.arm}|${r.experiment.role}` : null;
  if (!key) continue;
  (groups.get(key) ?? groups.set(key, []).get(key)).push(r);
}
const out = [];
for (const [key, rows] of groups) {
  const [name, acct, arm, role] = key.split('|');
  out.push({ experiment: name, account: acct, arm, role, ...summarise(rows) });
}
for (const g of out) {
  if (o.by === 'ab' || g.role !== 'test') continue;
  const controls = out.filter((c) => c.experiment === g.experiment && c.account === g.account && c.role === 'control');
  const c = controls.length ? controls.reduce((a, b) => (a.n >= b.n ? a : b)) : null;
  g.verdict = verdict(g, c);
}

if (o.json) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }
if (!out.length) { console.log(o.by === 'ab' ? 'No posted entries with an `ab` tag.' : `No posted entries tagged with \`experiment\`${o.exp ? ` "${o.exp}"` : ''} yet.`); process.exit(0); }
console.log(`Readout at ${new Date(now).toISOString()} (posts count once they are ${o['min-age-hours']} h old; posts with 0-2 views are held back and left out)`);
for (const g of out.sort((a, b) => (a.experiment + a.account + a.role + a.arm).localeCompare(b.experiment + b.account + b.role + b.arm))) {
  console.log(`\n${o.by === 'ab' ? g.arm : `${g.experiment} / ${g.arm} (${g.role})`} on ${g.account}`);
  console.log(`  sample: ${g.n} eligible of ${g.posted} posted (${g.tooYoung} too new, ${g.noMetrics} without numbers yet, ${g.heldBack} held back)`);
  console.log(`  shares per 1,000 views (pooled): ${fmt(g.shares.rate, 2)}${g.shares.n ? ` from ${g.shares.total} shares on ${g.shares.n} posts, ${g.views} views; ${g.postsWithShare} post(s) with at least one share` : ''}`);
  console.log(`  follows per 1,000 views: ${g.follows.n ? `${fmt(g.follows.rate, 2)} (reported on ${g.follows.n} posts)` : g.followsAsked ? 'unavailable: Instagram did not report post-level follows' : 'not collected yet (metrics before 13 Dec did not ask for follows)'}; daily follower changes are never credited to single Reels`);
  console.log(`  saves per 1,000 views: ${g.saves.n ? fmt(g.saves.rate, 2) : 'not reported'}`);
  console.log(`  median average watch: ${g.medianWatch == null ? 'not reported' : `${g.medianWatch.toFixed(1)} s (n=${g.watchN})`}`);
  console.log(`  median estimated watch-time-to-duration ratio: ${g.medianWatchRatio == null ? 'not available' : `${g.medianWatchRatio.toFixed(2)} (n=${g.ratioN}${g.ratioPlanned ? `, ${g.ratioPlanned} using planned length` : ''}; average watch / Reel length, NOT Instagram's completion rate; above 1 means rewatches)`}`);
  console.log(`  median skip rate: ${g.medianSkip == null ? 'not reported' : `${g.medianSkip.toFixed(1)}% (n=${g.skipN})`}`);
  if (g.verdict) console.log(`  => ${g.verdict.call}: ${g.verdict.why}`);
}
if (o.by === 'ab') console.log('\n(--by ab describes arms only; it makes no keep/drop calls because those arms have no control.)');
