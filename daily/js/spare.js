/* 23 · The Spare — did your browser actually fetch it?
   ----------------------------------------------------------------------
   Added 18 December 2026.

   The finding above is a claim about a file: that fonts/nintendo.otf has
   been in Ruslan's repository since 23 July 2026 and has set nothing
   since the 26th. The markup can assert that. This file is the part
   that checks it on your machine, because the honest version of "the
   browser has no reason to fetch it" is a measurement and not a
   sentence.

   Three things get measured, all of them in your browser and none of
   them sent anywhere:

     1. Whether the face resolved at all. document.fonts.load() first,
        then .check(); and a canvas width comparison behind it, because
        .check() answers about the font set and not about what was
        painted. If both agree the sample above is really in his spare
        face. If they disagree, the readout says so rather than letting a
        fallback pass for the real thing.

     2. What it cost. Resource Timing knows the size of a same-origin
        fetch. A cached fetch reports transferSize 0 with the decoded
        size intact, which is a different fact and is reported as one.

     3. How long it has been idle, counted off the commit date rather
        than typed, the way js/open.js ages the open question under his
        bio. The date is a fact and does not rot; a number of days does.

   The three reconstructions above are CSS and are drawn without any of
   this. Nothing here moves them, and nothing here is required to read
   the finding. */

(function () {
  'use strict';

  var sec = document.getElementById('spare');
  if (!sec) return;

  var out   = sec.querySelector('[data-sp-measure]');
  var nojs  = sec.querySelector('[data-sp-nojs]');
  if (!out) return;

  /* e220507, the commit that took the word away, in the −07:00 offset
     his commits carry. The one date typed in this file. */
  var IDLE_FROM = '2026-07-26T18:20:09-07:00';

  /* What git says the file is. Measured against Resource Timing below;
     if they ever disagree, the readout prints both rather than picking
     one. */
  var COMMITTED_BYTES = 28120;

  var state = {
    face: null,          /* 'nintendo' | 'fallback' | 'unknown' */
    checkApi: null,      /* document.fonts.check() */
    checkWidth: null,    /* canvas width comparison */
    bytes: null,
    transfer: null,
    days: null
  };

  function days(fromIso) {
    var t = Date.parse(fromIso);
    if (!t) return null;
    var d = Math.floor((Date.now() - t) / 86400000);
    return d >= 0 ? d : null;
  }

  function group(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* measureText in the two stacks his rule names: with 'Nintendo' in
     front, and with it taken off. Same string, same size. If the face is
     really being used the widths differ; if it silently fell through to
     GameBoy they are identical. */
  function widthsDiffer() {
    try {
      var c = document.createElement('canvas').getContext('2d');
      if (!c) return null;
      var tail = "'GameBoy', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
      c.font = "18px 'Nintendo', " + tail;
      var a = c.measureText('Scroll').width;
      c.font = '18px ' + tail;
      var b = c.measureText('Scroll').width;
      if (!a || !b) return null;
      return Math.abs(a - b) > 0.5;
    } catch (e) {
      return null;
    }
  }

  function timing() {
    try {
      if (!window.performance || !performance.getEntriesByType) return;
      var hits = performance.getEntriesByType('resource').filter(function (r) {
        return /nintendo\.otf(\?|$)/.test(r.name);
      });
      if (!hits.length) return;
      var r = hits[hits.length - 1];
      if (r.decodedBodySize) state.bytes = r.decodedBodySize;
      else if (r.encodedBodySize) state.bytes = r.encodedBodySize;
      if (typeof r.transferSize === 'number') state.transfer = r.transferSize;
    } catch (e) { /* Resource Timing is a nicety, not the finding */ }
  }

  function sentence() {
    var bits = [];

    if (state.face === 'nintendo') {
      bits.push('Your browser has <b>fetched and used</b> <b>fonts/nintendo.otf</b> to draw the middle sample above.');
    } else if (state.face === 'fallback') {
      bits.push('Your browser <b>did not get</b> <b>fonts/nintendo.otf</b>, so the middle sample above is standing in his fallback face, exactly as his own page would have. The finding is unchanged; this readout is.');
    } else {
      bits.push('This browser will not say whether <b>fonts/nintendo.otf</b> resolved, so the middle sample above may be his spare face or may be the fallback behind it.');
    }

    if (state.bytes) {
      bits.push('It is <b>' + group(state.bytes) + ' bytes</b>' +
        (state.bytes === COMMITTED_BYTES
          ? ', which is what git has had since 23 July 2026.'
          : ' here, against <b>' + group(COMMITTED_BYTES) + '</b> committed &mdash; the two disagree, and the committed figure is the one to trust.'));
      if (state.transfer === 0) {
        bits.push('Nothing crossed the network for it this time: it came out of your cache.');
      }
    } else {
      bits.push('Its committed size is <b>' + group(COMMITTED_BYTES) + ' bytes</b>; this browser does not report what it transferred.');
    }

    if (state.days !== null) {
      bits.push('No rule in his repository has applied it for <b>' + group(state.days) + ' days</b>, counted off 26 July 2026 by your machine&rsquo;s clock.');
    }

    return bits.join(' ');
  }

  function paint() {
    timing();
    state.days = days(IDLE_FROM);
    out.innerHTML = sentence();
    out.setAttribute('data-ok', state.face === 'nintendo' ? 'yes' : 'no');
    if (nojs) nojs.hidden = true;
    out.hidden = false;
  }

  function settle() {
    state.checkWidth = widthsDiffer();

    try {
      if (document.fonts && typeof document.fonts.check === 'function') {
        state.checkApi = document.fonts.check("18px 'Nintendo'", 'Scroll');
      }
    } catch (e) { state.checkApi = null; }

    if (state.checkApi === true && state.checkWidth !== false) state.face = 'nintendo';
    else if (state.checkApi === false || state.checkWidth === false) state.face = 'fallback';
    else if (state.checkWidth === true) state.face = 'nintendo';
    else state.face = 'unknown';

    paint();
  }

  /* Ask for it by name before measuring. Without this the face may not
     have been requested yet when the section opens, and the honest
     answer would be "not loaded" about a file that is seconds away. */
  try {
    if (document.fonts && typeof document.fonts.load === 'function') {
      document.fonts.load("18px 'Nintendo'", 'Scroll').then(settle, settle);
    } else {
      settle();
    }
  } catch (e) {
    settle();
  }

  window.__spare = {
    /* Everything this file established, and how. */
    audit: function () {
      return {
        face: state.face,
        'document.fonts.check': state.checkApi,
        'canvas widths differ': state.checkWidth,
        'bytes (Resource Timing)': state.bytes,
        'bytes (committed)': COMMITTED_BYTES,
        'transferSize': state.transfer,
        'idle since': IDLE_FROM,
        'idle days': state.days
      };
    }
  };
})();
