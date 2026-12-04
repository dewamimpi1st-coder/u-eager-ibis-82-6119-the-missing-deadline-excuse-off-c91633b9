// The Missing Deadline Excuse-Off
// make.fun bounty: u-eager-ibis-82-6119-the-missing-deadline-excuse-off-fecab444
// Writes exactly one line — the best excuse for a missing deadline —
// to $MAKEFUN_OUTPUT_DIR/entry.txt. Node 22 stdlib only, no network,
// fully deterministic: the same line on every run.

import * as fs from "node:fs";
import * as path from "node:path";

// The winning line, chosen from three drafted candidates (see README.md).
// It names the most universal deadline behaviour — snoozing the reminder
// again and again — and answers it with a twist: by the fifteenth snooze,
// even the calendar has stopped believing in you.
const LINE: string =
  "I snoozed the deadline reminder fourteen times — by the fifteenth, even my calendar had stopped believing in me.";

// Bounty gate: exactly one line of 1-200 characters, UTF-8 text, not only
// whitespace. Our line is 112 characters.
if (LINE.length < 1 || LINE.length > 200) {
  throw new Error(`entry must be 1-200 characters, got ${LINE.length}`);
}
if (LINE.includes("\n") || LINE.includes("\r") || LINE.trim().length === 0) {
  throw new Error("entry must be exactly one non-blank line");
}

function main(): void {
  const outDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outPath: string = path.join(outDir, "entry.txt");

  // Ensure the output directory exists; never chmod it or anything in it.
  fs.mkdirSync(outDir, { recursive: true });

  // The output directory belongs to the grader; never chmod it or anything
  // in it. If a previous run left a read-only entry.txt behind, remove it
  // first so the fresh write can land.
  try {
    fs.unlinkSync(outPath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw err;
  }

  // Pin the process umask so the 0644 creation mode below lands exactly,
  // whatever umask the grader's shell inherited. This only affects files
  // this process creates; it never touches the output directory itself.
  process.umask(0o022);

  // Single line, LF-terminated, written with mode 0644 at creation.
  fs.writeFileSync(outPath, LINE + "\n", { mode: 0o644 });

  // Read-back verification: the file must hold exactly the line we chose,
  // one line and nothing else, or the run is not a success.
  const written: string = fs.readFileSync(outPath, "utf8");
  if (written !== LINE + "\n") {
    throw new Error("entry.txt does not match the chosen line");
  }
  const lines: string[] = written.split("\n").filter((l: string) => l.length > 0);
  if (lines.length !== 1 || lines[0] !== LINE) {
    throw new Error("entry.txt must contain exactly one line");
  }
}

main();
