/*!
 * blobsmith 1.0.0 - offline mascot component and avatar maker
 * MIT (c) 2026 Lakshan / Blobsmith contributors
 * Built from scratch. No network, no CDN, no dependencies.
 * Inspired by the idea of an animated agent mascot (blob-atelier, MIT, victoriawu-77);
 * the artwork, geometry, states and code here are our own.
 */
(function (root) {
  "use strict";

  /* ------------------------------------------------------------------ *
   * Metadata
   * ------------------------------------------------------------------ */

  var STATES = [
    { id: "idle", label: "Idle", hint: "breathing, slow blinks" },
    { id: "listening", label: "Listening", hint: "eyes wide, leaning in" },
    { id: "thinking", label: "Thinking", hint: "orbiting dots, turning iris" },
    { id: "working", label: "Working", hint: "pulse, scan line, progress arc" },
    { id: "done", label: "Done", hint: "bounce and sparkle" },
    { id: "error", label: "Error", hint: "shake and a red edge" },
    { id: "sleeping", label: "Sleeping", hint: "closed eyes, floating z" },
    { id: "celebrating", label: "Celebrating", hint: "spin and confetti" },
  ];
  var STATE_IDS = STATES.map(function (s) {
    return s.id;
  });

  var EYES = ["dot", "capsule", "ring"];
  var FINISHES = ["matte", "gloss", "clay", "glass"];

  /* Palettes: body / shade / accent (eye, flame, glint) kept in family so a
     random pick always lands on a combination that reads well. */
  var PALETTES = {
    blob: [
      { id: "cream", body: "#F6EFE2", shade: "#E4D7C2", accent: "#2B2620" },
      { id: "peach", body: "#F7C9AE", shade: "#E7A98A", accent: "#3A2318" },
      { id: "mint", body: "#BEE8CF", shade: "#96CFB2", accent: "#1E3A2C" },
      { id: "sky", body: "#BFDCF5", shade: "#96BEE0", accent: "#1B2C3E" },
      { id: "lilac", body: "#D9CDF5", shade: "#B9A9DF", accent: "#2A2140" },
      { id: "butter", body: "#F7E5A6", shade: "#E4CD7C", accent: "#3A2F10" },
      { id: "clay", body: "#D9A98D", shade: "#BE886C", accent: "#33201A" },
      { id: "sage", body: "#C9D4B4", shade: "#AAB791", accent: "#26301C" },
      { id: "bubblegum", body: "#F5BFD4", shade: "#E29DBA", accent: "#3B1F2B" },
      { id: "slate", body: "#5C6470", shade: "#434A54", accent: "#EDE7DA" },
      { id: "sand", body: "#D9C6A5", shade: "#B7A280", accent: "#2C2418" },
    ],
    boring: [
      { id: "midnight", body: "#1D2230", shade: "#2E3648", accent: "#E8DCC6" },
      { id: "dusk", body: "#4A3B5C", shade: "#6B557F", accent: "#F0E3C8" },
      { id: "clay", body: "#B4633F", shade: "#D08A5F", accent: "#20150E" },
      { id: "sage", body: "#7C9B72", shade: "#9DBB91", accent: "#14200F" },
      { id: "rose", body: "#C77B8B", shade: "#E0A2AE", accent: "#2A1116" },
      { id: "ocean", body: "#2E6B7A", shade: "#46909F", accent: "#EAF4F2" },
    ],
  };

  var SHAPES = {
    blob: [
      { id: "mochi", label: "Mochi" },
      { id: "bean", label: "Bean" },
      { id: "pebble", label: "Pebble" },
      { id: "cloud", label: "Cloud" },
    ],
    boring: [{ id: "beam", label: "Beam" }],
  };

  /* Curated pairs: randomize only walks this list, so every result is a
     combination we drew and checked by eye. */
  var CURATED = [
    { family: "blob", shape: "mochi", color: "cream", eyes: "dot", finish: "matte" },
    { family: "blob", shape: "bean", color: "peach", eyes: "capsule", finish: "clay" },
    { family: "blob", shape: "pebble", color: "mint", eyes: "dot", finish: "gloss" },
    { family: "blob", shape: "cloud", color: "sky", eyes: "ring", finish: "glass" },
    { family: "blob", shape: "mochi", color: "lilac", eyes: "dot", finish: "clay" },
    { family: "blob", shape: "bean", color: "butter", eyes: "capsule", finish: "matte" },
    { family: "blob", shape: "pebble", color: "clay", eyes: "dot", finish: "clay" },
    { family: "blob", shape: "cloud", color: "sage", eyes: "ring", finish: "gloss" },
    { family: "blob", shape: "mochi", color: "bubblegum", eyes: "capsule", finish: "glass" },
  ];

  /* Every family is a repo with a licence and a credit. Nothing here is
     invented: a family that is not cleared yet is listed as pending with the
     reason, not hidden and not shipped. */
  var FAMILIES = [
    {
      id: "blob",
      label: "Blob",
      hint: "soft blob",
      status: "wired",
      credit: "Blob Atelier (MIT, victoriawu-77)",
      licence: "MIT",
      note: "Shape language and state idea from Blob Atelier; geometry and code here are our own.",
      shapes: SHAPES.blob,
      palettes: PALETTES.blob,
      draw: drawBlob,
    },
    {
      id: "dicebear",
      label: "Flat faces",
      hint: "DiceBear",
      status: "pending",
      credit: "dicebear/dicebear (MIT core)",
      licence: "MIT core; each style carries its own licence (CC0, CC BY 4.0 or MIT)",
      reason:
        "Pending: per-style licence audit. A style ships only when its own licence is cleared.",
    },
    {
      id: "avataaars",
      label: "Avataaars",
      hint: "cartoon face",
      status: "pending",
      credit: "fangpenlin/avataaars (MIT)",
      licence: "MIT",
      reason:
        "Pending: the option tables and parts are being ported from React to the draw contract.",
    },
    {
      id: "boring",
      label: "Boring avatars",
      hint: "beam",
      status: "wired",
      credit: "boringdesigners/boring-avatars (MIT)",
      licence: "MIT",
      note: "Beam ported from their component; their palette drives the colours. Marble follows once its blur and clip behave in the export path.",
      shapes: SHAPES.boring,
      palettes: PALETTES.boring,
      draw: drawBoring,
    },
    {
      id: "beanheads",
      label: "Beanheads",
      hint: "cartoon head",
      status: "pending",
      credit: "RobertBroersma/beanheads (MIT, to confirm at its new home)",
      licence: "MIT, to confirm",
      reason: "Pending: licence file at the new home has to be read before it ships.",
    },
    {
      id: "puffies",
      label: "Puffies 3D",
      hint: "three.js",
      status: "pending",
      credit: "nick-333ch/puffies (MIT)",
      licence: "MIT; three.js is MIT and must be bundled locally",
      reason:
        "Pending: needs a WebGL renderer with three.js bundled locally so the page stays offline.",
    },
  ];

  function wiredFamilies() {
    return FAMILIES.filter(function (f) {
      return f.status === "wired";
    });
  }

  function familyById(id) {
    for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === id) return FAMILIES[i];
    return FAMILIES[0];
  }

  var DEFAULT_CONFIG = {
    family: "blob",
    shape: "mochi",
    color: "cream",
    eyes: "dot",
    finish: "matte",
  };

  /* ------------------------------------------------------------------ *
   * Small helpers
   * ------------------------------------------------------------------ */

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }
  function round(n) {
    return Math.round(n * 100) / 100;
  }
  function sin(t, speed, phase) {
    return Math.sin(t * speed + (phase || 0));
  }
  /* Deterministic hash in 0..1, so a frame rendered for export matches the
     frame on screen for the same time value. */
  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function palette(family, colorId) {
    var list = PALETTES[family] || PALETTES.blob;
    for (var i = 0; i < list.length; i++) if (list[i].id === colorId) return list[i];
    return list[0];
  }
  function shapesFor(family) {
    return SHAPES[family] || SHAPES.blob;
  }
  function normalise(cfg) {
    var out = {
      family: cfg.family,
      shape: cfg.shape,
      color: cfg.color,
      eyes: cfg.eyes,
      finish: cfg.finish,
      state: cfg.state,
      progress: cfg.progress,
    };
    if (!SHAPES[out.family]) out.family = "blob";
    var ids = shapesFor(out.family).map(function (s) {
      return s.id;
    });
    if (ids.indexOf(out.shape) < 0) out.shape = ids[0];
    var pal = PALETTES[out.family].map(function (p) {
      return p.id;
    });
    if (pal.indexOf(out.color) < 0) out.color = pal[0];
    if (EYES.indexOf(out.eyes) < 0) out.eyes = "dot";
    if (FINISHES.indexOf(out.finish) < 0) out.finish = "matte";
    if (STATE_IDS.indexOf(out.state) < 0) out.state = "idle";
    out.progress = out.progress == null ? null : clamp(Number(out.progress) || 0, 0, 1);
    return out;
  }

  /* ------------------------------------------------------------------ *
   * Pose: one function drives both the live element and exported frames,
   * so what you see is exactly what you export.
   * ------------------------------------------------------------------ */

  function poseFor(state, t, progress, look) {
    var p = {
      state: state,
      breath: 1,
      dx: 0,
      dy: 0,
      tilt: 0,
      blink: 0,
      eyeScale: 1,
      gazeX: 0,
      gazeY: 0,
      glow: 0.35,
      sway: 0,
      aperture: 0,
      spin: 0,
      scan: -1,
      tint: 0,
      pulse: 0,
      progress: progress == null ? null : progress,
    };
    var breathWave = sin(t, 1.55);
    p.breath = 1 + 0.022 * breathWave;
    var cycle = t % 3.6;
    p.blink = cycle > 3.32 ? Math.sin(((cycle - 3.32) / 0.28) * Math.PI) : 0;
    p.gazeX = 0.3 * sin(t, 0.47);
    p.gazeY = 0.16 * sin(t, 0.33, 1.2);
    p.sway = 1.6 * sin(t, 2.1);

    if (state === "listening") {
      p.eyeScale = 1.18;
      p.gazeY = -0.12 + 0.06 * sin(t, 0.9);
      p.breath = 1 + 0.03 * breathWave;
      p.glow = 0.45;
    } else if (state === "thinking") {
      p.gazeX = 0.55 * sin(t, 1.15);
      p.gazeY = -0.42 + 0.2 * sin(t, 0.85, 1.7);
      p.tilt = 4 * sin(t, 0.8);
      p.aperture = 0.5 + 0.5 * sin(t, 0.9);
      p.glow = 0.4;
    } else if (state === "working") {
      p.pulse = 0.5 + 0.5 * sin(t, 4.4);
      p.dy = -2.2 * p.pulse;
      p.eyeScale = 1.04;
      p.scan = (t * 0.45) % 1;
      p.aperture = 0.5 + 0.5 * sin(t, 4.4);
      p.glow = 0.55 + 0.25 * p.pulse;
    } else if (state === "done") {
      p.dy = -7 * Math.abs(sin(t, 2.6));
      p.eyeScale = 1.1;
      p.glow = 0.75;
    } else if (state === "error") {
      p.dx = 2.6 * sin(t, 34);
      p.tilt = 3 * sin(t, 21);
      p.eyeScale = 0.82;
      p.tint = 0.55 + 0.25 * sin(t, 8);
      p.glow = 0.3;
    } else if (state === "sleeping") {
      p.blink = 1;
      p.breath = 1 + 0.035 * sin(t, 0.8);
      p.eyeScale = 0.9;
      p.dy = 1.5 * sin(t, 0.8);
      p.glow = 0.22;
      p.sway = 0.8 * sin(t, 1.1);
    } else if (state === "celebrating") {
      p.spin = 9 * sin(t, 2.3);
      p.dy = -9 * Math.abs(sin(t, 3.1));
      p.eyeScale = 1.15;
      p.glow = 0.9;
      p.breath = 1 + 0.04 * sin(t, 3.1);
    }
    if (look) {
      p.gazeX = clamp(look.x, -1, 1) * 0.85;
      p.gazeY = clamp(look.y, -1, 1) * 0.75;
    }
    return p;
  }

  /* ------------------------------------------------------------------ *
   * Shared drawing pieces
   * ------------------------------------------------------------------ */

  function defs(cfg, pal, id) {
    var s = "<defs>";
    s +=
      '<radialGradient id="g-' +
      id +
      '-glass" cx="35%" cy="28%" r="80%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>' +
      '<stop offset="38%" stop-color="' +
      pal.accent +
      '" stop-opacity="0.55"/>' +
      '<stop offset="100%" stop-color="' +
      pal.shade +
      '" stop-opacity="0.95"/>' +
      "</radialGradient>";
    s +=
      '<radialGradient id="g-' +
      id +
      '-body" cx="34%" cy="26%" r="86%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.30"/>' +
      '<stop offset="45%" stop-color="' +
      pal.body +
      '" stop-opacity="1"/>' +
      '<stop offset="100%" stop-color="' +
      pal.shade +
      '" stop-opacity="1"/>' +
      "</radialGradient>";
    s +=
      '<radialGradient id="g-' +
      id +
      '-glow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="' +
      pal.accent +
      '" stop-opacity="0.85"/>' +
      '<stop offset="60%" stop-color="' +
      pal.accent +
      '" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="' +
      pal.accent +
      '" stop-opacity="0"/>' +
      "</radialGradient>";
    s +=
      '<linearGradient id="g-' +
      id +
      '-scan" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' +
      pal.accent +
      '" stop-opacity="0"/>' +
      '<stop offset="50%" stop-color="' +
      pal.accent +
      '" stop-opacity="0.9"/>' +
      '<stop offset="100%" stop-color="' +
      pal.accent +
      '" stop-opacity="0"/>' +
      "</linearGradient>";
    s += "</defs>";
    return s;
  }

  function eyes(cfg, pal, p, cx1, cy, cx2, r) {
    var s = "";
    var open = clamp(1 - p.blink, 0, 1);
    var gx = p.gazeX * r * 0.9;
    var gy = p.gazeY * r * 0.9;
    var r1 = r * p.eyeScale;
    var ink = pal.accent;
    var i;
    if (cfg.eyes === "dot") {
      s +=
        '<ellipse cx="' +
        round(cx1 + gx) +
        '" cy="' +
        round(cy + gy) +
        '" rx="' +
        round(r1) +
        '" ry="' +
        round(r1 * open) +
        '" fill="' +
        ink +
        '"/>';
      s +=
        '<ellipse cx="' +
        round(cx2 + gx) +
        '" cy="' +
        round(cy + gy) +
        '" rx="' +
        round(r1) +
        '" ry="' +
        round(r1 * open) +
        '" fill="' +
        ink +
        '"/>';
    } else if (cfg.eyes === "capsule") {
      var w = r1 * 0.95;
      var h = r1 * 1.55;
      s +=
        '<rect x="' +
        round(cx1 + gx - w / 2) +
        '" y="' +
        round(cy + gy - h / 2) +
        '" width="' +
        round(w) +
        '" height="' +
        round(h * open) +
        '" rx="' +
        round(w / 2) +
        '" fill="' +
        ink +
        '"/>';
      s +=
        '<rect x="' +
        round(cx2 + gx - w / 2) +
        '" y="' +
        round(cy + gy - h / 2) +
        '" width="' +
        round(w) +
        '" height="' +
        round(h * open) +
        '" rx="' +
        round(w / 2) +
        '" fill="' +
        ink +
        '"/>';
    } else {
      var rr = r1 * 1.12;
      s +=
        '<circle cx="' +
        round(cx1 + gx) +
        '" cy="' +
        round(cy + gy) +
        '" r="' +
        round(rr) +
        '" fill="none" stroke="' +
        ink +
        '" stroke-width="' +
        round(r1 * 0.55) +
        '"/>';
      s +=
        '<circle cx="' +
        round(cx2 + gx) +
        '" cy="' +
        round(cy + gy) +
        '" r="' +
        round(rr) +
        '" fill="none" stroke="' +
        ink +
        '" stroke-width="' +
        round(r1 * 0.55) +
        '"/>';
      s +=
        '<circle cx="' +
        round(cx1 + gx) +
        '" cy="' +
        round(cy + gy) +
        '" r="' +
        round(r1 * 0.42) +
        '" fill="' +
        ink +
        '"/>';
      s +=
        '<circle cx="' +
        round(cx2 + gx) +
        '" cy="' +
        round(cy + gy) +
        '" r="' +
        round(r1 * 0.42) +
        '" fill="' +
        ink +
        '"/>';
    }
    if (p.blink > 0.55) {
      for (i = 0; i < 2; i++) {
        var lx = i === 0 ? cx1 : cx2;
        s +=
          '<path d="M' +
          round(lx - r1 * 1.3) +
          " " +
          round(cy + gy) +
          " q" +
          round(r1 * 1.3) +
          " " +
          round(r1 * 0.9) +
          " " +
          round(r1 * 2.6) +
          ' 0" fill="none" stroke="' +
          ink +
          '" stroke-width="' +
          round(r1 * 0.42) +
          '" stroke-linecap="round"/>';
      }
    }
    return s;
  }

  function sparkle(cx, cy, size, opacity, color) {
    return (
      '<path d="M' +
      round(cx) +
      " " +
      round(cy - size) +
      " Q" +
      round(cx + size * 0.22) +
      " " +
      round(cy - size * 0.22) +
      " " +
      round(cx + size) +
      " " +
      round(cy) +
      " Q" +
      round(cx + size * 0.22) +
      " " +
      round(cy + size * 0.22) +
      " " +
      round(cx) +
      " " +
      round(cy + size) +
      " Q" +
      round(cx - size * 0.22) +
      " " +
      round(cy + size * 0.22) +
      " " +
      round(cx - size) +
      " " +
      round(cy) +
      " Q" +
      round(cx - size * 0.22) +
      " " +
      round(cy - size * 0.22) +
      " " +
      round(cx) +
      " " +
      round(cy - size) +
      ' Z" fill="' +
      color +
      '" opacity="' +
      round(opacity) +
      '"/>'
    );
  }

  function progressArc(p, pal, radius) {
    if (p.progress == null) return "";
    var c = 2 * Math.PI * radius;
    var on = c * p.progress;
    return (
      '<circle cx="120" cy="120" r="' +
      radius +
      '" fill="none" stroke="' +
      pal.accent +
      '" stroke-opacity="0.18" stroke-width="4"/>' +
      '<circle cx="120" cy="120" r="' +
      radius +
      '" fill="none" stroke="' +
      pal.accent +
      '" stroke-opacity="0.9" stroke-width="4" stroke-linecap="round" stroke-dasharray="' +
      round(on) +
      " " +
      round(c - on) +
      '" transform="rotate(-90 120 120)"/>'
    );
  }

  /* ------------------------------------------------------------------ *
   * Family: boring avatars
   * Ported from boringdesigners/boring-avatars (MIT), components
   * avatar-marble.tsx and avatar-beam.tsx, and its utilities.ts. Their 80x80
   * and 36x36 spaces are scaled into our 240x240 canvas; the eight states and
   * the exports are ours.
   * ------------------------------------------------------------------ */

  function bHash(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) {
      h = (h << 5) - h + name.charCodeAt(i);
      h = h & h;
    }
    return Math.abs(h);
  }

  function bDigit(number, ntn) {
    return Math.floor((number / Math.pow(10, ntn)) % 10);
  }

  function bBool(number, ntn) {
    return bDigit(number, ntn) % 2 === 0;
  }

  function bUnit(number, range, index) {
    var value = number % range;
    if (index && bDigit(number, index) % 2 === 0) return -value;
    return value;
  }

  function bColour(number, colours, range) {
    return colours[number % range];
  }

  function bContrast(hex) {
    var h = hex.charAt(0) === "#" ? hex.slice(1) : hex;
    var r = parseInt(h.substr(0, 2), 16);
    var g = parseInt(h.substr(2, 2), 16);
    var b = parseInt(h.substr(4, 2), 16);
    var yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? "#000000" : "#FFFFFF";
  }

  function drawBoring(cfg, pal, p, id) {
    var colours = [pal.body, pal.shade, pal.accent];
    var seed = bHash(cfg.color + "|" + cfg.shape);
    var motion =
      '<g transform="translate(' +
      round(120 + p.dx) +
      "," +
      round(120 + p.dy) +
      ") rotate(" +
      round(p.tilt) +
      ") scale(" +
      round(p.breath) +
      ') translate(-120,-120)">';
    var s = motion;

    if (cfg.shape === "beam") {
      var wrapper = bColour(seed, colours, 3);
      var face = bContrast(wrapper);
      var back = bColour(seed + 13, colours, 3);
      var preX = bUnit(seed, 10, 1);
      var wtx = preX < 5 ? preX + 4 : preX;
      var preY = bUnit(seed, 10, 2);
      var wty = preY < 5 ? preY + 4 : preY;
      var wRot = bUnit(seed, 360);
      var wScale = 1 + bUnit(seed, 3) / 10;
      var mouthOpen = bBool(seed, 2);
      var isCircle = bBool(seed, 1);
      var eyeSpread = bUnit(seed, 5);
      var mouthSpread = bUnit(seed, 3);
      var faceRot = bUnit(seed, 10, 3);
      var ftx = wtx > 6 ? wtx / 2 : bUnit(seed, 8, 1);
      var fty = wty > 6 ? wty / 2 : bUnit(seed, 7, 2);
      var open = 1 - clamp(p.blink, 0, 1) * 0.85;
      s +=
        '<g transform="scale(6.6667)"><g transform="translate(' +
        round(-wtx / 2) +
        " " +
        round(-wty / 2) +
        ') scale(0.94)">';
      if (isCircle) {
        s += '<circle cx="18" cy="18" r="18" fill="' + back + '"/>';
        s +=
          '<circle cx="' +
          round(18 + wtx) +
          '" cy="' +
          round(18 + wty) +
          '" r="' +
          round(18 * wScale) +
          '" fill="' +
          wrapper +
          '"/>';
      } else {
        s += '<rect width="36" height="36" rx="6" fill="' + back + '"/>';
        s +=
          '<rect x="' +
          round(wtx) +
          '" y="' +
          round(wty) +
          '" width="36" height="36" rx="6" fill="' +
          wrapper +
          '" transform="translate(' +
          round(wtx) +
          " " +
          round(wty) +
          ") rotate(" +
          round(wRot) +
          ' 18 18)"/>';
      }
      s +=
        '<g transform="translate(' +
        round(ftx) +
        " " +
        round(fty) +
        ") rotate(" +
        round(faceRot) +
        " 18 18) scale(1," +
        round(open) +
        ')">';
      if (mouthOpen) {
        s +=
          '<path d="M15 ' +
          round(19 + mouthSpread) +
          'c2 1 4 1 6 0" stroke="' +
          face +
          '" fill="none" stroke-linecap="round" stroke-width="1"/>';
      } else {
        s +=
          '<path d="M13,' + round(19 + mouthSpread) + ' a1,0.75 0 0,0 10,0" fill="' + face + '"/>';
      }
      s +=
        '<rect x="' +
        round(14 - eyeSpread) +
        '" y="14" width="1.5" height="2" rx="1" fill="' +
        face +
        '"/>';
      s +=
        '<rect x="' +
        round(20 + eyeSpread) +
        '" y="14" width="1.5" height="2" rx="1" fill="' +
        face +
        '"/>';
      s += "</g></g></g>";
    } else {
      var props = [];
      for (var i = 0; i < 3; i++) {
        props.push({
          colour: bColour(seed + i, colours, 3),
          tx: bUnit(seed * (i + 1), 8, 1),
          ty: bUnit(seed * (i + 1), 8, 2),
          scale: 1.2 + bUnit(seed * (i + 1), 4) / 10,
          rotate: bUnit(seed * (i + 1), 360, 1),
        });
      }
      s += '<g transform="scale(3)">';
      s += '<clipPath id="c-' + id + '"><rect width="80" height="80" rx="160"/></clipPath>';
      s +=
        '<filter id="f-' +
        id +
        '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>';
      s += '<g clip-path="url(#c-' + id + ')">';
      s += '<rect width="80" height="80" fill="' + props[0].colour + '"/>';
      s +=
        '<path d="M32.414 59.35L50.376 70.5H72.5v-71H33.728L26.5 13.381l19.057 27.08L32.414 59.35z" fill="' +
        props[1].colour +
        '" filter="url(#f-' +
        id +
        ')" transform="translate(' +
        round(props[1].tx) +
        " " +
        round(props[1].ty) +
        ") rotate(" +
        round(props[1].rotate) +
        " 40 40) scale(" +
        round(props[1].scale) +
        ')"/>';
      s +=
        '<path d="M22.216 24L0 46.75l14.108 38.129L78 86l-3.081-59.276-22.378 4.005 12.972 20.186-23.35 27.395L22.215 24z" fill="' +
        props[2].colour +
        '" filter="url(#f-' +
        id +
        ')" transform="translate(' +
        round(props[2].tx) +
        " " +
        round(props[2].ty) +
        ") rotate(" +
        round(props[2].rotate) +
        " 40 40) scale(" +
        round(props[2].scale) +
        ')"/>';
      s += "</g></g></g>";
    }
    s += "</g>";
    if (p.tint > 0) {
      s +=
        '<circle cx="120" cy="120" r="96" fill="#E24A3B" opacity="' + round(p.tint * 0.22) + '"/>';
    }
    if (p.scan >= 0) {
      var sy = 40 + p.scan * 160;
      s +=
        '<rect x="44" y="' +
        round(sy) +
        '" width="152" height="16" fill="url(#g-' +
        id +
        '-scan)" opacity="0.5"/>';
    }
    return s;
  }

  /* ------------------------------------------------------------------ *
   * Family: blob (neutral default)
   * ------------------------------------------------------------------ */

  var BLOB_PATH = {
    mochi:
      "M120 40 C170 40 198 74 198 118 C198 166 166 198 120 198 C74 198 42 166 42 118 C42 74 70 40 120 40 Z",
    bean: "M120 44 C178 44 202 84 194 126 C186 170 154 198 114 198 C68 198 38 164 44 116 C50 70 74 44 120 44 Z",
    pebble:
      "M120 48 C162 52 194 86 196 128 C198 170 160 198 118 196 C76 194 42 166 44 120 C46 76 80 44 120 48 Z",
    cloud:
      "M60 158 C38 154 32 124 52 112 C48 88 74 70 94 80 C104 58 140 54 152 76 C176 66 200 88 194 110 " +
      "C212 120 206 152 184 158 C160 168 84 168 60 158 Z",
  };

  function drawBlob(cfg, pal, p, id) {
    var s = "";
    var body = BLOB_PATH[cfg.shape] || BLOB_PATH.mochi;
    var fill = cfg.finish === "glass" ? "url(#g-" + id + "-glass)" : "url(#g-" + id + "-body)";
    s +=
      '<ellipse cx="120" cy="' +
      round(200 + p.dy) +
      '" rx="' +
      round(50 - p.dy) +
      '" ry="7" fill="' +
      pal.shade +
      '" opacity="0.28"/>';
    s +=
      '<g transform="translate(' +
      round(120 + p.dx) +
      "," +
      round(120 + p.dy) +
      ") rotate(" +
      round(p.tilt) +
      ") scale(" +
      round(p.breath) +
      ') translate(-120,-120)">';
    s +=
      '<path d="' + body + '" fill="' + fill + '" stroke="' + pal.shade + '" stroke-width="2.5"/>';
    if (cfg.finish === "glass") {
      s +=
        '<path d="' +
        body +
        '" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="3"/>';
    }
    if (cfg.finish === "gloss" || cfg.finish === "glass") {
      s +=
        '<ellipse cx="92" cy="76" rx="24" ry="14" fill="#ffffff" opacity="0.38" transform="rotate(-18 92 76)"/>';
    }
    if (cfg.finish === "clay") {
      s +=
        '<path d="M78 176 q42 16 84 0" fill="none" stroke="' +
        pal.shade +
        '" stroke-width="2" opacity="0.55"/>';
      s += '<circle cx="86" cy="86" r="1.6" fill="' + pal.shade + '" opacity="0.5"/>';
      s += '<circle cx="156" cy="94" r="1.4" fill="' + pal.shade + '" opacity="0.45"/>';
      s += '<circle cx="146" cy="168" r="1.5" fill="' + pal.shade + '" opacity="0.45"/>';
    }
    if (cfg.finish === "matte") {
      s +=
        '<path d="' +
        body +
        '" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1"/>';
    }
    s += eyes(cfg, pal, p, 102, 116, 138, 7.2);
    s += '<ellipse cx="78" cy="136" rx="9" ry="5" fill="' + pal.accent + '" opacity="0.14"/>';
    s += '<ellipse cx="162" cy="136" rx="9" ry="5" fill="' + pal.accent + '" opacity="0.14"/>';
    if (p.tint > 0) {
      s += '<path d="' + body + '" fill="#E24A3B" opacity="' + round(p.tint * 0.3) + '"/>';
    }
    if (p.scan >= 0) {
      var sy = 44 + p.scan * 152;
      s +=
        '<rect x="42" y="' +
        round(sy) +
        '" width="156" height="16" fill="url(#g-' +
        id +
        '-scan)" opacity="0.55"/>';
    }
    s += "</g>";
    return s;
  }

  /* ------------------------------------------------------------------ *
   * State extras
   * ------------------------------------------------------------------ */

  function stateBack(cfg, pal, p, t) {
    var s = "";
    var i;
    if (p.state === "listening") {
      var ring = 96 + 6 * sin(t, 1.6);
      s +=
        '<circle cx="120" cy="120" r="' +
        round(ring) +
        '" fill="none" stroke="' +
        pal.accent +
        '" stroke-opacity="0.22" stroke-width="2"/>';
    }
    if (p.state === "working") {
      for (i = 0; i < 3; i++) {
        var rr = 92 + i * 8;
        var op = 0.12 + 0.1 * Math.abs(sin(t, 2.2 - i * 0.4));
        s +=
          '<circle cx="120" cy="120" r="' +
          rr +
          '" fill="none" stroke="' +
          pal.accent +
          '" stroke-opacity="' +
          round(op) +
          '" stroke-width="1.5"/>';
      }
    }
    if (p.state === "celebrating" || p.state === "done") {
      s +=
        '<circle cx="120" cy="120" r="' +
        round(100 + 8 * Math.abs(sin(t, 2.6))) +
        '" fill="none" stroke="' +
        pal.accent +
        '" stroke-opacity="0.18" stroke-width="2"/>';
    }
    return s;
  }

  function stateFront(cfg, pal, p, t) {
    var s = "";
    var i;
    if (p.state === "thinking") {
      for (i = 0; i < 3; i++) {
        var a = t * 1.5 + (i * Math.PI * 2) / 3;
        var x = 120 + Math.cos(a) * 100;
        var y = 120 + Math.sin(a) * 100 * 0.55 - 34;
        s +=
          '<circle cx="' +
          round(x) +
          '" cy="' +
          round(y) +
          '" r="' +
          round(3.4 + i * 0.4) +
          '" fill="' +
          pal.accent +
          '" opacity="' +
          round(0.35 + 0.3 * i) +
          '"/>';
      }
    }
    if (p.state === "sleeping") {
      for (i = 0; i < 3; i++) {
        var ph = (t * 0.4 + i * 0.33) % 1;
        var zx = 168 + ph * 18;
        var zy = 96 - ph * 46;
        var zo = Math.sin(ph * Math.PI) * 0.8;
        var zs = 0.8 + ph * 0.5;
        s +=
          '<g transform="translate(' +
          round(zx) +
          "," +
          round(zy) +
          ") scale(" +
          round(zs) +
          ')" opacity="' +
          round(zo) +
          '"><path d="M0 0 h11 l-11 11 h11" fill="none" stroke="' +
          pal.accent +
          '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
      }
    }
    if (p.state === "done") {
      for (i = 0; i < 4; i++) {
        var sp = 0.5 + 0.5 * sin(t, 3.4, i * 1.1);
        var sx = i % 2 === 0 ? 54 : 186;
        var sy = i < 2 ? 62 : 168;
        s += sparkle(sx, sy, 5 + sp * 5, 0.35 + sp * 0.55, pal.accent);
      }
    }
    if (p.state === "celebrating") {
      for (i = 0; i < 14; i++) {
        var seed = hash(i + 7);
        var speed = 0.35 + seed * 0.5;
        var ph2 = (t * speed + seed) % 1;
        var ang = seed * Math.PI * 2;
        var dist = 30 + ph2 * 120;
        var cxp = 120 + Math.cos(ang) * dist;
        var cyp = 120 + Math.sin(ang) * dist - ph2 * 40;
        var col = i % 3 === 0 ? pal.accent : i % 3 === 1 ? pal.body : "#FFFFFF";
        var size = 3 + seed * 3;
        s +=
          '<rect x="' +
          round(cxp) +
          '" y="' +
          round(cyp) +
          '" width="' +
          round(size) +
          '" height="' +
          round(size) +
          '" fill="' +
          col +
          '" opacity="' +
          round(1 - ph2 * 0.9) +
          '" transform="rotate(' +
          round(seed * 360 + t * 90) +
          " " +
          round(cxp) +
          " " +
          round(cyp) +
          ')"/>';
      }
    }
    if (p.state === "error") {
      s +=
        '<circle cx="120" cy="120" r="104" fill="none" stroke="#E24A3B" stroke-opacity="' +
        round(0.25 + p.tint * 0.4) +
        '" stroke-width="3"/>';
    }
    return s;
  }

  /* ------------------------------------------------------------------ *
   * Frame assembly: frameSVG(cfg, t) -> string
   * ------------------------------------------------------------------ */

  /* Deterministic id: the same config and time always produce the same
     markup, which is what lets a frame rendered for export match the one
     on screen. */
  function frameId(c, t) {
    var s =
      c.family +
      c.shape +
      c.color +
      c.eyes +
      c.finish +
      c.state +
      "|" +
      (c.progress == null ? "x" : c.progress) +
      "|" +
      Math.round(t * 1000);
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return "k" + h.toString(36);
  }

  function frameSVG(cfg, t, opts) {
    opts = opts || {};
    var c = normalise(cfg);
    var pal = palette(c.family, c.color);
    var p = poseFor(c.state, t, c.progress, opts.look);
    var id = frameId(c, t);
    var size = opts.size || 240;
    var bg = opts.background || "none";
    var s =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="' +
      size +
      '" height="' +
      size +
      '" role="img" aria-label="' +
      c.family +
      " mascot, " +
      c.state +
      '">';
    s += defs(c, pal, id);
    if (bg === "light") s += '<rect width="240" height="240" fill="#F7F4EE"/>';
    if (bg === "dark") s += '<rect width="240" height="240" fill="#0E1013"/>';
    s += stateBack(c, pal, p, t);
    if (c.family === "boring") s += drawBoring(c, pal, p, id);
    else s += drawBlob(c, pal, p, id);
    s += progressArc(p, pal, 106);
    s += stateFront(c, pal, p, t);
    s += "</svg>";
    return s;
  }

  /* ------------------------------------------------------------------ *
   * The web component
   * ------------------------------------------------------------------ */

  var ATTRS = ["family", "shape", "color", "eyes", "finish", "state", "progress", "background"];

  var HTMLElementBase = typeof HTMLElement !== "undefined" ? HTMLElement : class {};

  class Blobsmith extends HTMLElementBase {
    static get observedAttributes() {
      return ATTRS;
    }

    constructor() {
      super();
      this._root = this.attachShadow({ mode: "open" });
      this._host = document.createElement("div");
      this._host.style.cssText =
        "display:block;width:100%;height:100%;line-height:0;transform-origin:50% 85%";
      this._root.appendChild(this._host);
      this._raf = 0;
      this._t0 = 0;
      this._poke = -1e9;
      this._look = null;
    }

    connectedCallback() {
      if (!this._t0) this._t0 = performance.now();
      this._host.addEventListener("pointerdown", () => this.poke());
      this._loop();
    }

    disconnectedCallback() {
      if (this._raf) cancelAnimationFrame(this._raf);
      this._raf = 0;
    }

    attributeChangedCallback() {
      /* the render loop reads attributes every frame; nothing to rebuild */
    }

    getConfig() {
      return normalise({
        family: this.getAttribute("family") || DEFAULT_CONFIG.family,
        shape: this.getAttribute("shape") || DEFAULT_CONFIG.shape,
        color: this.getAttribute("color") || DEFAULT_CONFIG.color,
        eyes: this.getAttribute("eyes") || DEFAULT_CONFIG.eyes,
        finish: this.getAttribute("finish") || DEFAULT_CONFIG.finish,
        state: this.getAttribute("state") || "idle",
        progress: this.getAttribute("progress"),
      });
    }

    setConfig(cfg) {
      var c = normalise(Object.assign({}, this.getConfig(), cfg));
      this.setAttribute("family", c.family);
      this.setAttribute("shape", c.shape);
      this.setAttribute("color", c.color);
      this.setAttribute("eyes", c.eyes);
      this.setAttribute("finish", c.finish);
      if (cfg && cfg.state) this.setAttribute("state", c.state);
      if (cfg && "progress" in cfg) {
        if (c.progress == null) this.removeAttribute("progress");
        else this.setAttribute("progress", String(c.progress));
      }
      this.dispatchEvent(new CustomEvent("config", { detail: c, bubbles: true }));
    }

    setState(state) {
      var next = STATE_IDS.indexOf(state) >= 0 ? state : "idle";
      this.setAttribute("state", next);
      this.dispatchEvent(new CustomEvent("state", { detail: { state: next }, bubbles: true }));
    }

    setProgress(value) {
      if (value == null) this.removeAttribute("progress");
      else this.setAttribute("progress", String(clamp(Number(value) || 0, 0, 1)));
    }

    /* Hold the gaze at x,y in -1..1 (y up is negative). lookAt(null) releases it. */
    lookAt(x, y) {
      this._look = x == null || y == null ? null : { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
    }

    poke() {
      this._poke = performance.now();
      this.dispatchEvent(new CustomEvent("poke", { bubbles: true }));
    }

    _loop() {
      var self = this;
      this._raf = requestAnimationFrame(function () {
        self._loop();
        var t = (performance.now() - self._t0) / 1000;
        self._host.innerHTML = frameSVG(self.getConfig(), t, {
          size: 240,
          background: self.getAttribute("background") || "none",
          look: self._look,
        });
        var age = performance.now() - self._poke;
        var squish = age < 420 ? 1 - 0.12 * Math.sin((age / 420) * Math.PI) : 1;
        var stretch = age < 420 ? 1 + 0.08 * Math.sin((age / 420) * Math.PI) : 1;
        self._host.style.transform = "scale(" + round(squish) + "," + round(stretch) + ")";
      });
    }

    /* Still frame as an SVG string at time t (default: now). */
    toSVGString(size, t) {
      var time = typeof t === "number" ? t : (performance.now() - this._t0) / 1000;
      return frameSVG(this.getConfig(), time, { size: size || 512, background: "none" });
    }

    /* One frame on a canvas at the requested pixel size. */
    renderFrame(size, t, background) {
      var px = Math.max(16, Math.round(size || 512));
      var svg = frameSVG(this.getConfig(), typeof t === "number" ? t : 0, {
        size: px,
        background: background || "none",
      });
      return svgToCanvas(svg, px);
    }

    toPNGBlob(size, t) {
      return this.renderFrame(
        size || 512,
        typeof t === "number" ? t : (performance.now() - this._t0) / 1000,
      ).then(function (canvas) {
        return new Promise(function (resolve, reject) {
          canvas.toBlob(function (blob) {
            if (blob) resolve(blob);
            else reject(new Error("PNG encode failed"));
          }, "image/png");
        });
      });
    }
  }

  function svgToCanvas(svg, px) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.decoding = "sync";
      img.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = px;
        canvas.height = px;
        var ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, px, px);
        ctx.drawImage(img, 0, 0, px, px);
        resolve(canvas);
      };
      img.onerror = function () {
        reject(new Error("SVG frame failed to render"));
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  /* ------------------------------------------------------------------ *
   * Public surface
   * ------------------------------------------------------------------ */

  var api = {
    version: "1.0.0",
    states: STATES,
    families: FAMILIES,
    wired: wiredFamilies(),
    shapes: SHAPES,
    palettes: PALETTES,
    eyes: EYES,
    finishes: FINISHES,
    curated: CURATED,
    defaults: DEFAULT_CONFIG,
    frameSVG: frameSVG,
    svgToCanvas: svgToCanvas,
    normalise: normalise,
    familyById: familyById,
    palette: palette,
    Blobsmith: Blobsmith,
  };

  if (typeof customElements !== "undefined" && !customElements.get("blobsmith-mascot")) {
    customElements.define("blobsmith-mascot", Blobsmith);
  }

  root.Blobsmith = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
