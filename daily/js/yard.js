/* The Model Was Never Asked Who Was Sick — the yardstick rig.
   ----------------------------------------------------------------------
   Added 2026-12-29. Scoped entirely to #yard; touches nothing else.

   Why this exists: Ruslan's bio names exactly one thing as an interest
   rather than something he enjoys — "exploring the societal impacts of
   AI tools, for better or worse" — and the last of his six skills is
   fair & ethical ML/AI research. Four sections on this page were already
   built on that clause, and all four argue about the same half of the
   machine:

     06 · The Line      moves the cut-off
     10 · The Proxy     deletes a column from the inputs
     14 · The Sieve     keeps or removes a person downstream of the output
     22 · The Loop      changes where the next round's data comes from

   Every one of them takes for granted that the column marked "the right
   answer" is the right answer. This is the fifth, and it is about that
   column — the target variable, the yardstick, the thing the model is
   trained to predict. If what you care about is not in the file and you
   substitute something that is, the model learns the substitute, and it
   learns everything that makes the substitute unequal along with it.
   Blinding the inputs cannot reach that, because the bias is not in the
   inputs.

   The documented case this is modelled on: Obermeyer, Powers, Vogeli &
   Mullainathan, "Dissecting racial bias in an algorithm used to manage
   the health of populations", Science 366(6464), 447–453, 25 October
   2019. A commercial risk-prediction tool applied to roughly 200 million
   people a year in the United States ranked patients for extra care by
   predicting next year's health-care COST. Cost tracks sickness well in
   general; less is spent on equally sick Black patients for reasons that
   have nothing to do with how sick they are. At the 97th-percentile
   cut-off the Black share of patients auto-identified for the programme
   was 17.7%, and the paper puts it at 46.5% once the yardstick is
   corrected. The model never saw race.

   How the population is built, and what is stipulated:

     NEED is a count of active chronic conditions, and it is dealt out by
     quantile rather than drawn at random: each group gets the same
     distribution evaluated at (k + 0.5) / n, so the two groups' condition
     counts are identical BY CONSTRUCTION rather than by luck of a seed.
     The two groups are the same in the only thing anybody actually cares
     about, to a tenth of a percentage point at every value. Any gap
     below is manufactured entirely by the choice of yardstick.

     Spend on file is  (FLOOR + PER * need) * access * noise,  where
     access is 1 for group A and the slider's value for group B, and the
     noise is lognormal. The slider is the one control here with a
     real-world referent: in the study, about $1,800 a year less was
     spent on an equally sick Black patient. The dollar figures are round
     numbers of mine, not measurements of anybody, and the slider's
     starting value is a round 75% rather than a value fitted to make the
     rig reproduce the paper's 17.7%.

     The model is assumed PERFECT at predicting whatever it is pointed
     at, so the ranking simply IS the target. That flatters it — a real
     one is noisy, and noise would blur both wirings — and it is the
     right assumption for this argument, because the claim is that the
     error is not in the prediction. A model that predicts cost
     flawlessly is still wrong about who is sick.

     Ties on the need yardstick are broken by spend, and that tie-break
     is not neutral: it hands the within-tie places to the higher
     spenders, which is to say to group A. Stated because any tie-break
     is a choice, and this one is chosen against the result the section
     argues for rather than for it.

   The seed is fixed at 7 and the figures do not move between loads. It
   is doing much less work than the seed in js/proxy.js, because need is
   no longer random; all it sets is the spending noise.
   window.__yard.sweep() re-runs the headline across ten other seeds.

   Nothing in this file is a measurement of Ruslan, of a real patient, a
   real insurer or a real algorithm. What is his is the clause the
   section opens with. */
