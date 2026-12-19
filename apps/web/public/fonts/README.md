# Fonts

Every address of a file here carries its version (`/fonts/x.woff2?v=…`, the first 10 hex of its sha256):
browsers keep a font for days under its address, so a file cut again under the same name must get a new
address. After changing any file here, run `node scripts/config/font-versions.mjs`;
`apps/web/src/styles/fonts.test.ts` fails until you do.

Both files are the Latin subset as served by Google Fonts, kept here so the app loads them from its
own address instead of a third party.

| File | Family | Axes | Source |
|---|---|---|---|
| `fraunces-latin.woff2` | Fraunces | weight 100–900, optical size 9–144 | https://fonts.google.com/specimen/Fraunces |
| `ibm-plex-sans-latin.woff2` | IBM Plex Sans | weight 100–700 | https://fonts.google.com/specimen/IBM+Plex+Sans |

Both families are published under the SIL Open Font License 1.1, which allows bundling them with
software. The Latin subset has no arrows; `→` falls back to the system font, as it did before.

## The Chinese interface

| File | Family | Weights it serves | Holds | Source |
|---|---|---|---|---|
| `lxgw-wenkai-ui-regular.woff2` | LXGW WenKai UI (霞鹜文楷 Regular) | 100–500 | the interface's characters | https://github.com/lxgw/LxgwWenKai v1.530 |
| `lxgw-wenkai-ui-medium.woff2` | LXGW WenKai UI (霞鹜文楷 Medium) | 600–900 | the same characters | same |
| `lxgw-wenkai-ui-stories.woff2` | LXGW WenKai UI (霞鹜文楷 Regular) | 100–900 | characters only stories, quotes and records use | same |

The Chinese interface sets its headings in the Medium file and its reading text (the rulebook, tips,
what a turn did, stories) in the Regular. Buttons, labels, counts and the names players type stay in
the system's sans: WenKai's thin strokes read poorly that small, and typed text cannot be foreseen. No
stack falls back to a system Kai or Song face; Chinese a WenKai file lacks is drawn in the system's sans.

The interface files hold every Chinese character in the web app's code, the bot names, each map's name,
words and place names in both languages (about 900). The stories file holds what is left in the maps'
stories and records (about 1,000), so a page fetches it only once a story is on screen. The English
interface never asks for any of the three.

After changing Chinese copy, a bot name, a place name or a story, cut them again:
`node scripts/config/ui-font-subset.mjs <LXGWWenKai-Regular.ttf> <LXGWWenKai-Medium.ttf>`, and paste the
two ranges it prints into the three rules in `fonts.css`. `packages/game-data/tests/ui-font.test.ts`
fails until you do.

## Chinese names on the Henan map

| File | Family | Weights it serves | Source |
|---|---|---|---|
| `lxgw-wenkai-henan-regular.woff2` | LXGW WenKai (霞鹜文楷) Regular | 100–500 | https://github.com/lxgw/LxgwWenKai v1.530 |
| `lxgw-wenkai-henan-medium.woff2` | LXGW WenKai (霞鹜文楷) Medium | 600–900 | https://github.com/lxgw/LxgwWenKai v1.530 |

These hold only the Chinese characters the Henan map shows: its station names, its name, its route type
names and the names written on its basemap. Any other Chinese character is drawn in the system's font.
After adding a station or a basemap name, cut them again with `scripts/config/henan-font-subset.mjs`.
LXGW WenKai is under the SIL Open Font License 1.1 (`lxgw-wenkai-OFL.txt`), which allows a subset
converted to woff2 for web delivery to keep the name.

## Chinese names on the China map

| File | Family | Weights it serves | Source |
|---|---|---|---|
| `lxgw-wenkai-china-regular.woff2` | LXGW WenKai (霞鹜文楷) Regular | 100–500 | https://github.com/lxgw/LxgwWenKai v1.530 |
| `lxgw-wenkai-china-medium.woff2` | LXGW WenKai (霞鹜文楷) Medium | 600–900 | https://github.com/lxgw/LxgwWenKai v1.530 |

