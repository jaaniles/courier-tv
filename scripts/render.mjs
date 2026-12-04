// One command per clip: npm run render -- <CompositionId>
// Renders the master MP4, encodes the Godot .ogv (Theora, silent), a 3x2 contact sheet and a preview GIF.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { findFfmpeg, remotion, root, run, slug } from "./lib/tools.mjs";

const id = process.argv[2];
if (!id) {
  console.error("usage: npm run render -- <CompositionId>");
  process.exit(1);
}

const name = slug(id);
const dir = path.join(root, "output", name);
fs.mkdirSync(dir, { recursive: true });
const master = path.join(dir, `${name}.master.mp4`);
const ogv = path.join(dir, `${name}.ogv`);
const sheet = path.join(dir, `${name}.contact.png`);
const ffmpeg = findFfmpeg();

// 1. Master: near-lossless H.264, kept for review and re-encodes.
remotion(["render", "src/index.ts", id, master, "--codec=h264", "--crf=10", "--muted", "--log=error"]);

// 2. Probe the frame count.
// ffmpeg with no output file prints stream info to stderr and exits non-zero.
let info = "";
try {
  execFileSync(ffmpeg, ["-hide_banner", "-i", master], { stdio: ["ignore", "ignore", "pipe"] });
} catch (e) {
  info = String(e.stderr);
}
const fps = Number(/(\d+(?:\.\d+)?) fps/.exec(info)?.[1] ?? 24);
const [, h, m, s] = /Duration: (\d+):(\d+):([\d.]+)/.exec(info) ?? [0, 0, 0, 0];
const frames = Math.round((Number(h) * 3600 + Number(m) * 60 + Number(s)) * fps);

// 3. Godot plays Ogg Theora only. Clips are silent, so no audio track. q:v 6 is Godot's documented default; keyframe each second.
run(ffmpeg, [
  "-y", "-loglevel", "error", "-i", master,
  "-c:v", "libtheora", "-q:v", "6", "-g:v", String(Math.round(fps)), "-pix_fmt", "yuv420p",
  "-an",
  ogv,
]);

// 4. Contact sheet: six frames spread across the clip, labelled with their time.
const picks = Array.from({ length: 6 }, (_, i) => Math.round(((i + 0.5) / 6) * (frames - 1)));
const select = picks.map((n) => `eq(n,${n})`).join("+");
run(ffmpeg, [
  "-y", "-loglevel", "error", "-i", master,
  "-vf",
  `select='${select}',drawtext=fontfile=public/fonts/Jost.ttf:text='%{pts\\:hms}':x=8:y=8:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.6,tile=3x2:padding=4:color=black`,
  "-frames:v", "1", "-fps_mode", "passthrough", sheet,
]);

// 5. Preview GIF at half size for pull requests, where GitHub plays a GIF inline but not a video.
// Held motion is on twos, so 12 fps loses nothing; grainy clips fall back to 8 fps and 128 colours to stay small.
const gif = path.join(dir, `${name}.preview.gif`);
for (const [rate, colours] of [[12, 256], [8, 128]]) {
  run(ffmpeg, [
    "-y", "-loglevel", "error", "-i", master,
    "-vf",
    `fps=${rate},scale=320:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=${colours}:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`,
    "-loop", "0", gif,
  ]);
  if (fs.statSync(gif).size < 4 * 1024 * 1024) break;
}

const kb = (f) => `${(fs.statSync(f).size / 1024).toFixed(0)} KB`;
console.log(`\n${id}: ${frames} frames at ${fps} fps`);
console.log(`  ogv     ${ogv} (${kb(ogv)})`);
console.log(`  sheet   ${sheet}  frames ${picks.join(", ")}`);
console.log(`  master  ${master} (${kb(master)})`);
console.log(`  gif     ${gif} (${kb(gif)})`);
