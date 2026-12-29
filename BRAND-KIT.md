<!-- Brand kit -->
<p align="center">
  <img src="img/tiara-car.jpg" alt="King Maki Lisk, crowned, in the wild" width="520">
</p>

# Brand Kit: King Maki Lisk / Glass Finch

This is the paint. If you are building anything under the King Maki Lisk name or the Glass Finch studio, pull from here so it all looks like it came from the same person, because it did.

## The name

- **King Maki Lisk.** Not "Queen," not "Ms.," not "the artist formerly known as." King. We picked it, it stays.
- **Glass Finch Development Studios.** The studio. Small bird, hard glass, open source.
- **Cerebral Magic.** The company. The healing, coaching and creative side.

Write "King Maki Lisk" in full the first time on a page, "Maki" after that is fine.

## Wordmark

The signature is set in **Yellowtail**, the loopy script, usually tilted a couple of degrees off level like it was signed in a hurry by someone important. The body name is set in **Fredoka**. There is no icon logo yet; the crown and the signature carry it. If you need a mark, use the word, not a swoosh.

## Colour

The hub runs a dark, jewel-box palette. These are the real tokens from `index.html`. Use the names, not raw hex, when you can.

| Token | Hex | Where it goes |
| --- | --- | --- |
| `--black` | `#140c33` | deepest background |
| `--deep` | `#0c0726` | the darkest wells |
| `--room` | `#241656` | panels, cards |
| `--lit` | `#33207a` | raised surfaces |
| `--lime` | `#b6f24a` | the loud accent, links, "look here" |
| `--kelp` | `#5fe3d6` | the cool accent, outlines, the signature stroke |
| `--tiara` | `#ffc2d9` | soft pink, the script, the crown |
| `--lip` | `#ff6fb5` | hot pink, emphasis |
| `--sequin` | `#a78bfa` | violet, secondary |
| `--gold` | `#ffd86b` | warm highlight |
| `--copper` | `#ff9e6b` | warm secondary |
| `--skin` | `#f7f2ff` | primary text on dark |
| `--haze` | `#cfc3f5` | muted text |

Rule of thumb: dark room, one loud thing at a time. Lime OR lip, not both screaming. The crown-pink and kelp are the signature; reach for those before you reach for gold.

The home page keeps its old sky: night purple warming to sunrise at the bottom of the screen. Maki's ruling, Monday, December 28th, 2026.

One border on a thing, never two. No offset shadow behind a border.

## Rainbow, always

Headings and buttons are in color, going round the rainbow. Never plain white. Maki's ruling, Monday, December 28th, 2026.

## Three rooms, three surfaces

- **The record** (`body.record`: The Mother on Paper, the source letters, the receipts): a file folder. Thin rules and square corners. The headings stay rainbow.
- **Hotel Deadland** (`body.deadland`): brass and red velvet, from `hotel.css`. Curtain folds, a row of marquee bulbs, no boxes around the episodes. The front page shows one episode; the show's own page has them all.
- **The stories** (`body.story`, `scroll.css`): one paper scroll on wooden rods, for the front page section, the stories page and every story. Titles are in handwriting, La Belle Aurore; the reading is in old type, IM Fell English; the ink colors are oxblood, navy, forest and plum.
- **The rule**: a side page and its section on the front page always match.

## Type

- **[Fredoka](https://fonts.google.com/specimen/Fredoka)** (400/500/600/700): everything you read, on every page except the scroll. Maki's ruling, Monday, December 28th, 2026: she prefers it, and it stays.
- **[Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque)** (700/800): headings only, since December 23, 2026.
- **[Yellowtail](https://fonts.google.com/specimen/Yellowtail)**: the signature and the big flourish moments only. Never a paragraph. It is a garnish, not a meal.

Load them from `/fonts/fonts.css`. On apps that forbid a runtime font fetch (looking at you, Deception Pass), fall back to a system stack and do not cry about it.

## Photography

Our own photos, always. Re-encode every one with the location metadata stripped before it goes near a repo, because a crown is a look, not a home address. No stock photos of other people. No AI faces standing in for ours.

## The family's sub-palettes

Each product keeps its own skin while staying in the family. Do not force the hub's lime onto them.

| Product | Mood | Anchor colours |
| --- | --- | --- |
| **Deception Pass** | deep-night indigo, calm, grave | `#0c091f` night, `#ededfc` star |
| **Audio Queendom** | industrial control panel, copper on black | `#0d0d0d` black, copper |
| **Starwoven** | cosmic minimalism, silver and lavender, gold reserved | `#070711` cosmic-black, `#c8a84e` gold |
| **image-password** | Monokai, editor-at-night | `#272822`, `#ae81ff`, `#f92672` |

## Voice

The brand sounds like us, which is a whole document of its own: see **[STYLE-GUIDE.md](STYLE-GUIDE.md)**. The one-line version: funny first, blunt always, no corporate mush, and never an em dash.

## Don't

- Don't call us Queen in the product UI. King.
- Don't em dash. Ever. The brand has laws and that is law one.
- Don't put our face on a page unless we gave you the photo for it.
- Don't water the voice down to sound "professional." The voice is the professionalism.
