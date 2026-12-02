/* The Seam — the two words his bio and his skills list have in common
   ----------------------------------------------------------------------
   Added 2026-12-02. Scoped entirely to #seam.

   There are two things Ruslan has written about himself on his own page
   and they sit side by side in About: a paragraph of fifty-three words
   about where he lives and what he does with his evenings, and a list of
   six skills — sixteen words — about what he does for a living. Nothing
   on this page had ever held one against the other.

   Lowercase both and intersect them and the whole overlap is two words:
   "ai" and "learning". The first is barely a coincidence — AI is the one
   subject in his paragraph he calls an interest, and it is in two of the
   six skills. The second is the finding: in the list, learning is what a
   machine does to data; in his sentence it is what he is doing to a
   kitchen he has not blown up yet.

   Nothing here is typed. The two word lists are read at load out of the
   <p> and the six <li> in #about; the sentence each shared word is shown
   inside is read out of the clause spans in #source, which are his
   paragraph divided seven ways; the "nothing in common with his replies"
   line is read out of the transcripts in #post. So this section keeps no
   copy of his writing, and if he rewrites either list the panel follows
   him on the next load rather than going stale.

   And it is guarded. The heading of the section names the two words, so
   the panel renders only if the overlap really does come out as exactly
   those two. If it ever does not, the rig stays hidden, the static
   paragraph above it stands, and window.__seam.problems says why.

   Keyboard: the two shared words are <button>s with aria-pressed, in a
   labelled group. Nothing animates except a 160ms fade on the context
   swap, which prefers-reduced-motion turns off in css/seam.css. */
