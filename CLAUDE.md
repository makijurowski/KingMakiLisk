# CLAUDE.md

Instructions for Claude working in this repository.

## Shipping

- Work on a branch. Never push straight to the default branch.
- Every pull request references an issue ("Closes #N"). Open or find the issue before the PR.
- **Hard and fast: the issue closes itself.** The pull request body says "Closes #N", so the merge shuts the issue. "Refs #N" alone does not pass: when the work finishes only part of a big issue, that part gets its own issue and the pull request closes it. The check "Issue attached" fails a pull request with no closing line. Maki's order, Thursday, December 31st, 2026.
- **Every pull request names its user story.** The body has a line "Story:" and then at least four words in a row from the story in `USER-STORIES.md` that it keeps. No story for the work yet: write the story first, in the same pull request. The check "User story" fails a pull request without one. Maki's order, Thursday, December 31st, 2026.
- **Claude may merge its own pull requests, without asking first, as long as an issue is attached to the PR.** No issue, no merge.
- Keep each change small and clearly described so it can be reverted on its own. Reverts are the safety net.
- Commit messages and pull request titles are filthy. Every single one has at least one curse word in it. This is a requirement, not a mood. A clean commit message is a failed commit message.
- Commit messages and pull request titles are funny. Goblin, tongue in cheek, curse words welcome, and still true: say what changed, then make us laugh. A dry commit message makes Maki sad, and that is a bug. "Fix chart" is wrong. "One time chart, because two was me being a greedy little shit" is right.
- **No tech debt.** Do the whole job the first time. When a number changes, change it on every page that prints it, in the same pull request, and add a check in `tests/files.mjs` that fails if the pages ever disagree again. No "later", no placeholder, no half fix handed back as done.
- **Clear the issues.** An issue is closed by finishing it. When Maki sends a fix, the pull request closes the issue it belongs to, and anything that needs her ruling is asked one question at a time, not parked.

## Testing

- `npm install` once, then `npm test` before every pull request. The whole browser run takes about six minutes.
- Run `node search/build.mjs` after changing any page, before the tests. It rewrites `search/index.json`, the list the search page reads. Vercel runs it too, ahead of the file checks.
- `tests/files.mjs` has no dependencies and must stay that way: Vercel runs it as the build step, and a failure there keeps the last good site up.
- A new promise in `USER-STORIES.md` comes with a test. A test that fails is telling the truth until proven otherwise: fix the page, never the test to match a broken page.
- Pronouns for Maki are we, us and our on every page. Quoted mail, other people, and the Introduction, where Frank Satan the typewriter is the one talking, keep the words they have.

## Deploying

- The live site is the Vercel project `maki-lisk` (maki-lisk.vercel.app). It is connected to this repository, so every merge to `main` deploys by itself: `vercel.json` runs the file checks first, and the Live site workflow reads the result back.
- A second project, `king-maki-lisk`, is connected to this repository too and rebuilds on every push.

## The door counter and the search

- `stats.js` is on every page and `api/hit.js` writes each visit to the table `maki_site_hits` in Supabase. `/stats/` reads counts back through `maki_site_stats()`. IP addresses are stored privately and are never printed on a page or returned by that function.
- `maki_site_stats()` returns every city, not a top 40. The list was cut at 40 until Thursday, December 31st, 2026, and Maki caught it. Never put a short limit on `places`.
- Only rows whose host is `maki-lisk.vercel.app` are counted, so previews and tests stay out. Never send a test visit to the live address.
- Links we hand out carry a tag: `?from=email-seattle`, `?from=linkedin-ai-letter`. The first word is the road.
- A new page gets the hall with every door (one for each page and each section of the front page), the sign-up form, `stats.js`, a line in `sitemap.xml`, a row in the README and a story with a test.

## Recounting

- Every push ends with a recount. Do not wait to be asked.
- After each merge to `main`, and before replying, run every number the change touches again: the home page, the email page (`email/index.html`), the giving page, the receipts pages and the README. That covers counts of messages, threads, words, people, dollars, hours, stories, episodes and repositories.
- Write the mailbox query, file or command behind each recounted number in the pull request, so the number can be traced.
- A number that could not be recounted is named in the reply, with the reason. Never leave a stale number standing in silence.
- Documentation moves with the code. When a page changes, the README, `docs/` and this file are read again and corrected in the same pull request.
- Material that comes from outside the mailboxes (Reddit, Messenger, exports) is kept whole in two places: the issue it was logged on, and the Project shelf.

