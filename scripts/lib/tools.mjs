import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export const root = path.resolve(import.meta.dirname, "..", "..");

/** Finds ffmpeg: $FFMPEG, then PATH, then the winget install (new shells get it on PATH). */
export const findFfmpeg = () => {
  if (process.env.FFMPEG && fs.existsSync(process.env.FFMPEG)) return process.env.FFMPEG;
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return "ffmpeg";
  } catch {}
  const winget = path.join(process.env.LOCALAPPDATA ?? "", "Microsoft", "WinGet", "Packages");
  if (fs.existsSync(winget)) {
    for (const pkg of fs.readdirSync(winget).filter((d) => d.startsWith("Gyan.FFmpeg"))) {
      const dir = path.join(winget, pkg);
      for (const build of fs.readdirSync(dir)) {
        const exe = path.join(dir, build, "bin", "ffmpeg.exe");
        if (fs.existsSync(exe)) return exe;
      }
    }
  }
  throw new Error("ffmpeg not found. Install it (winget install Gyan.FFmpeg) or set FFMPEG to its path.");
};

export const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit", cwd: root, shell: process.platform === "win32" && cmd === "npx" });

export const remotion = (args) => run("npx", ["remotion", ...args]);

/** Clip output folder name from a composition id: MurumantaCheap -> murumanta-cheap. */
export const slug = (id) => id.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
