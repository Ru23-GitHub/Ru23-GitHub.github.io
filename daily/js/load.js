/* The loader — twenty-two sections' stylesheets and twenty-two
   sections' scripts, fetched when you get near them
   ----------------------------------------------------------------------
   Added 2026-11-06 for the scripts. Extended 2026-11-10 to own the
   stylesheets too. No section of its own; this file is plumbing.
   #known took a script of its own on 2026-11-13 — js/ask.js, the
   question box at its head — which was the fourteenth, and the only one
   whose stylesheet was already being fetched for the prose around it.
   #sieve made it fifteen on 2026-11-14 and #heart sixteen on the 19th.
   #type was a seventeenth on the 21st and was deleted again on the 22nd,
   which put this back to sixteen; #night is a seventeenth as of the 23rd
   and #edit an eighteenth as of the 25th. #card, added on the 26th,
   was the nineteenth stylesheet and had no script of its own — the
   first and so far only entry here to use the css-only path, which
   this file has always supported. It was deregistered on 3 December
   2026, when its section was folded into #about: a sheet for anything
   inside #about cannot be deferred, because it would arrive after the
   first paint of the one block a visitor came for, so css/card.css was
   deleted and its rules are now the .kw- block at the foot of the
   blocking css/front.css. The css-only path stays in the code below,
   unexercised again. #label is the
   nineteenth script and the twentieth stylesheet as of the 28th, and
   #palette the twentieth script and the twenty-first stylesheet as of
   the 29th, #screens the twenty-first script and the twenty-second
   stylesheet as of 1 December, and #seam the twenty-second script and
   the twenty-third stylesheet as of the 2nd.
   The deleted #type stayed registered in this file for a night after its
   two files were gone — harmless, because the block below drops any
   entry whose section is not in the document, but it was dead config and
   it is gone now.

   Ruslan wrote fifty-one of the 287 lines of his hero for somebody
   else's device — a font that has not arrived yet, a phone turned
   sideways, a window too short to divide by, a visitor who has asked
   their computer for less motion — and six of those seven guards were
   in the commit that created the site, when his bio still read "[Add
   your bio here]". He wrote them before he wrote a true word about
   himself. That was finding 18 on this page until 9 November 2026, when
   the section making it was deleted along with eight others, all of
   them close readings of his files rather than of him; the observation
   stands in the git history, and it is the reason this file exists.

   Because the page making it was loading 196,576 bytes of JavaScript
   over 23 blocking <script> tags before the hero could move, on every
   visit, whether or not you scrolled. Eighteen of those files did
   nothing whatsoever except furnish one section apiece, and most
   visitors never reach most sections. So they left the markup — and
   nine of them left the repository entirely on 9 November, with
   the sections they served.

   The stylesheets were left behind by that work, and for four days this
   file sat under a <head> that still opened twenty-one of them, 129,860
   bytes, every one of them blocking the first paint. Thirteen of the
   twenty-one dressed exactly one section apiece and came to 90,700 of
   those bytes — just under 70% of the page's stylesheet weight, held in
   front of a visitor who came for his name, his face, his bio and his
   three contact links, none of which any of the eighteen touches.
   Those twenty-one now arrive the same way their scripts do. (Thirteen on
   the day this was written; #chime made it fourteen on 11 November,
   #sieve fifteen on the 14th and #heart sixteen on the 19th. #type was a
   seventeenth on the 21st and went again on the 22nd, #night is the
   seventeenth as of the 23rd, #edit the eighteenth as of the 25th and
   #card the nineteenth as of the 26th, #label the twentieth as of
   the 28th, #palette the twenty-first as of the 29th, #screens the
   twenty-second as of 1 December and #seam the twenty-third as of
   the 2nd — and #card's left again on 3 December with its section,
   which is why the count at the head of this file is twenty-two.)

   What stays in the <head>, and why: style, intro, reveal, panel, rail,
   front, prov, theme. 42,859 bytes. Those are the page, the animation
   of his name, the reveal rule every section shares, the shared panel
   chrome, the navigator that carries his contact links, the control
   under his bio, the provenance disclosures, and the theme — which is
   to say, everything a visitor sees before scrolling, plus the three
   small shared files a deferred section would otherwise have to wait
   for twice. (panel.css is 3,651 bytes and is used by eighteen of the
   twenty-two — the four that want none of it are #source, #post, #heart
   and #edit, each of which is a passage of prose rather than an
   instrument; it is still cheaper to hold the file than to work out who
   needs it. Recounted in the browser on 26 November 2026: this read
   "eleven" and named #heart as the only one, and both halves of that
   had been wrong. Recounted again on 3 December: it said seventeen of
   twenty-two and named five prose sections, which does not add up and
   did not before #card went either — it was eighteen of twenty-three
   then, and it is eighteen of twenty-two now.)

   Why this is safe, rather than clever:

     - Every one of the twenty-two scripts is an IIFE that looks its own
       section up by id and returns if it is absent. None of them reads
       another's globals — every window.__x in js/ is a self-reference —
       so they can arrive in any order, late, or never.
     - Every one of the twenty-two stylesheets is scoped to its own
       section: an id selector, or a class prefix no other file uses.
       The only rules any of them puts on :root are three private custom
       properties read nowhere outside the section that declares them.
       So none of the twenty-two can change the look of anything that is
       already on screen, which is the property that makes deferring
       them safe at all. If that ever stops being true of a new file,
       this is the paragraph it breaks.
     - Each link is inserted immediately before the <noscript> in the
       <head> that lists all twenty-two, not appended to the body. The
       cascade therefore holds exactly: after the seven that block, and
       before theme.css, which is where they were written.
     - A section's stylesheet is requested first and its script follows
       when the stylesheet has landed — or failed. That costs a round
       trip, which the 1200px of lead pays for, and it buys the
       guarantee that no rig is ever shown before it is dressed: the
       script's last act is to un-hide the rig, so the script must not
       win that race.
     - Every section they furnish was already built to stand without
       them: the interactive rig carries a `hidden` attribute in the
       markup with a visible static fallback beside it, and the script's
       last act is to swap the two. Until it runs, the section is its own
       no-JavaScript version, and that version was designed rather than
       left over. Its prose is dressed by style.css either way.
     - With JavaScript off, nothing here runs and the browser applies
       all twenty-two out of the <noscript> itself. The page is then
       exactly what it was before 2026-11-06: every byte, up front.

   What it does NOT do is make the page smaller. Read to the bottom and
   you have fetched every byte you used to fetch. What it does is
   decline to spend them on somebody who came for the bio. Of the
   559,005 bytes of stylesheet and script this page can ask for, an
   arrival that reads his name, his photo, his paragraph and his contact
   links and then leaves now takes 98,381 — 48,434 of blocking
   stylesheet and 49,947 of script in the <head>, and not one deferred
   byte of either kind. Before 6 November the same arrival took the lot.
   #palette added 23,266 bytes to the grand total on 29 November and 837
   to the arrival, every one of those 837 this file getting longer —
   which is the loader doing what it says. #screens added 27,588 on 1
   December and two bytes to the arrival, and those two are not this
   file at all: they are a comment in css/style.css that counts the
   deferred sheets. #seam added 16,472 on 2 December and seven bytes to
   the arrival, in the same comment and for the same reason.

   3 December 2026 is the first day that figure has moved for a reason
   other than a file getting longer, and it is worth being exact about
   because the headline is easy to tell two ways. #card was folded into
   #about: its 5,311-byte sheet is deleted and its rules are in
   css/front.css, which blocks. So the arrival lost a deferred sheet and
   gained 5,570 bytes of blocking one, and now fetches NOTHING deferred
   at all — 96,259 to 98,381, 2,122 bytes worse, for a page where the
   first paint is 5,568 bytes heavier and the second round trip is gone.

   The other half, stated because leaving it out would flatter this
   file: #card used to sit between #about and #known, which kept
   known.css and ask.js outside the 1200px lead. #about now runs to the
   foot of where the card was, so an arrival that reads the whole of
   #about — his bio AND the list of what is known about him — comes
   within the lead of both and takes 139,233. That is 40,852 more than
   stopping at his paragraph, and it is the same pair #card displaced on
   26 November. Nobody who only came for the bio pays it; anybody who
   reads to the foot of About does. Both figures are measured rather
   than computed from a list in here: a headless browser is scrolled to
   the foot of the element named and the files it actually requests are
   summed.

   (Every figure in this comment is a byte count typed into a comment,
   which is exactly the kind of claim the rest of this page refuses to
   type into its markup. It has gone stale and been recounted on nine
   separate days between 6 and 24 November 2026 — twice within a day of
   being written, and once 36 KB adrift after three nights of edits went
   by unrecounted — because nothing in the build checks a number that
   lives in a comment, and because editing this file to correct it
   changes the size of the file it is counting. The nine-entry diary of
   which night broke which figure used to be written out here in full;
   it is in the git history, where this page's own maintenance belongs.
   Recounted on 24 November, after The Handover was cut back:
   css/handover.css and js/handover.js lost 9,491 bytes between them.
   Recounted again today, 25 November, with #edit: the grand total read
   440,107 yesterday, and css/edit.css and js/edit.js are 12,575 bytes
   of the 13,219 difference. The arrival cost moved by 491 bytes
   and not by 12,575, which is the whole point of the loader — both new
   files hang off the last section on the page, so nobody who came for
   the bio pays for either; the rest is this file getting longer,
   including by this sentence.
   Recounted once more on 26 November, with #card: the grand total
   read 453,326 the day before, and css/card.css is 5,311 bytes of the
   difference — the rest is the three comment edits of this morning and
   this file getting longer again.
   Recounted on 28 November, with #label: the grand total read 459,872
   the day before, and css/label.css and js/label.js are 18,319 of the
   19,213 difference; the remaining 894 are this comment, one answer
   added to js/ask.js and one line added to js/source.js.
   Recounted on 29 November, with #palette: the grand total read 479,926
   the day before, and css/palette.css and js/palette.js are 23,266 of
   the 25,055 difference; the rest is this comment, one more answer in
   js/ask.js and one more line in js/source.js. Two of the figures this
   comment carried were already a day stale when they were read this
   morning — it said nineteen scripts and twenty stylesheets, which is
   what they were before #label, and the <script> comment at the foot of
   index.html said eighteen and nineteen, which is what they were before
   that. Both are corrected above and in the markup.
   Recounted on 1 December, with #screens: the grand total read 504,981
   on 29 November, and css/screens.css and js/screens.js are 27,588 of
   the 29,964 difference; the remaining 2,376 are this comment, the two
   bytes in css/style.css, one line in js/source.js filing the new
   section, and the count edits in the <head>.
   Recounted on 2 December, with #seam: two of the figures in this
   comment turned out to be stale before a byte of today's work was
   written. The grand total said 534,945 and the files summed to
   536,925 — 1,980 adrift — and the script in the <head> said 43,931
   against a real 47,009, 3,078 adrift, which had carried the arrival
   figure 3,078 low with it. Both drifts are this file: it is the
   largest script in the <head> because it keeps getting longer, and
   every recount written into it makes the thing it counts bigger.
   Corrected above, then recounted once more after the correction, which
   is the only way a number in here has ever been true. #seam's own two
   files are 16,472 of today's 20,014 difference; the rest is this
   comment.
   Recounted on 3 December, with #card deleted: the grand total said
   556,939 at the head of today and the files summed to 556,883 — 56
   over, the smallest drift this comment has ever carried, and the first
   morning on which the two blocking figures beside it were both already
   right. Today is also the first entry here that subtracts: css/card.css,
   5,311 bytes, is gone, and css/front.css is 5,570 bigger for having
   taken its rules, so the two very nearly cancel and the rest of the
   day's difference is this file, which is longer by every word of this.
   Every figure above is the settled one, and will not stay that way.)

   Three limitations, stated rather than hidden. Text a section's script
   draws — the charts, the readouts, the generated captions — is not in
   the document until that script has run, so find-in-page cannot see it
   before you get there; the prose carrying each finding is in the HTML
   and always was. Laziness is given up the moment you jump rather than
   scroll: see the last block of this file for why, and for what the
   jump had to be taught instead. And printing pulls everything in on
   beforeprint, which for a script is merely late but for a stylesheet
   is a race the dialog can win — a first print from a cold load may set
   some sections in the browser's own default. A second print gets
   everything. That is the honest cost of the twenty-two, and it is worth
   it. */
