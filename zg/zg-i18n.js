/*! Copyright © 2026 Zone Group. All rights reserved.
    No copying, modification or reuse without written permission. See LICENSE. */
/*! ==================================================================
   ZONE GROUP · zg-i18n.js — shared language engine (SQ / EN)  v1.1
   ------------------------------------------------------------------
   This file is IDENTICAL in every ZONE GROUP repository. Do not edit
   it for one site only; the wording of each site lives in that site's
   own dictionary, i18n/en.js.

   What it does
   · Albanian (sq) is the default and is shown exactly as written in
     the HTML and content files. Nothing is processed in Albanian.
   · The visitor's choice is remembered in three places, so it
     survives refreshes, new visits and moves between Zone Group sites:
       1. the address:  ?lang=en   (wins over everything else)
       2. a cookie on .zonegroup-ks.com, shared by every subdomain
       3. localStorage, for this site only (fallback)
   · Every link to another Zone Group website carries ?lang=xx, so the
     language is preserved even where cookies are blocked.
   · In English, the page is translated in the browser from the site's
     dictionary (no external service): text, attributes, titles, meta
     tags, structured data, images with text, and anything the page's
     scripts add later.
   · Changing the language reloads the page in the new language and
     returns the visitor to the same scroll position.

   Public API — window.ZGI18N
     lang                 current language: "sq" | "en"
     t(text)              Albanian text -> current language
     add(pack)            register a dictionary (see i18n/en.js)
     localizeData(obj, o) translate a content object in place (EN only)
     set(lang)            switch language (persists, reloads)
     link(url, lang)      add ?lang= to a Zone Group URL
     switcher(opts)       build an SQ / EN switch element

   v1.1 · A dictionary may list "attributes": English that applies only
   inside one attribute. A form hint can repeat its label's Albanian
   words yet need other English: the label "Emri dhe mbiemri" reads
   "Full name", its placeholder reads "First and last name".
   ================================================================== */
