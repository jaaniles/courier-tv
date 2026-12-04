// Appends one prompt to .provenance/prompts.jsonl (git-ignored). `npm run submit` copies a clip's prompts into
// its PROVENANCE.md.
//
// Claude Code runs this on every prompt (UserPromptSubmit hook in .claude/settings.json) with the hook's JSON
// on stdin. Agents without that hook log the user's message themselves, verbatim, from a file or stdin:
//   node scripts/log-prompt.mjs --agent codex --model <model> --clip <clip-folder> --file <message.txt>
//
// It prints nothing and always exits 0: hook output would be added to the conversation, and a failure here
// must never block a prompt.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

try {
  const root = path.resolve(import.meta.dirname, "..");
  const args = process.argv.slice(2);
  const flag = (name) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args[i + 1] : undefined;
  };

  const file = flag("file");
  const input = fs.readFileSync(file ?? 0, "utf8");
  const agent = flag("agent");

  let record;
  if (agent) {
    record = { agent, model: flag("model"), session: flag("session"), logged: "agent", prompt: input.trim() };
  } else {
    const hook = JSON.parse(input);
    record = {
      agent: "claude-code",
      session: hook.session_id,
      transcript: hook.transcript_path,
      logged: "hook",
      prompt: hook.prompt,
    };
  }

  let branch = null;
  try {
    branch = execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: root, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    // Not a git checkout; the record still counts.
  }
  const clip = flag("clip") ?? /^clip\/(.+)$/.exec(branch ?? "")?.[1];

  const dir = path.join(root, ".provenance");
  fs.mkdirSync(dir, { recursive: true });
  const line = { time: new Date().toISOString(), branch, clip, ...record };
  fs.appendFileSync(path.join(dir, "prompts.jsonl"), JSON.stringify(line) + "\n");
} catch {
  // Logging is best effort.
}
