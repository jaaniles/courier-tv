---
name: author-tv-clip
description: Author or revise a Courier in-game TV clip (advert, news item, programme bumper) in this Remotion project, from brief to the .ogv Godot plays. Use for any new clip, any change to an existing clip's look, copy or timing, and for reviewing a render.
---

# Author a TV clip

A clip is a short broadcast shown on small screens inside Courier's interiors. The player sees it at 640×360 or smaller, often from across a room, always without sound: clips are silent. Read [AGENTS.md](../../../AGENTS.md) first for the screen rules and folder layout.

## 0. Producers: start clean, log every prompt

If origin is a fork, you work for an outside producer (AGENTS.md "Outside producers"; their guide is [PRODUCERS.md](../../../PRODUCERS.md)).

- A new clip starts from current upstream: `gh repo sync <fork>`, then `git switch main` and `git pull`. A revision starts on its `clip/<clip>` branch; read the showrunner's feedback with `gh pr view <number> --repo <upstream> --comments`.
- Every prompt is provenance. Claude Code logs it by itself. Any other agent logs each of the producer's messages verbatim before acting on it: write it to a file and run `node scripts/log-prompt.mjs --agent <agent> --model <model> --clip <clip> --file <file>`. Log messages from before the clip had a name once it has one.

## 1. Find the commission

Write the brief into `src/clips/<clip>/BRIEF.md` before any code:

- Who pays for this broadcast, and what one thing should the viewer remember?
- Where is it seen: which kind of room, how far from the screen?
- Which world facts does it rest on? Read the lore repository (its path is in `COURIER_LORE`; see "Other repositories" in AGENTS.md) and cite the note as `lore:<path>`. Before naming a brand, read `lore:notes/names.md` and `lore:notes/brands.md`. Without the lore, every world fact is an invention. Invent only what the brief leaves open, and list each invention in the brief so the user can veto it.
- What does the issuer already look like? If the brand exists in Courier (packaging, a sign, a machine), trace its colours and lettering to that artifact and record them.
- How do real adverts for this kind of product work: claim order, how the product and its specs are shown, mandatory lines, what the packaging signals? Use **tv-research**: cheaper gatherers collect, you synthesize, findings go to `research/`. Skip what `research/` already covers.

Public copy is English. Nordic place and brand names keep their spelling.

## 2. Make the creative choices on purpose

Load **antialgorithm** for every choice the brief leaves open: the concept, the one strong visual decision, the method and the copy. Write the default in one line ("the default here is X") in BRIEF.md, then the choice you made and its one-sentence reason from this project. Run its `moves.py` before showing and record the main move after.

Load **anti-slop** to pick a production method that explains the shapes, edges, palette and lighting, and to review the result (step 5).

## 3. Plan the motion

Load **motion-design** for timing, easing and choreography. Where it conflicts with antialgorithm or anti-slop (for example "always add an ambient layer"), the project skills win: nothing moves without a job.

Write a beat sheet in BRIEF.md: each beat's time range, what the eye lands on and the words on screen. There is no sound, so every line must be on screen long enough to read: allow at least 0.4 s per word. Leave the last half second still so the clip can loop.

## 4. Build it

Load **remotion-best-practices** and follow its router into **remotion-markup** (and **remotion-interactivity** for structure). Say "Remotion" explicitly when delegating; agents otherwise drift to plain HTML.

- One folder per clip in `src/clips/<clip>/`, registered once in `src/Root.tsx`.
- Use the kit in `src/kit/`: screen constants, safe area, minimum text sizes, the stepped-frame rule and the fonts. Add to the kit only what a second clip would also use.
- Draw everything in code (SVG, CSS, canvas, `@remotion/three`). Generate repeated marks (crumbs, dots, hatching) with a seeded function, never by typing coordinates.
- Only when code draws something badly (a face, a character, a painted plate), generate it with Codex CLI as AGENTS.md "Generated artwork" describes, and record the prompt in BRIEF.md.
- Every animation is a pure function of the frame. No `Math.random()` without a seed, no CSS transitions, no `Date`.

## 5. Review at viewing size

Render stills of every beat with `npm run still -- <CompositionId> <frame> <frame> ...`. Each still is saved at full size and at half size (the size a screen across the room shows). Open both.

Check with anti-slop: what catches the eye first in each still, whether the one thing to remember survives at half size, competing focal points, merged silhouettes, copy that runs off its block. Name a specific failure before changing anything, change its cause, keep what works.

Then run `npm run render -- <CompositionId>` and open the contact sheet and the video. Judge timing and the joke from the video; the contact sheet only proves the frames.

## 6. Deliver

`output/<clip>/` holds `<clip>.ogv` (Theora for Godot, no audio track), the contact sheet and the master MP4. Run `npm run deliver -- <CompositionId>` to copy them into `projects/<clip>/`, then write or update that folder's README (status `awaiting approval`) and CHANGELOG as AGENTS.md describes. Never add an INDEX.md row yourself: ask the user to approve it.

For a producer, skip `deliver`. When the producer is happy with the cut and says to send it ("go", "send it"), run `npm run submit -- <CompositionId>`. It commits, re-renders from the commit, writes `PROVENANCE.md`, pushes and opens or updates the pull request. If it stops, fix what it names and run it again. Give the producer the PR link.

Report the .ogv size, what you checked and what you did not check (for example: not seen on an in-game screen).
