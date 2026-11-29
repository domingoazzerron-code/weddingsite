/* Welcome tour (home page only): a "Marcus" cursor greets first-time visitors, then shows
   5 stops in the hero and the sidebar. It only points; it never opens a page or sends anything.
   Replay it any time with  index.html?tour  at the end of the address.
   To change the words or the stops, edit GREETING and STOPS below. */
(function () {
  "use strict";
  var KEY = "mwsTour";

  var GREETING = { title: "Hi! I’m Marcus.", text: "Welcome to my website.", wait: 4000 };
  var STOPS = [
    { at: "#hero .s-promise", title: "Pay after you approve", text: "2–3 revisions are included, with typical 3–5 day delivery." },
    { at: '#hero .s-btns a[href="#work"]', title: "Watch the films", text: "See our recent wedding edits here." },
    { at: '#sb .sb-nav a[href="portfolio.html"]', side: true, title: "Portfolio", text: "Browse every teaser and highlight film." },
    { at: '#sb .sb-nav a[href="pricing.html"]', side: true, title: "Pricing", text: "Check our prices before you send your brief." },
    { at: '#hero .s-btns a[href="contact.html"]', title: "Ready to start?", text: "Start your brief here. Not sure yet? Try a 30–60 second test edit." }
  ];

  var D = document,
      force = /[?&]tour\b/.test(location.search),
      reduce = matchMedia("(prefers-reduced-motion:reduce)"),
      drawerMode = matchMedia("(max-width:1023.98px)");   /* same breakpoint as sidebar.css */

  /* ---------- who sees it: first visit only ---------- */
  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } }  /* can't remember = don't auto-start */
  function remember() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }

  if (!window.HTMLDialogElement || !D.getElementById("hero")) return;
  if (!force && (seen() || location.hash)) return;       /* returning visitor, or arrived at a specific section */

  function whenVisible(fn) {
    if (D.prerendering) { D.addEventListener("prerenderingchange", function () { whenVisible(fn); }, { once: true }); return; }
    if (D.hidden) { D.addEventListener("visibilitychange", function () { whenVisible(fn); }, { once: true }); return; }
    fn();
  }
  whenVisible(function () {
    setTimeout(function () {
      /* don't interrupt someone who has already started browsing */
      if (D.querySelector("dialog[open]") || D.querySelector("#sb.drawer-open")) return;
      if (!force && scrollY > 150) return;
      start();
    }, 1400);   /* lets the hero finish its entrance */
  });

  function start() {
    var steps = STOPS.filter(function (s) { return D.querySelector(s.at); });
    if (!steps.length) return;
    remember();

    var dlg = D.createElement("dialog");
    dlg.className = "tr";
    dlg.setAttribute("aria-label", "Website tour");
    dlg.innerHTML =
      '<div class="tr-spot" aria-hidden="true"></div>' +
      '<div class="tr-card" tabindex="-1">' +
        '<div aria-live="polite"><p class="tr-title"></p><p class="tr-text"></p></div>' +
        '<div class="tr-row"><button type="button" class="tr-skip">Skip</button><span class="tr-count"></span>' +
        '<button type="button" class="tr-back">Back</button><button type="button" class="tr-next"></button></div>' +
      '</div>' +
      '<div class="tr-cur" aria-hidden="true"><i class="tr-ripple"></i>' +
        '<svg viewBox="0 0 24 24"><path d="M3 2l7.2 19 2.6-7.9 7.9-2.6z"/></svg><span>Marcus</span></div>';
    D.body.appendChild(dlg);

    var q = function (s) { return dlg.querySelector(s); },
        spot = q(".tr-spot"), card = q(".tr-card"), cur = q(".tr-cur"),
        bSkip = q(".tr-skip"), bBack = q(".tr-back"), bNext = q(".tr-next"),
        i = -1, run = 0, ready = false, over = false, timer = 0, raf = 0, last = "",
        before = D.activeElement;

    var sleep = function (ms) { return new Promise(function (ok) { setTimeout(ok, reduce.matches ? 30 : ms); }); };
    var clamp = function (v, a, b) { return Math.max(a, Math.min(v, Math.max(a, b))); };
    var sidebar = function () { return D.getElementById("sb"); };
    var drawerOpen = function () { var s = sidebar(); return !!s && s.classList.contains("drawer-open"); };

    function point(x, y) { cur.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)"; }
    function pointAt(el) { var r = el.getBoundingClientRect(); point(r.left + Math.min(r.width * .72, r.width - 12), r.top + r.height * .62); }

    function fill(title, text, count, next) {
      q(".tr-title").textContent = title;
      q(".tr-text").textContent = text;
      q(".tr-count").textContent = count;
      bNext.textContent = next;
    }
    function showCard() { card.classList.add("on"); ready = true; if (!card.contains(D.activeElement)) card.focus({ preventScroll: true }); }
    function hideCard() { card.classList.remove("on"); ready = false; }

    /* ---------- greeting ---------- */
    function greetPlace() {
      var h = D.getElementById("hero").getBoundingClientRect(), wide = innerWidth >= 900;
      var x = clamp(wide ? h.left + h.width * .62 : innerWidth * .5, 12, innerWidth - 90),
          y = clamp(wide ? h.top + h.height * .36 : h.top + 105, 60, innerHeight * .6);
      point(x, y);
      var w = card.offsetWidth, ch = card.offsetHeight;
      card.style.left = clamp(x - w * .35, 12, innerWidth - w - 12) + "px";
      card.style.top = clamp(y + 58, 12, innerHeight - ch - 12) + "px";
    }
    async function greet() {
      var me = ++run;
      card.classList.add("tr-hello");
      fill(GREETING.title, GREETING.text, "", "Start tour");
      bBack.hidden = true;
      point(innerWidth + 40, innerHeight * .85);
      cur.getBoundingClientRect();               /* so the first move is animated */
      cur.classList.add("on");
      greetPlace();
      await sleep(1100);
      if (over || me !== run) return;
      showCard();
      timer = setTimeout(function () { go(0); }, GREETING.wait);
    }

    /* ---------- stops ---------- */
    function scrollFor(el) {
      var r = el.getBoundingClientRect(), top = r.top + scrollY, h = innerHeight,
          room = innerWidth < 600 ? card.offsetHeight + 40 : 40;
      var y = h < 560 ? top - 96                 /* short screens: target near the top, note below it */
            : top + r.height + 20 <= h - room ? 0 : top + r.height / 2 - (h - room) * .55;
      y = clamp(Math.round(y), 0, D.documentElement.scrollHeight - h);
      if (Math.abs(y - scrollY) > 2) scrollTo({ top: y, behavior: reduce.matches ? "instant" : "smooth" });
    }
    /* wait until an element stops moving (page scroll, menu sliding in) */
    function settle(el) {
      return new Promise(function (ok) {
        var prev = "", same = 0, t0 = performance.now();
        (function look() {
          var r = el.getBoundingClientRect(), now = Math.round(r.left) + "," + Math.round(r.top);
          same = now === prev ? same + 1 : 0; prev = now;
          if (same >= 8 || performance.now() - t0 > 1600) ok(); else requestAnimationFrame(look);
        })();
      });
    }
    async function tap(el) {
      pointAt(el); await sleep(750);
      cur.classList.add("tap"); await sleep(380);
      cur.classList.remove("tap");
    }
    /* phones and tablets: the sidebar lives in a menu, so open or close it as needed */
    async function menu(want, me) {
      if (!drawerMode.matches || drawerOpen() === want) return;
      spot.classList.remove("on");
      if (want) { scrollTo({ top: 0, behavior: "instant" }); await sleep(100); }
      var b = D.getElementById(want ? "menu" : "sbClose");
      if (!b || over || me !== run) return;
      await tap(b);
      if (over || me !== run || drawerOpen() === want) return;
      b.click();
      await sleep(520);
    }

    function place() {
      var s = steps[i], el = s && D.querySelector(s.at); if (!el) return;
      var r = el.getBoundingClientRect(), pad = s.side ? 3 : 8,
          x = r.left - pad, y = r.top - pad, w = r.width + pad * 2, h = r.height + pad * 2;
      spot.style.left = x + "px"; spot.style.top = y + "px"; spot.style.width = w + "px"; spot.style.height = h + "px";
      spot.style.borderRadius = el.classList.contains("btn") ? "999px" : "14px";
      pointAt(el);

      var cw = card.offsetWidth, ch = card.offsetHeight, vw = innerWidth, vh = innerHeight, left, top;
      if (vw < 600) {                                           /* phone: dock the note, away from the target */
        left = (vw - cw) / 2;
        top = y + h + 48 < vh - ch - 12 ? vh - ch - 12 : 12;
      } else {
        var cx = clamp(x + w / 2 - cw / 2, 12, vw - cw - 12), cy = clamp(y + h / 2 - ch / 2, 12, vh - ch - 12);
        var spots = {
          below: [cx, y + h + 44, y + h + 44 + ch <= vh - 12],
          above: [cx, y - ch - 16, y - ch - 16 >= 12],
          right: [x + w + 84, cy, x + w + 84 + cw <= vw - 12]
        };
        var pick = (s.side ? ["right", "below", "above"] : ["below", "above", "right"])
              .filter(function (k) { return spots[k][2]; })[0];
        left = pick ? spots[pick][0] : vw - cw - 12;
        top = pick ? spots[pick][1] : vh - ch - 12;
      }
      card.style.left = Math.round(left) + "px"; card.style.top = Math.round(top) + "px";
    }

    async function go(n) {
      if (over) return;
      if (n >= steps.length) return end(true);
      clearTimeout(timer);
      var me = ++run, s = steps[n];
      i = n; last = "";
      hideCard();
      card.classList.remove("tr-hello");
      fill(s.title, s.text, (n + 1) + " / " + steps.length, n === steps.length - 1 ? "Finish" : "Next");
      bBack.hidden = n === 0;

      await menu(!!s.side, me);
      if (over || me !== run) return;
      var el = D.querySelector(s.at);
      if (s.side) {                                  /* short screens: scroll inside the sidebar only */
        var list = el.closest(".sb-nav");
        if (list) {
          var a = el.getBoundingClientRect(), b = list.getBoundingClientRect();
          if (a.bottom > b.bottom - 6) list.scrollTop += a.bottom - b.bottom + 6;
          else if (a.top < b.top + 6) list.scrollTop -= b.top + 6 - a.top;
        }
      } else scrollFor(el);
      await settle(el);
      if (over || me !== run) return;
      place();
      spot.classList.add("on");
      await sleep(700);
      if (over || me !== run) return;
      showCard();
    }

    /* keep everything attached to its target if the layout changes */
    function follow() {
      raf = requestAnimationFrame(follow);
      if (!ready) return;
      var el = i < 0 ? D.getElementById("hero") : D.querySelector(steps[i].at); if (!el) return;
      var r = el.getBoundingClientRect(), now = [r.left, r.top, r.width, r.height, innerWidth, innerHeight].map(Math.round).join();
      if (now === last) return;
      var first = !last; last = now;
      if (!first) { if (i < 0) greetPlace(); else place(); }
    }

    function end(finished) {
      if (over) return;
      over = true; run++;
      clearTimeout(timer); cancelAnimationFrame(raf);
      drawerMode.removeEventListener("change", relayout);
      removeEventListener("pagehide", leave);
      if (drawerOpen()) { var c = D.getElementById("sbClose"); if (c) c.click(); }
      dlg.close(); dlg.remove();
      if (finished) scrollTo({ top: 0, behavior: reduce.matches ? "instant" : "smooth" });
      if (before && before !== D.body && before.focus) before.focus({ preventScroll: true });
      else if (D.activeElement && D.activeElement.blur) D.activeElement.blur();
    }
    function relayout() { if (i >= 0) go(i); }
    function leave() { end(false); }

    bSkip.addEventListener("click", function () { end(false); });
    bNext.addEventListener("click", function () { if (ready) go(i + 1); });
    bBack.addEventListener("click", function () { if (ready && i > 0) go(i - 1); });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); end(false); });
    dlg.addEventListener("close", function () { end(false); });
    dlg.addEventListener("keydown", function (e) {
      e.stopPropagation();                      /* the page's own shortcuts wait until the tour is over */
      var onButton = e.target.tagName === "BUTTON";
      if (e.key === "Escape") { e.preventDefault(); end(false); }
      else if (e.key === "ArrowRight" || (e.key === "Enter" && !onButton)) { e.preventDefault(); if (ready) go(i + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); if (ready && i > 0) go(i - 1); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") e.preventDefault();
      else if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key) || (e.key === " " && !onButton)) e.preventDefault();
    });
    ["wheel", "touchmove"].forEach(function (t) { dlg.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    drawerMode.addEventListener("change", relayout);
    addEventListener("pagehide", leave);

    dlg.showModal();
    card.focus({ preventScroll: true });
    follow();
    greet();
  }
})();