These hold the 121 Chinese characters the China map shows: its station names, its name, its route type
names and the names written on its basemap. Their `unicode-range` in `fonts.css` lists exactly those
characters, so the files are fetched only when one of them is on screen. After adding a station or a
basemap name, cut them again with `scripts/config/china-font-subset.mjs` and paste the range it prints
into both rules.

## Chinese names on the Western Regions map

| File | Family | Weights it serves | Source |
|---|---|---|---|
| `lxgw-wenkai-western-regions-regular.woff2` | LXGW WenKai (霞鹜文楷) Regular | 100–500 | https://github.com/lxgw/LxgwWenKai v1.530 |
| `lxgw-wenkai-western-regions-medium.woff2` | LXGW WenKai (霞鹜文楷) Medium | 600–900 | https://github.com/lxgw/LxgwWenKai v1.530 |

These hold the 125 Chinese characters the Western Regions map shows on the board: its station names, the
smaller name under each, its name, its route type names and its own words for the pieces. The names on its basemap are part of the
image. After adding or renaming a station, cut them again with
`scripts/config/western-regions-font-subset.mjs` and paste the range it prints into both rules.

## Chinese names on the Eurasia map

| File | Family | Weights it serves | Source |
|---|---|---|---|
| `lxgw-wenkai-eurasia-ring-regular.woff2` | LXGW WenKai (霞鹜文楷) Regular | 100–500 | https://github.com/lxgw/LxgwWenKai v1.530 |
| `lxgw-wenkai-eurasia-ring-medium.woff2` | LXGW WenKai (霞鹜文楷) Medium | 600–900 | https://github.com/lxgw/LxgwWenKai v1.530 |

These hold the 151 Chinese characters the Eurasia map shows on the board, cut the same way as the Western
Regions files, with `scripts/config/eurasia-ring-font-subset.mjs`.

## Japanese names on the Japan map

| File | Family | Weights it serves | Source |
|---|---|---|---|
| `klee-one-japan-regular.woff2` | Klee One Regular | 100–500 | https://github.com/fontworks-fonts/Klee |
| `klee-one-japan-semibold.woff2` | Klee One SemiBold | 600–900 | https://github.com/fontworks-fonts/Klee |

These hold only the kanji and kana the Japan map shows: its station names, its name, its route type
names and the names written on its basemap (102 characters, about 25 KB each). After adding a station or
a basemap name, cut them again with `scripts/config/japan-font-subset.mjs` and paste the unicode-range it
prints into `src/styles/fonts.css`. Klee One is the Japanese face LXGW WenKai was derived from, so the
two sit together; it is under the SIL Open Font License 1.1 (`klee-one-OFL.txt`).

## Chinese names on the Journey to the West map

| File | Family | Weights it serves | Source |
|---|---|---|---|
| `lxgw-wenkai-xiyou-regular.woff2` | LXGW WenKai (霞鹜文楷) Regular | 100–500 | https://github.com/lxgw/LxgwWenKai v1.530 |
| `lxgw-wenkai-xiyou-medium.woff2` | LXGW WenKai (霞鹜文楷) Medium | 600–900 | https://github.com/lxgw/LxgwWenKai v1.530 |

These hold the 175 Chinese characters the Journey to the West map shows: its station names, its name, its
route type names, its own words for the pieces and the names written on its basemap (about 41 KB each). The lines of story and the quotes shown for a
station, a route or a ticket are not in the subset and are drawn in the system's Chinese font. After adding
a station or a basemap name, cut them again with `scripts/config/xiyou-font-subset.mjs` and paste the range
it prints into both rules in `src/styles/fonts.css`.

## The name seals on the Three Kingdoms tickets

| File | Family | Weights it serves | Source |
|---|---|---|---|
| `ma-shan-zheng-people.woff2` | Ma Shan Zheng (马善政毛笔楷书) Regular | 100–900 | https://github.com/google/fonts/tree/main/ofl/mashanzheng v2.003 |

This holds only the characters of the names cut in the red seals on the Three Kingdoms tickets (about 12 KB).
After naming a new person on a ticket, cut it again with `scripts/config/people-font-subset.mjs` and paste the
range it prints into its rule in `src/styles/fonts.css`. Ma Shan Zheng is under the SIL Open Font License 1.1
(`ma-shan-zheng-OFL.txt`).
