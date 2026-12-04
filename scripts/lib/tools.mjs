import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const root = path.resolve(import.meta.dirname, "..", "..");

const wingetBuilds = () => {
  const winget = path.join(process.env.LOCALAPPDATA ?? "", "Microsoft", "WinGet", "Packages");
  if (!fs.existsSync(winget)) return [];
  return fs
    .readdirSync(winget)
    .filter((d) => d.startsWith("Gyan.FFmpeg"))
    .flatMap((pkg) => fs.readdirSync(path.join(winget, pkg)).map((build) => path.join(winget, pkg, build, "bin", "ffmpeg.exe")));
};

const hasTheora = (cmd) => {
  try {
    return execFileSync(cmd, ["-hide_banner", "-encoders"], { stdio: ["ignore", "pipe", "ignore"] }).toString().includes("libtheora");
  } catch {
    return false;
  }
};

/**
 * Finds an ffmpeg that can encode Theora: $FFMPEG, then PATH, then known installs that may not be on PATH
 * (Homebrew's keg-only ffmpeg-full, winget's Gyan.FFmpeg).
 */
export const findFfmpeg = () => {
  const candidates = [
    process.env.FFMPEG,
    "ffmpeg",
    "/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg",
    "/usr/local/opt/ffmpeg-full/bin/ffmpeg",
    ...wingetBuilds(),
  ].filter(Boolean);
  const found = candidates.find(hasTheora);
  if (found) return found;
  throw new Error(
    "No ffmpeg with libtheora found. Install one (macOS: brew install ffmpeg-full; Windows: winget install Gyan.FFmpeg) or set FFMPEG to its path.",
  );
};

export const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit", cwd: root, shell: process.platform === "win32" && (cmd === "npx" || cmd === "npm") });

export const remotion = (args) => run("npx", ["remotion", ...args]);

/** Runs a command in the repository root and returns its trimmed stdout. Throws on a non-zero exit. */
export const capture = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { cwd: root, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", ...opts }).trim();

export const git = (...args) => capture("git", args);
export const gh = (...args) => capture("gh", args);

/** Like capture, but returns null instead of throwing. */
export const tryCapture = (cmd, args) => {
  try {
    return capture(cmd, args);
  } catch {
    return null;
  }
};

export const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

/** owner/name of a remote's GitHub repository, or null. */
export const remoteRepo = (remote) => {
  const url = tryCapture("git", ["remote", "get-url", remote]);
  return /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(url ?? "")?.[1] ?? null;
};

/** Clip output folder name from a composition id: MurumantaCheap -> murumanta-cheap. */
export const slug = (id) => id.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
