/* He Moved North And Stayed Put — the drive up I-5.
   ----------------------------------------------------------------------
   Added 2026-10-08. Scoped entirely to #north.

   What this is about: the first sentence of Ruslan's bio contains a move
   — Portland OR to Seattle WA — and bio sentences make moves sound like
   before-and-afters. This section drives it. The claim it makes is that
   almost nothing about the place changes, and the drawing is arranged so
   that the claim is structural rather than asserted:

     the sky, the two treelines and the ground are generated ONCE, in
     build(), and are never passed to render(). There is no code path by
     which dragging north can alter the forest.

   render() can reach exactly two things: the mountain's outline and its
   ice cap. That is the honest visual content of the drive; the rest of
   what moves is words in the readout.

   On the facts, and which are whose:

     His       Portland OR -> Seattle WA, and "the PNW has my heart".
               Quoted from index.html at the root of this domain.
     Looked up Rainier 14,411 ft and highest in the Cascades (NPS);
               Hood about 11,240 ft, and roughly 3,000 ft shorter than
               Rainier — published summit figures for Hood vary by a few
               feet, so it is written here with "about" rather than a
               false precision; Oregon made the Douglas-fir its state
               tree in 1939 and Washington chose the western hemlock in
               1947, though the Douglas-fir is the commoner tree in
               Washington's forests (Washington Secretary of State);
               the I-5 Interstate Bridge over the Columbia is about
               3,538 ft long and the state line runs down the middle of
               it, at Portland's northern edge; the drive is roughly 175
               miles depending on which end of each city you measure.
     Mine      The observation that the first of those changes happens
               in the first few minutes and the rest of the drive changes
               nothing. Also the drawing: the silhouettes are stylized
               and scaled against each other by summit elevation, which
               is not how either mountain looks from either city.

   Nothing animates on its own. There is no timer, no rAF loop and no
   scroll listener — render() runs on 'input' from a range element and on
   nothing else, so the only motion is motion a person is making. That is
   also why prefers-reduced-motion isn't consulted here: there is no
   autonomous animation to suppress. */
