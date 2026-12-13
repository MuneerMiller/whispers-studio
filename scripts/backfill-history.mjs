// Rebuild dated metrics records from the git history of log/metrics.json (approved by Muneer 14 Dec).
//   node scripts/backfill-history.mjs --repo .                 dry run: prints counts, writes nothing
//   node scripts/backfill-history.mjs --repo . --write          appends new records to log/metrics-history-backfill.jsonl
// It only reads git and log/posts.jsonl, and only ever appends to its own file; existing logs are never touched.
// One record per post per UTC day (the first snapshot of that day), keyed by media id (or link) + date, so rerunning adds nothing.
// Numbers are lifetime totals at collection time; metrics not collected yet are null and listed in not_collected.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const { values: o } = parseArgs({ options: { repo: { type: 'string', default: '.' }, preview: { type: 'string' }, existing: { type: 'string' }, write: { type: 'boolean' }, until: { type: 'string', default: '2026-12-13' } } });
// The live, append-only history (metrics.mjs) starts on 14 Dec; the backfill never goes past --until.
const TARGET = `${o.repo}/log/metrics-history-backfill.jsonl`;
const git = (...a) => execFileSync('git', ['-C', o.repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
if (git('rev-parse', '--is-shallow-repository').trim() === 'true') throw new Error('shallow clone: fetch full history first');

const posts = fs.readFileSync(`${o.repo}/log/posts.jsonl`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const byLink = new Map(posts.map((p) => [p.permalink, p]));
const commits = git('log', '--reverse', '--format=%H %cI', '--', 'log/metrics.json').trim().split('\n').map((l) => l.split(' '));

const METRICS = ['views', 'reach', 'shares', 'saves', 'reposts', 'avg_watch_s', 'skip_rate', 'likes', 'comments'];
const key = (r) => `${r.media_id ?? r.permalink}|${r.date}`;
const records = new Map(); // first snapshot of each UTC day per post
let raw = 0, unreadable = 0;
for (const [sha, committed] of commits) {
  let snap;
  try { snap = JSON.parse(git('show', `${sha}:log/metrics.json`)); } catch { unreadable++; continue; }
  const day = snap.updated.slice(0, 10);
  if (day > o.until) continue;
  for (const p of snap.posts ?? []) {
    raw++;
    const logged = byLink.get(p.permalink);
    const r = {
      date: day, collected_at: snap.updated, source: 'git-backfill', commit: sha.slice(0, 12), committed_at: committed,
      media_id: logged?.media_id ?? null, permalink: p.permalink,
      code: logged?.code ?? p.code ?? null, code_source: logged ? 'posting-log' : p.code ? 'metrics-snapshot' : null,
      account: p.account, format: logged?.format ?? p.format ?? null, posted_at: p.posted_at,
      cumulative: true, // lifetime totals as of collected_at, never daily increments
    };
    for (const m of METRICS) r[m] = m in p ? p[m] : null;
    r.not_collected = METRICS.filter((m) => !(m in p)); // asked-for-later metrics: missing, not zero
    r.views_may_be_reach = p.views != null && p.reach != null && p.views === p.reach; // metrics.mjs fell back to reach from 16 Nov
    r.under_24h_old = Date.parse(snap.updated) - Date.parse(p.posted_at) < 24 * 3600e3;
    r.not_in_posting_log = !logged;
    const k = key(r);
    if (!records.has(k)) records.set(k, r);
  }
}
const rows = [...records.values()];
// A post that some snapshot named but another didn't (e.g. 16 Nov, before captions were matched): use the name it had elsewhere.
const named = new Map(rows.filter((r) => r.code).map((r) => [r.permalink, r.code]));
for (const r of rows) if (!r.code && named.has(r.permalink)) { r.code = named.get(r.permalink); r.code_source = 'other-snapshot'; }

// Safe to rerun: anything already in the target file (or the live history) is skipped by the same key.
let already = 0;
const seenKeys = new Set();
for (const f of [o.existing, TARGET, `${o.repo}/log/metrics-history.jsonl`].filter(Boolean)) {
  if (!fs.existsSync(f)) continue;
  const seen = new Set(fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { const r = JSON.parse(l); return `${r.media_id ?? r.permalink}|${r.date}`; }));
  for (const k of seen) seenKeys.add(k);
}
already = rows.filter((r) => seenKeys.has(key(r))).length;
const fresh = rows.filter((r) => !seenKeys.has(key(r)));

const by = (f) => rows.reduce((m, r) => ((m[f(r)] = (m[f(r)] ?? 0) + 1), m), {});
const days = [...new Set(rows.map((r) => r.date))].sort();
const first = (m) => rows.filter((r) => r[m] != null).map((r) => r.date).sort()[0] ?? 'never';
console.log(JSON.stringify({
  commits: commits.length, unreadable_snapshots: unreadable, raw_post_snapshots: raw,
  records_one_per_post_per_day: rows.length, would_skip_as_already_present: already,
  distinct_posts: new Set(rows.map((r) => r.permalink)).size,
  days: { count: days.length, first: days[0], last: days.at(-1) },
  records_by_account: by((r) => r.account),
  first_date_with_value: Object.fromEntries(METRICS.map((m) => [m, first(m)])),
  records_with_value: Object.fromEntries(METRICS.map((m) => [m, rows.filter((r) => r[m] != null).length])),
  flags: {
    views_may_be_reach: rows.filter((r) => r.views_may_be_reach).length,
    under_24h_old: rows.filter((r) => r.under_24h_old).length,
    not_in_posting_log: rows.filter((r) => r.not_in_posting_log).length,
    no_code_at_all: rows.filter((r) => !r.code).length,
    code_from_snapshot_only: rows.filter((r) => r.code_source === 'metrics-snapshot').length,
    code_from_another_snapshot: rows.filter((r) => r.code_source === 'other-snapshot').length,
  },
  posts_not_in_posting_log: [...new Set(rows.filter((r) => r.not_in_posting_log).map((r) => `${r.permalink} (${r.code ?? 'no code'}, ${r.account})`))],
  views_may_be_reach_by_format: rows.filter((r) => r.views_may_be_reach).reduce((m, r) => ((m[r.format] = (m[r.format] ?? 0) + 1), m), {}),
}, null, 2));
if (o.write) { if (fresh.length) fs.appendFileSync(TARGET, fresh.map((r) => JSON.stringify(r)).join('\n') + '\n'); console.error(`wrote ${fresh.length} new record(s) to ${TARGET}`); }
if (o.preview) { fs.writeFileSync(o.preview, rows.map((r) => JSON.stringify(r)).join('\n') + '\n'); console.error(`preview: ${o.preview}`); }
