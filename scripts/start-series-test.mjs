// Start the 14-day series test (needs Muneer's OK; written 15 Dec, not run).
//   node scripts/start-series-test.mjs            shows what would change
//   node scripts/start-series-test.mjs --apply    makes the change
// What --apply does:
//   1. puts the 56 entries in plan/series-test.json at the front of plan/queue.json, each held back until 23 Dec
//      (`not_before`, read by next.mjs), in the order of the schedule;
//   2. gives every sprint post that is still waiting `until: 2026-12-22`, so the sprint stops after its readout;
//   3. takes the baselines and films it uses out of plan/parked.json and the films' old sprint places in the queue,
//      so nothing is listed twice.
// Nothing is posted by this script. Run validate-queue.mjs afterwards.
import fs from 'node:fs';
const apply = process.argv.includes('--apply');
const q = JSON.parse(fs.readFileSync('plan/queue.json', 'utf8'));
const parked = JSON.parse(fs.readFileSync('plan/parked.json', 'utf8'));
const test = JSON.parse(fs.readFileSync('plan/series-test.json', 'utf8'));
const done = new Set(fs.readFileSync('log/posts.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l).code));
const codes = new Set(test.map((p) => p.code));
if (q.some((p) => codes.has(p.code) && p.not_before)) { console.log('already started'); process.exit(0); }
const rest = q.filter((p) => !codes.has(p.code));
let capped = 0;
for (const p of rest) if (!done.has(p.code) && String(p.ab ?? '').startsWith('sprint-') && !p.until) { p.until = '2026-12-22'; capped++; }
const parkedLeft = parked.filter((p) => !codes.has(p.code));
console.log(`series entries: ${test.length} (stories ${test.filter((p) => p.account === 'stories').length}, brand ${test.filter((p) => p.account === 'brand').length}), from 2026-12-23`);
console.log(`sprint posts that stop after 2026-12-22: ${capped}`);
console.log(`moved out of parked: ${parked.length - parkedLeft.length}; moved from their sprint places: ${q.length - rest.length}`);
if (!apply) { console.log('dry run: add --apply to make the change'); process.exit(0); }
fs.writeFileSync('plan/queue.json', JSON.stringify([...test, ...rest], null, 1) + '\n');
fs.writeFileSync('plan/parked.json', JSON.stringify(parkedLeft, null, 1) + '\n');
console.log('done: run node scripts/validate-queue.mjs');
