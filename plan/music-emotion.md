# Music and emotion: what the research says, and how the scores use it

Written 30 Nov 2026 after Muneer asked for research on how music creates emotion on piano, guitar and the other
instruments in the videos. `audio/quote_score.js` follows this. Change this file and the recipes together.

## First rule: less (Muneer, 30 Nov)

The first version built from this research was too much: strings swelling in, a silence before the line, a new
instrument taking the tune, drum hits. Muneer: "it feels overproduced. like its forcing you to feel something." So
the scores now use only the quietest part of what follows: **one instrument, played simply and softly from start to
finish**, in the mood's key and speed (mode and tempo carry most of the feeling anyway). Piano for most moods;
fingerpicked acoustic guitar for nostalgic, hopeful and relatable. One chord per bar, the same figure every bar, a
human's loose timing and touch, and a bar that starts where the quote lands. No swells, no hits, no second voice.
The words do the work. The "How the scores use it" and recipe sections below describe the earlier version
(commit f64e3fa) and are kept as background only.

## What the research found

1. **Mode and tempo do most of the work.** Eerola, Friberg and Bresin (2013) varied six cues in 200 pieces. Linear
   models explained 77-89% of listeners' ratings. Ranked by weight: mode > tempo > register > dynamics > articulation
   > timbre. The cues mostly add up rather than interact.
   - Sad: minor and slow, then softer, legato (smooth) and darker.
   - Happy: major and faster, higher, staccato (short notes).
   - Scary: minor, low register, loud.
   - Peaceful: slow, soft, legato, high register. Loudness and timbre matter more here than for the other emotions.
2. **What lets an instrument sound sad** (Huron, Anderson and Shanahan 2014): small pitch movements (the strongest
   predictor), dark timbre, low notes, playing quietly, and "mumbling". Underneath it all is low energy. Cello and
   low piano fit; bright, plucky, jumpy parts don't.
3. **Plucked vs bowed** (Frontiers in Psychology 2021, six instruments): guitar was rated lowest in tension and energy
   of all the instruments. Plucked instruments rated more positive than bowed ones. Sharp attacks and short notes
   read as positive and energetic. So guitar suits warm, nostalgic, hopeful and light moods; bowed strings suit
   the hurt.
4. **What gives chills and tears** (Sloboda 1991; Grewe et al. 2007; Guhn et al. 2007; Bannister and Eerola 2018):
   - a new or unexpected harmony;
   - a new voice or instrument coming in;
   - a crescendo or sudden change in loudness;
   - the range opening up (lower bass and higher top at once);
   - the **appoggiatura**: a note that leans a step away from the chord and then resolves onto it (Sloboda; the dip
     in Adele's "Someone Like You").
   Context matters: the same device elsewhere in a piece doesn't do much. It works because of what came before.
5. **Film-scoring practice** (UJAM tutorial and others): in a major key, the minor iv chord (F minor in C) feels
   despairing or bittersweet; the major IV feels wistful; a lift to the flat VI (A flat in C) feels hopeful.
   Keep sad tunes simple, slow down at the end (rallentando), let the piano carry intimate moments and add strings
   for the swell.

## How the scores use it

- **Every post has a tune now**, not just chords. It moves in small steps (2), in the mood's direction: sinking for
  sad moods, climbing for hopeful ones.
- **Before the line:** each mood has its own bed (accompaniment), played by the instrument the research points to:
  - tender: broken piano chords;
  - ache: low, still piano chords with a soft cello underneath;
  - lonely: single high piano notes with long gaps;
  - nostalgic and hopeful: fingerpicked acoustic guitar (3);
  - relatable: brisk guitar with a vibraphone tune;
  - awkward: short, late piano stabs;
  - uneasy: a repeating low note, with a cello and viola rubbing a half step;
  - longing: broken piano chords with a solo violin;
  - bold: firm low octaves.
- **Into the line:** the bed swells a little (crescendo), then half a beat of silence.
- **On the line (4), three of the chill triggers at once:**
  - a new harmony (often a borrowed chord: minor iv, flat VI);
  - a new voice takes the tune higher, opening on an appoggiatura. Ache gets a cello (dark, small steps); lonely
    gets a single solo violin; others get the violin section;
  - a deep octave in the bass while the strings come in one section at a time.
- **The ending:** sad endings arrive a little late and lean on a last appoggiatura. Warm endings get a harp roll;
  hopeful endings a glockenspiel. Open endings leave one high piano note in the air.
- **SaidReel:** the ordinary lines get only a soft bed with no tune. The tune first appears on the line that cuts, so
  the new voice is a real arrival.

## Mood recipes

| Mood | Mode, tempo | Before the line | On the line | Ending |
|---|---|---|---|---|
| tender | major, 66 | piano broken chords, piano tune | violins + strings | harp roll |
| ache | minor, 58 | low piano chords, cello bed | cello takes the tune | late, appoggiatura |
| lonely | minor, 54 | sparse high piano | solo violin, light strings | late, high note left hanging |
| nostalgic | major + minor iv, 70 | fingerpicked guitar, piano tune | violins | harp roll |
| hopeful | major, 74, lift to flat VI | fingerpicked guitar, rising tune | violins, big swell | glockenspiel |
| relatable | major, 104 | brisk guitar, vibraphone, short notes | glockenspiel, no strings | light guitar |
| awkward | dorian, 92 | late piano stabs, vibraphone | vibraphone, deadpan | hangs |
| uneasy | phrygian, 76 | low pulse, string drone a half step apart | soft drum hit, solo violin | hangs |
| longing | major, 70 | piano broken chords, solo violin | violin section | late, high note hanging |
| bold | minor, 92 | low piano octaves | drum hit, full strings | resolves |

## Sources

- Eerola, Friberg, Bresin (2013), Emotional expression in music: contribution, linearity, and additivity of primary
  musical cues. https://pmc.ncbi.nlm.nih.gov/articles/PMC3726864
- Huron, Anderson, Shanahan (2014), "You can't play a sad song on the banjo": acoustic factors in the judgment of
  instrument capacity to convey sadness. Empirical Musicology Review.
  https://www.osu.tests.sfulib4.publicknowledgeproject.org/index.php/EMR/article/view/4085
- Perceived affect of six instruments, Frontiers in Psychology (2021).
  https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.732865/full
- Bannister and Eerola (2018), Suppressing the chills (reviews Sloboda 1991, Grewe 2007, Guhn 2007).
  https://www.frontiersin.org/article/10.3389/fpsyg.2018.02046/full
- NPR (2012), The ballad of the tearful: why some songs make you cry (Sloboda on the appoggiatura).
  https://www.npr.org/2012/02/13/146818461/the-ballad-of-the-tearful-why-some-songs-make-you-cry
- UJAM, How to write emotional film music. https://www.ujam.com/tutorials/how-to-write-emotional-film-music/

The instrument credits are in audio/CREDITS.md.
