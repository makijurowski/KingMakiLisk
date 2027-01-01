# Code Style: how the code is allowed to look

House rules for every Glass Finch repo. Individual repos can add their own `CLAUDE.md` with project specifics, and where they do, that file wins. This is the shared floor.

## The two commandments

1. **No tech debt.** If a feature needs persistence, logging, error handling or an integration, build it now. No "v2," no placeholder `TODO` graveyards, no filing a fresh issue to shove the work downhill. If a piece of plumbing is required for the feature to actually work, it is part of the feature. Finish it.
2. **Ask first, do not fix later.** When intent or scope is unclear, ask one sharp question before you write a hundred lines in the wrong direction. Undoing is always more expensive than asking.

## Keep it lean

- **No dead code.** Unused means deleted. Nothing gets marked "deprecated" and left to rot in the corner.
- **No bloat.** Kill redundant helpers, premature abstractions and clever patterns that exist to be admired. Simplest thing that works, wins.
- **Comments explain _why_, never _what_.** A comment that restates the next line is noise. A comment that explains the weird decision is gold.
- **One source of truth.** A config value, a type, a constant lives in exactly one place. Import it, do not copy it.

## TypeScript / JavaScript

- `camelCase` for variables and functions, `PascalCase` for types, components and interfaces, `SCREAMING_SNAKE_CASE` for true constants.
- No `any`. Use `unknown` and narrow it.
- Interfaces for data shapes, union types for finite options.
- Early returns over nested pyramids.
- Booleans read like questions: `isPlaying`, `hasVault`, `shouldRetry`.
- Functions are verb plus noun: `fetchLyrics`, `sealReceipt`.

## Errors

- Handle them where they happen, log them with context, never swallow them silently. A caught error that disappears is a bug wearing a disguise.
- User-facing error copy follows the [style guide](STYLE-GUIDE.md): plain, specific, tells the person what to do next. In a safety tool it stays calm and never technical.

## Tests

- Test real logic, not that a constant exists. A test that cannot fail is decoration.
- Mock only at the edges: paid APIs, things that cost money, state you would pollute. Everything read-only runs against the real thing so it catches real breakage.
- Specific assertions. `toBe(200)`, not `not.toBe(401)`. `toHaveBeenCalledWith({...})`, not just `toHaveBeenCalled()`.
- Cover the edges: empty input, boundaries, bad data.

## Git

- **Never commit without being asked.** Every repo here means it.
- Work on a branch, open a PR that says "Closes #N", let the checks run, then merge. Claude may merge its own pull request once an issue is attached and the checks are green. Never push to `main` directly.
- Stage the files you mean to stage. `git add -A` on a big change is how a secret ends up in history.
- Commit messages say what changed and why, then make us laugh. At least one curse word in every one. The repo's `CLAUDE.md` has the rule.

## The look of the thing

Front end work follows the [brand kit](BRAND-KIT.md): the palette, the fonts, the dark room with one loud accent. Mobile first, 48px tap targets, 16px minimum font so phones do not zoom. Accessible by default: labels tied to inputs, visible focus, reduced-motion respected. Pretty is not optional, but pretty that a screen reader cannot use is not pretty, it is broken.
