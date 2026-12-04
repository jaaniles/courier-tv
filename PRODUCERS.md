# Producing a clip for Courier

You make a TV clip in your own copy of this repository; the showrunner reviews it and decides whether it airs in the game. Your agent does the work. You give it the idea, react to what it shows you, and say "send it".

## Once: set up

Tell your agent (Claude Code recommended):

> Set me up as a Courier TV producer: follow PRODUCERS.md.

Agent: do these in order and stop at the first failure.

1. Install the GitHub CLI (`brew install gh` or `winget install GitHub.cli`) and have the producer sign in with `gh auth login`.
2. Fork and clone the repository, then work inside the clone:

   ```sh
   gh repo fork jaaniles/courier-tv --clone
   ```

3. Follow [README.md](README.md) "Setup" in the clone.

## Every clip

1. **Pitch.** "Make an advert for ...". One line is enough. See README "Make a clip".
2. **React** to the stills and contact sheet until you like it.
3. **Send.** Say "send it". The agent runs `npm run submit`, which commits the source, renders it, records its provenance, puts the video on a release in your fork and opens a pull request to the showrunner. You get the link.
4. **Revise.** The showrunner answers on the pull request. Say "read the feedback on my clip and fix it", then "send it" again. Each send adds a new cut to the same pull request.

Start every new clip by telling the agent it's a new clip; it starts from the showrunner's latest version.

## What the showrunner receives

Everything needed to trust, rebuild and edit the clip:

- **Source:** the clip's code in `src/clips/<clip>/`, its `BRIEF.md` (commission, inventions, beat sheet) and any research.
- **Preview:** the pull request plays a GIF of the whole clip and shows the contact sheet, so the showrunner can judge it without downloading anything.
- **Files:** the `.ogv` for Godot, a master MP4, the contact sheet and the GIF, on a release in your fork, with their checksums.
- **Provenance:** `projects/<clip>/PROVENANCE.md`: every prompt you gave the agent, verbatim; the agent and models; tool versions; any AI-generated images and their prompts.

This repository is public, so all of that is public too, prompts included. Write prompts you're happy to publish.

## Good to know

- Clips follow the rules in [AGENTS.md](AGENTS.md) and the showrunner's taste in [TASTE.md](TASTE.md). The agent reads both.
- Without access to the private lore, the agent invents world facts and lists them in `BRIEF.md`. The showrunner may veto any of them.
- Claude Code logs your prompts by itself. Other agents log them as the `author-tv-clip` skill says.
