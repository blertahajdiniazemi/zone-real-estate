/*! Copyright © 2026 Zone Group. All rights reserved.
    No copying, modification or reuse without written permission. See LICENSE. */
/*! ==================================================================
   ZONE GROUP · zg-nav.js — shared group navigation  v1.0
   ------------------------------------------------------------------
   IDENTICAL in every ZONE GROUP company repository. It adds:
     · a slim group bar at the top of the page: return to ZONE GROUP,
       the list of all group companies, and the SQ / EN switch;
     · a group band under the site's own footer with every company.

   The company that the visitor is on is taken from the data-company
   attribute of the <script> tag that loads this file, e.g.
     <script src="zg/zg-nav.js" data-company="it-telecom"></script>
   Optional: data-fixed=".nav" for a site header that is fixed at the
   top, and data-footer="off" to leave out the group band.

   To add, rename or re-address a company, edit COMPANIES below and
   copy this file to every repository (and update data.js on the
   main site, which has its own copy of the list).
   ================================================================== */
(function (w, d) {
  "use strict";
  if (w.ZGNav) return;

  var I18N = w.ZGI18N;
  var LANG = I18N && I18N.lang === "en" ? "en" : "sq";

  /* ---------------------------------------------------------------
     The group — official names, addresses and brand colours,
     exactly as published on zonegroup-ks.com
     --------------------------------------------------------------- */
  var MAIN = "https://zonegroup-ks.com/";

  var CATEGORIES = [
    { id: "ndertim",    sq: "Ndërtim & Inxhinieri", en: "Construction & Engineering" },
    { id: "teknologji", sq: "Teknologji & Rrjete",  en: "Technology & Networks" },
    { id: "siguri",     sq: "Siguri & Operim",      en: "Security & Operations" },
    { id: "investime",  sq: "Investime & Furnizim", en: "Investment & Supply" }
  ];

  var COMPANIES = [
    { id: "engineering", cat: "ndertim", color: "#C78157",
      name: "Zone Group Engineering & Construction", short: "Engineering & Construction",
      url: "https://engineering-construction.zonegroup-ks.com/",
      sq: "Inxhinieri dhe ndërtim", en: "Engineering and construction" },
    { id: "electrical", cat: "ndertim", color: "#F2C14E",
      name: "Zone Group Electrical & Energy", short: "Electrical & Energy",
      url: "https://electrical-energy.zonegroup-ks.com/",
      sq: "Elektrike dhe energji", en: "Electrical and energy" },
    { id: "building-systems", cat: "ndertim", color: "#4CB5A7",
      name: "Zone Group Building Systems", short: "Building Systems",
      url: "https://building-systems.zonegroup-ks.com/",
      sq: "Hyrje dhe sisteme ndërtese", en: "Entrances and building systems" },
    { id: "sanitary", cat: "ndertim", color: "#27BFC4",
      name: "Zone Sanitary Systems", short: "Sanitary Systems",
      url: "https://sanitary-systems.zonegroup-ks.com/",
      sq: "Sisteme sanitare", en: "Plumbing and sanitary systems" },
    { id: "elevators", cat: "ndertim", color: "#6F9FBC",
      name: "Zone Group Elevators", short: "Elevators",
      url: "https://elevators.zonegroup-ks.com/",
      sq: "Ashensorë", en: "Elevators" },

    { id: "it-telecom", cat: "teknologji", color: "#4F78E8",
      name: "Zone Group IT & Telecom", short: "IT & Telecom",
      url: "https://it-telecom.zonegroup-ks.com/",
      sq: "Rrjete dhe telekomunikim", en: "Networks and telecommunications" },
    { id: "smart", cat: "teknologji", color: "#876CFF",
      name: "Zone Group Smart & Automation", short: "Smart & Automation",
      url: "https://smart.zonegroup-ks.com/",
      sq: "Automatizim dhe BMS", en: "Automation and BMS" },
    { id: "software", cat: "teknologji", color: "#B7F34A",
      name: "Zone Group Software & Development", short: "Software & Development",
      url: "https://software-development.zonegroup-ks.com/",
      sq: "Software dhe integrime", en: "Software and integrations" },

    { id: "security", cat: "siguri", color: "#2FB0D4",
      name: "Zone Group Security", short: "Security",
      url: "https://zonesecurity.zonegroup-ks.com/",
      sq: "Siguri teknike", en: "Security systems" },
    { id: "fire", cat: "siguri", color: "#E55353",
      name: "Zone Group Fire & Safety", short: "Fire & Safety",
      url: "https://fire-safety.zonegroup-ks.com/",
      sq: "Mbrojtje nga zjarri", en: "Fire protection" },
    { id: "facility", cat: "siguri", color: "#7FA46D",
      name: "Zone Group Facility Management", short: "Facility Management",
      url: "https://facility-management.zonegroup-ks.com/",
      sq: "Mirëmbajtje dhe operim", en: "Maintenance and operations" },

    { id: "investments", cat: "investime", color: "#43856E",
      name: "Zone Group Investments & Consulting", short: "Investments & Consulting",
      url: "https://investments-consulting.zonegroup-ks.com/",
      sq: "Investime dhe këshillim", en: "Investment and consulting" },
    { id: "trading", cat: "investime", color: "#5E80BC",
      name: "Zone Group Trading & Distribution", short: "Trading & Distribution",
      url: "https://trading-distribution.zonegroup-ks.com/",
      sq: "Tregti dhe furnizim", en: "Trading and supply" },
    { id: "realestate", cat: "investime", color: "#F6C56B",
      name: "Zone Group Real Estate", short: "Real Estate",
      url: "https://realestate.zonegroup-ks.com/",
      sq: "Patundshmëri", en: "Real estate" }
  ];

  var TEXT = {
    sq: {
      bar: "ZONE GROUP — navigimi i grupit",
      home: "Faqja kryesore e ZONE GROUP",
      companies: "Kompanitë e grupit",
      companiesShort: "Kompanitë",
      openList: "Shfaq kompanitë e ZONE GROUP",
      menu: "Kompanitë e ZONE GROUP",
      count: "14 kompani · 4 fusha",
      here: "Jeni këtu",
      main: "Faqja kryesore e grupit",
      close: "Mbyll listën",
      part: "Pjesë e ZONE GROUP",
      line: "14 kompani të specializuara që punojnë si një sistem i koordinuar.",
      language: "Gjuha",
      band: "Kompanitë e ZONE GROUP"
    },
    en: {
      bar: "ZONE GROUP — group navigation",
      home: "ZONE GROUP main website",
      companies: "Group companies",
      companiesShort: "Companies",
      openList: "Show ZONE GROUP companies",
      menu: "ZONE GROUP companies",
      count: "14 companies · 4 fields",
      here: "You are here",
      main: "Group main website",
      close: "Close the list",
      part: "Part of ZONE GROUP",
      line: "14 specialized companies working as one coordinated system.",
      language: "Language",
      band: "ZONE GROUP companies"
    }
  }[LANG];

  /* ---------------------------------------------------------------
     Helpers
     --------------------------------------------------------------- */
  var script = d.currentScript;
  var CURRENT = (script && script.getAttribute("data-company")) || "";
  var FOOTER = !(script && script.getAttribute("data-footer") === "off");
  /* data-fixed: CSS selector of a site header that is position:fixed at
     the very top (e.g. data-fixed=".nav"). It then starts just under the
     group bar and slides up to the top as the bar scrolls out of view. */
  var FIXED = (script && script.getAttribute("data-fixed")) || "";

  if (!CURRENT) {
    for (var c = 0; c < COMPANIES.length; c++) {
      if (COMPANIES[c].url.indexOf("//" + w.location.hostname + "/") > -1) CURRENT = COMPANIES[c].id;
    }
  }

  function link(url) {
    return I18N && I18N.link ? I18N.link(url, LANG) : url;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }
  function el(tag, cls, html) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function inCat(id) {
    return COMPANIES.filter(function (co) { return co.cat === id; });
  }
  function byId(id) {
    for (var i = 0; i < COMPANIES.length; i++) if (COMPANIES[i].id === id) return COMPANIES[i];
    return null;
  }

  var GLYPH =
    '<svg class="zg-glyph" viewBox="0 0 22 22" aria-hidden="true" focusable="false" fill="none">' +
      '<rect x=".7" y=".7" width="20.6" height="20.6" stroke="currentColor" stroke-width="1.1"/>' +
      '<path d="M5.6 5.6h10.8L5.6 16.4h10.8" stroke="currentColor" stroke-width="1.1"/>' +
    "</svg>";
  var CHEV = '<svg class="zg-chev" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 3.6 5 6.6 8 3.6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  var BACK = '<svg class="zg-back" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M6.4 2 3.4 5l3 3" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  var ARROW = '<span class="zg-arrow" aria-hidden="true">→</span>';

  function switcher(cls) {
    return I18N && I18N.switcher ? I18N.switcher({ className: cls }) : el("span");
  }

  /* ---------------------------------------------------------------
     The company list (used by the bar panel and the footer band)
     --------------------------------------------------------------- */
  function companyItem(co, rich) {
    var here = co.id === CURRENT;
    var a = el("a", rich ? "zg-co" : "zg-fco");
    a.href = link(co.url);
    a.style.setProperty("--zg-co", co.color);
    a.setAttribute("title", co.name);
    if (here) {
      a.setAttribute("aria-current", "page");
      a.className += " is-here";
    }
    a.innerHTML = rich
      ? '<i class="zg-co__dot" aria-hidden="true"></i>' +
        '<span class="zg-co__txt"><span class="zg-co__nm">' + esc(co.short) + "</span>" +
        '<span class="zg-co__fd">' + esc(co[LANG]) + "</span></span>" +
        (here ? '<span class="zg-co__here">' + esc(TEXT.here) + "</span>" : "")
      : '<i aria-hidden="true"></i><span>' + esc(co.short) + "</span>" +
        (here ? '<span class="zg-vh"> — ' + esc(TEXT.here) + "</span>" : "");
    return a;
  }

  function columns(rich) {
    var wrap = el("div", rich ? "zg-menu__grid" : "zg-foot__cols");
    CATEGORIES.forEach(function (cat) {
      var list = inCat(cat.id);
      var col = el("div", rich ? "zg-menu__cat" : "zg-foot__cat");
      var hid = "zg-" + (rich ? "m" : "f") + "-" + cat.id;
      var head = el("p", rich ? "zg-menu__ct" : "zg-foot__ct",
        esc(cat[LANG]) + (rich ? ' <span aria-hidden="true">' + list.length + "</span>" : ""));
      head.id = hid;
      col.appendChild(head);
      var ul = el("ul");
      ul.setAttribute("aria-labelledby", hid);
      list.forEach(function (co) {
        var li = el("li");
        li.appendChild(companyItem(co, rich));
        ul.appendChild(li);
      });
      col.appendChild(ul);
      wrap.appendChild(col);
    });
    return wrap;
  }

  /* ---------------------------------------------------------------
     Group bar
     --------------------------------------------------------------- */
  var bar, btn, menu, scrim, open = false;
  var mq = w.matchMedia ? w.matchMedia("(max-width: 720px)") : null;

  function buildBar() {
    var me = byId(CURRENT);
    bar = el("nav", "zgbar");
    bar.setAttribute("aria-label", TEXT.bar);
    bar.setAttribute("data-zg-skip", "");
    if (me) bar.style.setProperty("--zg-accent", me.color);

    var inner = el("div", "zgbar__in");

    var home = el("a", "zgbar__home",
      BACK + GLYPH + '<span class="zgbar__nm"><b>ZONE</b> GROUP</span>');
    home.href = link(MAIN);
    home.setAttribute("aria-label", TEXT.home);
    home.title = TEXT.home;
    inner.appendChild(home);

    /* "ZONE GROUP / Company" — where the visitor is */
    if (me) {
      var sep = el("span", "zgbar__sep");
      sep.setAttribute("aria-hidden", "true");
      inner.appendChild(sep);
      var cur = el("span", "zgbar__cur",
        '<i aria-hidden="true"></i><span>' + esc(me.short) + "</span>");
      inner.appendChild(cur);
    }

    inner.appendChild(el("span", "zgbar__fill"));

    btn = el("button", "zgbar__btn",
      '<span class="zgbar__lg">' + esc(TEXT.companies) + "</span>" +
      '<span class="zgbar__sm">' + esc(TEXT.companiesShort) + "</span>" +
      '<span class="zgbar__n" aria-hidden="true">' + COMPANIES.length + "</span>" + CHEV);
    btn.type = "button";
    btn.id = "zgbar-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "zg-menu");
    btn.title = TEXT.openList;
    inner.appendChild(btn);

    inner.appendChild(switcher("zg-lang--bar"));
    bar.appendChild(inner);

    /* the panel */
    menu = el("div", "zg-menu");
    menu.id = "zg-menu";
    menu.hidden = true;
    menu.setAttribute("role", "region");
    menu.setAttribute("aria-label", TEXT.menu);

    var mIn = el("div", "zg-menu__in");
    var head = el("div", "zg-menu__head");
    head.appendChild(el("p", "zg-menu__title",
      GLYPH + '<span><b>ZONE</b> GROUP</span><em>' + esc(TEXT.count) + "</em>"));
    var main = el("a", "zg-menu__main", esc(TEXT.main) + " " + ARROW);
    main.href = link(MAIN);
    head.appendChild(main);
    var x = el("button", "zg-menu__x",
      '<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>');
    x.type = "button";
    x.setAttribute("aria-label", TEXT.close);
    x.addEventListener("click", function () { closeMenu(true); });
    head.appendChild(x);
    mIn.appendChild(head);
    mIn.appendChild(columns(true));
    menu.appendChild(mIn);
    bar.appendChild(menu);

    scrim = el("div", "zg-scrim");
    scrim.setAttribute("aria-hidden", "true");
    scrim.addEventListener("click", function () { closeMenu(false); });

    btn.addEventListener("click", function () { open ? closeMenu(false) : openMenu(); });

    /* keyboard: arrows move through the companies, Esc closes */
    bar.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && open) { e.preventDefault(); closeMenu(true); return; }
      if (!open) {
        if (e.target === btn && (e.key === "ArrowDown")) { e.preventDefault(); openMenu(); focusItem(0); }
        return;
      }
      var items = Array.prototype.slice.call(menu.querySelectorAll("a.zg-co"));
      var i = items.indexOf(d.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        if (e.target === btn || i > -1) { e.preventDefault(); focusItem(i + 1); }
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        if (i > -1) { e.preventDefault(); focusItem(i - 1); }
      } else if (e.key === "Home" && i > -1) { e.preventDefault(); focusItem(0); }
      else if (e.key === "End" && i > -1) { e.preventDefault(); focusItem(items.length - 1); }
    });

    /* leaving the bar with Tab closes the panel */
    bar.addEventListener("focusout", function (e) {
      if (open && e.relatedTarget && !bar.contains(e.relatedTarget)) closeMenu(false);
    });
    d.addEventListener("click", function (e) {
      if (open && !bar.contains(e.target)) closeMenu(false);
    });
    w.addEventListener("scroll", function () {
      if (open && !isSheet() && bar.getBoundingClientRect().bottom < 0) closeMenu(false);
    }, { passive: true });
  }

  function focusItem(i) {
    var items = menu.querySelectorAll("a.zg-co");
    if (!items.length) return;
    i = (i + items.length) % items.length;
    items[i].focus();
  }
  function isSheet() { return !!(mq && mq.matches); }

  function openMenu() {
    if (open) return;
    open = true;
    menu.hidden = false;
    d.body.appendChild(scrim);
    /* next frame, so the transition runs */
    requestAnimationFrame(function () {
      bar.classList.add("is-open");
      scrim.classList.add("is-on");
    });
    btn.setAttribute("aria-expanded", "true");
    if (isSheet()) d.documentElement.classList.add("zg-locked");
  }
  function closeMenu(refocus) {
    if (!open) return;
    open = false;
    bar.classList.remove("is-open");
    scrim.classList.remove("is-on");
    btn.setAttribute("aria-expanded", "false");
    d.documentElement.classList.remove("zg-locked");
    setTimeout(function () {
      if (!open) {
        menu.hidden = true;
        if (scrim.parentNode) scrim.parentNode.removeChild(scrim);
      }
    }, 220);
    if (refocus) btn.focus();
  }

  /* ---------------------------------------------------------------
     Footer band
     --------------------------------------------------------------- */
  function buildBand() {
    var me = byId(CURRENT);
    var band = el("aside", "zg-foot");
    band.setAttribute("aria-label", TEXT.band);
    band.setAttribute("data-zg-skip", "");
    if (me) band.style.setProperty("--zg-accent", me.color);

    var inner = el("div", "zg-foot__in");
    var brand = el("div", "zg-foot__brand");
    var home = el("a", "zg-foot__home", GLYPH + '<span><b>ZONE</b> GROUP</span>');
    home.href = link(MAIN);
    home.setAttribute("aria-label", TEXT.home);
    brand.appendChild(home);
    brand.appendChild(el("p", "zg-foot__part", esc(TEXT.part)));
    brand.appendChild(el("p", "zg-foot__line", esc(TEXT.line)));
    var main = el("a", "zg-foot__main", esc(TEXT.main) + " " + ARROW);
    main.href = link(MAIN);
    brand.appendChild(main);
    inner.appendChild(brand);

    inner.appendChild(columns(false));

    var base = el("div", "zg-foot__base");
    base.appendChild(el("span", "zg-foot__count", esc(TEXT.count)));
    var lang = el("div", "zg-foot__lang");
    lang.appendChild(el("span", "zg-foot__ll", esc(TEXT.language)));
    lang.appendChild(switcher("zg-lang--foot"));
    base.appendChild(lang);
    inner.appendChild(base);

    band.appendChild(inner);

    /* after the site's own footer, so its layout is untouched */
    var foots = d.querySelectorAll("body > footer, body > .footer");
    var last = foots.length ? foots[foots.length - 1] : null;
    if (last && last.parentNode) last.parentNode.insertBefore(band, last.nextSibling);
    else d.body.appendChild(band);
  }

  /* ---------------------------------------------------------------
     Mount
     --------------------------------------------------------------- */
  function mount() {
    if (d.querySelector(".zgbar")) return;
    buildBar();
    /* the bar goes first, after a "skip to content" link if the
       site has one, so that link stays the first thing Tab reaches */
    var first = d.body.firstElementChild;
    var skip = first && first.nodeName === "A" && /skip/i.test(first.className) ? first : null;
    d.body.insertBefore(bar, skip ? skip.nextSibling : d.body.firstChild);
    if (FOOTER) buildBand();
    d.documentElement.classList.add("zg-has-bar");
    if (FIXED) {
      keepClear();
      w.addEventListener("scroll", keepClear, { passive: true });
      w.addEventListener("resize", keepClear);
    }
  }

  function keepClear() {
    var els = d.querySelectorAll(FIXED);
    var top = Math.max(0, Math.round(bar.getBoundingClientRect().bottom)) + "px";
    for (var i = 0; i < els.length; i++) {
      if (els[i].style.top !== top) els[i].style.top = top;
    }
  }

  if (d.body) mount();
  else d.addEventListener("DOMContentLoaded", mount);

  w.ZGNav = {
    companies: COMPANIES,
    categories: CATEGORIES,
    main: MAIN,
    current: CURRENT,
    open: function () { openMenu(); },
    close: function () { closeMenu(false); }
  };
})(window, document);
