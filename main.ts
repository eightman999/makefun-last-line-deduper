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
