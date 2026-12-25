import { readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";

const fromTypescriptEslint = createRequire(realpathSync("node_modules/typescript-eslint/package.json"));
const fromParser = createRequire(fromTypescriptEslint.resolve("@typescript-eslint/parser"));
const { parse } = fromParser("@typescript-eslint/typescript-estree");

export const SOURCE_PATTERN = /\.(tsx?|jsx?|mjs|cjs|css)$/;

const DIRECTIVE = /^\/\*\s*eslint|^\/\/\s*eslint-|^\/\/\/\s*<reference/;

const lineAt = (source, offset) => source.slice(0, offset).split("\n").length;

const jsxEmptyExpressions = (ast) => {
  const found = [];
  const walk = (node) => {
    if (!node || typeof node.type !== "string") return;
    if (node.type === "JSXExpressionContainer" && node.expression.type === "JSXEmptyExpression") found.push(node.range);
    for (const [key, value] of Object.entries(node)) {
      if (key === "parent") continue;
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === "object") walk(value);
    }
  };
  walk(ast);
  return found;
};

export function findComments(file, source = readFileSync(file, "utf8")) {
  let ranges;
  if (file.endsWith(".css")) {
    ranges = [...source.matchAll(/\/\*[\s\S]*?\*\//g)]
      .filter(([text]) => !DIRECTIVE.test(text))
      .map((match) => [match.index, match.index + match[0].length]);
  } else {
    const ast = parse(source, { comment: true, range: true, jsx: /x$/.test(file) });
    const containers = jsxEmptyExpressions(ast);
    ranges = ast.comments
      .filter((comment) => !DIRECTIVE.test(source.slice(...comment.range)))
      .map(({ range: [start, end] }) => containers.find(([open, close]) => open < start && end < close) ?? [start, end]);
  }
  return ranges.map(([start, end]) => ({
    file,
    line: lineAt(source, start),
    endLine: lineAt(source, end),
    start,
    end,
    text: source.slice(start, end),
  }));
}

export function stripComments(file, source = readFileSync(file, "utf8")) {
  let result = source;
  for (const { start, end } of findComments(file, source).reverse()) result = result.slice(0, start) + result.slice(end);
  return result.replace(/\s+/g, "");
}
