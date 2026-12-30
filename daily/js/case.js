/* 26 / The Case — his capitals, and the ones this page put back
   ----------------------------------------------------------------------
   Added 2026-12-30. Scoped entirely to #case.

   Why this exists
   ---------------
   17 / The Edit checks every element marked data-verbatim against his
   own writing, on every load, and has done since 25 November. It has
   never once failed. It also cannot see the thing this section is
   about, and the reason is one line of its own normaliser: before it
   compares anything, js/edit.js lowercases both sides.

     return s. ... .toLowerCase();        js/edit.js, function norm()

   That is the right call for what it was built for — it stops curly
   quotes and line wrapping from being reported as misquotation. But it
   means the single edit this page actually makes to his words is the
   single edit the check is blind to. He typed five of his six machines
   in lower case. This page has been printing them in Nintendo's capitals
   since 9 October, across the page, and in eighteen places in three
   sections it signed those capitals as his own words.

   What this file does
   -------------------
   Two measurements, both re-made on every load, neither typed into the
   HTML:

     A. His twenty-two names, read out of the copies of his writing held
        in #heart and #post, classified by whether the first letter is a
        capital. Each of the twenty-two must be found, case-sensitively,
        in the transcript it is attributed to. If one is not, the rig
        refuses to render rather than publishing a tally it cannot stand
        behind — the section keeps its static fallback, which carries the
        finding in plain markup anyway.

     B. Every element on this page signed data-from="email" or
        data-from="site" whose whole text is one of those names, graded
        case-sensitively against the way he typed it. This is the check
        The Edit cannot run. It reports failures rather than hiding them,
        and if this page ever again signs "Game Boy" as his, this is what
        says so.

   And one count, for the thing that is not a failure: how many times the
   page prints those names in its own voice, outside any quotation of
   him. That number is not a defect. Naming a product is not quoting a
   person. It is here because the difference between the two is the whole
   of what this section is about, and a page that argues it should be
   willing to say how often it does it.

   No copy of his writing is kept in this file, for the same reason
   js/edit.js keeps none: a copy here would be one more transcript to
   drift, and it would be the one nobody reads.

   window.__case.audit() prints both tables and the count. */
