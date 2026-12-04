/* The Loop — what happens when the model's training data is a record of
   its own past decisions.
   ----------------------------------------------------------------------
   Added 2026-12-04. Scoped entirely to #loop.

   Ruslan's bio names one subject an interest rather than something he
   enjoys: the societal impacts of AI tools, "for better or worse". Three
   sections were already built on that clause — #threshold (06),
   #proxy (10) and #sieve (14). All three hold a trained model still and
   change what happens around it. This is the fourth, and the first in
   which the model's own output comes back as its next training set.

   It is also, directly, the sentence already sitting in #stack under
   his fifth skill: "'Will repay' and 'was approved last time' are
   different questions that the same table will cheerfully answer, and
   nothing downstream can tell which one it was handed." Here the two
   questions are "where are the violations" and "where did we record
   violations", and twelve rounds is how long it takes for the second to
   stop resembling the first.

   THE CITY. Invented, and said so on the page. Forty districts, three
   hundred buildings apiece, twelve thousand in all. Each district has a
   fixed true violation rate drawn once as 0.02 + 0.33 * u^2.2 — a skew
   that gives most districts a low rate and a handful a bad one, which
   is the shape that makes targeting worth doing at all. Nothing about
   the city changes while you run it.

   THE PROCEDURE.
     Round 1 is a pilot: ten districts chosen at random, thirty
       buildings each.
     Rounds 2-12 send four teams, forty buildings each. Each team goes
       to the district the model ranks worst, except for however many
       teams the dial has sent somewhere at random.
     A building is inspected at most once. Inspecting n buildings in a
       district draws n of its unseen buildings without replacement, so
       a district that has been worked over stops yielding.

   THE TWO RANKINGS.
     "By record" is found[d] / seen[d] — the recorded violation rate. A
       district with no inspections has no record, and no record scores
       zero, which is the whole bug: on this ranking "we have never
       looked" and "we looked and it was clean" are the same number.
     "By what is actually there" is the district's true rate. It is not
       available to anybody in real life. It is here as a ceiling, so
       the cost of the first ranking can be read off against something.

   WHAT WAS MEASURED, not assumed. Over 200 cities, at twelve rounds:

     random teams 0   coverage 21.3%   hit 15.6%   never inspected 29.7
     random teams 1   coverage 25.3%   hit 18.4%   never inspected 22.5
     random teams 2   coverage 24.8%   hit 17.9%   never inspected 17.0
     random teams 3   coverage 21.6%   hit 15.5%   never inspected 12.8
     random teams 4   coverage 17.2%   hit 12.3%   never inspected  9.2
     true rates       coverage 35.9%   hit 26.5%

   Coverage is the share of all violations in the city that were found.
   The curve is an inverted U: all-targeting is beaten by one-random-in-
   four, and so is all-random. Some randomness beat none in 186 of 200
   cities; the record ranking lost to the true-rate ranking in 400 of
   400. Those figures are recomputed in the browser by the sweep below
   rather than trusted from this comment, and audit() prints them.

   I expected the opposite of one of these and built the section anyway
   after measuring: I thought the loop would drive its own hit rate up
   while coverage collapsed — the dashboard-looks-fine story. It does
   not. The loop's hit rate falls too, because it grinds ground it has
   already worked. The honest finding is less tidy and is the one on the
   page.

   DETERMINISM. One seeded generator (mulberry32) for the city and one
   for the inspections, both re-seeded on reset, so a given city plus a
   given dial gives the same twelve rounds on every load and in every
   browser. Nothing here uses Math.random.

   No timers, no animation loop. Every change of state is a click or a
   key, which is also why there is nothing here for prefers-reduced-
   motion to turn off beyond the CSS fill transition. */
