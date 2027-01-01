# Contributing

You want to help. Good. Here is how to do it without making anyone's day worse.

## The short version

1. Fork it, branch off `main`, make your change small and focused.
2. Match the house style: [CODE-STYLE.md](CODE-STYLE.md) for the code, [STYLE-GUIDE.md](STYLE-GUIDE.md) for any words, [BRAND-KIT.md](BRAND-KIT.md) for anything with a colour.
3. Run whatever checks the repo ships. Here that is `npm install` once, then `npm test`. Elsewhere it is whatever the `CLAUDE.md` names.
4. Open a pull request that says what you changed and why, with "Closes #N" in the body. No issue, no pull request.
5. Wait for the checks. A person's pull request waits for Maki. Claude may merge its own once an issue is attached and the checks are green, as `CLAUDE.md` says.

## What a good contribution looks like

- **Small and correct** beats big and sprawling. A fixed broken link is a real contribution. A 4,000-line "refactor" that touches everything is a code review nightmare nobody asked for.
- **Finishes what it starts.** No new tech debt, no `TODO` landmines, no "I'll add the tests later." Later is a lie we do not tell here.
- **Stays in scope.** If the issue is about a button, do not also reorganise the folder structure, rename three files and change the font. One idea per pull request.

## What is especially welcome

- **Accessibility.** The image-challenge tools need real alternatives for people who cannot see the images. That work is genuinely not finished.
- **Security review.** These are privacy and safety tools. If you can find a hole, finding it is a gift, even when it stings.
- **Fixes that make it work on a cheap phone held in one hand on a bus.** That is the real test device.
- **Translations,** especially for the rights cards in Deception Pass, reviewed by someone who actually speaks the language.

## The safety-tool rule

If you are touching **Deception Pass** or anything a person in danger relies on, read its `THREAT-MODEL.md` and `docs/HOLES.md` first. Do not add a feature that leaks, do not weaken the crypto for convenience, and do not make it cute. Read the [style guide](STYLE-GUIDE.md): a safety tool stays grave. Lives are the stakes, not vibes.

## Be a person about it

Disagreement is fine and often useful. Cruelty is not. Assume the other person is smart and busy. Take the note, fix the thing, move on. Nobody here owes you a merge, and you do not owe anyone your weekend.

## Licence

Code is **MIT**, so your contribution ships under MIT too. The writing, the photos and King Maki Lisk's face are ours and are not up for reuse. By opening a pull request you are saying the code in it is yours to give.

## Who to thank

**King Maki Lisk** designs and directs all of this. **Glass Finch Development Studios** gives it away for free. You showing up to improve it is the whole point of giving it away.
