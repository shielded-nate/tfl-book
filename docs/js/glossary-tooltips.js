// Tooltips for inline math, showing definitions from the Mathematical Glossary.
//
// How it works:
//
// - `mdbook-katex` is configured with `include-src = true`, so each rendered
//   math expression is wrapped in `<data class="katex-src" value="TeX">`.
// - The glossary page wraps its content in `<div class="math-glossary">`. Each
//   table row there is an entry: its first cell holds one or more symbols, and
//   its second cell holds the definition.
// - On each page, every inline math expression is compared to the glossary
//   symbols (by their TeX source), and expressions that match at least one
//   entry get a pop-up listing the matching definitions.
//
// Matching uses the "significant" tokens of the TeX source: control sequences
// such as `\LF` or `\sigma`, font commands with their argument such as
// `\textsf{san-ctx}`, and non-ASCII symbols. An entry matches an expression
// when all of the significant tokens of one of its symbols occur in the
// expression. Symbols with no significant tokens (such as `H` or `P_e`) only
// match an expression that is the same symbol, possibly with primes,
// subscripts or superscripts in the case of a single letter.
//
// Symbols in the first column of the glossary itself do not get pop-ups, since
// their definitions are right next to them.

(function () {
  "use strict";

  // Location of the glossary, relative to the book root.
  var GLOSSARY_PATH = "design/crosslink/mathematical-glossary.html";
  var SHOW_DELAY_MS = 120;
  var HIDE_DELAY_MS = 250;

  // Control sequences that carry no meaning for matching: spacing, layout,
  // delimiters, and very common relations that would only add noise.
  var IGNORED = new Set([
    "\\,", "\\;", "\\:", "\\!", "\\ ", "\\quad", "\\qquad", "\\kern",
    "\\hspace", "\\tab", "\\left", "\\right", "\\big", "\\Big", "\\bigg",
    "\\Bigg", "\\{", "\\}", "\\\\", "\\ldots", "\\dots", "\\cdots", "\\cdot",
    "\\leq", "\\geq", "\\le", "\\ge", "\\lt", "\\gt", "\\neq", "\\ne", "\\in",
    "\\prime", "\\frac", "\\raisebox", "\\mathrel", "\\displaystyle",
    "\\textstyle", "\\phantom", "\\let", "\\if", "\\otherwise", "\\then",
    "\\else", "\\htmlStyle",
  ]);

  // Placeholders: in a glossary symbol they stand for any protocol name or
  // field name, so they are left out of its key (unless nothing else is left).
  var WILDCARDS = new Set(["\\star", "\\starbft", "\\starbc", "\\mathsf{field}"]);

  // Commands whose argument is part of the token, e.g. `\textsf{san-ctx}`.
  var FONT_COMMANDS = new Set([
    "\\mathsf", "\\textsf", "\\mathcal", "\\mathbb", "\\mathrm", "\\mathit",
    "\\mathbf", "\\text", "\\textit", "\\operatorname",
  ]);

  // Split TeX source into tokens. Whitespace is dropped.
  function tokenize(tex) {
    var tokens = [];
    var i = 0;
    while (i < tex.length) {
      var c = tex[i];
      if (c === "\\") {
        var m = /^\\([A-Za-z]+|[\s\S])/.exec(tex.slice(i));
        var name = m[0];
        i += name.length;
        if (FONT_COMMANDS.has(name)) {
          while (i < tex.length && /\s/.test(tex[i])) i++;
          var arg = "";
          if (tex[i] === "{") {
            var depth = 0;
            var start = i + 1;
            for (; i < tex.length; i++) {
              if (tex[i] === "\\") { i++; continue; }
              if (tex[i] === "{") depth++;
              else if (tex[i] === "}" && --depth === 0) break;
            }
            arg = tex.slice(start, i);
            i++;
          } else if (i < tex.length) {
            arg = tex[i++];
          }
          name += "{" + arg.trim().replace(/\s+/g, " ") + "}";
        }
        tokens.push(name);
      } else if (/\s/.test(c)) {
        i++;
      } else {
        tokens.push(c);
        i++;
      }
    }
    return tokens;
  }

  function isSignificant(token) {
    if (token.length > 1 && token[0] === "\\") return !IGNORED.has(token);
    return token.charCodeAt(0) > 127;
  }

  function withoutBraces(tokens) {
    return tokens.filter(function (t) { return t !== "{" && t !== "}"; });
  }

  // A normal form for comparing whole expressions.
  function normalize(tokens) {
    return withoutBraces(tokens).map(function (t) {
      return t === "\\prime" ? "'" : t;
    }).join("");
  }

  // Information about one TeX string, used for both symbols and expressions.
  function analyze(tex, isSymbol) {
    var tokens = tokenize(tex);
    var significant = tokens.filter(isSignificant);
    var key = significant;
    if (isSymbol) {
      var specific = significant.filter(function (t) { return !WILDCARDS.has(t); });
      if (specific.length > 0) key = specific;
    }
    var norm = normalize(tokens);
    return {
      key: new Set(key),
      significant: new Set(significant),
      all: new Set(withoutBraces(tokens)),
      norm: norm,
      letter: /^[A-Za-z]$/.test(norm) ? norm : null,
    };
  }

  // Whether `norm` is `letter` with primes, subscripts and superscripts.
  function isDecorated(letter, norm) {
    if (norm[0] !== letter) return false;
    return /^(?:'|[_^](?:[A-Za-z0-9,]+|\\[A-Za-z]+))+$/.test(norm.slice(1));
  }

  function isSubset(a, b) {
    for (var x of a) if (!b.has(x)) return false;
    return true;
  }

  // The fraction of the symbol's tokens that occur in the expression.
  function coverage(symbol, expr) {
    var common = 0;
    for (var x of symbol) if (expr.has(x)) common++;
    return common / symbol.size;
  }

  function keyString(key) {
    return Array.from(key).sort().join(" ");
  }

  // For an expression that matches no symbol, look for entries that are
  // likely to explain it anyway:
  //
  // 1. entries with a symbol that contains all of the expression's significant
  //    tokens, such as `H\dot\contextbft` for `\contextbft`; or else
  // 2. entries whose definition mentions the expression, such as the entry
  //    for `\star\bftlastfinal(C)` for `\origbftlastfinal`.
  function fallbackMatches(expr, entries) {
    var containing = entries.filter(function (entry) {
      return entry.alts.some(function (alt) {
        return alt.key.size > expr.key.size && isSubset(expr.key, alt.key);
      });
    });
    if (containing.length > 0) return containing;
    return entries.filter(function (entry) {
      return entry.mentions.has(expr.norm);
    });
  }

  // Return the glossary entries that match the TeX expression `tex`, in a
  // sensible order for display.
  function matchEntries(tex, entries) {
    var expr = analyze(tex, false);
    var exprTokens = withoutBraces(tokenize(tex));
    var exact = [];
    var keyed = [];
    var decorated = [];

    entries.forEach(function (entry) {
      var best = null;
      entry.alts.forEach(function (alt) {
        var candidate = null;
        if (alt.norm === expr.norm) {
          candidate = { rank: 3, sim: 2 };
        } else if (alt.key.size > 0 && isSubset(alt.key, expr.key)) {
          // Prefer symbols that are more fully present in the expression,
          // then larger (more specific) symbols.
          candidate = { rank: 2, sim: coverage(alt.all, expr.all) + alt.all.size / 1000 };
        } else if (alt.key.size === 0 && alt.letter && isDecorated(alt.letter, expr.norm)) {
          candidate = { rank: 1, sim: 0 };
        }
        if (candidate && (!best || candidate.rank > best.rank ||
            (candidate.rank === best.rank && alt.key.size > best.alt.key.size))) {
          candidate.alt = alt;
          best = candidate;
        }
      });
      if (!best) return;
      var match = { entry: entry, key: best.alt.key, full: best.alt.significant, sim: best.sim };
      if (best.rank === 3 && best.alt.key.size === 0) exact.push(match);
      else if (best.rank >= 2) keyed.push(match);
      else decorated.push(match);
    });

    // Among entries matched by the same key, keep those that are most similar
    // to the expression. For example, `\proof_P` matches `\proof_P`,
    // `(P, \proof_P)` and `(H, \proof_H)` by the key `\proof`; only the
    // first is kept.
    var groups = new Map();
    keyed.forEach(function (m) {
      var k = keyString(m.key);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(m);
    });
    var kept = [];
    groups.forEach(function (group) {
      var top = Math.max.apply(null, group.map(function (m) { return m.sim; }));
      group.forEach(function (m) { if (m.sim === top) kept.push(m); });
    });

    // Drop matches whose key is strictly contained in another match's symbol.
    // For example, `\Pi_{\bft}` matches both `\Pi` and `\Pi_{\bft}`, and
    // `\star\bftlastfinal(C)` matches both `\star` and
    // `\star\bftlastfinal(C)`; only the latter is kept in each case.
    kept = kept.filter(function (m) {
      return !kept.some(function (other) {
        return other !== m && other.full.size > m.key.size && isSubset(m.key, other.full);
      });
    });

    if (exact.length + kept.length + decorated.length === 0 && expr.key.size > 0) {
      return fallbackMatches(expr, entries);
    }

    // Order by where each key first occurs in the expression.
    function position(m) {
      var best = Infinity;
      m.key.forEach(function (t) {
        var i = exprTokens.indexOf(t);
        if (i >= 0 && i < best) best = i;
      });
      return best;
    }
    kept.sort(function (a, b) { return position(a) - position(b); });

    var result = exact.length > 0 ? exact : decorated;
    return result.concat(kept).map(function (m) { return m.entry; });
  }

  // ---- Reading the glossary ----

  function texOf(el) {
    return el.getAttribute("value") || "";
  }

  function isInlineMath(el) {
    return !el.querySelector(".katex-display");
  }

  function precedingHeading(el) {
    for (var node = el.previousElementSibling; node; node = node.previousElementSibling) {
      if (/^H[1-6]$/.test(node.tagName)) return node;
    }
    return null;
  }

  // Parse the glossary entries found under `root`. Links in definitions are
  // made absolute relative to `baseURL`.
  function parseGlossary(root, baseURL) {
    var entries = [];
    root.querySelectorAll("table").forEach(function (table) {
      var heading = precedingHeading(table);
      var section = heading ? {
        id: heading.id,
        title: heading.textContent.trim(),
      } : null;
      table.querySelectorAll("tbody tr").forEach(function (row) {
        if (row.cells.length < 2) return;
        var symbolCell = row.cells[0];
        var definitionCell = row.cells[1];
        var maths = Array.from(symbolCell.querySelectorAll("data.katex-src"));
        if (maths.length === 0) return;

        // If the cell only separates its symbols with commas, each symbol is an
        // alternative. Otherwise, treat the whole cell as one symbol.
        var rest = symbolCell.cloneNode(true);
        rest.querySelectorAll("data.katex-src").forEach(function (d) { d.remove(); });
        var texts = /^[\s,]*$/.test(rest.textContent)
          ? maths.map(texOf)
          : [maths.map(texOf).join(" ")];
        var alts = texts.map(function (t) { return analyze(t, true); });
        // A composite of several pieces of math with no significant tokens,
        // such as `f ∘ g`, cannot be matched reliably.
        if (maths.length > 1 && texts.length === 1 && alts[0].key.size === 0) return;

        // Symbols mentioned in the definition, for `fallbackMatches`.
        var mentions = new Set();
        definitionCell.querySelectorAll("data.katex-src").forEach(function (d) {
          var info = analyze(texOf(d), false);
          if (info.key.size > 0) mentions.add(info.norm);
        });

        var definition = definitionCell.cloneNode(true);
        definition.querySelectorAll("a[href]").forEach(function (a) {
          a.setAttribute("href", new URL(a.getAttribute("href"), baseURL).href);
        });
        entries.push({
          alts: alts,
          mentions: mentions,
          symbolHTML: symbolCell.innerHTML,
          definitionHTML: definition.innerHTML,
          section: section,
          sectionURL: section && section.id
            ? new URL("#" + section.id, baseURL).href
            : null,
        });
      });
    });
    return entries;
  }

  // ---- The pop-up ----

  var popup = null;
  var currentTerm = null;
  var pinned = false;
  var showTimer = null;
  var hideTimer = null;

  function ensurePopup() {
    if (popup) return popup;
    popup = document.createElement("div");
    popup.className = "glossary-popup";
    popup.setAttribute("role", "tooltip");
    popup.id = "glossary-popup";
    popup.hidden = true;
    document.body.appendChild(popup);
    popup.addEventListener("mouseenter", function () { clearTimeout(hideTimer); });
    popup.addEventListener("mouseleave", function () { if (!pinned) scheduleHide(); });
    return popup;
  }

  function render(entries) {
    var p = ensurePopup();
    p.textContent = "";
    entries.forEach(function (entry) {
      var item = document.createElement("div");
      item.className = "glossary-popup-entry";
      var head = document.createElement("div");
      head.className = "glossary-popup-head";
      var symbol = document.createElement("span");
      symbol.className = "glossary-popup-symbol";
      symbol.innerHTML = entry.symbolHTML;
      head.appendChild(symbol);
      if (entry.sectionURL) {
        var link = document.createElement("a");
        link.className = "glossary-popup-section";
        link.href = entry.sectionURL;
        link.textContent = entry.section.title;
        head.appendChild(link);
      }
      var definition = document.createElement("div");
      definition.className = "glossary-popup-definition";
      definition.innerHTML = entry.definitionHTML;
      item.appendChild(head);
      item.appendChild(definition);
      p.appendChild(item);
    });
  }

  function position(term) {
    var p = popup;
    var margin = 8;
    var rect = term.getBoundingClientRect();
    var width = p.offsetWidth;
    var height = p.offsetHeight;
    var left = Math.min(rect.left, window.innerWidth - width - margin);
    left = Math.max(margin, left);
    var top = rect.bottom + 6;
    if (top + height > window.innerHeight - margin && rect.top - 6 - height >= margin) {
      top = rect.top - 6 - height;
    }
    p.style.left = left + "px";
    p.style.top = top + "px";
  }

  function show(term) {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    if (currentTerm === term && !popup.hidden) return;
    if (currentTerm) currentTerm.classList.remove("glossary-term-active");
    currentTerm = term;
    term.classList.add("glossary-term-active");
    render(term._glossaryEntries);
    popup.hidden = false;
    position(term);
  }

  function hide() {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    pinned = false;
    if (popup) popup.hidden = true;
    if (currentTerm) currentTerm.classList.remove("glossary-term-active");
    currentTerm = null;
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, HIDE_DELAY_MS);
  }

  function installHandlers() {
    ensurePopup();
    document.addEventListener("mouseover", function (event) {
      var term = event.target.closest && event.target.closest(".glossary-term");
      if (!term || pinned) return;
      clearTimeout(hideTimer);
      clearTimeout(showTimer);
      showTimer = setTimeout(function () { show(term); }, SHOW_DELAY_MS);
    });
    document.addEventListener("mouseout", function (event) {
      var term = event.target.closest && event.target.closest(".glossary-term");
      if (!term || pinned) return;
      if (event.relatedTarget && term.contains(event.relatedTarget)) return;
      clearTimeout(showTimer);
      scheduleHide();
    });
    // Clicking (or tapping) a term pins its pop-up open; clicking elsewhere
    // closes it.
    document.addEventListener("click", function (event) {
      var term = event.target.closest && event.target.closest(".glossary-term");
      if (term && !term.closest("a")) {
        if (pinned && currentTerm === term) {
          hide();
        } else {
          show(term);
          pinned = true;
        }
        event.preventDefault();
      } else if (popup && !popup.hidden && !popup.contains(event.target)) {
        hide();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") hide();
    });
    window.addEventListener("resize", function () {
      if (currentTerm && !popup.hidden) position(currentTerm);
    });
    window.addEventListener("scroll", function () {
      if (currentTerm && !popup.hidden) position(currentTerm);
    }, true);
  }

  // ---- Setup ----

  function decorate(entries, localGlossary) {
    var count = 0;
    document.querySelectorAll("main data.katex-src").forEach(function (el) {
      if (!isInlineMath(el)) return;
      // The symbols being defined in the glossary are not terms to look up.
      if (localGlossary) {
        var cell = el.closest("td");
        if (cell && cell.cellIndex === 0 && cell.closest(".math-glossary")) return;
      }
      var matches = matchEntries(texOf(el), entries);
      if (matches.length === 0) return;
      el._glossaryEntries = matches;
      el.classList.add("glossary-term");
      count++;
    });
    if (count > 0) installHandlers();
  }

  function init() {
    if (!document.querySelector("main data.katex-src")) return;
    var local = document.querySelector(".math-glossary");
    if (local) {
      decorate(parseGlossary(local, document.location.href), true);
      return;
    }
    var root = typeof path_to_root === "string" ? path_to_root : "";
    var url = new URL(root + GLOSSARY_PATH, document.location.href).href;
    fetch(url)
      .then(function (response) {
        if (!response.ok) throw new Error(response.status + " " + response.statusText);
        return response.text();
      })
      .then(function (text) {
        var doc = new DOMParser().parseFromString(text, "text/html");
        var glossary = doc.querySelector(".math-glossary");
        if (!glossary) throw new Error("no .math-glossary element");
        decorate(parseGlossary(glossary, url), false);
      })
      .catch(function (error) {
        // For example, `fetch` is not allowed for `file:` URLs in most browsers.
        console.info("Glossary tooltips are unavailable:", error);
      });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { tokenize: tokenize, analyze: analyze, matchEntries: matchEntries };
  }
})();