(function () {
  'use strict';

  var root = document.getElementById('north');
  if (!root) return;

  var svg = root.querySelector('[data-nr-sky]');
  var slider = root.querySelector('[data-nr-slider]');
  var rig = root.querySelector('.nr-rig');
  var nojs = root.querySelector('.nr-nojs');
  if (!svg || !slider || !rig) return;

  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- the two ends ---------- */

  var MILES = 175;          /* "roughly", and said so wherever it is shown */
  var GROUND = 258;         /* the y the mountains and trees stand on */
  var MAX_H = 150;          /* px drawn for the taller of the two summits */

  var SOUTH = {
    city: 'Portland, OR',
    state: 'Oregon',
    peak: 'Mount Hood',
    elev: 'about 11,240 ft',
    tree: 'Douglas-fir',
    water: 'the Willamette',
    /* relative to the taller summit, so the two drawings are to scale
       against each other even though neither is to scale against the
       horizon it would really sit on */
    scale: 11240 / 14411,
    snow: 0.70,
    /* x offset in px from centre, then height as a fraction of this
       mountain's own drawn height. Hood is the sharper of the two. */
    profile: [
      [-180, 0], [-120, 0.19], [-72, 0.44], [-34, 0.77], [-14, 0.957],
      [0, 1], [16, 0.94], [46, 0.72], [88, 0.43], [138, 0.20], [190, 0]
    ]
  };

  var NORTH = {
    city: 'Seattle, WA',
    state: 'Washington',
    peak: 'Mount Rainier',
    elev: '14,411 ft',
    tree: 'western hemlock',
    water: 'Puget Sound',
    scale: 1,
    snow: 0.52,
    /* Broader base, blunter summit: Rainier carries a lot more mountain
       and a lot more ice than Hood does. */
    profile: [
      [-250, 0], [-182, 0.17], [-122, 0.39], [-74, 0.64], [-38, 0.867],
      [-12, 0.987], [20, 1], [58, 0.88], [104, 0.667], [160, 0.40], [248, 0]
    ]
  };

  if (SOUTH.profile.length !== NORTH.profile.length) return;

  /* ---------- helpers ---------- */

  function lerp(a, b, t) { return a + (b - a) * t; }

  function el(name, attrs) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    }
    return n;
  }

  function path(points, closeY) {
    var d = '';
    for (var i = 0; i < points.length; i++) {
      d += (i ? 'L' : 'M') + points[i][0].toFixed(1) + ' ' + points[i][1].toFixed(1) + ' ';
    }
    if (closeY !== undefined) {
      d += 'L' + points[points.length - 1][0].toFixed(1) + ' ' + closeY.toFixed(1) + ' ';
      d += 'L' + points[0][0].toFixed(1) + ' ' + closeY.toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  /* A small deterministic PRNG (mulberry32). The treeline has to be
     random-looking and identical on every load, because a forest that
     reshuffled itself on reload would undercut the one thing this
     section is for. */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* One conifer: a centre spike with two skirt tiers either side. */
  function fir(cx, base, h, w) {
    return [
      [cx - w, base],
      [cx - w * 0.52, base - h * 0.38],
      [cx - w * 0.78, base - h * 0.38],
      [cx - w * 0.30, base - h * 0.70],
      [cx - w * 0.52, base - h * 0.70],
      [cx, base - h],
      [cx + w * 0.52, base - h * 0.70],
      [cx + w * 0.30, base - h * 0.70],
      [cx + w * 0.78, base - h * 0.38],
      [cx + w * 0.52, base - h * 0.38],
      [cx + w, base]
    ];
  }

  function treeline(seed, base, hMin, hMax, wMin, wMax, step) {
    var rand = rng(seed);
    var d = '';
    for (var x = -30; x < 840; x += step * (0.72 + rand() * 0.56)) {
      var h = lerp(hMin, hMax, rand());
      var w = lerp(wMin, wMax, rand());
      d += path(fir(x, base, h, w), base);
    }
    return d;
  }

  /* The foothills between the volcano and the forest: a few summed sines
     with seeded phases, sampled across the frame. Like the treeline it is
     generated once. It also does the job the old flat sky band did badly
     — that band met the sky in a dead straight line all the way across,
     which read as a seam rather than as distance. */
  function ridge(seed, topHigh, topLow, baseY) {
    var rand = rng(seed);
    var waves = [], total = 0, i;
    for (i = 0; i < 5; i++) {
      var amp = 0.35 + rand() * 0.65;
      waves.push({ amp: amp, f: 1 + Math.floor(rand() * 4), ph: rand() * Math.PI * 2 });
      total += amp;
    }
    var pts = [];
    for (var x = 0; x <= 800; x += 10) {
      var u = x / 800, v = 0;
      for (i = 0; i < waves.length; i++) {
        v += waves[i].amp * Math.sin(u * Math.PI * 2 * waves[i].f + waves[i].ph);
      }
      v = (v / total + 1) / 2;                      /* -1..1 -> 0..1 */
      pts.push([x, topHigh + (topLow - topHigh) * v]);
    }
    return path(pts, baseY);
  }

  /* ---------- build: everything that never changes ---------- */

  var mtn, ice, iceClipRect;

  function build() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var defs = el('defs');

    /* The ice cap is the mountain path drawn a second time and clipped to
       a band across its summit, so the cap can never disagree with the
       outline underneath it. */
    var clip = el('clipPath', { id: 'nr-ice-clip' });
    iceClipRect = el('rect', { x: '0', y: '0', width: '800', height: '0' });
    clip.appendChild(iceClipRect);
    defs.appendChild(clip);

    svg.appendChild(defs);

    /* sky: one flat field rather than a gradient, so the dark-mode colour
       stays under CSS control */
    svg.appendChild(el('rect', { x: '0', y: '0', width: '800', height: '300', 'class': 'nr-sky-far' }));

    /* the mountain, and its cap. Drawn before the foothills so the ridge
       cuts off its base, which is how both of these actually read from
       the lowlands either city sits in. */
    mtn = el('path', { 'class': 'nr-mtn', d: '' });
    svg.appendChild(mtn);
    ice = el('path', { 'class': 'nr-ice', d: '', 'clip-path': 'url(#nr-ice-clip)' });
    svg.appendChild(ice);

    svg.appendChild(el('path', { 'class': 'nr-ridge', d: ridge(5150, 176, 216, 290) }));

    /* The forest. Two layers for depth, both generated here and never
       referenced again. Seeds are fixed, so this is the same forest on
       every load and at every mile. */
    svg.appendChild(el('path', {
      'class': 'nr-trees-far',
      d: treeline(20261008, GROUND - 6, 26, 46, 9, 15, 20)
    }));
    svg.appendChild(el('path', {
      'class': 'nr-trees-near',
      d: treeline(776431, GROUND + 10, 40, 74, 13, 22, 30)
    }));

    svg.appendChild(el('rect', {
      x: '0', y: String(GROUND + 10), width: '800', height: String(300 - GROUND - 10),
      'class': 'nr-ground'
    }));
  }

  /* ---------- render: the only three things the slider can move ---------- */

  var elMile = root.querySelector('[data-nr-mile]');
  var elState = root.querySelector('[data-nr-state]');
  var elNearer = root.querySelector('[data-nr-nearer]');
  var elPeak = root.querySelector('[data-nr-peak]');
  var elElev = root.querySelector('[data-nr-elev]');
  var elTree = root.querySelector('[data-nr-tree]');
  var elWater = root.querySelector('[data-nr-water]');
  var elDesc = root.querySelector('[data-nr-desc]');
  var elStatus = root.querySelector('[data-nr-status]');

  var lastSide = null;

  function render() {
    var t = Number(slider.value) / 100;
    if (!isFinite(t)) t = 0;

    /* geometry */
    var h = lerp(SOUTH.scale, NORTH.scale, t) * MAX_H;
    var pts = [];
    for (var i = 0; i < SOUTH.profile.length; i++) {
      var sx = SOUTH.profile[i][0], sy = SOUTH.profile[i][1];
      var nx = NORTH.profile[i][0], ny = NORTH.profile[i][1];
      pts.push([400 + lerp(sx, nx, t), GROUND - lerp(sy, ny, t) * h]);
    }
    var d = path(pts, GROUND);
    mtn.setAttribute('d', d);
    ice.setAttribute('d', d);

    var snowFrac = lerp(SOUTH.snow, NORTH.snow, t);
    var capTop = GROUND - h;
    iceClipRect.setAttribute('y', capTop.toFixed(1));
    iceClipRect.setAttribute('height', (h * (1 - snowFrac)).toFixed(1));

    /* readout. The state line is on the Columbia, at Portland's northern
       edge, so it is crossed in the first per cent or so of the drive —
       which is the whole observation, and why this is not a halfway
       test. */
    var mile = Math.round(t * MILES);
    var crossed = t > 0.035;
    var near = t < 0.5 ? SOUTH : NORTH;

    if (elMile) elMile.textContent = mile + ' of ~' + MILES;
    if (elState) elState.textContent = crossed ? NORTH.state : SOUTH.state;
    if (elNearer) elNearer.textContent = near.city;
    if (elPeak) elPeak.textContent = near.peak;
    if (elElev) elElev.textContent = near.elev;
    if (elTree) elTree.textContent = crossed ? NORTH.tree : SOUTH.tree;
    if (elWater) elWater.textContent = near.water;

    if (elDesc) {
      elDesc.textContent =
        'A stylized Pacific Northwest horizon at mile ' + mile + ' of about ' + MILES +
        '. The forest of Douglas-firs and the sky are the same at every mile. ' +
        'The single volcano on the skyline is drawn ' +
        (t < 0.5 ? 'nearer to Mount Hood' : 'nearer to Mount Rainier') +
        ', cross-faded between the two by distance traveled.';
    }

    /* Announced only when the side actually flips, so holding an arrow
       key down doesn't fire a hundred status updates. */
    var side = t < 0.5 ? 'south' : 'north';
    if (side !== lastSide) {
      lastSide = side;
      if (elStatus) {
        elStatus.textContent = crossed
          ? 'In Washington, nearer ' + near.city + '. Same forest.'
          : 'Still in Oregon, nearer ' + near.city + '.';
      }
    }
  }

  build();
  slider.addEventListener('input', render);
  render();

  if (nojs) nojs.hidden = true;
  rig.hidden = false;
})();