(function () {
  'use strict';

  var section = document.getElementById('case');
  if (!section) return;

  /* ---------- flattening -------------------------------------------
     Whitespace and this page's typesetting are flattened. Case is not,
     and that is the point of the file. */

  function flat(s) {
    if (s == null) return null;
    s = String(s);
    if (s.normalize) s = s.normalize('NFC');
    return s
      .replace(/[\u2018\u2019\u201b]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/[\u00a0\u2007\u202f\u2009]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ---------- his writing, read out of the document ------------------ */

  function bio() {
    var p = document.querySelector('[data-fd-bio]');
    if (!p) return null;
    /* #about offers three views of his paragraph and two of them rewrite
       it in place. Only the one he wrote can be checked against. */
    var v = p.getAttribute('data-view');
    if (v && v !== 'written') return null;
    return flat(p.textContent);
  }

  function mail(n) {
    var said = document.querySelectorAll('#post [data-po-said]');
    if (said.length >= n) return flat(said[n - 1].textContent);
    var alt = document.querySelector('[data-ht-text="mail' + n + '"]');
    return alt ? flat(alt.textContent) : null;
  }

  /* ---------- the twenty-two names ----------------------------------
     "his" is the string exactly as he typed it. "ours" is the form this
     page prints in its own prose, given only where the two differ. The
     kind is a label for the table and is mine. */

  var NAMES = [
    { his: 'Ruslan',              src: 'bio',   kind: 'his own name' },
    { his: 'Portland',            src: 'bio',   kind: 'a city' },
    { his: 'OR',                  src: 'bio',   kind: 'a state' },
    { his: 'Seattle',             src: 'bio',   kind: 'a city' },
    { his: 'WA',                  src: 'bio',   kind: 'a state' },
    { his: 'PNW',                 src: 'bio',   kind: 'a region' },
    { his: 'AI',                  src: 'bio',   kind: 'a field' },

    { his: 'Walkman',             src: 'mail1', kind: 'a machine' },
    { his: 'game boy',            src: 'mail1', kind: 'a machine', ours: 'Game Boy' },
    { his: 'game boy color',      src: 'mail1', kind: 'a machine', ours: 'Game Boy Color' },
    { his: 'game boy advance',    src: 'mail1', kind: 'a machine', ours: 'Game Boy Advance' },
    { his: 'game boy advance sp', src: 'mail1', kind: 'a machine', ours: 'Game Boy Advance SP' },
    { his: 'ds',                  src: 'mail1', kind: 'a machine', ours: 'Nintendo DS' },

    { his: 'Sugar',               src: 'mail2', kind: 'a song' },
    { his: 'Brockhampton',        src: 'mail2', kind: 'a band',   ours: 'BROCKHAMPTON' },
    { his: 'Lowkey',              src: 'mail2', kind: 'a song' },
    { his: 'Niki',                src: 'mail2', kind: 'an artist', ours: 'NIKI' },
    { his: 'Dial Drunk',          src: 'mail2', kind: 'a song' },
    { his: 'Noah Khan',           src: 'mail2', kind: 'an artist', ours: 'Noah Kahan' },
    { his: 'Post Malone',         src: 'mail2', kind: 'an artist' },
    { his: 'Soft Spot',           src: 'mail2', kind: 'a song' },
    { his: 'Keshi',               src: 'mail2', kind: 'an artist', ours: 'keshi' }
  ];

  /* The five machine names this page recapitalises, longest first, so
     that masking "Game Boy Advance SP" does not leave an "Advance" to be
     counted twice. Walkman rides along as the control: it is the one he
     capitalised, and the page reproduces it unchanged. */
  var PRINTED = ['Game Boy Advance SP', 'Game Boy Advance', 'Game Boy Color',
                 'Nintendo DS', 'Game Boy', 'Walkman'];

  /* ---------- A. his capitals ---------------------------------------- */

  function found(name, text) {
    if (text == null) return null;
    /* Word-boundary where the name is short enough for a substring to be
       an accident; plain containment otherwise. Case-sensitive in both. */
    if (name.his.length <= 3) {
      return new RegExp('(^|[^A-Za-z])' + name.his + '($|[^A-Za-z])').test(text);
    }
    return text.indexOf(name.his) !== -1;
  }

  function readHand() {
    var text = { bio: bio(), mail1: mail(1), mail2: mail(2) };
    var rows = [], ok = true;
    for (var i = 0; i < NAMES.length; i++) {
      var n = NAMES[i];
      var hit = found(n, text[n.src]);
      if (hit !== true) ok = false;
      rows.push({
        his: n.his,
        ours: n.ours || n.his,
        src: n.src,
        kind: n.kind,
        caps: /^[A-Z]/.test(n.his),
        inTranscript: hit
      });
    }
    return { ok: ok, rows: rows, text: text };
  }

  /* ---------- B. what this page signs as his ------------------------- */

  function signed() {
    var byLower = {};
    NAMES.forEach(function (n) {
      byLower[n.his.toLowerCase()] = n;
      if (n.ours) byLower[n.ours.toLowerCase()] = n;
    });

    var out = [];
    var els = document.querySelectorAll('[data-from="email"],[data-from="site"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var txt = flat(el.textContent);
      if (!txt) continue;
      /* Whole-element names only. A longer passage is a quotation, and
         quotations are 17 / The Edit's table, not this one. */
      var key = txt.replace(/^["'\u201c\u2018]+|["'\u201d\u2019.,;:!?]+$/g, '').toLowerCase();
      var n = byLower[key];
      if (!n) continue;
      var bare = txt.replace(/^["'\u201c\u2018]+|["'\u201d\u2019.,;:!?]+$/g, '');
      out.push({
        state: bare === n.his ? 'match' : 'changed',
        printed: bare,
        his: n.his,
        where: place(el)
      });
    }
    return out;
  }

  /* The nearest named part of the page, for the table's middle column.
     Section codenames are read off the navigator rather than typed, so
     renaming a section renames it here too. */
  var RAIL = (function () {
    var m = {};
    var links = document.querySelectorAll('.rail-list a[href^="#"]');
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute('href').slice(1);
      var no = links[i].getAttribute('data-no');
      var nm = links[i].getAttribute('data-name') || id;
      m[id] = no ? no + ' \u00b7 ' + nm : nm;
    }
    return m;
  })();

  function place(el) {
    var host = el.closest ? el.closest('section[id],div[id]') : null;
    while (host) {
      if (RAIL[host.id]) return RAIL[host.id];
      if (host.id === 'about' || host.id === 'card') return 'About';
      host = host.parentElement && host.parentElement.closest
        ? host.parentElement.closest('section[id],div[id]') : null;
    }
    return 'the page';
  }

  /* ---------- C. the page in its own voice --------------------------- */

  function ownVoice() {
    var tally = {};
    PRINTED.forEach(function (n) { tally[n] = 0; });
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walk.nextNode())) {
      var txt = node.nodeValue;
      if (!txt || !txt.trim()) continue;
      var el = node.parentElement;
      if (!el || !el.closest) continue;
      /* His words, wherever this page is reproducing them, are not this
         page's voice — and neither is this section's own exhibit. */
      if (el.closest('[data-verbatim],[data-from="email"],#case')) continue;
      var rest = txt.replace(/[\u00a0\u2007\u202f]/g, ' ');
      PRINTED.forEach(function (n) {
        var i;
        while ((i = rest.indexOf(n)) !== -1) {
          tally[n]++;
          rest = rest.slice(0, i) + new Array(n.length + 1).join('\u0000') + rest.slice(i + n.length);
        }
      });
    }
    var nintendo = 0;
    PRINTED.forEach(function (n) { if (n !== 'Walkman') nintendo += tally[n]; });
    return { byName: tally, nintendo: nintendo, walkman: tally.Walkman };
  }

  /* ---------- rendering ---------------------------------------------- */

  var rig     = section.querySelector('[data-cs-rig]');
  var nojs    = section.querySelector('.cs-nojs');
  var letter  = section.querySelector('[data-cs-letter]');
  var tallyEl = section.querySelector('[data-cs-tally]');
  var table   = section.querySelector('[data-cs-table]');
  var verdict = section.querySelector('[data-cs-verdict]');
  var say     = section.querySelector('[data-cs-say]');

  function txt(tag, cls, s) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (s != null) e.textContent = s;
    return e;
  }

  /* His sentence, rebuilt from the live transcript with the six machine
     names wrapped. Built by splitting his own string rather than by
     typing it out again, so nothing here can be a wording he did not
     send. */
  function paintLetter(hand) {
    if (!letter) return;
    var s = hand.text.mail1;
    if (!s) return false;
    var marks = NAMES.filter(function (n) { return n.src === 'mail1'; })
                     .map(function (n) { return n.his; })
                     .sort(function (a, b) { return b.length - a.length; });
    letter.textContent = '';
    var i = 0;
    while (i < s.length) {
      var best = null, at = -1;
      for (var k = 0; k < marks.length; k++) {
        var j = s.indexOf(marks[k], i);
        if (j !== -1 && (at === -1 || j < at)) { at = j; best = marks[k]; }
      }
      if (best === null) { letter.appendChild(document.createTextNode(s.slice(i))); break; }
      if (at > i) letter.appendChild(document.createTextNode(s.slice(i, at)));
      var span = txt('span', 'cs-n', best);
      span.setAttribute('data-caps', /^[A-Z]/.test(best) ? 'yes' : 'no');
      letter.appendChild(span);
      i = at + best.length;
    }
    return true;
  }

  function paintTally(hand) {
    if (!tallyEl) return;
    var caps = 0, low = 0;
    hand.rows.forEach(function (r) { r.caps ? caps++ : low++; });
    tallyEl.textContent = '';

    var a = document.createElement('li');
    a.setAttribute('data-caps', 'yes');
    a.appendChild(txt('b', null, String(caps) + ' of ' + hand.rows.length));
    a.appendChild(txt('span', null, 'names and titles in everything he has written here carry their capital \u2014 his own name, two cities, two states, a region, a field, a Walkman, four songs and four artists.'));
    tallyEl.appendChild(a);

    var b = document.createElement('li');
    b.setAttribute('data-caps', 'no');
    b.appendChild(txt('b', null, String(low)));
    b.appendChild(txt('span', null, 'do not. They are consecutive, they are in one sentence of one letter, and they are the five Nintendo machines on his shelf.'));
    tallyEl.appendChild(b);
  }

  function paintTable(rows, voice) {
    if (!table) return;
    table.textContent = '';
    rows.forEach(function (r) {
      var li = document.createElement('li');
      li.setAttribute('data-state', r.state);
      li.appendChild(txt('span', 'cs-mark', r.state === 'match' ? '\u2713' : '\u2717'));
      li.appendChild(txt('span', 'cs-where', r.where));
      var d = txt('span', 'cs-detail');
      if (r.state === 'match') {
        var c = txt('code', null, r.printed);
        d.appendChild(c);
        d.appendChild(document.createTextNode(' \u2014 as he typed it'));
      } else {
        d.appendChild(document.createTextNode('signed as his, but he typed '));
        d.appendChild(txt('code', null, r.his));
        d.appendChild(document.createTextNode(' and this says '));
        d.appendChild(txt('code', null, r.printed));
      }
      li.appendChild(d);
      table.appendChild(li);
    });

    var bad = rows.filter(function (r) { return r.state !== 'match'; }).length;
    if (verdict) {
      verdict.textContent = bad === 0
        ? rows.length + ' checked \u00b7 all as he typed them'
        : rows.length + ' checked \u00b7 ' + bad + ' not his spelling';
    }
    if (say) {
      say.textContent =
        'And in its own voice, outside every quotation of him, this page prints his five Nintendo machines in Nintendo\u2019s capitals ' +
        voice.nintendo + ' times, and the one name he did capitalise ' +
        voice.walkman + ' times, as he typed it. Counted in your browser just now, off this document.';
    }
  }

  /* ---------- run ----------------------------------------------------- */

  var hand = readHand();

  /* Refuse rather than guess. If one of his twenty-two names is not where
     this file says it is, the page keeps its static fallback and says
     nothing it cannot show. */
  if (!hand.ok || !paintLetter(hand)) {
    window.__case = {
      ok: false,
      audit: function () { return hand; },
      why: 'one or more of his names was not found in the transcript it is attributed to, so the rig did not render'
    };
    return;
  }

  var rows = signed();
  var voice = ownVoice();

  paintTally(hand);
  paintTable(rows, voice);

  if (rig) rig.hidden = false;
  if (nojs) nojs.hidden = true;

  window.__case = {
    ok: true,
    audit: function () {
      var r = signed(), v = ownVoice();
      return {
        his: hand.rows.map(function (x) {
          return (x.caps ? 'CAPITAL  ' : 'lower    ') + x.his +
                 (x.ours !== x.his ? '   (this page prints: ' + x.ours + ')' : '');
        }),
        capitals: hand.rows.filter(function (x) { return x.caps; }).length,
        lower: hand.rows.filter(function (x) { return !x.caps; }).length,
        signedAsHis: r,
        failures: r.filter(function (x) { return x.state !== 'match'; }),
        ownVoice: v
      };
    }
  };
})();
