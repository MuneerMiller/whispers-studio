# Whispers animation upgrade: analysis and plan (@whispers_anon)

This is for @whispers_anon only. @whispers_app keeps its own marketing identity and isn't part of this plan.

Status: plan only. No code, production pipeline, queue or schedule has been changed for this. Nothing is published. No narration is generated.

Reference used: ig-exp-04 ("Why do you say I'm fine?"), the film Muneer watched. Its look matches the films already posted on @whispers_anon. I studied it frame by frame (every 2 s, plus 2 frames a second over the opening shot).

---

## How the films are actually made today

The brief assumes the films come from the Remotion project. They don't, so the plan starts from what's really there.

| Part | How it works now |
|---|---|
| **3D character shots** | Blender (EEVEE) on Muneer's PC. Three shots per film: the opening (A), one near the end (D) and the final shot (E). The characters are built from simple shapes (body, head, eyes, nose, mouth): no skeleton and no face controls. Animation is a handful of keyframed actions: eye blinks, the camera, and an aim point. Rendering takes about 2 s a frame when the PC is free. |
| **2D explainer scenes** | Our own canvas engine (`core.js` / `core2.js`). Every frame is drawn in code as a function of time, then rendered in headless Chrome at 30 fps. Characters are flat circles with dot eyes. Cards, pills, meters and bubbles all pop in by scaling up. |
| **Text** | A word-by-word caption bar (highlight on the spoken word), a chapter tag with a taped note card, and a badge (for example "11:52 pm"). All are timed from the narration's word timings. |
| **Camera in 2D** | One slow zoom over each scene (the "drift"). |
| **Transitions** | A 0.6 s crossfade with a slight zoom between every scene, 3D and 2D alike. |
| **Remotion** | Used by the older formats (chat reels, story reels, `Toon.tsx`). `Toon.tsx` already has cartoon puppets with blinking, breathing, emotions and camera moves. It isn't used by the films, but its ideas can be reused. |

**Limits:**
- The characters can't act without face controls.
- 3D render time grows with every second of 3D.
- The 2D figures don't look like the 3D character, so the two worlds feel separate.
- The crossfade is the only transition.

---

## A. Reference analysis

**What works**
- A warm, soft palette: cream paper, pastel peach, sage, lilac, dusty blue, with a night-blue bedroom for the 3D.
- The clay character: big round head, egg-shaped body, rosy cheeks. Instantly readable and gentle.
- Rounded type and taped note cards. It feels handmade and friendly.
- Spoken-word captions with the current word highlighted. Easy to follow with the sound off.
- The night bedroom ("11:52 pm") frames every film as a private, late-night thought, which suits Whispers.

**What makes it recognisable (keep unchanged)**
- The palette, typography, taped cards and word captions.
- The clay character design.
- The late-night timestamp and the soft lamp-lit room.
- Ending on the room with the opening question returning.

**What feels under-animated**
- **The opening shot:** the character is almost still for 5 s. The only movement is a blink near the end, and the title covers his face. The first 3 seconds, the most important ones, show nothing happening.
- **The 2D characters:** flat circles with two dots. They can't show any feeling, so the "acting" is done by text labels ("hiding it", "theirs went up").
- **One entrance for everything:** every card, pill and label pops in the same way, so nothing feels more important than anything else.
- **Diagrams change values but don't behave:** the blood-pressure meters slide, the jar fills evenly, the umbrella just appears.
- **Long holds:** some compositions sit unchanged for 5–7 seconds while the narration carries on.
- **The top third is crowded:** badge, chapter tag and note card stack up, then the scene's own cards sit below them. The eye doesn't know where to look.
- **The jump between worlds:** every switch between the 3D room and the flat 2D scenes is the same crossfade, so they feel like two different videos spliced together.

**What could be better**
- Make the characters' faces and bodies carry emotion, so text doesn't have to.
- Give the 2D figures the same design as the 3D character, so it reads as one character in two styles.
- Let diagrams build and react as the narration explains them.
- Design transitions where one element becomes another.

---

## B. Animation upgrade plan

**1. Character acting (3D and 2D)**
- **Idle life:**
  - breathing: the body rises slightly, about 0.25 Hz;
  - blinks at irregular intervals of 2–6 s, with an occasional double blink;
  - tiny head drift, and eyes that make small jumps (saccades) instead of staring.
- **Gaze as acting:**
  - looking down before answering;
  - looking away when the line is uncomfortable;
  - slowly looking back at the camera on the turn.
