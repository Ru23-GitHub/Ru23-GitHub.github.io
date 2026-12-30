/* The loader — the twenty-six sections' stylesheets and scripts,
   fetched when you reach for the fold they dress
   ----------------------------------------------------------------------
   Plumbing. No section of its own, no finding, and nothing about Ruslan
   in it.

   Why it exists. Everything below his bio is an argument about him, and
   most visitors read none of them. Before this file, every one of those
   sections put its stylesheet in the <head> and its script in the body,
   so a visitor who came for his name, his face, his paragraph and his
   three contact links downloaded the furniture of twenty-odd exhibits
   they never walked past — and the stylesheets blocked the first paint,
   which means they downloaded it before his face.

   What blocks, and why. Nine stylesheets and nine scripts: the page
   itself, the animation of his name, the reveal rule every section
   shares, the shared panel chrome, the navigator carrying his contact
   links, everything inside #about, the provenance disclosures, the
   folds, and the theme. That is what a visitor sees before scrolling,
   plus the small shared files a deferred section would otherwise have
   to wait for twice. css/fold.css blocks, where the section sheets do
   not, because it is the shape of the document rather than the dressing
   of one exhibit: a page that painted twenty-six open sections and then
   shut them would be worse than one that never folded at all.

   What defers. One stylesheet and one script per section, registered in
   SECTIONS below, fetched on the first sign you are reaching for that
   fold — a pointer over the summary, the summary taking focus, the fold
   opening, or 1200px of scroll lead. #about is the one entry that is not
   a fold: its script is the question box under his bio, and since #about
   is the first thing below the hero that defers nothing in practice. It
   keeps the fetch asynchronous and off the first paint, and that is all
   it buys.

   Why this is safe, rather than clever:

     - Every deferred script is an IIFE that looks its own section up by
       id — or, for js/ask.js, its own rig up by attribute — and returns
       if it is absent. None reads another's globals; every window.__x in
       js/ is a self-reference. So they can arrive in any order, late, or
       never.
     - Every deferred stylesheet is scoped to its own section: an id
       selector, or a class prefix no other file uses. The only rules any
       of them puts on :root are private custom properties read nowhere
       outside the section that declares them. So none can change the
       look of anything already on screen, which is the property that
       makes deferring them safe at all. If that ever stops being true of
       a new file, this is the paragraph it breaks.
     - Each link is inserted immediately before the <noscript> in the
       <head> that lists them all, not appended to the body, so the
       cascade holds exactly: after the nine that block, before
       theme.css, which is where they were written.
     - A section's stylesheet is requested first and its script follows
       when the stylesheet has landed — or failed. That costs a round
       trip, which the lead pays for, and it buys the guarantee that no
       rig is shown before it is dressed.
     - Every section was already built to stand without them: the
       interactive rig carries `hidden` in the markup with a visible
       static fallback beside it, and the script's last act is to swap
       the two. Until it runs, the section is its own no-JavaScript
       version, and that version was designed rather than left over.
     - With JavaScript off, nothing here runs and the browser applies
       every section sheet out of the <noscript> itself. The page is then
       what it was before this file: every byte, up front.

   What it does NOT do is make the page smaller. Read to the bottom with
   every fold open and you have fetched every byte you used to fetch.
   What it does is decline to spend them on somebody who came for the
   bio.

   No byte figure is written in this comment. Twelve of them were, for
   seven weeks, along with a dated recount of which night broke which
   total — and every one of the twelve was wrong by the time it was read,
   because nothing in a build checks a number living in a comment and
   because editing this file to correct it changes the size of the file
   it is counting. The habit is worth keeping and the numbers are not:
   __load.weight() measures them in the browser, off the Resource Timing
   API, against the files the page actually requested. The dated history
   of every change to this directory is in /change-log, which is where
   this page's own maintenance belongs.

   Three limitations, stated rather than hidden. Text a section's script
   draws — the charts, the readouts, the generated captions — is not in
   the document until that script has run, so find-in-page cannot see it
   before you get there; the prose carrying each finding is in the HTML
   and always was. Laziness is given up the moment you jump rather than
   scroll: see anchor() at the foot of this file for why, and for what
   the jump had to be taught instead. And printing pulls everything in on
   beforeprint, which for a script is merely late but for a stylesheet is
   a race the dialog can win — a first print from a cold load may set
   some sections in the browser's own default. A second print gets
   everything. That is the honest cost of deferring them, and it is
   worth it. */
