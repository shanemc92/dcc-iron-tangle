# dcc-iron-tangle

A spoiler-gated 3D map of the Iron Tangle, the train network on floor 4 of *The Dungeon Anarchist's Cookbook* (Dungeon Crawler Carl, book 3). Set the chapter you have read up to and the map shows only what the book has revealed by then: the lines, stations, trainyards and named trains, where each crew is, and how the network works. One HTML file, no frameworks to install, works offline, nothing leaves your browser.

An unofficial fan project. See [Disclaimer](#disclaimer).

![The Iron Tangle map at chapter 8 with the Yellow line selected and its card open](docs/preview.jpg)

**Use it:** https://shanemc92.github.io/dcc-iron-tangle/

> **Spoilers.** The map opens at chapter 1 and never shows anything past the chapter you pick. This README stays spoiler-free, and the screenshots only go up to chapter 8.

## What it does

- **Chapter slider.** Every line, station, note and crew position is tagged with the chapter that first reveals it, from chapter 1 to the epilogue. Move the slider, or use - and +, and the map and every tab update together. Notes from later chapters show only as a count ("3 more notes unlock in later chapters"). Your chapter is remembered.
- **A 3D map you can read.** Lines spiral in towards the Abyss at the centre, starting at station 11 on the outside and counting inwards, with dots for every fifth station, rings for the stairwell stations and labels for the named ones. Every line has a soft neon glow, thinned out towards the centre where they crowd together. Drag to spin, pinch or scroll to zoom, and tap a line, station, yard or crew pin to open its card. **Top** looks straight down, **Side** looks across the map from low down so you can see the lines drop towards the pit, **Carl** centres on the party and **Reset** puts everything back to the defaults.
- **New this chapter.** Step forward a chapter and anything new glows on the map for a few seconds, gets a **New** tag in every tab, and is listed at the top of the Story tab so you can tap straight to it.
- **Play the routes.** **Play** animates a crew's journey stop by stop, with a caption for each step. Pick one crew or **Everyone at once**, change the speed, follow the pin with the camera, and step back or forward. It stops at your chapter unless you tick **Past my chapter**. If a group splits up, its members show as separate pins until they meet again. The lines the crew is riding stay bright while every other line fades back, so the route is easy to follow; the path so far is a bold dashed trail, and a ring marks the pin. The play bar has a **Trail** switch for that trail (it is the same as **Crew trails** in the **View** tab). Selecting a line fades the rest the same way, and the fading can be switched off in the **View** tab.
- **Two scales.** **Schematic** spaces stations evenly so you can read it. **Scaled distance** spaces them by the travel times and distances the book gives, on a log scale, with rings at 10, 100, 1,000 and 10,000 km. The Rules tab explains where the book's numbers do not add up.
- **Crews stand out.** Crew pins sit on top of the map with a dark halo and a white rim, keep a readable size when you zoom out, and any station label that would cover one fades back. Yellow is kept for Carl's party, so the map's own markers are neutral.
- **Station numbers.** The Rules tab opens with a cheat sheet of what each number means on every colored line: 10, 11, the stairwells, the primes, numbers ending in 0 or 5, 60, 75 and 433 to 436. Each one appears once the book has explained it, and tapping it rings every matching station on the map.
- **Key.** The **Key** button in the corner of the map opens a legend for the symbols, adding each one as the book introduces it.
- **Honest about guesses.** The book gives station numbers, transfers and some distances, but no map. Anything placed without the book saying where gets a **?** on its label and a dashed outline, and its card says what is guessed and why. The View tab can hide all of them.
- **Your notes.** Add a note to any station, line or crew from its card. Notes show as yellow tags on the map and as a list in the Story tab, with **Copy all notes** to get them out.
- **Labels.** The **Labels** button cycles through all labels, main places only, station numbers only, crews only, and none.

## The tabs

| Tab | What is in it |
|---|---|
| Story | What is new this chapter, where every crew is, and everything the map has revealed so far, newest first. Tap an entry to fly to it. |
| Info | The card for whatever you tapped: what it is, when it first appears, the train type for a line, every fact so far, any guess flagged, and your note. |
| Lines | Every colored line and named train with its train type. Search, tap to select, or untick to hide. |
| People | Who is who, with the chapter they first appear, their role, notes on what they do and say, and a button to show them on the map. |
| View | 3D or flat, schematic or scaled, which layers and crews to show, fading other lines when one is selected or a route is playing, and a slow auto-spin. |
| Rules | The station-number cheat sheet, how the Tangle works as learned so far, and a continuity check that flags where the book pays something off, never explains it, or contradicts itself. |

![Playing the party's route at chapter 5: the Yellow line they are riding stays bright and the other lines fade back, with the walkthrough bar over the map](docs/walkthrough.jpg)

## On a phone

<img src="docs/phone.jpg" alt="The map on a phone at chapter 8, with the Story tab below" width="300" align="right">

The panel moves below the map, and the walkthrough bar sits between the two so it never covers the map. Buttons are sized for fingers.

Served over HTTPS, the page installs as an app: Chrome, Edge and Android offer to install it, and on iPhone and iPad use Share, then Add to Home Screen. A small network-first service worker keeps a copy, so the installed app opens offline. When you are online it always loads the newest version.

<br clear="right">

## How accurate is it?

The data comes from a close read of the book. Facts are paraphrased in my own words and tagged by the chapter they first appear in. No text from the book is reproduced. The connections (which lines meet where, the station numbers, what runs where) follow the book. The shape of the map does not, because the book never gives one, so treat positions as a schematic. Where something had to be placed by guesswork, the map marks it with a **?**.

If you spot a mistake, open an issue with the chapter.

## Where the data goes

Nowhere. Your chapter, view settings, hidden lines and crews, and notes are kept in this browser's `localStorage` under keys starting `tangle-`. There are no external scripts, fonts or analytics, and the Content Security Policy blocks every request except to the page's own site, which the service worker needs. Notes are only in the browser you wrote them in, and clearing site data deletes them, so use **Copy all notes** to keep a copy.

## Run it locally

Download `index.html` and open it in a current browser (Chrome, Edge, Firefox or Safari). It works straight from disk; only installing as an app needs a web server over HTTPS or `localhost`. It needs WebGL. With reduced motion turned on in your system settings, crew pins stop bobbing and new things are outlined instead of glowing.

The map only redraws when something changes, so an idle tab costs almost nothing.

## Build from source

`index.html` is a build output, so edit `src/` and rebuild:

```sh
npm install        # esbuild and three.js
python3 build.py   # bundles src/main.js and inlines everything into index.html
```

| Path | What it is |
|---|---|
| `src/main.js` | The data (lines, stations, named trains, yards, crews, people, rules, continuity notes) and all of the app. Every fact is a `[chapter, text]` pair, and the chapter is what gates it. |
| `src/body.html` | The page markup. |
| `src/style.css` | The styles. Fonts are inlined at build time. |
| `src/fonts/` | Bowlby One and Overpass, with their licences. |
| `assets/` | The favicon and app icons. |
| `manifest.webmanifest`, `sw.js` | Install and offline support. |
| `build.py` | Runs esbuild, then writes `index.html` with the script, styles, fonts and favicon inlined. |
| `tests/smoke.py` | A headless browser check (below). |
| `docs/` | README screenshots. |

### Test

```sh
pip install playwright && playwright install chromium
python3 tests/smoke.py
```

The test opens the page in headless Chromium and steps through every chapter on every tab. It fails if any tab shows a chapter tag later than the slider, then plays every walkthrough route to the end and fails on any script error. It also checks that playing a route fades the lines it is not riding and that closing the walkthrough brings them back. Last, it lights up every station number in the cheat sheet and opens the key and the side view.

The CI workflow runs the shared static checks: a gitleaks scan, no off-origin scripts or stylesheets, and a CSP meta tag in `index.html`.

## Deployment

Copy `index.html`, `manifest.webmanifest`, `sw.js` and `assets/` to any static host. `_headers` (Netlify, Cloudflare Pages) and `.htaccess` (Apache) send the same CSP as the meta tag in `index.html`, plus `frame-ancestors` and the usual hardening headers. If you change the policy, change it in `build.py` and both files, or the stricter one wins. For GitHub Pages, serve the `main` branch from the root (`.nojekyll` is included).

## Disclaimer

This is an unofficial fan project. It is not affiliated with or endorsed by Matt Dinniman, his publishers, or anyone involved with Dungeon Crawler Carl. The world, names and story belong to their owners. The map paraphrases facts so readers can follow along, and reproduces no text from the books. If you hold rights and want something changed or removed, open an issue.

## Licence

The code is MIT. See [LICENSE](LICENSE). The licence covers this project's code only, not the book's names or story.

`index.html` includes three.js (MIT) and the Bowlby One and Overpass fonts (SIL Open Font License 1.1). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
