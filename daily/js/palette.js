/* The Palette — his nine colors, and the two that have no value
   ----------------------------------------------------------------------
   Added 2026-11-29. Scoped entirely to #palette.

   The finding is in the prose and the static table above the rig, and
   neither needs this file: his stylesheet names seven color stops for
   the letters of his name, his bio names two more in words — a green
   heart and a blue heart, in the clause about the Pacific Northwest —
   and those two are the only ones with no value written down anywhere in
   his repository. They are two characters of text. Whatever green and
   whatever blue arrive, arrive from the device reading him.

   What this file adds is the measurement of that, which is the one thing
   on this page the visitor's own machine is a party to:

     1. it draws his two hearts to a canvas in whatever emoji face this
        device has, samples the pixels, and prints the two hex values it
        actually got — on a different phone, different numbers;
     2. it checks his seven typed stops against the stylesheet the page
        has really loaded, rather than trusting the strings in the
        markup, and says which it is showing;
     3. it computes the saturation comparison in the closing line, so
        that sentence is arithmetic over nine measured colors and not an
        impression of mine.

   Two guards, both the same discipline the other instruments here keep.
   His paragraph is read off #about and its eleven pictographs are
   checked against the eleven codepoints this section names; if that
   comes out otherwise the rig does not render at all and the section
   stays its no-JavaScript self. And if this browser will not hand back
   canvas pixels — some will not — the measurement is dropped and said
   to be dropped, rather than filled in with a plausible green.

   window.__palette.audit() prints the lot. */
