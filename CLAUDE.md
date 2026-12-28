# CLAUDE.md

Instructions for Claude working in this repository.

## Shipping

- Work on a branch. Never push straight to the default branch.
- Every pull request references an issue ("Closes #N"). Open or find the issue before the PR.
- **Claude may merge its own pull requests, without asking first, as long as an issue is attached to the PR.** No issue, no merge.
- Keep each change small and clearly described so it can be reverted on its own. Reverts are the safety net.

## Deploying

- The live site is the Vercel project `maki-lisk` (maki-lisk.vercel.app). It is not connected to this repository, so a merge to `main` does not rebuild it.
- After every merge to `main`, start a production deployment of `maki-lisk` from the merged commit, then read the changed page back from maki-lisk.vercel.app.
- The repository's Git connection currently points at a second project, `king-maki-lisk`. Once `maki-lisk` is connected to this repository in Vercel, delete this section.

## Recounting

- Every push ends with a recount. Do not wait to be asked.
- After each merge to `main`, and before replying, run every number the change touches again: the home page, the email page (`email/index.html`), the giving page, the receipts pages and the README. That covers counts of messages, threads, words, people, dollars, hours, stories, episodes and repositories.
- Write the mailbox query, file or command behind each recounted number in the pull request, so the number can be traced.
- A number that could not be recounted is named in the reply, with the reason. Never leave a stale number standing in silence.
- Documentation moves with the code. When a page changes, the README, `docs/` and this file are read again and corrected in the same pull request.
- Material that comes from outside the mailboxes (Reddit, Messenger, exports) is kept whole in two places: the issue it was logged on, and the Project shelf.