/* Daylight — the one thing the 175 miles changes every day.
   ----------------------------------------------------------------------
   Added 2026-12-11. Scoped entirely to #north, and deliberately bolted on
   to this section rather than made a twenty-third: it is an elaboration of
   the two lists above it, which is where the drive's argument already is.

   The argument the section makes is that the move changed the paperwork
   and left the place alone. That is true of everything you can photograph
   and false of exactly one measurable thing: latitude. Portland is at
   about 45.52 degrees north, Seattle at about 47.61, and two degrees of
   latitude has one consequence a person standing outside can feel — the
   length of the day. North makes winter shorter and summer longer.

   So this is the one fact on the page about him that is different every
   morning, and the one that argues both ways at once: in December the
   drive costs the day a quarter of an hour, in June it hands back rather
   more, and over a whole year the city he moved to comes out ahead.

   On the facts, and which are whose:

     His       Portland OR -> Seattle WA. That is the whole of his
               contribution and it is one clause of one sentence.
     Looked up The two latitudes, to four decimal places, from the
               cities' own coordinates. Nothing else is looked up: every
               figure printed by this file is computed below, in the
               browser, from those two numbers and your clock.
     Mine      The choice of daylight as the thing worth measuring, the
               magnification on the chart, and every word of the reading.
               He has never said anything about daylight, winter, or the
               dark, and nothing here should be read as saying he has.

   The arithmetic is the standard sunrise equation. Solar declination
   comes from the Spencer/NOAA fractional-year series, evaluated at local
   solar noon; the hour angle of sunrise follows from

       cos w0 = (sin h0 - sin lat sin dec) / (cos lat cos dec)

   with h0 = -0.833 degrees, which is the usual allowance for the sun's
   own radius plus mean atmospheric refraction, and day length is
   2*w0 expressed in hours. Checked against published sunrise tables for
   both cities at both solstices: within about a minute, which is better
   than the precision anything here is printed to. Two simplifications
   are deliberate and both are disclosed in the section's own note: the
   year is modelled as 365 days, and declination is not re-evaluated
   across the few minutes between the two cities' noons.

   Nothing animates on its own. There is no timer, no rAF loop and no
   scroll listener: the chart is drawn once at build and redrawn on
   'input' from a range element, so the only motion is motion a person is
   making. That is why prefers-reduced-motion is not consulted here —
   there is nothing autonomous to suppress. */
