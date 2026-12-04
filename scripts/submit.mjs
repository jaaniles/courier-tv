// Sends an outside producer's clip to the showrunner, one command per cut:
//   npm run submit -- <CompositionId> [--dry-run]
// Commits the clip's source on branch clip/<clip>, renders it from that commit, writes
// projects/<clip>/PROVENANCE.md, pushes to your fork, attaches the rendered files to a release on your fork and
// opens a pull request (or comments the new cut on the open one). See PRODUCERS.md.
// --dry-run checks everything and writes output/<clip>/PROVENANCE.preview.md, but commits, renders and sends nothing.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { findFfmpeg, gh, git, remoteRepo, root, run, sha256, slug, tryCapture, capture } from "./lib/tools.mjs";

function fail(message) {
  console.error(`\nsubmit: ${message}`);
  process.exit(1);
}

const id = process.argv[2];
const dryRun = process.argv.includes("--dry-run");
if (!id || id.startsWith("-")) fail("usage: npm run submit -- <CompositionId> [--dry-run]");
const name = slug(id);
const rel = (p) => path.relative(root, p).replaceAll("\\", "/");
const read = (p) => fs.readFileSync(p, "utf8");

// 1. Preflight: everything the showrunner needs is there before anything is sent.
if (tryCapture("gh", ["auth", "status"]) === null) fail("sign in to GitHub first: gh auth login");
if (!tryCapture("git", ["config", "user.name"])) fail('set your git name first: git config --global user.name "Your Name"');

const fork = remoteRepo("origin");
if (!fork) fail("origin is not a GitHub repository. Fork and clone the project: see PRODUCERS.md");
const repoInfo = JSON.parse(gh("repo", "view", fork, "--json", "isFork,parent"));
let upstream = repoInfo.parent ? `${repoInfo.parent.owner.login}/${repoInfo.parent.name}` : null;
if (!repoInfo.isFork) {
  if (!dryRun) fail(`${fork} is not a fork. Producers submit from their own fork (PRODUCERS.md); the showrunner uses npm run deliver.`);
  console.warn(`dry run: ${fork} is not a fork; treating it as its own upstream.`);
  upstream = fork;
}
const forkOwner = fork.split("/")[0];

const src = path.join(root, "src", "clips", name);
const proj = path.join(root, "projects", name);
const brief = path.join(src, "BRIEF.md");
const readme = path.join(proj, "README.md");
for (const f of [brief, readme, path.join(proj, "CHANGELOG.md")]) {
  if (!fs.existsSync(f)) fail(`missing ${rel(f)}: write it first (author-tv-clip skill, AGENTS.md "Projects and the index").`);
}
if (!read(path.join(root, "src", "Root.tsx")).includes(`id="${id}"`)) fail(`${id} is not registered in src/Root.tsx.`);
if (!/Status: awaiting approval/.test(read(readme))) (dryRun ? console.warn : fail)(`${rel(readme)} must say "Status: awaiting approval": only the showrunner changes it.`);

// Every generated image is named in BRIEF.md with its prompt (AGENTS.md "Generated artwork").
const assetDir = path.join(root, "public", "clips", name);
const assets = fs.existsSync(assetDir) ? fs.readdirSync(assetDir).filter((f) => fs.statSync(path.join(assetDir, f)).isFile()) : [];
const briefText = read(brief);
const unrecorded = assets.filter((f) => !briefText.includes(f));
if (unrecorded.length) fail(`BRIEF.md "Generated assets" must name each generated file with its prompt and date: ${unrecorded.join(", ")}`);