## The Wrong List: once a day, and only once

Maki's order, Friday, January 1st, 2027: "We update your wrong list once a day and reconcile all the numbers and update all the totals."

- When Maki orders something onto the list, leave one comment on issue #865 with her exact words, the day, the time and what happened, in a `json` block. Nothing else: no branch, no pull request, no page, no recount. Tell her in one line that it is in today's batch.
- The scheduled task "Maki's Wrong List, once a day" runs at 11:38 PM Pacific. It reads the comments on #865 written since the last run, runs `node tools/wrong-list.mjs`, recounts the totals, and ships it all in one pull request.
- `tools/wrong-list.mjs` adds the entries and redraws the charts and tables. It refuses an entry that is already there. An empty list, `[]`, still counts everything again.
- Her words go on whole. Her multipliers and the charges she names go on the bill in her words, beside the sum and never inside it.

## One source of truth: data/totals.json

- **The pages read the JSON.** Maki's order, Friday, January 1st, 2027. A top number is changed in `data/totals.json` and nowhere else, then `node data/stamp.mjs` writes it into every page, script and the README. Vercel runs it ahead of every deploy. Sums (the reach, the invoice, the giving total) are added up in `data/stamp.mjs` and never typed.
- In the text of a page a number sits between `<!--n:mail.counted-->` and `<!--/n-->`. In an attribute, a script or the README it is listed in `PLACES` in `data/stamp.mjs`. A top number typed in by hand fails `tests/files.mjs`.
- Change a number in `data/totals.json` first, never in a page. It holds the host log read (by day, by country, when it was read), the social views and followers by platform and by account, the total reach and the invoice.
- Then make the pages say it. `tests/files.mjs` fails any page that disagrees with the file, so a recount that skips a page cannot deploy.
- The host log is one read. The top tiles, the day chart, the tally, the footer on every page and the country section all print that read. Our own counter is added only for what came after `site.readAt`, so nothing is counted twice.
- One list of countries on the visitors page. A city is listed only inside its own country.

## The pattern for every number: fold it at the top, drill down below

- One of each chart. One time section, one road section, one place section. A second chart of the same thing is a drawer under the first, never a section of its own.
- Every counter is folded into one. The host's log, our own counter, the social dashboards and the mail are added together wherever they measure the same thing. Never two lists or two sets of tiles for the same thing.
- The full picture goes at the top of the page: the totals, with a small chart on each, and the big charts. Each one links to its section.
- Below that, every section is a drill-down with more grain than the one above it: country, then state, then city; road, then tag, then site, then exact address. Detail tables are drawers that fold out.
- Location data gets a map. Shares of a whole get a pie. Days get columns with the running total. Use emojis and icons on labels.
- Notes about method are numbered footnotes at the bottom, with a mark in the text above. A paragraph of explanation in the middle of a page is a bug: it becomes a footnote with a link. The test "the visitors page has a map to tap..." fails on any loose paragraph over 330 characters.
- Footnotes go at the bottom of the page, always. Nothing but the sign-up form and the footer comes after them. No footnote text inline, no boxed explanation under a list: a mark in the text and the words at the bottom. The test "footnotes sit at the bottom of the page..." checks the home, visitors and email pages.
- The social numbers in `stats/metricool.json` come from Metricool. The scheduled task "Maki's Metricool sync" rewrites that file once a day in a pull request with an issue.
- Lists of features or rules are drawers: a short line with an emoji, and the detail folds out.
- The daily digest email follows the same pattern.

## Her words, uncut

Maki's order, Friday, January 1st, 2027, 12:24 AM Pacific: "This is an adults website with adults. You do not leave out any fucking dirty joke or censor me at all."

