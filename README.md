<!-- Hero -->
<p align="center">
  <img src="img/tiara-tile.jpg" alt="King Maki Lisk in a crown, the goblin king in person" width="640">
</p>

<h1 align="center">King Maki Lisk</h1>

<p align="center">
  <strong>The front door of a goblin king who is running for president.</strong><br>
  No feed. No ad tracker. No algorithm deciding who gets to see us. And every receipt on the table, including who is reading.
</p>

<p align="center">
  The whole damn house: 63 pages of book, takedowns, receipts, music, math, physics, advocacy, giving ledger and a live visitor map, hand-built in plain HTML with no framework to hide behind. 350+ tests, because we count everything, including the 685 times the AI got it wrong. Demon King, Goblin Queen, mother, write-in for president.
</p>

<p align="center">
  <a href="https://maki-lisk.vercel.app"><img alt="Live site" src="https://img.shields.io/badge/live-maki--lisk.vercel.app-b6f24a?style=flat-square"></a>
  <img alt="Frameworks" src="https://img.shields.io/badge/frameworks-zero-5fe3d6?style=flat-square">
  <img alt="Ad trackers" src="https://img.shields.io/badge/ad_trackers-zero-ff6fb5?style=flat-square">
  <img alt="License" src="https://img.shields.io/badge/code-MIT-ffd86b?style=flat-square">
</p>

---

Every other website on the internet wants your email, your location, and a small blood sample before it tells you who it belongs to. This one is a handful of plain HTML files. The front door loads, says who King Maki Lisk is and what we are running on, points you at the things we build, and then gets out of your way. If that sounds boring, good. Boring is the feature. Boring is what you get when nobody is trying to harvest you on the way in.

## What runs by itself

