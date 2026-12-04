// Renders review stills: npm run still -- <CompositionId> <frame> [frame...] [--safe]
// Each frame is saved full size and at half size (a screen seen across a room).
import fs from "node:fs";
import path from "node:path";
import { findFfmpeg, remotion, root, run, slug } from "./lib/tools.mjs";

const args = process.argv.slice(2);
const safe = args.includes("--safe");
const [id, ...frames] = args.filter((a) => a !== "--safe");
if (!id || frames.length === 0) {
  console.error("usage: npm run still -- <CompositionId> <frame> [frame...] [--safe]");
  process.exit(1);
}

const dir = path.join(root, "output", slug(id), "stills");
fs.mkdirSync(dir, { recursive: true });
const ffmpeg = findFfmpeg();
const props = path.join(dir, "props.json");
fs.writeFileSync(props, JSON.stringify(safe ? { showSafeArea: true } : {}));

for (const frame of frames) {
  const full = path.join(dir, `f${String(frame).padStart(3, "0")}.png`);
  remotion(["still", "src/index.ts", id, full, `--frame=${frame}`, `--props=${props}`, "--log=error"]);
  const half = full.replace(/\.png$/, ".half.png");
  run(ffmpeg, ["-y", "-loglevel", "error", "-i", full, "-vf", "scale=iw/2:ih/2:flags=area", half]);
  console.log(`${full}\n${half}`);
}