(function () {
  'use strict';

  var section = document.getElementById('loop');
  if (!section) return;

  var rig = section.querySelector('[data-lp-rig]');
  var nojs = section.querySelector('.lp-nojs');
  if (!rig) return;

  /* ---------- the model of the city ---------- */

  var D = 40;            /* districts */
  var COLS = 8;          /* laid out 8 x 5 */
  var BLD = 300;         /* buildings per district */
  var PILOT_N = 10;      /* districts in the round-1 pilot */
  var PILOT_B = 30;      /* buildings each, in the pilot */
  var TEAMS = 4;         /* teams per round after the pilot */
  var PER = 40;          /* buildings each team inspects */
  var ROUNDS = 12;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function makeCity(seed) {
    var r = mulberry32(seed), rate = [], vio = [], i;
    for (i = 0; i < D; i++) {
      var x = 0.02 + 0.33 * Math.pow(r(), 2.2);
      rate.push(x);
      vio.push(Math.round(BLD * x));
    }
    /* The five genuinely worst districts, for the "did it ever look
       there" figure. Ties broken by index so the set is stable. */
    var worst = rate.map(function (v, d) { return { d: d, v: v }; })
      .sort(function (a, b) { return b.v - a.v || a.d - b.d; })
      .slice(0, 5).map(function (o) { return o.d; });
    return { seed: seed, rate: rate, vio: vio, worst: worst,
             total: vio.reduce(function (a, b) { return a + b; }, 0) };
  }

  /* A whole twelve-round programme, start to finish. Used both for what
     is on screen and for every row of the sweep, so the thing the page
     measures and the thing it shows you are the same function. */
  function programme(city, mode, nRand, rounds) {
    var r = mulberry32((city.seed ^ 0x9e3779b9) >>> 0);
    var seen = [], found = [], remV = [], remB = [], d;
    for (d = 0; d < D; d++) { seen.push(0); found.push(0); remV.push(city.vio[d]); remB.push(BLD); }

    function inspect(d, n) {
      n = Math.min(n, remB[d]);
      var f = 0, i;
      for (i = 0; i < n; i++) {
        if (r() < remV[d] / remB[d]) { f++; remV[d]--; }
        remB[d]--;
      }
      seen[d] += n; found[d] += f;
      return { n: n, f: f };
    }

    var log = [];

    function doRound(rd) {
      var picks = [], n = 0, f = 0, i, j;
      if (rd === 1) {
        var pool = [];
        for (i = 0; i < D; i++) pool.push(i);
        for (i = 0; i < PILOT_N && pool.length; i++) {
          j = Math.floor(r() * pool.length);
          picks.push(pool.splice(j, 1)[0]);
        }
        picks.forEach(function (d) { var o = inspect(d, PILOT_B); n += o.n; f += o.f; });
      } else {
        var cand = [];
        for (i = 0; i < D; i++) if (remB[i] > 0) cand.push(i);
        var pool2 = cand.slice();
        for (i = 0; i < nRand && pool2.length; i++) {
          j = Math.floor(r() * pool2.length);
          picks.push(pool2.splice(j, 1)[0]);
        }
        var scored = pool2.map(function (d) {
          return { d: d, s: mode === 'true' ? city.rate[d] : (seen[d] ? found[d] / seen[d] : 0) };
        }).sort(function (a, b) { return b.s - a.s || a.d - b.d; });
        for (i = 0; picks.length < TEAMS && i < scored.length; i++) picks.push(scored[i].d);
        picks.forEach(function (d) { var o = inspect(d, PER); n += o.n; f += o.f; });
      }
      log.push({ round: rd, picks: picks, n: n, f: f });
    }

    for (var rd = 1; rd <= rounds; rd++) doRound(rd);

    var totF = 0, totS = 0;
    for (d = 0; d < D; d++) { totF += found[d]; totS += seen[d]; }
    var order = seen.map(function (s, i) { return { i: i, s: s }; })
      .sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    var top5 = 0;
    for (d = 0; d < 5; d++) top5 += order[d].s;
    var worstSeen = 0;
    city.worst.forEach(function (d) { if (seen[d] > 0) worstSeen++; });
    var never = 0;
    for (d = 0; d < D; d++) if (seen[d] === 0) never++;

    return {
      seen: seen, found: found, log: log, rounds: rounds,
      totalFound: totF, totalSeen: totS,
      coverage: city.total ? totF / city.total : 0,
      hit: totS ? totF / totS : 0,
      never: never,
      conc: totS ? top5 / totS : 0,
      worstSeen: worstSeen
    };
  }

  /* ---------- state ---------- */

  var citySeed = 20261204;
  var city = makeCity(citySeed);
  var mode = 'record';
  var nRand = 0;
  var atRound = 0;
  var run = programme(city, mode, nRand, 0);

  function recompute() { run = programme(city, mode, nRand, atRound); draw(); }

  /* ---------- the elements ---------- */

  var elModes = section.querySelectorAll('[data-lp-mode]');
  var elDial = section.querySelector('[data-lp-dial]');
  var elDialOut = section.querySelector('[data-lp-dial-out]');
  var elStep = section.querySelector('[data-lp-step]');
  var elAll = section.querySelector('[data-lp-all]');
  var elReset = section.querySelector('[data-lp-reset]');
  var elCity = section.querySelector('[data-lp-city]');
  var elHead = section.querySelector('[data-lp-head]');
  var elMapA = section.querySelector('[data-lp-map="went"]');
  var elMapB = section.querySelector('[data-lp-map="truth"]');
  var elCapA = section.querySelector('[data-lp-cap="went"]');
  var elRound = section.querySelector('[data-lp-round]');
  var elStatus = section.querySelector('[data-lp-status]');
  var elSweep = section.querySelector('[data-lp-sweep]');
  var elSingle = section.querySelector('[data-lp-single]');

  if (!elDial || !elStep || !elAll || !elReset || !elMapA || !elMapB) return;

  var cells = { went: [], truth: [] };

  function buildMap(host, key) {
    var frag = document.createDocumentFragment();
    for (var d = 0; d < D; d++) {
      var c = document.createElement('span');
      c.className = 'lp-cell';
      frag.appendChild(c);
      cells[key].push(c);
    }
    host.appendChild(frag);
    host.style.setProperty('--lp-cols', COLS);
  }
  buildMap(elMapA, 'went');
  buildMap(elMapB, 'truth');

  var maxRate = Math.max.apply(null, city.rate);

  function cell(n, v) { return v; }

  /* ---------- drawing ---------- */

  function pc(x) { return (100 * x).toFixed(1) + '%'; }

  function setFigure(name, text, zero) {
    var el = section.querySelector('[data-lp-fig="' + name + '"]');
    if (!el) return;
    el.textContent = text;
    el.setAttribute('data-zero', zero ? 'true' : 'false');
  }

  function draw() {
    var maxSeen = 0, d;
    for (d = 0; d < D; d++) if (run.seen[d] > maxSeen) maxSeen = run.seen[d];

    for (d = 0; d < D; d++) {
      var a = cells.went[d];
      var share = maxSeen ? run.seen[d] / maxSeen : 0;
      a.style.setProperty('--lp-fill', share.toFixed(3));
      a.setAttribute('data-empty', run.seen[d] === 0 ? 'true' : 'false');

      var b = cells.truth[d];
      b.style.setProperty('--lp-fill', (city.rate[d] / maxRate).toFixed(3));
      b.setAttribute('data-worst', city.worst.indexOf(d) > -1 ? 'true' : 'false');
    }

    elRound.textContent = atRound === 0
      ? 'Not started'
      : 'Round ' + atRound + ' of ' + ROUNDS;

    setFigure('coverage', atRound ? pc(run.coverage) : '—', !atRound);
    setFigure('hit', atRound ? pc(run.hit) : '—', !atRound);
    setFigure('never', atRound ? String(run.never) + ' of ' + D : '—', !atRound);
    setFigure('conc', atRound ? pc(run.conc) : '—', !atRound);

    elCapA.textContent = atRound
      ? run.totalSeen.toLocaleString() + ' buildings inspected across ' +
        (D - run.never) + ' districts. ' + run.never + ' districts never visited.'
      : 'Nothing inspected yet.';

    if (!atRound) {
      elHead.textContent = 'Twelve rounds of inspections across forty districts. ' +
        'Round one is a pilot — ten districts at random. After that the model picks where the four teams go.';
    } else {
      var ref = programme(city, 'true', 0, atRound);
      var gap = run.coverage > 0 ? ref.coverage / run.coverage : 0;
      var modeName = mode === 'true' ? 'Ranking by what is actually there' : 'Ranking by record';
      var worstLine = ' It has inspected ' + run.worstSeen + ' of the city’s five worst districts.';
      if (mode === 'true') {
        elHead.textContent = modeName + ' — the ceiling, and not available to anybody in real life. ' +
          'After ' + atRound + ' round' + (atRound === 1 ? '' : 's') + ' it has found ' +
          pc(run.coverage) + ' of every violation in the city.' + worstLine;
      } else {
        elHead.textContent = modeName + ': a district with no inspections has no violations on file, ' +
          'and nothing on file never outranks something on file. After ' + atRound + ' round' +
          (atRound === 1 ? '' : 's') + ' it has found ' + pc(run.coverage) +
          ' of every violation in the city' +
          (gap > 1.02 ? ', against ' + pc(ref.coverage) + ' for the same teams sent by true rate' : '') +
          '.' + worstLine;
      }
    }

    elStep.disabled = atRound >= ROUNDS;
    elAll.disabled = atRound >= ROUNDS;

    for (var i = 0; i < elModes.length; i++) {
      var on = elModes[i].getAttribute('data-lp-mode') === mode;
      elModes[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    elDialOut.textContent = nRand === 0
      ? 'none — all four follow the model'
      : nRand === TEAMS
        ? 'all four — the model is ignored'
        : nRand + ' of 4 sent somewhere at random';
    elDial.setAttribute('aria-valuetext', elDialOut.textContent);

    drawSingle();
  }

  /* One city is one draw. At twelve rounds it disagrees with the average
     of two hundred often enough that a visitor who moves the dial and
     sees nothing improve deserves to be told that here, rather than left
     to decide the table below is wrong. Five programme runs, on the city
     on screen, at the round it has reached. */
  function drawSingle() {
    if (!elSingle) return;
    if (mode !== 'record' || atRound < ROUNDS) { elSingle.hidden = true; return; }

    var covs = [], k;
    for (k = 0; k <= TEAMS; k++) covs.push(programme(city, 'record', k, ROUNDS).coverage);
    var bestK = 0;
    for (k = 1; k <= TEAMS; k++) if (covs[k] > covs[bestK]) bestK = k;

    var name = function (n) {
      return n === 0 ? 'no teams at random' : n === TEAMS ? 'all four at random' : n + ' of the 4 at random';
    };

    elSingle.hidden = false;
    if (bestK === 0) {
      elSingle.textContent = 'On this one city, randomness does not help: ' + name(0) + ' finds ' +
        pc(covs[0]) + ', and the best of the other four settings finds ' +
        pc(Math.max(covs[1], covs[2], covs[3], covs[4])) + '. ' +
        'One city is one draw. The claim under this panel is about the average of two hundred of them, ' +
        'and over those two hundred some randomness wins far more often than it loses — press New city ' +
        'and watch it move.';
    } else {
      elSingle.textContent = 'On this one city the best setting is ' + name(bestK) + ' at ' + pc(covs[bestK]) +
        ', against ' + pc(covs[0]) + ' for following the model with all four. ' +
        'One city is one draw, though — the table below is the average of two hundred.';
    }
  }

  function say(msg) { if (elStatus) elStatus.textContent = msg; }

  /* ---------- controls ---------- */

  function stepTo(n) {
    atRound = Math.max(0, Math.min(ROUNDS, n));
    recompute();
  }

  elStep.addEventListener('click', function () {
    if (atRound >= ROUNDS) return;
    stepTo(atRound + 1);
    var last = run.log[run.log.length - 1];
    say('Round ' + atRound + ': ' + last.n + ' buildings inspected, ' + last.f +
        ' violations found. Coverage ' + pc(run.coverage) + '.');
  });

  elAll.addEventListener('click', function () {
    stepTo(ROUNDS);
    say('All twelve rounds run. ' + run.totalSeen.toLocaleString() + ' buildings inspected, ' +
        run.totalFound + ' violations found — ' + pc(run.coverage) + ' of the city’s total. ' +
        run.never + ' districts were never visited.');
  });

  elReset.addEventListener('click', function () {
    stepTo(0);
    say('Reset. Same city, nothing inspected.');
  });

  if (elCity) {
    elCity.addEventListener('click', function () {
      citySeed = (citySeed * 1103515245 + 12345) >>> 0;
      city = makeCity(citySeed);
      maxRate = Math.max.apply(null, city.rate);
      stepTo(0);
      say('New city drawn. Forty fresh districts, nothing inspected.');
    });
  }

  for (var i = 0; i < elModes.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-lp-mode');
        recompute();
        say(mode === 'true'
          ? 'Ranking by true rate — the ceiling. Coverage ' + (atRound ? pc(run.coverage) : 'not started') + '.'
          : 'Ranking by record. Coverage ' + (atRound ? pc(run.coverage) : 'not started') + '.');
      });
    })(elModes[i]);
  }

  elDial.addEventListener('input', function () {
    nRand = Math.max(0, Math.min(TEAMS, parseInt(elDial.value, 10) || 0));
    recompute();
    say(elDialOut.textContent + '. Coverage ' + (atRound ? pc(run.coverage) : 'not started') + '.');
  });

  /* ---------- the guard ---------- */

  /* The section's claim is that ranking by record costs you coverage
     against ranking by true rate. If that is ever false on the city
     being shown, the rig does not appear and says why. Over 400 seeded
     cities it was true 400 times, so this is a tripwire rather than an
     expected branch. */
  var problems = [];
  (function () {
    var a = programme(city, 'record', 0, ROUNDS);
    var b = programme(city, 'true', 0, ROUNDS);
    if (!(a.coverage < b.coverage)) {
      problems.push('On this city, ranking by record (' + pc(a.coverage) +
        ') did not finish behind ranking by true rate (' + pc(b.coverage) + ').');
    }
  })();

  if (problems.length) {
    if (nojs) nojs.textContent = 'The panel is withheld: ' + problems.join(' ');
    window.__loop = { problems: problems };
    return;
  }

  if (nojs) nojs.hidden = true;
  rig.hidden = false;
  draw();

  /* ---------- the sweep ---------- */

  /* The five rows under the panel are not typed into the HTML. They are
     200 cities run five ways, here, after the rig is up — chunked so a
     phone is not blocked — and the paragraph reports whatever comes
     back, including if it disagrees with the sentence above it. */

  var SWEEP_N = 200;

  function sweep(done) {
    var acc = [];
    for (var k = 0; k <= TEAMS; k++) acc.push({ k: k, cov: 0, hit: 0, never: 0 });
    var ora = { cov: 0, hit: 0 };
    var beatsNone = 0, loses = 0;
    var s = 1;

    function slice() {
      var end = Math.min(SWEEP_N, s + 24);
      for (; s <= end; s++) {
        var c = makeCity(s), best = -1, bestK = -1, zero = 0;
        for (var k = 0; k <= TEAMS; k++) {
          var v = programme(c, 'record', k, ROUNDS);
          acc[k].cov += v.coverage; acc[k].hit += v.hit; acc[k].never += v.never;
          if (k === 0) zero = v.coverage;
          if (v.coverage > best) { best = v.coverage; bestK = k; }
        }
        var o = programme(c, 'true', 0, ROUNDS);
        ora.cov += o.coverage; ora.hit += o.hit;
        if (bestK !== 0) beatsNone++;
        if (zero < o.coverage) loses++;
      }
      if (s <= SWEEP_N) { setTimeout(slice, 0); return; }
      acc.forEach(function (a) { a.cov /= SWEEP_N; a.hit /= SWEEP_N; a.never /= SWEEP_N; });
      ora.cov /= SWEEP_N; ora.hit /= SWEEP_N;
      done({ rows: acc, oracle: ora, beatsNone: beatsNone, loses: loses, n: SWEEP_N });
    }
    setTimeout(slice, 0);
  }

  var sweepResult = null;

  sweep(function (res) {
    sweepResult = res;
    if (!elSweep) return;

    var best = res.rows.slice().sort(function (a, b) { return b.cov - a.cov; })[0];
    var none = res.rows[0], all = res.rows[TEAMS];

    var tbl = section.querySelector('[data-lp-table]');
    if (tbl) {
      var html = '';
      res.rows.forEach(function (r) {
        html += '<tr' + (r.k === best.k ? ' data-best="true"' : '') + '>' +
          '<th scope="row">' + (r.k === 0 ? 'none' : r.k === TEAMS ? 'all four' : r.k + ' of 4') + '</th>' +
          '<td>' + pc(r.cov) + '</td><td>' + pc(r.hit) + '</td><td>' + r.never.toFixed(1) + '</td></tr>';
      });
      html += '<tr data-ceiling="true"><th scope="row">by true rate</th><td>' + pc(res.oracle.cov) +
        '</td><td>' + pc(res.oracle.hit) + '</td><td>&mdash;</td></tr>';
      tbl.innerHTML = html;
    }

    var shape = best.k > 0 && best.k < TEAMS && all.cov < none.cov;
    elSweep.textContent = shape
      ? 'Run all five settings over ' + res.n + ' fresh cities and the best of them is ' +
        (best.k === 1 ? 'one team in four' : best.k + ' teams in four') + ' sent at random — ' +
        pc(best.cov) + ' of the city’s violations found, against ' + pc(none.cov) +
        ' for pure targeting and ' + pc(all.cov) + ' for pure randomness. Some randomness beat none in ' +
        res.beatsNone + ' of the ' + res.n + ' cities, and ranking by record finished behind ranking by ' +
        'true rate in ' + res.loses + ' of ' + res.n + '.'
      : 'Over ' + res.n + ' fresh cities the curve did not come out as described above: the best setting was ' +
        best.k + ' random team(s) at ' + pc(best.cov) + ', pure targeting ' + pc(none.cov) +
        ', pure randomness ' + pc(all.cov) + '. The sentence above is wrong and this one is the measurement.';
  });

  /* ---------- what it will answer ---------- */

  window.__loop = {
    problems: problems,
    city: function () { return city; },
    state: function () {
      return { seed: city.seed, mode: mode, randomTeams: nRand, round: atRound,
               coverage: run.coverage, hit: run.hit, never: run.never,
               concentration: run.conc, worstSeen: run.worstSeen };
    },
    sweep: function () { return sweepResult; },
    audit: function () {
      var out = { city: city.seed, totalViolations: city.total, rounds: ROUNDS, settings: [] };
      for (var k = 0; k <= TEAMS; k++) {
        var v = programme(city, 'record', k, ROUNDS);
        out.settings.push({ randomTeams: k, coverage: v.coverage, hit: v.hit,
                            never: v.never, concentration: v.conc, worstSeen: v.worstSeen });
      }
      var o = programme(city, 'true', 0, ROUNDS);
      out.byTrueRate = { coverage: o.coverage, hit: o.hit, never: o.never,
                         concentration: o.conc, worstSeen: o.worstSeen };
      out.sweep = sweepResult;
      return out;
    }
  };
})();
