# Viral playbook

This is the living strategy. Every run that writes posts reads it first. The weekly trend scout rewrites the "Right now" section every Monday from fresh research and our own numbers. Keep it short and concrete. Last updated: 2026-11-24 (24 Nov plan added).

## Principles that don't change
- **Win the first second.** The first frame must already say something that stops the thumb: drama, a secret, a dare, a hot take. No intros, no logos, no labels.
- **Watch time and replays decide reach.** Build curiosity that only resolves at the end (a redact reveal, a twist, a countdown), and keep the video short (7–20s).
- **Sends beat likes.** Make things people send to one specific friend ("send this to your month twin", "don't show this to your best friend").
- **Comments come from tension, not instructions.** Pick a side, rate it, guess, confess. Never "comment YES" or "tag a friend": those are treated as engagement bait.
- **Steal formats, not content.** Find outliers anywhere (a post doing 3x+ its creator's normal views), copy the *structure*, and write our own words for our niche.
- **Look organic:** no brand marks, no format labels, captions like a person typed them.

## Tactics to use (from studying top creators, incl. Robert McKeaveney's breakdowns)
- **Pause challenge:** "Only 1% can pause at the right time 👀". One storyboard scene gets a `secret` that shows for exactly one frame. People rewatch, scrub and comment what they saw. Use about 1 in 8 posts, and make the secret worth finding: a confession, the twist, a funny line.
- **Outlier remix:**
  - When `log/metrics.json` marks a post `outlier: true` (2x+ the account's median views), make 2 variations of it straight away: same format, new hook or new story.
  - The format earned that, not the words.
- **Repost rule:** after about 30 days, repost the best post with one thing changed (the hook line, the colours or the ending). The audience has turned over by then.
- **Retention shape:** a hook in second 0, a turn or escalation every 2–3 seconds, and the payoff at the very end.
  - If a format's views hold but watch time is low, shorten it.
- **Highlight the thing:** circles, arrows or a colour pop on the key word (`slam` already colours the last word).

## Views plan (started 2026-11-18, reviewed 2026-11-25 and 2026-12-01)
**Review 1 Dec (medians per account; log/metrics.json of 1 Dec 05:41):**
| Stories | posts | views | watch s | skip % | shares | comments |
|---|---|---|---|---|---|---|
| 14-17 Nov, 10/day | 30 | 124 | 4.9 | 55 | 1 | 0 |
| 18-23 Nov, 3/day | 19 | 150 | 5.9 | 46 | 3 | 0 |
| 24-30 Nov, 4/day | 23 | 160 | 6.2 | 41 | 7 | 2 |

| Brand | posts | views | watch s | skip % | shares | comments |
|---|---|---|---|---|---|---|
| 14-17 Nov, 10/day | 30 | 152 | 2.8 | 80 | 0 | 1 |
| 18-23 Nov, 3/day | 19 | 150 | 6.0 | 46 | 21 | 1 |
| 24-30 Nov, 4/day | 23 | 112 | 6.5 | 41 | 8 | 2 |

- Fewer posts a day keeps helping retention on both accounts (skip 55-80% down to 41%, watch time up). Stories views rose steadily; brand views fell in the 4/day week (112) even though people watched longer.
- Spoken-hook test: 15 voiced vs 14 silent. Voiced skip 36.1% vs 41.3% (5.2 points lower), watch 7.2 s vs 6.6 s, but views 122 vs 164 and no shares on either. That technically meets the "voice every TextReel" bar set on 25 Nov, but it conflicts with Muneer's newer direction (30 Nov to 1 Dec: organic, music-led posts, no AI voice), so it was NOT switched on. It's Muneer's call.
- ig-rate-05 never got any reach (0 views, 0 reach since posting). Likely held back by Instagram; worth Muneer checking it in the app.
**Diagnosis:** after 60 posts, every Reel lands at 100–200 views with almost no likes, comments or shares, and no outliers. When everything stalls in the same range, the problem is the account's trust and the retention signals, not one weak hook. Two things made it worse: a brand-new account jumping to 10 near-identical videos a day (it reads like a content farm), and nothing telling us *where* viewers swipe away.

**What changed:**
1. **Posting: 3 a day per account** (the 12:40, 18:40 and 22:40 runs). The other runs only reply to comments. Run this for 7 days, then compare the median views with the 10-a-day week.
2. **Retention numbers:** `metrics.mjs` now saves `avg_watch_s` (average watch time) and `skip_rate` (% who swipe away in the first seconds) for every Reel. Judge formats on these first. A good Reel holds a viewer for most of its length and has a skip rate well under 50%.
3. **Queue reordered:** winners go first, with a weighted mix so the same format never runs back to back. Stories: unpopular opinions, hot takes, red flag or fair, text stories, rate it, tier lists. Brand: hot takes, unpopular opinions, tier lists, POV, deep questions. Losers moved to `plan/parked.json`.
4. **Storyboards** drop to about 1 in 4 until they beat the median. They averaged 106 views on stories, below the account's 130.

**Rules for every new post from now on (retention first):**
- **6–10 seconds.** Short Reels get finished and replayed, and a replay counts as watch time. Only stories that need it go longer.
- **Frame 0 is the hook,** in big, high-contrast text in the middle third of the screen (not hidden under the caption or the buttons). Never fade in from black.
- **The last frame leads back into the first** (a loop), or ends on a question that makes people rewatch.
- **One idea per video,** and the caption's first line repeats it in plain words people search for, e.g. "splitting the bill on a first date". Use 3–5 hashtags about the topic, not the same generic set on every post.
- **Ask a question people want to answer:** "which one and why", "be honest", "what would you do". Never "comment YES".

**First retention numbers (18 Nov, 54 Reels with watch time and skip rate):**
- **Movement in the first second decides everything.** The still `gradient` background (every brand text post) had an 80% skip rate and 2.2s average watch time. Text over the moving `ring` background had 38% skip and 6.3s watch, the best of all. Tier lists did 43% and 5.8s. The still gradient is now banned.
- **The stories account held viewers far better than brand** (skip 35–60% vs 68–98%), almost entirely because of the backgrounds.
- **Storyboards lost 69% in the first seconds** (4.0s watch, 11 posts), even though they're animated. Their first frame doesn't stop people. Keep them at 1 in 4, and open every one with the boldest line already fully on screen over a moving background.
- **Chat stories and voice stories hold the people who stay** (7.8–9.2s watch), so story formats work once the opening lands.
- **Targets:** skip rate under 40%, and average watch time over 60% of the video's length.

**Review, 25 Nov (median per post):**

| | 14–17 Nov (10/day) | 18–23 Nov (3/day) | 24 Nov (4/day, early) |
|---|---|---|---|
| Stories views / skip / watch | 124 / 55% / 4.9s | 150 / 46% / 5.9s | 162 / 35% / 6.7s |
| Brand views / skip / watch | 150 / 80% / 2.8s | 149 / 46% / 6.0s | 70 / 37% / 8.2s* |

\* The 24 Nov brand posts were only 9–20 hours old at the snapshot, so their views are still climbing.
- **Verdict: keep 4 a day (Muneer's call on 24 Nov), never go back to 10.** Fewer posts didn't cost views, and retention improved every step: skip rate fell from 55–80% to 35–37%, close to the 30% "healthy" line. Watch time is up 40–190%.
- **The problem left is reach, not retention:** views are still stuck at about 150. The next lever is sends and the first test audience, so keep building "send it to…" posts, and use Trial Reels when we reach 1,000 followers.
- **Spoken hook test, first 8 posts:** voiced 31% skip vs silent 39%, too early to decide (rule: 15 voiced posts).
- **Check:** ig-rate-05 (stories, 24 Nov 18:42) shows 0 views and 0 reach after 13 hours. Look at it in the app: it may be held or not eligible to be recommended.
- **Next review:** 1 Dec, with a full week at 4 a day.

**What only Muneer can do (Instagram treats automated likes, follows and comments as spam, so the runs don't):** about 10 minutes a day on each account in the Instagram app. Watch Reels in the niche (relationships, confessions, relatable text posts), like a few, leave 2–3 real comments on bigger pages, and reply to anyone who comments. Pin the best post on each profile. Optionally, add a trending sound to a post in the app.

## 24 Nov plan (Muneer asked for research and fixes in every area, and 4 posts a day)
**Where we are (98 Reels):** since 18 Nov viewers stay longer (stories skip 55% → 46%, watch 4.9s → 5.8s; brand skip 80% → 46%, watch 2.8s → 6.0s), but views haven't moved: about 150 a post on both accounts, best 243. Skip rate barely predicts views (correlation -0.13), so every post is stuck in Instagram's first test audience of about 100–200 people and none has been pushed further. Comments are near zero, and the only real sends were one post (21 shares).

**What the research says (Nov 2026):**
- Instagram ranks Reels mainly on watch time and completion, sends per reach, and likes per reach. Sends matter most for reaching non-followers ([SocialPilot](https://www.socialpilot.co/blog/instagram-reels-algorithm), [Buffer](https://buffer.com/resources/instagram-algorithms/)).
- Skip-rate benchmarks: under 20% good, 20–30% healthy, 30–40% needs work, over 40% a problem ([Retensis](https://retensis.com/blog/instagram-reels-skip-rate-benchmarks-2026)). We're at 36–75%, so **the first second is still the biggest problem**.
- Fixes that work: content from the first second, a high-contrast text hook on frame 0, movement within half a second, and **sound from frame 0 (a spoken line or a sharp sound, never silence)**.
- Keyword captions help Instagram's search and topic matching more than hashtags.
- Replying to comments goes with about 21% more engagement per post ([Buffer, 700k posts](https://buffer.com/resources/instagram-comments-engagement/)). The runs already reply; Muneer's 10 minutes in the app still help.
- Trial Reels (shown to non-followers first) unlock at 1,000 followers. Use them from then on to test hooks.
- Our own best evidence agrees: the one narrated Reel had the lowest skip (33%) and the longest watch (9.2s). Silent text over music averages 47% skip.

**What changed today:**
1. **4 posts a day per account,** at 09:40, 13:40, 18:40 and 22:40 (Johannesburg time).
2. **Spoken hook A/B test:** `TextReel` now reads its hook aloud from frame 0 when `props.voice` is true (render.mjs, Kokoro voice). Every other text post is voiced; entries carry `"ab": "voice"` or `"ab": "silent"`. The 07:40 run reports the comparison. **Decision rule:** after 15 voiced posts, if voiced skip is 5+ points lower, voice every text post.
3. **Voice stories are back,** about 1 in 8 stories posts.
4. **Parked:** storyboards cut to at most 1 in 8 (72% skip, 2.4s watch), storyboard lists, unsent notes (74% skip), and brand hot takes and unpopular opinions (75% skip, 64 median views). 18 queued posts moved to `plan/parked.json`.
5. **16 new posts at the front of the queues,** built on the winners: "which is harder" (the only real send signal), red flag or fair, rate it, finish the sentence, and brand deep questions.
6. **Captions:** no more "Whispers is a place… opening soon" paragraph, which read like an ad. Plain searchable first line, one nudge to answer or send, 3–5 topic hashtags.

**Still to build** (bigger levers, not done in this change): a bigger, centred hook on frame 0 (`center` option, see Ideas to build); storyboard `list` scenes that open full.

## Test batch 28 Nov (from the study chat's PLAYBOOK v3; Muneer said go)
Source of truth for research is now `C:\Users\munee\Videos\VideoStudy\PLAYBOOK.md` (the study chat). This section is how we apply it.

**Account-level fixes first (28 Nov):** the two accounts now post at different times (stories 09:40/18:40, brand 12:40/20:40) and 2 a day each instead of 4. Until 28 Nov every stories post went out within 5 minutes of a brand post. Muneer to check Account status → "What can't be recommended" on both.

**All six go on stories (@whispers_anon), one a day, so the comparison is fair.** Read the 3-second hold, average watch time, reach, comments and shares at 48 hours and 7 days, then give Muneer the links and numbers for the study chat.

1. **Statement:** `ig-tht-01` (already queued, first-person thought).
2. **Prompt:** `ig-ask-01` (already queued, "tell me a confession").
3-5. **Notes from strangers** (new composition `NotesFromStrangers`, to build once footage arrives). Layout copied from Hunter Prosper (PLAYBOOK 8.2):
   - 0-6s: hands writing the question on a card (Muneer films it), question as large white text, no voice, quiet song.
   - Then 3 notes, 48-64 words each, about 15s per note, each over one continuous calm clip; cut on the note change.
   - Captions: white sans-serif, centred, 2 lines, 2-5 words at a time, lower middle, phrase by phrase.
   - Last 2s: "What would yours say?" Caption ends with an invitation to write theirs in the comments.
   - **Notes must be real:** written by people Muneer asks (friends, family), anonymous, by hand on a card. Fallback only if that fails: notes written by Claude, tagged "dramatised" on screen and in the caption.
   - Questions: (a) "What's something you never got to say to someone?" (b) "What do you wish your parents knew about you?" (c) "What moment would you live again if you could?"
6. **Low-poly "you" story** (Blender on Muneer's PC, about 45s, silent captions, soft piano). Dramatised tag.
   - Frame 0: "You get one more ordinary day with your dad." and a clock "24:00:00" already ticking (every frame changes).
   - 3s (21:14:08) morning kitchen, he burns the toast: "He burns the toast. Like always."
   - 10s (15:02:51) the car, he sings off-key: "This time you don't change the station."
   - 18s (09:47:30) the garage, he explains how to fix something: "You actually listen."
   - 26s (03:12:09) dinner: "He asks if you're okay. You say yes. You mean thank you."
   - 34s (00:41:00) the porch at night: "You still haven't said it."
   - 40s the clock runs out to 00:00:00 and freezes.
   - 42-47s end card: "What would you do with the last hour?" / "SAY IT or JUST STAY" (A or B) / "send this to your dad".
   - Caption: "one more ordinary day with your dad. what would you do with the last hour? say it, or just stay? Dramatised story." plus 3-4 hashtags.
   - Style: flat colours, chunky shapes, warm light, no faces with detail (the low-poly look of tinyplanetlab and _paradox_pixel). Part 1 of a "One more day" series (mom, best friend, grandparent next).

## Right now (updated weekly by the trend scout)
Scout run 2026-12-07 (our 162 posts to 6 Dec, `log/metrics.json` of 7 Dec 04:13 UTC; research from 1–6 Dec 2026).

**What's working on our accounts** (still no outliers: nothing at 2x median on either account):
- **Medians:** stories 142.5 views (74 posts with reach; 7 more got 0–2 views), brand 145 (81 posts). **The last week is the worst yet:** since 30 Nov stories 128 views, 4.4 s watch, 62% skip (7 posts with reach); brand 104 views, 2.9 s, 75% skip (11 posts). That's the SaidReel run, then Thoughts on plain waves + wash music.
- **Held-back posts are spreading:** stories now has 7 posts at 0–2 views (ig-tht-05 1, ig-tht-06 2 after 20 h), and **brand had its first one** (igb-tht-06, 3 views after 18 h). Both of the 6 Dec look-A posts are among them. Muneer: check Account status → "What can't be recommended" on both accounts.
- **Best formats by views and hold (all-time medians):** stories: **red flag or fair 180 views, 7.2 s, 38% skip** (9 posts; best ig-flg-06 247, ig-flg-04 204), which is harder 168 / 6.5 s / 41%, finish the sentence 160 / 5.8 s / 43%. Brand: **which is harder 168 / 6.9 s / 41%**, finish the sentence 151 / 5.8 s / 44%, would you rather 148 / 6.6 s / 46% (2 comments), rate it 145 / 5.7 s / 48% (best igb-rate-05 269), deep question 137 / 6.5 s / 44%.
- **Thoughts have dropped to the bottom:** stories 130 / 4.7 s / 68% skip, brand **82 / 2.4 s / 72% skip** (6 posts). The early ones did well (igb-tht-01 221, 1 share) but every Thought since 3 Dec sits at 64–131. Part of that is the look and sound change, so the look test will tell; until then Thoughts are 1 in 2 new posts, not 2 in 3.
- **Sends and comments still come only from asks and "which is harder to say":** ig-ask-01 (5 shares, 2 comments, 1 save) and ig-ask-02 (197 views) are stories' best engagement; brand's 21-share igb-cho-01 ("Which is harder to say?") and 7-share Dear Santa storyboard igb-sb-13 are still its only real sends.
- **Look and sound test (6–12 Dec):** 3 posts in so far (A: ig-tht-06 2, igb-tht-06 3; B: ig-rate-03 62). Too early; decide on 12–13 Dec as RUN.md says.

**What the research says this week:**
- **No ranking change for us.** The newest confirmed changes: unlabeled realistic AI images and video lose recommendation eligibility (2 Dec; our text posts aren't affected), and from Meta's Q3 call (21 Oct) Reels are now ranked as sequences and **nearly 45% of recommended Reels are under a day old**, so the first hours decide each post ([Keywords Everywhere tracker, read 7 Dec](https://keywordseverywhere.com/news/instagram-algorithm-updates/)). Sends per reach and watch time remain the named top signals; no new statement from Mosseri on them.
- **December text trends with real volume** ([NewEngen, updated 4 Dec](https://newengen.com/insights/instagram-trends/); [Startups.co.uk, 1 Dec](https://startups.co.uk/news/social-media-trends-december-2026/)):
  - **"I feel like I haven't done much this year…"** then the proof you did: over 154K Reels. Our version: the hook is the doubt, the turn is one quiet win.
  - **"Dear Santa, I'm a size…"** finished with something that doesn't come in sizes. Runs to Christmas.
  - **"5 stages of being…"**: 5 numbered beats from calm to chaos, under 15 s (original sound in 561+ Reels).
  - **"Wrapped"** year-in-review labels ("top genre", "most played") are everywhere this week.
- **Text templates still circulating from November** ([SocialBee, 26 Nov–3 Dec](https://socialbee.com/blog/latest-instagram-trends/)): "born to… / forced to…", "these can coexist btw", "life never handed me lemons. it handed me…", "things I'd tell my younger self". All are a fixed opening plus one specific twist, which fits our one-line text posts.
- **Hooks:** guides agree on 3–8 words of on-screen text that already carry the tension, and on hooks that name who it's for ([Creator Lane](https://creatorlanehq.com/blog/how-to-write-instagram-reel-hooks), [Fobet Media](https://fobetmedia.com/instagram-reel-hooks/); undated 2026 guides). No new Robert McKeaveney material found this week.

**Formats to lean on this week:**
1. **Red flag or fair (stories) and "which is harder" (both):** our best holds (38–41% skip, 6.5–7.2 s). Give them December topics: exes and Christmas gifts, money, going home.
2. **Seasonal trend templates as one-line posts** (new experiments, 5 per account each): `exp-yearend` ("felt like i did nothing this year. then…"), `exp-santa` ("dear santa, i'm a size…"), `exp-wrapped` ("my 2026 wrapped: top genre…"), `exp-bornforced` ("born to… forced to…"). These replace generic Thoughts: same look, but a hook people already recognise from their feed.
3. **"5 stages of…" as a `rank` TextReel** (`exp-stages`): 5 short beats on screen, no new code needed.
4. **Confession asks** (`exp-askconfess`): still our only comment and send source. One per account per week, year-end angle.
5. **Brand: finish the sentence, rate it and deep questions are back at normal share** (medians now 137–151, above the 100 bar set on 27 Nov). Self-rating questions ("how good are you at…") are brand's best post ever.

**Hooks to try:**
- "felt like i did nothing this year. then i remembered i stopped texting first"
- "dear santa, i'm a size 'replies within the hour, no full stops'"
- "5 stages of being left on read"
- "born to say 'i miss you'. forced to say 'haha we should catch up sometime'"
- "They bought their ex a Christmas present. 'It's just polite.'"
- "my 2026 wrapped: top genre, overthinking. most replayed: one voice note"
- "it's december. tell me the thing you never admitted this year"
- "Which is harder to say this December? I can't afford gifts / I'm not coming home"
- "both true: i miss them, and i'm so glad it ended"
- "How good are you at asking for help?"

**Retire:**
- Generic Thoughts without a trend frame or a hard first five words: down to 1 in 2 new posts until the look test says otherwise.
- "Dear Santa" and "wrapped" posts after 25 Dec; year-end posts after 3 Jan.
- Still retired: SaidReel, meme carousels, bingo and other still images, chat stories, storyboards and pause challenges (66–76% skip), brand hot takes and unpopular opinions, 3am searches, prompt posts, the still gradient, new AI-voiced posts, TierList and TwistReel.

**Ideas to build** (don't build these from a posting run):
- **`stages` layout for TextReel:** the title stays on top and the 5 beats appear one at a time every 1.5–2 s with a big numeral (1–5), instead of the `rank` list, so the post escalates and holds to the end. `{"layout":"stages","title":"5 stages of…","items":[5 lines]}`.
- **`wrapped` layout:** a year-in-review card (2–3 label/value rows like "top genre: overthinking") that types in row by row, with the value of the last row landing on the music's turn.
- **`coexist` storyboard scene / two-line layout:** two lines top and bottom joined by "and" (not "VS"). Still open from last week, along with the bigger tier-list hook, the list scene that opens full, `center` on TextReel and the "No, no, no… yes!" scene.

## Log of experiments
Each line gives the date, what was tried and what happened. The scout appends here.
- 2026-12-11: **sprint widened** (Muneer: films back on brand; keep experimenting; double down on the top format with varied stories, styles and directions). Added search-suggestion (7) and Notes-app (6) posts; the 6 parked Floating Secrets films rotate on brand (captions stripped of 'what would yours say'). Rotation: stories 10 formats, brand 10 incl. film.
- 2026-12-11: **format sprint starts; look test closed early.** Muneer rejected the ring/list look and called out that we kept polishing one template. Fact check: 134 of 177 posts used it (median 131-169 views); every other format had 1-2 tries; the only real outlier was a different format (igb-sec-01 film: 219 views, 17.7 s watch). New faceless formats built (lock screen, redacted note, receipt) with 18 posts, plus the parked whisper cards, list reels and chat stories; each account now rotates 7-8 formats. Films stay off unless Muneer turns them back on.
- 2026-12-09: **whispers prepared** (Muneer asked "what are we selling?": the posts preview nothing about the product). 24 invented whispers on a new app-style card (`layout: whisper`), parked until the look test has a winner, then alternated with thoughts. Bio for both accounts (Muneer sets it in the app): "say the thing you've never said. anonymous. opening soon. follow to be first in."
- 2026-12-09: **check-in, look and sound test day 3** (11 posts, 1-2 per arm per account; no decision until 8+ each). Early read: waves + old music (look-B) has the worst retention on both accounts (watch 2.1-3.7 s, skip 66-81%); the ring arms hold people longer (stories: A 5.8 s / 39%, C 4.2-5.1 s / 45-54%). Old music vs wash under the ring is too close to call. Held back: ig-tht-06 (2 views) and brand's igb-tht-06 (3) and igb-tht-16 (8), so brand now has near-zero posts too. First share in a week: ig-tht-17.
- 2026-12-07: **trend scout.** Our numbers: no outliers; last week was the weakest yet (stories 128 views / 62% skip, brand 104 / 75%), Thoughts fell to the bottom on brand (82 views, 72% skip), and held-back posts reached brand (igb-tht-06, 3 views). Red flag or fair and "which is harder" hold best. New experiments from December trends, marked `"exp"` on each entry (the `ab` field stays the look arm): exp-yearend (ig-tht-15, igb-tht-15), exp-santa (ig-tht-16, igb-tht-16), exp-wrapped (ig-tht-20, igb-tht-19), exp-bornforced (ig-tht-17, igb-tht-17), exp-stages as `rank` posts (ig-rnk-04, igb-rnk-01), exp-coexist as a one-liner (igb-tht-18). Results pending.
- 2026-12-07: exp-askconfess continued with a year-end angle (ig-ask-03, igb-ask-02). December topics on the holding formats: ig-flg-15 (Christmas gift for the ex), ig-hard-08 and igb-hard-05 (December "which is harder"), ig-rate-11, igb-fin-10, igb-rate-09. Results pending.
- 2026-12-06: **skills pass** (Muneer added Viral Swipe File, ViralHunt, Marketing and Marketing Ideas plugins). instagram-growth: our stuck stage is watch time (2-6 s of 7) and then sends (0). Checked the originality gate: no reposts, no remixes posted, so not the cause of the stories zero-reach posts. hook-writer: 14 queued Thought lines rewritten so the tension sits in the first five words. Next tests, in order, each only after the current one has its numbers: (1) the look and sound test (running); (2) Trial Reels via the API (`trial_params` with `graduation_strategy: SS_PERFORMANCE`, shown to non-followers first; Meta docs, IG User Media); (3) hooks from Viral Swipe File's top relationship/confession Reels once its connection works in the scout's session.
- 2026-12-06: **look and sound test starts** (Muneer: try anything, as long as it gets views). Arms rotate per account: A = ball/ring + old music (the 28-30 Nov winner), B = waves + old music, C = ring + wash (now opening at full level; it opened 6-8 dB quiet). wash-piano dropped. Measured openings: old bed -7 to -11 dB in the first half second, wash -21. Decide on 12-13 Dec by views.
- 2026-12-06: **check-in.** Retention collapsed with the new look and sound. The same Thought format went from 4.7-5.8 s watched, 41-57% skip and 181-225 views (28-30 Nov: ball animation, old music) to 2.0-2.5 s, 71-85% skip and 64-131 views (3-5 Dec: plain waves, wash music). Wash vs wash-piano can't be told apart (both poor, 2-3 posts each). Measured: the strings version opens 6-8 dB quieter for the first second; the piano version drops to near silence (-38 dB) between chords. Stories had a 5th post with zero reach (ig-tht-05: 0 views). Shares 0 on every post since 1 Dec. Next: Muneer to decide on a test of the old background against the waves, same music.
- 2026-12-03: **data review (Muneer: find what we're doing wrong and fix it).** Of 149 posts, all sit at 100-270 views: Instagram's test group, then nothing, because shares and likes are near zero. Formats ranked by views and watch: thoughts, red flag, deep question, finish the sentence lead; SaidReel, meme carousels and text stories trail. Changes: 24 new Thought posts lead both queues (2 in 3); SaidReel, meme carousels and chat stories parked; every unposted caption rewritten without questions or calls to engage (25), and the validator now enforces it; text posts show the first five words on frame 0 and the whole line by ~1.5 s (it took 3+ s). Stories' zero-reach posts (ig-rate-05, ig-tier-04, ig-said-02, ig-said-03) need Muneer to check Account status in the app.
- 2026-12-03: **check-in.** Every post since 30 Nov 20:40 was a SaidReel (12 were queued at the front, against RUN.md's 1-in-3 rule), so the music trial can't be separated from the format. SaidReels so far: brand median ~110 views, watch 3-4 s, skip 61-79% (text reels 24-30 Nov: 118 views, 6.5 s, 42%). On stories, ig-said-02 and ig-said-03 had 1 view each after ~24 h, like ig-rate-05 (still 0 reach): stories distribution looks held back. The stories queue was reordered to 1 SaidReel in 3, so the wash music now also runs under text reels.
- 2026-12-01: **music trial, week 2 (Muneer: trial and error it this week).** After his reference reels (ocean over a slowed song, dusk over an ambient drone, sax and piano by a night window): held, slowed, darkened chords at one steady level (`audio/wash_score.js`). Two versions alternate on each account: `wash` (strings under a soft piano) and `wash-piano` (piano alone). Same waves and mood colours. The "dramatised" tag moved into the SaidReel label line (no separate watermark). Review on 2026-12-08: keep the better version; if both are no better than the solo posts of 30 Nov-1 Dec, change one thing (slowing, darkness, chord length) and test again.
- 2026-11-30: **music trial.** From the 20:40 run on 30 Nov, every scored post gets one real instrument played quietly (solo piano, or acoustic guitar for nostalgic, hopeful and relatable), with background colours set by the mood. Before that the music was synthesised. Muneer: trial and error it. Compare on 3 Dec and again on 7 Dec: median `avg_watch_s`, `skip_rate` and views for posts published before vs after 2026-11-30 20:40 on each account, and piano vs guitar among the new ones. If a mood or instrument clearly underperforms, change that mood's recipe in `audio/quote_score.js` (one change at a time) and log it here.
- 2026-11-18: cut from 10 to 3 posts a day per account; queue reordered to the winning formats; losers parked; watch time and skip rate now tracked. Compare median views on 2026-11-25.
- 2026-11-17: storyboards and the pause challenge introduced. Results pending.
- 2026-11-17: identity-statement storyboards ("Not everyone who…": ig-sb-09, igb-sb-05). Results pending.
- 2026-11-17: timestamp cold opens into a chat with a redact payoff (ig-sb-10, igb-sb-08). Results pending.
- 2026-11-17: "Me: / Also me:" setup→punchline storyboards (ig-sb-11, igb-sb-07). Results pending.
- 2026-11-17: two-part story with "Part 2:" as the on-screen hook (ig-sb-12, then ig-sb-13). Results pending.
- 2026-11-17: life-stage line "Money comes back. These years don't." (igb-sb-06). Results pending.
- 2026-11-17: pause challenges with a payoff secret: "the group chat has a second group chat" (ig-pause-02) and "someone is quietly proud of you" (igb-pause-02). Results pending.
- 2026-11-17: more hot takes and tier lists, the best formats on our own numbers (ig-hot-08, ig-tier-03, ig-flg-05, igb-hot-05, igb-tier-02, igb-rate-03). Results pending.
- 2026-11-23: "Which is harder" A/B on the moving ring background, remixing the 21-share brand post (ig-hard-01, igb-hard-01, igb-hard-02). Watch sends per reach. Results pending.
- 2026-11-23: red flag or fair with "is it cheating?"-style scenarios (ig-flg-06, ig-flg-07). Results pending.
- 2026-11-23: life-stage contrast finish-the-sentence, "Everyone my age is…" (ig-fin-04, igb-fin-06). Results pending.
- 2026-11-23: year-end reflection prompts (ig-fin-05 "haven't done much this year", igb-fin-07 "small win nobody clapped for"). Results pending.
- 2026-11-23: seasonal storyboards: NO-vember (ig-sb-14, igb-sb-12; expire 1 Dec) and Dear Santa with a redact payoff (ig-sb-15, igb-sb-13). Results pending.
- 2026-11-23: other posts: rate it "watching stories but ignoring texts" (ig-rate-04), tier list "'We need to talk' texts" (ig-tier-04), friendship tier list remixing the best brand tier (igb-tier-08), deep question (igb-deep-10), rate it (igb-rate-05) and would you rather (igb-wyr-08). Results pending.
- 2026-11-24: 4 posts a day per account (09:40, 13:40, 18:40, 22:40). Compare median views per post with 18–23 Nov on 1 Dec.
- 2026-11-24: spoken-hook A/B on TextReels (`ab: voice` vs `ab: silent`), starting with ig-hard-02, ig-rate-05, ig-flg-09, igb-hard-03, igb-rate-06, igb-wyr-09, igb-fin-09 and every other queued text post. Watch skip rate first.
- 2026-11-24: voice story back as a test (ig-voice-02, ring background). Watch skip rate and watch time.
- 2026-11-24: captions without the "Whispers is a place…" paragraph, with a searchable first line. Results pending.
- 2026-11-28: experiment track started (1 in 4 posts): exp-longstory (ig-lst-01/02, a two-part dashcam story, Part 2 four posts later) and exp-carousel (igb-car-05/06) first, then exp-today and exp-pov. Reason: every format lands at the same reach (~115 accounts), so the ceiling is account-level, not format-level. Scale an experiment at 1.5x the account's median views after 5 posts; otherwise drop it.
- 2026-11-28: watched the top #redditstories Shorts on YouTube (1.8M, 2M and 2M views). All three use the same recipe: (1) a real-looking satisfying video filling the screen (cake icing, watermelon cutting) or AI-generated realistic scenes changing every 2–3 seconds, (2) a person or character on top acting out the story, (3) word-by-word captions and a text-to-speech voice, (4) a fixed comment-bait line at the top (a maths puzzle or "1. 2. 3." ranking that makes people wait for #3), 16–30 seconds long. None of them is text over an abstract animation, which is what most of ours are. Most reuse other people's clips, which Instagram now stops recommending, so we copy the recipe, not the footage.
- 2026-11-30: exp-askconfess continued: "pettiest thing you've ever done" (ig-ask-02). The first one (ig-ask-01) got 5 shares, 2 comments and 1 save, our best stories engagement ever. Watch comments and sends.
- 2026-11-30: exp-thought continued with this week's angles: overthinking a full stop (ig-tht-02) and year-end quiet pride (igb-tht-02). The first two reached 180 and 220. Results pending.
- 2026-11-30: new experiment exp-stages: "5 stages of finding out there's a group chat without you" storyboard (ig-sb-17), from the late-Nov "5 stages of being…" trend. Results pending.
- 2026-11-30: new experiment exp-coexist: "These can both be true." storyboard (igb-sb-14), from the "these can coexist btw" trend. Results pending.
- 2026-11-30: red flag topics as moving tier lists, to stay under the 1-in-4 text card cap: "is it cheating?" moments (ig-tier-06) and texts that live in my head rent free (ig-tier-07). Results pending.
- 2026-11-30: "send it to…" tier lists on brand (igb-tier-09 to -15): hard-to-say phrases (the which-is-harder send play), texts that fix a bad day, things I stopped doing this year, apologies, small kindnesses from strangers, December plans and reasons to text someone you miss. Watch sends per reach. Results pending.
- 2026-11-30: warm-twist fiction on stories: the family chat leak (ig-chat-08), the "I'd do anything for you" nugget test (ig-chat-09), the roommate's wall (ig-twist-03) and the dad's locked box (ig-twist-04). Results pending.

## Ideas to build: from Muneer's reference videos (11 Dec)
- **"Who's gonna tell…" list reel** (@airxashish: 11.2K likes, 5,160 sends, 13.5K saves). Shaky handheld phone footage (not animation), one fixed hook line at the top ("Who's gonna tell vibe coders about…"), and a list that keeps growing in the middle with the newest item highlighted in yellow, about 2 new items a second, over a trending song. It invites sends because each item is a small "ouch, that's me". Our version: "who's gonna tell my ex about…" / "who's gonna tell my mom about…" with a growing list of small truths. Needs real phone footage (Muneer to film 10-20 slow handheld clips: desk at night, rain on a window, the car, a walk). Instagram's trending songs can't be added through the API; use the best of our own music.
- **Something new on screen every 1-2 seconds** (@sina.growthtech): his agent breaks a script into scenes and gives each scene a set number of animations per second. Our text reels change almost nothing after 1.5 s, which matches people leaving at 2 s. When building the next format, plan a visible change every 1-2 seconds (a new line, a cut, a highlight).
- **Formats from the full "35 S-tier ad formats" list** (@byjoeym) that fit confessions without paid ads: Notification (a whisper arriving as a lock-screen notification), Google search (typing "how do i tell my best friend i…" with the autocomplete), Reddit style, Email screenshot, Censored (a whisper with one word blacked out, revealed), Receipt ("what this relationship cost me"), WhatsApp text. The full list: Censored, The truth, Don't be an idiot, X for X, Song playlist, Tap your goals, Native, Let's talk numbers, Science article, Tier list, Venn diagram, Zero stars, Email screenshot, Doodle, Reddit style, Quiz, Daily use does X, Free ticket, Cartoon, Recipes, WhatsApp text, X signs you, Breaking news, Sourcing, Avoid this, Whiteboard, Greenscreen, Receipt, Partnership carousels, Notification offer, Demographic callout, Text on skin, Stat headline, Google search, Side effects.
- Each of these is a test like the others: only after the running tests have their numbers, and kept or dropped by RUN.md's decision rule.

## Ideas to build (from the 28 Nov video study)
- **Satisfying real-world backgrounds of our own:** render 6–10 loops in Blender on Muneer's PC (cake icing, soap or kinetic-sand cutting, marble runs, paint pouring), 1080x1920, 20–30s, and let VoiceStory and TextReel use them as `bg`. This is the biggest visual gap between us and what goes viral.
- **A fixed question at the top for the whole video** in long stories ("Would you forgive her?"), so people comment while they watch, not just at the end.
- **A countdown structure ("3 things… #1 will shock you")** as a new storyboard type, so viewers wait for the last item.
- 2026-11-28: watched Instagram and TikTok in our niche. (1) @touchingwood._ (2,726 followers) posts plain text on a gradient, like us, and gets 2,000–25,000 views a post, with 1.1–1.4M on its best. The difference is the voice: casual, first-person, lowercase thoughts people relate to ("i'm lwk a horrible texter…"), not quiz questions. Every post also has a trending song from Instagram's music library. (2) Their "guys i'm bored pls tell me a random confession" got 36.1K likes, 983 comments and 26.5K sends: asking people to confess in the comments turns the comments into the content. (3) On TikTok, @ashlee.confessions posts "UPDATE:" sagas built on anonymous app messages (25.8K likes, 1,236 comments, 4,482 shares, 3,723 saves on one): a serial with a recurring narrator, and it promotes the anonymous app inside the story, which is exactly the organic Whispers fit. Added exp-thought, exp-askconfess and exp-saga at the top of the experiment list; queued ig-tht-01, ig-ask-01, igb-tht-01 and igb-ask-01.
- **Music gap:** posting through the API can't add songs from Instagram's music library, and every viral example uses one. Test: Muneer posts 1 video a day from his phone with a trending song, and we compare.
- 2026-12-12: **check-in.** Look test closed 11 Dec (not enough posts per arm; Muneer rejected the look), so no decision rule applied. Sprint so far: brand story film igb-sec-02 held viewers 14.7 s with 23.7% skip (best retention yet); sprint thoughts 2.2-2.8 s watch, 70-77% skip. Three more held-back posts 9 Dec (ig-hard-08 14, igb-tht-18 4, igb-ask-02 2). Account status still not reported. Too early to rank sprint formats; next read 15 Dec.
- 2026-12-13: **sprint re-ordered (Muneer, option 1).** Queue now holds only unmeasured reveal formats (censor, receipt, notes, list, search, chat) plus the 5 brand films: 18 stories, 20 brand posts, ending about 22 Dec. Parked 71 posts of measured formats (thought, whisper card, lock, prompt/rate). Next stage per the strategy doc: Whisper Files and What Would Yours Say? films, with control posts.
