/* The folds — opening the right one when somebody asks for it
   ----------------------------------------------------------------------
   Added 8 December 2026 with css/fold.css. Everything load-bearing about
   a fold is the browser's: <details> opens on a click, on Enter, on
   Space, and reports its state to a screen reader, with none of this
   file running. Delete it and the page is still twenty-five things you
   can open — it just will not open one for you.

   What it adds is the four cases the element cannot do for itself:

     1. an inbound link to a shut fold. The navigator, the eight-fact
        list under his bio, the question box and the cross-references
        between findings all point at a section id. A fragment jump to a
        shut <details> lands on a closed row and shows nothing, so the
        fold on the way to the target is opened first. js/load.js then
        holds the landing while the document grows underneath it, which
        is the same correction it has run since 6 November for rigs
        swapping in.
     2. the same from the address bar, on arrival and on hashchange.
     3. one control that opens all twenty-five, for the reading the page
        offered by default until today. The button is hidden in the
        markup and shown here, because without this file it could not
        work and should not be offered.
     4. printing. A shut fold prints shut; all twenty-five are opened on
        beforeprint and put back exactly as they were afterwards. */
(function () {
  'use strict';

  var folds = [].slice.call(document.querySelectorAll('details[data-fold]'));
  if (!folds.length) return;

  /* The fold an element is inside, if any. Walks up rather than using
     closest() with an attribute selector so it behaves the same if the
     target is an SVG node inside an exhibit. */
  function foldFor(el) {
    while (el && el.nodeType === 1 && el !== document.body) {
      if (el.tagName === 'DETAILS' && el.hasAttribute('data-fold')) return el;
      el = el.parentNode;
    }
    return null;
  }

  /* Open whatever fold a hash points into: the fold the target is
     inside, or — when the target is the <section> itself, which is what
     every link on this page uses — the fold it contains. */
  function openAt(hash) {
    if (!hash || hash.charAt(0) !== '#' || hash.length < 2) return;
    var el = null;
    try { el = document.getElementById(decodeURIComponent(hash.slice(1))); }
    catch (e) { el = document.getElementById(hash.slice(1)); }
    if (!el) return;
    var f = foldFor(el) || el.querySelector('details[data-fold]');
    if (f && !f.open) f.open = true;
  }

  /* Capture phase, so the fold is open before the browser begins its
     smooth scroll towards where the target is now. */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var a = t && t.closest ? t.closest('a[href^="#"]') : null;
    if (a) openAt(a.getAttribute('href'));
  }, true);

  window.addEventListener('hashchange', function () { openAt(location.hash); });

  /* On arrival the browser has already done its fragment scroll against
     a shut fold and landed short. Opening it here and asking for the
     element again is the correction; js/load.js keeps correcting for
     three seconds after, as the section's stylesheet and script land. */
  if (location.hash) {
    openAt(location.hash);
    var mark = document.getElementById(location.hash.slice(1));
    if (mark) requestAnimationFrame(function () { mark.scrollIntoView(); });
  }

  /* ---------- open all twenty-five ---------- */

  var btn = document.querySelector('[data-fold-all]');
  if (btn) {
    /* Spelled out, because every other count in this page's prose is.
       The numeral is the floor if the list ever outgrows the words. */
    var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six',
      'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
      'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
      'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three',
      'twenty-four', 'twenty-five', 'twenty-six'];
    var n = WORDS[folds.length] || String(folds.length);

    var label = function () {
      var shut = folds.some(function (f) { return !f.open; });
      btn.textContent = (shut ? 'Open all ' : 'Close all ') + n;
    };

    btn.addEventListener('click', function () {
      var want = folds.some(function (f) { return !f.open; });
      folds.forEach(function (f) { f.open = want; });
      label();
    });

    folds.forEach(function (f) { f.addEventListener('toggle', label); });

    label();
    btn.hidden = false;
  }

  /* ---------- printing ---------- */

  var restore = null;

  window.addEventListener('beforeprint', function () {
    restore = folds.map(function (f) { return f.open; });
    folds.forEach(function (f) { f.open = true; });
  });

  window.addEventListener('afterprint', function () {
    if (!restore) return;
    folds.forEach(function (f, i) { f.open = restore[i]; });
    restore = null;
  });

  window.__fold = {
    all: function () { return folds.map(function (f) { return { id: f.id, open: f.open }; }); },
    open: function (id) { openAt('#' + id); },
    /* Every in-page link on this page should reach something: either a
       target that is not behind a fold, or a fold this file can open.
       A link to an id that does not exist is the failure this names. */
    audit: function () {
      var bad = [];
      [].forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
        var h = a.getAttribute('href');
        if (h.length < 2) return;
        if (!document.getElementById(h.slice(1))) bad.push(h + ' — no such id');
      });
      return bad.length ? bad : 'every in-page link resolves; ' + folds.length + ' folds';
    }
  };
})();
