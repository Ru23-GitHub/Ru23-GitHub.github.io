/* The floor — his seven protected things, checked where people can see it
   ----------------------------------------------------------------------
   Added 2026-12-20. This code is not new: it ran from 1 November inside
   the since-deleted js/handover.js, which was fetched only when somebody
   reached for fold 07. That put the one live assurance this page offers a cold visitor —
   that an unreviewed nightly agent has not quietly dropped his name, his
   words, his face or his three doors — behind a codename, three screens
   down, in a fold most arrivals never open. So it moved out here, to the
   line between his own block and the twenty-three arguments about him,
   and became eager: no fold, no fetch, no codename.

   Rule two of daily/PROMPT.md — his file, which this routine may read
   and may never change — lists five bullets the page must keep in some
   visible, reachable form. The last bullet is three links, so the list
   protects seven things. Seven selectors, run against the document the
   visitor already has, each reported with the number of places it is
   found in.

   What this is NOT: proof that the rule is met. It shows the elements
   are in the markup — not that they are visible, legible, or findable by
   a stranger, and no selector can tell the difference. Nor is it the
   real guard, since an agent free to delete the seven is equally free to
   delete this file. The guard is the pre-commit check in his brief and a
   git history nobody rewrites. What it is good for is that the claim is
   performed in front of you rather than asserted at you — and it did
   once catch this page miscounting his own rule as six things.

   With this file absent the block never appears and the typed line in
   its place names all seven and points at them, which is true on any
   day. window.__floor.audit() reports what it found. */
(function () {
  'use strict';

  var box  = document.querySelector('[data-floor]');
  var list = document.querySelector('[data-floor-list]');
  var sum  = document.querySelector('[data-floor-sum]');
  var nojs = document.querySelector('.floor-nojs');
  if (!box || !list) return;

  function all(sel) {
    try { return [].slice.call(document.querySelectorAll(sel)); }
    catch (e) { return []; }
  }

  /* Normalised so a line break or a run of spaces in the markup cannot
     hide a phrase that is plainly there on screen. */
  function flat(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function byText(sel, parts) {
    return all(sel).filter(function (el) {
      var t = flat(el);
      return parts.every(function (fragment) { return t.indexOf(fragment) !== -1; });
    });
  }

  /* short: what the chip says. what: his rule, in full, for the label a
     screen reader and a tooltip get. how: the selector in words. */
  var FLOOR = [
    { short: 'His name',
      what: 'His name, as the page\u2019s subject',
      how: 'a heading or a label reading \u201cRuslan Manoharan\u201d',
      go: '#about',
      find: function () { return byText('h1, h2, .rail-home, footer', ['Ruslan Manoharan']); } },

    { short: 'His bio',
      what: 'The About bio text',
      how: 'his whole paragraph, matched on two phrases from either end of it',
      go: '#about',
      find: function () { return byText('p', ['the PNW has my heart', 'collecting retro tech']); } },

    { short: 'His photo',
      what: 'The profile photo',
      how: 'an image whose source is images/profile.jpg',
      go: '#about',
      find: function () { return all('img[src*="images/profile.jpg"]'); } },

    { short: 'His resume',
      what: 'The resume link',
      how: 'a link to the Drive document behind his resume button',
      go: '#resume',
      find: function () { return all('a[href*="drive.google.com/file"]'); } },

    { short: 'Email',
      what: 'His email',
      how: 'a mailto: link to his address',
      go: '#contact',
      find: function () { return all('a[href^="mailto:ruslan.manoharan@"]'); } },

    { short: 'LinkedIn',
      what: 'His LinkedIn',
      how: 'a link to linkedin.com/in/ruslanmanoharan',
      go: '#contact',
      find: function () { return all('a[href*="linkedin.com/in/ruslanmanoharan"]'); } },

    { short: 'Instagram',
      what: 'His Instagram',
      how: 'a link to instagram.com/rumanoharan',
      go: '#contact',
      find: function () { return all('a[href*="instagram.com/rumanoharan"]'); } }
  ];

  var result = [];

  function check() {
    result = FLOOR.map(function (item) {
      var hits;
      try { hits = item.find(); } catch (e) { hits = []; }
      return {
        short: item.short, what: item.what, how: item.how, go: item.go,
        count: hits.length, ok: hits.length > 0
      };
    });

    while (list.firstChild) list.removeChild(list.firstChild);

    result.forEach(function (r) {
      var li = document.createElement('li');
      li.className = 'floor-item';
      li.setAttribute('data-ok', r.ok ? 'true' : 'false');

      var a = document.createElement('a');
      a.className = 'floor-chip';
      a.href = r.go;
      /* The chip is short because seven of these have to fit a phone.
         The full wording of his rule, and how it was looked for, is on
         the accessible name and on hover. */
      a.title = r.what + ' \u2014 ' + r.how
        + (r.ok ? ' \u2014 found in ' + r.count + (r.count === 1 ? ' place' : ' places') : ' \u2014 NOT FOUND');

      var mark = document.createElement('span');
      mark.className = 'floor-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = r.ok ? '\u2713' : '\u2717';
      a.appendChild(mark);

      var name = document.createElement('span');
      name.className = 'floor-name';
      name.textContent = r.short;
      a.appendChild(name);

      var n = document.createElement('span');
      n.className = 'floor-n';
      n.textContent = r.ok ? String(r.count) : '0';
      n.setAttribute('aria-hidden', 'true');
      a.appendChild(n);

      /* The tick and the bare number are decorative, so the verdict is
         said in words to anyone not looking at them. */
      var sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = r.ok
        ? ' \u2014 ' + r.what + ', present in ' + r.count + (r.count === 1 ? ' place' : ' places') + '.'
        : ' \u2014 ' + r.what + ', MISSING from this page.';
      a.appendChild(sr);

      li.appendChild(a);
      list.appendChild(li);
    });

    var kept = result.filter(function (r) { return r.ok; });
    var places = result.reduce(function (n, r) { return n + r.count; }, 0);

    if (sum) {
      if (kept.length === result.length) {
        sum.textContent = 'All seven are here, in ' + places + ' places between them \u2014 '
          + 'checked against this document as it loaded, not against a list written earlier.';
      } else {
        sum.textContent = kept.length + ' of ' + result.length + '. Missing: '
          + result.filter(function (r) { return !r.ok; })
              .map(function (r) { return r.what; }).join('; ')
          + '. That is a broken rule, not a bug in this list \u2014 the git history is one revert deep.';
      }
    }

    box.setAttribute('data-ok', kept.length === result.length ? 'true' : 'false');
    box.hidden = false;
    if (nojs) nojs.hidden = true;
  }

  check();

  window.__floor = {
    audit: function () {
      var out = {
        protects: result.length,
        found: result.filter(function (r) { return r.ok; }).length,
        places: result.reduce(function (n, r) { return n + r.count; }, 0),
        detail: result.map(function (r) { return r.what + ': ' + (r.ok ? r.count + ' place(s)' : 'MISSING'); }),
        problems: []
      };
      if (result.length !== 7) {
        out.problems.push('this check knows ' + result.length + ' protected things; his rule lists seven.');
      }
      result.forEach(function (r) {
        if (!r.ok) out.problems.push('his rule protects \u201c' + r.what + '\u201d and it is not in this document.');
      });
      return out;
    },
    recheck: check
  };
}());
