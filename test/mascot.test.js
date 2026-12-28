import test from "node:test";
import assert from "node:assert/strict";
import "../src/mascot.js";
const api = globalThis.Blobsmith;

test("every family, shape and state renders a self-contained SVG frame", () => {
  const families = api.wired.map((f) => f.id);
  let count = 0;
  for (const family of families) {
    for (const shape of api.shapes[family]) {
      for (const state of api.states) {
        const svg = api.frameSVG(
          {
            family,
            shape: shape.id,
            color: api.palettes[family][0].id,
            eyes: "dot",
            finish: "matte",
            state: state.id,
          },
          1.25,
          { size: 240 },
        );
        assert.ok(svg.startsWith("<svg"), `${family}/${shape.id}/${state.id} starts with <svg`);
        assert.ok(svg.includes('viewBox="0 0 240 240"'));
        assert.ok(svg.endsWith("</svg>"));
        assert.ok(!/url\(https?:/.test(svg), "no remote paint server");
        assert.ok(!/<image|<script|<foreignObject/.test(svg), "no external asset or script");
        count++;
      }
    }
  }
  const expected = api.wired.reduce((n, f) => n + api.shapes[f.id].length, 0) * api.states.length;
  assert.ok(expected >= 8, "at least one family is wired");
  assert.equal(count, expected);
});

test("the same time value always produces the same frame", () => {
  const cfg = {
    family: "lens",
    shape: "prime",
    color: "graphite",
    eyes: "ring",
    finish: "gloss",
    state: "working",
  };
  assert.equal(api.frameSVG(cfg, 2.5), api.frameSVG(cfg, 2.5));
  assert.notEqual(api.frameSVG(cfg, 2.5), api.frameSVG(cfg, 3.1));
});

test("progress draws an arc and unknown values fall back to safe defaults", () => {
  const svg = api.frameSVG(
    { family: "lamp", shape: "diya", color: "brass", state: "working", progress: 0.4 },
    0.5,
  );
  assert.ok(svg.includes("stroke-dasharray"));
  const cfg = api.normalise({
    family: "nope",
    shape: "nope",
    color: "nope",
    eyes: "nope",
    finish: "nope",
    state: "nope",
  });
  assert.equal(cfg.family, "blob");
  assert.equal(cfg.state, "idle");
  assert.equal(cfg.shape, "mochi");
});

test("curated combinations are all valid and inside their own family", () => {
  for (const c of api.curated) {
    const ids = api.shapes[c.family].map((s) => s.id);
    assert.ok(ids.includes(c.shape), `${c.family}/${c.shape} exists`);
    assert.ok(
      api.palettes[c.family].some((p) => p.id === c.color),
      `${c.family}/${c.color} exists`,
    );
    assert.ok(api.eyes.includes(c.eyes));
    assert.ok(api.finishes.includes(c.finish));
  }
  assert.ok(api.curated.length >= 8);
});
