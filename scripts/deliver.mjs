// Copies a clip's finished files from output/ into its project folder:
//   npm run deliver -- <CompositionId>
// Run after `npm run render`. Then update the project's README status and CHANGELOG.
import fs from "node:fs";
import path from "node:path";
import { root, slug } from "./lib/tools.mjs";

const id = process.argv[2];
if (!id) {
  console.error("usage: npm run deliver -- <CompositionId>");
  process.exit(1);
}

const name = slug(id);
const from = path.join(root, "output", name);
const to = path.join(root, "projects", name);
fs.mkdirSync(to, { recursive: true });

for (const file of [`${name}.ogv`, `${name}.contact.png`, `${name}.master.mp4`]) {
  const src = path.join(from, file);
  if (!fs.existsSync(src)) {
    console.error(`missing ${src}: run npm run render -- ${id} first`);
    process.exit(1);
  }
  fs.copyFileSync(src, path.join(to, file));
  console.log(`projects/${name}/${file}`);
}
if (!fs.existsSync(path.join(to, "README.md"))) {
  console.log(`\nNew project: write projects/${name}/README.md and CHANGELOG.md (see AGENTS.md).`);
}
