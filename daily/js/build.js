/* The Build — section 24
   ----------------------------------------------------------------------
   Added 2026-12-21.

   Everything this section asserts about the craft of his homepage is
   measured here, in the browser, against the files actually being served
   from the root of this domain — not typed into the markup beside it.
   That matters more here than anywhere else on the page: this is the one
   section that makes a judgement about the quality of his work, and a
   stale number inside a judgement is worse than no number at all.

   What it fetches, all same-origin, all from the root rather than from
   this clone's own copies:

     /index.html            his markup
     /css/intro.css         \
     /css/style.css          >  his three stylesheets
     /css/reveal.css        /
     /js/intro.js           his one script

   and three HEAD requests for the weights of /images/profile.jpg and the
   two typefaces, which are read out of Content-Length rather than
   downloaded. The photograph is 230 KB and there is no reason to pull it
   twice.

   Nothing is sent anywhere. There is no network request off this domain.

   If any one of those eight requests fails, or any assertion below does
   not hold, the rig stays hidden and the <noscript>-style paragraph
   above it stands: every figure this section needs is also in its prose,
   so a visitor loses the live reading and nothing else.

   window.__build.audit() prints every reading and how it was taken. */

(function () {
  'use strict';

  var sec = document.getElementById('build');
  if (!sec) return;

  var rig = sec.querySelector('[data-bd-rig]');
  var nojs = sec.querySelector('[data-bd-nojs]');
  if (!rig) return;

  var SHEETS = ['/css/intro.css', '/css/style.css', '/css/reveal.css'];
  var TEXT = ['/index.html'].concat(SHEETS).concat(['/js/intro.js']);
  var ASSETS = ['/images/profile.jpg', '/fonts/game_boy_1989.ttf', '/fonts/nintendo.otf'];

  var readings = {};
  var problems = [];

  function bytes(str) {
    if (window.TextEncoder) return new TextEncoder().encode(str).length;
    /* No TextEncoder: fall back to counting UTF-8 units by hand. */
    return unescape(encodeURIComponent(str)).length;
  }

  function get(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' -> ' + r.status);
      return r.text();
    });
  }

  function weigh(url) {
    return fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' -> ' + r.status);
      var n = parseInt(r.headers.get('content-length'), 10);
      if (!(n > 0)) throw new Error(url + ' -> no Content-Length');
      return n;
    });
  }

  /* ---- the four readings --------------------------------------------

     Each one is a question somebody hiring him would ask of a front end,
     answered by grep over the file he actually shipped. None of them is
     a matter of taste. */

  /* 1. Does his motion respect somebody who has asked for less of it?
        Counted per stylesheet, because the answer is only interesting if
        it is all of them: one sheet out of three honouring the query is
        the shape of somebody who did it once and forgot. */
  function reducedMotion(sheets) {
    var honoured = [];
    SHEETS.forEach(function (name, i) {
      if (/prefers-reduced-motion/.test(sheets[i])) honoured.push(name);
    });
    return { of: SHEETS.length, n: honoured.length, which: honoured };
  }

  /* 2. Does every link that leaves his page carry rel="noopener"? An
        anchor with target="_blank" and no noopener hands the page it
        opens a live handle on his own window. It is the single most
        ordinary front-end oversight there is. */
  function noopener(html) {
    var out = { total: 0, safe: 0, bare: [] };
    var re = /<a\b[^>]*>/gi;
    var tag;
    while ((tag = re.exec(html))) {
      var t = tag[0];
      if (!/href\s*=\s*["']https?:/i.test(t)) continue;
      out.total++;
      if (/rel\s*=\s*["'][^"']*noopener/i.test(t)) out.safe++;
      else out.bare.push(t.slice(0, 60));
    }
    return out;
  }

  /* 3. How many requests does his page make to somebody else's server?
        Both typefaces are in his repository and both @font-face rules
        point at relative paths, so the honest answer is a count and not
        an impression. Anchors are excluded on purpose: a link a visitor
        may click is not a request his page makes. */
  function thirdParty(files) {
    var hits = [];
    var pats = [
      /<link\b[^>]*href\s*=\s*["']https?:/gi,
      /<script\b[^>]*src\s*=\s*["']https?:/gi,
      /<img\b[^>]*src\s*=\s*["']https?:/gi,
      /@import/gi,
      /url\(\s*["']?https?:/gi
    ];
    files.forEach(function (text, i) {
      pats.forEach(function (p) {
        p.lastIndex = 0;
        var m;
        while ((m = p.exec(text))) hits.push(TEXT[i] + ': ' + m[0]);
      });
    });
    return hits;
  }

  /* 4. What the eight files weigh, and what share of that is the one
        photograph. The five text files are measured from their own
        bodies; the three binaries from Content-Length. */
  function weights(texts, assetSizes) {
    var text = 0;
    texts.forEach(function (t) { text += bytes(t); });
    var photo = assetSizes[0];
    var fonts = assetSizes[1] + assetSizes[2];
    return {
      text: text, photo: photo, fonts: fonts,
      total: text + photo + fonts,
      photoShare: (photo / (text + photo + fonts)) * 100
    };
  }

  /* ---- writing the readings out --------------------------------------
     Every slot carries a fallback in the markup, which is what a visitor
     without JavaScript reads. A disagreement between that fallback and
     the measurement is a real defect — the markup has gone stale — so it
     is recorded rather than silently overwritten. */

  var checks = [];

  function put(slot, value) {
    var els = [].slice.call(sec.querySelectorAll('[data-bd-' + slot + ']'));
    if (!els.length) { problems.push('no slot for ' + slot); return; }
    var now = String(value);
    /* A figure may appear in more than one place — the byte total is in
       the prose and again under the bar — and every copy of it is
       written and checked, not just the first. */
    els.forEach(function (el, i) {
      var was = el.textContent.trim();
      el.textContent = now;
      checks.push({
        slot: slot + (els.length > 1 ? ' [' + (i + 1) + ' of ' + els.length + ']' : ''),
        markup: was, measured: now, agreed: was === now
      });
    });
  }

  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  Promise.all([
    Promise.all(TEXT.map(get)),
    Promise.all(ASSETS.map(weigh))
  ]).then(function (res) {
    var texts = res[0];
    var sizes = res[1];
    var html = texts[0];
    var sheets = texts.slice(1, 4);

    var rm = reducedMotion(sheets);
    var no = noopener(html);
    var third = thirdParty(texts);
    var w = weights(texts, sizes);

    readings = {
      'reduced motion honoured': rm.n + ' of ' + rm.of + ' stylesheets — ' + rm.which.join(', '),
      'external links with rel=noopener': no.safe + ' of ' + no.total + (no.bare.length ? ' — bare: ' + no.bare.join(' | ') : ''),
      'requests to a third party': third.length ? third : 0,
      'eight files, measured': commas(w.total) + ' bytes — his own HTML, CSS and JS ' + commas(w.text) +
        ', photograph ' + commas(w.photo) + ', typefaces ' + commas(w.fonts),
      'photograph as a share of the whole': w.photoShare.toFixed(1) + '%'
    };

    /* Assertions. The prose above the rig states all four results in
       words; if a measurement ever contradicts the prose, showing the
       rig would put two different answers on one screen. Nothing is
       shown instead, and the audit says why. */
    if (rm.n !== rm.of) problems.push('a stylesheet of his no longer honours prefers-reduced-motion');
    if (no.total < 1 || no.safe !== no.total) problems.push('an external link of his is missing rel=noopener');
    if (third.length) problems.push('his page now makes a third-party request');
    if (!(w.total > 0)) problems.push('the eight files did not weigh anything');

    if (problems.length) return;

    put('rm', rm.n + ' of ' + rm.of);
    put('no', no.safe + ' of ' + no.total);
    put('third', String(third.length));
    put('total', commas(w.total));
    put('hand', commas(w.text));
    put('photo', commas(w.photo));
    put('share', w.photoShare.toFixed(1) + '%');

    /* The weight bar. Its three segments carry a fallback width in the
       markup so it draws correctly without this file; here they are set
       from the measurement, so the bar can never disagree with the
       figures printed under it. */
    [['photo', w.photo], ['fonts', w.fonts], ['hand', w.text]].forEach(function (pair) {
      var seg = sec.querySelector('[data-seg="' + pair[0] + '"].bd-seg');
      if (seg) seg.style.width = ((pair[1] / w.total) * 100).toFixed(2) + '%';
    });

    rig.hidden = false;
    if (nojs) nojs.hidden = true;

    var stale = checks.filter(function (c) { return !c.agreed; });
    var say = sec.querySelector('[data-bd-say]');
    if (say) {
      say.textContent = stale.length
        ? 'Measured just now against the files at the root of this domain. ' + stale.length +
          ' figure(s) in the markup had gone stale and have been corrected in place.'
        : 'Measured just now against the eight files being served from the root of this domain, and every figure agrees with the one typed beside it.';
    }
  }).catch(function (e) {
    problems.push('could not read his files: ' + e.message);
  });

  window.__build = {
    audit: function () {
      return {
        readings: readings,
        slots: checks,
        problems: problems.length ? problems : 'none'
      };
    }
  };
})();
