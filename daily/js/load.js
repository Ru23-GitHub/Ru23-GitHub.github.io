/* The loader — twenty-four sections' stylesheets and twenty-four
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
   blocking css/front.css. The css-only path went
   unexercised from that day until 5 December, when #known took it up:
   see the entry for that date below. #label is the
   nineteenth script and the twentieth stylesheet as of the 28th, and
   #palette the twentieth script and the twenty-first stylesheet as of
   the 29th, #screens the twenty-first script and the twenty-second
   stylesheet as of 1 December, #seam the twenty-second script and
   the twenty-third stylesheet as of the 2nd, and #loop the
   twenty-third of each as of the 4th.

   5 December 2026 is the first day an entry here is not a section you
   scroll to. js/ask.js moved out of #known and under his bio, so it is
   registered against #about, and #known was left with a stylesheet and
   no script. That put the js-without-a-stylesheet path — which this file
   has always carried and never once exercised — in use for the first
   time, and the css-only path in use again after two days. It cost
   36,886 bytes on every arrival rather than only on the arrivals that
   scrolled that far, and that is in the arrival figure below.

   6 December 2026: #known is deleted, and with it the css-only path's
   only remaining user. Stylesheets go from twenty-three to twenty-two;
   scripts stay at twenty-three, because the section that went had none.
   Every deferred stylesheet again has a script behind it, and the one
   entry of the other kind is #about's. Nothing about the fetching
   changed today — one row came out of the table below and one file off
   the disk.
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
   which is why the count at the head of this file read twenty-two
   until #loop made it twenty-three on 4 December.)

   What stays in the <head>, and why: style, intro, reveal, panel, rail,
   front, prov, theme. 53,879 bytes, recounted 5 December 2026; this
   figure said 42,859 for long enough that it predates two sections
   folding their stylesheets into css/front.css. Those are the page, the animation
   of his name, the reveal rule every section shares, the shared panel
   chrome, the navigator that carries his contact links, the control
   under his bio, the provenance disclosures, and the theme — which is
   to say, everything a visitor sees before scrolling, plus the three
   small shared files a deferred section would otherwise have to wait
   for twice. (panel.css is 3,651 bytes and is used by eighteen of the
   twenty-two — the four that want none of it are #source, #post, #heart
   and #edit, and every one of the four is a passage of prose rather
   than an instrument. It is still cheaper to hold the file than to work
   out who needs it. Recounted in the browser on 26 November 2026: this
   read "eleven" and named #heart as the only one, and both halves of
   that had been wrong. Recounted on 3 December: it said seventeen of
   twenty-two and named five prose sections, which did not add up.
   Recounted on the 5th and again today by counting the sections of
   index.html that contain the class, which is the only way either of
   those two would have been caught.)

   Why this is safe, rather than clever:

     - Every one of the twenty-three scripts is an IIFE that looks its
       own section up by id — or, in js/ask.js's case since 5 December,
       its own rig up by attribute — and returns if it is absent.
       None of them reads
       another's globals — every window.__x in js/ is a self-reference —
       so they can arrive in any order, late, or never.
     - Every one of the twenty-two stylesheets is scoped to its own
       section: an id selector, or a class prefix no other file uses.
       The only rules any of them puts on :root are three private custom
       properties read nowhere outside the section that declares them.
       So none of the twenty-two can change the look of anything
       that is already on screen, which is the property that makes deferring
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
   600,632 bytes of stylesheet and script this page can ask for, an
   arrival that reads his name, his photo, his paragraph and his contact
   links and then leaves now takes 140,589 — 53,879 of blocking
   stylesheet, 49,824 of script in the <head>, and 36,886 of js/ask.js,
   which is the question box under his bio. Before 6 November the same
   arrival took the lot.

   Two of the last three days have moved that figure for a reason other
   than a file getting longer, and both are worth being exact about
   because both are easy to tell flatteringly.

   On 3 December #card was folded into #about: its 5,311-byte sheet was
   deleted and its rules went into css/front.css, which blocks. The
   arrival lost a deferred sheet and gained 5,570 bytes of blocking one,
   and for two days it fetched nothing deferred at all — 96,259 to
   98,381, 2,122 bytes worse, for a first paint 5,568 bytes heavier with
   the second round trip gone.

   On 5 December the question box followed the same road for the same
   reason, and this time the script came too. Its rules, 3,005 bytes,
   moved from the deferred css/known.css into the blocking
   css/front.css. Its script did not move into the <head> — it is still
   fetched by this file, asynchronously, after the first paint — but it
   now hangs off #about rather than #known, and #about is the first
   thing below the hero, so it is fetched on every visit. That is the
   honest cost and it is the largest single thing the arrival has ever
   gained: 36,886 bytes of script, where yesterday somebody who read only
   his paragraph fetched none of it. What it buys is that the one
   control on this page which answers a plain question about Ruslan is
   under his paragraph instead of three sections down, and that it works
   the moment it is on screen rather than the moment somebody scrolls
   past it.

   Both figures are measured rather than computed from a list in here: a
   headless browser is pointed at the page and the files it actually
   requests are summed.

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
   Ten days of per-day recounts used to be written out here — which
   night broke which figure, which file was the difference, how far
   adrift the total had drifted. They are in the git history and in
   the change log, which is where this page's own maintenance belongs;
   this file said so about somebody else's diary on 30 November and
   then went on keeping its own. What is worth keeping is the habit and
   the reason for it: every figure above is recounted, in the browser or
   with stat, on any day a file in this directory changes, and the
   recount is written last because writing it changes the size of the
   file being counted.

   Recounted on 5 December, when the question box moved under his bio.
   What this comment carried at the head of today was written on the
   3rd and was already a day stale: it said the grand total was 559,005
   and the files summed to 591,007 — 32,002 adrift, because #loop
   arrived on the 4th and nothing recounted. The blocking figure,
   48,434, was right. The script figure, 49,947, was 46 low. After
   today: 600,632 in all, 53,879 blocking, 49,824 of head script, and an
   arrival of 140,589 because js/ask.js, 36,886 of it, is now fetched on
   every visit. css/front.css is 5,445 bigger for taking the box's
   rules, css/known.css 3,005 smaller for losing them, js/ask.js 6,784
   longer for the four entries added to it. The rest is this file, which
   is shorter today for the first time: the ten recounts that used to be
   here came out, and every word of this went in.

   Recounted on 8 December 2026, the day the twenty-two findings folded
   shut. Two new files: css/fold.css, which blocks, and js/fold.js,
   which is the sixth script in the <head>. This file is longer for the
   two blocks it gained. The arrival is worse and the page is better,
   and both halves of that should be said plainly. Blocking stylesheet
   goes from 53,879 to 59,033 across nine files; head script from
   50,738 to 64,023 across seven; and an arrival that reads his name,
   his face, his paragraph and his three doors and then leaves now takes
   159,588, up from 140,659. Deferred stylesheet is unchanged at
   159,444 across twenty-two files; not one of the twenty-two was
   touched. Everything in daily/css and daily/js together comes to
   611,562.

   Recounted on 9 December 2026, the day his block was relaid. Two
   files counted here changed: css/style.css, which gained the grid
   that puts his photograph, his resume button and his three contact
   links into one card and the rules for the single line of text in it,
   and this file, for the paragraph you are reading. Blocking
   stylesheet goes from 59,033 to 61,356 across the same nine files;
   head script from 64,023 to 64,750 across the same seven, all of it
   this comment; and the arrival goes from 159,588 to 162,638.
   Deferred stylesheet is unchanged at 159,444 across twenty-two files;
   nothing below his block was touched at all. Everything in daily/css
   and daily/js together comes to 614,973.

   What the arrival buys for those bytes is the thing this file has been
   about since 6 November. Before today, reading to the bottom of the
   page fetched all twenty-two stylesheets and all twenty-two scripts,
   because reading to the bottom meant scrolling past all twenty-two
   sections. Measured in a headless browser this morning: a full scroll
   of the folded page fetches none of them. Not one. They arrive when a
   fold is reached for, and a visitor who opens three has fetched three.
   The six hundred-odd kilobytes this page can ask for are now asked for
   only by somebody who asks for all twenty-two.

   Recounted again on 6 December, when #known was deleted. Every figure
   in the paragraph above held overnight; what had not held was the
   deferred-stylesheet total in the <head> of index.html, which still
   read 169,903 from the 4th and was 1,591 adrift of the 168,312 the
   files actually summed to — 3,005 of that is the box's rules leaving
   css/known.css on the 5th, and the balance was never counted at all.
   After today: 591,834 in all; 53,879 blocking, unchanged because
   nothing in the head set was touched; 50,738 of head script; 159,444
   of deferred stylesheet across twenty-two files; and an arrival of
   140,659. css/known.css, 8,868 bytes, is deleted. js/ask.js is 844
   shorter for the tally block that counted the section that went. And
   this file is 914 bytes longer, nearly all of it this paragraph —
   which is why the recount is written last, and why writing it is
   itself the thing that makes it wrong. Every figure above is the
   settled one, and will not stay that way.)

   Recounted on 12 December 2026, the day the two digests of him inside
   #about became one. One file in the head set changed and one stylesheet:
   css/front.css lost 2,586 bytes, from 20,424 to 17,838, when the older
   digest's two-column rows came out of it, and this file is longer for
   the paragraph you are reading. Blocking stylesheet is 63,935 across
   the same nine files; head script 65,860 across the same seven;
   deferred stylesheet unchanged at 164,524 across twenty-two, because
   nothing below his block was opened; and the arrival 167,410.
   Everything in daily/css and daily/js together comes to 639,313.
   The figures standing above this paragraph were last taken on 9
   December and were two days stale by this morning: the 10th and the
   11th both changed a file counted here and neither was recounted. That
   is the same failure this file has now documented ten times, and the
   reason has not changed — nothing in the build checks a number living
   in a comment, so these are correct at the moment of writing and
   nothing but the next recount will keep them that way.

   18 December 2026: #spare is the twenty-third stylesheet and the
   twenty-fourth script, and it is the first section added here since
   #loop on 4 December. Its stylesheet is the only rule in this
   repository that applies the 'Nintendo' @font-face both copies of
   css/intro.css have carried since July, so opening that one fold is
   also the only thing on this domain that makes a browser fetch
   fonts/nintendo.otf — 28,120 bytes that no visitor to either page has
   had a reason to download since 26 July 2026. That cost falls on the
   arrival that opens the fold and on no other, which is the whole point
   of this file.

   Recounted the same day: css/spare.css is 6,402 bytes and js/spare.js is
   7,299 bytes. Deferred stylesheet is 171,397 across twenty-three files,
   deferred script 353,299 across twenty-four — ask.js among them, which
   is fetched on every arrival rather than on a fold. Everything in
   daily/css and daily/js together comes to 662,362. The blocking set and
   the head scripts are untouched except for this file, which is longer
   for the two paragraphs you are reading. The font is not counted in
   any of the above: it is in fonts/, which is his and not this
   routine's to count here.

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
   everything. That is the honest cost of deferring them, and it is
   worth it. */
