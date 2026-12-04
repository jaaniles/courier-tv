# courier-tv

TV adverts and programme clips for the screens inside Courier, a game set in a near-future Nordic world. Each clip is a short silent video (15 s by default), drawn and animated in code with [Remotion](https://www.remotion.dev) and exported as `.ogv` for Godot.

You don't write the code. You describe the advert; an AI coding agent (Claude Code or Codex) writes, renders and reviews it, using the skills in `.agents/skills/`.

## Make a clip

1. Open the repo in your agent and give it a seed prompt. One line is enough:

   > Make an advert for a district heating cooperative that wants people to stop opening windows in winter.

   > A late-night channel bumper for a call-in show about lost pets. Cheap, sincere, a bit sad.

   Say as much or as little as you like: who's advertising, the one thing to remember, a tone, a reference. The agent fills in the rest and lists what it invented in the clip's `BRIEF.md`.
2. The `author-tv-clip` skill takes it from there: brief, research, concept, beat sheet, code, review stills, render.
3. Look at what it sends back (stills and a contact sheet) and react: "the logo is too small", "make it meaner", "wrong colours". Repeat until you like it.
4. Tell the agent you approve it. It records that in `projects/<clip>/README.md`.

Making a clip for someone else's game? [PRODUCERS.md](PRODUCERS.md) covers forking, sending a clip and revising it.

The rules every clip follows (screen size, type sizes, no sound, looping) are in [AGENTS.md](AGENTS.md); your taste notes go in [TASTE.md](TASTE.md).

## Setup

For agents: run these in order and stop at the first failure.

The repository works from any folder on Windows and macOS.

1. Install Node 22+, Python 3 and an FFmpeg built with libtheora.

   macOS (plain `ffmpeg` lacks Theora; `ffmpeg-full` is found without being on PATH):

   ```sh
   brew install node python ffmpeg-full
   ```

   Windows:

   ```sh
   winget install OpenJS.NodeJS.LTS
   winget install Python.Python.3.13
   winget install Gyan.FFmpeg
   ```

2. Install dependencies. This also links `.agents/skills/` into `.claude/skills/` for Claude Code:

   ```sh
   npm install
   ```

3. Check tools. Every required line must say `ok`:

   ```sh
   npm run doctor
   ```

4. Verify the project builds:

   ```sh
   npm run lint
   ```

   ```sh
   npx remotion compositions src/index.ts
   ```

5. Optional: world lore and the game live in separate private repositories. If you have them, set `COURIER_LORE` and `COURIER_GAME` to their checkout folders. Without them, agents ask you or treat every world fact as an invention.

## Commands

```sh
npm run studio
```

```sh
npm run still -- MurumantaCheap 30 100 190 --safe
```

```sh
npm run render -- MurumantaCheap
```

```sh
npm run deliver -- MurumantaCheap
```

`render` writes `output/<clip>/`: the `.ogv`, a 3×2 contact sheet and a master MP4. `deliver` copies them to `projects/<clip>/`. Rendered files are git-ignored; the repository holds source only.

## In Godot

Play the `.ogv` on a `VideoStreamPlayer`, or draw it to a viewport texture on the TV mesh. Set Video Delay Compensation to 0 for seamless loops.

## Licences

Remotion is free for individuals and companies of up to three people ([licence](https://www.remotion.dev/docs/license)). Fonts in `public/fonts/` carry their own licence files.
