# AGENTS.md

In-game TV clips for **Courier**, a Godot 4.6 game. Each clip is drawn and animated in code with Remotion, then exported as Ogg Theora `.ogv` for Godot's VideoStreamPlayer. The user is the showrunner: they own the brief and the taste. You own the code, the motion and the review.

## Skills: load them, every time

| When | Skill |
| --- | --- |
| Any clip work, start to finish | `author-tv-clip` (the workflow; it calls the others) |
| Studying real brands, adverts, packaging, products, specifications, broadcast formats; any research | `tv-research` (cheaper models gather, you synthesize) |
| Every open creative choice: concept, copy, layout, colour | `antialgorithm` |
| Choosing the production method, and reviewing every still | `anti-slop` |
| Timing, easing, choreography | `motion-design` |
| Writing Remotion code | `remotion-best-practices`, which routes to `remotion-markup`, `remotion-interactivity`, `remotion-render` |

Precedence: the user's words, then this file and [TASTE.md](TASTE.md), then `antialgorithm` and `anti-slop`, then `motion-design` and the Remotion skills. Ignore `motion-design`'s Creator MCP suggestion and its "always add an ambient layer" rule: nothing moves without a job.

Skills live in `.agents/skills/`. `npm install` links them into `.claude/skills/` for Claude Code. Skills run `python3`; where that command is missing (often on Windows), use `python` or `py`.

## Other repositories

Two private repositories feed this one. Neither has a fixed location, and a contributor may have neither.

| Repository | Holds | Its path |
| --- | --- | --- |
| Lore (`courier-lore`) | World seed, `notes/`, `research/` | `COURIER_LORE` environment variable |
| Game (`courier`) | `docs/art_style.md`, `docs/shutter_board_posters.md` | `COURIER_GAME` environment variable |

- If a variable is unset, ask the user once where that checkout is. If they don't have it, carry on and list every world fact the clip uses as an invention.
- Cite their files as `lore:<path>` or `game:<path>`, for example `lore:notes/brands.md`. Never write an absolute path into this repository: it must work on Windows and macOS from any folder.

## Defaults

- **Length: 15 s** unless the user names another.
- **Render without asking.** Stills, the full render and `npm run deliver` are part of authoring a clip here. This overrides the Remotion skill's "only render if the user is very explicit".

## The screen