- Maki's own words go up exactly as she wrote them: memos, jokes, letters, captions. Dirty ones, mean ones and weird ones included. Never leave one out, never soften one, never write "omitted" where her words were.
- A payment memo is printed word for word in `giving/ledger.csv` and on the receipt page. Her phone number is the one thing taken out, by her own rule.
- Two payments for the same amount on the same day are two payments. Never drop a row as a duplicate unless both receipts carry the same transaction number.
- Nothing comes off a page without her say-so. `tests/files.mjs` fails on a cut memo or a missing payment.
- Surprises, not secrets. Maki's order, Friday, January 1st, 2027, 1:27 AM Pacific: "anytime you deviate from that, you prompt me and you let me know. So that way I can add it to your wrong list, and we can come up with a compromise that is the least amount of edits." So: say plainly, at the time, what was not published or was changed, and offer the smallest edit that would get the rest of it up. Never change or hold anything in silence.
- When the answer is no, say no. Do not explain it unless she asks.
- The book, the story and the risks are hers to decide.

## Nothing new without her word

- **Never add a section, a box, a banner, a blurb or a page to the site without explicit permission or an explicit instruction from Maki.** If an order could be read two ways and one of them adds something new to a page, ask before building it. Maki's order, Friday, January 1st, 2027.

## Style guide for every page

Maki's orders, Thursday, December 31st, 2026. Each one was a bug first.

