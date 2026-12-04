# courier-tv

Short broadcasts for the TV screens in Courier's interiors. Clips are drawn and animated in code with [Remotion](https://www.remotion.dev) and exported as Ogg Theora `.ogv`, the only video format Godot 4 plays natively.

## Setup

Needs Node 22 and FFmpeg with libtheora (the winget build has it).

```powershell
winget install Gyan.FFmpeg
```

```powershell
npm install
```

## Make a clip

```powershell
npm run studio
```

```powershell
npm run render -- MurumantaCheap
```

The output lands in `output/murumanta-cheap/`: the `.ogv` for Godot, a 3×2 contact sheet and the master MP4. Render review stills of single frames, full size and half size, with:

```powershell
npm run still -- MurumantaCheap 30 100 190 --safe
```

## Deliverables

Finished clips live in `projects/<clip>/` with a README (status, contents, how to modify) and a CHANGELOG. `npm run deliver -- <CompositionId>` copies a fresh render there. [INDEX.md](INDEX.md) lists only the files you've approved.

## Add a new clip

Ask your agent to author it. The `author-tv-clip` skill walks the steps: brief, creative choices, beat sheet, code, review at viewing size, render. By hand, the steps are:

1. Create `src/clips/<clip>/` with a `BRIEF.md`, and the components.
2. Register one `<Composition>` in `src/Root.tsx` at 640×360, 24 fps.
3. Follow the screen rules in [AGENTS.md](AGENTS.md).

## Sound

Clips are silent: no voice-over, music or effects. The `.ogv` has no audio track.

## In Godot

Copy the `.ogv` into the game, then play it on a `VideoStreamPlayer` (or a `VideoStreamTheora` drawn to a viewport texture on the TV mesh). For seamless loops, set Video Delay Compensation to 0. Decode one stream per channel and share its texture across screens, rather than one player per TV.

## Licences

Remotion is free for individuals and companies of up to three people ([licence](https://www.remotion.dev/docs/license)). Fonts in `public/fonts/` are under the SIL Open Font License (Alfa Slab One, Jost) and Apache 2.0 (Yellowtail); their licence files sit beside them.
