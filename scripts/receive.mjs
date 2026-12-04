// Brings an outside producer's pull request in for review (showrunner only):
//   npm run receive -- <PR number> [--render] [--trust]
// Lists what the PR changes outside its clip, checks it out, downloads the rendered files from the producer's
// release into projects/<clip>/ and checks them against PROVENANCE.md. --render also re-renders from the source.
// A PR that changes anything an agent or Node runs (package.json, scripts/, .claude/, .agents/, AGENTS.md...) is not
// checked out without --trust: read those changes on GitHub first.
import fs from "node:fs";
import path from "node:path";
import { gh, git, remoteRepo, root, run, sha256 } from "./lib/tools.mjs";

function fail(message) {
  console.error(`\nreceive: ${message}`);
  process.exit(1);
}

const number = process.argv[2];
const renderToo = process.argv.includes("--render");
const trust = process.argv.includes("--trust");
if (!/^\d+$/.test(number ?? "")) fail("usage: npm run receive -- <PR number> [--render] [--trust]");

const upstream = remoteRepo("origin");
if (!upstream) fail("origin is not a GitHub repository.");
if (git("status", "--porcelain")) fail("commit or stash your changes first: the pull request is checked out over this tree.");

const pr = JSON.parse(gh("pr", "view", number, "--repo", upstream, "--json", "files,author,url,title,headRefName"));
const changed = pr.files.map((f) => f.path);
const clips = changed.flatMap((p) => /^projects\/([^/]+)\/PROVENANCE\.md$/.exec(p)?.[1] ?? []);
if (!clips.length) fail(`${pr.url} has no projects/<clip>/PROVENANCE.md: ask the producer to send it with npm run submit.`);

// What the PR touches beyond its clip. Anything Node or an agent executes needs a human read first.
const inClip = (p) =>
  p === "src/Root.tsx" || p.startsWith("research/") || clips.some((c) => [`src/clips/${c}/`, `public/clips/${c}/`, `projects/${c}/`].some((d) => p.startsWith(d)));
const outside = changed.filter((p) => !inClip(p));
const executes = /^(package(-lock)?\.json|scripts\/|\.claude\/|\.agents\/|\.github\/|remotion\.config\.ts|eslint\.config\.mjs|src\/index\.ts|skills-lock\.json|AGENTS\.md|CLAUDE\.md|TASTE\.md)/;
const risky = outside.filter((p) => executes.test(p));

console.log(`${pr.title} by ${pr.author.login}\n${pr.url}\nClip(s): ${clips.join(", ")}`);
if (outside.length) console.log(`\nChanges outside the clip:\n  ${outside.join("\n  ")}`);
if (risky.length && !trust) {
  fail(`this PR changes files that Node or your agent runs:\n  ${risky.join("\n  ")}\nRead them at ${pr.url}/files, then re-run with --trust if they are safe.`);
}

run("gh", ["pr", "checkout", number, "--repo", upstream]);

for (const clip of clips) {
  const proj = path.join(root, "projects", clip);
  const json = /```json\r?\n([\s\S]*?)\r?\n```/.exec(fs.readFileSync(path.join(proj, "PROVENANCE.md"), "utf8"))?.[1];
  if (!json) fail(`projects/${clip}/PROVENANCE.md has no record block.`);
  const record = JSON.parse(json);

  run("gh", ["release", "download", record.release.tag, "--repo", record.release.repository, "--dir", proj, "--clobber"]);
  const bad = record.files.filter((f) => !fs.existsSync(path.join(proj, f.file)) || sha256(path.join(proj, f.file)) !== f.sha256);
  if (bad.length) fail(`downloaded files do not match PROVENANCE.md: ${bad.map((f) => f.file).join(", ")}`);
  console.log(`\n${clip}: ${record.files.length} files in projects/${clip}/ match PROVENANCE.md (rendered from ${record.source.commit.slice(0, 7)}).`);

  if (renderToo) {
    run("node", ["scripts/render.mjs", record.composition]);
    const ogv = record.files.find((f) => f.file.endsWith(".ogv"));
    const mine = sha256(path.join(root, "output", clip, ogv.file));
    console.log(
      mine === ogv.sha256
        ? `${clip}: your render is byte-identical to the producer's.`
        : `${clip}: your render differs from the producer's bytes (normal across machines: Chrome and FFmpeg builds differ). Compare output/${clip}/ with projects/${clip}/ by eye.`,
    );
  }
}

console.log(
  [
    "",
    "Next:",
    `  Watch the .ogv in projects/<clip>/; read PROVENANCE.md and BRIEF.md (inventions, generated assets).`,
    `  Feedback: comment on ${pr.url}; the producer's agent reads it with gh pr view --comments.`,
    `  Approve: tell your agent "approve PR ${number}" (README status, INDEX row, merge).`,
    `  Back to your work: git switch main`,
  ].join("\n"),
);
