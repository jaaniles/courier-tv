// Links every skill in .agents/skills into .claude/skills so Claude Code sees
// the same skills Codex and other agents read. Junctions need no admin rights.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, ".agents", "skills");
const target = path.join(root, ".claude", "skills");
fs.mkdirSync(target, { recursive: true });

for (const name of fs.readdirSync(source)) {
  const from = path.join(source, name);
  if (!fs.statSync(from).isDirectory()) continue;
  const to = path.join(target, name);
  if (fs.existsSync(to)) continue;
  fs.symlinkSync(from, to, "junction");
  console.log(`linked ${name}`);
}
