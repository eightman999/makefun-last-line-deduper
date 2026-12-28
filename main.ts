// Approach: decode input as latin1 so every byte maps to one character.
// Latin1 decoding is byte-exact for arbitrary UTF-8 text because each byte maps to the character of the same code point, and re-encoding the joined result as latin1 restores the original bytes.
// Split on LF and walk the lines from the end with a Set of lines already seen.
// Lines not yet seen are exactly the last occurrences, collected in reverse order.
// Reverse those kept lines and join them back with LF endings.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDir).find((file) => file.endsWith(".in"))!;
const text = readFileSync(join(inputDir, name), "latin1");
const lines = text.split("\n");
if (lines[lines.length - 1] === "") lines.pop();
const seen = new Set<string>();
const kept: string[] = [];
for (let i = lines.length - 1; i >= 0; i--) {
  const line = lines[i];
  if (!seen.has(line)) {
    seen.add(line);
    kept.push(line);
  }
}
kept.reverse();
writeFileSync(join(outputDir, name.replace(/\.in$/, ".out")), kept.join("\n") + "\n", "latin1");
