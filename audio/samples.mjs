// Real recorded instruments for the music (Muneer, 30 Nov: "there has to be better sound than this").
//   node audio/samples.mjs            -> audio/.samples/ (manifest.json + one .f32 per note), fetched once per session
// All sources are CC0 (public domain); credits in audio/CREDITS.md. Nothing here is committed: .gitignore blocks
// audio/.samples and audio/.vsco.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '.samples');
const SRC = path.join(HERE, '.vsco');
const SR = 48000;
const VERSION = 5; // bump when the instrument set changes, so old caches are rebuilt

const REPOS = {
  vsco: 'https://github.com/sgossner/VSCO-2-CE.git', // Versilian Studios Chamber Orchestra 2 CE
  vcsl: 'https://github.com/sgossner/VCSL.git', // Versilian Community Sample Library
  shiny: 'https://github.com/sfzinstruments/karoryfer.ShinyGuitar.git', // Karoryfer Samples, Shiny Guitar
};
// re: groups (note, octave[, dyn]). oct: octave offset so that MIDI = 12 * (octave + oct) + note (checked by pitch, 30 Nov).
// dyn: maps the captured dynamic to 1 (soft) or 2 (louder). secs: how much of each note to keep.
const SETS = [
  {inst: 'piano', repo: 'vsco', dir: 'Keys/Upright Piano', re: /^Player_dyn([12])_rr1_(\d{3})\.wav$/, piano: true, secs: 9},
  {inst: 'cello', repo: 'vsco', dir: 'Strings/Cello Section/susvib', re: /^susvib_([A-G]#?)(\d)_v1_1\.wav$/, oct: 2, secs: 9},
  {inst: 'viola', repo: 'vsco', dir: 'Strings/Viola Section/susvib', re: /^ViolaEns_susvib_([A-G]#?)(\d)_v1_1\.wav$/, oct: 2, secs: 9},
  {inst: 'violin', repo: 'vsco', dir: 'Strings/Violin Section/susVib', re: /^VlnEns_susVib_([A-G]#?)(\d)_v1\.wav$/, oct: 2, secs: 9},
  {inst: 'solo', repo: 'vsco', dir: 'Strings/Solo Violin/Arco Vib', re: /^LLVln_ArcoVib_([A-G]#?)(\d)_p\.wav$/, oct: 1, secs: 7},
  {inst: 'harp', repo: 'vsco', dir: 'Strings/Harp', re: /^KSHarp_([A-G]#?)(\d)_mf\.wav$/, oct: 1, secs: 6},
  {inst: 'guitar', repo: 'shiny', dir: 'Samples/acoustic', re: /^([a-g]b?)(\d)_vl([12])_rr1_1\.wav$/, oct: 1, secs: 6},
  {inst: 'vibes', repo: 'vcsl', dir: 'Idiophones/Struck Idiophones/Vibraphone/Soft Mallets', re: /^Vibes_soft_([A-G]#?)(\d)_v1_rr\d_Main\.wav$/, oct: 2, secs: 6},
  {inst: 'glock', repo: 'vcsl', dir: 'Idiophones/Struck Idiophones/Glockenspiel', re: /^glock_medium_([A-G]#?)(\d)_01\.wav$/, oct: 2, secs: 4},
  {inst: 'drum', repo: 'vcsl', dir: 'Membranophones/Struck Membranophones/Bass Drum 1', re: /^BDrumNew_hit_v([37])_rr1_Sum\.wav$/, drum: true, secs: 4},
];
const NOTE = {c: 0, 'c#': 1, db: 1, d: 2, 'd#': 3, eb: 3, e: 4, f: 5, 'f#': 6, gb: 6, g: 7, 'g#': 8, ab: 8, a: 9, 'a#': 10, bb: 10, b: 11};

const MAN = path.join(OUT, 'manifest.json');
if (fs.existsSync(MAN) && JSON.parse(fs.readFileSync(MAN, 'utf8')).version === VERSION) { console.log('samples ready'); process.exit(0); }
fs.rmSync(OUT, {recursive: true, force: true});

const git = (...a) => execFileSync('git', a, {stdio: ['ignore', 'ignore', 'inherit']});
for (const [name, url] of Object.entries(REPOS)) {
  const dir = path.join(SRC, name), dirs = SETS.filter((s) => s.repo === name).map((s) => `/${s.dir}/`);
  if (!fs.existsSync(path.join(dir, '.git'))) git('clone', '--quiet', '--depth', '1', '--filter=blob:none', '--sparse', url, dir);
  git('-C', dir, 'sparse-checkout', 'set', '--no-cone', ...dirs);
}
// the piano's file numbers map to key numbers (MIDI) in its MappingChart
git('-C', path.join(SRC, 'vsco'), 'sparse-checkout', 'add', '/Keys/Upright Piano/MappingChart.txt');
const chart = Object.fromEntries(fs.readFileSync(path.join(SRC, 'vsco', 'Keys/Upright Piano/MappingChart.txt'), 'utf8')
  .split(/\r?\n/).map((l) => /^(\d{3})=(\d+)/.exec(l)).filter(Boolean).map((m) => [m[1], +m[2]]));

fs.mkdirSync(OUT, {recursive: true});
const manifest = {version: VERSION, sr: SR, inst: {}};
for (const s of SETS) {
  const list = (manifest.inst[s.inst] = []), root = path.join(SRC, s.repo, s.dir);
  for (const f of fs.readdirSync(root).sort()) {
    const m = s.re.exec(f);
    if (!m) continue;
    let midi, dyn = 1;
    if (s.piano) { midi = chart[m[2]]; dyn = +m[1]; }
    else if (s.drum) { midi = 60; dyn = m[1] === '3' ? 1 : 2; }
    else { midi = 12 * (+m[2] + s.oct) + NOTE[m[1].toLowerCase()]; if (m[3]) dyn = +m[3]; }
    if (midi == null || list.some((x) => x.midi === midi && x.dyn === dyn)) continue;
    const file = `${s.inst}_${midi}_${dyn}.f32`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(root, f), '-t', String(s.secs), '-ac', '2', '-ar', String(SR),
      '-af', `afade=t=out:st=${s.secs - 1.2}:d=1.2`, '-f', 'f32le', path.join(OUT, file)]);
    list.push({midi, dyn, file});
  }
  console.log(`${s.inst}: ${list.length} notes`);
}
fs.writeFileSync(MAN, JSON.stringify(manifest));
fs.rmSync(SRC, {recursive: true, force: true}); // the raw 24-bit downloads; the converted notes stay in .samples
console.log('samples ready');