const title = read(readme).split("\n")[0].replace(/^#\s*/, "").trim() || id;

// 2. One branch per clip, so each pull request carries one clip.
const branch = `clip/${name}`;
const current = git("rev-parse", "--abbrev-ref", "HEAD");
if (current !== branch && !dryRun) {
  if (current !== "main") fail(`you are on ${current}. Switch to main or ${branch} before submitting ${id}.`);
  const exists = tryCapture("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]) !== null;
  run("git", exists ? ["switch", branch] : ["switch", "-c", branch]);
}

// 3. The project must build.
run("npm", ["run", "lint"]);

// 4. Commit the source, so the render below comes from a commit anyone can check out.
if (!dryRun) {
  git("add", "-A");
  const staged = git("diff", "--cached", "--name-only");
  if (staged) {
    console.log(`\nCommitting:\n  ${staged.split("\n").join("\n  ")}`);
    git("commit", "-m", `${id}: source for review`);
  }
}
const commit = git("rev-parse", "HEAD");
const short = commit.slice(0, 7);

// 5. Render from that commit.
const out = path.join(root, "output", name);
const files = [`${name}.ogv`, `${name}.contact.png`, `${name}.master.mp4`, `${name}.preview.gif`];
if (!dryRun || !files.every((f) => fs.existsSync(path.join(out, f)))) run("node", ["scripts/render.mjs", id]);

// 6. Provenance.
const tag = `${name}-${short}`;
const download = (f) => `https://github.com/${fork}/releases/download/${tag}/${f}`;
const rendered = files.map((f) => ({ file: f, bytes: fs.statSync(path.join(out, f)).size, sha256: sha256(path.join(out, f)) }));

// Pictures for the pull request. GitHub serves release files as downloads, so an image there may not show in a
// PR; the GIF and contact sheet also go in a commit on branch preview/<clip> in your fork, which is never merged.
// Each cut's commit keeps the last as its parent, so earlier cuts' pictures stay up in the PR.
const previewRef = `preview/${name}`;
const pictures = [`${name}.preview.gif`, `${name}.contact.png`];
let preview = null;
if (!dryRun) {
  const entries = pictures.map((f) => `100644 blob ${git("hash-object", "-w", "--no-filters", path.join(out, f))}\t${f}\n`).join("");
  const tree = capture("git", ["mktree"], { input: entries, stdio: ["pipe", "pipe", "pipe"] });
  const parent = tryCapture("git", ["fetch", "origin", previewRef]) === null ? [] : ["-p", "FETCH_HEAD"];
  preview = { repository: fork, branch: previewRef, commit: git("commit-tree", tree, ...parent, "-m", `Preview of ${tag}`) };
}
const picture = (f) => `https://raw.githubusercontent.com/${fork}/${preview?.commit}/${f}`;

// Prompts: every session that worked on this clip (on its branch, or whose transcript touches its folder).
const logFile = path.join(root, ".provenance", "prompts.jsonl");
const log = fs.existsSync(logFile)
  ? read(logFile)
      .split("\n")
      .filter(Boolean)
      .flatMap((l) => {
        try {
          return [JSON.parse(l)];
        } catch {
          return [];
        }
      })
  : [];
const transcripts = new Map(log.filter((r) => r.session && r.transcript).map((r) => [r.session, r.transcript]));
const sessions = new Set(log.filter((r) => r.clip === name && r.session).map((r) => r.session));
for (const [session, file] of transcripts) {
  if (fs.existsSync(file) && read(file).includes(`clips/${name}`)) sessions.add(session);
}
const prompts = log.filter((r) => r.clip === name || (r.session && sessions.has(r.session)));

// Models: read from each Claude Code transcript; agent-logged prompts carry their own.
const models = new Set(prompts.map((r) => r.model).filter(Boolean));
for (const session of sessions) {
  const file = transcripts.get(session);
  if (!file || !fs.existsSync(file)) continue;
  for (const m of read(file).matchAll(/"model":"([^"]+)"/g)) if (!m[1].startsWith("<")) models.add(m[1]);
}
const agents = [...new Set(prompts.map((r) => r.agent))];

const remotionVersion = JSON.parse(read(path.join(root, "node_modules", "remotion", "package.json"))).version;
const record = {
  clip: name,
  composition: id,
  title,
  producer: { github: forkOwner, name: git("config", "user.name") },
  submitted: new Date().toISOString(),
  source: { repository: fork, branch, commit },
  release: { repository: fork, tag, url: `https://github.com/${fork}/releases/tag/${tag}` },
  preview,
  files: rendered,
  generatedAssets: assets.map((f) => ({ file: `public/clips/${name}/${f}`, sha256: sha256(path.join(assetDir, f)) })),
  agents,
  models: [...models],
  prompts: prompts.length,
  tools: {
    node: process.version,
    remotion: remotionVersion,
    ffmpeg: capture(findFfmpeg(), ["-version"]).split(/\r?\n/)[0],
    os: `${os.type()} ${os.release()} ${os.arch()}`,
  },
};

const fence = (text) => "`".repeat(Math.max(3, ...[...text.matchAll(/`+/g)].map((m) => m[0].length + 1)));
const promptLines = [];
let lastSession;
for (const p of prompts) {
  if (p.session !== lastSession || !p.session) {
    promptLines.push(`### ${p.agent}${p.session ? `, session ${p.session.slice(0, 8)}` : ""}`, "");
    lastSession = p.session;
  }
  const f = fence(p.prompt ?? "");
  promptLines.push(`${p.time.slice(0, 16).replace("T", " ")} UTC, branch \`${p.branch}\`, logged by ${p.logged}`, "", `${f}text`, p.prompt ?? "", f, "");
}

const provenance = [
  `# Provenance: ${title}`,
  "",
  `Written by \`npm run submit\`; regenerated for every cut, so edit the source, not this file. The record is what \`npm run receive\` checks.`,
  "",
  "## Record",
  "",
  "```json",
  JSON.stringify(record, null, 2),
  "```",
  "",
  "## Generated assets",
  "",
  assets.length
    ? `${assets.length} generated image(s) in \`public/clips/${name}/\`; their prompts and dates are in \`src/clips/${name}/BRIEF.md\` under "Generated assets".`
    : "None. Everything is drawn in code.",
  "",
  "## Prompts",
  "",
  prompts.length
    ? `Every prompt the producer gave the agent, verbatim, in order: ${prompts.length} from ${new Set(prompts.map((p) => p.session ?? p.time)).size} session(s). "hook" means Claude Code logged it automatically; "agent" means the agent logged it.`
    : "No prompts were logged. Claude Code logs them through `.claude/settings.json`; other agents must run `scripts/log-prompt.mjs` (author-tv-clip skill).",
  "",
  ...promptLines,
].join("\n");

if (dryRun) {
  const preview = path.join(out, "PROVENANCE.preview.md");
  fs.writeFileSync(preview, provenance);
  console.log(`\ndry run: ${rel(preview)} (${prompts.length} prompts, models: ${[...models].join(", ") || "none"}). Nothing committed or sent.`);
  process.exit(0);
}

fs.writeFileSync(path.join(proj, "PROVENANCE.md"), provenance);
git("add", rel(path.join(proj, "PROVENANCE.md")));
git("commit", "-m", `${id}: provenance for ${tag}`);

// 7. Push the branch and its pictures to your fork.
run("git", ["push", "-u", "origin", branch]);
run("git", ["push", "origin", `${preview.commit}:refs/heads/${previewRef}`]);

// 8. Rendered files go on a release on your fork, not into the repository.
const paths = files.map((f) => path.join(out, f));
if (tryCapture("gh", ["release", "view", tag, "--repo", fork]) === null) {
  run("gh", ["release", "create", tag, ...paths, "--repo", fork, "--target", git("rev-parse", "HEAD"), "--title", `${title} (${short})`, "--notes", `Rendered from ${commit}. Provenance: projects/${name}/PROVENANCE.md`, "--latest=false"]);
} else {
  run("gh", ["release", "upload", tag, ...paths, "--repo", fork, "--clobber"]);
}

// 9. Pull request to the showrunner, or a comment with the new cut on the open one.
const open = JSON.parse(gh("pr", "list", "--repo", upstream, "--head", branch, "--state", "open", "--json", "number,url,headRepositoryOwner"));
const pr = open.find((p) => p.headRepositoryOwner?.login === forkOwner);
const body = [
  `**${title}** · \`${id}\` · produced by ${forkOwner}`,
  "",
  `![Preview of ${title}](${picture(`${name}.preview.gif`)})`,
  "",
  `![Contact sheet](${picture(`${name}.contact.png`)})`,
  "",
  `Watch at full quality: [${name}.master.mp4](${download(`${name}.master.mp4`)})`,
  "",
  "| File | Size | sha256 |",
  "| --- | --- | --- |",
  ...rendered.map((r) => `| [${r.file}](${download(r.file)}) | ${(r.bytes / 1024).toFixed(0)} KB | \`${r.sha256.slice(0, 16)}…\` |`),
  "",
  `Rendered from ${commit}. [Provenance](https://github.com/${fork}/blob/${branch}/projects/${name}/PROVENANCE.md): ${prompts.length} prompts; ${[...models].join(", ") || "model not logged"}; ${assets.length} generated image(s).`,
  "",
  pr ? `Showrunner: \`npm run receive -- ${pr.number}\`` : "Showrunner: `npm run receive -- <this PR's number>`",
].join("\n");
const bodyFile = path.join(os.tmpdir(), `courier-tv-submit-${name}.md`);
fs.writeFileSync(bodyFile, body);
if (pr) {
  run("gh", ["pr", "comment", String(pr.number), "--repo", upstream, "--body-file", bodyFile]);
  console.log(`\nNew cut posted to ${pr.url}`);
} else {
  run("gh", ["pr", "create", "--repo", upstream, "--base", "main", "--head", `${forkOwner}:${branch}`, "--title", title, "--body-file", bodyFile]);
}
