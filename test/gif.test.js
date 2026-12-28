import test from "node:test";
import assert from "node:assert/strict";
import "../src/gifenc.js";
const KGif = globalThis.KGif;

function frame(w, h, fill, alpha) {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < px.length; i += 4) {
    px[i] = fill[0];
    px[i + 1] = fill[1];
    px[i + 2] = fill[2];
    px[i + 3] = alpha;
  }
  return px;
}

test("GIF89a header, loop extension, one graphic control block per frame, trailer", () => {
  const frames = [
    frame(16, 16, [200, 40, 40], 255),
    frame(16, 16, [40, 200, 90], 255),
    frame(16, 16, [0, 0, 0], 0),
  ];
  const out = KGif.encode({ width: 16, height: 16, frames, delayMs: 80 });
  assert.equal(String.fromCharCode(...out.slice(0, 6)), "GIF89a");
  assert.equal(out[out.length - 1], 0x3b);
  let gce = 0;
  for (let i = 0; i < out.length - 1; i++) if (out[i] === 0x21 && out[i + 1] === 0xf9) gce++;
  assert.equal(gce, 3);
  const text = String.fromCharCode(...out);
  assert.ok(text.includes("NETSCAPE2.0"));
});

test("palette keeps the drawn colours and transparency maps to index 0", () => {
  const frames = [frame(8, 8, [12, 90, 200], 255)];
  const out = KGif.encode({ width: 8, height: 8, frames, delayMs: 100 });
  let found = false;
  for (let i = 13; i < 13 + 768; i += 3) {
    if (out[i] === 12 && out[i + 1] === 90 && out[i + 2] === 200) found = true;
  }
  assert.ok(found, "body colour is in the global colour table");
  const pal = KGif.buildPalette([frame(8, 8, [0, 0, 0], 0)]);
  const mapped = KGif.mapFrame(frame(4, 4, [0, 0, 0], 0), pal, new Map());
  assert.deepEqual(Array.from(mapped), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
});

test("an independent decoder reads back exactly the pixels we encoded", async () => {
  const { GifReader } = await import("omggif");
  const w = 48;
  const h = 32;
  const px = new Uint8ClampedArray(w * h * 4);
  const colours = [];
  for (let i = 0; i < 200; i++) colours.push([(i * 11) % 256, (i * 37) % 256, (i * 53) % 256]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const c = colours[(x * 3 + y * 5) % 200];
      px[i] = c[0];
      px[i + 1] = c[1];
      px[i + 2] = c[2];
      px[i + 3] = 255;
    }
  }
  const gif = KGif.encode({ width: w, height: h, frames: [px, px], delayMs: 70 });
  const reader = new GifReader(Buffer.from(gif));
  assert.equal(reader.numFrames(), 2);
  for (const frameIndex of [0, 1]) {
    const out = new Uint8ClampedArray(w * h * 4);
    reader.decodeAndBlitFrameRGBA(frameIndex, out);
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      assert.equal(out[o], px[o], `frame ${frameIndex} pixel ${i} red`);
      assert.equal(out[o + 1], px[o + 1], `frame ${frameIndex} pixel ${i} green`);
      assert.equal(out[o + 2], px[o + 2], `frame ${frameIndex} pixel ${i} blue`);
    }
  }
});
