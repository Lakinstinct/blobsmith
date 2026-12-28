# KStudio Mascot

An offline avatar maker that designs a small animated mascot for agent UIs, and a drop-in
web component that puts the same mascot in any page. One HTML file, no CDN, no fonts, no
network calls, no runtime dependencies.

Live page: **https://kstudiomascot.pages.dev/** (the same page also answers at `/mascot/`)

- Eight agent states, switchable from code: idle, listening, thinking, working, done, error, sleeping, celebrating
- Three character families: a plain **blob** set (neutral default), a **lens** family for KStudio work, and an **oil lamp** family for the temple work
- Export to SVG, PNG with transparency, GIF (3.2 s loop, transparent) and WebM
- Every design is a link: the whole config lives in the URL hash
- Randomize only walks a curated list, so it never lands on a combination that looks wrong
- `progress` attribute draws a progress arc around the mascot, for labs that know how far a job has got

## Use it in a page

```html
<script src="https://kstudiomascot.pages.dev/mascot.js"></script>

<kstudio-mascot
  family="lens"
  shape="prime"
  color="graphite"
  eyes="ring"
  finish="gloss"
  state="working"
  progress="0.42"
  style="width:220px;height:220px"
></kstudio-mascot>
```

The component is one file with no imports. It works from `file://` as well as over HTTP.

### Drive it from real work

```js
const m = document.querySelector("kstudio-mascot");

m.setState("thinking"); // a model is loading
m.setState("working"); // tiles are processing
m.setProgress(0.42); // 0..1, draws the arc
m.setState("done"); // finished
m.setState("error"); // failed
m.poke(); // a little squish
m.lookAt(0.5, -0.3); // hold the gaze (x, y in -1..1); lookAt(null) releases it
m.setConfig({ family: "lamp", shape: "diya", color: "brass" });
```

Events: `state`, `config` and `poke` (all bubble, so a parent can listen).

Still frames and video come from the same renderer the screen uses, so exports match what
you see:

```js
m.toSVGString(512); // SVG string of the current frame
await m.renderFrame(512); // <canvas> at 512 px
await m.toPNGBlob(512); // PNG blob with transparency
```

## States

| State         | What it does                             | When a lab should use it                     |
| ------------- | ---------------------------------------- | -------------------------------------------- |
| `idle`        | breathing, slow blinks, gaze drifts      | nothing running                              |
| `listening`   | eyes wide, leaning in, ripple ring       | waiting for a file or a prompt               |
| `thinking`    | orbiting dots, turning iris, tilted head | a model is loading or a request is in flight |
| `working`     | pulse, scan line, aperture breathing     | processing; pair with `progress`             |
| `done`        | bounce, sparkles, glow                   | finished                                     |
| `error`       | shake, red edge, sputtering flame        | failed; the log carries the reason           |
| `sleeping`    | closed eyes, floating z, dim flame       | parked or idle for a long time               |
| `celebrating` | spin, confetti                           | a milestone                                  |

## Families and shapes

| Family | Shapes                     | Notes                                                                                 |
| ------ | -------------------------- | ------------------------------------------------------------------------------------- |
| `blob` | mochi, bean, pebble, cloud | neutral default, four finishes                                                        |
| `lens` | prime, zoom, macro         | camera lens: knurled grip, focus ring, six aperture blades that turn with the state   |
| `lamp` | diya, deepam, vilakku      | oil lamp: the flame carries the state, from a steady flame to a sputter to a dim wick |

Finishes: `matte`, `gloss`, `clay`, `glass`. Eyes: `dot`, `capsule`, `ring`.

## Export

| Format | What you get                                                                                       |
| ------ | -------------------------------------------------------------------------------------------------- |
| SVG    | vector still of the current frame, any size                                                        |
| PNG    | transparent still at 128, 256, 512 or 1024 px                                                      |
| GIF    | 40 frames at 12.5 fps, 320 px, 3.2 s loop, transparent background                                  |
| WebM   | 2.4 s at 24 fps, 400 px, recorded with `MediaRecorder`; it records the stage background you picked |

GIF is written by `src/gifenc.js`, our own GIF89a encoder (palette + LZW), so there is no
encoder dependency and nothing to download at runtime.

## Share links

The hash holds the whole design, for example
`#f=lens&s=prime&c=graphite&e=ring&k=gloss&st=working&p=42`. Copy the link and the mascot
opens exactly as designed. `bg=light` also carries the stage background.

## Offline guarantee

The built page and `mascot.js` contain no `http(s)` fetches, no external fonts, no images
and no third-party scripts. The test suite fails if a rendered frame references a remote
paint server or an external asset.

## Develop

```bash
npm ci
npm run lint # oxlint (oxc)
npm run fmt:check # oxfmt (oxc)
npm test # node --test: SVG frames for all 80 combinations, GIF round trip through an independent decoder
npm run build # writes dist/: the one-file page and mascot.js
```

CI (`.github/workflows/ci.yml`) runs oxlint, `oxfmt --check`, the build and the tests on
every push, and uploads `dist/` as an artifact.

## Credits

Inspired by [Blob Atelier](https://github.com/victoriawu-77/blob-atelier) (MIT, victoriawu-77):
the idea of a single-file mascot maker with eight agent states, a URL-hash design and an
embeddable component. The geometry, palettes, states, motion, encoder and code here are our
own; no art or code was copied from it.

MIT licensed. Built by KStudio Labs.