- **Face:**
  - add eyelids (half-closed for tired or sad), brows (worry, surprise, guilt) and a mouth with five or six shapes;
  - no lip-sync, because the narrator isn't the character, but small mouth changes on reactions.
- **Body:**
  - head tilt;
  - a shoulder drop on sad beats;
  - hands that move: hands to the face, fidgeting with the phone, a hand over the heart.
- **Two-character scenes:** the listener reacts slightly after the speaker. That delay is what makes it feel like a conversation.
- **Restraint:** most acting is small. One deliberate, slow move per emotional beat.

**2. Camera**
- **Push-ins only on emotional turns:** for example, the moment of "I'm always angry".
- **Pull-backs to reveal:** the character turns out to be alone in the room, or the phone screen is still lit.
- **Over-the-shoulder and reaction shots** for two-character scenes.
- **Depth of field in EEVEE:** foreground objects slightly blurred (the lamp, the edge of the bed, the phone) to add depth.
- **A move needs a reason:** every camera move is written in the shot list with why it's there.

**3. Environments and lighting**
- **Light tells time and mood:** the phone screen lighting the face from below at night; the lamp switched on at the turn; morning light in the final shot when the film ends on hope.
- **A small set library:** bedroom (have), train carriage (have), kitchen table, bus stop, school corridor. Same materials and palette.
- **Motivated colour:** each film gets one accent colour that also carries into its 2D scenes.

**4. Infographics**
- **Diagrams with physics:** scales tilt with a spring and settle; jars fill with sloshing liquid; meters overshoot and settle.
- **Lines draw themselves:** connections, arrows and timelines trace on as the narrator says the link.
- **Labels attach to things:** a thin leader line, and the label slides along it to its object.
- **Progressive build:** the diagram appears in the order the narration explains it.
- **Metaphors develop:** the "I'm fine" umbrella opens slowly, rain beads on it, and the person under it is still getting wet from the side.
- **2D figures get the 3D character's design:** a flat version with the same head shape, cheeks, eyelids and brows, so they can act too.

**5. Typography**
- **Entrances by meaning:** at least four types, each with a purpose.

| Entrance | Use |
|---|---|
| Stagger | statements |
| Unfold | quotes |
| Slide in | data |
| Assemble | the key line of the film |

- **Kinetic type for one line per film:** the line the film turns on, with words placed physically in the scene.
- **Keywords that do something:** underline drawn on, highlight wiping across, a word that shakes or cracks.
- **A cleaner top third:** badge and chapter tag merge into one small header; note cards only when they add something.
- **Captions stay simple and readable:** two lines maximum, never animated in a way that hurts reading.

**6. Transitions (the biggest upgrade)**
- **Object becomes graphic:** the lit phone in the 3D room flies forward and becomes the 2D card.
- **Silhouette match:** the 3D character's outline freezes and flattens into the 2D figure.
- **Colour carry:** the lamp's warm circle becomes the circle of a diagram.
- **Camera dives:** the camera pushes into the window, and the night sky becomes the dark background of the next graphic.
- **Line carry:** a line drawn in one scene keeps going into the next.

**7. Pacing**
- A meaningful visual change about every 3–5 s, linked to the narration (a new idea, a reaction, a reveal).
- Planned stillness: one or two quiet moments per film, a still character and a slow camera, on the heaviest line.
- The first 3 seconds must contain movement that asks a question: a phone lighting up in the dark, a character flinching, a scale tipping.

---

## C. Technical implementation plan

### Can do now with what we have (free, no new tools)
| Improvement | How |
|---|---|
| 3D idle life (breathing, blinks, head drift) | A Blender Python "acting" script that keyframes the existing head, body and eye objects from a shot list (JSON), plus noise modifiers for small random movement. |
| Eyelids, brows, mouth shapes | Add simple meshes to the existing character (lid caps, brow capsules, mouth variants) and animate their transform and visibility. No skeleton needed. |
| Gaze | An empty object as the "look at" target. The eyes use a Track To constraint, and the target is keyframed per beat. |
| 3D camera moves and depth of field | Keyframed camera on a dolly path, EEVEE depth of field with an animated focus object. |
| 2D characters that act | Redraw the 2D figure in `core2.js` in the 3D character's design, with lids, brows, mouth, breathing and blinks, driven by the same kind of beat list. |
| Diagrams with physics | Spring and settle helpers, path drawing (draw a fraction of a path), sloshing fill, leader-line labels. All pure canvas code. |
| Text entrances by meaning | Four entrance functions in the engine, chosen per card in the episode spec. |
| Object-to-graphic transitions | Blender already renders the scene, so we know where the phone, lamp and window are on screen. We render the transition frame, then the 2D engine draws the matching shape in the same place and morphs it. |
| Colour and line carry | Engine transitions that take a shape and colour from the outgoing scene. |

