# Good Stock — "Somebody's bees"

**Status: approved for use** (2026-12-02)

A 30-second promo for *Good Stock*, an evening drama about the cooperative families who hold lupine verge shares in Courier's present. No faces: the location is the cast. Bloom week, every lane registered pink, and one spike, blue below and pink above, has come up in a family's share. "Somebody's bees have been busy." A sealed sample sits on the registry post and a bumblebee lands on it: "Results tomorrow." The shot freezes in the show's plum cliffhanger tint; the title and "Weeknights 19.30" land on it.

## Files

| File | What it is |
| --- | --- |
| `good-stock-bees.ogv` | The deliverable. Ogg Theora, 640×360, 24 fps, 30 s, silent (no audio track). Play it in Godot with a VideoStreamPlayer. |
| `good-stock-bees.contact.png` | Six frames across the clip, for a quick look. |
| `good-stock-bees.master.mp4` | Near-lossless H.264 of the same render, for watching outside Godot. |

## Contents

| Time | On screen |
| --- | --- |
| 0.0–5.25 s | Drone over the curving corridor: pink stretches, wild blue beyond, birch and spruce, a red shed. "Bloom week." |
| 5.25–11.25 s | Hand-held dolly along the registered edge. "Every lane registered pink." |
| 11.25–17.0 s | Long lens; focus racks from a near pink plant to the two-tone spike. "Somebody's bees have been busy." |
| 17.0–21.0 s | Macro: the sealed sample tube on the marker post; a bumblebee lands on it. "Results tomorrow." |
| 21.0–30.0 s | Cut back to pink, the drift plant and blue; freeze with plum tint. "Good Stock", "Weeknights 19.30" |

World theme: Courier's lupine note (stock pink, wild blue, drift two-tone; bees carry the cross; a sample decides a contested flag; stretches cut in bloom week). Inventions on screen: the show and its name, the plot, the slot, the plum graphics and freeze, the location's layout, the marker posts' pink band, the sample tube and the bee. All are listed in the source brief.

## Modify it

- **Source:** `src/clips/good-stock-bees/`. Composition id `GoodStockBees`.
- **Read first:** `BRIEF.md` there (commission, inventions, beat sheet). Research: `research/soap_promos_2026_12_02.md`. Lore: `C:/courier-lore/notes/lupine.md`. Follow the `author-tv-clip` skill.
- **How it's built:** a 3D location in `@remotion/three` (WebGL through Chrome's ANGLE renderer, set in `remotion.config.ts`). `layout.ts` lays out the curving road, rolling ground and registered stretches and seeds every plant; `geometry.ts` builds florets, leaves, trees, ground strips and the shed; `bee.ts` the bumblebee; `Field.tsx` instances it all, sways it with a frame-driven breeze and flies the bee; `shots.ts` holds the cuts, camera moves and focus (`CUT`, `BEE_PATH`); `Film.tsx` draws the sky and renders each focus layer on its own canvas for the lens blur. Supers, freeze tint and title card are in `Graphics.tsx` (`ON` holds their frames). Colours in `palette.ts`.
- **Keep:** pink stock, blue wild and the two-tone drift plant in their lore colours; solid plates under every super; the end frame with pink left, drift centre, blue right; no faces; the freeze stills picture and grain together for the loop.
- **Rebuild:**

```powershell
npm run still -- GoodStockBees 40 200 280 340 470 640 --safe
npm run render -- GoodStockBees
npm run deliver -- GoodStockBees
```

## Not done

- Not yet seen on an in-game screen.
- No broadcaster is named on the end card; Courier has none yet.
- The .ogv is far larger than the earlier clips (foliage and grain cost bits); not tuned.