(function (w, d) {
  "use strict";
  if (w.ZGI18N) return;

  var ROOT = "zonegroup-ks.com";       /* every Zone Group site lives here */
  var LANGS = ["sq", "en"];
  var DEF = "sq";
  var KEY = "zg_lang";
  var PARAM = "lang";
  var YEAR = 31536000;

  var loc = w.location;
  var root = d.documentElement;

  /* ---------------------------------------------------------------
     1. Which language?
     --------------------------------------------------------------- */
  function valid(v) {
    v = String(v || "").toLowerCase().slice(0, 2);
    return LANGS.indexOf(v) > -1 ? v : null;
  }
  function readParam() {
    var m = /[?&]lang=([a-zA-Z]{2})(?:[&#]|$)/.exec(loc.search);
    return m ? valid(m[1]) : null;
  }
  function readCookie() {
    var m = /(?:^|;\s*)zg_lang=([a-zA-Z]{2})/.exec(d.cookie || "");
    return m ? valid(m[1]) : null;
  }
  function readStore() {
    try { return valid(w.localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function isGroupHost(host) {
    host = String(host || "").toLowerCase();
    return host === ROOT || host.slice(-(ROOT.length + 1)) === "." + ROOT;
  }
  function persist(l) {
    try { w.localStorage.setItem(KEY, l); } catch (e) { /* private mode */ }
    var c = KEY + "=" + l + "; path=/; max-age=" + YEAR + "; SameSite=Lax";
    if (isGroupHost(loc.hostname)) c += "; domain=" + ROOT;
    if (loc.protocol === "https:") c += "; Secure";
    try { d.cookie = c; } catch (e) { /* cookies disabled */ }
  }

  var pParam = readParam(), pCookie = readCookie(), pStore = readStore();
  var lang = pParam || pCookie || pStore || DEF;
  /* Keep cookie and storage in step once a choice exists. A visitor
     who never chose stays cookie-free and sees Albanian. */
  if (pParam || pCookie || pStore) {
    if (pCookie !== lang || pStore !== lang) persist(lang);
  }
  var EN = lang !== DEF;

  /* ---------------------------------------------------------------
     2. Addresses
     --------------------------------------------------------------- */
  function setParam(href, l, keepDefault) {
    var u;
    try { u = new URL(href, loc.href); } catch (e) { return href; }
    if (l === DEF && !keepDefault) u.searchParams.delete(PARAM);
    else u.searchParams.set(PARAM, l);
    var s = u.toString();
    /* URL() leaves a bare "?" behind when the last parameter goes */
    return s.replace(/\?(#|$)/, "$1");
  }
  function pageUrl(l) { return setParam(loc.href, l, false); }

  /* The address always says which language is on screen:
     English -> ?lang=en, Albanian -> clean address (canonical). */
  try {
    var want = pageUrl(lang);
    if (want !== loc.href && w.history && w.history.replaceState) {
      w.history.replaceState(w.history.state, "", want);
    }
  } catch (e) { /* file:// or sandboxed frame */ }

  root.setAttribute("lang", lang);
  root.className += " zg-lang-" + lang;

  /* While English is being applied the page is held invisible for a
     moment, so Albanian never flashes. Released at DOMContentLoaded,
     with a safety net in case anything fails. */
  if (EN) {
    root.className += " zg-i18n-pending";
    var hold = d.createElement("style");
    hold.setAttribute("data-zg", "hold");
    hold.textContent = "html.zg-i18n-pending body{visibility:hidden!important}";
    (d.head || root).appendChild(hold);
    setTimeout(release, 3000);
  }
  function release() {
    root.className = root.className.replace(/\s*zg-i18n-pending/g, "");
  }

  /* ---------------------------------------------------------------
     3. Dictionary
     --------------------------------------------------------------- */
  var STR = Object.create(null);   /* exact text            */
  var BLK = Object.create(null);   /* whole element (HTML)  */
  var nBLK = 0;
  var PAT = [];                    /* [RegExp, replacement] */
  var AST = Object.create(null);   /* image swaps           */
  var ATR = Object.create(null);   /* exact text, per attribute name */

  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function add(pack) {
    if (!pack) return;
    var k, s = pack.strings || {}, b = pack.html || {}, a = pack.assets || {};
    var at = pack.attributes || {};
    for (k in s) if (own(s, k)) STR[norm(k)] = s[k];
    for (k in b) if (own(b, k)) { BLK[norm(k)] = b[k]; nBLK++; }
    for (k in a) if (own(a, k)) AST[k] = a[k];
    for (var an in at) {
      if (!own(at, an) || !at[an]) continue;
      var m = ATR[an] || (ATR[an] = Object.create(null));
      for (k in at[an]) if (own(at[an], k)) m[norm(k)] = at[an][k];
    }
    var p = pack.patterns || [];
    for (var i = 0; i < p.length; i++) {
      PAT.push([p[i][0] instanceof RegExp ? p[i][0] : new RegExp(p[i][0]), p[i][1]]);
    }
  }

  var LETTER = /[A-Za-zÀ-ɏ]/;

  /* Returns the translation, or null when there is none. Leading and
     trailing spaces are kept so inline text still joins correctly. */
  function lookup(s) {
    if (typeof s !== "string" || !s) return null;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    var core = norm(m[2]);
    if (!core || !LETTER.test(core)) return null;
    var v = STR[core];
    if (v == null) {
      for (var i = 0; i < PAT.length; i++) {
        var re = PAT[i][0], rep = PAT[i][1];
        re.lastIndex = 0;
        var mm = re.exec(core);
        if (!mm) continue;
        re.lastIndex = 0;
        if (typeof rep === "function") v = core.replace(re, rep);
        /* "$1" inserts a captured part as it is, "$T1" inserts it translated */
        else v = String(rep).replace(/\$(T?)(\d)/g, function (_, tr, n) {
          var g = mm[+n] == null ? "" : mm[+n];
          if (!tr) return g;
          var x = STR[norm(g)];
          return x == null ? g : x;
        });
        break;
      }
    }
    if (v == null || v === core) return null;
    return m[1] + v + m[3];
  }

  function t(s) {
    if (!EN) return s;
    var r = lookup(s);
    return r == null ? s : r;
  }

  /* Content objects (content.js and similar) are translated in place,
     before the page builds itself from them. Keys that are identifiers,
     not text, are never touched. Per site:
       ZGI18N.localizeData(window.DATA, { skip: ["code"], allow: ["type"] })
     skip = more identifier keys; allow = keys from the list below that
     hold visible text in that site's data. */
  var SKIP_KEYS = {
    id: 1, key: 1, slug: 1, icon: 1, group: 1, cat: 1, type: 1, kind: 1,
    href: 1, url: 1, link: 1, color: 1, colour: 1, accent: 1, tone: 1, theme: 1,
    CALL_PHONE: 1, WHATSAPP: 1, EMAIL: 1, DISPLAY_PHONE: 1
  };
  function localizeData(obj, opts) {
    if (typeof obj === "string") obj = w[obj];
    if (!EN || !obj || typeof obj !== "object") return obj;
    var skip = {}, k, extra = (opts && opts.skip) || [];
    for (k in SKIP_KEYS) skip[k] = 1;
    for (var i = 0; i < extra.length; i++) skip[extra[i]] = 1;
    extra = (opts && opts.allow) || [];          /* keys that hold visible text here */
    for (i = 0; i < extra.length; i++) delete skip[extra[i]];
    var seen = [];
    (function walk(o) {
      if (!o || typeof o !== "object" || seen.indexOf(o) > -1) return;
      seen.push(o);
      for (var key in o) {
        if (!own(o, key)) continue;
        var v = o[key];
        if (typeof v === "string") {
          if (skip[key] && !Array.isArray(o)) continue;
          if (own(AST, v)) { o[key] = AST[v]; continue; }
          var r = lookup(v);
          if (r != null) o[key] = r;
        } else if (v && typeof v === "object") {
          if (skip[key] && !Array.isArray(o)) continue;
          walk(v);
        }
      }
    })(obj);
    return obj;
  }

  /* ---------------------------------------------------------------
     4. Translating the page (English only)
     --------------------------------------------------------------- */
  var ATTRS = ["placeholder", "aria-label", "title", "alt", "data-label",
    "aria-description", "aria-roledescription", "aria-valuetext", "label",
    "data-title", "data-text", "data-tooltip"];
  var SKIP_TAG = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1 };
  var INLINE = /^(A|ABBR|B|BR|CODE|EM|I|KBD|MARK|Q|S|SMALL|SPAN|STRONG|SUB|SUP|U|WBR|TIME)$/;

  function skipped(el) {
    return SKIP_TAG[el.nodeName] === 1 ||
      el.getAttribute("translate") === "no" ||
      el.hasAttribute("data-zg-skip");
  }
  function insideSkipped(node) {
    for (var n = node.parentNode; n && n.nodeType === 1; n = n.parentNode) {
      if (skipped(n)) return true;
    }
    return false;
  }

  function doText(node) {
    var v = node.nodeValue;
    if (!v || node.__zg === v) return;
    /* what a visitor typed (or a textarea's default) is never touched */
    if (node.parentNode && node.parentNode.nodeName === "TEXTAREA") return;
    var r = lookup(v);
    if (r != null) { node.__zg = r; node.nodeValue = r; }
  }

  function doAttr(el, name) {
    if (name === "src") {
      var src = el.getAttribute("src");
      if (src && own(AST, src)) el.setAttribute("src", AST[src]);
      return;
    }
    if (name === "value") {
      if (!(el.nodeName === "INPUT" && /^(button|submit|reset)$/i.test(el.type))) return;
    }
    var v = el.getAttribute(name);
    if (!v) return;
    var r = lookupAttr(name, v);
    if (r == null) r = lookup(v);
    if (r != null) el.setAttribute(name, r);
  }

  /* English listed for this attribute only (pack.attributes) wins over
     the general dictionary. Exact text only; spaces around it are kept. */
  function lookupAttr(name, s) {
    var m = ATR[name];
    if (!m) return null;
    var x = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    var v = m[norm(x[2])];
    if (v == null || v === x[2]) return null;
    return x[1] + v + x[3];
  }

  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      if (el.hasAttribute(ATTRS[i])) doAttr(el, ATTRS[i]);
    }
    if (el.nodeName === "IMG" || el.nodeName === "SOURCE") doAttr(el, "src");
    if (el.nodeName === "INPUT") doAttr(el, "value");
  }

  /* An element whose text runs through inline tags (a sentence with a
     <b> or <em> in it) can be translated as a whole, so the English
     word order is free. Only used for entries in pack.html. */
  function doBlock(el) {
    if (!nBLK) return false;
    var has = false;
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 1) {
        if (!INLINE.test(n.nodeName) || n.id) return false;
        has = true;
      }
    }
    if (!has) return false;
    var key = norm(el.textContent);
    if (!own(BLK, key)) return false;
    el.innerHTML = BLK[key];
    return true;
  }

  function translate(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      if (!insideSkipped(node)) doText(node);
      return;
    }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    if (node.nodeType === 1 && (skipped(node) || insideSkipped(node))) return;

    var tw = d.createTreeWalker(node, 5 /* elements + text */, {
      acceptNode: function (n) {
        return n.nodeType === 1 && skipped(n) ? 2 /* reject subtree */ : 1;
      }
    });
    var n = node.nodeType === 1 ? node : tw.nextNode();
    while (n) {
      if (n.nodeType === 3) doText(n);
      else { doAttrs(n); doBlock(n); }
      n = tw.nextNode();
    }
  }

  function doHead() {
    var title = d.querySelector("title");
    if (title) { var r = lookup(title.textContent); if (r != null) d.title = norm(r); }

    var metas = d.querySelectorAll('meta[name="description"],meta[property^="og:"],meta[name^="twitter:"]');
    for (var i = 0; i < metas.length; i++) {
      var m = metas[i], p = m.getAttribute("property") || "";
      if (p === "og:locale") { m.setAttribute("content", "en_US"); continue; }
      if (p === "og:url") { m.setAttribute("content", setParam(m.getAttribute("content"), lang)); continue; }
      var c = lookup(m.getAttribute("content") || "");
      if (c != null) m.setAttribute("content", c);
    }
    var can = d.querySelector('link[rel="canonical"]');
    if (can) can.setAttribute("href", setParam(can.getAttribute("href"), lang));

    var lds = d.querySelectorAll('script[type="application/ld+json"]');
    for (var j = 0; j < lds.length; j++) {
      try {
        var data = JSON.parse(lds[j].textContent);
        localizeData(data, { skip: ["@type", "@context", "telephone", "addressCountry"] });
        if (data && typeof data === "object" && data.url) data.url = setParam(data.url, lang);
        lds[j].textContent = JSON.stringify(data);
      } catch (e) { /* leave it as it is */ }
    }
  }

  var observer = null;
  function watch() {
    if (observer || !w.MutationObserver) return;
    observer = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === "childList") {
          for (var j = 0; j < r.addedNodes.length; j++) {
            translate(r.addedNodes[j]);
            decorateIn(r.addedNodes[j]);
          }
        } else if (r.type === "characterData") {
          if (!insideSkipped(r.target)) doText(r.target);
        } else if (r.type === "attributes") {
          if (r.attributeName === "href") { decorate(r.target); continue; }
          if (!insideSkipped(r.target) && !skipped(r.target)) doAttr(r.target, r.attributeName);
        }
      }
    });
    observer.observe(root, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ATTRS.concat(["src", "value", "href"])
    });
  }

  /* ---------------------------------------------------------------
     5. Links to other Zone Group websites carry the language
     --------------------------------------------------------------- */
  function groupLink(a) {
    if (!a || !a.getAttribute) return null;
    var h = a.getAttribute("href");
    if (!h || /^(#|mailto:|tel:|javascript:|sms:|whatsapp:)/i.test(h)) return null;
    var u;
    try { u = new URL(h, loc.href); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol) || !isGroupHost(u.hostname)) return null;
    if (u.hostname === loc.hostname) return null;   /* same site: no need */
    return u;
  }
  function decorate(a, force) {
    if (a.hasAttribute && a.hasAttribute("data-zg-lang")) return;
    var u = groupLink(a);
    if (!u) return;
    if (!EN && !force) return;   /* Albanian keeps clean links until used */
    var next = setParam(u.toString(), lang, true);
    if (a.getAttribute("href") !== next) a.setAttribute("href", next);
  }
  function decorateIn(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.nodeName === "A") decorate(node);
    var as = node.querySelectorAll ? node.querySelectorAll("a[href]") : [];
    for (var i = 0; i < as.length; i++) decorate(as[i]);
  }
  /* ... and the language is added the moment a link is used, whichever
     way it is opened (click, keyboard, middle click, new tab menu). */
  function onUse(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a) decorate(a, true);
  }
  ["mousedown", "touchstart", "click", "auxclick", "contextmenu", "keydown"].forEach(function (type) {
    d.addEventListener(type, onUse, { capture: true, passive: true });
  });

  /* ---------------------------------------------------------------
     6. Switching
     --------------------------------------------------------------- */
  function set(l) {
    l = valid(l);
    if (!l) return;
    persist(l);
    if (l === lang) return;
    try {
      w.sessionStorage.setItem("zg_scroll", JSON.stringify({
        p: loc.pathname, y: w.pageYOffset || root.scrollTop || 0
      }));
    } catch (e) { /* storage off: page opens at the top */ }
    loc.replace(pageUrl(l));
  }

  function restoreScroll() {
    var s = null;
    try {
      s = JSON.parse(w.sessionStorage.getItem("zg_scroll") || "null");
      w.sessionStorage.removeItem("zg_scroll");
    } catch (e) { return; }
    if (!s || s.p !== loc.pathname || !s.y) return;
    var go = function () {
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      w.scrollTo(0, s.y);
      root.style.scrollBehavior = prev;
    };
    go();
    w.addEventListener("load", function () { go(); setTimeout(go, 120); });
  }

  var NAMES = { sq: "Shqip", en: "English" };
  var GROUP_LABEL = { sq: "Gjuha e faqes", en: "Site language" };

  /* <div class="zg-lang"> SQ | EN </div> — links, so they also work
     without JavaScript and can be followed by search engines. */
  function switcher(opts) {
    opts = opts || {};
    var box = d.createElement("div");
    box.className = "zg-lang" + (opts.className ? " " + opts.className : "");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", GROUP_LABEL[lang]);
    box.setAttribute("data-zg-skip", "");
    for (var i = 0; i < LANGS.length; i++) {
      var l = LANGS[i];
      var a = d.createElement("a");
      a.className = "zg-lang__o";
      a.href = pageUrl(l);
      a.setAttribute("hreflang", l);
      a.setAttribute("lang", l);
      a.setAttribute("data-zg-lang", l);
      a.setAttribute("aria-label", NAMES[l]);
      a.title = NAMES[l];
      if (l === lang) a.setAttribute("aria-current", "true");
      a.textContent = l.toUpperCase();
      box.appendChild(a);
    }
    return box;
  }

  d.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-zg-lang]") : null;
    if (!a || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    set(a.getAttribute("data-zg-lang"));
  });

  function mountSwitchers() {
    var spots = d.querySelectorAll("[data-zg-lang-switch]");
    for (var i = 0; i < spots.length; i++) {
      if (!spots[i].querySelector(".zg-lang")) {
        spots[i].appendChild(switcher({ className: spots[i].getAttribute("data-zg-lang-switch") || "" }));
      }
    }
  }

  /* ---------------------------------------------------------------
     7. Start
     --------------------------------------------------------------- */
  if (EN) watch();

  function ready() {
    if (EN) {
      doHead();
      translate(d.body);
      decorateIn(d.body);
    }
    mountSwitchers();
    release();
    restoreScroll();
    try {
      d.dispatchEvent(new CustomEvent("zg:ready", { detail: { lang: lang } }));
    } catch (e) { /* very old browser */ }
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", ready);
  else ready();

  w.ZGI18N = {
    lang: lang,
    languages: LANGS.slice(),
    defaultLang: DEF,
    root: ROOT,
    t: t,
    add: add,
    localizeData: localizeData,
    translate: function (node) { if (EN) translate(node || d.body); },
    set: set,
    link: function (url, l) { return setParam(url, valid(l) || lang, true); },
    pageUrl: pageUrl,
    switcher: switcher,
    isGroupHost: isGroupHost
  };
})(window, document);