(function () {
  'use strict';

  var root = document.getElementById('yard');
  if (!root) return;

  var rig = root.querySelector('[data-yd-rig]');
  var nojs = root.querySelector('.yd-nojs');
  var chart = root.querySelector('[data-yd-chart]');
  var slider = root.querySelector('[data-yd-gap]');
  var gapOut = root.querySelector('[data-yd-gap-out]');
  var modes = root.querySelectorAll('[data-yd-mode]');
  var say = root.querySelector('[data-yd-say]');
  var desc = root.querySelector('[data-yd-desc]');
  if (!rig || !chart || !slider || !modes.length) return;

  var N_A = 600;
  var N_B = 400;
  var N = N_A + N_B;
  var SEED = 7;
  var TAKE = 30;                 /* the top 3% — the study's cut-off */
  var FLOOR = 600;               /* dollars a year; nobody sits at zero */
  var PER = 1900;                /* dollars a year per active condition */
  var MAXC = 12;                 /* conditions are clipped here */

  var mode = 'cost';
  var POP;

  /* ---------- the population ---------- */

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* Acklam's rational approximation to the inverse normal CDF, good to
     about 1.15e-9 — far finer than a count of conditions needs. It is
     here so that need can be dealt by quantile instead of drawn, which
     is what makes the two groups identical rather than merely similar. */
  function probit(p) {
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02,
      1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02,
      6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00,
      -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00,
      3.754408661907416e+00];
    var pl = 0.02425, q, r;
    if (p < pl) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p > 1 - pl) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function needsFor(n) {
    var out = new Array(n);
    for (var k = 0; k < n; k++) {
      var v = Math.round(2.1 + 2.3 * probit((k + 0.5) / n));
      out[k] = v < 0 ? 0 : (v > MAXC ? MAXC : v);
    }
    return out;
  }

  function build(seed) {
    var rand = mulberry32(seed);
    function normal() {
      var u = 0, v = 0;
      while (u === 0) u = rand();
      while (v === 0) v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    var nA = needsFor(N_A), nB = needsFor(N_B), people = new Array(N);
    for (var i = 0; i < N; i++) {
      var isB = i >= N_A ? 1 : 0;
      var need = isB ? nB[i - N_A] : nA[i];
      people[i] = {
        isB: isB,
        need: need,
        base: (FLOOR + PER * need) * Math.exp(0.42 * normal()),
        jx: rand(),
        spend: 0,
        on: false
      };
    }
    return people;
  }

  POP = build(SEED);

  /* ---------- who gets a place ---------- */

  function byNeed(a, b) { return (b.need - a.need) || (b.spend - a.spend); }
  function bySpend(a, b) { return b.spend - a.spend; }

  function figures(access, how) {
    var i, p;
    for (i = 0; i < POP.length; i++) {
      p = POP[i];
      p.spend = p.isB ? p.base * access : p.base;
      p.on = false;
    }

    var order = POP.slice().sort(how === 'need' ? byNeed : bySpend);
    var inSet = order.slice(0, TAKE);
    for (i = 0; i < inSet.length; i++) inSet[i].on = true;

    var bIn = 0, minNeed = Infinity, maxOut = 0;
    for (i = 0; i < inSet.length; i++) {
      p = inSet[i];
      if (p.isB) bIn++;
      if (p.need < minNeed) minNeed = p.need;
    }

    /* The thirty sickest people in the room, by the measure the
       programme exists to serve, and how many of them got a place. */
    var sick = POP.slice().sort(byNeed).slice(0, TAKE);
    var sickIn = 0, sickB = 0, sickBin = 0;
    for (i = 0; i < sick.length; i++) {
      p = sick[i];
      if (p.isB) { sickB++; if (p.on) sickBin++; }
      if (p.on) sickIn++;
      else if (p.need > maxOut) maxOut = p.need;
    }

    return {
      inSet: inSet,
      bIn: bIn,
      bShare: bIn / TAKE,
      minNeed: minNeed,
      maxOut: maxOut,
      sickIn: sickIn,
      sickB: sickB,
      sickBin: sickBin,
      costCut: inSet[inSet.length - 1].spend,
      needCut: minNeed
    };
  }

  /* ---------- the drawing ---------- */

  var NS = 'http://www.w3.org/2000/svg';
  var L = 78, R = 780, T = 26, Bm = 300;

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]);
    return n;
  }

  function money(v) {
    return v >= 1000 ? '$' + (Math.round(v / 100) / 10) + 'k' : '$' + Math.round(v);
  }

  var CLIP = 40000;

  /* The axis stops at the highest count anybody in this cohort actually
     has, not at MAXC, which is only where the draw is clipped. Columns
     nobody stands in are dead width on a phone. */
  var COLS = (function () {
    var m = 0;
    for (var i = 0; i < POP.length; i++) if (POP[i].need > m) m = POP[i].need;
    return m + 1;
  })();
  var SPAN = (R - L) / COLS;

  function px(need, isB, j) {
    return L + SPAN * (need + 0.5) + (isB ? 1 : -1) * SPAN * 0.2 + (j - 0.5) * SPAN * 0.28;
  }
  function py(v) {
    var vv = v > CLIP ? CLIP : v;
    return Bm - (Bm - T) * (vv / CLIP);
  }

  var built = false;
  var dots = null;          /* one <circle> per patient, in POP order */
  var cutLine = null, cutLabel = null;
  var lastOn = [];

  function buildChart() {
    while (chart.firstChild) chart.removeChild(chart.firstChild);
    var i, c;

    for (i = 0; i <= 40000; i += 10000) {
      var gy = py(i);
      chart.appendChild(el('line', { x1: L - 10, x2: R, y1: gy, y2: gy, class: 'yd-grid' }));
      var lab = el('text', { x: L - 16, y: gy + 5, class: 'yd-axis yd-axis-y' });
      lab.textContent = i === 0 ? '$0' : (i === 40000 ? '$40k+' : '$' + (i / 1000) + 'k');
      chart.appendChild(lab);
    }

    for (c = 0; c < COLS; c += 2) {
      var tx = el('text', { x: L + SPAN * (c + 0.5), y: Bm + 26, class: 'yd-axis yd-axis-x' });
      tx.textContent = String(c);
      chart.appendChild(tx);
    }
    var xt = el('text', { x: (L + R) / 2, y: Bm + 52, class: 'yd-axis yd-axis-t' });
    xt.textContent = 'Active chronic conditions \u2014 the thing the programme is for';
    chart.appendChild(xt);
    var mid = (T + Bm) / 2;
    var yt = el('text', { x: 20, y: mid, class: 'yd-axis yd-axis-t',
      transform: 'rotate(-90 20 ' + mid + ')' });
    yt.textContent = 'Spent on them last year \u2014 the thing in the file';
    chart.appendChild(yt);

    /* One circle per patient, made once. Only group B's height and the
       enrolled ring change afterwards, so a drag of the slider moves
       four hundred attributes rather than rebuilding a thousand nodes. */
    var g = el('g', { class: 'yd-dots' });
    dots = new Array(POP.length);
    for (i = 0; i < POP.length; i++) {
      var p = POP[i];
      var dot = el('circle', {
        cx: px(p.need, p.isB, p.jx).toFixed(1),
        cy: py(p.spend).toFixed(1),
        r: 2.4,
        class: 'yd-dot ' + (p.isB ? 'yd-b' : 'yd-a')
      });
      dots[i] = dot;
      g.appendChild(dot);
    }
    chart.appendChild(g);

    cutLine = el('line', { x1: L - 10, x2: R, y1: py(0), y2: py(0), class: 'yd-cut' });
    chart.appendChild(cutLine);
    cutLabel = el('text', { x: R, y: 0, class: 'yd-cut-l', 'text-anchor': 'end' });
    chart.appendChild(cutLabel);
    built = true;
  }

  function draw(f, access) {
    if (!built) buildChart();
    var i, p;

    /* Group B's spend is the only thing the slider moves. */
    for (i = N_A; i < POP.length; i++) {
      dots[i].setAttribute('cy', py(POP[i].spend).toFixed(1));
    }

    for (i = 0; i < lastOn.length; i++) {
      lastOn[i].setAttribute('r', 2.4);
      lastOn[i].removeAttribute('data-on');
    }
    lastOn = [];
    for (i = 0; i < POP.length; i++) {
      if (!POP[i].on) continue;
      p = dots[i];
      p.setAttribute('r', 4.8);
      p.setAttribute('data-on', 'true');
      lastOn.push(p);
    }

    if (mode === 'cost') {
      var ly = py(f.costCut);
      cutLine.setAttribute('x1', L - 10); cutLine.setAttribute('x2', R);
      cutLine.setAttribute('y1', ly); cutLine.setAttribute('y2', ly);
      cutLabel.setAttribute('x', R); cutLabel.setAttribute('y', ly - 11);
      cutLabel.setAttribute('text-anchor', 'end');
      cutLabel.textContent = money(f.costCut) + ' and up';
    } else {
      var lx = L + SPAN * f.needCut;
      cutLine.setAttribute('x1', lx); cutLine.setAttribute('x2', lx);
      cutLine.setAttribute('y1', T - 8); cutLine.setAttribute('y2', Bm);
      cutLabel.setAttribute('x', lx + 10); cutLabel.setAttribute('y', T + 4);
      cutLabel.setAttribute('text-anchor', 'start');
      cutLabel.textContent = f.needCut + ' conditions and up';
    }

    if (desc) {
      desc.textContent =
        'A scatter of one thousand invented patients. Across the bottom, how many active ' +
        'chronic conditions they have, nought to twelve. Up the side, what was spent on them ' +
        'last year. In every column group A is drawn on the left and group B on the right, ' +
        'and the two groups hold the same conditions column for column. At this setting a ' +
        'group B patient sits at ' + Math.round(access * 100) + ' per cent of the height of an ' +
        'equally sick group A patient. ' +
        (mode === 'cost'
          ? 'The rule is a horizontal line at ' + money(f.costCut) + ': the thirty biggest ' +
            'spenders are enrolled, and ' + f.bIn + ' of the thirty are from group B.'
          : 'The rule is a vertical line at ' + f.needCut + ' conditions: the thirty sickest ' +
            'are enrolled, and ' + f.bIn + ' of the thirty are from group B.');
    }
  }

  /* ---------- the readouts ---------- */

  function pct(v) { return Math.round(v * 100) + '%'; }

  function paint() {
    var access = Number(slider.value) / 100;
    var f = figures(access, mode);

    if (gapOut) {
      gapOut.textContent = access >= 1
        ? 'the same as group A'
        : pct(access) + ' of an equally sick group A patient';
    }

    draw(f, access);

    var map = {
      places: f.bIn + ' of ' + TAKE + ' · ' + pct(f.bShare),
      line: mode === 'cost' ? money(f.costCut) + '+'
        : f.needCut + '+ conditions',
      sickest: f.sickIn + ' of ' + TAKE + ' enrolled',
      sickestb: f.sickBin + ' of ' + f.sickB + ' enrolled'
    };
    Array.prototype.forEach.call(root.querySelectorAll('[data-yd-cell]'), function (cell) {
      var k = cell.getAttribute('data-yd-cell');
      if (!(k in map)) return;
      cell.textContent = map[k];
      cell.setAttribute('data-low',
        (k === 'places' && f.bShare < 0.4) || (k !== 'line' && k !== 'places' && f.sickIn < TAKE)
          ? 'true' : 'false');
    });

    if (say) {
      if (mode === 'need') {
        say.textContent = 'Same thousand people, same thirty places, same model — pointed at ' +
          'conditions instead of dollars. Group B takes ' + f.bIn + ' of the places, ' +
          pct(f.bShare) + ' against their 40% of the room, and all thirty of the sickest are ' +
          'in. The slider now does nothing at all: what was spent on them has stopped being ' +
          'the question.';
      } else {
        say.textContent = 'Group B takes ' + f.bIn + ' of the thirty places — ' + pct(f.bShare) +
          ', against their 40% of the room. ' + (TAKE - f.sickIn) + ' of the thirty sickest ' +
          'people here are left out, including somebody with ' + f.maxOut + ' conditions, while ' +
          'somebody with ' + f.minNeed + ' is enrolled. The model is not wrong about spending. ' +
          'It was never asked about anything else.';
      }
    }
    return f;
  }

  /* ---------- wiring ---------- */

  function setMode(next) {
    mode = next;
    Array.prototype.forEach.call(modes, function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-yd-mode') === next ? 'true' : 'false');
    });
    root.setAttribute('data-yd-on', next);
    paint();
  }

  slider.addEventListener('input', paint);
  Array.prototype.forEach.call(modes, function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-yd-mode')); });
  });

  /* Only the instrument was hidden, never the argument. */
  rig.hidden = false;
  if (nojs) nojs.hidden = true;

  setMode('cost');

  /* The working, printed, so what is on screen can be checked against
     the comment at the head of this file rather than taken on trust. */
  window.__yard = {
    audit: function () {
      var access = Number(slider.value) / 100, saved = mode, out = { access: access };
      ['cost', 'need'].forEach(function (m) {
        var f = figures(access, m);
        out[m] = {
          placesToB: f.bIn + ' of ' + TAKE,
          shareB: Math.round(f.bShare * 1000) / 10 + '%',
          sickestEnrolled: f.sickIn + ' of ' + TAKE,
          sickestFromBEnrolled: f.sickBin + ' of ' + f.sickB,
          leastSickEnrolled: f.minNeed,
          sickestLeftOut: f.maxOut
        };
      });
      /* The stipulation this whole section rests on, re-measured. */
      var cA = 0, cB = 0, i;
      for (i = 0; i < POP.length; i++) (POP[i].isB ? (cB += POP[i].need) : (cA += POP[i].need));
      out.meanConditions = { groupA: Math.round(cA / N_A * 1000) / 1000,
        groupB: Math.round(cB / N_B * 1000) / 1000 };
      mode = saved;
      figures(access, saved);
      return out;
    },
    sweep: function () {
      var keep = POP, access = Number(slider.value) / 100, rows = [];
      [3, 11, 19, 23, 42, 57, 64, 71, 88, 99].forEach(function (s) {
        POP = build(s);
        built = false;
        rows.push({ seed: s, costPlacesToB: figures(access, 'cost').bIn,
          needPlacesToB: figures(access, 'need').bIn });
      });
      POP = keep;
      built = false;
      paint();
      return rows;
    }
  };
})();
