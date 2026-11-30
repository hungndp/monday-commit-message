import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence, in the voice of a git commit message, explaining
// why production broke on Monday morning. One mechanism (a Friday deploy
// that only takes effect after a restart), one concrete incident (the first
// restart since Thursday), twist word last: Thursday reframes the whole
// setup — the deploy was broken since Friday, Monday merely loaded it.
const TEXT =
  "fix: Monday's outage was Friday's deploy finally loading after the first restart since Thursday";

// Gate (matches the kit: /output/entry.txt must be UTF-8 text of 1-200
// characters, not only whitespace; one sentence, one line).
if (TEXT.length < 1 || TEXT.length > 200) {
  throw new Error(`entry length ${TEXT.length} is outside the 1-200 gate`);
}
if (TEXT.trim().length === 0) {
  throw new Error("entry is blank");
}
if (TEXT.includes("\n") || TEXT.includes("\r")) {
  throw new Error("entry must be a single line");
}
if (TEXT.includes(". ") || TEXT.endsWith(".")) {
  throw new Error("entry must be a single sentence with no trailing period");
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  // Clear only the CONTENTS of the output dir, never the dir itself:
  // the grader runs on a read-only filesystem, so deleting the dir would
  // fail (and the dir may be a mount the grader owns).
  for (const name of readdirSync(outDir)) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }
  writeFileSync(join(outDir, "entry.txt"), TEXT, "utf8");
}

main();
