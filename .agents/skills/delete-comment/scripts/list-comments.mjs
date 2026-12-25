import { execFileSync } from "node:child_process";
import { SOURCE_PATTERN, findComments } from "./comments.mjs";

const paths = process.argv.slice(2);
const files = execFileSync("git", ["ls-files", ...paths], { encoding: "utf8" })
  .split("\n")
  .filter((file) => SOURCE_PATTERN.test(file));

const comments = files.flatMap((file) => findComments(file)).map(({ start, end, ...comment }) => comment);
process.stdout.write(`${JSON.stringify(comments, null, 1)}\n`);