(function () {
  'use strict';

  /* The id of the section -> the two files scoped to it. A section may
     have a stylesheet and no script; none currently has a script and no
     stylesheet, but the loader does not mind either way. */
  var SECTIONS = {
    known: { css: 'known.css', js: 'ask.js' },
    source: { css: 'source.css', js: 'source.js' },
    north: { css: 'north.css', js: 'north.js' },
    shelf: { css: 'shelf.css', js: 'shelf.js' },
    booth: { css: 'booth.css', js: 'booth.js' },
    stack: { css: 'stack.css', js: 'stack.js' },
    threshold: { css: 'threshold.css', js: 'threshold.js' },
    handover: { css: 'handover.css', js: 'handover.js' },
    contact: { css: 'doors.css', js: 'doors.js' },
    resume: { css: 'resume.css', js: 'resume.js' },
    proxy: { css: 'proxy.css', js: 'proxy.js' },
    post: { css: 'post.css', js: 'post.js' },
    fit: { css: 'fit.css', js: 'fit.js' },
    chime: { css: 'chime.css', js: 'chime.js' },
    sieve: { css: 'sieve.css', js: 'sieve.js' },
    heart: { css: 'heart.css', js: 'heart.js' },
    night: { css: 'night.css', js: 'night.js' },
    edit: { css: 'edit.css', js: 'edit.js' },
    label: { css: 'label.css', js: 'label.js' },
    palette: { css: 'palette.css', js: 'palette.js' },
    screens: { css: 'screens.css', js: 'screens.js' },
    seam: { css: 'seam.css', js: 'seam.js' },
    loop: { css: 'loop.css', js: 'loop.js' }
  };

  /* Resolved against this file's own URL rather than the document's, so
     the paths hold wherever the page is served from. js/ -> the sibling
     css/ directory. */
  var self = document.currentScript && document.currentScript.src;
  var jsBase = self ? self.replace(/[^/]*$/, '') : 'js/';
  var cssBase = jsBase.replace(/js\/$/, 'css/');

  /* Where a stylesheet goes: immediately before the <noscript> that
     lists all twenty-two, which is the position they were written in. If
     that element is ever removed, fall back to the end of <head>, which
     puts them after theme.css — a cascade this page does not currently
     depend on either way, and the <noscript> is there to keep it that
     way. */
  var slot = document.querySelector('head [data-css-slot]');

  var done = {};

  function addScript(file) {
    var s = document.createElement('script');
    s.src = jsBase + file;
    s.async = true;
    document.body.appendChild(s);
  }

  function load(id) {
    var files = SECTIONS[id];
    if (!files || done[id]) return;
    done[id] = true;

    if (!files.css) {
      if (files.js) addScript(files.js);
      return;
    }

    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssBase + files.css;

    /* The script waits for the stylesheet either way. On success because
       the rig must be dressed before it is shown; on failure because a
       missing stylesheet is no reason to withhold a working control —
       the rig would be plain, not broken, and its section's prose is
       dressed by style.css regardless. */
    if (files.js) {
      var go = function () { addScript(files.js); };
      link.addEventListener('load', go);
      link.addEventListener('error', go);
    }

    if (slot && slot.parentNode) slot.parentNode.insertBefore(link, slot);
    else document.head.appendChild(link);
  }

  function loadAll() {
    Object.keys(SECTIONS).forEach(load);
  }

  /* Drop any section that is not in this document. A script with nothing
     to attach to would return on its first line, and a stylesheet with
     nothing to dress matches nothing; not requesting either is the same
     outcome without the round trip. */
  Object.keys(SECTIONS).forEach(function (id) {
    if (!document.getElementById(id)) delete SECTIONS[id];
  });

  /* Published before the early return below, so it answers on every
     path this file can take. */
  window.__load = {
    pending: function () {
      return Object.keys(SECTIONS).filter(function (id) { return !done[id]; });
    },
    loaded: function () { return Object.keys(done); },
    files: function (id) { return SECTIONS[id] || null; },
    load: load,
    all: loadAll
  };

  /* No IntersectionObserver: behave exactly as the markup used to, all
     of them at once. Nothing below this line is load-bearing. */
  if (!('IntersectionObserver' in window)) {
    loadAll();
    return;
  }

  /* 1200px of lead — on a phone, two screens of warning, which is more
     than one flick of a thumb covers before a stylesheet of 5-11 KB and
     a script of 5-19 KB have landed one after the other. Outrun it and
     you see the section's own prose in style.css's hands for a moment,
     and then the rest arrives. */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      load(e.target.id);
    });
  }, { rootMargin: '1200px 0px' });

  Object.keys(SECTIONS).forEach(function (id) {
    io.observe(document.getElementById(id));
  });

  /* ---------- jumping, which needs more care than scrolling ----------

     A jump is the awkward case, and the first version of this file got
     it wrong. Click a destination in the navigator and the browser
     starts a smooth scroll towards where that section is *now*. Sections
     between here and there then swap their rigs in for their fallbacks,
     the document grows underneath the moving scroll, and you land three
     sections short of what you asked for. The navigator duly named the
     wrong one.

     So a hash navigation does two things. It gives up on being lazy —
     you have asked to be somewhere else in the document, so the whole
     document loads, which is what the markup used to do on every visit
     regardless — and it then watches for the scrolling to stop and
     corrects the landing if the growth moved it. Both are bounded: the
     correction gives up after three seconds, and any sign of the
     visitor scrolling for themselves abandons it at once. If this block
     did nothing at all, the jump would still happen; it would just be
     imprecise.

     Stylesheets made this block matter more rather than less: a
     stylesheet landing changes a section's height as surely as a rig
     does, and the three-second window now has to cover both. */

  var mark = null;        /* the element we are trying to land on */
  var until = 0;          /* after this, stop trying */
  var settle = 0;

  function offBy() {
    /* Against the same 62px scroll-margin the stylesheet puts on every
       section, which is what scrollIntoView() honours. */
    return Math.abs(mark.getBoundingClientRect().top - 62);
  }

  function correct() {
    settle = 0;
    if (!mark) return;
    if (Date.now() > until) { mark = null; return; }
    if (offBy() > 6) mark.scrollIntoView();
  }

  function watch() {
    if (!mark) return;
    if (settle) clearTimeout(settle);
    settle = setTimeout(correct, 160);
  }

  function anchor(id) {
    var el = id && document.getElementById(id);
    if (!el) return;
    loadAll();
    mark = el;
    until = Date.now() + 3000;
    watch();
  }

  function abandon() {
    mark = null;
    if (settle) { clearTimeout(settle); settle = 0; }
  }

  window.addEventListener('scroll', watch, { passive: true });

  /* Anything that is the visitor moving the page themselves. A keydown
     or a mousedown that is *about* to open a link arrives before the
     click that calls anchor(), so this never cancels the jump it
     preceded. */
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) {
    window.addEventListener(t, abandon, { passive: true, capture: true });
  });

  /* Capture phase, so this runs before the navigator closes its sheet. */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var a = t && t.closest ? t.closest('a[href^="#"]') : null;
    if (a) anchor(a.getAttribute('href').slice(1));
  }, true);

  window.addEventListener('hashchange', function () {
    anchor((location.hash || '').slice(1));
  });

  /* An inbound link may already point somewhere. The browser has done
     its own fragment scroll by now; this loads the document and holds
     the landing while it grows. */
  if (location.hash) anchor(location.hash.slice(1));

  /* Print asks for the whole document, not the part that was visited.
     On a cold load the fetches will not finish before the dialog opens;
     a second print gets everything. */
  window.addEventListener('beforeprint', loadAll);
})();
