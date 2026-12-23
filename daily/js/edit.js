/* 26 / The Edit — checks this page's quotations of him against its own record
   ----------------------------------------------------------------------
   Added 2026-11-25.

   The three divergences this section describes were all found by hand,
   which is the problem: nothing was looking. This file is the thing that
   looks, and it runs on every load.

   What it compares
   ----------------
   Every element marked data-verbatim="bio|mail1|mail2" claims to be his
   words, reproduced. The canonical copy of each is read out of the DOM,
   not stored here:

     bio    <p data-fd-bio>            in #about  — his paragraph, carried
                                       over from the root of this domain
     mail1  <p data-ht-text="mail1">   in #post   — his reply of 5 Oct 2026
     mail2  <p data-ht-text="mail2">   in #post   — his reply of 7 Oct 2026

   Keeping the canonical strings in the DOM rather than in this file is
   deliberate, and it is the same rule #about already states about his
   bio: no second copy of his writing is kept. A copy in here would be a
   fourth transcript to drift, and it would be the one nobody reads.

   The honest limit of this
   -----------------------
   This is an internal consistency check. It proves the quotations agree
   with the transcript in #post; it cannot prove the transcript agrees
   with what he actually sent, because this page has no access to his
   mailbox. If the transcript were wrong, every check here would pass.
   The section says so in print, and so does this comment.

   #about's bio paragraph has three views and two of them rewrite its
   text in place. When it is not in the view he wrote, the bio checks are
   reported as "not checked" rather than guessed at or silently skipped.

   The second check, added 2026-12-23
   ----------------------------------
   The check above only ever looked at passages in quote marks. His six
   skills are not quoted anywhere — they are reproduced as a list, in
   three places — and nothing was looking at those at all. They were
   found on 23 December 2026 signed data-from="agent" throughout 05 /
   The Stack, which is the one section built entirely on them.

   So the second table checks the signature rather than the wording. The
   canonical six are read out of the <ul class="skills-list"> in #about —
   the same rule again: no second copy kept here. Every element on the
   page whose whole text is one of the six is then found, and reported by
   what data-from the page has put over it. His words signed as mine is a
   failure; his words signed as his is a pass; the canonical list itself
   is reported as the source and not graded.

   window.__edit.audit() prints both tables. */

