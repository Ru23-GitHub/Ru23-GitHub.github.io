/* The Label — which of his six machines reads which of five media.
   ----------------------------------------------------------------------
   Added 2026-11-28. Scoped entirely to #label.

   The finding is in the prose above the rig and does not need this file:
   the last character of his bio is U+1F4BE FLOPPY DISK, and nothing on
   his shelf reads one. What this file adds is the checking — five media,
   six machines, and a row of chips that lights up to show which takes
   which.

   Two of its numbers are read off the page rather than typed here: the
   eleven pictographs and the final codepoint both come from the one copy
   of his paragraph in #about, counted on every load. If either comes out
   other than 11 and U+1F4BE, the rig does not render at all and the
   section stays its no-JavaScript self — the same discipline the other
   instruments on this page keep, and for the same reason: a claim this
   page cannot verify should not be dressed up as a control.

   The media table is the only thing in here that is neither his nor
   measured. It is published hardware fact, and the provenance note under
   the section says so, along with the one caveat that matters — he said
   "ds", not which revision, and a DSi or later has no cartridge slot. */
(function () {
  'use strict';

  var section = document.getElementById('label');
  if (!section) return;

  var rig   = section.querySelector('[data-lb-rig]');
  var nojs  = section.querySelector('[data-lb-nojs]');
  var plain = section.querySelector('[data-lb-plain]');
  var media = section.querySelector('[data-lb-media]');
  var chips = section.querySelector('[data-lb-machines]');
  var say   = section.querySelector('[data-lb-say]');
  var tally = section.querySelector('[data-lb-tally]');
  if (!rig || !media || !chips) return;

  /* ---- his six, in the order he named them on 5 Oct 2026 ------------- */

  var MACHINES = [
    { id: 'walkman', name: 'Walkman' },
    { id: 'gb',      name: 'Game Boy' },
    { id: 'gbc',     name: 'Game Boy Color' },
    { id: 'gba',     name: 'Game Boy Advance' },
    { id: 'sp',      name: 'Advance SP' },
    { id: 'ds',      name: 'Nintendo DS' }
  ];

  /* ---- five media: the four his shelf takes, and the one in his bio --

     `takes` is which of his six machines accept that medium, including
     backwards compatibility, which is why the two Advances appear twice.
     The Nintendo DS plays Advance cartridges in its second slot but not
     Game Boy or Color ones — it has the slot and not the older core —
     and that asymmetry is the reason this is a table rather than a
     list of five machines in a line. */
  var MEDIA = [
    {
      id: 'cassette',
      name: 'Compact cassette',
      meta: 'magnetic tape · 1963',
      takes: ['walkman'],
      art: 'cassette',
      say: 'Magnetic tape, wound between two reels. The Walkman is the only one of his six that reads it, and the only one of the six that was never sold to play a game.'
    },
    {
      id: 'gbpak',
      name: 'Game Boy Game Pak',
      meta: 'cartridge · 1989',
      takes: ['gb', 'gbc', 'gba', 'sp'],
      art: 'pak',
      say: 'A cartridge: masked ROM on a board, in grey plastic. Four of his six take it — every Game Boy he owns except the DS, which has an Advance slot but not the older core behind it.'
    },
    {
      id: 'gbapak',
      name: 'Advance Game Pak',
      meta: 'cartridge · 2001',
      takes: ['gba', 'sp', 'ds'],
      art: 'gbapak',
      say: 'The smaller cartridge the Advance introduced. His two Advances take it, and so does the DS in its second slot — the one machine on his shelf that reads two different formats.'
    },
    {
      id: 'dscard',
      name: 'DS Game Card',
      meta: 'cartridge · 2004',
      takes: ['ds'],
      art: 'dscard',
      say: 'Flash memory the size of a postage stamp, and the newest format anything on his shelf reads. One machine takes it, and nothing he owns was made after the year it arrived.'
    },
    {
      id: 'floppy',
      name: '3.5-inch floppy disk',
      meta: 'magnetic disk · 1981',
      takes: [],
      art: 'floppy',
      none: true,
      say: '<b>Nothing.</b> Not one of the six, and no machine he has ever mentioned. This is the picture at the end of his bio — the one he chose to stand for the whole shelf.'
    }
  ];

  /* ---- the two figures read off his paragraph ------------------------ */

  var bioEl = document.querySelector('[data-fd-bio]');
  var bio = bioEl && bioEl.getAttribute('data-view') === 'written'
    ? bioEl.textContent : '';

  function pictographs(s) {
    try {
      return (s.match(/\p{Extended_Pictographic}/gu) || []).length;
    } catch (e) {
      /* No Unicode property escapes: say so rather than guess a number. */
      return -1;
    }
  }

  function lastCodepoint(s) {
    var t = s.replace(/\s+$/, '');
    if (!t) return 0;
    var cps = Array.from ? Array.from(t) : t.split('');
    return cps[cps.length - 1].codePointAt(0);
  }

  var FLOPPY = 0x1F4BE;
  var nPic = pictographs(bio);
  var last = lastCodepoint(bio);

  /* ---- the audit, which decides whether any of this is shown -------- */

  var problems = [];

  if (!bio) problems.push('his paragraph is not on the page in the view he wrote it in, so nothing here can be counted off it');
  if (bio && nPic === -1) problems.push('this browser cannot count pictographs, so the figure of eleven is unchecked');
  else if (bio && nPic !== 11) problems.push('his paragraph carries ' + nPic + ' pictographs, not the eleven this section claims');
  if (bio && last !== FLOPPY) problems.push('his paragraph no longer ends on U+1F4BE, which is the whole of this finding');

  var ids = {};
  MACHINES.forEach(function (m) { ids[m.id] = true; });
  var reached = {};
  MEDIA.forEach(function (fmt) {
    fmt.takes.forEach(function (id) {
      if (!ids[id]) problems.push(fmt.name + ' names a machine (' + id + ') that is not on his shelf');
      reached[id] = true;
    });
  });
  MACHINES.forEach(function (m) {
    if (!reached[m.id]) problems.push(m.name + ' is on his shelf and reads nothing in this table');
  });

  var floppy = MEDIA.filter(function (f) { return f.id === 'floppy'; })[0];
  if (!floppy || floppy.takes.length !== 0) {
    problems.push('the floppy row claims a machine, which would contradict the section');
  }

  var formats = MEDIA.filter(function (f) { return f.takes.length > 0; }).length;

  window.__label = {
    pictographs: nPic,
    lastCodepoint: last === 0 ? null : 'U+' + last.toString(16).toUpperCase(),
    endsOnFloppy: last === FLOPPY,
    machines: MACHINES.length,
    media: MEDIA.length,
    formatsHeReads: formats,
    problems: problems,
    audit: function () {
      return {
        pictographs: nPic,
        lastCodepoint: this.lastCodepoint,
        endsOnFloppy: this.endsOnFloppy,
        machines: MACHINES.length,
        formatsHeReads: formats,
        readTheFloppy: floppy ? floppy.takes.length : null,
        problems: problems,
        ok: problems.length === 0
      };
    }
  };

  /* Rather than publish an instrument whose premise it cannot stand
     behind, leave the prose and the static list exactly as they are. */
  if (problems.length) return;

  /* ---- the drawings -------------------------------------------------

     Schematic, not to scale, and said to be so in the provenance note.
     Each is 62x52 in its own viewBox and carries its own label. */

  var SVG = 'http://www.w3.org/2000/svg';

  function el(name, attrs) {
    var n = document.createElementNS(SVG, name);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  function draw(kind, name) {
    var s = el('svg', {
      'class': 'lb-art',
      viewBox: '0 0 62 52',
      role: 'img',
      'aria-label': 'Schematic drawing of a ' + name
    });

    function add(n, a) {
      a['class'] = 'lb-body';
      s.appendChild(el(n, a));
    }

    if (kind === 'cassette') {
      add('rect', { x: 4, y: 11, width: 54, height: 30, rx: 3 });
      s.appendChild(el('rect', { 'class': 'lb-label', x: 9, y: 15, width: 44, height: 11, rx: 2 }));
      s.appendChild(el('circle', { 'class': 'lb-hole', cx: 22, cy: 33, r: 5 }));
      s.appendChild(el('circle', { 'class': 'lb-hole', cx: 40, cy: 33, r: 5 }));
    } else if (kind === 'pak') {
      /* The notched top-left corner every grey Game Pak has. */
      add('path', { d: 'M14 7 h34 a3 3 0 0 1 3 3 v35 a3 3 0 0 1 -3 3 h-34 a3 3 0 0 1 -3 -3 v-29 z' });
      s.appendChild(el('rect', { 'class': 'lb-label', x: 16, y: 20, width: 30, height: 18, rx: 2 }));
    } else if (kind === 'gbapak') {
      add('rect', { x: 13, y: 12, width: 36, height: 28, rx: 3 });
      s.appendChild(el('rect', { 'class': 'lb-label', x: 17, y: 16, width: 28, height: 14, rx: 2 }));
      s.appendChild(el('rect', { 'class': 'lb-metal', x: 19, y: 34, width: 24, height: 3, rx: 1.5 }));
    } else if (kind === 'dscard') {
      add('rect', { x: 19, y: 16, width: 24, height: 20, rx: 2.5 });
      s.appendChild(el('rect', { 'class': 'lb-metal', x: 23, y: 33, width: 16, height: 2.5, rx: 1.2 }));
      s.appendChild(el('rect', { 'class': 'lb-label', x: 22, y: 19, width: 18, height: 10, rx: 1.5 }));
    } else {
      /* The floppy: square body, chamfered corner, metal shutter. */
      add('path', { d: 'M9 6 h38 a3 3 0 0 1 3 3 v34 a3 3 0 0 1 -3 3 h-38 a3 3 0 0 1 -3 -3 v-34 a3 3 0 0 1 3 -3 z' });
      s.appendChild(el('rect', { 'class': 'lb-metal', x: 20, y: 6, width: 17, height: 13, rx: 1 }));
      s.appendChild(el('rect', { 'class': 'lb-label', x: 12, y: 24, width: 32, height: 18, rx: 1.5 }));
    }

    return s;
  }

  /* ---- build the controls -------------------------------------------- */

  media.innerHTML = '';
  var buttons = {};

  MEDIA.forEach(function (fmt) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'lb-pick';
    b.setAttribute('aria-pressed', 'false');
    if (fmt.none) b.setAttribute('data-none', 'true');

    b.appendChild(draw(fmt.art, fmt.name));

    var n = document.createElement('span');
    n.className = 'lb-pick-n';
    n.textContent = fmt.name;
    b.appendChild(n);

    var m = document.createElement('span');
    m.className = 'lb-pick-m';
    m.textContent = fmt.meta;
    b.appendChild(m);

    b.addEventListener('click', function () { pick(fmt.id); });

    buttons[fmt.id] = b;
    media.appendChild(b);
  });

  chips.innerHTML = '';
  var chipOf = {};

  MACHINES.forEach(function (m) {
    var li = document.createElement('li');
    li.className = 'lb-machine';
    li.setAttribute('data-lit', 'false');

    var dot = document.createElement('span');
    dot.className = 'lb-mdot';
    dot.setAttribute('aria-hidden', 'true');
    li.appendChild(dot);

    li.appendChild(document.createTextNode(m.name));

    chipOf[m.id] = li;
    chips.appendChild(li);
  });

  /* ---- paint ---------------------------------------------------------- */

  function names(list) {
    var out = list.map(function (id) {
      for (var i = 0; i < MACHINES.length; i++) {
        if (MACHINES[i].id === id) return MACHINES[i].name;
      }
      return id;
    });
    if (!out.length) return 'none of his six';
    if (out.length === 1) return out[0];
    return out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1];
  }

  function pick(id) {
    var fmt = MEDIA.filter(function (f) { return f.id === id; })[0];
    if (!fmt) return;

    Object.keys(buttons).forEach(function (k) {
      buttons[k].setAttribute('aria-pressed', k === id ? 'true' : 'false');
    });

    var on = {};
    fmt.takes.forEach(function (m) { on[m] = true; });
    MACHINES.forEach(function (m) {
      chipOf[m.id].setAttribute('data-lit', on[m.id] ? 'true' : 'false');
    });

    if (say) {
      say.innerHTML = '<b>' + fmt.takes.length + ' of his 6</b> &mdash; ' +
        names(fmt.takes) + '. ' + fmt.say;
    }
  }

  if (tally) {
    tally.textContent = '11 pictographs in his bio · the last of them U+1F4BE · ' +
      MACHINES.length + ' machines · ' + formats + ' formats they read · 0 of them a disk';
  }

  /* Only the instrument was ever hidden, never the argument: the five
     formats and the machines that take them are in the markup
     unconditionally, and it is the picking that appears once this file
     has run. */
  rig.hidden = false;
  if (nojs) nojs.hidden = true;
  /* The plain table says exactly what the rig says. Showing both would
     be the same five facts twice, so the static one steps aside once
     the instrument that checks them is on the page. */
  if (plain) plain.hidden = true;

  pick('cassette');
})();
