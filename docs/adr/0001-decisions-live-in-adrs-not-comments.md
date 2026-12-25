# 0001. Decisions live in ADRs, not code comments

- Status: Accepted
- Date: 2026-12-25

## Context

The code had about 550 comments. Most repeated the code, some described code that had since changed, and some excused shortcuts that then spread to new code. A small share recorded reasons a maintainer needs, mixed in with the rest and easy to miss.

## Decisions

- Code has no comments. ESLint's `local/no-comments` rule in `eslint.config.js` reports every comment in TypeScript and JavaScript, except tool directives (`eslint-disable*`, `/// <reference />`).
- Reasons that must outlive the code, such as browser quirks, ordering requirements and trade-offs, go into an ADR in this folder, grouped by subject and naming the file and function or selector they concern.
- A comment that excuses a shortcut becomes a GitHub issue to fix the code.
- Comments that predate the rule are grandfathered by count, per file, in `eslint-suppressions.json`. Lint fails when a file gains a comment, and also when it loses one until `eslint . --prune-suppressions` lowers its count, so the baseline only shrinks. The `delete-comment` skill in `.agents/skills/` repeats the cleanup.

## Consequences

Names, types and small functions have to carry what comments used to explain. Someone changing code covered by an ADR has to look it up, so each ADR names the files it covers; search this folder for a file name before changing it. CSS is not linted, so CSS comments stay banned by convention until a CSS linter is added.