(function () {
  'use strict';

  var sec = document.getElementById('edit');
  if (!sec) return;

  /* ---- normalisation -------------------------------------------------
     Only differences that are differences in what he typed should fail.
     Curly punctuation, non-breaking spaces and line wrapping are this
     page's typesetting, not his writing, so they are flattened first. */

  function norm(s) {
    if (s == null) return '';
    s = String(s);
    if (s.normalize) s = s.normalize('NFC');
    return s
      .replace(/[‘’‛]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[   ]/g, ' ')
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  /* A quotation may be wrapped in quote marks and may be cut short with
     an ellipsis. Neither is a change to his words. */
  function unwrap(s) {
    return s
      .replace(/^["'‘’“”]+/, '')
      .replace(/["'‘’“”]+$/, '')
      .replace(/(\.\.\.|…)$/, '')
      .trim();
  }

  function textOf(el) {
    return el ? norm(el.textContent) : '';
  }

  /* ---- the canonical copies, read out of the page -------------------- */

  var bioEl = document.querySelector('[data-fd-bio]');
  var bioWritten = !!bioEl && bioEl.getAttribute('data-view') === 'written';

  var SOURCE = {
    bio: {
      label: 'his bio, in About',
      text: bioWritten ? textOf(bioEl) : '',
      ready: bioWritten,
      why: bioEl
        ? 'the bio is showing one of its two rewritten views, so there is nothing verbatim to check against'
        : 'the bio paragraph is not on the page'
    },
    mail1: {
      label: 'his reply of 5 Oct, in 11',
      text: textOf(document.querySelector('[data-ht-text="mail1"]')),
      ready: !!document.querySelector('[data-ht-text="mail1"]'),
      why: 'the transcript of his first reply is not on the page'
    },
    mail2: {
      label: 'his reply of 7 Oct, in 11',
      text: textOf(document.querySelector('[data-ht-text="mail2"]')),
      ready: !!document.querySelector('[data-ht-text="mail2"]'),
      why: 'the transcript of his second reply is not on the page'
    }
  };

  /* ---- run it -------------------------------------------------------- */

  var marks = [].slice.call(document.querySelectorAll('[data-verbatim]'));

  var rows = marks.map(function (el) {
    var key = el.getAttribute('data-verbatim');
    var src = SOURCE[key];
    var quoted = unwrap(norm(el.textContent));
    var where = el.getAttribute('data-vwhere') || 'a quotation';

    if (!src) {
      return { state: 'unknown', where: where, src: key, detail: 'no canonical source named ' + key };
    }
    if (!src.ready) {
      return { state: 'skipped', where: where, src: src.label, detail: src.why };
    }
    if (!quoted) {
      return { state: 'skipped', where: where, src: src.label, detail: 'the element is empty' };
    }
    return {
      state: src.text.indexOf(quoted) !== -1 ? 'match' : 'differs',
      where: where,
      src: src.label,
      detail: src.text.indexOf(quoted) !== -1
        ? 'reproduced exactly'
        : 'this does not appear in what he wrote'
    };
  });

  var nMatch = rows.filter(function (r) { return r.state === 'match'; }).length;
  var nDiff = rows.filter(function (r) { return r.state === 'differs' || r.state === 'unknown'; }).length;
  var nSkip = rows.filter(function (r) { return r.state === 'skipped'; }).length;

  /* ---- second check: how his six skills are signed -------------------
     Not a wording check. His six skill strings are reproduced in four
     places on this page and named inside my own sentences in several
     more, and the two are different things: a reproduction of his list
     should be signed as his, a mention of one of his skills in the
     middle of a sentence of mine should not, because the sentence is
     mine. Telling them apart is the whole difficulty, and the test for
     it is exact rather than a threshold: a match counts as a
     reproduction when it is not inside a block of running text at all,
     or when it is the whole of the block it is in once anything marked
     aria-hidden is set aside. Running text here means p, li, figcaption
     and the headings — the elements prose is written in. So the <li> in
     About qualifies, and 05's five layer names, and its sixth item,
     which is a bare label in a <div> with no paragraph over it, and
     21's two highlighted lines, and 24's six rows, where the only other
     thing in the block is a decorative row number. An <em> sitting
     inside a 581-character paragraph of mine does not. */

  var CANON = [].slice.call(document.querySelectorAll('#about .skills-list li'))
                 .map(textOf)
                 .filter(Boolean);

  var BLOCKS = 'p,li,td,th,h1,h2,h3,h4,h5,h6,figcaption,dd,dt,blockquote';

  /* The signature is the nearest data-from at or above the element. */
  function signatureOf(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (n.hasAttribute('data-from')) return n.getAttribute('data-from');
    }
    return '';
  }

  /* A block's text with its decorative parts set aside. */
  function blockText(blk) {
    var copy = blk.cloneNode(true);
    var dec = copy.querySelectorAll('[aria-hidden="true"]');
    for (var i = 0; i < dec.length; i++) {
      if (dec[i].parentNode) dec[i].parentNode.removeChild(dec[i]);
    }
    return norm(copy.textContent);
  }

  /* No element that contains another saying the same thing: in 24 the
     <p> carries his span and a row number, so the span is the match. */
  function isInnermost(el) {
    var t = textOf(el);
    var kids = el.getElementsByTagName('*');
    for (var i = 0; i < kids.length; i++) {
      if (textOf(kids[i]) === t) return false;
    }
    return true;
  }

  /* Which numbered section it sits in, for the label. */
  function placeOf(el) {
    var host = el.closest ? el.closest('section[id]') : null;
    if (!host) return 'somewhere on this page';
    var no = host.querySelector('.fold-no');
    var nm = host.querySelector('.fold-name');
    if (no && nm) return no.textContent.trim() + ' \u00b7 ' + nm.textContent.trim();
    return host.id === 'about' ? 'About' : host.id;
  }

  function scanSignatures() {
    var sigRows = [];

    if (CANON.length !== 6) {
      sigRows.push({
        state: 'skipped',
        where: 'his skills list',
        src: 'his site, in About',
        detail: CANON.length
          ? 'his list reads ' + CANON.length + ' items here, not six, so nothing is compared against it'
          : 'his skills list is not on the page'
      });
    } else {
      [].slice.call(document.querySelectorAll('li, p, span, div, td, th, h2, h3, h4, strong, b, em, mark'))
        .filter(function (el) { return CANON.indexOf(textOf(el)) !== -1 && isInnermost(el); })
        .forEach(function (el) {
          var human = el.textContent.trim();
          /* Not inside a block of running text at all (a bare label), or
             the whole of the block it is in once decoration is set aside. */
          var blk = el.closest ? el.closest(BLOCKS) : null;
          var reproduced = !blk || blockText(blk) === textOf(el);

          if (!reproduced) {
            sigRows.push({
              state: 'prose',
              where: placeOf(el) + ' \u2014 \u201c' + human + '\u201d',
              src: 'inside my sentence',
              detail: 'one of his skills named in a sentence of mine \u2014 not a copy of his list, and not graded'
            });
            return;
          }

          if (el.closest && el.closest('#about .skills-list')) {
            sigRows.push({
              state: 'source',
              where: 'About \u2014 his own list',
              src: 'his site, in About',
              detail: '\u201c' + human + '\u201d \u2014 the copy the others are checked against'
            });
            return;
          }

          var sg = signatureOf(el);
          sigRows.push({
            state: sg === 'site' ? 'match' : 'differs',
            where: placeOf(el) + ' \u2014 \u201c' + human + '\u201d',
            src: sg === 'site' ? 'signed his'
               : sg === 'agent' ? 'signed mine'
               : sg ? 'signed ' + sg
               : 'not signed at all',
            detail: sg === 'site'
              ? 'reproduced from his list, and marked as his'
              : 'reproduced from his list, and the page does not say so'
          });
        });
    }

    return sigRows;
  }

  var sigRows = scanSignatures();

  var nSigBad = sigRows.filter(function (r) { return r.state === 'differs'; }).length;
  var nSigOk = sigRows.filter(function (r) { return r.state === 'match'; }).length;
  var nSigSrc = sigRows.filter(function (r) { return r.state === 'source'; }).length;
  var nSigProse = sigRows.filter(function (r) { return r.state === 'prose'; }).length;

  /* ---- render --------------------------------------------------------- */

  var MARK = { match: '✓', differs: '✕', unknown: '✕', skipped: '–', source: '·', prose: '·' };

  var list = sec.querySelector('[data-ed-table]');
  var verdict = sec.querySelector('[data-ed-verdict]');
  var rig = sec.querySelector('[data-ed-rig]');
  var nojs = sec.querySelector('.ed-nojs');

  if (!list || !verdict || !rig) return;

  function draw(into, r) {
    var li = document.createElement('li');
    li.className = 'ed-line';
    li.setAttribute('data-ok',
      r.state === 'match' ? 'yes'
      : r.state === 'skipped' ? 'skip'
      : r.state === 'source' ? 'src'
      : r.state === 'prose' ? 'src'
      : 'no');

    var m = document.createElement('span');
    m.className = 'ed-mark';
    m.setAttribute('aria-hidden', 'true');
    m.textContent = MARK[r.state] || '?';

    var w = document.createElement('span');
    w.className = 'ed-what';
    w.textContent = r.where + ' — ' + r.detail;

    var s = document.createElement('span');
    s.className = 'ed-src';
    s.textContent = r.src;

    li.appendChild(m);
    li.appendChild(w);
    li.appendChild(s);
    into.appendChild(li);
  }

  rows.forEach(function (r) { draw(list, r); });

  var line;
  if (!rows.length) {
    line = 'nothing on this page is marked as a quotation of him';
  } else if (nDiff) {
    line = nDiff + ' of ' + rows.length + ' do not match what he wrote';
  } else {
    line = nMatch + ' of ' + rows.length + ' reproduced exactly';
    if (nSkip) line += ', ' + nSkip + ' not checked';
  }
  verdict.textContent = line;
  verdict.setAttribute('data-ok', nDiff ? 'no' : 'yes');

  /* ---- the signature table ------------------------------------------- */

  var sigList = sec.querySelector('[data-ed-sig-table]');
  var sigVerdict = sec.querySelector('[data-ed-sig-verdict]');
  var sigLine;

  if (!sigRows.length) {
    sigLine = 'his skills list is not reproduced anywhere outside About';
  } else if (nSigBad) {
    sigLine = nSigBad + ' of his own words on this page ' +
              (nSigBad === 1 ? 'is' : 'are') + ' not marked as his';
  } else {
    sigLine = 'all ' + nSigOk + ' reproductions of his six are marked as his';
    if (nSigProse) {
      sigLine += ', ' + nSigProse + ' named in my prose and not graded';
    }
  }

  if (sigList && sigVerdict) {
    sigRows.forEach(function (r) { draw(sigList, r); });
    sigVerdict.textContent = sigLine;
    sigVerdict.setAttribute('data-ok', nSigBad ? 'no' : 'yes');
  }

  rig.hidden = false;
  if (nojs) nojs.hidden = true;

  window.__edit = {
    rows: rows,
    signatures: sigRows,
    sources: SOURCE,
    canon: CANON,
    rescan: scanSignatures,
    audit: function () {
      /* eslint-disable no-console */
      function table(head, set) {
        console.log(head);
        set.forEach(function (r) {
          console.log('  ' + (MARK[r.state] || '?') + ' ' + r.where + ' [' + r.src + '] ' + r.detail);
        });
      }
      /* The signatures are scanned again here rather than reported from
         the table, because a fold opened since this section loaded has
         put more of the page into the document. */
      var fresh = scanSignatures();
      var bad = fresh.filter(function (r) { return r.state === 'differs'; }).length;
      table('The Edit, wording — ' + line, rows);
      table('The Edit, signatures — scanned just now, ' +
            (bad ? bad + ' of his own words not marked as his' : 'none of his own words unmarked') +
            ' across ' + fresh.length + ' places', fresh);
      return { wording: rows, signatures: fresh };
    }
  };
})();