(function () {
  'use strict';

  var root = document.getElementById('north');
  if (!root) return;

  var rig = root.querySelector('[data-dl-rig]');
  if (!rig) return;

  var svg = rig.querySelector('[data-dl-chart]');
  var slider = rig.querySelector('[data-dl-slider]');
  var nojs = root.querySelector('.dl-nojs');
  if (!svg || !slider) return;

  var SVGNS = 'http://www.w3.org/2000/svg';

  /* The two ends of his one move. Coordinates, nothing else. */
  var SOUTH = { city: 'Portland, OR', lat: 45.5152 };
  var NORTH = { city: 'Seattle, WA',  lat: 47.6062 };

  var DAYS = 365;          /* the year as modelled; said so in the note */
  var RAD = Math.PI / 180;

  /* ---------- the arithmetic ---------- */

  /* Solar declination in radians, Spencer's series as NOAA publishes it. */
  function declination(n) {
    var g = 2 * Math.PI / DAYS * (n - 1);
    return 0.006918
      - 0.399912 * Math.cos(g)     + 0.070257 * Math.sin(g)
      - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
      - 0.002697 * Math.cos(3 * g) + 0.001480 * Math.sin(3 * g);
  }

  /* Hours between sunrise and sunset at a latitude on day n. */
  function dayHours(latDeg, n) {
    var lat = latDeg * RAD;
    var dec = declination(n);
    var h0 = -0.833 * RAD;
    var c = (Math.sin(h0) - Math.sin(lat) * Math.sin(dec)) /
            (Math.cos(lat) * Math.cos(dec));
    if (c <= -1) return 24;   /* midnight sun; never reached at these two */
    if (c >= 1) return 0;     /* polar night; likewise */
    return Math.acos(c) * 24 / Math.PI;
  }

  /* Seattle minus Portland, in minutes. Negative = shorter up north. */
  function gap(n) {
    return (dayHours(NORTH.lat, n) - dayHours(SOUTH.lat, n)) * 60;
  }

  function hm(h) {
    var m = Math.round(h * 60);
    return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm';
  }

  function dayOfYear(d) {
    var start = Date.UTC(d.getFullYear(), 0, 1);
    var here = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.min(DAYS, Math.round((here - start) / 86400000) + 1);
  }

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                'August', 'September', 'October', 'November', 'December'];

  /* Day-of-year back to a label. Uses a non-leap year on purpose, so the
     labels match the 365-day model the curve is drawn from. */
  function label(n) {
    var d = new Date(Date.UTC(2001, 0, 1));
    d.setUTCDate(n);
    return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
  }

  /* ---------- the year, scanned once ---------- */

  var today = dayOfYear(new Date());

  var worst = { n: 1, v: 1e9 }, best = { n: 1, v: -1e9 };
  var sumSouth = 0, sumNorth = 0;
  var zeros = [];
  for (var n = 1; n <= DAYS; n++) {
    var g = gap(n);
    if (g < worst.v) { worst = { n: n, v: g }; }
    if (g > best.v)  { best  = { n: n, v: g }; }
    if (Math.abs(g) < 0.5) zeros.push(n);
    sumSouth += dayHours(SOUTH.lat, n);
    sumNorth += dayHours(NORTH.lat, n);
  }
  var yearGap = sumNorth - sumSouth;   /* hours, over the whole year */

  /* The three figures the no-script paragraph types are replaced with the
     measured ones, so neither copy can go stale without the other. */
  function put(sel, text) {
    var list = root.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) list[i].textContent = text;
  }
  put('[data-dl-cost]', String(Math.round(Math.abs(worst.v))));
  put('[data-dl-gain]', String(Math.round(best.v)));
  put('[data-dl-year]', (Math.round(yearGap * 10) / 10).toFixed(1));

  /* ---------- the chart ---------- */

  var W = 800, H = 240;
  var PAD = { l: 52, r: 14, t: 18, b: 38 };
  var plotW = W - PAD.l - PAD.r;
  var plotH = H - PAD.t - PAD.b;
  var SPAN = 20;                        /* minutes shown each side of zero */
  var midY = PAD.t + plotH / 2;

  function x(n) { return PAD.l + (n - 1) / (DAYS - 1) * plotW; }
  function y(min) { return midY - (min / SPAN) * (plotH / 2); }

  function el(name, attrs) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) {
      e.setAttribute(k, attrs[k]);
    }
    return e;
  }

  var pick, pickLine, pickLabel;

  function build() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    /* the two halves, tinted: above the line Seattle is the longer day */
    svg.appendChild(el('rect', {
      x: PAD.l, y: PAD.t, width: plotW, height: plotH / 2,
      'class': 'dl-band dl-band-up'
    }));
    svg.appendChild(el('rect', {
      x: PAD.l, y: midY, width: plotW, height: plotH / 2,
      'class': 'dl-band dl-band-down'
    }));

    /* gridlines every five minutes */
    [-15, -10, -5, 5, 10, 15].forEach(function (m) {
      svg.appendChild(el('line', {
        x1: PAD.l, x2: W - PAD.r, y1: y(m).toFixed(1), y2: y(m).toFixed(1),
        'class': 'dl-grid'
      }));
      var t = el('text', {
        x: PAD.l - 8, y: (y(m) + 4).toFixed(1),
        /* the fives and tens are marked minor and dropped on a phone,
           where there is no room to read four labels down one edge */
        'class': 'dl-ytick' + (Math.abs(m) === 15 ? '' : ' dl-ytick-minor')
      });
      t.textContent = (m > 0 ? '+' : '') + m;
      svg.appendChild(t);
    });

    /* zero: the two days a year the drive costs nothing */
    svg.appendChild(el('line', {
      x1: PAD.l, x2: W - PAD.r, y1: midY, y2: midY, 'class': 'dl-zero'
    }));
    var zt = el('text', { x: PAD.l - 8, y: (midY + 4).toFixed(1), 'class': 'dl-ytick dl-ytick-zero' });
    zt.textContent = '0';
    svg.appendChild(zt);

    /* month ticks */
    for (var m = 0; m < 12; m++) {
      var first = dayOfYear(new Date(Date.UTC(2001, m, 1)));
      if (m > 0) {
        svg.appendChild(el('line', {
          x1: x(first).toFixed(1), x2: x(first).toFixed(1),
          y1: PAD.t, y2: PAD.t + plotH, 'class': 'dl-xtick'
        }));
      }
      var mid = el('text', {
        x: (x(first) + plotW / 24).toFixed(1),
        y: (PAD.t + plotH + 20).toFixed(1),
        'class': 'dl-xlabel'
      });
      mid.textContent = MONTHS[m].slice(0, 1);
      svg.appendChild(mid);
    }

    /* the curve */
    var d = '';
    for (var n = 1; n <= DAYS; n++) {
      d += (n === 1 ? 'M' : 'L') + x(n).toFixed(1) + ' ' + y(gap(n)).toFixed(1);
    }
    svg.appendChild(el('path', { d: d, 'class': 'dl-curve' }));

    /* where today falls, drawn and left alone */
    svg.appendChild(el('line', {
      x1: x(today).toFixed(1), x2: x(today).toFixed(1),
      y1: PAD.t, y2: PAD.t + plotH, 'class': 'dl-today-line'
    }));
    var tl = el('text', {
      x: x(today).toFixed(1), y: (PAD.t - 5).toFixed(1), 'class': 'dl-today-label',
      'text-anchor': today > DAYS * 0.8 ? 'end' : (today < DAYS * 0.2 ? 'start' : 'middle')
    });
    tl.textContent = 'today';
    svg.appendChild(tl);

    /* and the one thing the slider may move */
    pickLine = el('line', { 'class': 'dl-pick-line', y1: PAD.t, y2: PAD.t + plotH });
    svg.appendChild(pickLine);
    pick = el('circle', { r: 6, 'class': 'dl-pick' });
    svg.appendChild(pick);
    pickLabel = el('text', { 'class': 'dl-pick-label' });
    svg.appendChild(pickLabel);
  }

  /* ---------- the readout ---------- */

  var elDate   = rig.querySelector('[data-dl-date]');
  var elSouth  = rig.querySelector('[data-dl-south]');
  var elNorth  = rig.querySelector('[data-dl-north]');
  var elDelta  = rig.querySelector('[data-dl-delta]');
  var elSay    = rig.querySelector('[data-dl-say]');
  var elDesc   = rig.querySelector('[data-dl-desc]');
  var btnToday = rig.querySelector('[data-dl-now]');

  var lastSign = null;

  function sign(mins) {
    if (Math.abs(mins) < 0.5) return 'level';
    return mins < 0 ? 'shorter' : 'longer';
  }

  function render() {
    var n = Math.max(1, Math.min(DAYS, parseInt(slider.value, 10) || 1));
    var s = dayHours(SOUTH.lat, n);
    var p = dayHours(NORTH.lat, n);
    var g = (p - s) * 60;
    var mins = Math.round(Math.abs(g));
    var which = sign(g);

    pick.setAttribute('cx', x(n).toFixed(1));
    pick.setAttribute('cy', y(g).toFixed(1));
    pickLine.setAttribute('x1', x(n).toFixed(1));
    pickLine.setAttribute('x2', x(n).toFixed(1));
    pickLabel.setAttribute('x', x(n).toFixed(1));
    /* Under the point by preference, over it when under would put the
       label down among the month letters. */
    var below = y(g) + 20;
    pickLabel.setAttribute('y',
      (g >= 0 || below > PAD.t + plotH ? y(g) - 14 : below).toFixed(1));
    pickLabel.setAttribute('text-anchor',
      n > DAYS * 0.88 ? 'end' : (n < DAYS * 0.12 ? 'start' : 'middle'));
    pickLabel.textContent = (which === 'level' ? 'level' :
      (g > 0 ? '+' : '−') + mins + ' min');

    if (elDate)  elDate.textContent = label(n) + (n === today ? ' — today' : '');
    if (elSouth) elSouth.textContent = hm(s);
    if (elNorth) elNorth.textContent = hm(p);
    if (elDelta) {
      elDelta.textContent = which === 'level'
        ? 'the same day, to the minute'
        : mins + ' min ' + which + ' in Seattle';
    }

    if (elDesc) {
      elDesc.textContent =
        'A line chart of how much longer or shorter Seattle’s day is than ' +
        'Portland’s, across the year. It runs from about ' +
        Math.round(Math.abs(worst.v)) + ' minutes shorter at the December solstice, ' +
        'through zero in the second half of March, to about ' + Math.round(best.v) +
        ' minutes longer at the June solstice, and back through zero in late ' +
        'September. Currently reading ' + label(n) + ': ' +
        (which === 'level' ? 'the two days are the same length to the minute.'
                           : mins + ' minutes ' + which + ' in Seattle.');
    }

    /* Announced only when the answer changes direction, so holding an
       arrow key down doesn't fire three hundred status updates. */
    if (which !== lastSign) {
      lastSign = which;
      if (elSay) {
        elSay.textContent = which === 'level'
          ? 'Here the move is free: both cities get the same length of day.'
          : (which === 'shorter'
              ? 'North of here the day is shorter. This is the half of the year the move costs.'
              : 'North of here the day is longer. This is the half it pays back.');
      }
    }
  }

  /* Today's strip is written once and never touched again: it is today's
     figure, not the slider's, and the two should not be confusable. */
  (function () {
    var s = dayHours(SOUTH.lat, today);
    var p = dayHours(NORTH.lat, today);
    var g = (p - s) * 60;
    var mins = Math.round(Math.abs(g));
    put('[data-dl-tdate]', label(today));
    put('[data-dl-tsouth]', hm(s));
    put('[data-dl-tnorth]', hm(p));
    put('[data-dl-tdelta]', Math.abs(g) < 0.5
      ? 'level'
      : mins + ' min ' + (g < 0 ? 'shorter' : 'longer') + ' up north');
  })();

  build();
  slider.value = String(today);
  slider.addEventListener('input', render);

  if (btnToday) {
    btnToday.addEventListener('click', function () {
      slider.value = String(today);
      render();
      slider.focus();
    });
  }

  render();

  if (nojs) nojs.hidden = true;
  rig.hidden = false;

  /* Checkable from the console, like the rest of this page's arithmetic. */
  window.__daylight = {
    dayHours: dayHours,
    gap: gap,
    today: today,
    extremes: { shortest: worst, longest: best, levelDays: zeros.map(label) },
    yearHours: { portland: sumSouth, seattle: sumNorth, difference: yearGap }
  };
})();