### Needs more assets or capabilities (still free)
- **A proper rig:** a skeleton with hands (Blender's free Rigify, adapted to the clay proportions). It unlocks gestures, posture and walking. About a day of building and testing.
- **Face shape keys:** smoother expressions than separate meshes.
- **More sets:** kitchen, bus stop, corridor. Each is about half a day.
- **Render passes:** an object-ID or mask pass from Blender, so transitions can cut a character out exactly.
- **Render time:** more 3D seconds means more PC time. At about 2 s a frame, 40 s of 3D is about 40 minutes when the PC isn't busy. The PC needs to be free while rendering, as we saw today.

### Ambitious (a different approach)
- **Build the infographics inside Blender** with Grease Pencil and geometry nodes, so 3D and 2D share one space and every transition is a real camera move. That's the most seamless result, but it's much slower to make and render.
- **Cloud GPU rendering:** paid, so not recommended under the free-tier rule.
- **Swapping our 2D engine for Remotion:** possible, but no real gain. Our engine already renders frame-exact canvas. Keep it, and port the useful ideas from `Toon.tsx` instead.

---

## D. Three demonstrations

Each one is short (10–20 s), silent apart from music, and built only after approval.

### Demo 1: a cinematic character conversation (3D, about 18 s)
Two clay characters on the bedroom floor at night, one phone between them.
1. **0–3 s:** a wide shot, dark room. The phone lights up between them. Both faces turn blue-white. The left character looks at it. The right character doesn't.
2. **3–6 s:** over the right character's shoulder onto the left one, who picks up the phone, reads it, and their brows lift slightly. Breathing visible.
3. **6–9 s:** reverse angle. The right character asks something (a mouth change and a small head tilt). The left character looks down before answering. Hold.
4. **9–12 s:** close-up on the left character. Eyelids half lower. A tiny smile that doesn't reach the eyes: "fine". Depth of field softens the background.
5. **12–15 s:** slow push-in on the right character, who doesn't believe it. A very slight lean in.
6. **15–18 s:** pull back to wide. The left character slowly looks back up at the other one. The lamp clicks on.

### Demo 2: a psychological infographic (2D, about 15 s), "Bad is stronger than good"
1. **0–2 s:** an empty balance scale draws itself, line by line, on cream paper.
2. **2–5 s:** five small sage "good day" blocks drop onto the left pan one by one. Each lands with a little bounce and the scale tips gently left.
3. **5–7 s:** one coral "cringe moment" block falls onto the right pan. The scale slams right, overshoots and settles. The good blocks jump slightly.
4. **7–10 s:** labels slide along leader lines to each pan ("5 good days", "1 moment"). A thin line draws from the coral block up to a thought bubble above a 2D character, who flinches. Their eyelids squeeze shut.
5. **10–13 s:** the thought bubble replays the coral block, bigger each time: three echoes, each fainter.
6. **13–15 s:** stillness. The scale holds. The word "stronger" assembles under it, letter by letter.

### Demo 3: from 3D room to infographic, seamlessly (about 15 s)
1. **0–3 s:** the 3D bedroom at night. The character lies on the bed and the phone glows on the blanket. A slow push-in towards the phone.
2. **3–5 s:** the camera reaches the phone. Its screen fills the frame, and the 3D screen glow blooms to the cream of our paper colour. The phone's rounded rectangle stays exactly in place and becomes a flat 2D card.
3. **5–8 s:** on the card, a message bubble ("i'm fine :)") detaches and floats up. It becomes the first point of a line that draws itself across the page.
4. **8–11 s:** along the line, small 2D versions of the character appear at moments ("at work", "with mum", "at 3 am"), each with a different face: tired lids, forced smile, eyes open in the dark.
5. **11–13 s:** the line curls back down and forms the outline of the character's head. The silhouette fills with the 3D character's colours.
6. **13–15 s:** a match dissolve inside the silhouette back to the 3D close-up of the character's face in bed, eyes open, looking at the ceiling.

---

## What happens next
1. Muneer reviews this plan.
2. On approval, I build Demo 1, 2 or 3 first (his choice) as a silent test, with no change to the production films.
3. Only once a demo is approved does the upgrade go into the production engine.
