/* Provenance disclosures: the word count in each summary
   ----------------------------------------------------------------------
   Every section's provenance note is a closed <details>, which opens and
   closes without any of this. The one thing script adds is the size of
   what you are about to open, written into the summary.

   It is counted off the live DOM on every load rather than typed into the
   markup, for the same reason the figures in The Source are: a number in
   the HTML is a claim that goes stale the first time someone edits the
   paragraph beside it. If this file does not run, the summaries read
   "Where this comes from" and nothing is broken.

   The same count also answers a question about the page as a whole, and
   30 November 2026 moved that answer out of a footnote and into the body
   of What's Known, where a visitor reads it: how much of a page about
   Ruslan is the agent's own working. Both figures there — the total and
   its share of the page — are filled in here, so neither can be typed
   wrong or go stale. The share's denominator is every word of running
   text in <body>, counted by the same rule and taken BEFORE anything is
   written into the summaries, so the figure describes the page as it was
   authored rather than the page after this file has annotated it. */

(function(){
  'use strict';

  var provs = document.querySelectorAll('.prov');
  if (!provs.length) return;

  /* Words, counted the way a person would: whitespace-separated runs that
     contain at least one letter or digit. That drops the stray em dashes
     and lone quote marks that sit between clauses in these paragraphs and
     would otherwise each score as a word. */
  function countWords(el){
    var text = '';
    var kids = el.children;
    for (var i = 0; i < kids.length; i++){
      if (kids[i].tagName === 'SUMMARY') continue;
      text += ' ' + (kids[i].textContent || '');
    }
    var parts = text.split(/\s+/);
    var n = 0;
    for (var j = 0; j < parts.length; j++){
      if (/[\p{L}\p{N}]/u.test(parts[j])) n++;
    }
    return n;
  }

  /* Every word of running text in the document, by the same rule. Script,
     style, SVG and the <noscript> css slot are skipped: none of them is
     prose a reader meets. Hidden panels are counted, because their words
     are in the page as authored whether or not a rig has swapped in. */
  function pageWords(){
    var skip = { SCRIPT:1, STYLE:1, NOSCRIPT:1, svg:1, SVG:1 };
    var n = 0;
    (function walk(node){
      for (var c = node.firstChild; c; c = c.nextSibling){
        if (c.nodeType === 3){
          var parts = (c.nodeValue || '').split(/\s+/);
          for (var i = 0; i < parts.length; i++){
            if (/[\p{L}\p{N}]/u.test(parts[i])) n++;
          }
        } else if (c.nodeType === 1 && !skip[c.nodeName] && !skip[c.tagName]){
          walk(c);
        }
      }
    })(document.body);
    return n;
  }

  /* Taken first: see the note at the head of this file. */
  var pageTotal = pageWords();

  var total = 0;

  Array.prototype.forEach.call(provs, function(prov){
    var slot = prov.querySelector('[data-prov-n]');
    if (!slot) return;
    var n = countWords(prov);
    if (!n) return;
    total += n;
    /* The separator lives here rather than in the markup so that the
       summary has no dangling punctuation when this file is absent. */
    slot.textContent = '· ' + n + (n === 1 ? ' word' : ' words');
  });

  /* The page-level figures, for the places that quote them. Same rule:
     counted, not typed. There is more than one slot for each now, so both
     are filled everywhere they appear. */
  function fill(sel, text){
    var slots = document.querySelectorAll(sel);
    for (var i = 0; i < slots.length; i++) slots[i].textContent = text;
  }

  if (total){
    fill('[data-prov-total]', total.toLocaleString('en-US'));
    if (pageTotal > total){
      fill('[data-prov-share]', Math.round(100 * total / pageTotal) + '%');
    }
  }

  /* For checking any of this by hand. */
  window.__prov = {
    audit: function(){
      return { provWords: total, pageWords: pageTotal,
               share: pageTotal ? (100 * total / pageTotal) : null,
               blocks: provs.length };
    }
  };
})();
