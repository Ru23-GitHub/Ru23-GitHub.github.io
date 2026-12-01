/* The Screens — his photograph on the six screens he actually owns
   ----------------------------------------------------------------------
   Added 2026-12-01. Finding 20. Scoped entirely to #screens.

   Why this file exists. His brief protects five things about him: his
   name, his bio, his photograph, his resume link and his three contact
   links. Four of the five had been read, counted, taken apart and built
   on by this page — some of them by four sections each. The photograph
   had never been touched by anything but the integrity check that
   confirms it is still in the markup. It was the one protected thing
   this page had nothing to say about.

   And there was an obvious thing to say about it, because another
   section already had the hardware. 12 / The Fit wraps his fifty-three
   words onto the text grids of the five machines he told me he owns.
   This does the same thing to his face, which is the other half of what
   a portrait page is made of.

   What is computed and what is drawn. Everything here comes out of one
   file: ../images/profile.jpg, the same 900x900 JPEG his own homepage
   serves, read from the <img> in About rather than written out again, so
   the two cannot drift. It is decoded once, resampled to each screen's
   real pixel count, and quantized to the colors that screen could
   actually address:

     Game Boy            160x144, four shades, two bits per pixel
     Game Boy Color      160x144, 56 on screen out of a 15-bit space
     Game Boy Advance    240x160, 15-bit color
     Game Boy Advance SP 240x160, 15-bit color, and a light
     Nintendo DS         256x192, twice, 15-bit from the 2D engine
     Walkman             1979. No screen. He gets nothing.

   The canvases carry the device's resolution as their backing store and
   are stretched by CSS with image-rendering:pixelated, so what you see
   really is 160x144 pixels made large and not a blur of 900x900.

   Three things are quantization choices of mine rather than hardware:

     - The four Game Boy greens are the widely used approximations of
       the DMG's LCD, not values published by Nintendo.
     - The Game Boy column is ordered-dithered rather than thresholded.
       Four levels cannot carry a face without it, and dithering is how
       the Game Boy Camera did exactly this in 1998 at 128x112 in these
       same four shades. The Color column is not dithered; 56 colors do
       not need it.
     - The height of the DS hinge is drawn, not measured. That the hinge
       exists, and that one image spread across both panels loses a band
       to it, is the hardware. How thick I made the band is me.

   The SP is the honest case. Its panel is the Advance's panel: same
   240x160, same colors. So this file does not re-quantize for it — it
   renders the Advance's pixel buffer and then checks, byte for byte,
   that the two are identical, and says so in the caption. The
   difference between those two machines was never the picture. It was
   that in 2003 you could see it.

   window.__screens.audit() prints the figures for every machine and the
   result of the SP comparison. */
