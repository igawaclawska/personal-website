---
name: delete-comment
description: "Removes code comments from this repository: lists them, sorts each into Tautology, Stale, Excuse or Decision Record, moves decisions into docs/adr, files GitHub issues for excuses, deletes the comments and shrinks the lint ratchet. Use when asked to delete, clean up or audit comments, or when lint reports local/no-comments. Not for writing new documentation."
---

# Delete comments

This repository bans code comments. ESLint's `local/no-comments` rule (in `eslint.config.js`) fails on every comment in TypeScript and JavaScript. Comments that predate the ban are grandfathered by count, per file, in `eslint-suppressions.json`. Each run of this skill removes some of them and shrinks that file. Reasons that must outlive the code go into an ADR in `docs/adr/`.

## Scope

Default to the paths the user names; with none, use the whole repository. Leave these alone:

- Tool directives: `eslint-disable*` and `/// <reference ... />`. The scripts already skip them, and the lint rule allows them.
- `.github/` and `pnpm-workspace.yaml`. AGENTS.md requires the version comment next to each pinned action SHA, and both need the owner's approval to change.

CSS comments are in scope, but the lint rule doesn't check CSS, so nothing reports them.

## Categories

Every comment gets exactly one category. When two fit, choose the first in this order:

1. **Excuse**: it justifies code that is worse than it should be, and the right response is to fix the code. Examples are a workaround for our own code, a magic number explained instead of named or derived, duplicated logic, a hard-coded value that belongs in data or a token, "for now", or a known bug we live with. Delete the comment and file an issue for the fix.
2. **Decision Record**: a still-valid, non-obvious reason that a maintainer would otherwise undo by mistake. Examples are a browser or library quirk (keep its link), an ordering requirement, an accessibility or performance trade-off, or a choice between real alternatives. A workaround for an outside quirk with no better alternative belongs here, not under Excuse. Move it into an ADR, then delete it.
3. **Stale**: it describes code, behaviour or history that is no longer true. Check it against the current code, not against the comment's own claims. Delete it.
4. **Tautology**: it repeats the code: a name, a type, the next line, a conversion such as `/* 600px */` next to `37.5rem`, or a section label. Delete it.

## Steps

1. List the comments: `node .agents/skills/delete-comment/scripts/list-comments.mjs [paths...] > .amp/in/orb-backup/comments.json`. It prints JSON with the file, line, end line and text of each comment, using the TypeScript ESLint parser for code and a regex for CSS. Use this script, not grep or a bare tokenizer: those miss comments after template literals and misread apostrophes in JSX text.
2. Categorise every comment with the code around it open. Above about 100 comments, split the list by directory between read-only subagents. Give each one the categories above and ask for a JSON file of `{ file, line, category, reason, adr, decision, issue }`. Then check that every listed comment came back exactly once.
3. Record decisions. Group Decision Records by subject. Add each one to the existing ADR for its subject in `docs/adr/`, or create the next numbered file from `docs/adr/template.md`. Add new ADRs to the index in `docs/adr/README.md`. Write each decision so it makes sense without the code next to it, and name the file and function or selector it concerns.
4. File one GitHub issue per hack with `gh issue create`, titled with the commit prefix the fix would use, such as `refactor: derive the pin length from the timeline`. In the body, name the file, the current behaviour and the proper fix. The owner set up this process, so file issues without asking, and list them in your report.
5. Delete: `node .agents/skills/delete-comment/scripts/delete-comments.mjs <files...>`. It removes the comments, drops lines they leave empty, and collapses the doubled blank lines that result. A JSX comment goes with its braces.
6. Prove only comments changed: `node .agents/skills/delete-comment/scripts/check-only-comments-removed.mjs [base]`, with `base` defaulting to `HEAD`. It compares each changed file with comments and whitespace stripped, and fails on any other difference.
7. Shrink the ratchet: `pnpm exec eslint . --prune-suppressions`. Until you do, `pnpm run lint` fails with "There are suppressions left that do not occur anymore", because the ratchet only lets counts go down.
8. Update AGENTS.md or ARCHITECTURE.md if they point at a comment you deleted. Run lint, tests and the build.
9. Report the counts per category, the ADRs you added or changed, the issues you filed, and the lines removed (`git diff --shortstat`).

## Gotchas

- Never run `eslint --suppress-all` or `--suppress-rule local/no-comments` after the first baseline. Either one grandfathers new comments and undoes the ratchet. Use only `--prune-suppressions`.
- A bare `getBoundingClientRect()` or a similar statement can be a deliberate forced reflow, and its comment was the only sign of it. Record that kind of comment as a decision, so nobody later deletes the line as dead code.
- Line numbers shift as soon as one file changes. Finish categorising before you delete anything.
- A block whose only content was a comment becomes empty. ESLint allows an empty `catch`, so collapse it to `catch {}`. For any other empty block, rewrite the code instead.
- CSS Module class names include each class's line number, so a built bundle changes even when only comments were removed. Compare bundles with class names and comments stripped, not by hash.
