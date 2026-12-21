"""Random picker for the film plan: 7 topics, each with a character whose story fits it (pool.json 'fits'), nobody already used, media mixed."""
import json, random, sys
P = json.load(open('pool.json')); rng = random.Random(sys.argv[1] if len(sys.argv) > 1 else None)
C = {c['name']: c for c in P['characters']}; used = set(P['used'])
for _ in range(500):
    topics = rng.sample(P['topics'], 7); taken = set(used); out = []
    for t in topics:
        fit = [n for n in t['fits'] if n not in taken]
        if not fit: break
        n = rng.choice(fit); taken.add(n); out.append((t, C[n]))
    if len(out) == 7 and all(out[i][1]['media'] != out[i + 1][1]['media'] for i in range(6)): break
for i, (t, c) in enumerate(out): print(f"{i+1}. {t['title']}  ->  {c['name']}, {c['from']} [{c['media']}]  | {t['study']}")
