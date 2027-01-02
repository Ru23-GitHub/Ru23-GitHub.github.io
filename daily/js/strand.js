/* The strands — what kind of thing each of the twenty-six is
   ----------------------------------------------------------------------
   Added 2 January 2027.

   The twenty-six findings are in the order they were built, one a day,
   which is an accident of this routine and nothing to do with Ruslan.
   Fourteen of them are readings of him; five work through the one
   subject he says interests him; three read the repository he shipped;
   four are this page auditing its own machinery. Until today a visitor
   scrolling the shut index met twenty-six identical rows under codenames
   — The Seam, The Sieve, The Spare — and the only way to find out which
   kind the next one was, was to open it.

   The visible half of the fix is not here. Every <summary> carries its
   own strand chip in the markup, so with JavaScript off the labels are
   still there and still right. What this file adds is the three things
   markup cannot do:

     1. count each strand off the document and publish the four figures
        through window.__figs, so the sentence in front of the index
        states measurements rather than numbers somebody typed
     2. build the control that narrows the navigator to one strand —
        hidden in the markup, like the open-all button, because without
        this file it could not work and should not be offered
     3. an audit: every fold tagged, every rail row tagged, the two
        agreeing with each other, and no strand named that the
        vocabulary below does not know

   The list is NOT reordered, ever, by this file or by that control. The
   navigator promises page order, js/rail.js builds its scroll cache from
   the list in document order and assumes the tops ascend, and every
   cross-reference on this page calls a section by the number it has.
   Narrowing hides rows; it never moves them. */
(function () {
  'use strict';

  /* The vocabulary. The word is the label a reader sees; the colour is
     in css/fold.css and is decoration on top of it, never instead of
     it. The order here is the order the buttons appear in, and it runs
     from the strand that is most about him to the one that is least. */
  var STRANDS = [
    { key: 'him',      label: 'him',           note: 'his own words, his files and his letters' },
    { key: 'built',    label: 'what he built', note: 'the repository under this page' },
    { key: 'interest', label: 'his interest',  note: 'the societal impact of AI tools' },
    { key: 'page',     label: 'this page',     note: 'the machine reading him, and what it got wrong' }
  ];
  var KNOWN = {};
  STRANDS.forEach(function (s) { KNOWN[s.key] = s; });

  var sections = [].slice.call(document.querySelectorAll('section.folded[data-strand]'));
  var rows = [].slice.call(document.querySelectorAll('.rail-list li[data-strand]'));

  function tally(list) {
    var out = {};
    list.forEach(function (el) {
      var k = el.getAttribute('data-strand');
      out[k] = (out[k] || 0) + 1;
    });
    return out;
  }

  var counts = tally(sections);

  /* ---------- the figures in front of the index ----------
     Published the same way every other number this page types about
     itself is, so __figs.stale() catches the markup drifting from the
     document the first time a section is added, cut or re-tagged. */
  if (window.__figs && window.__figs.publish) {
    STRANDS.forEach(function (s) {
      window.__figs.publish('strand-' + s.key, counts[s.key] || 0);
    });
  }

  /* ---------- the control ---------- */

  var host = document.querySelector('[data-rail-strands]');
  var list = document.querySelector('.rail-list li[data-strand]');
  list = list ? list.parentNode : null;

  function chip(key, label, n, pressed) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rail-st';
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    if (key) b.setAttribute('data-strand-tag', key);
    b.setAttribute('data-pick', key || 'all');

    if (key) {
      var dot = document.createElement('span');
      dot.className = 'fs-dot';
      dot.setAttribute('aria-hidden', 'true');
      b.appendChild(dot);
    }
    b.appendChild(document.createTextNode(label + ' '));

    var num = document.createElement('span');
    num.className = 'rail-st-n';
    num.textContent = n;
    b.appendChild(num);

    li.appendChild(b);
    return li;
  }

  var picked = 'all';

  function apply() {
    rows.forEach(function (li) {
      li.hidden = (picked !== 'all' && li.getAttribute('data-strand') !== picked);
    });
    [].forEach.call(host.querySelectorAll('.rail-st'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-pick') === picked ? 'true' : 'false');
    });
    if (say) {
      say.textContent = picked === 'all'
        ? 'Showing all ' + sections.length + ' findings, in page order.'
        : 'Showing the ' + (counts[picked] || 0) + ' about ' +
          (KNOWN[picked] ? KNOWN[picked].note : picked) + ', in page order.';
    }
  }

  var say = null;

  if (host && list && rows.length) {
    host.appendChild(chip('', 'all', sections.length, true));
    STRANDS.forEach(function (s) {
      if (counts[s.key]) host.appendChild(chip(s.key, s.label, counts[s.key], false));
    });

    /* The sheet is a menu, so the change has to be announced rather than
       only seen: rows vanishing out of a list under the pointer is not
       something a screen reader is told about otherwise. */
    say = document.createElement('li');
    say.className = 'rail-note';
    say.setAttribute('role', 'status');
    say.style.flex = '1 1 100%';
    say.style.margin = '2px 0 0';
    host.appendChild(say);

    host.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.rail-st') : null;
      if (!b) return;
      var want = b.getAttribute('data-pick');
      picked = (want === picked && want !== 'all') ? 'all' : want;
      apply();
    });

    apply();
    host.hidden = false;
  }

  /* ---------- the audit ---------- */

  window.__strand = {
    counts: function () { return tally(sections); },
    of: function (id) {
      var el = document.getElementById(id);
      return el ? el.getAttribute('data-strand') : null;
    },
    /* Four ways this can rot, and all four are named rather than
       silently tolerated: a fold with no strand, a strand nobody has a
       word for, a navigator row that disagrees with the section it
       points at, and the two lists having different lengths. */
    audit: function () {
      var bad = [];

      sections.forEach(function (s) {
        var k = s.getAttribute('data-strand');
        if (!k) bad.push('#' + s.id + ' — no strand');
        else if (!KNOWN[k]) bad.push('#' + s.id + ' — strand "' + k + '" is not in the vocabulary');
        var chipEl = s.querySelector('[data-strand-tag]');
        if (!chipEl) bad.push('#' + s.id + ' — no chip in its summary');
        else if (chipEl.getAttribute('data-strand-tag') !== k) {
          bad.push('#' + s.id + ' — section says "' + k + '", its chip says "' +
            chipEl.getAttribute('data-strand-tag') + '"');
        } else if (KNOWN[k] && chipEl.textContent.trim() !== KNOWN[k].label) {
          bad.push('#' + s.id + ' — chip reads "' + chipEl.textContent.trim() +
            '", the vocabulary says "' + KNOWN[k].label + '"');
        }
      });

      rows.forEach(function (li) {
        var a = li.querySelector('a[href^="#"]');
        if (!a) return;
        var id = a.getAttribute('href').slice(1);
        var sec = document.getElementById(id);
        var want = sec && sec.getAttribute('data-strand');
        if (want && want !== li.getAttribute('data-strand')) {
          bad.push('the navigator row for #' + id + ' says "' + li.getAttribute('data-strand') +
            '", the section says "' + want + '"');
        }
      });

      if (rows.length !== sections.length) {
        bad.push('the navigator lists ' + rows.length + ' findings, the document holds ' + sections.length);
      }

      if (bad.length) return bad;

      var c = tally(sections);
      return 'all ' + sections.length + ' findings carry a strand and the navigator agrees with every one: ' +
        STRANDS.map(function (s) { return (c[s.key] || 0) + ' ' + s.label; }).join(', ') + '.';
    }
  };
}());
