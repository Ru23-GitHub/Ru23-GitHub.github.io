/* Ask about Ruslan — a question box that is deliberately not a model
   ----------------------------------------------------------------------
   Added 2026-11-13 at the head of #known. Moved under his bio, into
   #about, on 2026-12-05 — see below. #known itself was deleted on
   2026-12-06, which took this file's last two selectors reaching into
   it with it.

   The page below this box is eighty-four phone screens long — this read
   forty-eight from November until 6 December 2026, when it was measured
   again — and every section on it is titled "The Source", "The Shelf",
   "The Line": codenames that tell an arriving visitor nothing about the
   person. A
   stranger who wants one plain fact about Ruslan has to read an essay
   first, or guess which codename hides it.

   So: type a question, get the answer, with the source it came from and
   a way down to the section that shows the working.

   Two things changed on 5 December 2026.

   It moved. For three weeks the one control on this page that answers a
   plain question about Ruslan in one line sat in the third section of
   twenty-six, under the heading "Everything This Page Actually Knows" —
   which does not carry his name, and which a stranger has to scroll to.
   It is now the first thing under his own paragraph, and the eight-line
   list of what is known about him reads underneath it as the same
   material with every question already asked. So this file no longer
   looks its section up by id: it finds the rig, wherever the rig is.

   On 6 December that heading's section was deleted outright, because
   with the box and the facts both moved up into #about, and the
   navigator already listing all twenty-two findings a line each, it was
   the third index of the same material standing between his paragraph
   and the first finding. Two things in this file went with it: the entry
   that pointed a visitor at it, which points at the list under his bio
   now, and the block at the foot that counted that section's summary
   lines for a sentence in its own disclosure. This file's provenance
   note moved into #about's, where the box it describes has been since
   the 5th.

   Two things on 25 December 2026, both about the one sentence a visitor
   sees when the box has nothing.

   It was wrong, twice, in the same breath. "matches nothing in the
   twenty-two things this page knows ... or read the twenty-two below."
   There are thirty-five answers in the table below and there have been
   twenty-four findings on the page since 6 December. Neither number was
   ever twenty-two at the same time as the other, and both sat in a
   string literal where js/load.js's figure registry — the thing built
   precisely so no number on this page is typed by hand — could not
   reach them. Both are now measured at the moment of writing: the
   answers off this table, the findings off the navigator, spelled with
   the registry's own word list, which __figs.word() now lends out.

   And it was a dead end. A miss named the six suggestions above the box
   and stopped, so thirty-five written answers had exactly six ways in
   and a visitor who missed was told to go back and read twenty-four
   essays. A miss now offers three questions the table does own, nearest
   first where anything is near — and every entry carries the question it
   answers, in `q`, which is also what the six suggestions print. They
   were a second list of six hand-typed strings that nothing checked
   against the rows they opened; they are entry ids now, and audit()
   fails if any question does not resolve to its own row.

   And four of the twenty-two were unreachable. Every entry below names
   the section that shows its working, and until today those names
   covered eighteen of the page's twenty-two findings: 10 / The Proxy,
   12 / The Fit, 14 / The Sieve and 17 / The Edit had no entry pointing
   at them, so no question anybody typed could arrive at them. Four
   entries are added, and window.__ask.audit() now checks the whole set
   against the page's own table of contents the way js/source.js checks
   its map — every numbered section in the navigator must be the
   destination of at least one entry. A gap that nothing measures is how
   the first four happened.

   Three things on 31 December 2026, and all of them are one mistake
   made the day before. The row added on the 30th was given keys that
   already belonged to older rows — "how does he write" and
   "punctuation" were The Source's, "misquote" was The Edit's, "game
   boy" and "nintendo" were The Shelf's — and it took the first of
   those word for word as its own question, so two rows asked the
   visitor the identical thing. audit() reported six failures all that
   day and nobody read it.

   The keys are back with their owners and the new row asks the one
   question only it answers. But the repair that matters is the check:
   a shared key only shows up as a failure when the tie breaks away
   from whoever owns it, and when it breaks the other way the loser
   simply goes quiet. So sharing is now checked directly, and so is the
   draw itself — see rank(), below. That found a seventh, older than
   yesterday and never once reported: "old tech" scored two for The
   Shelf and two for "how old is he", and which of them a visitor got
   depended on nothing but the order the rows happen to sit in.

   What this is, stated plainly because the distinction is the whole
   point of building it this way: a lookup table. Every answer below is
   a string written by hand from a finding that is already on this page,
   with the source it is allowed to claim attached to it. The matching
   is keyword scoring over that table — no model, no network, no
   generation. It therefore cannot produce a sentence about Ruslan that
   nobody checked, which is the single thing this page is forbidden to
   do. The failure mode of a lookup table is "I don't have that". The
   failure mode of the other kind of answer box is a confident sentence
   about a real person that is not true.

   That is also why the unknowns are in the table as entries rather than
   left to the fallback. Ask it whether he cooks and it will tell you
   that his bio says he is learning to, that he was asked for one real
   dish on 8 October 2026, that he has not answered, and that the page
   is not permitted to fill the gap in. An empty answer with its reason
   attached is a real answer. A plausible one is not.

   Keyboard: the input takes Enter, the chips are buttons, the answer
   lands in a polite live region. Nothing here animates except a 160ms
   fade on the answer, which prefers-reduced-motion turns off. */
