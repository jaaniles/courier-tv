// Checks the tools a clip needs. Exits non-zero if a required one is missing.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { findFfmpeg } from "./lib/tools.mjs";

let failed = false;
const report = (ok, required, label, detail) => {
  if (!ok && required) failed = true;
  console.log(`${ok ? "ok  " : required ? "FAIL" : "warn"} ${label}: ${detail}`);
};

const major = Number(process.versions.node.split(".")[0]);
report(major >= 22, true, "Node", `${process.versions.node} (need 22+)`);

try {
  report(true, true, "FFmpeg with libtheora", findFfmpeg());
} catch (e) {
  report(false, true, "FFmpeg with libtheora", e.message);
}

const python = ["python3", "python", "py"].find((cmd) => {
  try {
    return execFileSync(cmd, ["--version"], { stdio: ["ignore", "pipe", "pipe"] }).toString().startsWith("Python 3");
  } catch {
    return false;
  }
});
report(Boolean(python), true, "Python 3", python ? `run it as \`${python}\`` : "not found");

for (const [name, what] of [
  ["COURIER_LORE", "lore repository"],
  ["COURIER_GAME", "game repository"],
]) {
  const dir = process.env[name];
  const ok = Boolean(dir && fs.existsSync(dir));
  report(ok, false, name, ok ? dir : `unset or missing; without the ${what}, agents ask you or work without it`);
}

process.exit(failed ? 1 : 0);
