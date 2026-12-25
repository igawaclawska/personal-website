import { readFileSync, writeFileSync } from "node:fs";
import { findComments } from "./comments.mjs";

const REMOVED = "\u0000removed\u0000";

for (const file of process.argv.slice(2)) {
  const source = readFileSync(file, "utf8");
  const comments = findComments(file, source);
  if (comments.length === 0) continue;

  let result = source;
  for (const { start, end } of comments.reverse()) {
    const lineStart = result.lastIndexOf("\n", start - 1) + 1;
    const newline = result.indexOf("\n", end);
    const lineEnd = newline === -1 ? result.length : newline;
    const before = result.slice(lineStart, start);
    const after = result.slice(end, lineEnd);
    if (!before.trim() && !after.trim()) result = result.slice(0, lineStart) + REMOVED + result.slice(lineEnd);
    else if (!before.trim()) result = result.slice(0, start) + after.trimStart() + result.slice(lineEnd);
    else result = result.slice(0, lineStart) + before.trimEnd() + result.slice(end);
  }

  const lines = [];
  let afterRemoval = false;
  for (const line of result.split("\n")) {
    if (line === REMOVED) {
      afterRemoval = true;
      continue;
    }
    const previousBlank = lines.length === 0 || lines[lines.length - 1].trim() === "";
    const doubledBlank = afterRemoval && previousBlank && line.trim() === "";
    afterRemoval = false;
    if (!doubledBlank) lines.push(line);
  }
  writeFileSync(file, lines.join("\n"));
}
