<!-- Hero -->
<p align="center">
  <img src="img/tiara-tile.jpg" alt="King Maki Lisk in a crown, the goblin queen in person" width="640">
</p>

<h1 align="center">King Maki Lisk</h1>

<p align="center">
  <strong>The front door of a goblin queen who is running for president.</strong><br>
  No feed. No tracker. No algorithm deciding who gets to see us. And every receipt on the table.
</p>

<p align="center">
  <a href="https://maki-lisk.vercel.app"><img alt="Live site" src="https://img.shields.io/badge/live-maki--lisk.vercel.app-b6f24a?style=flat-square"></a>
  <img alt="Build step" src="https://img.shields.io/badge/build_step-zero-5fe3d6?style=flat-square">
  <img alt="Trackers" src="https://img.shields.io/badge/trackers-also_zero-ff6fb5?style=flat-square">
  <img alt="License" src="https://img.shields.io/badge/code-MIT-ffd86b?style=flat-square">
</p>

---

Every other website on the internet wants your email, your location, and a small blood sample before it tells you who it belongs to. This one is a handful of plain HTML files. The front door loads, says who King Maki Lisk is and what we are running on, points you at the things we build, and then gets out of your way. If that sounds boring, good. Boring is the feature. Boring is what you get when nobody is trying to harvest you on the way in.

