// Metrics history is append-only and safe to collect twice in a day.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { appendDaily } from '../history.mjs';

test('appends once per key per day and never rewrites old lines', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hist-')), 'log/h.jsonl');
  const key = (r) => `${r.media_id}|${r.date}`;
  assert.equal(appendDaily(f, [{ media_id: 'a', date: '2026-12-13', views: 5 }, { media_id: 'b', date: '2026-12-13', views: 7 }], key), 2);
  const first = fs.readFileSync(f, 'utf8');
  assert.equal(appendDaily(f, [{ media_id: 'a', date: '2026-12-13', views: 9 }], key), 0); // second run, same day
  assert.equal(fs.readFileSync(f, 'utf8'), first);
  assert.equal(appendDaily(f, [{ media_id: 'a', date: '2026-12-14', views: 9 }], key), 1); // next day
  assert.ok(fs.readFileSync(f, 'utf8').startsWith(first));
  assert.equal(fs.readFileSync(f, 'utf8').trim().split('\n').length, 3);
});