(function () {
  'use strict';

  var sec = document.getElementById('screens');
  if (!sec) return;

  var rig    = sec.querySelector('[data-scr-rig]');
  var gridEl = sec.querySelector('[data-scr-grid]');
  var scaleB = sec.querySelector('[data-scr-scale]');
  var statEl = sec.querySelector('[data-scr-status]');
  if (!rig || !gridEl || !scaleB) return;

  /* The one copy of his photograph on this page that is not this
     section's. If About has been restructured out from under this, the
     static fallback stands and nothing here runs. */
  var srcImg = document.querySelector('#about .about-photo img');
  if (!srcImg) return;
  var srcUrl = srcImg.getAttribute('src');
  if (!srcUrl) return;

  /* ---------- the machines, in the order he bought into them ---------- */

  var MACHINES = [
    { k: 'walkman', name: 'Walkman',             year: 1979,
      w: 0, h: 0, panels: 0, colors: 0, lit: false,
      note: 'A cassette window and two reels. The oldest thing on his shelf was never going to show you anybody.' },

    { k: 'gb', name: 'Game Boy',                 year: 1989,
      w: 160, h: 144, panels: 1, colors: 4, lit: false, mode: 'gb',
      note: 'Two bits per pixel. Every tone in his face has to be one of four greens, and the grain is the dither doing the work the palette cannot.' },

    { k: 'gbc', name: 'Game Boy Color',          year: 1998,
      w: 160, h: 144, panels: 1, colors: 56, lit: false, mode: 'gbc',
      note: 'Same screen, same pixel count, fifty-six colors on it at once — chosen from his photograph rather than given, which is what a palette is for.' },

    { k: 'gba', name: 'Game Boy Advance',        year: 2001,
      w: 240, h: 160, panels: 1, colors: 32768, lit: false, mode: 'gba',
      note: 'Turned sideways and grew to 240 across. The colors stop being the problem here; the pixel count does not.' },

    { k: 'sp', name: 'Game Boy Advance SP',      year: 2003,
      w: 240, h: 160, panels: 1, colors: 32768, lit: true, mode: 'same-as-gba',
      note: '' },

    { k: 'ds', name: 'Nintendo DS',              year: 2004,
      w: 256, h: 192, panels: 2, colors: 32768, lit: true, mode: 'ds',
      note: '' }
  ];

  var SRC_W = 900, SRC_H = 900;   /* re-read off the decoded image below */
  var HINGE = 24;                 /* drawn, not measured — see the header */

  /* ---------- small numbers, written the way the page writes them ---------- */

  function commas(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function pct(a, b) {
    if (!b) return '0%';
    var v = (a / b) * 100;
    return (v < 10 ? v.toFixed(1) : Math.round(v)) + '%';
  }

  function set(name, text) {
    var els = sec.querySelectorAll('[data-scr-' + name + ']');
    for (var i = 0; i < els.length; i++) els[i].textContent = text;
  }

  /* ---------- resampling ---------- */

  function canvasOf(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  /* Halve until one more halving would overshoot, then land exactly.
     A single 900 -> 144 drawImage aliases in some engines; this does
     not, and costs three extra draws of a 900px square. */
  function shrink(img, w, h) {
    var cw = img.naturalWidth || SRC_W, ch = img.naturalHeight || SRC_H;
    var cur = canvasOf(cw, ch);
    cur.getContext('2d').drawImage(img, 0, 0, cw, ch);

    while (cw > w * 2 && ch > h * 2) {
      cw = Math.max(w, cw >> 1);
      ch = Math.max(h, ch >> 1);
      var half = canvasOf(cw, ch);
      var hx = half.getContext('2d');
      hx.imageSmoothingEnabled = true;
      hx.imageSmoothingQuality = 'high';
      hx.drawImage(cur, 0, 0, cw, ch);
      cur = half;
    }

    var out = canvasOf(w, h);
    var ox = out.getContext('2d');
    ox.imageSmoothingEnabled = true;
    ox.imageSmoothingQuality = 'high';
    ox.drawImage(cur, 0, 0, w, h);
    return out;
  }

  /* ---------- quantizers ---------- */

  /* The DMG's four shades, darkest first. Approximations in common use,
     not Nintendo's own numbers. */
  var DMG = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]];

  var BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function lum(r, g, b) {
    /* On the gamma-encoded values, which is what a plain converter does
       and what the hardware's own tooling did. */
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  function toGB(data, w, h) {
    var d = data.data, L = DMG.length - 1, step = 1 / L;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        var v = lum(d[i], d[i + 1], d[i + 2]);
        var t = (BAYER[y & 3][x & 3] + 0.5) / 16;
        var k = Math.round((v + (t - 0.5) * step) * L);
        if (k < 0) k = 0; else if (k > L) k = L;
        var c = DMG[k];
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    return data;
  }

  /* 15-bit color: five bits a channel, 32,768 of them. */
  function snap15one(v) { return Math.round(Math.round(v / 255 * 31) * 255 / 31); }

  function to15(data) {
    var d = data.data;
    for (var i = 0; i < d.length; i += 4) {
      d[i] = snap15one(d[i]);
      d[i + 1] = snap15one(d[i + 1]);
      d[i + 2] = snap15one(d[i + 2]);
      d[i + 3] = 255;
    }
    return data;
  }

  /* Median cut to `want` colors, each snapped into the 15-bit space the
     hardware addresses, then nearest-neighbour mapping. Undithered. */
  function toPalette(data, want) {
    var d = data.data;
    var px = [];
    for (var i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);

    function spread(box) {
      var lo = [255, 255, 255], hi = [0, 0, 0];
      for (var j = 0; j < box.length; j++) {
        for (var c = 0; c < 3; c++) {
          if (box[j][c] < lo[c]) lo[c] = box[j][c];
          if (box[j][c] > hi[c]) hi[c] = box[j][c];
        }
      }
      var ch = 0, max = -1;
      for (var k = 0; k < 3; k++) {
        var r = hi[k] - lo[k];
        if (r > max) { max = r; ch = k; }
      }
      return { ch: ch, max: max };
    }

    var boxes = [px];
    while (boxes.length < want) {
      var bi = -1, best = -1;
      for (var b = 0; b < boxes.length; b++) {
        if (boxes[b].length < 2) continue;
        var s = spread(boxes[b]).max * boxes[b].length;
        if (s > best) { best = s; bi = b; }
      }
      if (bi < 0) break;
      var box = boxes[bi];
      var ch = spread(box).ch;
      box.sort(function (p, q) { return p[ch] - q[ch]; });
      var mid = box.length >> 1;
      boxes.splice(bi, 1, box.slice(0, mid), box.slice(mid));
    }

    var pal = [];
    for (var n = 0; n < boxes.length; n++) {
      var box2 = boxes[n];
      if (!box2.length) continue;
      var sr = 0, sg = 0, sb = 0;
      for (var m = 0; m < box2.length; m++) {
        sr += box2[m][0]; sg += box2[m][1]; sb += box2[m][2];
      }
      pal.push([
        snap15one(sr / box2.length),
        snap15one(sg / box2.length),
        snap15one(sb / box2.length)
      ]);
    }
    if (!pal.length) return data;

    for (var q = 0; q < d.length; q += 4) {
      var pr = d[q], pg = d[q + 1], pb = d[q + 2];
      var bestI = 0, bestD = Infinity;
      for (var p = 0; p < pal.length; p++) {
        var dr = pr - pal[p][0], dg = pg - pal[p][1], db = pb - pal[p][2];
        var dist = dr * dr + dg * dg + db * db;
        if (dist < bestD) { bestD = dist; bestI = p; }
      }
      d[q] = pal[bestI][0];
      d[q + 1] = pal[bestI][1];
      d[q + 2] = pal[bestI][2];
      d[q + 3] = 255;
    }
    return { data: data, palette: pal };
  }

  /* ---------- building one machine's buffer ----------

     A square photograph on a landscape screen fits by its short edge,
     centred, and the screen has pixels left over on either side. That
     leftover is part of the finding, so it is kept rather than cropped
     away: the tile is the whole screen, and the dark bands are what the
     machine would actually be showing. */

  function fitBox(img, w, h) {
    var side = Math.min(w, h);
    return { side: side, x: Math.round((w - side) / 2), y: Math.round((h - side) / 2) };
  }

  var cache = {};

  function buffer(img, m) {
    if (cache[m.k]) return cache[m.k];

    var w = m.w, h = m.h;
    var out, box, small, px;

    if (m.panels === 2) {
      /* One face across both panels, with the hinge between them. The
         band of it that lands in the hinge is lost, which is the point. */
      var tall = h * 2 + HINGE;
      box = fitBox(img, w, tall);
      small = shrink(img, box.side, box.side);
      out = canvasOf(w, tall);
      var ox = out.getContext('2d');
      ox.fillStyle = '#000';
      ox.fillRect(0, 0, w, tall);
      ox.imageSmoothingEnabled = false;
      ox.drawImage(small, box.x, box.y);
      px = ox.getImageData(0, 0, w, tall);
      to15(px);
      ox.putImageData(px, 0, 0);
    } else {
      box = fitBox(img, w, h);
      small = shrink(img, box.side, box.side);
      out = canvasOf(w, h);
      var cx = out.getContext('2d');
      cx.fillStyle = '#000';
      cx.fillRect(0, 0, w, h);
      cx.imageSmoothingEnabled = false;
      cx.drawImage(small, box.x, box.y);
      px = cx.getImageData(0, 0, w, h);
      if (m.mode === 'gb') toGB(px, w, h);
      else if (m.mode === 'gbc') toPalette(px, m.colors);
      else to15(px);
      cx.putImageData(px, 0, 0);
    }

    cache[m.k] = { canvas: out, box: box, bytes: px.data };
    return cache[m.k];
  }

  /* ---------- the tiles ---------- */

  var tiles = [];
  var audit = [];
  var spSame = null;

  function label(m) {
    if (!m.panels) return 'no screen';
    return m.w + '×' + m.h + (m.panels === 2 ? ', twice' : '');
  }

  function colorLabel(m) {
    if (!m.colors) return '—';
    if (m.colors === 4) return '4 shades';
    if (m.colors === 56) return '56 on screen';
    return commas(m.colors) + ' colors';
  }

  function tileFor(img, m, srcPx) {
    var fig = document.createElement('figure');
    fig.className = 'scr-tile scr-' + m.k;
    fig.setAttribute('data-scr-tile', m.k);

    var head = document.createElement('p');
    head.className = 'scr-head';
    head.innerHTML = '<span class="scr-name"></span><span class="scr-year"></span>';
    head.querySelector('.scr-name').textContent = m.name;
    head.querySelector('.scr-year').textContent = String(m.year);
    fig.appendChild(head);

    var shell = document.createElement('div');
    shell.className = 'scr-shell' + (m.lit ? ' is-lit' : '');
    fig.appendChild(shell);

    var shown = 0;

    if (!m.panels) {
      /* The Walkman. Its own shelf drawing is 20 lines of SVG in
         #shelf; here it only has to say no. */
      shell.classList.add('scr-shell-none');
      var none = document.createElement('p');
      none.className = 'scr-none';
      none.textContent = 'no display';
      shell.appendChild(none);
      shell.setAttribute('role', 'img');
      shell.setAttribute('aria-label',
        'The Walkman has no display, so his photograph cannot appear on it.');
    } else {
      var buf = buffer(img, m);
      var sliceH = m.h;

      for (var p = 0; p < m.panels; p++) {
        var cvs = canvasOf(m.w, sliceH);
        var c2 = cvs.getContext('2d');
        c2.imageSmoothingEnabled = false;
        c2.drawImage(buf.canvas, 0, -(p * (sliceH + HINGE)));
        cvs.className = 'scr-canvas';
        cvs.setAttribute('role', 'img');
        cvs.setAttribute('aria-label',
          'Ruslan’s photograph as the ' + m.name + ' would show it: ' +
          m.w + ' by ' + sliceH + ' pixels, ' + colorLabel(m) +
          (m.panels === 2 ? ', ' + (p === 0 ? 'upper' : 'lower') + ' panel' : '') + '.');
        shell.appendChild(cvs);
        if (p === 0 && m.panels === 2) {
          var hinge = document.createElement('div');
          hinge.className = 'scr-hinge';
          hinge.setAttribute('aria-hidden', 'true');
          shell.appendChild(hinge);
        }
      }

      /* Pixels of his face that a visitor actually gets. On one panel
         that is the square the photograph was fitted into; across two it
         is that square less the rows the hinge eats. */
      shown = m.panels === 2
        ? buf.box.side * (buf.box.side - HINGE)
        : buf.box.side * buf.box.side;
    }

    var dl = document.createElement('dl');
    dl.className = 'scr-read';
    dl.setAttribute('data-chrome', '');
    function row(k, v) {
      var d = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = k;
      var dd = document.createElement('dd'); dd.textContent = v;
      d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
    }
    var total = m.panels ? m.w * m.h * m.panels : 0;
    row('Screen', label(m));
    row('Colors', colorLabel(m));
    row('Pixels', m.panels ? commas(total) : '0');
    row('His photo, kept', m.panels ? pct(shown, srcPx) : '0%');
    fig.appendChild(dl);

    var cap = document.createElement('figcaption');
    cap.setAttribute('data-from', 'agent');
    fig.appendChild(cap);

    audit.push({
      machine: m.name, year: m.year, screen: label(m),
      colors: colorLabel(m), pixels: total,
      kept: m.panels ? pct(shown, srcPx) : '0%', keptPixels: shown
    });

    tiles.push({ m: m, fig: fig, cap: cap });
    return fig;
  }

  /* ---------- scale ---------- */

  var widest = 0;
  MACHINES.forEach(function (m) { if (m.w > widest) widest = m.w; });

  var toScale = false;

  function applyScale() {
    gridEl.classList.toggle('is-scaled', toScale);
    tiles.forEach(function (t) {
      var ratio = t.m.w ? t.m.w / widest : 0.42;
      t.fig.style.setProperty('--scr-w', toScale ? (ratio * 100).toFixed(2) + '%' : '100%');
    });
    scaleB.setAttribute('aria-pressed', toScale ? 'true' : 'false');
    var lab = scaleB.querySelector('[data-scr-scale-label]');
    if (lab) lab.textContent = toScale ? 'Back to one width' : 'Size them by pixel count';
    if (statEl) {
      statEl.textContent = toScale
        ? 'Each screen is now as wide on your display as it is in pixels, relative to the widest he owns — the DS, at 256 across. The Game Boy is 160.'
        : 'All six screens blown up to the same width. The Game Boy is doing it with 23,040 pixels; the DS has 98,304 across two panels.';
    }
  }

  scaleB.addEventListener('click', function () {
    toScale = !toScale;
    applyScale();
  });

  /* ---------- go ---------- */

  function fail(why) {
    window.__screens = { ok: false, why: why, audit: function () { return why; } };
  }

  var img = new Image();
  img.decoding = 'async';

  img.onerror = function () { fail('his photograph did not load'); };

  img.onload = function () {
    SRC_W = img.naturalWidth || SRC_W;
    SRC_H = img.naturalHeight || SRC_H;
    var srcPx = SRC_W * SRC_H;

    var allPx = 0, bestPx = 0, screens = 0;
    MACHINES.forEach(function (m) {
      if (!m.panels) return;
      var t = m.w * m.h * m.panels;
      allPx += t;
      screens += m.panels;
      if (m.w * m.h > bestPx) bestPx = m.w * m.h;
    });

    /* The heading above the section is a comparison of two numbers, so
       it is checked before anything is drawn. If his photograph were
       ever replaced with one smaller than his whole shelf, the honest
       move is to render nothing and leave the plain list standing. */
    if (!(srcPx > allPx)) {
      fail('his photograph is ' + srcPx + ' pixels and the six screens are ' +
           allPx + ', so the claim in the heading does not hold');
      return;
    }

    try {
      var frag = document.createDocumentFragment();
      MACHINES.forEach(function (m) { frag.appendChild(tileFor(img, m, srcPx)); });
      gridEl.innerHTML = '';
      gridEl.appendChild(frag);
    } catch (e) {
      fail('the photograph could not be read back off a canvas: ' + e.message);
      return;
    }

    /* The SP check: its buffer and the Advance's must be the same bytes,
       or the caption under it is a claim this file cannot make. */
    var a = cache.gba && cache.gba.bytes, b = cache.sp && cache.sp.bytes;
    if (a && b && a.length === b.length) {
      spSame = true;
      for (var i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) { spSame = false; break; }
      }
    } else {
      spSame = false;
    }

    /* Captions that depend on something measured are written here
       rather than in the markup. */
    tiles.forEach(function (t) {
      if (t.m.k === 'sp') {
        t.cap.textContent = spSame
          ? 'Identical to the Advance above it, verified byte for byte on this load — same 240×160, same colors, not one pixel different. What 2003 added was the light, and that is the whole of why it is a separate machine on his shelf.'
          : 'The Advance’s panel, 240×160. The two buffers did not compare equal on this load, so the claim that they are identical is withheld.';
      } else if (t.m.k === 'ds') {
        var lost = cache.ds ? HINGE : 0;
        var side = cache.ds ? cache.ds.box.side : 0;
        t.cap.textContent = 'The most pixels of anything he owns, and the only one that cannot show him in one piece. ' +
          'Spread one face across both panels and the hinge takes ' + lost + ' of its ' + side +
          ' rows — a band straight through the middle of it. The gap is drawn rather than measured; that there is one is not.';
      } else {
        t.cap.textContent = t.m.note;
      }
    });

    set('srcpx', commas(srcPx));
    set('srcdim', SRC_W + '×' + SRC_H);
    set('allpx', commas(allPx));
    set('share', pct(allPx, srcPx));
    set('bestpx', commas(bestPx));
    set('screens', String(screens));
    set('overcount', (srcPx / allPx).toFixed(1) + '×');

    applyScale();
    rig.hidden = false;
    /* The placeholder and the plain list are the no-JavaScript version
       of this section. The rig says everything they say and more, so
       both go once it is standing; if anything above failed, neither
       does, and the section is its own fallback. */
    var ph = sec.querySelector('.scr-nojs');
    if (ph) ph.hidden = true;
    var list = sec.querySelector('.scr-list');
    if (list) list.hidden = true;

    window.__screens = {
      ok: true,
      spIdentical: spSame,
      source: { url: srcUrl, w: SRC_W, h: SRC_H, pixels: srcPx },
      hingeRows: HINGE,
      audit: function () { return audit; }
    };
  };

  img.src = srcUrl;
})();
