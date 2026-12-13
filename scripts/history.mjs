// Append-only daily records (13 Dec). A record whose key is already in the file is skipped, so running a collection
// twice on the same day adds nothing and never rewrites what is there. Returns how many lines were added.
import fs from 'node:fs';
import path from 'node:path';

export function appendDaily(file, rows, key) {
  const seen = new Set((fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : []).map((l) => { try { return key(JSON.parse(l)); } catch { return null; } }));
  const fresh = [];
  for (const r of rows) { const k = key(r); if (!seen.has(k)) { seen.add(k); fresh.push(r); } }
  if (fresh.length) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.appendFileSync(file, fresh.map((r) => JSON.stringify(r)).join('\n') + '\n'); }
  return fresh.length;
}
