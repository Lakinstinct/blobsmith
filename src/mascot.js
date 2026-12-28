/*!
 * kstudio-mascot 1.0.0 - offline mascot component and avatar maker
 * MIT (c) 2026 Lakshan / KStudio Labs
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
    ],
    lens: [
      { id: "graphite", body: "#2E333A", shade: "#1B1F24", accent: "#8FD3FF" },
      { id: "ink", body: "#1A1D22", shade: "#0D0F12", accent: "#F2C46B" },
      { id: "brass", body: "#B98A45", shade: "#8C652F", accent: "#FFF0C9" },
      { id: "teal", body: "#2C5F63", shade: "#1D4346", accent: "#9EF0E4" },
      { id: "cobalt", body: "#2E4F8F", shade: "#1E3668", accent: "#BFD8FF" },
      { id: "copper", body: "#9C5B3C", shade: "#743F27", accent: "#FFD9B0" },
      { id: "sand", body: "#C8B394", shade: "#A08B6E", accent: "#3A2E20" },
      { id: "olive", body: "#5C6338", shade: "#414627", accent: "#E8F0B8" },
      { id: "wine", body: "#5B2A38", shade: "#3D1A24", accent: "#FFC7D2" },
    ],
    lamp: [
      { id: "brass", body: "#C79A4F", shade: "#9A7332", accent: "#FFD98A" },
      { id: "copper", body: "#B26A45", shade: "#8A4C2E", accent: "#FFD3A8" },
      { id: "terracotta", body: "#C46F4F", shade: "#9A5138", accent: "#FFE0B8" },
      { id: "sand", body: "#D8C6A5", shade: "#B29F7C", accent: "#FFE9BE" },
      { id: "olive", body: "#6B7040", shade: "#4C502C", accent: "#FFF2B8" },
      { id: "ink", body: "#24262B", shade: "#141518", accent: "#FFC773" },
      { id: "rose", body: "#C88A86", shade: "#A46A66", accent: "#FFE3D2" },
    ],
  };

  var SHAPES = {
    blob: [
      { id: "mochi", label: "Mochi" },
      { id: "bean", label: "Bean" },
      { id: "pebble", label: "Pebble" },
      { id: "cloud", label: "Cloud" },
    ],
    lens: [
      { id: "prime", label: "Prime" },
      { id: "zoom", label: "Zoom" },
      { id: "macro", label: "Macro" },
    ],
    lamp: [
      { id: "diya", label: "Diya" },
      { id: "deepam", label: "Deepam" },
      { id: "vilakku", label: "Vilakku" },
    ],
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
    { family: "lens", shape: "prime", color: "graphite", eyes: "ring", finish: "gloss" },
    { family: "lens", shape: "zoom", color: "ink", eyes: "ring", finish: "matte" },
    { family: "lens", shape: "macro", color: "brass", eyes: "dot", finish: "gloss" },
    { family: "lens", shape: "prime", color: "teal", eyes: "ring", finish: "glass" },
    { family: "lens", shape: "zoom", color: "cobalt", eyes: "ring", finish: "gloss" },
    { family: "lens", shape: "macro", color: "copper", eyes: "dot", finish: "matte" },
    { family: "lens", shape: "prime", color: "sand", eyes: "capsule", finish: "clay" },
    { family: "lens", shape: "zoom", color: "olive", eyes: "ring", finish: "matte" },
    { family: "lens", shape: "macro", color: "wine", eyes: "dot", finish: "glass" },
    { family: "lamp", shape: "diya", color: "terracotta", eyes: "dot", finish: "clay" },
    { family: "lamp", shape: "deepam", color: "brass", eyes: "dot", finish: "gloss" },
    { family: "lamp", shape: "vilakku", color: "copper", eyes: "ring", finish: "gloss" },
    { family: "lamp", shape: "diya", color: "sand", eyes: "capsule", finish: "matte" },
    { family: "lamp", shape: "deepam", color: "olive", eyes: "dot", finish: "clay" },
    { family: "lamp", shape: "vilakku", color: "ink", eyes: "dot", finish: "gloss" },
    { family: "lamp", shape: "diya", color: "rose", eyes: "ring", finish: "glass" },
  ];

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
      flame: 1,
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
    p.flame = 1 + 0.08 * sin(t, 7.3) + 0.05 * sin(t, 11.7, 2);

    if (state === "listening") {
      p.eyeScale = 1.18;
      p.gazeY = -0.12 + 0.06 * sin(t, 0.9);
      p.breath = 1 + 0.03 * breathWave;
      p.glow = 0.45;
      p.flame = 1.06 + 0.05 * sin(t, 5.2);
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
      p.flame = 1.1 + 0.1 * sin(t, 9.1);
    } else if (state === "done") {
      p.dy = -7 * Math.abs(sin(t, 2.6));
      p.eyeScale = 1.1;
      p.glow = 0.75;
      p.flame = 1.2 + 0.1 * sin(t, 6);
    } else if (state === "error") {
      p.dx = 2.6 * sin(t, 34);
      p.tilt = 3 * sin(t, 21);
      p.eyeScale = 0.82;
      p.tint = 0.55 + 0.25 * sin(t, 8);
      p.flame = 0.7 + 0.25 * Math.abs(sin(t, 13));
      p.glow = 0.3;
    } else if (state === "sleeping") {
      p.blink = 1;
      p.breath = 1 + 0.035 * sin(t, 0.8);
      p.eyeScale = 0.9;
      p.dy = 1.5 * sin(t, 0.8);
      p.flame = 0.42 + 0.06 * sin(t, 2.4);
      p.glow = 0.22;
      p.sway = 0.8 * sin(t, 1.1);
    } else if (state === "celebrating") {
      p.spin = 9 * sin(t, 2.3);
      p.dy = -9 * Math.abs(sin(t, 3.1));
      p.eyeScale = 1.15;
      p.glow = 0.9;
      p.flame = 1.28 + 0.12 * sin(t, 10);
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

  function flame(cx, cy, scale, sway, pal, opacity) {
    var g =
      '<g transform="translate(' +
      round(cx) +
      "," +
      round(cy) +
      ") rotate(" +
      round(sway) +
      ") scale(" +
      round(scale) +
      ')">';
    g +=
      '<path d="M0 -46 C11 -28 16 -15 9 -4 C5 4 -5 4 -9 -4 C-16 -15 -11 -28 0 -46 Z" fill="' +
      pal.accent +
      '" opacity="' +
      round(opacity == null ? 1 : opacity) +
      '"/>';
    g +=
      '<path d="M0 -30 C6 -19 8 -11 4 -5 C2 -1 -2 -1 -4 -5 C-8 -11 -6 -19 0 -30 Z" fill="#FFFFFF" opacity="0.7"/>';
    g += "</g>";
    return g;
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
   * Family: lens (KStudio)
   * ------------------------------------------------------------------ */

  function drawLens(cfg, pal, p, id) {
    var s = "";
    var barrel;
    if (cfg.shape === "zoom") {
      barrel =
        '<rect x="54" y="30" width="132" height="180" rx="62" fill="url(#g-' +
        id +
        '-body)" stroke="' +
        pal.shade +
        '" stroke-width="3"/>';
    } else if (cfg.shape === "macro") {
      barrel =
        '<ellipse cx="120" cy="120" rx="94" ry="70" fill="url(#g-' +
        id +
        '-body)" stroke="' +
        pal.shade +
        '" stroke-width="3"/>';
    } else {
      barrel =
        '<circle cx="120" cy="120" r="86" fill="url(#g-' +
        id +
        '-body)" stroke="' +
        pal.shade +
        '" stroke-width="3"/>';
    }
    s +=
      '<ellipse cx="120" cy="' +
      round(206 + p.dy) +
      '" rx="54" ry="7" fill="' +
      pal.shade +
      '" opacity="0.25"/>';
    s +=
      '<g transform="translate(' +
      round(120 + p.dx) +
      "," +
      round(120 + p.dy) +
      ") rotate(" +
      round(p.tilt + p.spin) +
      ") scale(" +
      round(p.breath) +
      ') translate(-120,-120)">';
    s += barrel;
    /* knurled grip ticks */
    var i;
    for (i = 0; i < 24; i++) {
      var a = (i / 24) * Math.PI * 2;
      var r1 = 78;
      var r2 = 84;
      s +=
        '<line x1="' +
        round(120 + Math.cos(a) * r1) +
        '" y1="' +
        round(120 + Math.sin(a) * r1) +
        '" x2="' +
        round(120 + Math.cos(a) * r2) +
        '" y2="' +
        round(120 + Math.sin(a) * r2) +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2" opacity="0.7"/>';
    }
    /* focus ring */
    s +=
      '<circle cx="120" cy="120" r="70" fill="none" stroke="' +
      pal.shade +
      '" stroke-width="7" opacity="0.85"/>';
    s +=
      '<circle cx="120" cy="120" r="70" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>';
    /* front element */
    s += '<circle cx="120" cy="120" r="58" fill="url(#g-' + id + '-glass)"/>';
    /* aperture blades: six wedges rotating with the state */
    var blades = 6;
    var open = 0.42 + 0.28 * (1 - Math.abs(p.aperture - 0.5) * 2);
    var rot = p.aperture * 26 - 13;
    for (i = 0; i < blades; i++) {
      var b = (i / blades) * Math.PI * 2 + (rot * Math.PI) / 180;
      var x1 = 120 + Math.cos(b) * 56;
      var y1 = 120 + Math.sin(b) * 56;
      var x2 = 120 + Math.cos(b + Math.PI / 3) * 56;
      var y2 = 120 + Math.sin(b + Math.PI / 3) * 56;
      var xi = 120 + Math.cos(b + Math.PI / 3) * 56 * (1 - open);
      var yi = 120 + Math.sin(b + Math.PI / 3) * 56 * (1 - open);
      s +=
        '<path d="M' +
        round(x1) +
        " " +
        round(y1) +
        " L" +
        round(x2) +
        " " +
        round(y2) +
        " L" +
        round(xi) +
        " " +
        round(yi) +
        ' Z" fill="' +
        pal.shade +
        '" opacity="0.55"/>';
    }
    s += '<circle cx="120" cy="120" r="34" fill="' + pal.shade + '" opacity="0.55"/>';
    /* face on the glass */
    s += eyes(cfg, pal, p, 104, 118, 136, 6.6);
    s +=
      '<ellipse cx="84" cy="84" rx="16" ry="9" fill="#ffffff" opacity="0.42" transform="rotate(-28 84 84)"/>';
    s += '<circle cx="150" cy="152" r="4" fill="#ffffff" opacity="0.35"/>';
    if (cfg.finish === "matte") {
      s += '<circle cx="120" cy="120" r="86" fill="#ffffff" opacity="0.03"/>';
    }
    if (p.tint > 0) {
      s +=
        '<circle cx="120" cy="120" r="86" fill="#E24A3B" opacity="' + round(p.tint * 0.28) + '"/>';
    }
    if (p.scan >= 0) {
      var sy = 34 + p.scan * 172;
      s +=
        '<rect x="40" y="' +
        round(sy) +
        '" width="160" height="14" fill="url(#g-' +
        id +
        '-scan)" opacity="0.6"/>';
    }
    s += "</g>";
    return s;
  }

  /* ------------------------------------------------------------------ *
   * Family: lamp (temple work)
   * ------------------------------------------------------------------ */

  function drawLamp(cfg, pal, p, id) {
    var s = "";
    var glowY = cfg.shape === "diya" ? 128 : 74;
    s +=
      '<circle cx="120" cy="' +
      round(glowY + p.dy) +
      '" r="70" fill="url(#g-' +
      id +
      '-glow)" opacity="' +
      round(0.55 + p.glow * 0.4) +
      '"/>';
    s += '<ellipse cx="120" cy="206" rx="56" ry="7" fill="' + pal.shade + '" opacity="0.25"/>';
    s +=
      '<g transform="translate(' +
      round(120 + p.dx) +
      "," +
      round(p.dy) +
      ") rotate(" +
      round(p.tilt + p.spin * 0.6) +
      ") scale(" +
      round(p.breath) +
      ') translate(-120,0)">';
    if (cfg.shape === "deepam") {
      s +=
        '<path d="M84 206 L156 206 L146 190 L94 190 Z" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s +=
        '<rect x="113" y="132" width="14" height="60" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2"/>';
      s +=
        '<ellipse cx="120" cy="132" rx="52" ry="13" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s +=
        '<path d="M68 132 C68 158 92 168 120 168 C148 168 172 158 172 132 Z" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s += '<ellipse cx="120" cy="132" rx="52" ry="13" fill="' + pal.shade + '" opacity="0.35"/>';
      s += flame(120, 132, p.flame, p.sway, pal, 1);
      s += eyes(cfg, pal, p, 100, 146, 140, 5.4);
    } else if (cfg.shape === "vilakku") {
      s +=
        '<path d="M78 206 L162 206 L150 192 L90 192 Z" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s +=
        '<ellipse cx="120" cy="176" rx="42" ry="10" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s +=
        '<rect x="115" y="150" width="10" height="28" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2"/>';
      s +=
        '<ellipse cx="120" cy="148" rx="34" ry="9" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s +=
        '<path d="M92 148 C92 168 106 176 120 176 C134 176 148 168 148 148 Z" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s += flame(120, 148, p.flame * 0.86, p.sway, pal, 1);
      s += eyes(cfg, pal, p, 106, 158, 134, 4.6);
      s += '<circle cx="86" cy="176" r="4" fill="' + pal.accent + '" opacity="0.8"/>';
      s += '<circle cx="154" cy="176" r="4" fill="' + pal.accent + '" opacity="0.8"/>';
    } else {
      s +=
        '<path d="M62 150 C62 188 90 200 120 200 C150 200 178 188 178 150 Z" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s +=
        '<ellipse cx="120" cy="150" rx="58" ry="14" fill="' +
        pal.body +
        '" stroke="' +
        pal.shade +
        '" stroke-width="2.5"/>';
      s += '<ellipse cx="120" cy="150" rx="46" ry="10" fill="' + pal.shade + '" opacity="0.3"/>';
      s += flame(120, 148, p.flame * 0.92, p.sway, pal, 1);
      s += eyes(cfg, pal, p, 100, 168, 140, 5.6);
    }
    if (cfg.finish === "gloss") {
      s +=
        '<ellipse cx="92" cy="170" rx="14" ry="6" fill="#ffffff" opacity="0.25" transform="rotate(-12 92 170)"/>';
    }
    if (cfg.finish === "clay") {
      s +=
        '<path d="M76 190 q44 12 88 0" fill="none" stroke="' +
        pal.shade +
        '" stroke-width="2" opacity="0.5"/>';
    }
    if (cfg.finish === "glass") {
      s +=
        '<path d="M62 150 C62 188 90 200 120 200" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2"/>';
    }
    if (p.tint > 0) {
      s +=
        '<circle cx="120" cy="160" r="64" fill="#E24A3B" opacity="' + round(p.tint * 0.22) + '"/>';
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
    if (c.family === "lens") s += drawLens(c, pal, p, id);
    else if (c.family === "lamp") s += drawLamp(c, pal, p, id);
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

  class KStudioMascot extends HTMLElementBase {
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
    families: [
      { id: "blob", label: "Blob", hint: "neutral default" },
      { id: "lens", label: "Lens", hint: "KStudio" },
      { id: "lamp", label: "Lamp", hint: "temple" },
    ],
    shapes: SHAPES,
    palettes: PALETTES,
    eyes: EYES,
    finishes: FINISHES,
    curated: CURATED,
    defaults: DEFAULT_CONFIG,
    frameSVG: frameSVG,
    svgToCanvas: svgToCanvas,
    normalise: normalise,
    palette: palette,
    KStudioMascot: KStudioMascot,
  };

  if (typeof customElements !== "undefined" && !customElements.get("kstudio-mascot")) {
    customElements.define("kstudio-mascot", KStudioMascot);
  }

  root.KStudioMascot = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