(function () {
  'use strict';

  /* The id of the section -> the two files scoped to it. A section may
     have a stylesheet and no script, or a script and no stylesheet.
     #about is the one entry of the second kind: its script is the
     question box under his bio, and that box's rules are in the
     blocking css/front.css, because anything inside #about must be.
     #about is also the first thing below the hero, so registering it
     here defers nothing in practice — it keeps the fetch asynchronous
     and off the first paint, and that is all it buys. */
  var SECTIONS = {
    about: { js: 'ask.js' },
    source: { css: 'source.css', js: 'source.js' },
    north: { css: 'north.css', js: 'north.js' },
    shelf: { css: 'shelf.css', js: 'shelf.js' },
    booth: { css: 'booth.css', js: 'booth.js' },
    stack: { css: 'stack.css', js: 'stack.js' },
    threshold: { css: 'threshold.css', js: 'threshold.js' },
    handover: { css: 'handover.css' },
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
    loop: { css: 'loop.css', js: 'loop.js' },
    spare: { css: 'spare.css', js: 'spare.js' },
    build: { css: 'build.css', js: 'build.js' }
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

  function addScript(file, then) {
    var s = document.createElement('script');
    s.src = jsBase + file;
    s.async = true;
    if (then) s.addEventListener('load', then);
    document.body.appendChild(s);
  }

  /* ---- the placeholder rule ------------------------------------------
     Added 2026-12-24, after fold 16 spent a month telling every visitor
     with JavaScript on that its scrubber needed JavaScript.

     Every section here is built the same way: a paragraph of class
     "placeholder" saying what the rig would have done, and the rig
     itself, authored with the hidden attribute and unhidden by the
     section's own script once it has something to show. Twenty-three of
     the twenty-four scripts took the placeholder down themselves. One
     did not, and nothing was watching, because the convention lived in
     twenty-three separate copies of one line rather than anywhere a
     check could reach.

     So it lives here now, once. When a section's script has run, if its
     rig is showing then its placeholder is not. The inverse is left
     alone on purpose: several rigs refuse to draw rather than publish a
     figure they cannot stand behind, and in that case the placeholder is
     exactly what should still be on the screen.

     A rig is found by the two ways this page spells one — an attribute
     data-<prefix>-rig, or a class ending -rig. Twenty of the twenty-four
     use one or the other. The four that hang their controls off some
     other hook are not covered, and __load.placeholders() says so by
     name rather than passing them silently. */

  function rigIn(host) {
    var all = host.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (/(^|\s)[a-z-]+-rig(\s|$)/.test(el.className || '')) return el;
      var at = el.attributes;
      for (var j = 0; j < at.length; j++) {
        if (/^data-[a-z]+-rig$/.test(at[j].name)) return el;
      }
    }
    return null;
  }

  function hidePlaceholder(host) {
    if (!host) return false;
    var ph = host.querySelector('.placeholder');
    var rig = rigIn(host);
    if (!ph || !rig || rig.hidden || ph.hidden) return false;
    ph.hidden = true;
    return true;
  }

  function settleSection(id) {
    var host = document.getElementById(id);
    if (!host) return;
    /* Twice: once when the script has run, and once a beat later, for a
       rig that waits on a font, an image or a frame before it unhides
       itself. Both are cheap and both are no-ops on a section whose own
       script already did it. */
    hidePlaceholder(host);
    setTimeout(function () { hidePlaceholder(host); }, 600);
  }

  function load(id) {
    var files = SECTIONS[id];
    if (!files || done[id]) return;
    done[id] = true;

    if (!files.css) {
      if (files.js) addScript(files.js, function () { settleSection(id); });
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
      var go = function () { addScript(files.js, function () { settleSection(id); }); };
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

  /* ---------- the figures this page types about itself ----------
     Added 7 December 2026. Every number about Ruslan here is already
     measured in the browser; the numbers about the page were still being
     typed, and four of them had gone stale. A span carrying
     data-fig="name" has its text replaced with the measurement on load.
     What is typed inside it stays the no-script fallback, so it still
     has to be right when written — but it is no longer the only copy,
     and __figs.stale() names any that have drifted since. The spelling
     is in words because every one of these sits in prose, and the
     capital is taken from whatever was typed. Why, and what it cost, is
     in the change log rather than here. */

  var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six',
    'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
    'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
    'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three',
    'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven',
    'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one', 'thirty-two',
    'thirty-three', 'thirty-four', 'thirty-five', 'thirty-six',
    'thirty-seven', 'thirty-eight', 'thirty-nine', 'forty'];

  var FIGS = {};

  function publish(name, value) {
    var word = (typeof value === 'number' && WORDS[value]) ? WORDS[value] : String(value);
    var rec = FIGS[name] = { value: value, word: word, typed: [], places: 0 };
    var spans = [].slice.call(document.querySelectorAll('[data-fig="' + name + '"]'));
    spans.forEach(function (el) {
      var typed = (el.textContent || '').trim();
      var want = /^[A-Z]/.test(typed) ? word.charAt(0).toUpperCase() + word.slice(1) : word;
      rec.places++;
      if (typed && typed !== want && rec.typed.indexOf(typed) < 0) rec.typed.push(typed);
      if (typed !== want) el.textContent = want;
    });
    return rec;
  }

  window.__figs = {
    publish: publish,
    all: function () { return FIGS; },
    /* The spelling table, lent out. A file that has measured something
       and wants to say it in a sentence rather than drop it into a span
       needs the same words this registry writes into the markup, and
       the alternative is a second copy of the list. Out of range it
       hands back the digits, which is ugly but never wrong. */
    word: function (n) {
      return (typeof n === 'number' && WORDS[n]) ? WORDS[n] : String(n);
    },
    /* The whole point of the thing: what did the file claim, and what is
       actually true? An empty array is the page agreeing with itself. */
    stale: function () {
      var out = [];
      Object.keys(FIGS).forEach(function (name) {
        var r = FIGS[name];
        if (r.typed.length) {
          out.push(name + ': typed ' + r.typed.join(' / ') + ', measured ' + r.word +
            ' (' + r.value + ') in ' + r.places + ' place(s) — the markup wants retyping.');
        }
      });
      return out.length ? out : 'every figure this page types about itself agrees with the measurement';
    },
    /* Unclaimed spans are the other way this can rot: a data-fig nobody
       publishes keeps whatever was typed into it, silently. */
    orphans: function () {
      return [].slice.call(document.querySelectorAll('[data-fig]'))
        .map(function (el) { return el.getAttribute('data-fig'); })
        .filter(function (n, i, a) { return a.indexOf(n) === i && !FIGS[n]; });
    }
  };

  /* What this file is in a position to measure. The findings are counted
     off the page's own table of contents, which is the same list
     js/ask.js checks its reachability against — not off section[id],
     which would also count the hero, About and the close. It is the one
     figure from this file that the prose uses; the stylesheet and script
     counts appear only in the comments at the top of index.html and of
     this file, where no span can reach them, so they are not published
     here. A publish nothing consumes is dead config, and this page has
     carried that before. */
  publish('findings', document.querySelectorAll('.rail-list a[data-no]').length);

  /* Added 22 December 2026, for the evidence key above the twenty-four.
     That key states how many quotations of him are marked in this
     document. 17 · The Edit is what checks each one against his bio and
     his two replies, but it is deferred and only runs for a visitor who
     opens fold 17 — so the count is taken here, eagerly, off the same
     attribute, rather than typed into prose above and left to rot when a
     section is added or cut. It counts how many quotations are marked.
     Whether they match is 17's business, and its own verdict says so. */
  publish('quotations', document.querySelectorAll('[data-verbatim]').length);

  /* Added 26 December 2026, for the digest under his bio. That block
     says every line links to the working; the honest version of the
     claim is a number, and until today nobody had taken it. It is how
     many of the findings are reachable from the digest's own links —
     counted here off the digest rather than typed, because the thing
     that goes wrong with this figure is a section being added below
     and nobody going back up to wire it in. If it ever reads lower
     than the findings count, something down there is orphaned.

     Distinct hrefs, because one card may link the same finding twice
     and two cards may land on the same one. Only links that point at a
     section carrying a fold number are counted, so the digest's links
     to his own blocks and the two mail links do not inflate it. */
  publish('indexed', (function () {
    var seen = {}, n = 0;
    [].forEach.call(document.querySelectorAll('#card a.kw-go[href^="#"]'), function (a) {
      var id = a.getAttribute('href').slice(1);
      if (seen[id]) return;
      if (!document.querySelector('#' + id + ' .fold-no')) return;
      seen[id] = 1; n++;
    });
    return n;
  })());

  /* Published before the early return below, so it answers on every
     path this file can take. */
  window.__load = {
    pending: function () {
      return Object.keys(SECTIONS).filter(function (id) { return !done[id]; });
    },
    loaded: function () { return Object.keys(done); },
    files: function (id) { return SECTIONS[id] || null; },

    /* Every placeholder in the document, against the rig it stands in
       for. "both shown" is the fault this guard exists for; "no rig
       found" means this check cannot see that section's rig and is not
       covering it, which is worth knowing and is not itself a fault.

       Only sections whose script this file has already fetched are
       judged. Before that the placeholder is correct and the rig has
       had no chance to unhide itself, so reporting it would be noise —
       and __load.pending() is the list of the ones not yet looked at.
       Open the folds you care about first. */
    placeholders: function () {
      var out = [];
      [].forEach.call(document.querySelectorAll('.placeholder'), function (ph) {
        var host = ph.closest ? ph.closest('section[id], .fold-all[id]') : null;
        var where = (host && host.id) || '(unplaced)';
        if (SECTIONS[where] && !done[where]) return;
        var rig = host ? rigIn(host) : null;
        if (!rig) { if (!ph.hidden) out.push(where + ' — no rig found, not covered'); return; }
        if (!ph.hidden && !rig.hidden) out.push(where + ' — placeholder and rig both shown');
      });
      return out.length ? out : 'every section whose script has run is showing either its rig or its placeholder, not both';
    },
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

  /* 8 December 2026: proximity stopped being the right signal for
     twenty-two of the twenty-three. Every finding is now a shut
     <details>, so a shut section is about 70px tall and all twenty-two
     of them come inside 1200px of the viewport within a flick or two of
     his bio — which would have fetched the lot on every arrival and
     quietly undone 10 November. A shut fold needs neither of its files:
     nothing of it is on screen but the one row in the index, and that
     row is dressed by css/fold.css, which blocks.

     So a fold's two files are fetched when somebody reaches for it: on
     the pointer arriving over its summary, on that summary taking
     keyboard focus, on the pointer going down, and on the fold actually
     opening. The first three are the lead that the 1200px used to buy —
     a hover or a Tab is worth a round trip or two before the click —
     and the fourth is the floor under them, for a fold opened by
     js/fold.js on an inbound link, by the open-all control, or by a
     visitor who clicks without a pointer ever hovering.

     Anything registered here that is not behind a fold keeps the
     observer. Today that is #about alone, whose entry is js/ask.js, the
     question box under his bio; it is the first thing below the hero,
     so it was never deferred in practice anyway. */
  Object.keys(SECTIONS).forEach(function (id) {
    var sec = document.getElementById(id);
    var fold = sec.querySelector('details[data-fold]');

    if (!fold) { io.observe(sec); return; }
    if (fold.open) { load(id); return; }

    var warm = function () { load(id); };
    var sum = fold.querySelector('summary');
    if (sum) {
      sum.addEventListener('pointerenter', warm);
      sum.addEventListener('pointerdown', warm);
      sum.addEventListener('focus', warm);
    }
    fold.addEventListener('toggle', function () { if (fold.open) load(id); });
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
    /* Until 8 December this was loadAll(): a jump could grow any section
       between here and there, so laziness was given up on the spot.
       Shut folds cannot grow — the only section a jump changes the
       height of is the one js/fold.js opens, which is this one. So the
       jump now costs the destination's two files and nothing else, and
       the correction below still watches, because that one section
       growing is exactly the case it was written for. */
    load(id);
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
