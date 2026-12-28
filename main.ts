import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDirectory = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDirectory).find((entry) => entry.endsWith(".in"))!;
const inputPath = join(inputDirectory, inputName);
const bytes = readFileSync(inputPath);

function calculateLineHash(
  bytes: Uint8Array,
  lineStart: number,
  lineEnd: number,
  length: number,
): number {
  let hash = 2166136261;
  for (let index = lineStart; index < lineEnd; index++) {
    hash ^= bytes[index];
    hash = Math.imul(hash, 16777619);
  }
  hash ^= length;
  hash = Math.imul(hash, 16777619);
  return hash;
}

let end = bytes.length;
if (end > 0 && bytes[end - 1] === 10) {
  end--;
}

const lineStarts: number[] = [];
const lineEnds: number[] = [];
const linesByHash = new Map<number, number[]>();

let lineEnd = end;
let position = end - 1;

for (;;) {
  if (position < 0 || bytes[position] === 10) {
    const lineStart = position + 1;
    const length = lineEnd - lineStart;

    const hash = calculateLineHash(bytes, lineStart, lineEnd, length);

    const candidates = linesByHash.get(hash);
    let alreadySeen = false;

    if (candidates !== undefined) {
      for (const candidate of candidates) {
        const candidateStart = lineStarts[candidate];
        const candidateEnd = lineEnds[candidate];

        if (candidateEnd - candidateStart !== length) {
          continue;
        }

        let equal = true;
        for (let offset = 0; offset < length; offset++) {
          if (bytes[lineStart + offset] !== bytes[candidateStart + offset]) {
            equal = false;
            break;
          }
        }

        if (equal) {
          alreadySeen = true;
          break;
        }
      }
    }

    if (!alreadySeen) {
      const lineIndex = lineStarts.length;
      lineStarts.push(lineStart);
      lineEnds.push(lineEnd);

      if (candidates === undefined) {
        linesByHash.set(hash, [lineIndex]);
      } else {
        candidates.push(lineIndex);
      }
    }

    if (position < 0) {
      break;
    }
    lineEnd = position;
  }

  position--;
}

let outputLength = 0;
for (let index = 0; index < lineStarts.length; index++) {
  outputLength += lineEnds[index] - lineStarts[index] + 1;
}

const output = Buffer.allocUnsafe(outputLength);
let outputPosition = 0;

for (let index = lineStarts.length - 1; index >= 0; index--) {
  const lineStart = lineStarts[index];
  const lineEnd = lineEnds[index];
  bytes.copy(output, outputPosition, lineStart, lineEnd);
  outputPosition += lineEnd - lineStart;
  output[outputPosition] = 10;
  outputPosition++;
}

const outputName = inputName.replace(/\.in$/, ".out");
writeFileSync(join(outputDirectory, outputName), output);