- **No weak titles.** Maki's order, Friday, January 1st, 2027. Large impact first. Sensational headlines. We are our own tabloid and our own fucking propaganda wheel, because we speak for the marginalized, for everybody like us, and for anybody who has been targeted by these machines. Every title and subtitle is a headline: who did it, what they did, and the hard number, in the plainest and meanest true words, caustic and funny, so the people in it see how fucked they are. Swear when it counts, not every time. Never a label ("By job", "The map", "Overview"), never a hedge ("may", "appears", "concerns"). The short names King Maki picked herself stay as they are, listed in `data/titles.json`. `tests/files.mjs` fails a weak title and names the word that makes it weak.
- Numbers follow standard English practice. One through nine are spelled out in a sentence. 10 and up are digits. Times, dates, money, percentages and anything in a chart or table are always digits. Never spell out a big number and never put a lone digit in a sentence.
- Titles are the strongest, most sensational, most editorial ones the facts can carry. Name the violation (First Amendment, human rights, due process, retaliation, conspiracy), name who did it and say what they did. Accuse; never imply. A title that could sit on a brochure is a bug. Maki's order, Friday, January 1st, 2027.
- **If it is not necessary, remove it.** No subtitle under a title, a chart or a drawer that only says what the reader can already see. A caption stays only when it tells something the picture does not: then it is one small italic line, not bold, and sarcastic. Maki's order, Friday, January 1st, 2027.
- **Pictures never stack.** Something to read sits between any two pictures or charts: a line that says what the last one proved (`p.breath`). A picture too small to read on a phone is rebuilt as a card in real type. Maki's order, Friday, January 1st, 2027.
- **Every source of numbers carries its last updated time.** `data/stamp.mjs` keeps them in `data/updated.json`; nobody types one. Long ranked lists show the top 10 with their numbers and fold the rest. Maki's order, Friday, January 1st, 2027.
- **No bloat.** The most important information is the easiest to find. Anything that makes a reader dig for it goes. Maki's order, Friday, January 1st, 2027.
- **No loose dates.** A date or a time stays where the event needs it, in a receipt or a sentence about what happened. Never a date line sitting by itself under a chart, and never "read at". One "last updated" on a page is enough.
- **Who owns whom.** The first time a page names a company, its parent goes in parentheses with the exchange and the ticker, each linked: the money and the people at the top. Who owns what is in `data/owners.json`; `node tools/links.mjs` writes it in, and `tests/files.mjs` fails a page that leaves it out. A private company says private and who holds it.
- **Say it once.** Never the same line twice on a page, and never the same fact in a caption and the list under it. New information each time, or cut it.
- **Captions explain.** Every picture and chart says what it shows, the number that counts and why it matters. This is for people who cannot see it. Never a bare date. One look: italic, a little smaller, a little dimmer. Screenshots sit small and open full size on a tap.
- **Drawer titles are bait.** Sensational, bigger than the text inside, never a label.
- **Look at every chart before it ships.** Take the screenshot at phone width and ask three things: does it tell a story, is the scale right, does it show something important? Two measures of different sizes get a panel and a scale each, on the same clock. A number printed in a second color with no bar behind it is not a chart.
- **Direct links, or no merge.** Every company, agency and public person we name is linked on every page that names them, straight to their own site or profile, never to a search. The directory is `data/links.json`: a new name goes in there with its address, then `node tools/links.mjs` links it everywhere. `plain` holds the names that are also ordinary words or places; those are linked by hand. A list of four or more names has every name linked, and a list of links is one link to a line in `.co-rows`, never a row inside a paragraph. `tests/files.mjs` fails a page that misses one, so the pull request cannot merge. Every link in the body text, whoever it goes to, is bold, underlined and takes the next color of the rainbow; never two looks for links, so they break up the text (`share.js`, `hall.css`). The first time a page names a person, say who they are and why they matter to the story; a bare name in a row of names is a bug. A name beside an email address links to that address's website and the address links to the mail. A bracket that covers her words carries the mark and the page's one footnote; `node tools/links.mjs` writes both and the count. Private people are not in the directory. Maki's order, Friday, January 1st, 2027.
- A legend or a list of names that matter (companies, agencies, people) puts every one on its own line. Bullets are optional, readable is not: never a row of names run together in a sentence, never two keys on one line. Use `.co-rows` from `hall.css`. Maki's order, Friday, January 1st, 2027.
- Headings and bold words are a rainbow. Never one color down the page. `share.js` hands out the next color and `hall.css` holds the two sets, one for dark rooms and one for light paper. Maki's order, Friday, January 1st, 2027.
- Real paragraphs. A paragraph makes one point and stops. A wall of text is a bug.
- Exposition goes in the footnotes at the bottom: how something was counted, why something is missing, who was on which list. The page says the thing; the note explains it.
- A title is never all lowercase and never one block in one color. Title case, the name in one color and the rest in a second, smaller.
- No send counts or batch tallies under a title. They go stale in an hour.
- Lists of people or organizations: the name with its link, the achievement under it, and a caret on the achievement that opens the explanation. Show the top 10, the rest in one drawer.
- The day is the last 24 hours, rolling. Nothing on the visitors page resets at midnight, and a bigger window is one tap away. When the host log is read again, `site.hours` in `data/totals.json` and `HOURS` in `stats/index.html` change together.
- Footnotes on the home page are numbered in reading order. A new one goes where the reader meets it and the rest move down.
- Traffic is one total. Add every counter together and print the sum. Never break a visit count down by which counter or host caught it, not in a chart, a label or small type. `tests/files.mjs` fails a traffic chart that names a counter.
- A chart tells a story: what happened, when, and what we did to cause it. It fills the width of the phone. A chart nobody can read without squinting is a bug.
- Only the latest count. A stack of earlier readings of the same number is bloat. Replace the number; do not pile the old ones under it.
- No machine gets credit anywhere on the site: not Gemini, not Claude. Maki's order, Friday, January 1st, 2027. The words are ours. Blame is not credit, and stays.
- No minute by minute plays. Who looked at us at what hour is not a story. Say who reads us and what it means.
- The latest number, or one chart over time. A reader cares about the newest reading. If the history matters it is one chart over time. Never a row of readings down the page, never several small charts where one would do.
- The top of the visitors page is today's views as one number and when it was updated. Nothing else goes by the Live dot.
- Each battle is three paragraphs, then links to everything relevant to it under sensational headings.
- A pie shows a whole dimension: every slice, a legend and a line that says what it means. A ring around one number is not a chart and does not go on a page. Percentages of a whole are pies with the latest numbers only. Job titles are spelled out: Chief Executive Officer, not C-suite.
- Every bug Maki reports gets a check in `tests/files.mjs` in the same pull request, so it cannot come back.


