# Murumanta — "Still cheap"

**Status: approved for use** (2026-12-02)

A 15-second TV advert for Murumanta instant coffee, for screens in Courier's interiors. The word CHEAP. takes over the screen and never leaves; taste and origin squeeze in around it. Ends on STILL CHEAP.

## Files

| File | What it is |
| --- | --- |
| `murumanta-cheap.ogv` | The deliverable. Ogg Theora, 640×360, 24 fps, 15 s, silent (no audio track). Play it in Godot with a VideoStreamPlayer. |
| `murumanta-cheap.contact.png` | Six frames across the clip, for a quick look. |
| `murumanta-cheap.master.mp4` | Near-lossless H.264 of the same render, for watching outside Godot. |

## Contents

| Time | On screen |
| --- | --- |
| 0.0–2.5 s | Script logo, INSTANT COFFEE |
| 2.5–6.0 s | Jar, then CHEAP. drops in |
| 6.0–9.0 s | CHEAP. shoves the jar off; spoon of crumbs, TASTES GOOD TOO. |
| 9.0–12.5 s | Data hall heat piped into a coffee greenhouse; GROWN IN SCANDINAVIA / ON DATA CENTER HEAT |
| 12.5–15.0 s | Logo, jar, STILL CHEAP. |

World facts and inventions are listed in the source brief. The one invention on screen: the coffee is grown in greenhouses heated by data centers' waste heat.

## Modify it

- **Source:** `src/clips/murumanta-cheap/`. Composition id `MurumantaCheap`.
- **Read first:** `BRIEF.md` there (commission, choices, beat sheet). Follow the `author-tv-clip` skill.
- **Brand look:** traced from the Murumanta vending machine in the user's concept art. Inks are in `palette.ts`; fonts are Yellowtail (logo), Alfa Slab One (CHEAP.) and Jost (tracked lines).
- **Keep:** the "Tastes good too" and "Still cheap" punchlines (user-approved). No prices or numbers: costs in Courier's world are not established.
- **Rebuild:**

```powershell
npm run still -- MurumantaCheap 100 190 260 340 --safe
npm run render -- MurumantaCheap
npm run deliver -- MurumantaCheap
```

Then add a CHANGELOG entry and reset the status to "awaiting approval".

## Not done

- Not yet seen on an in-game screen.
