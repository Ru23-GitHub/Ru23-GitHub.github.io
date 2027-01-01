/* The open question, aged in the visitor's browser
   ----------------------------------------------------------------------
   Added 2026-12-17. No section of its own, no stylesheet of its own: it
   fills a handful of spans inside #about and nothing else.

   Why it exists. Two of the four things Ruslan's bio says he does in his
   free time — traveling and cooking — are blanks on this page, and the
   digest under his bio says so. What it said was "a letter asking for one
   dish he makes has been out since 8 October 2026", which is true, stays
   true, and tells a visitor nothing about whether that is a fortnight or
   a year. It was seventy days on the morning this was written, and it
   gets one day longer every night with nobody retyping it.

   So the date stays typed in the markup — it is a fact, it never rots —
   and the elapsed time is measured from it here, the way every other
   number this page states about itself is measured rather than typed.
   This deliberately does NOT go through window.__figs: that mechanism
   compares the measurement against the words in the file and reports a
   disagreement so a later run can retype them, and a figure designed to
   change daily would sit in that report forever and drown the signal.
   The typed fallback is therefore written so that it is correct with the
   script and correct without it — "no answer since", not "no answer for
   seventy days" — and the script adds the duration rather than
   contradicting anything.

   The clock is the visitor's. A machine with a wrong date gets a wrong
   number here, which is why the date itself is the thing in the markup
   and the duration is the thing derived from it, and not the other way
   round.

   It also watches the question box's output, because two of js/ask.js's
   answers quote the same date. Rather than reach into that file's
   thirty-three answer strings and have them render a live number, the
   answers carry the same placeholder spans and this fills them whenever
   the box writes one.

   1 January 2027: it now measures his two answers as well as his one
   silence. Until today the digest timed exactly one thing about him —
   the letter he has not answered, counted to the day and growing every
   night — while the two letters he did answer carried a bare date and
   no duration at all. The only measured fact about Ruslan in his own
   block was a silence, which is a poor way to describe somebody who
   replied to the first letter in under an hour and to the second in
   under two.

   The two turnarounds are not typed here either. They are read off the
   <time datetime> stamps in 11 · The Correspondence — [data-po-sent]
   and [data-po-replied] inside each [data-po-ex] — which are in the
   document from the first byte whether or not that fold is ever opened,
   so there is one copy of each timestamp on this page and this file
   owns none of them. If 11 is re-worded, these move with it; if a stamp
   goes missing the typed fallback stands. That fallback is written to
   be true with the script and without it: "answered the same day" is
   what both stamps say, and the script only makes it exact. */
(function () {
  'use strict';

  var since = document.querySelector('[data-open-since]');
  if (!since) return;

  var iso = since.getAttribute('datetime');
  if (!iso) return;

  /* Both ends at UTC midnight, so the answer is a whole number of days
     and does not swing by one with the hour the page is opened. */
  var sent = Date.parse(iso + 'T00:00:00Z');
  if (!sent) return;

  var now = new Date();
  var today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  var days = Math.floor((today - sent) / 86400000);

  /* A letter dated in the future, or a clock set before it was sent, is
     a broken premise rather than a small number: leave the markup alone
     and let the typed fallback stand. */
  if (!isFinite(days) || days < 0) return;

  var plain = days === 1 ? '1 day' : days + ' days';

  var PHRASES = {
    /* "...and has had no answer <for seventy days>." */
    'open-for': days === 0 ? 'today' : 'for ' + plain,
    /* the pill at the foot of the same row */
    'open-flag': 'asked 8 Oct 2026 \u00b7 ' + plain + ', no reply',
    /* "...the open one is the kitchen below: <unanswered for 70 days>." */
    'open-queue': days === 0 ? 'sent today' : 'unanswered for ' + plain,
    /* "...and has not answered <for seventy days>." in the question box */
    'open-wait': days === 0 ? 'today' : 'for ' + plain
  };

  var filled = 0;

  function fill(root) {
    Object.keys(PHRASES).forEach(function (key) {
      var nodes = root.querySelectorAll ? root.querySelectorAll('[data-' + key + ']') : [];
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].hasAttribute('data-open-done')) continue;
        nodes[i].textContent = PHRASES[key];
        nodes[i].setAttribute('data-open-done', '');
        filled++;
      }
    });
  }

  fill(document);

  /* The question box renders an answer into [data-ask-out] long after
     this file has run, and two of those answers carry these spans. */
  var out = document.querySelector('[data-ask-out]');
  if (out && window.MutationObserver) {
    new MutationObserver(function () { fill(out); })
      .observe(out, { childList: true, subtree: true });
  }

  /* ---- his two answers, measured off 11 · The Correspondence --------
     One [data-open-turn="NN"] span in the digest per letter, NN being
     the same id the letter carries in that section. A letter with no
     reply stamp (03) has no span and is handled above as the open one. */
  var turns = {};

  [].slice.call(document.querySelectorAll('[data-po-ex]')).forEach(function (ex) {
    var id = ex.getAttribute('data-po-ex');
    var a = ex.querySelector('[data-po-sent]');
    var b = ex.querySelector('[data-po-replied]');
    if (!id || !a || !b) return;

    var t0 = Date.parse(a.getAttribute('datetime') || '');
    var t1 = Date.parse(b.getAttribute('datetime') || '');
    if (!t0 || !t1 || t1 <= t0) return;

    /* Floored to whole minutes, which is how 11 prints the same two
       gaps, so the digest cannot read as disagreeing with the section
       it was measured from. */
    var mins = Math.floor((t1 - t0) / 60000);
    var h = Math.floor(mins / 60);
    var m = mins % 60;

    var said;
    if (h === 0) said = m + (m === 1 ? ' minute' : ' minutes');
    else if (m === 0) said = h + (h === 1 ? ' hour' : ' hours');
    else said = h + (h === 1 ? ' hour ' : ' hours ') + m + (m === 1 ? ' minute' : ' minutes');

    turns[id] = { minutes: mins, said: said };
  });

  var turnsFilled = 0;

  Object.keys(turns).forEach(function (id) {
    var nodes = document.querySelectorAll('[data-open-turn="' + id + '"]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = 'answered in ' + turns[id].said;
      nodes[i].setAttribute('data-open-done', '');
      turnsFilled++;
    }
  });

  window.__open = {
    days: days,
    sent: iso,
    phrases: PHRASES,
    turns: turns,
    audit: function () {
      var orphans = [].slice.call(document.querySelectorAll('[data-open-for],[data-open-flag],[data-open-queue],[data-open-wait]'))
        .filter(function (el) { return !el.hasAttribute('data-open-done'); }).length;
      var stranded = [].slice.call(document.querySelectorAll('[data-open-turn]'))
        .filter(function (el) { return !el.hasAttribute('data-open-done'); })
        .map(function (el) { return el.getAttribute('data-open-turn'); });
      return 'letter of ' + iso + ', unanswered for ' + plain +
        '; ' + filled + ' span(s) filled, ' + orphans + ' left as typed' +
        '; turnarounds measured: ' + Object.keys(turns).map(function (id) {
          return id + ' ' + turns[id].said;
        }).join(', ') + ' (' + turnsFilled + ' shown' +
        (stranded.length ? ', still typed: ' + stranded.join(', ') : '') + ')';
    }
  };
})();