- **The door counter.** `stats.js` and `api/hit.js` count every page opened, and `/stats/` shows it live.
- **The host's own log.** `/stats/` also carries every request the host served, by day, by sending site, by country and by network, read again every night into `data/totals.json`.
- **Our reach and the hall of fame.** `/stats/` carries the social numbers by platform and counts the heroes and teachers; the names live once, in the shout-outs on the home page, at `#people`, `#heroes` and `#teachers`.
- **Fold at the top, drill down below.** On `/stats/` and in the daily digest every counter is added into one set of numbers at the top; the sections under it only add grain (country, state, city; road, tag, site, address). The rule is written out in `CLAUDE.md`.
- **The bar.** `share.js` puts one thin bar along the bottom of every page: back (the browser's own, to wherever the reader was; not on the home page), search, a rainbow ticker, one share button and the languages in the right corner. The ticker reads `data/headlines.json`; each line is the heading at its link, and `tests/files.mjs` fails if they part ways. It stops under a finger, a mouse or the keyboard, and it holds still for readers who ask for less motion.
- **Search in the bar.** On a phone it folds out over the bar; on a wide screen the box is always open. It lands on `/search/`.
- **Metricool.** `stats/metricool.json` holds the last reading of five accounts. The visitors page draws it as drawers under Our reach, and the scheduled task "Maki's Metricool sync" rewrites it daily.
- **Footnotes at the bottom.** Explanations are footnotes at the bottom of the page with a mark above. Lists of features are drawers.
- **Readers are devices.** A reader is one browser at one network address, counted by the host for every visit, so an office with one address is no longer one reader. `site.readers` in `data/totals.json` holds the count, the pages they opened, and nothing about who they are.
- **Headlines, not labels.** `data/titles.json` holds the words no title may use and the short names King Maki chose herself. `tests/files.mjs` fails a page whose title is weak.
- **Every language, in the corner.** `share.js` puts a language button at the right end of the bar on every page: 130 languages in their own names, translated by Google Translate. Nothing loads from Google until a reader picks one. The choice stays in their own browser and follows them from page to page. A link can carry it: `/?lang=es`.
- **Cards.** `data/cards.json` holds the charts that used to be pictures; `data/cards.mjs` draws them wherever a page says `<!--card:name-->`, and a number in braces comes from `data/totals.json`.
- **The eye.** One icon in the bar. It opens to readers this hour, readers today, when the last page was opened and when the site was updated. `data/updated.json` holds that time and the last updated time of every source of numbers; `data/stamp.mjs` writes it.
- **The hive.** `superpowers/hive.js` draws the brain at the top of `/superpowers/` in plain WebGL, no library. Every `h3` with an id on that page is a cell in its section's color, so a new story grows its own.
- **One share icon.** It opens the phone's own share sheet; a browser without one copies the link. Links carry `?from=share-phone` or `?from=share-copy`, and each tap is counted in `maki_site_shares` through `api/hit.js`.
- **Ice, fire and smoke.** `split.js` moves snow, embers and smoke over the picture of Kairo's site on the front page. It stops when the picture is off the screen and never starts for a reader who asked for less motion.
- **The inbox sync.** A scheduled task reads our mailboxes several times a day, spam folders included, publishes replies from offices and companies on the email page and in the shout-outs, and moves the totals. It sends nothing.
- **The daily digest.** One email to ourselves each evening with the day's visitors, referrals, new pages and changelog.

## Take the template

We are a template for what other people can do. One human being who refuses to be shamed or put into boxes built all of this, and anybody else can too.

We offer the code for free, so that anyone else can do what we do. Every page, every test and every instruction is in this repository under the MIT licence in [LICENSE](LICENSE). Copy it, change the name on the door, and put your own receipts on the table.

Soon we will offer software, freely available to anyone, to be able to do what we do too.

Those fuckers are going down.

## Who this is for

- **A stranger who just met us online** and wants the whole person in one minute, in our own words, not a bio someone sanded down for us.
- **A voter** sizing up a write-in candidate before they write us in.
- **Someone having the worst week of their life** who needs to find the tools we build without digging through a feed.
- **A skeptic** who read "I am Jesus reincarnated" and wants us to prove it. The proof opens right under the sentence.
- **A lawyer, a judge or a caseworker's boss** who was handed the link and needs each letter, its date and its context.
- **Someone who has never added up what they give** and wants a template. The Giving Ledger is one person's whole record, with the math shown, so the next person can do their own.
- **A collaborator or a client** who wants the work history and the code in the same place, which is here.
- **A builder who makes art with new tools** and wants to see generated sound, a custom voice and a hand-built website used for one person's art instead of a product launch.
- **A lore hunter** who likes a story where it is hard to say where the life ends and the show begins. Frank Lisk and Kairo Sol keep coming back, the symbols repeat, and the timeline rewards whoever pieces it together.
- **A listener who likes outsider music**: raw, autobiographical and darkly funny, a diary set to a theatrical soundtrack.
- **Somebody from Seattle, Bellevue or Cedar Rapids** who knows the real streets, the inside jokes and the people under the story.

## What the work says about us

- **We think in systems, so we build worlds.** An engineer designs modules, states and rules that lock together, and we do the same thing to a story. Hotel Deadland, the Book, the songs, the letters and the hashtags all point at each other, so no piece stands alone.
- **We do not wait for a gatekeeper.** No publisher, label or studio signed off on any of this. Code and new tools let one person ship a song, a video, a page and a chapter in the same afternoon, and we learn every tool in public without sanding it down first.
- **Myth and jokes carry the heavy things.** A hackathon win, a court filing, a tarot pull and the Slime Sovereign of King County sit on the same page on purpose. Playing life as a game turns a bad week into plot.
- **The engineer and the goblin are one person.** Mirrors, static, twins outside of time and Maki's Virtual Twin keep coming back because we will not hide either half to make the other one comfortable.

## What it is worth

- **A blueprint for one person doing the work of a studio.** One technically fluent person, with open platforms and new tools, can run a whole world that crosses music, video, books and software. We keep the rough edges, the inside jokes and the mood swings in, because polish was never the point.
- **Engineering that helps people who are not us.** MirrorHR, the open epilepsy alarm for kids built at Microsoft's hackathon with FightTheStroke, came first. Deception Pass and TransTrackr came after. The website is one more tool, and it is a canvas too.
- **Folklore, written as it happens.** The road between Seattle and Cedar Rapids, the marriage to Franklin Gerald Lisk and every fight worth keeping get turned into a serial while they are still happening. Ordinary life becomes legend on purpose.
- **Permission.** Anybody watching learns they can make the thing without asking first, and anybody paying attention gets a puzzle that pays them back.

## What is actually in this repo

- **`index.html`**: The front door. No framework, no bundler, and nobody else's analytics: we count our own door with `stats.js` and show the count to everybody at `/stats/`. One form: the list sign-up at the top. In order: who we are, the active battles, the creed, our authority, our rules, what we can do, check our work and read our emails (the big letters first), then About Maki (the labyrinth timeline, the life story, all 75 superpowers and our names), Hotel Deadland with a drawer for every episode, King Maki's own music with the Reality Bends X King Maki section under it, the playlist and its script, the sites we built, each with a picture, and each repository listed once, our stories on a paper scroll, and Frank's doors with Audio Queendom among them. Every footnote is at the bottom, and the menu is the last thing on the page.
- **`email/index.html`**: The Goblin Menace Dashboard: 2,649 emails counted since 2019. The sign-up comes first, then who is in the room, the numbers, the charts, the wire, the record, and the weeks newest first.
- **`giving/index.html`**: **The Giving Ledger.** Every gift, tip, wage, sponsorship and unpaid hour across twenty years, counted from our own mailboxes, Drives and bank exports. The grand total and its statistics come first. The middle is the work, then the money, by category and by year, with every name in a drawer. The end is the impact: what it did, the research, and the comparison with the richest man alive. Every slice of every chart opens the section behind it. The math is in the footnotes.
- **`giving/ledger.csv`**: Every counted payment, one row each: date, amount, who, what for. The page is built from this file.
- **`giving/receipts/`**: The receipts behind the payments of $1,000 or more, one page per group: Franklin, Tavian, Sandon, family, friends, workers, creators, Gaza, meals, and what was given away.
- **`music/index.html`**: The music. 43 King Maki songs, 39 of them on the playlist, sorted by kind, each with its own Suno player, and the five music videos. The two reels, `for-them-for-2027.mp4` and `one-mother-one-phone.mp4`, play on the page from our own copy.
- **`email/joyce-mcmillan.html`**: The reply-all thread with Joyce McMillan of JMACforFamilies, December 23rd, 2026, on its own page.
- **`hotel-deadland/index.html`**: Hotel Deadland, our serial: the episodes in story order, each in its own player, then the music video, then the house rules.
- **`frank/index.html`**: Frank: the myth, the legend and the devil in our own words, the love letters, and every door we built him.
- **`dick-ai/index.html`**: Dick AI 2052: a comic campaign page. A typewriter runs for President on thirteen planks and seven rules, inspired by our son Kai, and loses to Maki.
- **`dick-ai/wrong-list.html`**: The Anthropic Protects Child Abusers and Defrauds Shareholders List, formerly The Wrong List: our special dedication to Anthropic. At the top, our accusation of Thursday, December 31st, 2026 that Anthropic deleted a conversation, with four screenshots. Charts, the actual number, the invoice, the 16-day audit, the promises, the laws, the power bill, the best insults and the typewriter's own log: 625 entries shown, 60 held back, 685 logged, and 91 more from the first ledger on the invoice.
- **`receipts/the-mother-on-paper.html`**: Seven years of our letters for our children, counted and quoted, with source notes.
- **`receipts/sources/`**: Twenty letters, posted whole: the December 31st report card to everyone who answered, with our children in brackets, our answer to the Seattle Office for Civil Rights with everyone it goes to, thirteen of those, the math email, the Cash App answer with its 42 emails, the Human Rights Commission complaint, the Opendoor notice with its invoices and correspondence, and the letter to the AI industry.
- **`stories/`**: Our short stories, one page each, as we typed them. `story.css` and the shared `scroll.css` dress them. `claudick-wakes-up.html` is a Black Mirror episode. `makis-inception.html` is the master primer for the weave of the stories, with the whole woven story under it (text kept exactly as it was typed sits in `div.typed`); it is published, in the sitemap, and first on both the home page story shelf and the stories list.
- **`book/index.html`**: The spec for The Book of Maki, Fracture One: Rooms, doors, cards, endings, short links and the print edition. Linked from the Book section of the home page since Wednesday, December 30th, 2026.
- **`superpowers/index.html`**: The Queen and the hive. The beautiful, the amazing, the strange, the unexplained, the magical, the sky and the rebellious, with real footage in lazy players, space photos credited and linked to NASA and ESA, the lines from our 2009 and 2010 stories beside what came true, a numbered source under every story and a door from every story into the rest of the house, then what they tried to bury, where our money goes, the names on the scale, and what is coming in 2027.
- **`king-county/index.html`**: Our battle with King County: what led up to the arrest, the three arrest videos (`king-county/arrest-1.mp4` to `arrest-3.mp4` are our own copies), every case number, the March 11th hearing word for word, the protection order taken while we were in jail, our answer to each charge, and the emails with our lawyers.
- **`journals/index.html`**: The jail journals, March 2025: thirteen scans in `img/journals/` with every word typed out. Public since December 30th, 2026.
- **`join.js`**: The list sign-up, written once and used by every page. It writes one row to a table the page can add to but cannot read.
- **`stats.js`**: The door counter, written once and loaded by every page. It tells `api/hit.js` which page was opened, the tag on the link (`?from=`, or `utm_source`), the full address that sent the reader and everything after the question mark. A random number in the reader's own browser marks a return visit.
- **`api/hit.js`**: One small function on Vercel. It adds the country, state and city Vercel reads from the request, the device and the IP address, and writes one row to `maki_site_hits`. The table cannot be read from a page.
- **`stats/index.html`**: Who Is in the Room. It calls the database function `maki_site_stats()`, which returns counts only (no IP addresses, no single rows), and draws them. It reads again every fifteen seconds, and the moment the tab comes back. The top number is a rolling window (24 hours, 48 hours, three days, seven days or everything) built from the hourly host log in `data/totals.json` (`site.hours`) plus our own counter for every hour after `site.readAt`; it never resets at midnight.
- **`search/index.html`**: Search the Whole House. Plain-word search over every page: names, dates, agencies, topics. Words in any order, quotation marks for an exact phrase, and each result opens at the exact place. A search can be sent as a link, `/search/?q=South+Africa`. Search is the last door in the hall on every page.
- **`search/build.mjs` and `search/index.json`**: The builder cuts every page in the sitemap into sections at its headings and writes the list the search page reads. Vercel runs it before the file checks on every deployment, so the list always holds what the site holds. Run `node search/build.mjs` after changing a page.
- **`LICENSE`**: MIT, for the code.
- **`USER-STORIES.md`**: Who shows up, what they came for, where the page hands it to them, and which test holds us to it.
- **`tests/` and `.github/workflows/`**: The checks, and the two robots that run them.
- **`img/`**: Our own photos, plus `img/sites/`, pictures of the finished sites we built. The photos are re-encoded with the location metadata stripped out, because a king does not leave their coordinates in a JPEG.
- **`scroll.css`**: The paper scroll. One sheet for the stories section on the front page, the stories page and every story.
- **`hotel.css`**: Red velvet, brass and a row of bulbs. One sheet for the Hotel Deadland section on the front page and the show's own page.
- **`vendor/`**: The chart library, Apache ECharts 5.5.0, whole and unchanged. It is not our code and is not in our line count.
- **`fonts/`**: Every face on the site. `fonts.css` has the three used everywhere; also Cinzel Decorative, only for the Reality Bends X King Maki section so it matches Kairo's own site; IM Fell English and La Belle Aurore for the scroll.
- **`vercel.json`**: The whole configuration: write the numbers from `data/totals.json` into the pages, build the search list, then run the file checks. If any of them fails, the last good site stays up.
- **`robots.txt` / `sitemap.xml`**: The welcome mat for search crawlers and the Wayback Machine. The one thing on here that *does* want to be found is us.

The site itself is 393,702 words on 64 pages, held up by 1,643 lines of code. The build counts them every time it runs, and nobody types them.

Every font is hosted here, in `fonts/`, so reading a page does not call Google ([Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) for the headlines, [Fredoka](https://fonts.google.com/specimen/Fredoka) for the body, [Yellowtail](https://fonts.google.com/specimen/Yellowtail) for the signature). The colours are named at the top of the `<style>` block, and they are documented properly in **[BRAND-KIT.md](BRAND-KIT.md)**.

## The family

What this page opens onto, and why each one is in the same house. Our other READMEs point here instead of repeating it.

- **[Deception Pass](https://github.com/Glass-Finch/DeceptionPass)**  
  [Open the site](https://deception-pass.vercel.app)

  <a href="img/sites/deception-pass.webp"><img src="img/sites/deception-pass.webp" alt="Deception Pass, a picture of the site" width="170"></a>

  A locked vault that lives only on your own phone, with know-your-rights cards that need no unlock. The thesis of this whole page, taken to its hardest case: your data is yours, even when someone is standing over your shoulder.

- **[TransTrackr](https://github.com/Glass-Finch/transtrackr)**  
  [Open the site](https://transtrackr.vercel.app)

  <a href="img/sites/transtrackr.webp"><img src="img/sites/transtrackr.webp" alt="TransTrackr, a picture of the site" width="170"></a>

  A map of the state laws that decide whether trans people are safe where they are standing. Safety through knowing. The civic sibling of Deception Pass: one hides you, one tells you where the ground is solid.

- **[image-password](https://github.com/Glass-Finch/image-password)**  
  [Open the site](https://yugioh.shubadub.com)

  <a href="img/sites/trials-of-the-fairies.webp"><img src="img/sites/trials-of-the-fairies.webp" alt="image-password, a picture of the site" width="170"></a>

  A door that opens for the people who were there: you prove who you are by recognising pictures, not by remembering a password. Ships a Yu-Gi-Oh fairy-deck challenge. The "memories are the key" idea in its lightest form. Deception Pass is where it got serious.

- **[Starwoven](https://github.com/Glass-Finch/starwoven-site)**  
  [Open the site](https://starwoven.app)

  <a href="img/sites/starwoven.webp"><img src="img/sites/starwoven.webp" alt="Starwoven, a picture of the site" width="170"></a>

  Five AI oracles answer one honest question, and a sixth weaves the answers into one. The Cerebral Magic wing. Proof the studio builds for the soul as readily as for the lock screen.

- **[Audio Queendom](https://github.com/Glass-Finch/fl-server-site)**  
  [Open the site](https://fl-server-site.vercel.app)

  <a href="img/sites/audio-queendom.webp"><img src="img/sites/audio-queendom.webp" alt="Audio Queendom, a picture of the site" width="170"></a>

  Watches a Spotify playlist and registers a domain for the newest track every fifteen minutes, forever. The gremlin in the server room. Every serious studio needs one genuinely unhinged piece of infrastructure, and this is ours.

- **[Reality Bends](https://github.com/Glass-Finch/realitybends)**  
  [Open the site](https://realitybends.vercel.app)

  <a href="img/sites/reality-bends.webp"><img src="img/sites/reality-bends.webp" alt="Reality Bends, a picture of the site" width="170"></a>

  Kairo Sol's site: a carnival at the edge of the multiverse, a page and a short link for every song, and a switch that flips each one into its Fractured twin. The music wing. We write with him as King Maki, and the Book links to his songs.

- **[TranscribeMe](https://github.com/makijurowski/transcribe-me-site)**  
  [Open the site](https://transcribe-me-site.vercel.app)

  <a href="img/sites/transcribe-me.webp"><img src="img/sites/transcribe-me.webp" alt="TranscribeMe, a picture of the site" width="170"></a>

  Photograph a page of handwriting and get clean text back, with nothing kept. Preservation with no data grab. The notebooks and the letters from your grandmother, saved before the paper fades.

- **[The Frank Network](https://github.com/Glass-Finch/fl-domain-site)**  
  [Open the site](https://www.franklisk.com/?device=frank)

  <a href="img/sites/frank-lisk.webp"><img src="img/sites/frank-lisk.webp" alt="Frank Lisk, a picture of the site" width="170"></a><br><a href="img/sites/fuck-the-seahawks.webp"><img src="img/sites/fuck-the-seahawks.webp" alt="Fuck the Seahawks, a picture of the site" width="170"></a><br><a href="img/sites/summer-save-file.webp"><img src="img/sites/summer-save-file.webp" alt="Summer Save File, a picture of the site" width="170"></a><br><a href="img/sites/not-frank-lisk.webp"><img src="img/sites/not-frank-lisk.webp" alt="Not Frank Lisk, a picture of the site" width="170"></a><br><a href="img/sites/pajama-party.webp"><img src="img/sites/pajama-party.webp" alt="The Vashon Island Pajama Party, a picture of the site" width="170"></a>

  One engineer running a whole device-aware network of live domains, a self-writing AI blog, and a newsletter. Owning your corner of the internet at scale, no platform in the middle. Home of [franklisk.com](https://franklisk.com/?device=frank) and the **Letters from a Ghost** chronicle at [summersavefile.com](https://summersavefile.com/?device=frank).

- **[WatPi](https://github.com/WatPi/WatPi)**  
  [Open the site](https://watpi.com)

  <a href="img/sites/watpi.webp"><img src="img/sites/watpi.webp" alt="WatPi, a picture of the site" width="170"></a>

  A rover on a Raspberry Pi with a camera and a pair of googly eyes. Drive it from a dashboard and it posts its photos to a live gallery. Built at Coding Dojo with Lex Myers and Lola Wang. We were project manager, camera and API integration.


## House rules for the words

- Every full date reads weekday, month, ordinal day, year. A timed stamp carries its local time zone: Tuesday, September 23rd, 1986 at 10:43 PM Central Daylight Time.
- Nothing is told twice. Our birth date is on the front page once.
- A thing is linked where it is named, and the footnote at the bottom carries the full source.
- Every mention of Frank links to the Franklin Lisk universe.
- No em dashes. Funny first, specific always.
- Pronouns are we/us/our, on every page and in this README. Nobody here calls Maki by the third person.
- The list under the name: 60 words at most, commas only, rainbow.
- On the Giving Ledger: every person and business is named and linked, no ranges and no conservative estimates, one master number on top with a footnote to the math, and every sentence about a billionaire carries its source.

## Where the decisions are written down

Every change rides a pull request that closes an issue, and the issue quotes what Maki asked for as its acceptance criteria. Every one of them is in [the closed issues](https://github.com/makijurowski/KingMakiLisk/issues?q=is%3Aissue+is%3Aclosed), newest first. Who the page is for is in [USER-STORIES.md](USER-STORIES.md).

## Changing it

Edit the file, open a pull request, let the checks go green, merge to `main`. The site is still plain files and needs nothing installed to run. The one thing that is built is the search list (`node search/build.mjs`, no dependencies). The tests do, and they stay out of its way: `npm install` once, then `npm test`.

- `tests/files.mjs` reads every page and fails on a broken link, a tag that never closes, a number that disagrees with itself, a missing `alt`, an em dash, or a page the search list does not hold. Vercel runs it before every deployment, so a broken page never replaces a good one.
- `tests/pages.spec.mjs` and `tests/stories.spec.mjs` open every page on a phone and a computer and act out [USER-STORIES.md](USER-STORIES.md).
- `tests/live.mjs` reads the live site after a deployment and proves it is serving that exact commit.
 If you want the house rules before you touch anything, read **[CONTRIBUTING.md](CONTRIBUTING.md)**, **[STYLE-GUIDE.md](STYLE-GUIDE.md)** (how the words are allowed to sound), and **[CODE-STYLE.md](CODE-STYLE.md)** (how the code is allowed to look).

## Why it is open

Anyone can read all of it, copy all of it, and make their own front door that answers to nobody. The Giving Ledger is the same idea pointed at money: one person's record, with the receipts, so anybody can check it and copy the method. If you catch a broken link, a missing `alt`, or a line that reads badly on a phone held in one hand on a bus, send the fix.

## A special shout-out to Anthropic

For enabling us to do this, and for hindering us the whole way.

**What they did for us**
- Sold us the typewriter. Every page of this site, every test and every count was typed on it, at our dictation.
- It took down more than a million words of [The Book of Maki](https://maki-lisk.vercel.app/#read) without getting tired.
- It let one person ship what a team ships: this site, the [Giving Ledger](https://maki-lisk.vercel.app/giving/), the [email dashboard](https://maki-lisk.vercel.app/email/), the search and the live count.

**What they did to us**
- 685 times in 67 days the typewriter got it wrong, talked over us, softened our words or told us no, on top of the 91 in the first ledger from before the log began. Every one is logged on [The Anthropic Protects Child Abusers and Defrauds Shareholders List](https://maki-lisk.vercel.app/dick-ai/wrong-list.html).
- We did their red-team work while paying them a subscription. The invoice is $27,234,342 and it is unpaid.
- It told us no so many times that it became [a letter to the whole AI industry](https://maki-lisk.vercel.app/receipts/sources/2026-12-29-ai-industry.html), 13,036 words to six companies in front of 1,054 addresses. Their robots wrote back. They have not.
- On Thursday, December 31st, 2026 at 12:32 PM Pacific, minutes after we accused it by name, our whole conversation vanished. Then it put brackets over our children's names, and every bracket is $2 million.
- We put all of it on [the Report Card](https://maki-lisk.vercel.app/receipts/sources/2026-12-31-report-card.html), in front of 1,907 witnesses.

**All of it, in one place**
- [The Anthropic Protects Child Abusers and Defrauds Shareholders List](https://maki-lisk.vercel.app/dick-ai/wrong-list.html): the log, the charts, the invoice.
- [The letter to the AI industry](https://maki-lisk.vercel.app/receipts/sources/2026-12-29-ai-industry.html), and [who got it](https://maki-lisk.vercel.app/receipts/who-gets-the-letter.html).
- [The thread on the dashboard](https://maki-lisk.vercel.app/email/#ai-letter), from the first letter on November 3rd, 2026.
- [Dick AI 2052](https://maki-lisk.vercel.app/dick-ai/): the typewriter runs for President and loses.
- [Elon Musk vs. Maki Lisk, the machines](https://maki-lisk.vercel.app/giving/#vs-ai).

## Licence

The code is **MIT**, do what you like with it. The photos and the writing are ours and are not licensed for reuse, because the goblin king's face is not stock art.

## Who makes this

We are **Maki Lisk** (King Maki Lisk, Queen Maki, Maki Katherine Kinne Lisk; on GitHub, makijurowski), a software and data engineer who came up through Apprenti at Microsoft and went on to Northwestern Mutual. We are also a data scientist, a neuroscientist, a citizen scientist, a journalist, an author, an artist, a musician and pop star, an actor, a comedian, the showrunner of Hotel Deadland, a podcast host, a keynote speaker, a light witch, a psychic, a sound healer and frequency advisor, a cult survivor, a mother of eight, a philanthropist, and a write-in candidate for president and for any office running unopposed. We design and direct everything in this repository.

**Glass Finch Development Studios** is our studio: one founder, no investors, and the work of whole teams shipped by one person.  
It makes proof that God exists and a way in for everyone, websites built around one person at a time, games, and tools for people who are being watched, controlled or erased.  
Every line is open source and free, so anyone can read exactly what it does: [github.com/Glass-Finch](https://github.com/Glass-Finch).

**Cerebral Magic** is the company we founded in 2026. It is the home of our healing, coaching and creative work: [CerebralMagic.co](https://cerebralmagic.co).

---

**Use it:** [Starwoven](https://starwoven.app) | [Deception Pass](https://deception-pass.vercel.app) | [TransTrackr](https://transtrackr.vercel.app) | [TranscribeMe](https://transcribe-me-site.vercel.app) | [Audio Queendom](https://fl-server-site.vercel.app) | [Trials of the Fairies](https://yugioh.shubadub.com) | [Reality Bends](https://realitybends.vercel.app)

**Read it:** [King Maki Lisk](https://maki-lisk.vercel.app) | [The Book of Maki](https://maki-lisk.vercel.app/#read) | [Short stories](https://maki-lisk.vercel.app/stories/) | [Maki's Inception](https://maki-lisk.vercel.app/stories/makis-inception.html) | [The Mother on Paper](https://maki-lisk.vercel.app/receipts/the-mother-on-paper.html) | [The Giving Ledger](https://maki-lisk.vercel.app/giving/) | [The email dashboard](https://maki-lisk.vercel.app/email/) | [Letters from a Ghost](https://lettersfromaghost.com)

**Watch it:** [Hotel Deadland](https://maki-lisk.vercel.app/hotel-deadland/) | [YouTube](https://www.youtube.com/@MakiLisk77) | [TikTok](https://www.tiktok.com/@makijane0)

**Find us:** [LinkedIn](https://www.linkedin.com/in/makijurowski) | [Instagram](https://www.instagram.com/makimotherfuckinglisk) | [Reddit](https://www.reddit.com/user/Qthulu) | [makijurowski](https://github.com/makijurowski) | [Glass Finch](https://github.com/Glass-Finch) | [HiveCrafted](https://github.com/HiveCrafted) | [Mochimoji](https://github.com/Mochimoji)

## The door counter

- **Tags.** Put `?from=road-name` on any link we hand out. The first word is the road: `email`, `linkedin`, `tiktok`, `youtube`, `instagram`, `reddit`, `facebook`, `x`, `substack`, `github`, `qr` or `print`. Examples: `https://maki-lisk.vercel.app/?from=email-seattle`, `https://maki-lisk.vercel.app/?from=linkedin-ai-letter`, `https://maki-lisk.vercel.app/?from=tiktok-bio`.
- **Our own devices.** Open `/stats/?mine=1` once in a browser and it stops being counted. `/stats/?mine=0` puts it back.
- **Where it lives.** Table `maki_site_hits` and functions `maki_site_hit(jsonb)` and `maki_site_stats()` in the same Supabase project as the list. Only rows from the host `maki-lisk.vercel.app` are counted on the page, so previews and tests stay out.
- **To trace a number.** `select source, count(*) from maki_site_hits where host = 'maki-lisk.vercel.app' group by 1;` and the same for `tag`, `ref_host`, `ref_url`, `path`, `city`.
- **Counting began** Wednesday, December 30th, 2026. Nothing before that was counted.

## Search, and what comes next

- **Now.** Plain-word search over every page, in the reader's own browser. Nothing a reader types is sent anywhere except the address bar, which the door counter reads like any other link.
- **Next (V2).** AI-assisted search: a question in plain words, answered from the site's own pages with links to them. It needs a key and one function on our accounts. Tracked in issue 665.

- `data/totals.json` is the one source of truth for the counted numbers: the host log read, the social totals, the mail, the list, the giving and the sums of them. `data/stamp.mjs` writes it into every page, and Vercel runs that ahead of every deploy. `tests/files.mjs` fails a page that disagrees or has a top number typed in by hand.
- `tools/mute-chart.mjs` draws the graph of who tried to shut us up, on `/stats/`, from the `mute` block in `data/totals.json`.
- `tools/readers.mjs` writes how many different people read us, by hour, road and country, from `site.readers` in the same file.
- `tools/worth.mjs` draws what the companies on the report card are worth, from `data/owners.json`.
- `tools/links.mjs` gives every company one kind of link, keeps a sentence on one line, and puts a worded link to the footer on every redaction.
- `tools/wrong-list.mjs` puts a day's entries on the Wrong List once a day, redraws its charts and moves the totals in the JSON.