It is live at **[maki-lisk.vercel.app](https://maki-lisk.vercel.app)**. There is nothing to build.

## Our work

**Use it.** [Starwoven](https://starwoven.app), [Deception Pass](https://deception-pass.vercel.app), [TransTrackr](https://transtrackr.vercel.app), [TranscribeMe](https://transcribe-me-site.vercel.app), [Audio Queendom](https://fl-server-site.vercel.app), [Yu-Gi-Oh! Trials of the Fairies](https://yugioh.shubadub.com) and [Reality Bends](https://realitybends.vercel.app).

**Read it.** [The Book of Maki](https://maki-lisk.vercel.app/#read), [our short stories](https://maki-lisk.vercel.app/stories/), [Maki's Inception](https://maki-lisk.vercel.app/stories/makis-inception.html), [The Mother on Paper](https://maki-lisk.vercel.app/receipts/the-mother-on-paper.html) and [Letters from a Ghost](https://lettersfromaghost.com).

**Watch and listen.** [Hotel Deadland](https://maki-lisk.vercel.app/hotel-deadland/), [King Maki on YouTube](https://www.youtube.com/@MakiLisk77) and [@makijane0 on TikTok](https://www.tiktok.com/@makijane0).

**Count it.** [The Giving Ledger](https://maki-lisk.vercel.app/giving/) and [the email dashboard](https://maki-lisk.vercel.app/email/).

**Read the code.** [Glass Finch](https://github.com/Glass-Finch), [makijurowski](https://github.com/makijurowski), [HiveCrafted](https://github.com/HiveCrafted) and [Mochimoji](https://github.com/Mochimoji).

**Hire us.** [Work history](https://maki-lisk.vercel.app/#work) and [LinkedIn](https://www.linkedin.com/in/makijurowski).

## Who this is for

- **A stranger who just met us online** and wants the whole person in one minute, in our own words, not a bio someone sanded down for us.
- **A voter** sizing up a write-in candidate before they write us in.
- **Someone having the worst week of their life** who needs to find the tools we build without digging through a feed.
- **A skeptic** who read "I am Jesus reincarnated" and wants us to prove it. The proof opens right under the sentence.
- **A lawyer, a judge or a caseworker's boss** who was handed the link and needs each letter, its date and its context.
- **Someone who has never added up what they give** and wants a template. The Giving Ledger is one person's whole record, with the math shown, so the next person can do their own.
- **A collaborator or a client** who wants the work history and the code in the same place, which is here.

## What is actually in this repo

| Thing | What it is |
| --- | --- |
| `index.html` | The front door. No framework, no bundler, no build step, no analytics. One form: the list sign-up at the top. In order: who we are, the creed, our authority (the Jesus introduction, the 1 of 1 math and all 75 superpowers, signed King Maki Lisk), what we can do with an email account, our rules and how we broke them, the whole story, then the work. Footnotes are the last thing on the page, numbered from the top. |
| `email/index.html` | The Goblin Menace Dashboard: 2,102 emails counted since 2019. The sign-up comes first, then who is in the room, the numbers, the charts, the wire, the record, and the weeks newest first. |
| `giving/index.html` | **The Giving Ledger.** The first time we have ever added it up: every gift, tip, wage, sponsorship and unpaid hour across twenty years, counted from our own mailboxes, Drives and bank exports. One number at the top with the math under it, what the money did, who it went to by name, our share of income against the tithe, the comparison with Elon Musk with a source on every line, and how it was counted. |
| `giving/ledger.csv` | Every counted payment, one row each: date, amount, who, what for. The page is built from this file. |
| `giving/receipts/` | The receipts behind the payments of $1,000 or more, one page per group: Franklin, Tavian, Sandon, family, friends, workers, creators, Gaza, meals, and what was given away. |
| `hotel-deadland/index.html` | Hotel Deadland, our serial: every finished episode, paired with its video and playable on the page. |
| `frank/index.html` | Frank: the myth, the legend and the devil in our own words, the love letters, and every door we built him. |
| `dick-ai/index.html` | Dick AI 2052: a comic campaign page. A typewriter runs for President on thirteen planks and seven rules, inspired by our son Kai, and loses to Maki. |
| `receipts/the-mother-on-paper.html` | Seven years of our letters for our children, counted and quoted, with source notes. |
| `receipts/sources/` | Seventeen letters, posted whole: thirteen of those, the math email, the Cash App answer with its 42 emails, the Human Rights Commission complaint, and the Opendoor notice with its invoices and correspondence. |
| `stories/` | Our short stories, one page each, as we typed them. `story.css` is the one stylesheet they share. `makis-inception.html` is the master primer for the weave of the stories; it is published, in the sitemap, and first on both the home page story shelf and the stories list. |
| `join.js` | The list sign-up, written once and used by every page. It writes one row to a table the page can add to but cannot read. |
| `USER-STORIES.md` | Who shows up, what they came for, where the page hands it to them, and which test holds us to it. |
| `tests/` and `.github/workflows/` | The checks, and the two robots that run them. |
| `img/` | Our own photos, re-encoded with the location metadata stripped out, because a queen does not leave their coordinates in a JPEG. |
| `robots.txt` / `sitemap.xml` | The welcome mat for search crawlers and the Wayback Machine. The one thing on here that *does* want to be found is us. |

Fonts come from Google Fonts ([Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) for the headlines, [Fredoka](https://fonts.google.com/specimen/Fredoka) for the body, [Yellowtail](https://fonts.google.com/specimen/Yellowtail) for the signature). The colours are named at the top of the `<style>` block, and they are documented properly in **[BRAND-KIT.md](BRAND-KIT.md)**.

## The family

This page is the front door. Here is what it opens onto, and why each one is in the same house.

| Project | What it does | Why it belongs here |
| --- | --- | --- |
| **[Deception Pass](https://github.com/Glass-Finch/DeceptionPass)** | A locked vault that lives only on your own phone, with know-your-rights cards that need no unlock. | The thesis of this whole page, taken to its hardest case: your data is yours, even when someone is standing over your shoulder. |
| **[TransTrackr](https://github.com/Glass-Finch/transtrackr)** | A map of the state laws that decide whether trans people are safe where they are standing. | Safety through knowing. The civic sibling of Deception Pass: one hides you, one tells you where the ground is solid. |
| **[image-password](https://github.com/Glass-Finch/image-password)** | A door that opens for the people who were there: you prove who you are by recognising pictures, not by remembering a password. Ships a Yu-Gi-Oh fairy-deck challenge. | The "memories are the key" idea in its lightest form. Deception Pass is where it got serious. |
| **[Starwoven](https://github.com/Glass-Finch/starwoven-site)** | Five AI oracles answer one honest question, and a sixth weaves the answers into one. | The Cerebral Magic wing. Proof the studio builds for the soul as readily as for the lock screen. |
| **[Audio Queendom](https://github.com/Glass-Finch/fl-server-site)** | Watches a Spotify playlist and registers a domain for the newest track every fifteen minutes, forever. | The gremlin in the server room. Every serious studio needs one genuinely unhinged piece of infrastructure, and this is ours. |
| **[Reality Bends](https://github.com/Glass-Finch/realitybends)** | Kairo Sol's site: a carnival at the edge of the multiverse, a page and a short link for every song, and a switch that flips each one into its Fractured twin. | The music wing. We write with him as King Maki, and the Book links to his songs. |
| **[TranscribeMe](https://github.com/makijurowski/transcribe-me-site)** | Photograph a page of handwriting and get clean text back, with nothing kept. | Preservation with no data grab. The notebooks and the letters from your grandmother, saved before the paper fades. |
| **[The Frank Network](https://github.com/Glass-Finch/fl-domain-site)** | One engineer running a whole device-aware network of live domains, a self-writing AI blog, and a newsletter. | Owning your corner of the internet at scale, no platform in the middle. Home of [franklisk.com](https://franklisk.com/?device=frank) and the **Letters from a Ghost** chronicle at [summersavefile.com](https://summersavefile.com/?device=frank). |

## House rules for the words

- Every full date reads weekday, month, ordinal day, year. A timed stamp carries its local time zone: Tuesday, September 23rd, 1986 at 10:43 PM Central Daylight Time.
- Nothing is told twice. Our birth date is on the front page once.
- A thing is linked where it is named, and the footnote at the bottom carries the full source.
- Every mention of Frank links to the Franklin Lisk universe.
- No em dashes. Funny first, specific always.
- Pronouns are we/us/our, on every page and in this README. Nobody here calls Maki by the third person.
- The list under the name: 50 words at most, commas only, rainbow.
- On the Giving Ledger: every person and business is named and linked, no ranges and no conservative estimates, one master number on top with a footnote to the math, and every sentence about a billionaire carries its source.

## Where the decisions are written down

Every change rides a pull request that closes an issue, and the issue quotes what Maki asked for as its acceptance criteria. The run that built the current front page and dashboard: [#78](https://github.com/makijurowski/KingMakiLisk/issues/78), [#80](https://github.com/makijurowski/KingMakiLisk/issues/80), [#82](https://github.com/makijurowski/KingMakiLisk/issues/82), [#84](https://github.com/makijurowski/KingMakiLisk/issues/84), [#86](https://github.com/makijurowski/KingMakiLisk/issues/86), [#88](https://github.com/makijurowski/KingMakiLisk/issues/88), [#90](https://github.com/makijurowski/KingMakiLisk/issues/90), [#92](https://github.com/makijurowski/KingMakiLisk/issues/92), [#94](https://github.com/makijurowski/KingMakiLisk/issues/94), [#96](https://github.com/makijurowski/KingMakiLisk/issues/96), [#98](https://github.com/makijurowski/KingMakiLisk/issues/98), [#100](https://github.com/makijurowski/KingMakiLisk/issues/100), [#102](https://github.com/makijurowski/KingMakiLisk/issues/102), [#104](https://github.com/makijurowski/KingMakiLisk/issues/104), [#106](https://github.com/makijurowski/KingMakiLisk/issues/106), [#108](https://github.com/makijurowski/KingMakiLisk/issues/108), [#110](https://github.com/makijurowski/KingMakiLisk/issues/110), [#112](https://github.com/makijurowski/KingMakiLisk/issues/112), [#114](https://github.com/makijurowski/KingMakiLisk/issues/114), [#116](https://github.com/makijurowski/KingMakiLisk/issues/116), [#118](https://github.com/makijurowski/KingMakiLisk/issues/118), [#120](https://github.com/makijurowski/KingMakiLisk/issues/120), [#122](https://github.com/makijurowski/KingMakiLisk/issues/122), [#124](https://github.com/makijurowski/KingMakiLisk/issues/124), [#126](https://github.com/makijurowski/KingMakiLisk/issues/126), [#128](https://github.com/makijurowski/KingMakiLisk/issues/128), [#130](https://github.com/makijurowski/KingMakiLisk/issues/130), [#131](https://github.com/makijurowski/KingMakiLisk/issues/131), [#132](https://github.com/makijurowski/KingMakiLisk/issues/132), [#133](https://github.com/makijurowski/KingMakiLisk/issues/133), [#134](https://github.com/makijurowski/KingMakiLisk/issues/134), [#135](https://github.com/makijurowski/KingMakiLisk/issues/135), [#136](https://github.com/makijurowski/KingMakiLisk/issues/136), [#138](https://github.com/makijurowski/KingMakiLisk/issues/138), [#140](https://github.com/makijurowski/KingMakiLisk/issues/140), [#142](https://github.com/makijurowski/KingMakiLisk/issues/142), [#144](https://github.com/makijurowski/KingMakiLisk/issues/144), [#146](https://github.com/makijurowski/KingMakiLisk/issues/146), [#147](https://github.com/makijurowski/KingMakiLisk/issues/147), [#148](https://github.com/makijurowski/KingMakiLisk/issues/148), [#149](https://github.com/makijurowski/KingMakiLisk/issues/149), [#150](https://github.com/makijurowski/KingMakiLisk/issues/150), [#151](https://github.com/makijurowski/KingMakiLisk/issues/151), [#153](https://github.com/makijurowski/KingMakiLisk/issues/153), [#155](https://github.com/makijurowski/KingMakiLisk/issues/155). After that run: Hotel Deadland's episode list in [#157](https://github.com/makijurowski/KingMakiLisk/issues/157), the audits in [#161](https://github.com/makijurowski/KingMakiLisk/issues/161), [#162](https://github.com/makijurowski/KingMakiLisk/issues/162), [#163](https://github.com/makijurowski/KingMakiLisk/issues/163), [#172](https://github.com/makijurowski/KingMakiLisk/issues/172), [#175](https://github.com/makijurowski/KingMakiLisk/issues/175) and [#180](https://github.com/makijurowski/KingMakiLisk/issues/180), the core values in [#167](https://github.com/makijurowski/KingMakiLisk/issues/167), the videos in [#169](https://github.com/makijurowski/KingMakiLisk/issues/169), and the Giving Ledger in [#186](https://github.com/makijurowski/KingMakiLisk/issues/186) and [#220](https://github.com/makijurowski/KingMakiLisk/issues/220), where every ruling we gave on what counts is written down in order. Who the page is for is in [USER-STORIES.md](USER-STORIES.md).

## Changing it

Edit the file, open a pull request, let the checks go green, merge to `main`. The site is still plain files and needs nothing installed to run. The tests do, and they stay out of its way: `npm install` once, then `npm test`.

- `tests/files.mjs` reads every page and fails on a broken link, a tag that never closes, a number that disagrees with itself, a missing `alt` or an em dash. Vercel runs it before every deployment, so a broken page never replaces a good one.
- `tests/pages.spec.mjs` and `tests/stories.spec.mjs` open every page on a phone and a computer and act out [USER-STORIES.md](USER-STORIES.md).
- `tests/live.mjs` reads the live site after a deployment and proves it is serving that exact commit.
 If you want the house rules before you touch anything, read **[CONTRIBUTING.md](CONTRIBUTING.md)**, **[STYLE-GUIDE.md](STYLE-GUIDE.md)** (how the words are allowed to sound), and **[CODE-STYLE.md](CODE-STYLE.md)** (how the code is allowed to look).

## Why contribute

It is plain HTML files and a folder of pictures on purpose. Anyone can read all of it, copy all of it, and make their own front door that answers to nobody. If you catch a broken link, a missing `alt`, or a line that reads badly on a phone held in one hand on a bus, send the fix. Small and correct beats clever and sprawling, every time.

## The bigger picture

A person's own page, at an address they control, with no tracker and no feed deciding who sees it, is the smallest possible version of everything else in the family. Your name is yours. Your data is yours. Nothing sits in the gap between you and the people looking for you. The Giving Ledger is the same idea pointed at money: one person's record, in the open, with the receipts, so anybody can check it and anybody can copy the method. A hub is a humble thing to put at the centre of a studio, but the humble version of a principle is still the principle.

## Licence

The code is **MIT**, do what you like with it. The photos and the writing are ours and are not licensed for reuse, because the goblin queen's face is not stock art.

## Who makes this

We are **Maki Lisk** (King Maki Lisk, Queen Maki, Maki Katherine Kinne Lisk; on GitHub, makijurowski), a software and data engineer who came up through Apprenti at Microsoft and went on to Northwestern Mutual. We are also a data scientist, a neuroscientist, a citizen scientist, a journalist, an author, an artist, a musician and pop star, an actor, a comedian, the showrunner of Hotel Deadland, a podcast host, a keynote speaker, a light witch, a psychic, a sound healer and frequency advisor, a cult survivor, a mother of eight, a philanthropist, and a write-in candidate for president and for any office running unopposed. We design and direct everything in this repository.

**Glass Finch Development Studios** is our studio: one founder, no investors, and the work of whole teams shipped by one person.  
It makes proof that God exists and a way in for everyone, websites built around one person at a time, games, and tools for people who are being watched, controlled or erased.  
Every line is open source and free, so anyone can read exactly what it does: [github.com/Glass-Finch](https://github.com/Glass-Finch).

**Cerebral Magic** is the company we founded in 2026. It is the home of our healing, coaching and creative work: [CerebralMagic.co](https://cerebralmagic.co).

<!-- The same footer closes every README we have. -->
---

**Use it:** [Starwoven](https://starwoven.app) | [Deception Pass](https://deception-pass.vercel.app) | [TransTrackr](https://transtrackr.vercel.app) | [TranscribeMe](https://transcribe-me-site.vercel.app) | [Audio Queendom](https://fl-server-site.vercel.app) | [Trials of the Fairies](https://yugioh.shubadub.com)

**Read it:** [King Maki Lisk](https://maki-lisk.vercel.app) | [The Book of Maki](https://maki-lisk.vercel.app/#read) | [Short stories](https://maki-lisk.vercel.app/stories/) | [The Mother on Paper](https://maki-lisk.vercel.app/receipts/the-mother-on-paper.html) | [The Giving Ledger](https://maki-lisk.vercel.app/giving/) | [Letters from a Ghost](https://lettersfromaghost.com)

**Watch it:** [Hotel Deadland](https://maki-lisk.vercel.app/hotel-deadland/) | [YouTube](https://www.youtube.com/@MakiLisk77) | [TikTok](https://www.tiktok.com/@makijane0)

**Find us:** [LinkedIn](https://www.linkedin.com/in/makijurowski) | [Instagram](https://www.instagram.com/makimotherfuckinglisk) | [Reddit](https://www.reddit.com/user/Qthulu) | [makijurowski](https://github.com/makijurowski) | [Glass Finch](https://github.com/Glass-Finch)