(function () {
  'use strict';

  var root = document.getElementById('seam');
  if (!root) return;

  var rig = root.querySelector('[data-sm-rig]');
  var picks = root.querySelector('[data-sm-picks]');
  var ctx = root.querySelector('[data-sm-ctx]');
  var status = root.querySelector('[data-sm-status]');
  var nojs = root.querySelector('.sm-nojs');
  if (!rig || !picks || !ctx) return;

  /* ---------- his two lists, and the two places they are quoted ---------- */

  var bioEl = document.querySelector('#about [data-fd-bio]');
  var skillEls = [].slice.call(document.querySelectorAll('#about .skills-list li'));
  var clauseEls = [].slice.call(document.querySelectorAll('#source [data-src-text] .src-clause'));
  var replyEls = [].slice.call(document.querySelectorAll('#post [data-po-said]'));

  var problems = [];
  if (!bioEl) problems.push('his paragraph is not in #about: nothing to compare');
  if (!skillEls.length) problems.push('his skills list is not in #about: nothing to compare');

  /* The word rule is The Source's, so the fifty-three here is the
     fifty-three there: a run of letters or digits that may carry internal
     apostrophes, hyphens or dots. "Full-stack" is one word, "AI/LLM" is
     two, his eleven pictographs are none, and the ampersand in "Fair &
     ethical" is not the word "and". */
  var WORD = /[0-9A-Za-z][0-9A-Za-z'’.\-]*/g;

  function words(str) { return String(str || '').match(WORD) || []; }

  /* Compared by lowercasing and nothing else — no stemming, so "learning"
     and "learn" would not match. Trailing and leading punctuation the
     word rule allows inside a word is trimmed off the key so that a word
     ending a sentence is the same word as one that does not. */
  function key(w) { return w.toLowerCase().replace(/^[.'’\-]+|[.'’\-]+$/g, ''); }

  function keysOf(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var k = key(list[i]);
      if (k) out.push(k);
    }
    return out;
  }

  function uniq(list) {
    var seen = {}, out = [];
    list.forEach(function (k) { if (!seen[k]) { seen[k] = true; out.push(k); } });
    return out;
  }

  var bioWords = words(bioEl && bioEl.textContent);
  var skillWords = [];
  skillEls.forEach(function (li) { skillWords = skillWords.concat(words(li.textContent)); });
  var replyWords = [];
  replyEls.forEach(function (el) { replyWords = replyWords.concat(words(el.textContent)); });

  var bioKeys = keysOf(bioWords);
  var skillKeys = keysOf(skillWords);
  var replyKeys = keysOf(replyWords);

  var inSkills = {};
  skillKeys.forEach(function (k) { inSkills[k] = true; });

  /* Ordered by where the word first appears in his paragraph, so the rig
     reads in his order and not alphabetically. */
  var shared = uniq(bioKeys).filter(function (k) { return inSkills[k]; });
  var sharedReplies = uniq(replyKeys).filter(function (k) { return inSkills[k]; });

  /* The claim the markup makes. Not a measurement — the measurement is
     `shared` — but the heading above names these two, so if the lists
     ever stop producing them the honest move is to show nothing. */
  var CLAIM = ['ai', 'learning'];
  var holds = shared.length === CLAIM.length && shared.every(function (k, i) { return k === CLAIM[i]; });
  if (!holds) {
    problems.push('the overlap is now [' + shared.join(', ') + '] and the section claims [' +
      CLAIM.join(', ') + ']: panel withheld');
  }

  /* ---------- marking a word inside a sentence of his ----------
     Built out of text nodes and <mark>, never innerHTML, because the
     string going in is his writing read off the page. */

  function escapeRx(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function markInto(el, text, word) {
    var rx = new RegExp('\\b' + escapeRx(word) + '\\b', 'gi');
    var at = 0, m, hits = 0;
    while ((m = rx.exec(text)) !== null) {
      if (m.index > at) el.appendChild(document.createTextNode(text.slice(at, m.index)));
      var mk = document.createElement('mark');
      mk.className = 'sm-mark';
      mk.textContent = m[0];
      el.appendChild(mk);
      at = m.index + m[0].length;
      hits++;
      if (m[0].length === 0) break;
    }
    if (at < text.length) el.appendChild(document.createTextNode(text.slice(at)));
    return hits;
  }

  function has(text, word) {
    return new RegExp('\\b' + escapeRx(word) + '\\b', 'i').test(text);
  }

  /* ---------- the two sides, as chips ---------- */

  function cloud(which, keys) {
    var ul = root.querySelector('[data-sm-cloud="' + which + '"]');
    if (!ul) return;
    ul.textContent = '';
    keys.forEach(function (k) {
      var li = document.createElement('li');
      li.className = 'sm-chip';
      if (inBoth(k)) li.className += ' sm-chip-on';
      li.setAttribute('data-sm-word', k);
      li.textContent = k;
      ul.appendChild(li);
    });
  }

  function inBoth(k) { return shared.indexOf(k) !== -1; }

  function put(which, text) {
    var el = root.querySelector('[data-sm-n="' + which + '"]');
    if (el) el.textContent = text;
  }

  /* ---------- the context cards ---------- */

  function show(word) {
    ctx.textContent = '';

    var card = document.createElement('div');
    card.className = 'sm-card';

    var head = document.createElement('p');
    head.className = 'sm-card-head';
    head.setAttribute('data-chrome', '');
    head.textContent = 'In his skills list';
    card.appendChild(head);

    skillEls.forEach(function (li) {
      var t = li.textContent.replace(/\s+/g, ' ').trim();
      if (!has(t, word)) return;
      var p = document.createElement('p');
      p.className = 'sm-quote';
      p.setAttribute('data-from', 'site');
      p.setAttribute('data-dup', '');
      markInto(p, t, word);
      card.appendChild(p);
    });

    var card2 = document.createElement('div');
    card2.className = 'sm-card';

    var head2 = document.createElement('p');
    head2.className = 'sm-card-head';
    head2.setAttribute('data-chrome', '');
    head2.textContent = 'In his paragraph';
    card2.appendChild(head2);

    /* His paragraph divided into clauses is #source's division of it, and
       his. With that section gone the whole paragraph is the fallback —
       longer, still his, still correct. */
    var pool = clauseEls.length ? clauseEls : (bioEl ? [bioEl] : []);
    pool.forEach(function (el) {
      var t = el.textContent.replace(/\s+/g, ' ').trim();
      if (!has(t, word)) return;
      var p = document.createElement('p');
      p.className = 'sm-quote';
      p.setAttribute('data-from', 'site');
      p.setAttribute('data-dup', '');
      markInto(p, t, word);
      card2.appendChild(p);
    });

    ctx.appendChild(card);
    ctx.appendChild(card2);

    /* Re-trigger the fade without a reflow read. */
    ctx.classList.remove('sm-ctx-in');
    void ctx.offsetWidth;
    ctx.classList.add('sm-ctx-in');

    [].slice.call(picks.querySelectorAll('[data-sm-pick]')).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-sm-pick') === word));
    });

    [].slice.call(root.querySelectorAll('[data-sm-word]')).forEach(function (chip) {
      if (chip.getAttribute('data-sm-word') === word) chip.setAttribute('data-sm-now', '');
      else chip.removeAttribute('data-sm-now');
    });

    if (status) {
      status.textContent = '“' + word + '” — ' +
        bioKeys.filter(function (k) { return k === word; }).length + ' time in his paragraph, ' +
        skillKeys.filter(function (k) { return k === word; }).length + ' in his skills list.';
    }
  }

  /* ---------- render ---------- */

  if (problems.length) {
    window.__seam = api();
    return;
  }

  put('bio', bioWords.length + ' words, ' + uniq(bioKeys).length + ' of them different');
  put('skills', skillWords.length + ' words, ' + uniq(skillKeys).length + ' of them different');

  cloud('bio', uniq(bioKeys));
  cloud('skills', uniq(skillKeys));

  shared.forEach(function (k) {
    var b = document.createElement('button');
    b.className = 'panel-btn sm-pick';
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('data-sm-pick', k);
    var dot = document.createElement('span');
    dot.className = 'panel-dot';
    dot.setAttribute('aria-hidden', 'true');
    b.appendChild(dot);
    var lab = document.createElement('span');
    lab.textContent = k;
    b.appendChild(lab);
    b.addEventListener('click', function () { show(k); });
    picks.appendChild(b);
  });

  /* The replies line, where the answer is none and the markup says so. */
  var mail = root.querySelector('[data-sm-mail]');
  if (mail) {
    mail.textContent = sharedReplies.length === 0 ? 'not one word' :
      (sharedReplies.length === 1 ? 'one word' : sharedReplies.length + ' words');
  }

  rig.hidden = false;
  if (nojs && nojs.parentNode) nojs.parentNode.removeChild(nojs);
  show(shared[0]);

  function api() {
    return {
      problems: problems,
      words: function () {
        return {
          bio: { words: bioWords.length, unique: uniq(bioKeys).length, list: uniq(bioKeys) },
          skills: { words: skillWords.length, unique: uniq(skillKeys).length, list: uniq(skillKeys) },
          replies: { words: replyWords.length, unique: uniq(replyKeys).length }
        };
      },
      shared: function () { return shared.slice(); },
      sharedWithReplies: function () { return sharedReplies.slice(); },
      audit: function () {
        var w = this.words();
        var lines = [
          'his paragraph: ' + w.bio.words + ' words, ' + w.bio.unique + ' different',
          'his skills list: ' + w.skills.words + ' words, ' + w.skills.unique + ' different',
          'his two replies: ' + w.replies.words + ' words, ' + w.replies.unique + ' different',
          'paragraph ∩ skills: [' + shared.join(', ') + ']',
          'replies ∩ skills: [' + sharedReplies.join(', ') + ']',
          'claim in the markup: [' + CLAIM.join(', ') + ']',
          'claim holds: ' + holds,
          'problems: ' + (problems.length ? problems.join(' | ') : 'none')
        ];
        return lines.join('\n');
      }
    };
  }

  window.__seam = api();
}());