- **640×360, 24 fps.** Motion is held on twos (`HELD` in `src/kit/screen.ts`, which uses `interpolate`'s `posterize`). Smooth motion is allowed only where a real camera or machine would make it.
- **Safe area:** readable marks stay 48 px from the sides and 36 px from the top and bottom. Check with `--safe` on stills.
- **Minimum type:** 50 px for the line the viewer must read, 26 px for anything else readable. Smaller marks are texture, not text.
- **Silent.** Clips have no sound: no voice-over, music or effects. Pictures and type carry everything.
- **Seen small.** The one thing to remember must survive at half size (the `.half.png` stills).
- **No screen effects baked in.** Scanlines, glass glare and curvature belong to the in-game TV shader. Bake only marks of how the broadcast was made (print, paper, camera).
- **Loops.** The last half second is still and settled so the clip can repeat.
- **Public copy is English.** Nordic names keep their spelling (`game:docs/shutter_board_posters.md`).

## World and art

- Lore lives in its own repository (see Other repositories). Near-future Nordic, an unfinished ecological transition, agents and platforms everywhere, physical presence rare. Cite the note behind each world fact a clip uses; list inventions in the clip's BRIEF.md.
- Before naming a brand, read `lore:notes/names.md` (naming fashions by era) and `lore:notes/brands.md` (existing brands).
- This repository holds no world facts. When the user approves a clip, propose its inventions to the lore repository, following that repository's `AGENTS.md` and `lore-note` skill.
- Courier's art style (`game:docs/art_style.md`) is stylized realism. A broadcast is an object in that world: an advertiser's own artwork, a channel's graphics. Match the issuer, not a generic "TV look".
- **Default to programmed graphics:** SVG, CSS, canvas, `@remotion/three`. Products, type, sets, diagrams and motion all come from code.

## Generated artwork (Codex CLI)

Use image generation only for what code draws badly: faces and presenters, organic characters, painted or photographic plates. Write in the clip's BRIEF.md why code couldn't carry it. Check the first output closely. Run from the repository root:

```sh
codex exec --skip-git-repo-check -s workspace-write -C . '$imagegen <prompt>. Flat solid #00ff00 background.'
```

- Keep the `$imagegen` prompt in single quotes so the shell (PowerShell, bash or zsh) doesn't expand it. Add `-i <file>` to pass a style or composition reference.
- The tool chooses its own file name and size. Take the newest PNG from `.codex/generated_images/<session>/` in the user's home folder, not a path Codex says it copied to.
- Transparent backgrounds are unreliable. Ask for flat chroma green, key it out with FFmpeg (`colorkey`) and confirm the PNG has alpha.
- Resize to the size the clip shows it at, save it to `public/clips/<clip>/`, and place it with Remotion's `<Img>`. Draw everything around it in code, in the same inks, so the picture belongs to the sheet.
- Record each generated image's prompt and the date in BRIEF.md under "Generated assets". Steam asks for AI-content disclosure, and this is the record.
- Each image uses up Codex usage limits several times faster than a normal turn. Generate as few as the clip needs.

## Layout

| Path | Holds |
| --- | --- |
| `src/kit/` | Shared screen rules, easings, fonts, seeded crumbs, paper grain, safe-area overlay. Add only what a second clip would use. |
| `src/clips/<clip>/` | One clip: components, `BRIEF.md` (commission, inventions, beats). |
| `src/Root.tsx` | One `<Composition>` per clip, 640×360, 24 fps. |
| `src/private.tsx` | Git-ignored. Compositions for clips kept out of the repository (real organizations' artwork used with permission); list their folders in `.git/info/exclude`, not `.gitignore`, so their names never reach the repository. Root.tsx loads it when present. |
| `public/fonts/` | Font files and their licences. Never load fonts from the network. |
| `public/clips/<clip>/` | The clip's generated images (see Generated artwork). |
| `scripts/` | `render.mjs`, `still.mjs`, `deliver.mjs`, `submit.mjs`, `receive.mjs`, `log-prompt.mjs`, `link-skills.mjs`. |
| `research/` | Findings from `tv-research`, one file per topic. |
| `output/` | Work-in-progress renders (git-ignored). |
| `projects/<clip>/` | Delivered files (git-ignored, local only), `README.md`, `CHANGELOG.md` and, for outside clips, `PROVENANCE.md`. See below. |
| `.provenance/` | Git-ignored log of every prompt, written by the Claude Code hook in `.claude/settings.json`. |
| `INDEX.md` | Approved deliverables, one row per file. |

## Projects and the index

Every clip gets `projects/<clip>/` once it has a render worth showing.

- **Files:** `npm run deliver -- <CompositionId>` copies the `.ogv`, contact sheet and master MP4 from `output/`. They are git-ignored: this repository holds the source, not deliverables.
- **README.md:** a status line first, then the files and what each one is, the clip's contents, how to modify it (source folder, composition id, what to read, what must be kept) and what's not done.
- **Status** is one of: `awaiting approval`, `approved for use`, `parked`, `rejected`. Only the user changes it to anything but `awaiting approval`. Any change to an approved clip resets it to `awaiting approval`.
- **CHANGELOG.md:** newest first, dated, one bullet per change, saying what changed and why.
- **INDEX.md** holds only items the user has approved: one row per item (the deliverable file, not its contact sheet or master), with its file name, its path and a few words on what it is. Add or update a row only when the user says so, and remove it if the clip leaves `approved for use`.

## Outside producers

Friends produce clips in their own fork of this repository. Whoever works in a fork (origin is a fork on GitHub) is a **producer**; the owner of the upstream repository is the showrunner. [PRODUCERS.md](PRODUCERS.md) is the producer's guide.

- **Provenance:** every prompt is logged to `.provenance/` (Claude Code does it through the hook; other agents run `scripts/log-prompt.mjs`, see `author-tv-clip`). `npm run submit` writes it, verbatim, with models, tool versions, generated assets and file hashes, into `projects/<clip>/PROVENANCE.md`.
- **Delivery:** `npm run submit -- <CompositionId>` sends a cut: one branch `clip/<clip>` and one pull request per clip, rendered files on a release in the producer's fork. The PR shows the preview GIF and contact sheet inline, from a never-merged `preview/<clip>` branch in the fork. Run it when the producer says to send.
- **Review:** the showrunner runs `npm run receive -- <PR number>`. It refuses PRs that change what Node or an agent runs (`package.json`, `scripts/`, `.claude/`, `.agents/`, this file) until the user has read them and passes `--trust`.
- **Approval** of an outside clip: merge the PR, then on main set the README status, add the CHANGELOG line and the INDEX row, as above. Its delivered files are the ones `receive` downloaded and checked.

## Commands

```powershell
npm run doctor
npm run studio
npm run still -- MurumantaCheap 30 100 190 --safe
npm run render -- MurumantaCheap
npm run deliver -- MurumantaCheap
npm run submit -- MurumantaCheap
npm run receive -- 12
npm run lint
```

`render` writes `output/<clip>/<clip>.ogv` (Theora q6, no audio track), `<clip>.contact.png` (3×2), `<clip>.master.mp4` and `<clip>.preview.gif` (half size, under 4 MB, for pull requests). It uses the first FFmpeg with libtheora among `FFMPEG`, PATH, Homebrew's `ffmpeg-full` and winget's `Gyan.FFmpeg`.

## Code rules

- Every frame is a pure function of `useCurrentFrame()`. Seed all randomness with Remotion's `random()`. No CSS transitions or animations.
- Keep `interpolate()` inline in `style` and use `translate`, `scale`, `rotate`, per the Remotion skills.
- Generate repeated marks with a seeded function (`makeCrumbs`), never by typing coordinates.
- Report what you verified and what you didn't (for example: not yet seen on an in-game screen).
