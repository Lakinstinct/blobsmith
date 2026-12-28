/* Build the one-file maker page and the drop-in component.
   Everything is inlined: no CDN, no imports, no network at runtime. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync } from "node:fs";
import { dirname } from "node:path";

const read = (p) => readFileSync(p, "utf8");
const gifenc = read("src/gifenc.js");
const mascot = read("src/mascot.js");
const app = read("src/app.js");
let page = read("src/maker.html");

const inline = (marker, code) => {
  const tag = `<script>\n${code.trim()}\n</script>`;
  if (!page.includes(marker)) throw new Error(`marker missing: ${marker}`);
  page = page.replace(marker, tag);
};

inline("<!--INLINE:gifenc-->", gifenc);
inline("<!--INLINE:mascot-->", mascot);
inline("<!--INLINE:app-->", app);

if (page.includes("<!--INLINE:")) throw new Error("an inline marker was left in the page");

const write = (path, body) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
  return `${path} ${Math.round(statSync(path).size / 1024)} KB`;
};

const out = [];
out.push(write("dist/mascot/index.html", page));
out.push(write("dist/mascot/mascot.js", mascot.trim() + "\n"));

const hub = `<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>KStudio Labs</title>
    <style>
      :root { --bg:#0e1013; --panel:#16191e; --line:#2a2f37; --ink:#e9e6e0; --muted:#9aa1ac; --accent:#e8b65a; --accent-2:#7fd4c1; }
      * { box-sizing: border-box; }
      body { margin:0; background:var(--bg); color:var(--ink); font:16px/1.6 ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
      .wrap { max-width:900px; margin:0 auto; padding:64px 22px; }
      h1 { font-size:28px; margin:0 0 6px; letter-spacing:-0.2px; }
      p.lead { color:var(--muted); margin:0 0 34px; }
      .cards { display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:14px; }
      a.card { display:block; text-decoration:none; color:inherit; background:var(--panel); border:1px solid var(--line); border-radius:14px; padding:18px; }
      a.card:hover { border-color:var(--accent); }
      a.card b { display:block; margin-bottom:4px; }
      a.card span { color:var(--muted); font-size:13.5px; }
      footer { margin-top:36px; color:var(--muted); font-size:13px; }
      footer a { color:var(--accent-2); }
    </style>
  </head>
  <body>
    <div class="wrap">
      <h1>KStudio Labs</h1>
      <p class="lead">Small offline tools, one page each. Nothing here calls a network.</p>
      <div class="cards">
        <a class="card" href="/mascot/">
          <b>Mascot maker</b>
          <span>Design an animated agent mascot: eight states, SVG, PNG, GIF and WebM export, one HTML file.</span>
        </a>
        <a class="card" href="https://kstudio-bg-lab.pages.dev/">
          <b>Background removal lab</b>
          <span>Every background-removal and matting model side by side on your own photo.</span>
        </a>
      </div>
      <footer>
        Built by KStudio Labs. Mascot maker source:
        <a href="https://github.com/Lakinstinct/kstudio-mascot">github.com/Lakinstinct/kstudio-mascot</a>.
      </footer>
    </div>
  </body>
</html>
`;
out.push(write("dist/index.html", hub));
copyFileSync("dist/mascot/index.html", "dist/mascot.html");
console.log(out.join("\n"));
