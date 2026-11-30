// Real recorded instruments for the music (Muneer, 30 Nov: "there has to be better sound than this").
//   node audio/samples.mjs            -> audio/.samples/ (manifest.json + one .f32 per note), fetched once per session
// Source: VSCO 2 Community Edition (github.com/sgossner/VSCO-2-CE), CC0. Upright piano sampled by Simon Dalzell
// (Ivy Audio), redistributed with permission by Versilian Studios. Credits in audio/CREDITS.md.
// Nothing here is committed: .gitignore blocks audio/.samples and audio/.vsco.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '.samples');
const SRC = path.join(HERE, '.vsco');
const SR = 48000;
const REPO = 'https://github.com/sgossner/VSCO-2-CE.git';

// what we use: soft and medium piano, and the sustained string sections (one take each)
const SETS = [
  {inst: 'piano', dir: 'Keys/Upright Piano', match: /^Player_dyn([12])_rr1_(\d{3})\.wav$/, secs: 9},
  {inst: 'cello', dir: 'Strings/Cello Section/susvib', match: /^susvib_([A-G]#?)(\d)_v1_1\.wav$/, secs: 9},
  {inst: 'viola', dir: 'Strings/Viola Section/susvib', match: /^ViolaEns_susvib_([A-G]#?)(\d)_v1_1\.wav$/, secs: 9},
  {inst: 'violin', dir: 'Strings/Violin Section/susVib', match: /^VlnEns_susVib_([A-G]#?)(\d)_v1\.wav$/, secs: 9},
];
const NOTE = {C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11};

if (fs.existsSync(path.join(OUT, 'manifest.json'))) { console.log('samples ready'); process.exit(0); }

const git = (...a) => execFileSync('git', a, {stdio: ['ignore', 'ignore', 'inherit']});
if (!fs.existsSync(path.join(SRC, '.git'))) git('clone', '--quiet', '--depth', '1', '--filter=blob:none', '--sparse', REPO, SRC);
git('-C', SRC, 'sparse-checkout', 'set', '--no-cone', ...SETS.map((s) => `/${s.dir}/`), '/Keys/Upright Piano/MappingChart.txt');

// the piano's file numbers map to key numbers (MIDI) in its MappingChart
const chart = Object.fromEntries(fs.readFileSync(path.join(SRC, 'Keys/Upright Piano/MappingChart.txt'), 'utf8')
  .split(/\r?\n/).map((l) => /^(\d{3})=(\d+)/.exec(l)).filter(Boolean).map((m) => [m[1], +m[2]]));

fs.mkdirSync(OUT, {recursive: true});
const manifest = {sr: SR, inst: {}};
for (const s of SETS) {
  const list = (manifest.inst[s.inst] = []);
  for (const f of fs.readdirSync(path.join(SRC, s.dir)).sort()) {
    const m = s.match.exec(f);
    if (!m) continue;
    // strings are named an octave-pair lower than MIDI (cello C1 = MIDI 36); checked by pitch on 30 Nov
    const midi = s.inst === 'piano' ? chart[m[2]] : 12 * (+m[2] + 2) + NOTE[m[1]];
    const dyn = s.inst === 'piano' ? +m[1] : 1;
    if (midi == null) continue;
    const file = `${s.inst}_${midi}_${dyn}.f32`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(SRC, s.dir, f), '-t', String(s.secs), '-ac', '2', '-ar', String(SR),
      '-af', `afade=t=out:st=${s.secs - 1.5}:d=1.5`, '-f', 'f32le', path.join(OUT, file)]);
    list.push({midi, dyn, file});
  }
  console.log(`${s.inst}: ${list.length} notes`);
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest));
fs.rmSync(SRC, {recursive: true, force: true}); // the raw 24-bit download; the converted notes stay in .samples
console.log('samples ready');
