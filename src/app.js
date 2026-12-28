/*!
 * blobsmith maker - page logic
 * MIT (c) 2026 Lakshan / Blobsmith contributors
 */
(function () {
  "use strict";

  var api = window.Blobsmith;
  var KGif = window.KGif;
  var mascot = document.getElementById("mascot");
  var stage = document.getElementById("stage");
  var statusEl = document.getElementById("status");
  var gallery = document.getElementById("gallery");
  var shareInput = document.getElementById("share-input");
  var embedEl = document.getElementById("embed");
  var progressInput = document.getElementById("progress");
  var progressOut = document.getElementById("progress-out");
  var stageLabel = document.getElementById("stage-label");

  var cfg = api.normalise(Object.assign({}, api.defaults, readHash()));
  var stageBg = readHash().bg || "dark";
  var progressOn = cfg.progress != null;
  var shots = [];

  /* ---------------------------------------------------------------- *
   * URL hash: the design is the link
   * ---------------------------------------------------------------- */

  function readHash() {
    var out = {};
    var raw = location.hash.replace(/^#/, "");
    if (!raw) return out;
    new URLSearchParams(raw).forEach(function (value, key) {
      if (key === "f") out.family = value;
      else if (key === "s") out.shape = value;
      else if (key === "c") out.color = value;
      else if (key === "e") out.eyes = value;
      else if (key === "k") out.finish = value;
      else if (key === "st") out.state = value;
      else if (key === "p") out.progress = Number(value) / 100;
      else if (key === "bg") out.bg = value;
    });
    return out;
  }

  function hashFor(c, bg) {
    var params = new URLSearchParams();
    params.set("f", c.family);
    params.set("s", c.shape);
    params.set("c", c.color);
    params.set("e", c.eyes);
    params.set("k", c.finish);
    params.set("st", c.state);
    if (c.progress != null) params.set("p", String(Math.round(c.progress * 100)));
    if (bg && bg !== "dark") params.set("bg", bg);
    return "#" + params.toString();
  }

  function writeHash() {
    var hash = hashFor(cfg, stageBg);
    if (location.hash !== hash) history.replaceState(null, "", hash);
    shareInput.value = location.origin + location.pathname + hash;
  }

  /* ---------------------------------------------------------------- *
   * Controls
   * ---------------------------------------------------------------- */

  function button(label, pressed, onPick, sub) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-pressed", pressed ? "true" : "false");
    b.textContent = label;
    if (sub) {
      var small = document.createElement("small");
      small.textContent = sub;
      b.appendChild(small);
    }
    b.addEventListener("click", onPick);
    return b;
  }

  function renderFamilies() {
    var host = document.getElementById("family-tabs");
    host.textContent = "";
    api.wired.forEach(function (f) {
      host.appendChild(
        button(f.label, cfg.family === f.id, function () {
          var ids = api.shapes[f.id].map(function (s) {
            return s.id;
          });
          cfg.family = f.id;
          if (ids.indexOf(cfg.shape) < 0) cfg.shape = ids[0];
          var pal = api.palettes[f.id].map(function (p) {
            return p.id;
          });
          if (pal.indexOf(cfg.color) < 0) cfg.color = pal[0];
          renderAll();
        }),
      );
    });
  }

  function renderShapes() {
    var host = document.getElementById("shapes");
    host.textContent = "";
    api.shapes[cfg.family].forEach(function (s) {
      host.appendChild(
        button(s.label, cfg.shape === s.id, function () {
          cfg.shape = s.id;
          renderAll();
        }),
      );
    });
  }

  function renderColours() {
    var host = document.getElementById("swatches");
    host.textContent = "";
    api.palettes[cfg.family].forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.title = p.id;
      b.setAttribute("aria-label", p.id);
      b.setAttribute("aria-pressed", cfg.color === p.id ? "true" : "false");
      b.style.background = p.shade;
      var inner = document.createElement("span");
      inner.style.background = "linear-gradient(140deg," + p.body + "," + p.accent + ")";
      b.appendChild(inner);
      b.addEventListener("click", function () {
        cfg.color = p.id;
        renderAll();
      });
      host.appendChild(b);
    });
  }

  function renderEyes() {
    var host = document.getElementById("eyes");
    host.textContent = "";
    api.eyes.forEach(function (id) {
      host.appendChild(
        button(id, cfg.eyes === id, function () {
          cfg.eyes = id;
          renderAll();
        }),
      );
    });
  }

  function renderFinishes() {
    var host = document.getElementById("finishes");
    host.textContent = "";
    api.finishes.forEach(function (id) {
      host.appendChild(
        button(id, cfg.finish === id, function () {
          cfg.finish = id;
          renderAll();
        }),
      );
    });
  }

  function renderStates() {
    var host = document.getElementById("states");
    host.textContent = "";
    api.states.forEach(function (s) {
      host.appendChild(
        button(
          s.label,
          cfg.state === s.id,
          function () {
            cfg.state = s.id;
            renderAll();
          },
          s.hint,
        ),
      );
    });
    var notes = document.getElementById("state-notes");
    notes.textContent = "";
    api.states.forEach(function (s) {
      var line = document.createElement("div");
      line.style.margin = "0 0 6px";
      var strong = document.createElement("b");
      strong.style.color = "var(--ink)";
      strong.textContent = s.label + " - ";
      line.appendChild(strong);
      line.appendChild(document.createTextNode(s.hint));
      notes.appendChild(line);
    });
  }

  function applyConfig() {
    mascot.setAttribute("family", cfg.family);
    mascot.setAttribute("shape", cfg.shape);
    mascot.setAttribute("color", cfg.color);
    mascot.setAttribute("eyes", cfg.eyes);
    mascot.setAttribute("finish", cfg.finish);
    mascot.setAttribute("state", cfg.state);
    mascot.setAttribute("background", stageBg === "none" ? "none" : stageBg);
    if (progressOn)
      mascot.setAttribute("progress", String(cfg.progress == null ? 0 : cfg.progress));
    else mascot.removeAttribute("progress");
    stage.dataset.bg = stageBg;
    progressInput.value = String(Math.round((cfg.progress == null ? 0 : cfg.progress) * 100));
    progressOut.textContent = progressOn ? Math.round((cfg.progress || 0) * 100) + "%" : "off";
    var familyLabel = "Blob";
    api.wired.forEach(function (f) {
      if (f.id === cfg.family) familyLabel = f.label;
    });
    stageLabel.innerHTML =
      "<b>" +
      familyLabel +
      "</b> / " +
      cfg.shape +
      " / " +
      cfg.state +
      (progressOn ? " / " + Math.round((cfg.progress || 0) * 100) + "%" : "");
    embedEl.textContent =
      '<blobsmith-mascot family="' +
      cfg.family +
      '" shape="' +
      cfg.shape +
      '" color="' +
      cfg.color +
      '" eyes="' +
      cfg.eyes +
      '" finish="' +
      cfg.finish +
      '" state="' +
      cfg.state +
      '"></blobsmith-mascot>';
    writeHash();
  }

  function renderPending() {
    var host = document.getElementById("pending");
    if (!host) return;
    host.textContent = "";
    api.families.forEach(function (f) {
      if (f.status === "wired") return;
      var row = document.createElement("div");
      row.className = "pending-row";
      var title = document.createElement("b");
      title.textContent = f.label + " - " + f.credit;
      var licence = document.createElement("span");
      licence.className = "pending-meta";
      licence.textContent = "Licence: " + f.licence;
      var reason = document.createElement("span");
      reason.className = "pending-meta";
      reason.textContent = f.reason;
      row.appendChild(title);
      row.appendChild(licence);
      row.appendChild(reason);
      host.appendChild(row);
    });
  }

  function renderAll() {
    cfg = api.normalise(cfg);
    renderFamilies();
    renderShapes();
    renderColours();
    renderEyes();
    renderFinishes();
    renderStates();
    renderPending();
    applyConfig();
  }

  /* ---------------------------------------------------------------- *
   * Export
   * ---------------------------------------------------------------- */

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "status" + (kind ? " " + kind : "");
  }

  function stamp() {
    var d = new Date();
    var pad = function (n) {
      return String(n).padStart(2, "0");
    };
    return (
      d.getFullYear() +
      pad(d.getMonth() + 1) +
      pad(d.getDate()) +
      "-" +
      pad(d.getHours()) +
      pad(d.getMinutes()) +
      pad(d.getSeconds())
    );
  }

  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return url;
  }

  function addShot(kind, name, url, kb) {
    var shot = document.createElement("div");
    shot.className = "shot";
    var thumb = document.createElement("div");
    thumb.className = "thumb";
    var media;
    if (kind === "webm") {
      media = document.createElement("video");
      media.src = url;
      media.muted = true;
      media.loop = true;
      media.autoplay = true;
      media.playsInline = true;
    } else {
      media = document.createElement("img");
      media.src = url;
      media.alt = kind.toUpperCase() + " export preview";
    }
    thumb.appendChild(media);
    var label = document.createElement("b");
    label.textContent = kind.toUpperCase() + " - " + kb + " KB";
    shot.appendChild(thumb);
    shot.appendChild(label);
    gallery.prepend(shot);
    shots.unshift(url);
    while (shots.length > 6) {
      var old = shots.pop();
      var last = gallery.lastElementChild;
      if (last) last.remove();
      URL.revokeObjectURL(old);
    }
  }

  function exportSvg() {
    var size = Number(document.getElementById("size").value);
    var svg = mascot.toSVGString(size);
    var blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    var name = "blobsmith-" + cfg.family + "-" + cfg.shape + "-" + stamp() + ".svg";
    download(blob, name);
    addShot(
      "svg",
      name,
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
      Math.round(blob.size / 1024),
    );
    setStatus("SVG written: " + name + " (" + Math.round(blob.size / 1024) + " KB).", "ok");
  }

  function exportPng() {
    var size = Number(document.getElementById("size").value);
    setStatus("Rendering PNG at " + size + " px...");
    mascot
      .toPNGBlob(size)
      .then(function (blob) {
        var name = "blobsmith-" + cfg.family + "-" + cfg.shape + "-" + stamp() + ".png";
        var url = download(blob, name);
        addShot("png", name, url, Math.round(blob.size / 1024));
        setStatus(
          "PNG written: " + name + " (" + Math.round(blob.size / 1024) + " KB, transparent).",
          "ok",
        );
      })
      .catch(function (err) {
        setStatus("PNG failed: " + err.message, "err");
      });
  }

  function exportGif() {
    var px = 320;
    var fps = 12.5;
    var total = 40;
    var list = [];
    setStatus("GIF: rendering frame 1 of " + total + "...");
    var chain = Promise.resolve();
    for (var i = 0; i < total; i++) {
      (function (index) {
        chain = chain.then(function () {
          return mascot.renderFrame(px, index / fps, "none").then(function (canvas) {
            list.push(canvas.getContext("2d").getImageData(0, 0, px, px).data);
            if (index % 8 === 0)
              setStatus("GIF: rendering frame " + (index + 1) + " of " + total + "...");
          });
        });
      })(i);
    }
    chain
      .then(function () {
        setStatus("GIF: encoding " + total + " frames...");
        var bytes = KGif.encode({ width: px, height: px, frames: list, delayMs: 1000 / fps });
        var blob = new Blob([bytes], { type: "image/gif" });
        var name = "blobsmith-" + cfg.family + "-" + cfg.shape + "-" + stamp() + ".gif";
        var url = download(blob, name);
        addShot("gif", name, url, Math.round(blob.size / 1024));
        setStatus(
          "GIF written: " + name + " (" + Math.round(blob.size / 1024) + " KB, 3.2 s loop).",
          "ok",
        );
      })
      .catch(function (err) {
        setStatus("GIF failed: " + err.message, "err");
      });
  }

  function exportWebm() {
    if (typeof MediaRecorder === "undefined") {
      setStatus("WebM failed: this browser has no MediaRecorder.", "err");
      return;
    }
    var px = 400;
    var fps = 24;
    var total = 58;
    var bg = stageBg === "none" ? "dark" : stageBg;
    var mimes = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    var mime = "";
    for (var m = 0; m < mimes.length; m++)
      if (MediaRecorder.isTypeSupported(mimes[m])) mime = mimes[m];
    if (!mime) {
      setStatus("WebM failed: this browser cannot record WebM.", "err");
      return;
    }
    setStatus("WebM: rendering " + total + " frames...");
    var frames = [];
    var chain = Promise.resolve();
    for (var i = 0; i < total; i++) {
      (function (index) {
        chain = chain.then(function () {
          return mascot.renderFrame(px, index / fps, bg).then(function (canvas) {
            frames.push(canvas);
            if (index % 12 === 0)
              setStatus("WebM: rendering frame " + (index + 1) + " of " + total + "...");
          });
        });
      })(i);
    }
    chain
      .then(function () {
        setStatus("WebM: recording...");
        var out = document.createElement("canvas");
        out.width = px;
        out.height = px;
        var ctx = out.getContext("2d");
        var stream = out.captureStream(fps);
        var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4000000 });
        var chunks = [];
        rec.ondataavailable = function (e) {
          if (e.data && e.data.size) chunks.push(e.data);
        };
        var stopped = new Promise(function (resolve) {
          rec.onstop = resolve;
        });
        rec.start();
        return new Promise(function (resolve) {
          var index = 0;
          var step = function () {
            ctx.clearRect(0, 0, px, px);
            ctx.drawImage(frames[index], 0, 0);
            index++;
            if (index >= total) {
              setTimeout(resolve, 150);
              return;
            }
            setTimeout(step, 1000 / fps);
          };
          step();
        })
          .then(function () {
            rec.stop();
            return stopped;
          })
          .then(function () {
            var blob = new Blob(chunks, { type: "video/webm" });
            var name = "blobsmith-" + cfg.family + "-" + cfg.shape + "-" + stamp() + ".webm";
            var url = download(blob, name);
            addShot("webm", name, url, Math.round(blob.size / 1024));
            setStatus(
              "WebM written: " + name + " (" + Math.round(blob.size / 1024) + " KB).",
              "ok",
            );
          });
      })
      .catch(function (err) {
        setStatus("WebM failed: " + err.message, "err");
      });
  }

  /* ---------------------------------------------------------------- *
   * Randomize with taste: only curated pairs
   * ---------------------------------------------------------------- */

  function randomize() {
    var pool = api.curated.filter(function (c) {
      return !(
        c.family === cfg.family &&
        c.shape === cfg.shape &&
        c.color === cfg.color &&
        c.eyes === cfg.eyes &&
        c.finish === cfg.finish
      );
    });
    var pick = pool[Math.floor(Math.random() * pool.length)];
    Object.assign(cfg, pick);
    renderAll();
    mascot.poke();
  }

  /* ---------------------------------------------------------------- *
   * Simulate a job from code, the way a lab drives the mascot
   * ---------------------------------------------------------------- */

  function sleep(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  function simulate() {
    var btn = document.getElementById("simulate");
    btn.disabled = true;
    cfg.state = "listening";
    progressOn = false;
    applyConfig();
    renderStates();
    sleep(700)
      .then(function () {
        cfg.state = "thinking";
        applyConfig();
        renderStates();
        return sleep(900);
      })
      .then(function () {
        cfg.state = "working";
        progressOn = true;
        cfg.progress = 0;
        applyConfig();
        renderStates();
        var step = function (value) {
          if (value > 1) return Promise.resolve();
          cfg.progress = value;
          mascot.setProgress(value);
          progressInput.value = String(Math.round(value * 100));
          progressOut.textContent = Math.round(value * 100) + "%";
          return sleep(55).then(function () {
            return step(value + 0.02);
          });
        };
        return step(0);
      })
      .then(function () {
        cfg.state = "done";
        cfg.progress = 1;
        applyConfig();
        renderStates();
        return sleep(1400);
      })
      .then(function () {
        btn.disabled = false;
      });
  }

  /* ---------------------------------------------------------------- *
   * Wiring
   * ---------------------------------------------------------------- */

  function setStageBg(bg) {
    stageBg = bg;
    document.querySelectorAll("#stage-bg button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.bg === bg ? "true" : "false");
    });
    applyConfig();
  }

  document.querySelectorAll("#stage-bg button").forEach(function (b) {
    b.addEventListener("click", function () {
      setStageBg(b.dataset.bg);
    });
  });

  progressInput.addEventListener("input", function () {
    progressOn = true;
    cfg.progress = Number(progressInput.value) / 100;
    applyConfig();
  });

  document.getElementById("randomize").addEventListener("click", randomize);
  document.getElementById("reset").addEventListener("click", function () {
    cfg = api.normalise(Object.assign({}, api.defaults, { state: cfg.state }));
    progressOn = false;
    cfg.progress = null;
    renderAll();
  });
  document.getElementById("simulate").addEventListener("click", simulate);
  document.getElementById("exp-svg").addEventListener("click", exportSvg);
  document.getElementById("exp-png").addEventListener("click", exportPng);
  document.getElementById("exp-gif").addEventListener("click", exportGif);
  document.getElementById("exp-webm").addEventListener("click", exportWebm);

  document.getElementById("copy-link").addEventListener("click", function () {
    navigator.clipboard
      .writeText(shareInput.value)
      .then(function () {
        setStatus("Share link copied.", "ok");
      })
      .catch(function () {
        shareInput.select();
        setStatus("Select the link and copy it.", "");
      });
  });

  document.getElementById("copy-embed").addEventListener("click", function () {
    var close = "<" + "/script>";
    var code =
      embedEl.textContent + '\n<script src="' + location.origin + '/mascot/mascot.js">' + close;
    navigator.clipboard
      .writeText(code)
      .then(function () {
        setStatus("Embed code copied.", "ok");
      })
      .catch(function () {
        setStatus("Copy refused by the browser; select the code above.", "");
      });
  });

  document.getElementById("copy-js").addEventListener("click", function () {
    var code =
      "const m = document.querySelector('blobsmith-mascot');\n" +
      "m.setState('working');\n" +
      "m.setProgress(0.42);\n" +
      'm.addEventListener("poke", () => m.setState("celebrating"));';
    navigator.clipboard
      .writeText(code)
      .then(function () {
        setStatus("Snippet copied.", "ok");
      })
      .catch(function () {
        setStatus("Copy refused by the browser.", "");
      });
  });

  stage.addEventListener("pointermove", function (event) {
    var rect = mascot.getBoundingClientRect();
    var x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    var y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    mascot.lookAt(x, y);
  });
  stage.addEventListener("pointerleave", function () {
    mascot.lookAt(null);
  });

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("blobsmith-theme", next);
    } catch {
      /* private mode: the toggle still works for this visit */
    }
  });

  window.addEventListener("hashchange", function () {
    var next = api.normalise(Object.assign({}, api.defaults, readHash()));
    cfg = next;
    progressOn = next.progress != null;
    renderAll();
  });

  try {
    var saved = localStorage.getItem("blobsmith-theme");
    if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
  } catch {
    /* ignore */
  }

  if (cfg.progress != null) progressOn = true;
  renderAll();
  setStageBg(stageBg);
})();
