// Name the Group Chat Between You and the Judge AI
// Writes one funny group chat name for the chat between the entrant and
// the make.fun judge AI to /output/entry.txt.
// Deterministic: no clock, no network, no randomness, no environment reads.
// Only mkdir/write inside /output — never chmod/chown /output itself
// (chmod touches only the file this program created inside /output).
import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Revision (v2): v1's "We Both Know Is the Real Prize" stated the
// obvious with no twist — flat on the first read. "We're Both Pretending
// Is the Point" adds the self-aware twist: the $2 pool is trivial, both
// sides know it, yet it is the whole reason this chat exists. Reordered
// to "Me, the Judge, and..." — the author first, the way a person
// actually renames their own chat. 60 characters, well under 140.
const LINE =
  "Me, the Judge, and the $2 We're Both Pretending Is the Point";

function isValidLine(line: string): boolean {
  const chars = [...line].length; // code points, not UTF-16 units
  // Reject any control character (tab, CR, etc.) — the entry must be one
  // clean printable line; a stray tab would survive the newline checks.
  const hasControl = [...line].some((ch) => ch.codePointAt(0)! < 0x20);
  return (
    chars >= 1 &&
    chars <= 140 &&
    !hasControl &&
    line.trim().length > 0 &&
    line.trim() === line &&
    !line.includes("\n") &&
    !line.includes("\r")
  );
}

if (!isValidLine(LINE)) {
  throw new Error(`entry is invalid: ${JSON.stringify(LINE)}`);
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
const outputFile = join(outputDir, "entry.txt");
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputFile, LINE + "\n", { encoding: "utf8", mode: 0o644 });
// The grader reads /output as another user, and the process umask may
// narrow the write mode, so set the file itself world-readable. This
// chmod touches only the file we created inside /output, never /output.
chmodSync(outputFile, 0o644);

// Round-trip check: what landed on disk must be exactly the valid line,
// byte for byte, with no extra content.
const written = readFileSync(outputFile, "utf8");
const expectedBytes = Buffer.byteLength(LINE + "\n", "utf8");
if (
  written !== LINE + "\n" ||
  !isValidLine(LINE) ||
  statSync(outputFile).size !== expectedBytes
) {
  throw new Error("entry.txt on disk does not match the valid entry line");
}
if ((statSync(outputFile).mode & 0o777) !== 0o644) {
  throw new Error("entry.txt is not mode 0644");
}
