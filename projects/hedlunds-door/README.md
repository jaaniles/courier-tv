# Hedlunds — "Shut the door"

**Status: approved for use** (2026-12-02)

A 15-second TV advert for the Hedlunds home server, an appliance for people who never want to know what a server is. One locked-off shot of a pine-panelled cupboard: the box is plugged in, its lamp turns green, and the door is shut on it. Ends on SHUT THE DOOR. and the brand line "Still running."

## Files

| File | What it is |
| --- | --- |
| `hedlunds-door.ogv` | The deliverable. Ogg Theora, 640×360, 24 fps, 15 s, silent (no audio track). Play it in Godot with a VideoStreamPlayer. |
| `hedlunds-door.contact.png` | Six frames across the clip, for a quick look. |
| `hedlunds-door.master.mp4` | Near-lossless H.264 of the same render, for watching outside Godot. |

## Contents

| Time | On screen |
| --- | --- |
| 0.0–3.5 s | The cupboard: white box on a shelf, lamp dark, plug lying by it. HEDLUNDS HOME SERVER |
| 3.5–7.0 s | Cut: plugged in. Lamp blinks amber, holds green. THAT'S IT. |
| 7.0–9.0 s | The pine door swings shut; SHUT THE DOOR. builds word by word, DOOR. landing with the latch |
| 9.0–15.0 s | SHUT THE DOOR. large on the wall; HEDLUNDS plate small at bottom right, then "Still running." under it; green light leaks through the vents and under the door |

World facts and inventions are listed in the source brief. Inventions on screen: Hedlunds (founded 1926, see `C:/courier-lore/notes/brands.md`), which also makes the water heater beside the server; the cupboard by the water heater as the server's home; the single amber/green lamp.

## Modify it

- **Source:** `src/clips/hedlunds-door/`. Composition id `HedlundsDoor`.
- **Read first:** `BRIEF.md` there (commission, choices, beat sheet). Research: `research/home_appliance_tech_ads_2026_12_02.md`, `C:/courier-lore/research/brand_names_2026_12_02.md`. Brand: `C:/courier-lore/notes/brands.md`. Follow the `author-tv-clip` skill.
- **Look:** a filmed spot. The camera never moves. Pine, enamel and a grey-blue wall in `palette.ts`; the green lamp is the only strong colour. Fonts: Archivo Narrow (the HEDLUNDS plate and supers).
- **Keep:** the green lamp as the only signal, the door shut on the product, and the slow, boring pace.
- **Rebuild:**

```powershell
npm run still -- HedlundsDoor 60 130 196 300 --safe
npm run render -- HedlundsDoor
npm run deliver -- HedlundsDoor
```

## Not done

- Not yet seen on an in-game screen.
