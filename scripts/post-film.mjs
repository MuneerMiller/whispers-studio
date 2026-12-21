#!/usr/bin/env node
// Posts the next daily explainer film (plan/films.json) on its account.
// The rendered films wait in the private repo MuneerMiller/whispers-films (never in this repo: no videos here).
// Flow: pick the first film not yet posted whose not_before has come -> fetch it from whispers-films ->
// add the launch line to the caption -> publish.mjs -> delete the file from whispers-films.
//   node scripts/post-film.mjs            post today's film (prints what it did)
//   node scripts/post-film.mjs --dry      say which film would post, change nothing
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dry = process.argv.includes('--dry');
const films = JSON.parse(fs.readFileSync(path.join(ROOT, 'plan/films.json'), 'utf8'));
const launch = JSON.parse(fs.readFileSync(path.join(ROOT, 'plan/launch.json'), 'utf8'));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg' }).format(new Date());
const posted = new Set(fs.readFileSync(path.join(ROOT, 'log/posts.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l).code; } catch { return null; } }));

// one film a day: if a film already posted today, stop
const postedToday = fs.readFileSync(path.join(ROOT, 'log/posts.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } })
  .some(p => films.films.some(f => f.code === p.code) && p.posted_at && new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg' }).format(new Date(p.posted_at)) === today);
if (postedToday) { console.log('A film already posted today. Nothing to do.'); process.exit(0); }
const film = films.films.find(f => !posted.has(f.code) && !f.hold && (!f.not_before || f.not_before <= today));
if (!film) { console.log('QUEUE EMPTY: no film waiting. Tell Muneer: the daily film queue needs new episodes.'); process.exit(0); }

// the caption: the film's own text, then the line that points to the app (before launch: opening soon)
const live = launch.live_from && launch.live_from <= today && launch.app_url;
// early access: only when the account's bio link really points to the early-access page (checked live on Instagram)
let early = false;
if (!live && launch.early_access_url) {
  const key = film.account === 'brand' ? 'IG_BRAND' : 'IG_STORIES';
  const tok = process.env[key + '_ACCESS_TOKEN'];
  const host = new URL(launch.early_access_url).host.replace(/^www\./, '');
  try {
    const r = await fetch(`https://graph.instagram.com/v24.0/me?fields=website,biography&access_token=${encodeURIComponent(tok || '')}`);
    const j = await r.json();
    early = !!tok && typeof j.website === 'string' && j.website.includes(host);
    if (!early) console.log(`Early access: the ${film.account} bio has no link to ${host} yet, so the caption keeps the "opens soon" line.`);
  } catch { console.log('Early access: could not read the bio link, so the caption keeps the "opens soon" line.'); }
}
const tail = live ? launch.caption_line_live : early ? launch.caption_line_early_access : launch.caption_line_prelaunch;
const caption = [film.caption.trim(), tail, film.sources ? 'Sources: ' + film.sources : '', film.hashtags || ''].filter(Boolean).join('\n\n');
if (/link in bio/i.test(caption) && !live && !early) throw new Error('Caption says "link in bio" but there is no link in the bio yet');
console.log(`Film: ${film.code} (${film.title}) for ${film.account}; app live: ${!!live}; early access: ${early}`);
if (dry) { console.log('--- caption ---\n' + caption); process.exit(0); }

// fetch the film from the drop box (token never printed: git reads it from the URL, and errors are scrubbed)
const tok = process.env.GITHUB_TOKEN; if (!tok) throw new Error('GITHUB_TOKEN missing');
const box = '/tmp/whispers-films';
const scrub = s => String(s).split(tok).join('***');
const git = (args, cwd) => { try { return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw new Error(scrub(e.stderr || e.message)); } };
fs.rmSync(box, { recursive: true, force: true });
git(['clone', '--depth', '1', `https://x-access-token:${tok}@github.com/MuneerMiller/whispers-films.git`, box]);
const src = path.join(box, film.file);
if (!fs.existsSync(src)) throw new Error(`MISSING: ${film.file} is not in whispers-films. Tell Muneer; don't post anything else instead.`);
fs.mkdirSync(path.join(ROOT, 'work'), { recursive: true });
const mp4 = path.join(ROOT, 'work', film.code + '.mp4'), txt = path.join(ROOT, 'work', film.code + '.txt');
fs.copyFileSync(src, mp4); fs.writeFileSync(txt, caption);

execFileSync('node', ['scripts/publish.mjs', '--account', film.account, '--file', mp4, '--caption-file', txt, '--code', film.code, '--format', film.format], { cwd: ROOT, stdio: 'inherit' });

// posted: remove it from the drop box (no clutter)
git(['config', 'user.email', 'whispers-bot@users.noreply.github.com'], box); git(['config', 'user.name', 'Whispers bot'], box);
git(['rm', '-q', film.file], box); git(['commit', '-q', '-m', `posted ${film.code}, file removed`], box); git(['push', '-q', 'origin', 'HEAD'], box);
fs.rmSync(box, { recursive: true, force: true });
console.log(`POSTED ${film.code} and removed it from whispers-films.`);
