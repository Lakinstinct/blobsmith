# Family research, round 1

Goal: one maker, one UI, families behind it. Every family defines its characters the same
way, so the eight states, the exports and the embed component work across all of them,
offline, single file plus component.

Checked through the GitHub API on 29 December 2026. "Verified" means the repository
metadata and file tree were read; anything marked unverified has not been run.

## In view, verified

| Repo                       | Licence | Size    | Characters defined as                                                                     | Offline                                                                               | Exports               | Verdict                                                                       |
| -------------------------- | ------- | ------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------- |
| victoriawu-77/blob-atelier | MIT     | 18.3 MB | procedural inline SVG in `src/engine.js`, 3D animals in `src/animals3d.js`                | blob series yes; Animals pulls three.js from a CDN, so no                             | SVG, PNG, GIF, WebM   | listed: our blob family already covers this shape language, nothing to import |
| 0oooh/open-mascot-studio   | MIT     | 463 KB  | vector parts + expression/motion vocabulary (`examples/web/vocabulary.js`, `timeline.js`) | likely yes, needs a run to confirm                                                    | none built in         | candidate: the expression/motion vocabulary is the useful part, not the art   |
| Arivex-ca/mascotforge      | MIT     | 39.8 MB | generated blob and 3D styles, CLI + MCP                                                   | no: video path needs the user's own fal key                                           | web component + video | excluded from wiring: paid key path; free blob style duplicates ours          |
| jbraunschweiger/openmascot | MIT     | 2.9 MB  | rigged 3D characters in a monorepo (`apps/playground`)                                    | not as shipped: needs a build step                                                    | none built in         | listed: 3D family candidate only if baked to a static asset first             |
| nick-333ch/puffies         | MIT     | 1.8 MB  | 50 3D mascots, `baked/*/faces.json` + `src/catalog.js`, moods in `src/moods.js`           | yes in principle: plain three.js, no build step, but three.js must be bundled locally | none built in         | strongest 3D candidate: static JSON catalogue, easy to bake into our tree     |

## Parametric avatar systems (draw a face from options)

| Repo                                    | Licence         | Size     | Characters defined as                   | Offline     | Verdict                                                                                                                                  |
| --------------------------------------- | --------------- | -------- | --------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| dicebear/dicebear                       | MIT core        | 35.5 MB  | JSON options per style, SVG out         | yes, no CDN | strongest parametric candidate, but each style carries its own licence (CC BY 4.0, CC0, MIT) and needs a per-style audit before shipping |
| fangpenlin/avataaars                    | MIT             | 548 KB   | React component over option sets        | yes         | candidate: port the option tables to our SVG builder, drop React                                                                         |
| boringdesigners/boring-avatars          | MIT             | 3.1 MB   | SVG generated from a name and a palette | yes         | candidate: small, fully parametric, good neutral human-ish family                                                                        |
| RobertBroersma/beanheads (was bigheads) | MIT, to confirm | to check | parametric SVG heads                    | yes         | candidate: cartoon human set, needs the licence file read at the new home                                                                |
| multiavatar/Multiavatar                 | NOASSERTION     | 1.5 MB   | SVG from a seed string                  | yes         | held: licence is not a recognised SPDX id, so it stays out until the text is read and cleared                                            |

## What ships and what does not

- Ships: families that are MIT or CC0, fully offline, with no key and no paid call.
- Listed only: anything that needs a paid key (mascotforge's video path), anything needing a
  build step before it is static (openmascot), and anything whose licence is unclear
  (multiavatar) until it is read.
- GPL or AGPL: none found in this round. If one turns up it is isolated and only with his word.
- Every family that ships carries its credit line in the maker footer and its full licence
  text under `licenses/`.

## Wiring plan (same shape for every family)

1. A family exports `{ id, label, credit, licence, shapes, palettes, draw(cfg, pose) }`.
2. `draw` returns SVG markup in our 240x240 space, so `frameSVG`, the states, the exports and
   the embed component work unchanged.
3. Parametric families (dicebear style, avataaars, boring-avatars, beanheads) are ported as
   option tables: their option JSON becomes our palette/shape metadata, their SVG parts
   become our draw calls.
4. 3D families (puffies, openmascot) get a second renderer: three.js bundled locally, the rig
   driven by the same pose values, rendered to canvas. PNG, GIF and WebM work as they do now;
   SVG export falls back to a single raster frame embedded in the SVG, and the UI says so.
5. No family may fetch anything at runtime. The test suite gains one check per family: a
   frame renders, it has no remote reference, and every state produces different markup.

## Round 1 result

- Wired: `blob` (Blob Atelier, MIT) and `boring` (boring-avatars, MIT) with the Beam variant.
  Marble is held back: its Gaussian blur and rounded clip do not survive the SVG-to-canvas
  export path yet, and a broken family is worse than a pending one.
- Listed as pending on the page, with licence and reason: DiceBear, Avataaars, Beanheads,
  Puffies 3D.
- Removed: the lens and oil-lamp families. They were invented, not from a repo, so they do
  not belong in a maker whose families are all open-source sets with credits.