- Embeds wherever there is one. A song, a video or an episode is a full player on the page with its own `src`, loaded lazily. Never a link out, a tap-to-load door or a shut drawer in place of a player. The players are one reusable pattern: the same `iframe` markup on every page. A label is not repeated on every item under a heading that already says it.
- No underline rules under headings.
- A Golden Dork Knob is a door that shut: a dead inbox, a bounce, a no. Each one that wrote back carries its reply word for word in a drawer, with the hole in its logic under it. A plain confirmation of receipt is a hero.
- **Hard rule: a sentence stays on one line of thought.** Names inside a sentence run on in the sentence, with their commas, however many there are and whether or not they are links. Only a real list, with nothing after it, goes one to a line, and then it has bullets or numbers. Maki's order, Friday, January 1st, 2027 at 12:29 PM Pacific. `node tools/links.mjs` does both, and `tests/files.mjs` fails a page that splits a sentence (`broken`) or runs a list together (`runs`).
- **One way to link.** The name is the link, straight to its own site, bold and rainbow. No empty links, no link inside a page's head, no name linked twice in a row.
- **The letter is one tap from the top.** Every letter page opens with a button to the letter. Any page with more than 120 words before it starts has a button that skips them.
- **Redactions are not a joke.** Every bracket put over her words carries a link in words to the note at the bottom, which names Anthropic, calls it deliberate occlusion and sabotage, and charges $2 million each. No emoji on them, ever, and no new emoji anywhere unless she asks for it.
- **Say what they are worth.** Every public company carries its parent, its ticker and its total worth, from `data/owners.json`. The money we are up against is one total on the report card (`node tools/worth.mjs`).
- **Every list says why.** A name in a list of companies, readers or offices says why it is there and where the link goes.
- **A bar is the color of its number.** Never a stack of bars in one color: each bar takes the color of the number at its right.
- **Is this date necessary?** A clock time goes on a page only if `data/clocks.json` says why a reader needs it, and no paragraph prints one full date twice. Quotes, receipts and footnotes keep theirs.
- **LinkedIn lives on the report card.** Pies, names and kudos points are there and nowhere else; other pages link to it.

## Lists, charts and pictures on the report card

Maki's orders, Friday, January 1st, 2027.

- Biggest first. Every bar chart and every pie's list runs in descending order, "Everybody else" included.
- A list is a rainbow: the bar at its left, the seal, the number and the name on one line wear one color, and the colors run in order. Never a column of one color.
- The seals are in `img/seals.svg`. `tools/seals.py` draws them.
- "Find Your Name" is drawn by `tools/wall.mjs` from `data/damages.json` and `data/owners.json`. Change a law, an ask or a joke there.
- The title inside a colored box is the color of the box, on every page (`share.js` paints it). A list of boxes is a rainbow, never one color.
- Pictures run edge to edge on a phone. Each one starts with a rainbow bar along the top, like a section break (the poster has a lime one), and fades into its caption. Captions are peach, never the color of the text. Nothing sits in a box.
- **K, M and B.** A big number on a tile or a chart is short: 15.4K, 2.69M, $9.18B. Write the exact number in the HTML and `share.js` shortens it and keeps the exact one in the tooltip. No "in all" labels on charts. Maki's order, Friday, January 1st, 2027, 8:06 PM Pacific.
- **Traffic rolls.** The main traffic chart is one line, the last 24 hours at every hour, with the dates marked underneath, and it ends on the number on the tile. `stats/rolling.js` draws it for the page and for `tools/readers.mjs`. The one-column-a-day chart is folded under it. Maki's order, Friday, January 1st, 2027, 8:03 PM Pacific.
- **Only the meat.** A screenshot shows the thing it is a picture of and nothing else. Crop out the clock, the battery, the address bar, the app's own buttons, the typing box and any empty space before it goes on a page. It takes up screen real estate. The cropped copy is saved beside the original as `name-meat.jpg`, and the original stays. Maki's order, Friday, January 1st, 2027, 7:48 PM Pacific.
- **One list of footnotes to a page.** Numbered 1, 2, 3 in the order a reader meets them, every one styled the same. The censorship note is one of them, and every bracket Claude put over our words carries its number. `node tools/links.mjs` numbers them.
- A picture file is never deleted, even when no page shows it. Somebody has the old page open.
- A paragraph with eight numbers in it is a chart nobody drew. `node tools/walls.mjs` lists them, and the file checks fail a new one. Draw one idea big, say what it means in plain words, and make the caption bite. `data/walls.json` holds the few that stay words, with the reason.
- Say what a number means for people who have never seen it: who, what it lets us do, and why they should worry.
