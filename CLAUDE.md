# CLAUDE.md

Instructions for Claude working in this repository.

## Shipping

- Work on a branch. Never push straight to the default branch.
- Every pull request references an issue ("Closes #N"). Open or find the issue before the PR.
- **Claude may merge its own pull requests, without asking first, as long as an issue is attached to the PR.** No issue, no merge.
- Keep each change small and clearly described so it can be reverted on its own. Reverts are the safety net.

## Testing

- `npm install` once, then `npm test` before every pull request. The whole browser run takes about six minutes.
- Run `node search/build.mjs` after changing any page, before the tests. It rewrites `search/index.json`, the list the search page reads. Vercel runs it too, ahead of the file checks.
- `tests/files.mjs` has no dependencies and must stay that way: Vercel runs it as the build step, and a failure there keeps the last good site up.
- A new promise in `USER-STORIES.md` comes with a test. A test that fails is telling the truth until proven otherwise: fix the page, never the test to match a broken page.
- Pronouns for Maki are we, us and our on every page. Quoted mail, other people, and the Introduction, where Frank is the one talking, keep the words they have.

## Deploying

- The live site is the Vercel project `maki-lisk` (maki-lisk.vercel.app). It is connected to this repository, so every merge to `main` deploys by itself: `vercel.json` runs the file checks first, and the Live site workflow reads the result back.
- A second project, `king-maki-lisk`, is connected to this repository too and rebuilds on every push.

## The door counter and the search

- `stats.js` is on every page and `api/hit.js` writes each visit to the table `maki_site_hits` in Supabase. `/stats/` reads counts back through `maki_site_stats()`. IP addresses are stored privately and are never printed on a page or returned by that function.
- Only rows whose host is `maki-lisk.vercel.app` are counted, so previews and tests stay out. Never send a test visit to the live address.
- Links we hand out carry a tag: `?from=email-seattle`, `?from=linkedin-ai-letter`. The first word is the road.
- A new page gets the hall with all eleven doors, the sign-up form, `stats.js`, a line in `sitemap.xml`, a row in the README and a story with a test.

## Recounting

- Every push ends with a recount. Do not wait to be asked.
- After each merge to `main`, and before replying, run every number the change touches again: the home page, the email page (`email/index.html`), the giving page, the receipts pages and the README. That covers counts of messages, threads, words, people, dollars, hours, stories, episodes and repositories.
- Write the mailbox query, file or command behind each recounted number in the pull request, so the number can be traced.
- A number that could not be recounted is named in the reply, with the reason. Never leave a stale number standing in silence.
- Documentation moves with the code. When a page changes, the README, `docs/` and this file are read again and corrected in the same pull request.
- Material that comes from outside the mailboxes (Reddit, Messenger, exports) is kept whole in two places: the issue it was logged on, and the Project shelf.