(function () {
  'use strict';

  /* The id of the section -> the two files scoped to it. A section may
     have a stylesheet and no script, or a script and no stylesheet.
     #about is the one entry of the second kind: its script is the
     question box under his bio, and that box's rules are in the
     blocking css/front.css, because anything inside #about must be.
     #about is also the first thing below the hero, so registering it
     here defers nothing in practice — it keeps the fetch asynchronous
     and off the first paint, and that is all it buys. */
  var SECTIONS = {
    about: { js: 'ask.js' },
    source: { css: 'source.css', js: 'source.js' },
    north: { css: 'north.css', js: 'north.js' },
    shelf: { css: 'shelf.css', js: 'shelf.js' },
    booth: { css: 'booth.css', js: 'booth.js' },
    stack: { css: 'stack.css', js: 'stack.js' },
    threshold: { css: 'threshold.css', js: 'threshold.js' },
    handover: { css: 'handover.css' },
    contact: { css: 'doors.css', js: 'doors.js' },
    resume: { css: 'resume.css', js: 'resume.js' },
    proxy: { css: 'proxy.css', js: 'proxy.js' },
    post: { css: 'post.css', js: 'post.js' },
    fit: { css: 'fit.css', js: 'fit.js' },
    chime: { css: 'chime.css', js: 'chime.js' },
    sieve: { css: 'sieve.css', js: 'sieve.js' },
    heart: { css: 'heart.css', js: 'heart.js' },
    night: { css: 'night.css', js: 'night.js' },
    edit: { css: 'edit.css', js: 'edit.js' },
    label: { css: 'label.css', js: 'label.js' },
    palette: { css: 'palette.css', js: 'palette.js' },
    screens: { css: 'screens.css', js: 'screens.js' },
    seam: { css: 'seam.css', js: 'seam.js' },
    loop: { css: 'loop.css', js: 'loop.js' },
    spare: { css: 'spare.css', js: 'spare.js' },
    build: { css: 'build.css', js: 'build.js' },
    yard: { css: 'yard.css', js: 'yard.js' },
    case: { css: 'case.css', js: 'case.js' }
  };

  /* Resolved against this file's own URL rather than the document's, so
     the paths hold wherever the page is served from. js/ -> the sibling
     css/ directory. */
  var self = document.currentScript && document.currentScript.src;
  var jsBase = self ? self.replace(/[^/]*$/, '') : 'js/';
  var cssBase = jsBase.replace(/js\/$/, 'css/');

  /* Where a stylesheet goes: immediately before the <noscript> that
     lists all twenty-six, which is the position they were written in. If
     that element is ever removed, fall back to the end of <head>, which
     puts them after theme.css — a cascade this page does not currently
     depend on either way, and the <noscript> is there to keep it that
     way. */
  var slot = document.querySelector('head [data-css-slot]');

  var done = {};

  function addScript(file, then) {
    var s = document.createElement('script');
    s.src = jsBase + file;
    s.async = true;
    if (then) s.addEventListener('load', then);
    document.body.appendChild(s);
  }

  /* ---- the placeholder rule ------------------------------------------
     Added 2026-12-24, after fold 16 spent a month telling every visitor
     with JavaScript on that its scrubber needed JavaScript.

     Every section here is built the same way: a paragraph of class
     "placeholder" saying what the rig would have done, and the rig
     itself, authored with the hidden attribute and unhidden by the
     section's own script once it has something to show. Twenty-three of
     the twenty-four scripts there were then took the placeholder down
     themselves. One
     did not, and nothing was watching, because the convention lived in
     twenty-three separate copies of one line rather than anywhere a
     check could reach.

     So it lives here now, once. When a section's script has run, if its
     rig is showing then its placeholder is not. The inverse is left
     alone on purpose: several rigs refuse to draw rather than publish a
     figure they cannot stand behind, and in that case the placeholder is
     exactly what should still be on the screen.

     A rig is found by the two ways this page spells one — an attribute
     data-<prefix>-rig, or a class ending -rig. Twenty-one of the twenty-five
     use one or the other. The four that hang their controls off some
     other hook are not covered, and __load.placeholders() says so by
     name rather than passing them silently. */

  function rigIn(host) {
    var all = host.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (/(^|\s)[a-z-]+-rig(\s|$)/.test(el.className || '')) return el;
      var at = el.attributes;
      for (var j = 0; j < at.length; j++) {
        if (/^data-[a-z]+-rig$/.test(at[j].name)) return el;
      }
    }
    return null;
  }

  function hidePlaceholder(host) {
    if (!host) return false;
    var ph = host.querySelector('.placeholder');
    var rig = rigIn(host);
    if (!ph || !rig || rig.hidden || ph.hidden) return false;
    ph.hidden = true;
    return true;
  }

  function settleSection(id) {
    var host = document.getElementById(id);
    if (!host) return;
    /* Twice: once when the script has run, and once a beat later, for a
       rig that waits on a font, an image or a frame before it unhides
       itself. Both are cheap and both are no-ops on a section whose own
       script already did it. */
    hidePlaceholder(host);
    setTimeout(function () { hidePlaceholder(host); }, 600);
  }

  function load(id) {
    var files = SECTIONS[id];
    if (!files || done[id]) return;
    done[id] = true;

    if (!files.css) {
      if (files.js) addScript(files.js, function () { settleSection(id); });
      return;
    }

    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssBase + files.css;

    /* The script waits for the stylesheet either way. On success because
       the rig must be dressed before it is shown; on failure because a
       missing stylesheet is no reason to withhold a working control —
       the rig would be plain, not broken, and its section's prose is
       dressed by style.css regardless. */
    if (files.js) {
      var go = function () { addScript(files.js, function () { settleSection(id); }); };
      link.addEventListener('load', go);
      link.addEventListener('error', go);
    }

    if (slot && slot.parentNode) slot.parentNode.insertBefore(link, slot);
    else document.head.appendChild(link);
  }

  function loadAll() {
    Object.keys(SECTIONS).forEach(load);
  }

  /* Drop any section that is not in this document. A script with nothing
     to attach to would return on its first line, and a stylesheet with
     nothing to dress matches nothing; not requesting either is the same
     outcome without the round trip. */
  Object.keys(SECTIONS).forEach(function (id) {
    if (!document.getElementById(id)) delete SECTIONS[id];
  });

  /* ---------- the figures this page types about itself ----------
     Added 7 December 2026. Every number about Ruslan here is already
     measured in the browser; the numbers about the page were still being
     typed, and four of them had gone stale. A span carrying
     data-fig="name" has its text replaced with the measurement on load.
     What is typed inside it stays the no-script fallback, so it still
     has to be right when written — but it is no longer the only copy,
     and __figs.stale() names any that have drifted since. The spelling
     is in words because every one of these sits in prose, and the
     capital is taken from whatever was typed. Why, and what it cost, is
     in the change log rather than here. */

  var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six',
    'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
    'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
    'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three',
    'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven',
    'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one', 'thirty-two',
    'thirty-three', 'thirty-four', 'thirty-five', 'thirty-six',
    'thirty-seven', 'thirty-eight', 'thirty-nine', 'forty'];

  var FIGS = {};

  function publish(name, value) {
    var word = (typeof value === 'number' && WORDS[value]) ? WORDS[value] : String(value);
    var rec = FIGS[name] = { value: value, word: word, typed: [], places: 0 };
    var spans = [].slice.call(document.querySelectorAll('[data-fig="' + name + '"]'));
    spans.forEach(function (el) {
      var typed = (el.textContent || '').trim();
      var want = /^[A-Z]/.test(typed) ? word.charAt(0).toUpperCase() + word.slice(1) : word;
      rec.places++;
      if (typed && typed !== want && rec.typed.indexOf(typed) < 0) rec.typed.push(typed);
      if (typed !== want) el.textContent = want;
    });
    return rec;
  }

  window.__figs = {
    publish: publish,
    all: function () { return FIGS; },
    /* The spelling table, lent out. A file that has measured something
       and wants to say it in a sentence rather than drop it into a span
       needs the same words this registry writes into the markup, and
       the alternative is a second copy of the list. Out of range it
       hands back the digits, which is ugly but never wrong. */
    word: function (n) {
      return (typeof n === 'number' && WORDS[n]) ? WORDS[n] : String(n);
    },
    /* The whole point of the thing: what did the file claim, and what is
       actually true? An empty array is the page agreeing with itself. */
    stale: function () {
      var out = [];
      Object.keys(FIGS).forEach(function (name) {
        var r = FIGS[name];
        if (r.typed.length) {
          out.push(name + ': typed ' + r.typed.join(' / ') + ', measured ' + r.word +
            ' (' + r.value + ') in ' + r.places + ' place(s) — the markup wants retyping.');
        }
      });
      return out.length ? out : 'every figure this page types about itself agrees with the measurement';
    },
    /* Unclaimed spans are the other way this can rot: a data-fig nobody
       publishes keeps whatever was typed into it, silently. */
    orphans: function () {
      return [].slice.call(document.querySelectorAll('[data-fig]'))
        .map(function (el) { return el.getAttribute('data-fig'); })
        .filter(function (n, i, a) { return a.indexOf(n) === i && !FIGS[n]; });
    }
  };

  /* What this file is in a position to measure. The findings are counted
     off the page's own table of contents, which is the same list
     js/ask.js checks its reachability against — not off section[id],
     which would also count the hero, About and the close. It is the one
     figure from this file that the prose uses; the stylesheet and script
     counts appear only in the comments at the top of index.html and of
     this file, where no span can reach them, so they are not published
     here. A publish nothing consumes is dead config, and this page has
     carried that before. */
  publish('findings', document.querySelectorAll('.rail-list a[data-no]').length);

  /* Added 22 December 2026, for the evidence key above the findings.
     That key states how many quotations of him are marked in this
     document. 17 · The Edit is what checks each one against his bio and
     his two replies, but it is deferred and only runs for a visitor who
     opens fold 17 — so the count is taken here, eagerly, off the same
     attribute, rather than typed into prose above and left to rot when a
     section is added or cut. It counts how many quotations are marked.
     Whether they match is 17's business, and its own verdict says so. */
  publish('quotations', document.querySelectorAll('[data-verbatim]').length);

  /* Added 26 December 2026, for the digest under his bio. That block
     says every line links to the working; the honest version of the
     claim is a number, and until today nobody had taken it. It is how
     many of the findings are reachable from the digest's own links —
     counted here off the digest rather than typed, because the thing
     that goes wrong with this figure is a section being added below
     and nobody going back up to wire it in. If it ever reads lower
     than the findings count, something down there is orphaned.

     Distinct hrefs, because one card may link the same finding twice
     and two cards may land on the same one. Only links that point at a
     section carrying a fold number are counted, so the digest's links
     to his own blocks and the two mail links do not inflate it. */
  publish('indexed', (function () {
    var seen = {}, n = 0;
    [].forEach.call(document.querySelectorAll('#card a.kw-go[href^="#"]'), function (a) {
      var id = a.getAttribute('href').slice(1);
      if (seen[id]) return;
      if (!document.querySelector('#' + id + ' .fold-no')) return;
      seen[id] = 1; n++;
    });
    return n;
  })());

  /* Published before the early return below, so it answers on every
     path this file can take. */
  window.__load = {
    pending: function () {
      return Object.keys(SECTIONS).filter(function (id) { return !done[id]; });
    },
    loaded: function () { return Object.keys(done); },
    files: function (id) { return SECTIONS[id] || null; },

    /* Every placeholder in the document, against the rig it stands in
       for. "both shown" is the fault this guard exists for; "no rig
       found" means this check cannot see that section's rig and is not
       covering it, which is worth knowing and is not itself a fault.

       Only sections whose script this file has already fetched are
       judged. Before that the placeholder is correct and the rig has
       had no chance to unhide itself, so reporting it would be noise —
       and __load.pending() is the list of the ones not yet looked at.
       Open the folds you care about first. */
    placeholders: function () {
      var out = [];
      [].forEach.call(document.querySelectorAll('.placeholder'), function (ph) {
        var host = ph.closest ? ph.closest('section[id], .fold-all[id]') : null;
        var where = (host && host.id) || '(unplaced)';
        if (SECTIONS[where] && !done[where]) return;
        var rig = host ? rigIn(host) : null;
        if (!rig) { if (!ph.hidden) out.push(where + ' — no rig found, not covered'); return; }
        if (!ph.hidden && !rig.hidden) out.push(where + ' — placeholder and rig both shown');
      });
      return out.length ? out : 'every section whose script has run is showing either its rig or its placeholder, not both';
    },
    load: load,
    all: loadAll,

    /* What this arrival actually cost, measured rather than typed.

       This replaces twelve byte figures that used to sit in the comment
       at the head of this file. They were typed by hand on the day a
       file changed and were wrong by the next day, every time, for seven
       weeks — so they are gone, and this is what stands in their place.
       It reads the Resource Timing API, which is the browser's own
       account of what it fetched, and sorts it the way this file thinks
       about the page: what blocked the first paint, what else came on
       arrival, and what a fold cost when you opened one.

       decodedBodySize is the file as the page sees it, and is zero on a
       cross-origin response that sends no Timing-Allow-Origin. Nothing
       here is cross-origin, so a zero means the browser served it out of
       cache without a body — the count still holds, the bytes do not,
       and the figure says so rather than reporting a short total as the
       truth. */
    weight: function () {
      if (!(window.performance && performance.getEntriesByType)) {
        return 'this browser has no Resource Timing API; nothing to measure';
      }
      var here = location.href.replace(/[^/]*$/, '');
      var blockingCss = {}, eagerJs = {};
      [].forEach.call(document.querySelectorAll('head link[rel="stylesheet"][href]'), function (l) {
        blockingCss[l.href] = 1;
      });
      [].forEach.call(document.querySelectorAll('head script[src], body > script[src]'), function (t) {
        if (!t.async) eagerJs[t.src] = 1;
      });

      var bins = {
        'blocking stylesheet': { n: 0, b: 0, unknown: 0 },
        'script in the head': { n: 0, b: 0, unknown: 0 },
        'fetched on arrival, async': { n: 0, b: 0, unknown: 0 },
        'fetched for a fold': { n: 0, b: 0, unknown: 0 },
        'his photograph and fonts': { n: 0, b: 0, unknown: 0 }
      };
      var deferredFiles = {};
      Object.keys(SECTIONS).forEach(function (id) {
        if (SECTIONS[id].css) deferredFiles[cssBase + SECTIONS[id].css] = id;
        if (SECTIONS[id].js) deferredFiles[jsBase + SECTIONS[id].js] = id;
      });

      performance.getEntriesByType('resource').forEach(function (e) {
        var kind;
        /* Deferred first. This file inserts a fold's stylesheet into the
           <head>, so by the time anyone calls this it is indistinguishable
           from one that blocked the first paint — except that it is in
           SECTIONS and the nine that blocked are not. */
        if (deferredFiles[e.name]) {
          /* #about is registered like a fold but is never one: its
             script is the question box under his bio, which is on
             screen the moment the page is. */
          kind = deferredFiles[e.name] === 'about'
            ? 'fetched on arrival, async'
            : 'fetched for a fold';
        } else if (blockingCss[e.name]) kind = 'blocking stylesheet';
        else if (eagerJs[e.name]) kind = 'script in the head';
        else if (/\.(jpe?g|png|gif|webp|avif|woff2?|ttf|otf)(\?|$)/i.test(e.name)) {
          kind = 'his photograph and fonts';
        } else if (e.name.indexOf(here) === 0) {
          kind = 'fetched on arrival, async';
        } else return;

        var bin = bins[kind];
        bin.n++;
        if (e.decodedBodySize) bin.b += e.decodedBodySize;
        else bin.unknown++;
      });

      var out = {}, total = 0, unknown = 0;
      Object.keys(bins).forEach(function (k) {
        var bin = bins[k];
        if (!bin.n) return;
        total += bin.b; unknown += bin.unknown;
        out[k] = bin.n + ' file' + (bin.n === 1 ? '' : 's') + ', ' +
          bin.b.toLocaleString() + ' bytes' +
          (bin.unknown ? ' (' + bin.unknown + ' served from cache with no body — not counted)' : '');
      });
      out['the document itself'] = (function () {
        var nav = performance.getEntriesByType('navigation')[0];
        if (!nav || !nav.decodedBodySize) return 'not reported by this browser';
        total += nav.decodedBodySize;
        return nav.decodedBodySize.toLocaleString() + ' bytes of HTML';
      })();
      out['in all, so far'] = total.toLocaleString() + ' bytes' +
        (unknown ? ' — and ' + unknown + ' file(s) the browser would not size' : '');
      out['still unfetched'] = (function () {
        var p = window.__load.pending().filter(function (id) { return id !== 'about'; });
        return p.length + ' of the ' + (Object.keys(SECTIONS).length - 1) +
          ' folds have cost you nothing: ' + (p.join(', ') || '(none)');
      })();
      return out;
    }
  };

  /* No IntersectionObserver: behave exactly as the markup used to, all
     of them at once. Nothing below this line is load-bearing. */
  if (!('IntersectionObserver' in window)) {
    loadAll();
    return;
  }

  /* 1200px of lead — on a phone, two screens of warning, which is more
     than one flick of a thumb covers before a stylesheet of 5-11 KB and
     a script of 5-19 KB have landed one after the other. Outrun it and
     you see the section's own prose in style.css's hands for a moment,
     and then the rest arrives. */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      load(e.target.id);
    });
  }, { rootMargin: '1200px 0px' });

  /* 8 December 2026: proximity stopped being the right signal for
     twenty-two of the twenty-three. Every finding is now a shut
     <details>, so a shut section is about 70px tall and all twenty-two
     of them come inside 1200px of the viewport within a flick or two of
     his bio — which would have fetched the lot on every arrival and
     quietly undone 10 November. A shut fold needs neither of its files:
     nothing of it is on screen but the one row in the index, and that
     row is dressed by css/fold.css, which blocks.

     So a fold's two files are fetched when somebody reaches for it: on
     the pointer arriving over its summary, on that summary taking
     keyboard focus, on the pointer going down, and on the fold actually
     opening. The first three are the lead that the 1200px used to buy —
     a hover or a Tab is worth a round trip or two before the click —
     and the fourth is the floor under them, for a fold opened by
     js/fold.js on an inbound link, by the open-all control, or by a
     visitor who clicks without a pointer ever hovering.

     Anything registered here that is not behind a fold keeps the
     observer. Today that is #about alone, whose entry is js/ask.js, the
     question box under his bio; it is the first thing below the hero,
     so it was never deferred in practice anyway. */
  Object.keys(SECTIONS).forEach(function (id) {
    var sec = document.getElementById(id);
    var fold = sec.querySelector('details[data-fold]');

    if (!fold) { io.observe(sec); return; }
    if (fold.open) { load(id); return; }

    var warm = function () { load(id); };
    var sum = fold.querySelector('summary');
    if (sum) {
      sum.addEventListener('pointerenter', warm);
      sum.addEventListener('pointerdown', warm);
      sum.addEventListener('focus', warm);
    }
    fold.addEventListener('toggle', function () { if (fold.open) load(id); });
  });

  /* ---------- jumping, which needs more care than scrolling ----------

     A jump is the awkward case, and the first version of this file got
     it wrong. Click a destination in the navigator and the browser
     starts a smooth scroll towards where that section is *now*. Sections
     between here and there then swap their rigs in for their fallbacks,
     the document grows underneath the moving scroll, and you land three
     sections short of what you asked for. The navigator duly named the
     wrong one.

     So a hash navigation does two things. It gives up on being lazy —
     you have asked to be somewhere else in the document, so the whole
     document loads, which is what the markup used to do on every visit
     regardless — and it then watches for the scrolling to stop and
     corrects the landing if the growth moved it. Both are bounded: the
     correction gives up after three seconds, and any sign of the
     visitor scrolling for themselves abandons it at once. If this block
     did nothing at all, the jump would still happen; it would just be
     imprecise.

     Stylesheets made this block matter more rather than less: a
     stylesheet landing changes a section's height as surely as a rig
     does, and the three-second window now has to cover both. */

  var mark = null;        /* the element we are trying to land on */
  var until = 0;          /* after this, stop trying */
  var settle = 0;

  function offBy() {
    /* Against the same 62px scroll-margin the stylesheet puts on every
       section, which is what scrollIntoView() honours. */
    return Math.abs(mark.getBoundingClientRect().top - 62);
  }

  function correct() {
    settle = 0;
    if (!mark) return;
    if (Date.now() > until) { mark = null; return; }
    if (offBy() > 6) mark.scrollIntoView();
  }

  function watch() {
    if (!mark) return;
    if (settle) clearTimeout(settle);
    settle = setTimeout(correct, 160);
  }

  function anchor(id) {
    var el = id && document.getElementById(id);
    if (!el) return;
    /* Until 8 December this was loadAll(): a jump could grow any section
       between here and there, so laziness was given up on the spot.
       Shut folds cannot grow — the only section a jump changes the
       height of is the one js/fold.js opens, which is this one. So the
       jump now costs the destination's two files and nothing else, and
       the correction below still watches, because that one section
       growing is exactly the case it was written for. */
    load(id);
    mark = el;
    until = Date.now() + 3000;
    watch();
  }

  function abandon() {
    mark = null;
    if (settle) { clearTimeout(settle); settle = 0; }
  }

  window.addEventListener('scroll', watch, { passive: true });

  /* Anything that is the visitor moving the page themselves. A keydown
     or a mousedown that is *about* to open a link arrives before the
     click that calls anchor(), so this never cancels the jump it
     preceded. */
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) {
    window.addEventListener(t, abandon, { passive: true, capture: true });
  });

  /* Capture phase, so this runs before the navigator closes its sheet. */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var a = t && t.closest ? t.closest('a[href^="#"]') : null;
    if (a) anchor(a.getAttribute('href').slice(1));
  }, true);

  window.addEventListener('hashchange', function () {
    anchor((location.hash || '').slice(1));
  });

  /* An inbound link may already point somewhere. The browser has done
     its own fragment scroll by now; this loads the document and holds
     the landing while it grows. */
  if (location.hash) anchor(location.hash.slice(1));

  /* Print asks for the whole document, not the part that was visited.
     On a cold load the fetches will not finish before the dialog opens;
     a second print gets everything. */
  window.addEventListener('beforeprint', loadAll);
})();
