"""Narrate a scene reel beat by beat with Kokoro TTS (free, runs locally).
usage: python3 audio/tts_beats.py <beats.json> <out.wav> <out.json>
beats.json: {"texts": ["caption of beat 1", "", ...], "starts": null, "voice": "af_heart"}
Pass 1 (starts null): speaks each beat's text and writes {"durs": [seconds per beat]} to out.json (no wav).
Pass 2 (starts given): lays each beat's speech at its start time into out.wav.
The models download once to ~/.cache/kokoro (about 120 MB)."""
import json, os, sys, urllib.request
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

CACHE = os.path.expanduser('~/.cache/kokoro'); os.makedirs(CACHE, exist_ok=True)
BASE = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
FILES = {'model': 'kokoro-v1.0.int8.onnx', 'voices': 'voices-v1.0.bin'}
for f in FILES.values():
    p = os.path.join(CACHE, f)
    if not os.path.exists(p):
        urllib.request.urlretrieve(BASE + f, p + '.part'); os.replace(p + '.part', p)
k = Kokoro(os.path.join(CACHE, FILES['model']), os.path.join(CACHE, FILES['voices']))

spec = json.load(open(sys.argv[1]))
voice = spec.get('voice') or 'af_heart'
SPEED = 1.1
clips, sr = [], 24000
for text in spec['texts']:
    text = (text or '').strip()
    if not text:
        clips.append(np.zeros(0, dtype='float32')); continue
    a, sr = k.create(text, voice=voice, speed=SPEED, lang='en-us')
    clips.append(a.astype('float32'))
durs = [round(len(c) / sr, 3) for c in clips]
if spec.get('starts') is None:
    json.dump({'durs': durs}, open(sys.argv[3], 'w'))
    print('measured', len(clips), 'beats')
else:
    starts = spec['starts']; total = spec.get('total') or (starts[-1] + durs[-1] + 1)
    out = np.zeros(int(sr * total) + 1, dtype='float32')
    for c, s in zip(clips, starts):
        i = int((s + 0.25) * sr); j = min(len(out), i + len(c))
        if j > i: out[i:j] += c[:j - i]
    sf.write(sys.argv[2], out, sr)
    json.dump({'durs': durs, 'duration': total}, open(sys.argv[3], 'w'))
    print('narrated', sum(1 for d in durs if d), 'beats,', round(total, 1), 's')
