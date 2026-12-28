/*!
 * kgif 1.0.0 - a small GIF89a encoder (LZW + palette), MIT (c) 2026 Blobsmith contributors
 * Written for blobsmith so GIF export works offline with no dependencies.
 */
(function (root) {
  "use strict";

  function lzwEncode(indices, minCodeSize) {
    var clear = 1 << minCodeSize;
    var eoi = clear + 1;
    var dict = new Map();
    var codeSize = minCodeSize + 1;
    var next = eoi + 1;
    var out = [];
    var cur = 0;
    var bits = 0;

    function emit(code) {
      cur |= code << bits;
      bits += codeSize;
      while (bits >= 8) {
        out.push(cur & 0xff);
        cur >>= 8;
        bits -= 8;
      }
    }

    emit(clear);
    var prefix = indices[0];
    for (var i = 1; i < indices.length; i++) {
      var k = indices[i];
      var key = prefix * 4096 + k;
      var found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
        continue;
      }
      emit(prefix);
      if (next < 4096) {
        dict.set(key, next);
        next++;
        if (next > 1 << codeSize && codeSize < 12) codeSize++;
      } else {
        emit(clear);
        dict.clear();
        next = eoi + 1;
        codeSize = minCodeSize + 1;
      }
      prefix = k;
    }
    emit(prefix);
    emit(eoi);
    if (bits > 0) out.push(cur & 0xff);
    return out;
  }

  /* Build a 255-colour palette from all frames plus one transparent slot. */
  function buildPalette(frames) {
    var hist = new Map();
    var f, i, r, g, b, key, entry;
    for (f = 0; f < frames.length; f++) {
      var px = frames[f];
      for (i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 128) continue;
        r = px[i];
        g = px[i + 1];
        b = px[i + 2];
        key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        entry = hist.get(key);
        if (entry) {
          entry.n++;
          entry.r += r;
          entry.g += g;
          entry.b += b;
        } else {
          hist.set(key, { n: 1, r: r, g: g, b: b, key: key });
        }
      }
    }
    var list = Array.from(hist.values()).sort(function (a, c) {
      return c.n - a.n;
    });
    var colors = [{ r: 0, g: 0, b: 0, key: -1 }];
    for (i = 0; i < list.length && colors.length < 256; i++) {
      entry = list[i];
      colors.push({
        r: Math.round(entry.r / entry.n),
        g: Math.round(entry.g / entry.n),
        b: Math.round(entry.b / entry.n),
        key: entry.key,
      });
    }
    while (colors.length < 256) colors.push({ r: 0, g: 0, b: 0, key: -1 });
    var lookup = new Map();
    for (i = 1; i < colors.length; i++)
      if (colors[i].key >= 0 && !lookup.has(colors[i].key)) lookup.set(colors[i].key, i);
    return { colors: colors, lookup: lookup };
  }

  function nearest(pal, r, g, b) {
    var best = 1;
    var bestD = Infinity;
    for (var i = 1; i < 256; i++) {
      var c = pal.colors[i];
      var dr = c.r - r;
      var dg = c.g - g;
      var db = c.b - b;
      var d = dr * dr + dg * dg + db * db;
      if (d < bestD) {
        bestD = d;
        best = i;
        if (d === 0) break;
      }
    }
    return best;
  }

  function mapFrame(px, pal, cache) {
    var out = new Uint8Array(px.length / 4);
    for (var i = 0, j = 0; i < px.length; i += 4, j++) {
      if (px[i + 3] < 128) {
        out[j] = 0;
        continue;
      }
      var r = px[i];
      var g = px[i + 1];
      var b = px[i + 2];
      var key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      var hit = cache.get(key);
      if (hit === undefined) {
        hit = pal.lookup.get(key);
        if (hit === undefined) hit = nearest(pal, r, g, b);
        cache.set(key, hit);
      }
      out[j] = hit;
    }
    return out;
  }

  function encode(opts) {
    var width = opts.width;
    var height = opts.height;
    var frames = opts.frames;
    var delay = Math.max(2, Math.round((opts.delayMs || 66) / 10));
    var loop = opts.loop === false ? 0 : opts.loop || 0;
    var bytes = [];
    function byte(v) {
      bytes.push(v & 0xff);
    }
    function word(v) {
      byte(v & 0xff);
      byte((v >> 8) & 0xff);
    }
    "GIF89a".split("").forEach(function (ch) {
      byte(ch.charCodeAt(0));
    });
    word(width);
    word(height);
    byte(0xf7); /* global table, 256 entries, 8-bit colour resolution */
    byte(0);
    byte(0);
    var pal = buildPalette(frames);
    var i;
    for (i = 0; i < 256; i++) {
      byte(pal.colors[i].r);
      byte(pal.colors[i].g);
      byte(pal.colors[i].b);
    }
    /* looping application extension */
    byte(0x21);
    byte(0xff);
    byte(11);
    "NETSCAPE2.0".split("").forEach(function (ch) {
      byte(ch.charCodeAt(0));
    });
    byte(3);
    byte(1);
    word(loop);
    byte(0);
    var cache = new Map();
    for (var f = 0; f < frames.length; f++) {
      /* graphic control: disposal 2 (restore background), transparent index 0 */
      byte(0x21);
      byte(0xf9);
      byte(4);
      byte(0x09);
      word(delay);
      byte(0);
      byte(0);
      /* image descriptor */
      byte(0x2c);
      word(0);
      word(0);
      word(width);
      word(height);
      byte(0);
      var indices = mapFrame(frames[f], pal, cache);
      byte(8);
      var data = lzwEncode(indices, 8);
      for (i = 0; i < data.length; i += 255) {
        var chunk = data.slice(i, i + 255);
        byte(chunk.length);
        for (var c = 0; c < chunk.length; c++) byte(chunk[c]);
      }
      byte(0);
    }
    byte(0x3b);
    return new Uint8Array(bytes);
  }

  var api = {
    encode: encode,
    buildPalette: buildPalette,
    lzwEncode: lzwEncode,
    mapFrame: mapFrame,
  };
  root.KGif = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
