---
name: tv-research
description: Research for courier-tv clips, with cheaper models doing the gathering. Use when a clip needs real-world study (actual brands, packaging, adverts, broadcast formats, products, how specifications and claims are presented, regulated wording) or when the user asks to research anything for this project.
---

# TV research

Adapted from Courier's `courier-research` skill. The point: a cheaper model gathers, you think.

## Roles

- **Gatherers** run on cheaper models with high reasoning effort:
  - in Claude Code, a `general-purpose` agent with `model: "sonnet"` and `effort: "high"`;
  - in Codex, GPT-6.2 Sol (`gpt-6.2-sol`) at high effort.
- Give one gatherer per independent question, and run several at once when the questions don't depend on each other.
- **Gatherers collect only.** They return claims, each with its URL and a tag: P primary (the ad, the package, the regulator's text), S secondhand (an article about it), UNVERIFIED. They log what they couldn't open. No interpretation, no recommendation.
- **You** check `research/` first and send gatherers only for what's missing. Do the synthesis and interpretation yourself; never delegate it. Don't run the web searches yourself, except to spot-check a claim the clip will rest on.

## Brief a gatherer

Every brief states:

1. The question, and what the answer will be used for (for example: "how a cheap pain-relief brand's TV ad orders its claims, for a 15 s fictional ad").
2. Scope: product category, region (Nordic first when it matters), era, channel (TV, packaging, print).
3. What `research/` already covers, so they don't repeat it.
4. What to return per artifact:
   - what it is, the issuer, year and URL;
   - for an advert: the order of what's shown and said, how long each part runs, how the product appears, the end card, any mandatory line, with copy quoted at 15 words or fewer;
   - for packaging or a brand: the colour roles, lettering, printing process and layout.
5. A word budget (500–900 words) and the tag rule above.

## What research here is for

- **Comparable adverts** for the same kind of product and viewer: claim order, pacing in 10–20 s spots, how price, taste or efficacy is argued, how the copy on screen carries the claim, the end card.
- **Brands and packaging:** how a category signals cheap, premium, medical or local. Trace each colour and typeface to an actual artifact.
- **Products and specifications:** what the product is and how it's used. How specs are communicated (units, comparisons, fine print), and what regulated categories must say (medicines, food claims, alcohol).
- **Broadcast formats:** regional TV ads, channel idents, news chyrons and tickers, especially Nordic ones, for the everyday detail someone living there would know.
- **Motion:** how a real spot or motion piece handles a specific move, when a clip needs one.

## Sources

Mix national big-brand campaigns with small regional and local ads, ad archives, packaging photos in use, regulator guidance and trade press. Weigh evidence and fit to the clip, not source size.

## Precedent is evidence, not a verdict

- Extract what the artifact does for its viewer and why. If the why is missing, gather it before reading.
- Test it against this project: Courier's world (near-future Nordic, resource limits, agents everywhere, see AGENTS.md), and a 640×360 screen seen across a room, with no sound.
- Take the mechanism, never the identity. Courier brands are fictional: no real brand names, slogans, characters, mascots or trade dress.
- Keep each lesson as narrow as its evidence. Report when you find no precedent, and conclude nothing from that.

## Write it down

- Save reusable findings to `research/<topic>_<yyyy_mm_dd>.md`: the question, the claims with URL and tag, then your reading, kept separate and marked as not a ruling.
- Link the note from the clip's BRIEF.md, next to the choices it informed.