(function () {
  'use strict';

  /* The rig, wherever it is. It was inside #known until 5 December 2026
     and is inside #about now; nothing in this file needs to know which,
     so nothing in it is told. */
  var rig = document.querySelector('[data-ask-rig]');
  if (!rig) return;

  var input = rig.querySelector('[data-ask-input]');
  var out = rig.querySelector('[data-ask-out]');
  var chipBox = rig.querySelector('[data-ask-chips]');
  var goBtn = rig.querySelector('[data-ask-go]');
  var nojs = document.querySelector('.ask-nojs');
  if (!input || !out || !chipBox) return;

  /* ---------- the sources an answer may claim ----------
     The same three the findings index uses, plus the fourth that is the
     honest answer to most questions anyone would think to ask. */

  var SRC = {
    bio:   'His bio',
    email: 'He told me',
    repo:  'His repo',
    none:  'Not known'
  };

  /* ---------- the table ----------
     weight, phrase. A phrase is matched on word boundaries against the
     normalised question, so 'cook' does not fire on 'cookie' and
     'where does he work' outscores the bare 'work' it contains.

     Every `a` below restates something already written further down this
     page. Nothing in here is a new claim, and nothing in here is
     generated. */

  var ENTRIES = [
    {
      id: 'who',

      q: 'Who is he?',
      keys: [[6,'who is he'],[6,'who is ruslan'],[5,'tell me about'],[5,'about him'],[4,'his bio'],[3,'summary'],[3,'introduce'],[2,'bio'],[2,'who']],
      src: 'bio',
      a: 'In his own fifty-three words: &ldquo;Hi I&rsquo;m Ruslan! 👋 I&rsquo;m from Portland OR but now live in Seattle WA 🌲🌧️ (the PNW has my heart 💚💙). I&rsquo;m interested in exploring the societal impacts of AI tools, for better or worse 🤖🤔 In my free time I enjoy traveling ✈️ learning to cook without blowing up the kitchen 🔥 bad karaoke 🎤 and collecting retro tech 💾&rdquo; That paragraph is the whole of what he has written about himself here.',
      go: ['#source', 'The Source']
    },
    {
      id: 'name',

      q: 'What is his name?',
      keys: [[6,'what is his name'],[5,'his name'],[3,'called'],[2,'name']],
      src: 'bio',
      a: 'Ruslan Manoharan. It is spelled eight different ways across the places he has put it on this domain, and no two of the eight are the same string.',
      go: ['#contact', 'The Doors']
    },
    {
      id: 'where',

      q: 'Where does he live?',
      keys: [[6,'where does he live'],[6,'where is he from'],[5,'where does he'],[4,'where is he'],[4,'seattle'],[4,'portland'],[4,'pnw'],[4,'pacific northwest'],[3,'lives'],[3,'live'],[3,'city'],[3,'based'],[3,'oregon'],[3,'washington'],[2,'where'],[2,'from'],[2,'moved'],[2,'move']],
      src: 'bio',
      a: 'He is from Portland, Oregon and now lives in Seattle, Washington &mdash; about 175 miles north up I&#8209;5. He says the Pacific Northwest has his heart, and the drive between the two crosses a state line in the first few minutes and then changes essentially nothing else.',
      go: ['#north', 'The Drive']
    },
    {
      id: 'daylight',

      q: 'How much daylight does the move cost him?',
      keys: [[6,'how dark is it'],[5,'daylight'],[5,'how much daylight'],[4,'sunrise'],[4,'sunset'],[4,'sunlight'],[4,'latitude'],[4,'solstice'],[4,'length of the day'],[3,'dark'],[3,'darkness'],[3,'winter'],[3,'summer'],[3,'light'],[3,'sun'],[2,'rain'],[2,'weather']],
      src: 'bio',
      a: 'Moving from Portland to Seattle moved him about two degrees of latitude north, and that is the one thing about the move you can measure from a doorstep: the length of the day. It costs him roughly seventeen minutes of daylight at the December solstice, hands back roughly eighteen at the June one, and twice a year &mdash; in the second half of March and in late September &mdash; the two cities get days the same length to the minute. Over a full year Seattle comes out about five hours of daylight ahead, because summer pays back slightly more than winter takes. The two city names are his; the arithmetic is computed in your browser from their latitudes, and he has never said a word about daylight either way.',
      go: ['#north', 'The Drive']
    },
    {
      id: 'retro',

      q: 'What does he collect?',
      keys: [[6,'what does he collect'],[5,'retro tech'],[4,'collect'],[4,'collects'],[4,'collecting'],[4,'game boy'],[4,'gameboy'],[4,'nintendo'],[4,'walkman'],[4,'handheld'],[4,'handhelds'],[4,'batteries'],[4,'battery'],[4,'charger'],[4,'portable'],[3,'console'],[3,'consoles'],[3,'shelf'],[3,'gadgets'],[3,'power'],[2,'retro'],[4,'old tech']],
      src: 'email',
      a: 'A Walkman and five Nintendo handhelds: the Game&nbsp;Boy, the Game&nbsp;Boy Color, the Game&nbsp;Boy Advance, the Advance&nbsp;SP and the DS. He named them by email on 5&nbsp;October 2026, when he was asked what was actually on the shelf &mdash; the page had been guessing at famous machines he does not own. Six machines, no home console among them: every one of the six is something you carry. Four of them run on shop-bought AA cells, ten between them; the two from 2003 on have sealed lithium packs and share one charger.',
      go: ['#shelf', 'The Shelf']
    },
    {
      id: 'floppy',

      q: 'Why a floppy disk?',
      keys: [[6,'floppy disk'],[6,'why a floppy'],[5,'floppy'],[5,'last character'],[5,'last thing'],[4,'pictograph'],[4,'pictographs'],[4,'diskette'],[4,'disk'],[3,'save icon'],[3,'ends'],[2,'icon']],
      src: 'bio',
      a: 'His bio ends on a picture rather than a word: U+1F4BE, which Unicode names <em>floppy disk</em>, closing the clause &ldquo;and collecting retro tech&rdquo;. It is the only storage medium among the eleven pictographs in that paragraph &mdash; and not one of the six machines he actually owns has ever read a floppy. Between them they take a compact cassette and three kinds of cartridge. He is not claiming otherwise; it is the save icon, and the obvious shorthand for old computing.',
      go: ['#label', 'The Label']
    },
    {
      id: 'karaoke',

      q: 'What does he sing?',
      keys: [[6,'what does he sing'],[5,'favourite song'],[5,'favorite song'],[4,'karaoke'],[4,'sings'],[4,'sing'],[4,'singing'],[4,'keshi'],[4,'setlist'],[3,'songs'],[3,'song'],[3,'music'],[3,'band'],[2,'favourite'],[2,'favorite']],
      src: 'email',
      a: 'He calls his own karaoke bad &mdash; his word, in his bio. Asked which songs, he gave four: <em>Sugar</em> by BROCKHAMPTON, <em>Lowkey</em> by NIKI, <em>Dial Drunk</em> by Noah Kahan with Post Malone, and <em>Soft Spot</em> by keshi, which he calls his most favorite song ever.',
      go: ['#booth', 'The Booth']
    },
    {
      id: 'skills',

      q: 'What does he do?',
      keys: [[6,'what does he do'],[6,'what can he do'],[5,'his skills'],[5,'good at'],[4,'skills'],[4,'skill'],[4,'engineer'],[4,'developer'],[4,'machine learning'],[3,'coding'],[3,'code'],[3,'build'],[3,'builds'],[3,'stack'],[3,'cloud'],[3,'analytics'],[2,'llm'],[2,'ai'],[2,'tech stack']],
      src: 'bio',
      a: 'His portfolio lists six: full-stack development, cloud deployment, machine learning, AI/LLM engineering, predictive analytics, and fair &amp; ethical ML/AI research. Five of the six name a thing you ship. The sixth names a question you ask about the thing.',
      go: ['#stack', 'The Stack']
    },
    {
      id: 'interest',

      q: 'What is he interested in?',
      keys: [[6,'what is he interested in'],[5,'interested in'],[5,'societal impact'],[5,'societal impacts'],[4,'interests'],[4,'interest'],[4,'ethics'],[4,'ethical'],[4,'fairness'],[4,'bias'],[3,'research'],[3,'cares about'],[3,'care about'],[3,'passionate']],
      src: 'bio',
      a: 'The societal impacts of AI tools, for better or worse. Those are his words, and it is the only thing in his bio he calls an <em>interest</em> rather than something he enjoys &mdash; which is why four sections of this page are built on that one clause — two on the <em>worse</em> half, one on the other, and one on what happens when a model is left to retrain on its own decisions.',
      go: ['#threshold', 'The Line']
    },
    {
      id: 'contact',

      q: 'How do I reach him?',
      keys: [[6,'how do i reach him'],[6,'how can i contact'],[5,'get in touch'],[5,'contact him'],[4,'contact'],[4,'email'],[4,'linkedin'],[4,'instagram'],[4,'reach'],[3,'message'],[3,'hire'],[3,'dm'],[2,'talk']],
      src: 'bio',
      a: 'Three doors, all of them his: <a href="mailto:ruslan.manoharan@gmail.com">email</a>, <a href="https://www.linkedin.com/in/ruslanmanoharan/" target="_blank" rel="noopener">LinkedIn</a> and <a href="https://www.instagram.com/rumanoharan/" target="_blank" rel="noopener">Instagram</a>. They are also in About, at the top of this page, and in the menu at the top of the screen.',
      go: ['#contact', 'The Doors']
    },
    {
      id: 'resume',

      q: 'Where is his resume?',
      keys: [[5,'his resume'],[5,'his cv'],[4,'resume'],[4,'cv'],[3,'curriculum vitae']],
      src: 'repo',
      a: 'Behind the <em>View Resume</em> button in About. It is the one thing his site loads that is not in his repository &mdash; it lives on Google Drive &mdash; so this page has never read it and cannot. Whatever it says about his work, it says there and not here.',
      go: ['#resume', 'The Resume']
    },
    {
      id: 'site',

      q: 'What is this page?',
      keys: [[6,'who made this'],[6,'who wrote this'],[6,'what is this page'],[5,'why does this page'],[5,'is this real'],[5,'ai wrote'],[4,'this page'],[4,'this site'],[4,'the agent'],[3,'commits'],[3,'experiment'],[5,'daily build'],[2,'agent']],
      src: 'repo',
      a: 'He built his portfolio in seven commits across two evenings in July 2026 &mdash; six of them in two hours flat on Thursday the 23rd. Then, on 4&nbsp;October, he copied it into <code>/daily</code>, wrote the rules down in the open, and handed the copy to an agent with permission to rewrite it every night and nobody reviewing what it ships. This page is that copy. Sixteen lines of it are still in his handwriting and not one of them is a word.',
      go: ['#handover', 'The Handover']
    },
    {
      id: 'hero',

      q: 'What is the link at the top?',
      keys: [[6,'name at the top'],[6,'the link at the top'],[5,'what is the chime'],[4,'the hero'],[4,'the sound'],[3,'animation'],[3,'chime'],[3,'video'],[3,'youtube'],[3,'startup']],
      src: 'repo',
      a: 'His name at the top is set in a 2023 fan font that imitates the 1989 Game&nbsp;Boy&rsquo;s logo &mdash; not the machine&rsquo;s own lettering &mdash; and it is a link. It goes to the startup chime of the 2001 Game&nbsp;Boy Advance. Two machines he owns, twelve years apart, in one heading &mdash; and the only hint of it on his real site is an <code>aria-label</code> that says &ldquo;watch the video&rdquo;.',
      go: ['#chime', 'The Chime']
    },
    {
      id: 'fonts',

      q: 'What is the font?',
      keys: [[6,'what is the font'],[6,'which font'],[6,'what font'],[5,'the typeface'],[5,'gill sans'],[5,'font files'],[5,'nintendo font'],[4,'font'],[4,'fonts'],[4,'typeface'],[4,'typography'],[4,'glyph'],[4,'glyphs'],[3,'lettering'],[3,'emoji font'],[3,'ttf'],[3,'otf']],
      src: 'repo',
      a: 'The face his name is set in is <code>fonts/game_boy_1989.ttf</code>, and it is fan work rather than Nintendo&rsquo;s: it calls itself <em>Game Boy 1989</em>, was built in FontForge in February 2023, is credited to NotSoArtisty, and its own description field says it is &ldquo;based on Gill Sans&rdquo; and aimed at imitating the Game&nbsp;Boy <em>logo</em> &mdash; not the machine&rsquo;s own lettering. The file also calls itself Bold Italic, while his <code>@font-face</code> registers it as normal and his hero then asks for weight 900 and italic on top; he spotted the double bolding and hand-corrected the ink overhang it causes, in eleven lines of comment in his own stylesheet.',
      go: ['#chime', 'The Chime']
    },
    {
      id: 'build',

      q: 'Is his site any good?',
      keys: [[8,'is his site any good'],[8,'how well is it built'],[8,'is his code good'],[7,'code quality'],[7,'is he a good engineer'],[6,'how big is his site'],[6,'page weight'],[6,'no framework'],[5,'dependencies'],[5,'dependency'],[5,'frameworks'],[5,'vanilla'],[5,'build step'],[4,'noopener'],[4,'reduced motion'],[4,'kilobytes'],[3,'craft']],
      src: 'repo',
      a: 'The one project of his on this domain is the homepage itself, and read as work it is small and careful: eight files, 312,407 bytes, hand-written HTML, CSS and JavaScript with no framework, no build step and no dependency or configuration file anywhere in the repository. Measured in your browser against the files at the root of this domain: all three of his stylesheets honour <code>prefers-reduced-motion</code>, all four links off his page carry <code>rel="noopener"</code>, and his page makes no request to anybody else&rsquo;s server. The one place it is not careful is the photograph of him, which is 73.7% of the whole site. Three of his six stated skills have no code here at all &mdash; which is a fact about a one-page portfolio, not about him.',
      go: ['#build', 'The Build']
    },
    {
      id: 'spare',

      q: 'What is the second font for?',
      keys: [[6,'the second font'],[6,'the other font'],[6,'unused font'],[6,'what is the scroll cue'],[5,'nintendo otf'],[5,'spritendo'],[5,'the scroll arrow'],[5,'scroll cue'],[5,'dead code'],[4,'the arrow'],[4,'the chevron'],[3,'spare']],
      src: 'repo',
      a: 'There are two typefaces in his repository and the second one sets nothing. He fetched <code>fonts/nintendo.otf</code> at 21:29 on Thursday 23&nbsp;July&nbsp;2026 for a single word &mdash; <em>Scroll</em>, under his name, above the arrow &mdash; and deleted the word at 18:20 on the Sunday, sixty-eight hours and fifty-one minutes later. The file is still committed and still declared in his stylesheet; no rule on either page has applied it since. His comment explaining the styling is still there too, in the present tense, four lines above a rule with no <code>font-family</code> left in it.',
      go: ['#spare', 'The Spare']
    },
    {
      id: 'rules',

      q: 'What is it allowed to change?',
      keys: [[6,'what is it allowed to change'],[6,'what can it change'],[6,'what is protected'],[5,'can it delete'],[5,'the rules'],[5,'what are the rules'],[4,'rules'],[4,'guardrails'],[4,'boundaries'],[4,'protected'],[4,'allowed'],[3,'delete'],[3,'limits'],[3,'permission']],
      src: 'repo',
      a: 'The brief he wrote is in the open, at <code>daily/PROMPT.md</code> in his repository. It gives the agent a free hand over this page \u2014 add, rewrite, restyle, delete, including its own earlier work and the intro at the top \u2014 under three hard rules: it may not touch his real homepage, it may never invent a fact about him, and it may not rewrite its own rules. Inside that, one short list of things the page has to keep: his name as the subject, the bio, the photo, the resume link, and the three contact links. Five bullets, seven things, and every one of them is either who he is or how to reach him. Nothing about the writing, the design or the code is on that list.',
      go: ['#handover', 'The Handover']
    },
    {
      id: 'emoji',

      q: 'How does he write?',
      keys: [[5,'how does he write'],[4,'emoji'],[4,'emojis'],[4,'punctuation'],[3,'his writing'],[3,'how many words']],
      src: 'bio',
      a: 'Fifty-three words, eleven emoji, one full stop and one comma. Take the pictures out and his sentences stop dividing &mdash; the emoji are doing most of the punctuation. There is a control under his bio that shows the same paragraph three ways.',
      go: ['#source', 'The Source']
    },
    {
      id: 'colors',

      q: 'What color does he use?',
      keys: [[6,'what color does he use'],[6,'favourite colour'],[6,'favorite color'],[5,'green heart'],[5,'blue heart'],[5,'his colors'],[5,'his colours'],[4,'color'],[4,'colour'],[4,'colors'],[4,'colours'],[4,'hex'],[4,'hexadecimal'],[4,'palette'],[3,'accent'],[3,'green'],[3,'blue'],[3,'swatch']],
      src: 'bio',
      a: 'Nine times, and in two different ways. Seven are hexadecimal, in one rule of his stylesheet &mdash; the stops each letter of his name runs through on its way up the screen, ending on <code>#1733ff</code>, which is also the single accent color of his site. The other two are words: the green heart and the blue heart in the clause about the Pacific Northwest. Those two have no value written anywhere in his repository, so whatever green and whatever blue you are seeing came from the device you are reading this on and not from him.',
      go: ['#palette', 'The Palette']
    },

    {
      id: 'proxy',

      q: 'What if you delete the column?',
      keys: [[8,'protected attribute'],[8,'remove the column'],[8,'delete the column'],[7,'leave out race'],[7,'not tell the model'],[6,'colour blind'],[6,'color blind'],[6,'unawareness'],[6,'zip code'],[6,'postcode'],[5,'proxy'],[5,'proxies'],[4,'redlining'],[4,'credit'],[4,'loan'],[4,'applicants'],[3,'gender'],[3,'race']],
      src: 'bio',
      a: 'The commonest fix for a biased model is to stop giving it the protected attribute, and on 1,600 invented applicants &mdash; built so both groups repay at exactly the same rate &mdash; switching that column off moves the gap between the groups by almost nothing. The ordinary-looking columns carry it instead. You can switch those off too, one at a time, and watch what it costs. This is a demonstration of a general point, not a claim about him: what is his is the clause his bio calls an interest.',
      go: ['#proxy', 'The Proxy']
    },
    {
      id: 'sieve',

      q: 'Does a person check the output?',
      keys: [[8,'for better or worse'],[8,'human in the loop'],[7,'does a person check'],[7,'two hundred flags'],[6,'oversight'],[6,'reviewer'],[6,'review'],[5,'flags'],[5,'flagged'],[5,'false positives'],[5,'false positive'],[4,'appeal'],[4,'appeals'],[4,'triage'],[4,'audit'],[3,'sieve'],[3,'better or worse']],
      src: 'bio',
      a: 'His bio says he is interested in what AI tools do <em>for better or worse</em>, and this is the <em>better</em> half, built as one rig: the same model, scoring the same pile of twenty thousand cases, flagging the same two hundred. Only what happens to those two hundred afterwards changes &mdash; whether a person opens them, and what happens to the ones that person clears. Same output, three wirings, and the outcomes are not comparable. The reading is mine; the four words are his.',
      go: ['#sieve', 'The Sieve']
    },
    {
      id: 'fit',

      q: 'Does his bio fit on the screen?',
      keys: [[8,'eighteen rows'],[8,'his bio on a game boy'],[7,'fit on the screen'],[7,'tile grid'],[6,'8x8'],[6,'character grid'],[6,'how many characters'],[5,'empty tiles'],[5,'missing glyph'],[4,'wraps'],[4,'wrap'],[4,'rows'],[3,'columns'],[3,'fit']],
      src: 'email',
      a: 'Hold his fifty-three words against the oldest machine he owns and they come out exactly eighteen rows tall &mdash; which is exactly how many rows the 1989 Game&nbsp;Boy has: 160&times;144 pixels, twenty 8&times;8 tiles across and eighteen down. Five of his six machines drew text on a grid like that, and none of them could have drawn the eleven pictographs doing his punctuating: a wave, a pine tree and a floppy disk were in nobody&rsquo;s tile set. On his own hardware they are eleven blank tiles.',
      go: ['#fit', 'The Fit']
    },
    {
      id: 'quotes',

      q: 'Is he quoted correctly?',
      keys: [[8,'does it quote him correctly'],[8,'is he quoted'],[7,'quoted correctly'],[7,'put words in his mouth'],[6,'misquote'],[6,'misquoted'],[6,'verbatim'],[6,'full stop'],[6,'full stops'],[5,'quotations'],[5,'quotation'],[5,'quotes'],[4,'checked'],[4,'accuracy'],[4,'tampered'],[3,'edited']],
      src: 'repo',
      a: 'Checked on every load, because it had got it wrong. Every passage of his quoted anywhere on this page carries a marker, and on load each one is compared character by character against his bio at the top and against the transcripts of his two emails. Until 25&nbsp;November 2026 two of those quotations ended in a full stop he never typed &mdash; in one of them the added stop stood where three of his words had been &mdash; and a third line had given him a childhood he never mentioned. All three were corrected, and the check exists so the next one is caught rather than found. <strong>A second check went in on 23&nbsp;December 2026, after a different kind of fault:</strong> not a word of his altered, but six of them credited to me. This page marks who wrote what in its own markup, and all six strings of his skills list were marked as mine throughout the section built entirely on that list. The new check reads signatures rather than wording — it finds every place his list is reproduced and reports who the page says wrote it.',
      go: ['#edit', 'The Edit']
    },
    /* ---------- the ones with no answer ----------
       In the table on purpose. Each says what is known, what was asked,
       and why the gap is still a gap. */

    {
      id: 'cooking',

      q: 'Can he cook?',
      keys: [[6,'can he cook'],[6,'does he cook'],[5,'what does he cook'],[4,'cook'],[4,'cooks'],[4,'cooking'],[4,'recipe'],[4,'kitchen'],[3,'food'],[3,'dish'],[3,'meal'],[3,'baking'],[2,'eat']],
      src: 'none',
      a: 'His bio says he is &ldquo;learning to cook without blowing up the kitchen&rdquo;, and that is genuinely all of it. He was asked by email on 8&nbsp;October 2026 for one dish he actually makes, and has not answered <span data-open-wait>since</span>. The question is still open, and this page is not allowed to fill the gap in with something that sounds about right.',
      go: ['#post', 'The Correspondence']
    },
    {
      id: 'travel',

      q: 'Does he travel?',
      keys: [[6,'where has he travelled'],[6,'where has he traveled'],[5,'does he travel'],[4,'travel'],[4,'travels'],[4,'travelling'],[4,'traveling'],[4,'vacation'],[4,'holiday'],[3,'countries'],[3,'country'],[3,'abroad'],[3,'trip'],[3,'trips'],[3,'flights'],[2,'been to']],
      src: 'none',
      a: 'His bio says he enjoys traveling. Nothing more &mdash; no country, no trip, no photograph. He has not been asked either: the rule here is one open question at a time, and the cooking one has been out since 8&nbsp;October &mdash; <span data-open-queue>still unanswered</span>. The nearest this page gets is an observation about something else he listed: all six machines on his shelf are portable. That is a fact about six objects, not about where he has been.',
      go: ['#post', 'The Correspondence']
    },
    {
      id: 'work',

      q: 'Where does he work?',
      keys: [[6,'where does he work'],[6,'who does he work for'],[5,'his job'],[5,'his employer'],[5,'job title'],[4,'employer'],[4,'company'],[4,'job'],[4,'career'],[3,'works'],[3,'work'],[3,'salary'],[3,'experience'],[2,'role']],
      src: 'none',
      a: 'Not here. His portfolio names no employer, no job title and no dates anywhere, and this page may not invent one. His resume might &mdash; it is behind the button in About, on Google Drive, where this page cannot read it.',
      go: ['#resume', 'The Resume']
    },
    {
      id: 'school',

      q: 'Where did he study?',
      keys: [[6,'where did he study'],[5,'his degree'],[4,'degree'],[4,'university'],[4,'college'],[4,'school'],[4,'education'],[3,'studied'],[3,'study'],[3,'major'],[3,'graduate'],[3,'phd']],
      src: 'none',
      a: 'Not here. There is no school, degree or date anywhere in what he has published on this domain, and guessing is the one thing this page is forbidden to do. The resume button in About goes to a document it has never been able to open.',
      go: ['#resume', 'The Resume']
    },
    {
      id: 'projects',

      q: 'What has he built?',
      keys: [[6,'what has he built'],[5,'his projects'],[5,'his work'],[4,'projects'],[4,'project'],[4,'github'],[4,'repos'],[3,'repo'],[3,'portfolio pieces'],[5,'case study']],
      src: 'none',
      a: 'His portfolio names none &mdash; no write-ups, no clients, no links out to work, and the one document that might is behind a button this page cannot open. <strong>One piece of his work is readable here to the byte:</strong> the homepage itself, eight files and seven commits in July 2026, hand-written with no framework, no build step and no dependency. 24&nbsp;&middot;&nbsp;The Build reads it as work rather than as a text about him &mdash; what it evidences of his six stated skills, where the care is, and the one place it is not careful.',
      go: ['#build', 'The Build']
    },
    {
      id: 'personal',

      q: 'How old is he?',
      keys: [[6,'how old is he'],[5,'is he single'],[4,'girlfriend'],[4,'boyfriend'],[4,'married'],[4,'partner'],[4,'wife'],[4,'husband'],[4,'birthday'],[4,'religion'],[4,'politics'],[3,'family'],[3,'kids'],[3,'children'],[3,'dating'],[3,'age'],[3,'born'],[2,'old']],
      src: 'none',
      a: 'Nothing on this page says, and nothing on this page is going to guess. Everything here traces to one paragraph he wrote, the repository he published, or two emails he answered &mdash; and none of the three mentions any of that.',
      go: ['#card', 'the list under his bio']
    },
    {
      id: 'loves',

      q: 'What does he love?',
      keys: [[6,'what does he love'],[6,'what does he like'],[5,'is he modest'],[5,'has my heart'],[4,'loves'],[4,'love'],[4,'modest'],[4,'humble'],[4,'self deprecating'],[4,'confident'],[3,'his voice'],[3,'his tone'],[3,'hedge'],[3,'hedges'],[3,'proud'],[3,'brag'],[2,'writing style']],
      src: 'email',
      a: 'In the hundred and seven words he has written about himself here &mdash; fifty-three on his homepage, fifty-four in two emails &mdash; he never once says he is good at anything, and six times he softens something about himself: <em>interested in exploring</em>, <em>for better or worse</em>, <em>learning to</em> cook, <em>without blowing up the kitchen</em>, <em>bad</em> karaoke, and <em>stuff like that</em>. Twice he does not soften it at all: the Pacific Northwest has his heart, and <em>Soft Spot</em> by keshi is his most favorite song ever. Which six count as softening is a judgement, and the section says so.',
      go: ['#heart', 'The Heart']
    },
    {
      id: 'night',

      q: 'When did he build this?',
      keys: [[6,'when did he build'],[6,'how long did it take'],[6,'when did he make this'],[5,'the first commit'],[5,'his first commit'],[5,'placeholder'],[5,'placeholders'],[4,'july'],[4,'built it'],[4,'build his site'],[4,'how fast'],[3,'one evening'],[3,'thursday'],[3,'nav bar'],[3,'add your bio here'],[2,'two hours']],
      src: 'repo',
      a: 'His whole site arrived in one commit at 20:28:36 on Thursday 23&nbsp;July&nbsp;2026 &mdash; 549 lines, his photograph included, and a square bracket reading <em>[Add your bio here]</em> where his paragraph is now. Six commits in the two hours that followed, one more the next Sunday, and that is the lot. He deleted its navigation bar three and a half minutes in, wrote himself into it an hour later, and the last thing he ever did to it was take the word <em>Scroll</em> off the arrow under his name.',
      go: ['#night', 'The Night']
    },
    {
      id: 'pets',

      q: 'Does he have a pet?',
      keys: [[5,'does he have a dog'],[5,'does he have a cat'],[4,'pets'],[4,'pet'],[3,'dog'],[3,'cat']],
      src: 'none',
      a: 'No idea. His bio names four things he does with his free time &mdash; traveling, cooking, karaoke and collecting retro tech &mdash; and an animal is not one of them. That is not evidence of absence, and this page will not treat it as any.',
      go: ['#source', 'The Source']
    },
    {
      id: 'photo',

      q: 'What does he look like?',
      keys: [[6,'what does he look like'],[6,'his photograph'],[5,'his photo'],[5,'the photo'],[5,'his picture'],[5,'his face'],[4,'photo'],[4,'photograph'],[4,'picture'],[4,'headshot'],[4,'portrait'],[4,'profile picture'],[3,'image'],[3,'pixels'],[3,'resolution']],
      src: 'repo',
      a: 'There is exactly one picture of him on this domain &mdash; <code>images/profile.jpg</code>, 900&times;900, square, at the top of this page and of his own &mdash; and it arrived in the very first commit, an hour before he wrote a word about himself. It is also the heaviest single file he ever shipped. What it is not is small: 810,000 pixels, against 221,184 on every screen in his retro collection added together. Where it was taken this page cannot say; the file carries no location data, and guessing is not allowed here.',
      go: ['#screens', 'The Screens']
    },
    {
      id: 'seam',

      q: 'What do his bio and skills have in common?',
      keys: [[8,'bio and skills'],[8,'skills and bio'],[8,'words in common'],[7,'have in common'],[6,'the same word'],[6,'shared words'],[6,'overlap'],[6,'in common'],[5,'vocabulary'],[5,'two words']],
      src: 'bio',
      a: 'Two, and only two: <em>AI</em> and <em>learning</em>. Those are the only words appearing both in the fifty-three-word paragraph he wrote about himself and in the sixteen words of his skills list beside it. <em>AI</em> is no surprise &mdash; it is the one subject he calls an interest, and it is in two of the six skills. <em>Learning</em> is the other one: in the list it is the back half of <em>machine learning</em>, and in his own sentence it is the front of &ldquo;learning to cook without blowing up the kitchen&rdquo;. His two email replies share nothing with the list at all.',
      go: ['#seam', 'The Seam']
    },
    {
      id: 'loop',

      q: 'What is a feedback loop?',
      keys: [[8,'feedback loop'],[8,'training data'],[7,'where to look'],[7,'predictive policing'],[6,'self fulfilling'],[6,'runaway'],[6,'inspections'],[5,'predictive analytics'],[5,'random'],[5,'exploration'],[4,'targeting'],[4,'districts'],[3,'loop']],
      src: 'bio',
      a: 'Rank places to inspect by how many violations you have recorded per inspection, and a place nobody has ever inspected scores best &mdash; it has no violations on file &mdash; so nobody ever goes. Over twelve rounds in an invented city of forty districts, that ranking leaves thirty of them unvisited and finds a fraction of what the same teams would find if they could see the true rates. Sending one team in four somewhere at random beats following the model with all four; sending all four at random is worse than either. The city is invented and the reading is mine &mdash; what is his is the clause this is built on, the societal impacts of AI tools, and two items on his skills list.',
      go: ['#loop', 'The Loop']
    },
    {
      id: 'yardstick',

      q: 'What if the target variable is wrong?',
      keys: [[8,'target variable'],[8,'label bias'],[8,'answer key'],[7,'wrong thing'],[7,'proxy outcome'],[6,'what it predicts'],[6,'what the model predicts'],[6,'obermeyer'],[6,'health care'],[6,'healthcare'],[5,'patients'],[5,'cost'],[5,'spending'],[5,'yardstick'],[4,'measure'],[4,'measuring'],[4,'metric'],[4,'goodhart'],[3,'hospital'],[3,'sick']],
      src: 'bio',
      a: 'Every other demonstration here argues about the inputs, the cut-off or what happens after the output. This one is about the column marked <em>the right answer</em>. A real health-care tool ranked patients for extra care by predicting next year&rsquo;s spending, because spending is in everybody&rsquo;s file and sickness is not &mdash; and less is spent on equally sick Black patients, so the model inherited that and nobody had to give it race. On a thousand invented patients, built so the two groups are identical in how sick they are, ranking by money hands one group a fraction of the places it would get by any honest count, and leaves out people with nine conditions to enrol people with three. Point the same model at the number of conditions and the gap closes. The real study is Obermeyer and colleagues in <em>Science</em>, 2019; the reading is mine, and what is his is the clause it is built on.',
      go: ['#yard', 'The Yardstick']
    },
    {
      id: 'case',

      q: 'Did this page ever change his words?',
      keys: [[8,'capital'],[8,'capitals'],[8,'capitalised'],[8,'capitalized'],[8,'lower case'],[8,'lowercase'],[8,'uppercase'],[8,'change his words'],[8,'changed his words'],[7,'his spelling'],[7,'spelling'],[7,'spelled'],[7,'his words'],[6,'change his spelling'],[6,'typo'],[5,'edit his words'],[5,'tidy'],[5,'corrected'],[4,'grammar'],[3,'case']],
      src: 'mail1',
      a: 'In everything he has written here &mdash; his bio and two emails &mdash; there are twenty-two names and titles, and seventeen carry a capital. The five that do not are consecutive, they are in one sentence of one letter, and they are the five Nintendo machines on his shelf: he typed <em>game boy, game boy color, game boy advance, game boy advance sp, ds</em>, and capitalised the one Sony. This page had been printing all five in Nintendo&rsquo;s capitals, which is fair enough in its own prose &mdash; and in eighteen places, across three sections, it had those capitals signed as <em>his words</em>, which was not. Fixed on 30 December 2026, with a live check so it cannot happen again unnoticed. The reading is mine; what is his is the letter.',
      go: ['#case', 'The Case']
    }
  ];

  /* ---------- matching ----------
     Normalise to spaced lowercase with every non-alphanumeric turned
     into a gap, so punctuation and apostrophes cannot block a match and
     every phrase test is a word-boundary test. */

  function norm(s) {
    return ' ' + String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }

  function score(q, entry) {
    var total = 0;
    for (var i = 0; i < entry.keys.length; i++) {
      var k = entry.keys[i];
      if (q.indexOf(' ' + norm(k[1]).trim() + ' ') !== -1) total += k[0];
    }
    return total;
  }

  /* ---------- what to offer when nothing matches ----------
     A miss used to end the conversation: it named the six suggestions
     above the box and left it there, so thirty-five written answers had
     six ways in. These two helpers give a miss the nearest questions the
     table can actually answer, scored on single words rather than on the
     whole phrases `score` needs, because a visitor who missed by a whole
     phrase is exactly the visitor who cannot be told to try the phrase
     again. Nothing here invents an answer; it can only ever point at a
     question already written below.

     STOP is the words that would match everything — asking "what does he
     do" must not pull in every entry with "what" in a key. */

  var STOP = (' a an and any are as at be been by can could did do does ' +
    'for from had has have he her he s him his how i if in is it its me ' +
    'my of on or that the their them there they this to was we what ' +
    'when where which who whom whose why will with would you your ').split(/\s+/);

  function tokens(s) {
    var out = [];
    norm(s).trim().split(' ').forEach(function (w) {
      if (w.length > 2 && STOP.indexOf(w) < 0 && out.indexOf(w) < 0) out.push(w);
    });
    return out;
  }

  /* Every word an entry would recognise: its own question and all of its
     keys, flattened once per call. Cheap enough at thirty-five rows. */
  function vocab(entry) {
    var words = tokens(entry.q);
    entry.keys.forEach(function (k) {
      tokens(k[1]).forEach(function (w) { if (words.indexOf(w) < 0) words.push(w); });
    });
    return words;
  }

  /* Three of them, best first. The second return value says whether any
     of the three actually share a word with what was typed, because the
     label over them has to tell the truth either way: these are the
     closest, or these are simply three of the thirty-five. */
  function nearest(raw) {
    var asked = tokens(raw);
    var ranked = ENTRIES.map(function (entry, i) {
      var v = vocab(entry), hits = 0;
      asked.forEach(function (w) {
        for (var j = 0; j < v.length; j++) {
          /* A prefix either way, so "collects" finds "collect" and
             "cook" finds "cooking" without a stemmer. */
          if (v[j] === w || v[j].indexOf(w) === 0 || w.indexOf(v[j]) === 0) { hits++; return; }
        }
      });
      return { entry: entry, hits: hits, i: i };
    }).sort(function (a, b) { return (b.hits - a.hits) || (a.i - b.i); });

    var top = ranked.slice(0, 3);
    return { list: top.map(function (r) { return r.entry; }), close: top[0].hits > 0 };
  }

  /* The winner, and the part that was missing until 31 December 2026:
     everybody who tied with it. This used to return the first row
     holding the highest score and say nothing about a draw, so two rows
     that scored identically were separated by which of them had been
     typed into the table first. That is a coin toss presented as an
     answer, in the one box on this page whose whole claim is that it
     shows you which row it picked and what that row may claim. A draw
     is carried out of here now, so audit() can refuse it and a visitor
     can be told it happened. */

  function rank(raw) {
    var q = norm(raw);
    if (q === ' ') return { top: null, score: 0, tied: [] };
    var topScore = 0, tied = [];
    for (var i = 0; i < ENTRIES.length; i++) {
      var s = score(q, ENTRIES[i]);
      if (s <= 0) continue;
      if (s > topScore) { topScore = s; tied = [ENTRIES[i]]; }
      else if (s === topScore) { tied.push(ENTRIES[i]); }
    }
    return { top: tied.length ? tied[0] : null, score: topScore, tied: tied };
  }

  function best(raw) { return rank(raw).top; }

  /* ---------- numbers, spelled, measured ----------
     Two counts appear inside this file's own prose rather than in a span
     the registry can reach, so they are taken here and spelled with the
     registry's own word list. Until today both were typed into the
     string as "twenty-two": the answers had not been twenty-two since
     this table was written, and the findings stopped being twenty-two on
     6 December 2026 — so the one sentence a stuck visitor reads was
     wrong twice over, in the one place on this page built to tell them
     what it does and does not know.

     The findings are counted off the navigator, which is the same list
     audit() checks reachability against and the same one js/load.js
     publishes from. If the navigator is not there, say so rather than
     guess a number. */

  function findings() {
    return document.querySelectorAll('.rail-list a[data-no]').length;
  }

  function figure(name, value) {
    if (!value) return 'the';
    return (window.__figs && window.__figs.word) ? window.__figs.word(value) : String(value);
  }

  /* One button, for one entry, used by the suggestions above the box and
     by the three offered after a miss — so a question a visitor can
     click is always a question the table owns. */

  function chipFor(entry) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ask-chip';
    b.textContent = entry.q;
    b.addEventListener('click', function () {
      input.value = entry.q;
      ask(entry.q);
      input.focus();
    });
    return b;
  }

  /* ---------- rendering ----------
     The answer is built from the table, so its HTML is ours. The one
     thing that ever comes from the visitor is their own question in the
     no-match case, and that goes in as text, never as markup. */

  function render(entry, asked, alsoTied) {
    out.innerHTML = '';

    var near = null;

    var p = document.createElement('p');
    p.className = 'ask-a';

    var meta = document.createElement('p');
    meta.className = 'ask-meta';

    var chip = document.createElement('span');
    chip.className = 'ask-src';

    if (entry) {
      p.innerHTML = entry.a;
      chip.setAttribute('data-src', entry.src);
      chip.textContent = SRC[entry.src];
      meta.appendChild(chip);

      var link = document.createElement('a');
      link.className = 'ask-link';
      link.href = entry.go[0];
      link.textContent = entry.go[1];
      meta.appendChild(link);
    } else {
      p.appendChild(document.createTextNode('I don’t have that one. '));
      var em = document.createElement('span');
      em.className = 'ask-q';
      em.textContent = '“' + String(asked).trim() + '”';
      p.appendChild(em);
      p.appendChild(document.createTextNode(
        ' matches nothing in the ' + figure('answers', ENTRIES.length) +
        ' answers written on this box, and it has no way to make one up — it is a list of answers somebody wrote down, not a model. The ' +
        figure('findings', findings()) + ' findings below are the long form of the same material.'
      ));
      chip.setAttribute('data-src', 'none');
      chip.textContent = SRC.none;
      meta.appendChild(chip);
      near = nearest(asked);
    }

    out.appendChild(p);
    out.appendChild(meta);

    /* A draw, said out loud. If two rows scored the same, the one above
       was chosen by nothing better than which was written first, and a
       visitor is entitled to know that and to see the other. */
    if (entry && alsoTied && alsoTied.length) {
      var tieHead = document.createElement('p');
      tieHead.className = 'ask-near-head';
      tieHead.textContent = alsoTied.length === 1
        ? 'One other answer scored exactly the same. This one was picked only because it is written first.'
        : alsoTied.length + ' other answers scored exactly the same. This one was picked only because it is written first.';
      out.appendChild(tieHead);

      var tieRow = document.createElement('div');
      tieRow.className = 'ask-near';
      alsoTied.forEach(function (e) { tieRow.appendChild(chipFor(e)); });
      out.appendChild(tieRow);
    }

    /* The way back out of a miss. Buttons, not links: they re-ask the
       box in place, exactly as the suggestions above it do. */
    if (near) {
      var head = document.createElement('p');
      head.className = 'ask-near-head';
      head.textContent = near.close
        ? 'Closest it can answer'
        : 'It can answer these, among ' + figure('answers', ENTRIES.length);
      out.appendChild(head);

      var row = document.createElement('div');
      row.className = 'ask-near';
      near.list.forEach(function (e) { row.appendChild(chipFor(e)); });
      out.appendChild(row);
    }

    /* Re-trigger the fade without a layout thrash of its own. */
    out.classList.remove('is-in');
    void out.offsetWidth;
    out.classList.add('is-in');
  }

  function ask(raw) {
    var text = String(raw == null ? '' : raw);
    if (!text.trim()) {
      out.innerHTML = '';
      var p = document.createElement('p');
      p.className = 'ask-a ask-idle';
      p.textContent = 'Type a question, or pick one of the suggestions.';
      out.appendChild(p);
      return;
    }
    var r = rank(text);
    render(r.top, text, r.tied.length > 1 ? r.tied.slice(1) : null);
  }

  /* ---------- the suggestions ----------
     Six, chosen to show the shape of the table rather than to flatter
     it: four it answers, two it cannot. They are entry ids rather than
     six more strings: the question printed on a suggestion is now the
     entry's own, so a suggestion cannot drift off the answer it opens,
     and there is one list of questions in this file instead of two. */

  var CHIPS = ['where', 'retro', 'skills', 'cooking', 'work', 'contact'];

  function byId(id) {
    for (var i = 0; i < ENTRIES.length; i++) if (ENTRIES[i].id === id) return ENTRIES[i];
    return null;
  }

  CHIPS.forEach(function (id) {
    var entry = byId(id);
    if (entry) chipBox.appendChild(chipFor(entry));
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); ask(input.value); }
  });

  if (goBtn) goBtn.addEventListener('click', function () { ask(input.value); });

  /* The opening state is the honest one: nothing asked, nothing
     answered. */
  ask('');

  if (nojs) nojs.hidden = true;
  rig.hidden = false;

  /* The two counts this page prints about this box in prose, written in
     by the file that owns the table rather than typed into the markup.
     The first had been wrong by four since 6 December 2026. __figs is
     js/load.js, which always runs before this file because it is what
     fetches it. */
  if (window.__figs) {
    window.__figs.publish('answers', ENTRIES.length);
    window.__figs.publish('gaps', ENTRIES.filter(function (e) { return e.src === 'none'; }).length);
  }

  /* Self-reference only, for checking the table from the console: every
     suggestion and every key should resolve to the entry that owns it. */
  function ids(list) {
    return list.map(function (e) { return e.id; }).join(' = ');
  }

  window.__ask = {
    answer: function (q) { var e = best(q); return e ? e.id : null; },

    /* What a question actually scored, and who it scored level with —
       the view that would have shown yesterday's collisions at a
       glance. */
    rank: function (q) {
      var r = rank(q);
      return { top: r.top ? r.top.id : null, score: r.score, tied: r.tied.map(function (e) { return e.id; }) };
    },
    audit: function () {
      var bad = [];
      ENTRIES.forEach(function (entry) {
        entry.keys.forEach(function (k) {
          var r = rank(k[1]);
          if (!r.top || r.top.id !== entry.id) {
            bad.push(k[1] + ' -> ' + (r.top ? r.top.id : 'none') + ' (wanted ' + entry.id + ')');
          } else if (r.tied.length > 1) {
            bad.push('draw: ' + k[1] + ' -> ' + ids(r.tied) + ', separated only by table order');
          }
        });
      });
      /* Every canonical question has to arrive at its own row, or a
         suggestion would hand a visitor somebody else's answer. */
      ENTRIES.forEach(function (entry) {
        var r = rank(entry.q);
        if (!r.top || r.top.id !== entry.id) {
          bad.push('question: ' + entry.q + ' -> ' + (r.top ? r.top.id : 'none') + ' (wanted ' + entry.id + ')');
        } else if (r.tied.length > 1) {
          bad.push('draw: question: ' + entry.q + ' -> ' + ids(r.tied) + ', separated only by table order');
        }
      });

      /* Two rows may not claim the same key phrase, or the same
         question. This is checked directly rather than inferred from
         who wins, because a shared key is only visible above when the
         tie breaks away from its owner — when it breaks towards the
         owner, the other row quietly loses a way in and nothing says
         so. Five shared keys and one shared question were live from 30
         to 31 December 2026: a row added that morning took "how does he
         write", "misquote", "game boy", "nintendo" and "punctuation"
         off three older rows, and claimed another row's question word
         for word. Only the half that broke the wrong way was reported,
         and nothing at all reported the cause. */
      var claimedBy = {};
      ENTRIES.forEach(function (entry) {
        entry.keys.forEach(function (k) {
          var n = norm(k[1]).trim();
          (claimedBy[n] = claimedBy[n] || []).push(entry.id);
        });
      });
      Object.keys(claimedBy).forEach(function (n) {
        if (claimedBy[n].length > 1) {
          bad.push('shared key: "' + n + '" claimed by ' + claimedBy[n].join(', '));
        }
      });

      var askedBy = {};
      ENTRIES.forEach(function (entry) {
        var n = norm(entry.q).trim();
        (askedBy[n] = askedBy[n] || []).push(entry.id);
      });
      Object.keys(askedBy).forEach(function (n) {
        if (askedBy[n].length > 1) {
          bad.push('shared question: "' + n + '" asked by ' + askedBy[n].join(', '));
        }
      });
      CHIPS.forEach(function (id) { if (!byId(id)) bad.push('chip: no entry "' + id + '"'); });

      /* Reachability, against the page's own table of contents rather
         than against a list in here — the same source js/source.js
         checks its map against. Every numbered section in the navigator
         has to be the destination of at least one entry, or there is a
         finding on this page that no question can arrive at. Four of
         them were in exactly that state from 13 November to 5 December
         2026, which is why this check exists. */
      var reached = {};
      ENTRIES.forEach(function (entry) { reached[entry.go[0]] = true; });
      var contents = [].slice.call(document.querySelectorAll('.rail-list a[data-no]'));
      contents.forEach(function (a) {
        var href = a.getAttribute('href');
        if (!reached[href]) {
          bad.push('unreachable: ' + a.getAttribute('data-no') + ' ' + a.getAttribute('data-name') + ' (' + href + ')');
        }
      });
      if (!contents.length) bad.push('no table of contents found: reachability unchecked');

      return bad.length ? bad : 'all ' + ENTRIES.length + ' entries resolve from their own keys with no draw, ' +
        'no two rows share a key or a question, and all ' + contents.length + ' numbered sections are reachable';
    },
    unreachable: function () {
      var reached = {};
      ENTRIES.forEach(function (entry) { reached[entry.go[0]] = true; });
      return [].slice.call(document.querySelectorAll('.rail-list a[data-no]'))
        .filter(function (a) { return !reached[a.getAttribute('href')]; })
        .map(function (a) { return a.getAttribute('data-no') + ' ' + a.getAttribute('data-name'); });
    },
    tally: function () { return tally(); }
  };
})();
