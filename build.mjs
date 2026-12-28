/* Build the one-file maker page and the drop-in component.
   Everything is inlined: no CDN, no imports, no network at runtime. */
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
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
out.push(write("dist/index.html", page));
out.push(write("dist/mascot/index.html", page));
out.push(write("dist/mascot.js", mascot.trim() + "\n"));
console.log(out.join("\n"));
