import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { SOURCE_PATTERN, stripComments } from "./comments.mjs";

const base = process.argv[2] ?? "HEAD";
const changed = execFileSync("git", ["diff", "--name-only", "--diff-filter=M", base, "--", "."], { encoding: "utf8" })
  .split("\n")
  .filter((file) => SOURCE_PATTERN.test(file) && existsSync(file));

const differing = changed.filter((file) => {
  const before = execFileSync("git", ["show", `${base}:${file}`], { encoding: "utf8" });
  return stripComments(file, before) !== stripComments(file);
});

for (const file of differing) console.log(`code changed: ${file}`);
console.log(`${changed.length - differing.length} of ${changed.length} changed files differ only in comments and whitespace`);
process.exitCode = differing.length ? 1 : 0;