(function () {
  'use strict';

  var section = document.getElementById('palette');
  if (!section) return;

  var rig   = section.querySelector('[data-pl-rig]');
  var pair  = section.querySelector('[data-pl-pair]');
  var strip = section.querySelector('[data-pl-strip]');
  var say   = section.querySelector('[data-pl-say]');
  var note  = section.querySelector('[data-pl-note]');
  var order = section.querySelector('[data-pl-order]');
  var nojs  = section.querySelector('[data-pl-nojs]');
  if (!rig || !pair || !strip || !say) return;

  var GREEN = 0x1F49A;   /* GREEN HEART */
  var BLUE  = 0x1F499;   /* BLUE HEART  */

  /* The eleven, in the order he typed them. The names are the Unicode
     tables' and not his words — he typed pictures, not captions — and
     they are here so that the claim about which two carry a color can be
     checked against his paragraph on every load rather than asserted. */
  var ELEVEN = [
    [0x1F44B, 'WAVING HAND SIGN'],
    [0x1F332, 'EVERGREEN TREE'],
    [0x1F327, 'CLOUD WITH RAIN'],
    [GREEN,   'GREEN HEART'],
    [BLUE,    'BLUE HEART'],
    [0x1F916, 'ROBOT FACE'],
    [0x1F914, 'THINKING FACE'],
    [0x2708,  'AIRPLANE'],
    [0x1F525, 'FIRE'],
    [0x1F3A4, 'MICROPHONE'],
    [0x1F4BE, 'FLOPPY DISK']
  ];

  /* ---- his paragraph, read off the one copy of it on the page ------- */

  var bioEl = document.querySelector('[data-fd-bio]');
  var bio = bioEl && bioEl.getAttribute('data-view') === 'written'
    ? bioEl.textContent : '';

  function pictographs(s) {
    try {
      return (s.match(/\p{Extended_Pictographic}/gu) || [])
        .map(function (c) { return c.codePointAt(0); });
    } catch (e) {
      return null;   /* no Unicode property escapes: say so, don't guess */
    }
  }

  var pics = bio ? pictographs(bio) : [];
  var problems = [];

  if (!bio) {
    problems.push('his paragraph is not on the page in the view he wrote it in, so nothing here can be checked against it');
  } else if (pics === null) {
    problems.push('this browser cannot match pictographs, so the eleven are unchecked');
  } else if (pics.length !== ELEVEN.length) {
    problems.push('his paragraph carries ' + pics.length + ' pictographs, not the eleven this section names');
  } else {
    for (var i = 0; i < ELEVEN.length; i++) {
      if (pics[i] !== ELEVEN[i][0]) {
        problems.push('pictograph ' + (i + 1) + ' of his paragraph is U+' +
          pics[i].toString(16).toUpperCase() + ', not the ' + ELEVEN[i][1] + ' this section names');
      }
    }
  }

  /* ---- his seven stops ---------------------------------------------

     The strings in the markup are his, typed out of css/intro.css. They
     are checked here against the stylesheet the browser has actually
     loaded, which is the same file — so the two agreeing is the point of
     the exercise and the two disagreeing is worth saying out loud. */

  var rows = [].slice.call(section.querySelectorAll('[data-pl-stop]'));
  var typed = rows.map(function (el) {
    return {
      hex: (el.getAttribute('data-pl-stop') || '').trim(),
      at: (el.getAttribute('data-pl-at') || '').trim(),
      where: (el.getAttribute('data-pl-where') || '').trim()
    };
  });

  function norm(css) {
    /* Anything CSS will parse, down to one canonical rgb() string. */
    var probe = document.createElement('span');
    probe.style.color = '';
    probe.style.color = css;
    if (!probe.style.color) return '';
    document.body.appendChild(probe);
    var out = window.getComputedStyle(probe).color;
    document.body.removeChild(probe);
    return out;
  }

  function stopsFromSheet() {
    var sheets = document.styleSheets;
    var KF = (window.CSSRule && window.CSSRule.KEYFRAMES_RULE) || 7;
    for (var i = 0; i < sheets.length; i++) {
      var href = sheets[i].href || '';
      if (!/intro\.css(\?|$)/.test(href)) continue;
      var rules;
      try { rules = sheets[i].cssRules; } catch (e) { continue; }
      if (!rules) continue;
      for (var j = 0; j < rules.length; j++) {
        var r = rules[j];
        if (r.type !== KF || r.name !== 'gb-color') continue;
        var got = [];
        for (var k = 0; k < r.cssRules.length; k++) {
          var c = r.cssRules[k].style && r.cssRules[k].style.color;
          if (c) got.push(c);
        }
        if (got.length) return got;
      }
    }
    return null;
  }

  var fromSheet = stopsFromSheet();
  var sheetSays = '';

  if (!fromSheet) {
    sheetSays = 'his seven are the strings typed into this section: the browser would not hand back the rule they came from.';
  } else if (fromSheet.length !== typed.length) {
    sheetSays = 'his stylesheet declares ' + fromSheet.length + ' stops for that rule and this section lists ' + typed.length + '.';
    problems.push(sheetSays);
  } else {
    var off = [];
    for (var s = 0; s < typed.length; s++) {
      if (norm(typed[s].hex) !== norm(fromSheet[s])) off.push(typed[s].hex);
    }
    if (off.length) {
      sheetSays = 'his stylesheet does not agree with ' + off.length + ' of the values typed here: ' + off.join(', ') + '.';
      problems.push(sheetSays);
    } else {
      sheetSays = 'all seven were checked against @keyframes gb-color in the copy of css/intro.css this page loaded, and match.';
    }
  }

  /* ---- color arithmetic -------------------------------------------- */

  function rgbOf(css) {
    var m = norm(css).match(/(\d+(?:\.\d+)?)/g);
    if (!m || m.length < 3) return null;
    return { r: +m[0], g: +m[1], b: +m[2] };
  }

  function hex(c) {
    function two(n) { return ('0' + Math.max(0, Math.min(255, Math.round(n))).toString(16)).slice(-2); }
    return '#' + two(c.r) + two(c.g) + two(c.b);
  }

  function hsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var l = (mx + mn) / 2;
    var sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    var h = 0;
    if (d !== 0) {
      if (mx === r) h = ((g - b) / d) % 6;
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h: Math.round(h), s: Math.round(sat * 100), l: Math.round(l * 100) };
  }

  /* ---- what this device draws his two hearts as --------------------- */

  var FACE = '56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",' +
             '"Twemoji Mozilla","EmojiOne Color","Android Emoji",sans-serif';

  function measure(ch) {
    var S = 72, c, ctx, data;
    try {
      c = document.createElement('canvas');
      c.width = S; c.height = S;
      ctx = c.getContext('2d', { willReadFrequently: true }) || c.getContext('2d');
    } catch (e) { return null; }
    if (!ctx || !ctx.getImageData) return null;

    ctx.clearRect(0, 0, S, S);
    /* Black on purpose. A color font ignores this; a monochrome one does
       not, so an all-black result is itself an answer. */
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = FACE;
    ctx.fillText(ch, S / 2, S / 2);

    try { data = ctx.getImageData(0, 0, S, S).data; } catch (e) { return null; }

    /* The modal color, bucketed coarsely so that the antialiased rim of
       the glyph cannot outvote its fill, then averaged exactly within
       the winning bucket. */
    var buckets = {}, best = null, opaque = 0;
    for (var p = 0; p < data.length; p += 4) {
      if (data[p + 3] < 250) continue;
      opaque++;
      var key = (data[p] >> 4) + '|' + (data[p + 1] >> 4) + '|' + (data[p + 2] >> 4);
      var bk = buckets[key] || (buckets[key] = { n: 0, r: 0, g: 0, b: 0 });
      bk.n++; bk.r += data[p]; bk.g += data[p + 1]; bk.b += data[p + 2];
      if (!best || bk.n > best.n) best = bk;
    }
    if (!best || best.n < 40) return null;
    return {
      rgb: { r: best.r / best.n, g: best.g / best.n, b: best.b / best.n },
      px: best.n,
      opaque: opaque
    };
  }

  var mG = measure('💚');
  var mB = measure('💙');

  /* ---- build, if the paragraph checks out -------------------------- */

  var his = typed.map(function (t) {
    var c = rgbOf(t.hex);
    return c ? { hex: t.hex, at: t.at, where: t.where, rgb: c, hsl: hsl(c), mine: false } : null;
  }).filter(Boolean);

  function card(label, glyph, m) {
    var li = document.createElement('div');
    li.className = 'pl-card';

    var g = document.createElement('span');
    g.className = 'pl-card-glyph';
    g.textContent = glyph;
    g.setAttribute('aria-hidden', 'true');
    li.appendChild(g);

    var txt = document.createElement('div');
    var k = document.createElement('span');
    k.className = 'pl-card-k';
    k.textContent = label;
    txt.appendChild(k);

    var h = document.createElement('span');
    h.className = 'pl-card-hex';
    h.textContent = m ? hex(m.rgb) : 'not measured';
    txt.appendChild(h);

    var meta = document.createElement('span');
    meta.className = 'pl-card-meta';
    if (m) {
      var H = hsl(m.rgb);
      meta.textContent = 'hue ' + H.h + '° · ' + H.s + '% saturation · ' + H.l + '% light';
    } else {
      meta.textContent = 'this browser would not return the pixels';
    }
    txt.appendChild(meta);
    li.appendChild(txt);

    if (m) {
      var sw = document.createElement('span');
      sw.className = 'pl-swatch';
      sw.style.background = hex(m.rgb);
      sw.setAttribute('aria-hidden', 'true');
      li.appendChild(sw);
    }
    return li;
  }

  var measured = [];
  if (mG) measured.push({ hex: hex(mG.rgb), where: 'your 💚', glyph: '💚', rgb: mG.rgb, hsl: hsl(mG.rgb), mine: true });
  if (mB) measured.push({ hex: hex(mB.rgb), where: 'your 💙', glyph: '💙', rgb: mB.rgb, hsl: hsl(mB.rgb), mine: true });

  var nine = his.concat(measured);

  var mode = 'written';

  function paintStrip() {
    var list = nine.slice();
    if (mode === 'sat') {
      list.sort(function (a, b) { return b.hsl.s - a.hsl.s; });
    }
    strip.textContent = '';
    list.forEach(function (c) {
      var li = document.createElement('li');
      if (c.mine) li.setAttribute('data-measured', '');

      var bar = document.createElement('span');
      bar.className = 'pl-bar';
      bar.style.setProperty('--pl-fill', c.hex);
      bar.setAttribute('aria-hidden', 'true');
      li.appendChild(bar);

      var h = document.createElement('span');
      h.className = 'pl-bar-hex';
      h.textContent = c.hex;
      li.appendChild(h);

      var k = document.createElement('span');
      k.className = 'pl-bar-k';
      k.textContent = (c.mine ? c.glyph + ' your device' : c.at) + ' · ' + c.hsl.s + '%';
      li.appendChild(k);

      strip.appendChild(li);
    });
  }

  function paintOrder() {
    if (!order) return;
    [].forEach.call(order.querySelectorAll('[data-pl-mode]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-pl-mode') === mode ? 'true' : 'false');
    });
  }

  /* Small counts read as words in the prose around this rig, so they
     read as words in the sentence it generates too. */
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six',
               'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function word(n) { return WORDS[n] !== undefined ? WORDS[n] : String(n); }

  function avg(list, key) {
    if (!list.length) return 0;
    var t = 0;
    list.forEach(function (c) { t += c.hsl[key]; });
    return Math.round(t / list.length);
  }

  function sentence() {
    var hued = his.filter(function (c) { return c.hsl.s >= 5; });
    var white = his.length - hued.length;
    var out = 'He typed ' + word(his.length) + ' stops for the letters of his name. ' +
      word(hued.length).replace(/^./, function (m) { return m.toUpperCase(); }) + ' of them name a hue' +
      (white ? ', and ' + (white === 1 ? 'one is white, where every letter starts' : word(white) + ' are white') : '') +
      '. Those ' + word(hued.length) + ' average <b>' + avg(hued, 's') + '% saturation</b>.';

    if (!measured.length) {
      out += ' His other two could not be measured here: this browser would not return canvas pixels, so the two hex values are missing rather than guessed.';
      return out;
    }

    var ms = avg(measured, 's');
    if (ms < 8) {
      out += ' The two he only named came back at <b>' + ms + '%</b> &mdash; this device has no color emoji face and drew both hearts in the same ink. ' +
        'There was nothing in his repository for it to fall back on, which is the finding, arrived at the hard way.';
      return out;
    }

    var how = ms < avg(hued, 's') ? 'less saturated than' : ms > avg(hued, 's') ? 'more saturated than' : 'as saturated as';
    out += ' The two he only named, as your device has just drawn them, are <b>' +
      measured.map(function (c) { return c.hex; }).join('</b> and <b>') + '</b>' +
      (measured.length === 2 ? ', averaging ' + ms + '% &mdash; ' + how + ' the ' + word(hued.length) + ' he typed' : '') +
      '. Neither value is written in any file he has committed. Open this on another phone and those numbers change; his ' +
      word(his.length) + ' do not.';
    return out;
  }

  function render() {
    pair.textContent = '';
    pair.appendChild(card('As he named it · green heart', '💚', mG));
    pair.appendChild(card('As he named it · blue heart', '💙', mB));
    paintStrip();
    paintOrder();
    say.innerHTML = sentence();
    if (note) {
      note.textContent = 'U+1F49A and U+1F499 are drawn above by whatever emoji face this device has, at 72 pixels on a canvas; ' +
        sheetSays;
    }
  }

  if (order) {
    order.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-pl-mode]') : null;
      if (!b) return;
      mode = b.getAttribute('data-pl-mode');
      paintStrip();
      paintOrder();
    });
  }

  window.__palette = {
    eleven: ELEVEN.map(function (e) { return 'U+' + e[0].toString(16).toUpperCase() + ' ' + e[1]; }),
    typed: typed,
    sheet: fromSheet,
    measured: { green: mG && hex(mG.rgb), blue: mB && hex(mB.rgb) },
    problems: problems,
    audit: function () {
      return {
        bio: bio ? bio.length + ' characters read off #about' : 'not found',
        pictographs: pics === null ? 'uncheckable in this browser' : pics.length,
        stops: typed.length,
        stylesheet: sheetSays,
        green: mG ? hex(mG.rgb) + ' from ' + mG.px + ' px' : 'not measured',
        blue: mB ? hex(mB.rgb) + ' from ' + mB.px + ' px' : 'not measured',
        problems: problems,
        showing: problems.length ? 'no: the rig is withheld' : 'yes'
      };
    }
  };

  if (problems.length) return;   /* the prose and the table stand alone */

  render();
  if (nojs) nojs.hidden = true;
  rig.hidden = false;
})();
